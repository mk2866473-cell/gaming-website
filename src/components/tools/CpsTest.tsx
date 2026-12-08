/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MousePointerClick, RotateCcw, Timer, BarChart3, Info } from 'lucide-react';
import { CPS_DURATIONS, CpsDuration, calculateCps } from '../../data/pcAndDeviceToolsData';

type TestStatus = 'idle' | 'running' | 'finished';

export default function CpsTest() {
  const [duration, setDuration] = useState<CpsDuration>(5);
  const [status, setStatus] = useState<TestStatus>('idle');
  const [clicks, setClicks] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [perSecondCounts, setPerSecondCounts] = useState<number[]>(() => Array(5).fill(0));
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const statusRef = useRef<TestStatus>('idle');
  const startTimeRef = useRef<number>(0);
  const clicksRef = useRef<number>(0);
  const perSecondRef = useRef<number[]>(Array(5).fill(0));
  const rafRef = useRef<number | null>(null);

  const stopTimerLoop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopTimerLoop();
  }, []);

  const resetTest = (nextDuration: CpsDuration = duration) => {
    stopTimerLoop();
    statusRef.current = 'idle';
    startTimeRef.current = 0;
    clicksRef.current = 0;
    const freshBuckets = Array(nextDuration).fill(0);
    perSecondRef.current = freshBuckets;
    setStatus('idle');
    setClicks(0);
    setElapsedMs(0);
    setPerSecondCounts(freshBuckets);
    setHoveredBarIndex(null);
  };

  const handleSelectDuration = (nextDuration: CpsDuration) => {
    setDuration(nextDuration);
    resetTest(nextDuration);
  };

  const finishRun = () => {
    stopTimerLoop();
    statusRef.current = 'finished';
    setStatus('finished');
    setElapsedMs(duration * 1000);
    setPerSecondCounts([...perSecondRef.current]);
  };

  const startTimerLoop = (targetDuration: number) => {
    const durationMs = targetDuration * 1000;
    const tick = () => {
      if (statusRef.current !== 'running') return;
      const now = performance.now();
      const elapsed = now - startTimeRef.current;
      if (elapsed >= durationMs) {
        finishRun();
        return;
      }
      setElapsedMs(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only count primary mouse button or touch/pen taps
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    if (statusRef.current === 'finished') return;

    const now = performance.now();
    const durationMs = duration * 1000;

    if (statusRef.current === 'idle') {
      statusRef.current = 'running';
      startTimeRef.current = now;
      clicksRef.current = 1;
      const buckets = Array(duration).fill(0);
      buckets[0] = 1;
      perSecondRef.current = buckets;

      setStatus('running');
      setClicks(1);
      setElapsedMs(0);
      setPerSecondCounts([...buckets]);
      startTimerLoop(duration);
      return;
    }

    // Running state: check boundary precisely on pointerdown timestamp
    const offsetMs = now - startTimeRef.current;
    if (offsetMs >= durationMs) {
      finishRun();
      return;
    }

    const secIndex = Math.min(duration - 1, Math.max(0, Math.floor(offsetMs / 1000)));
    clicksRef.current += 1;
    perSecondRef.current[secIndex] += 1;

    setClicks(clicksRef.current);
    setPerSecondCounts([...perSecondRef.current]);
  };

  const elapsedSeconds = elapsedMs / 1000;
  const remainingSeconds = Math.max(0, duration - elapsedSeconds);
  const progressPct = Math.min(100, (elapsedMs / (duration * 1000)) * 100);

  const liveCps = useMemo(() => {
    if (status === 'idle' || clicks === 0) return '0.0';
    if (status === 'finished') {
      return calculateCps(clicks, duration).toFixed(1);
    }
    const effectiveSec = Math.max(elapsedSeconds, 0.25);
    return (clicks / effectiveSec).toFixed(1);
  }, [status, clicks, duration, elapsedSeconds]);

  const finalCps = useMemo(() => {
    return calculateCps(clicks, duration).toFixed(1);
  }, [clicks, duration]);

  const maxSecondClicks = useMemo(() => {
    return Math.max(1, ...perSecondCounts);
  }, [perSecondCounts]);

  return (
    <div className="space-y-6">
      {/* Header & Duration Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <MousePointerClick className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              CPS Test (Clicks Per Second)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Timer starts on first click · Counted on pointerdown
            </p>
          </div>
        </div>

        {/* Duration Buttons: 1 / 5 / 10 / 30 / 60 seconds */}
        <div className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl self-start sm:self-auto">
          {CPS_DURATIONS.map((sec) => {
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

      {/* Live Telemetry Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Clicks</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {clicks}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            {status === 'finished' ? 'Duration' : 'Elapsed / Target'}
          </span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {status === 'finished'
              ? `${duration}.0s`
              : `${elapsedSeconds.toFixed(1)}s`}
          </span>
          {status !== 'finished' && (
            <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block mt-0.5">
              {remainingSeconds.toFixed(1)}s left
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            {status === 'finished' ? 'Final CPS' : 'Live CPS'}
          </span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {status === 'finished' ? finalCps : liveCps}
          </span>
        </div>
      </div>

      {/* Large Interactive Click Pad */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`CPS click pad for ${duration} second test`}
        onPointerDown={handlePadPointerDown}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
          }
        }}
        className={`relative w-full min-h-[240px] sm:min-h-[280px] rounded-2xl border-2 transition-colors select-none touch-manipulation flex flex-col items-center justify-center p-6 text-center overflow-hidden ${
          status === 'running'
            ? 'bg-violet-950/25 border-[var(--primary)] cursor-pointer'
            : status === 'finished'
            ? 'bg-[var(--bg)] border-[var(--border)] cursor-default'
            : 'bg-[var(--bg)] border-dashed border-[var(--border)] hover:border-[var(--primary)]/70 hover:bg-[var(--surface-raised)]/40 cursor-pointer'
        }`}
      >
        {/* Subtle progress bar along top edge while running */}
        <div
          className="absolute top-0 left-0 h-1 bg-[var(--primary)] transition-none"
          style={{ width: `${status === 'idle' ? 0 : progressPct}%` }}
          aria-hidden="true"
        />

        {status === 'idle' && (
          <div className="space-y-3 pointer-events-none">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
              <MousePointerClick className="w-7 h-7 text-[var(--primary-light)]" />
            </div>
            <div className="space-y-1">
              <p className="text-lg sm:text-2xl font-bold text-[var(--text)]">
                Click Here to Start {duration}s Test
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] max-w-md mx-auto">
                The {duration}-second timer begins on your first click inside this pad. Click as steadily or quickly as you want until time runs out.
              </p>
            </div>
          </div>
        )}

        {status === 'running' && (
          <div className="space-y-2 pointer-events-none">
            <span className="text-xs font-mono text-[var(--primary-light)] flex items-center justify-center gap-1.5">
              <Timer className="w-4 h-4" />
              Running · {remainingSeconds.toFixed(1)}s remaining
            </span>
            <div className="text-5xl sm:text-6xl font-extrabold font-mono tabular-nums text-[var(--text)]">
              {clicks}
            </div>
            <p className="text-xs text-[var(--muted)] font-mono tabular-nums">
              Current pace: {liveCps} CPS
            </p>
          </div>
        )}

        {status === 'finished' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-mono text-[var(--muted)]">
                Test Complete · {duration}s Window
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
                {finalCps} CPS
              </div>
              <p className="text-sm text-[var(--text-soft)] font-mono tabular-nums">
                {clicks} total clicks ÷ {duration} seconds = {finalCps} CPS
              </p>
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

      {/* Action Bar while running or anytime */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[var(--muted)] font-mono">
          Formula: CPS = total clicks ÷ {duration}s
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

      {/* Per-Second Click Chart (Visible after run finishes, or live preview when clicks exist) */}
      {(status === 'finished' || clicks > 0) && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--primary-light)]" />
              <h3 className="text-sm font-bold text-[var(--text)]">
                Clicks Per Second Chart
              </h3>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
              {hoveredBarIndex !== null
                ? `Second ${hoveredBarIndex + 1}: ${perSecondCounts[hoveredBarIndex]} clicks`
                : `Peak second: ${maxSecondClicks} clicks`}
            </span>
          </div>

          <div
            className="h-36 flex items-end gap-1 sm:gap-1.5 pt-4 border-b border-[var(--border)] pb-1"
            role="img"
            aria-label="Per-second click breakdown bar chart"
          >
            {perSecondCounts.map((count, idx) => {
              const heightPct = maxSecondClicks > 0 ? Math.round((count / maxSecondClicks) * 100) : 0;
              const isCompact = duration >= 30;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredBarIndex(idx)}
                  onMouseLeave={() => setHoveredBarIndex(null)}
                  className="flex-1 h-full flex flex-col justify-end items-center group relative min-w-0"
                  title={`Second ${idx + 1}: ${count} clicks`}
                >
                  {!isCompact && (
                    <span className="text-[10px] font-mono tabular-nums text-[var(--text-soft)] mb-1">
                      {count}
                    </span>
                  )}
                  <div
                    className={`w-full rounded-t transition-colors ${
                      hoveredBarIndex === idx
                        ? 'bg-[var(--primary-light)]'
                        : 'bg-[var(--primary)]/80 hover:bg-[var(--primary-light)]'
                    }`}
                    style={{
                      height: `${count > 0 ? Math.max(8, heightPct) : 2}%`,
                      opacity: count > 0 ? 1 : 0.25
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] font-mono tabular-nums text-[var(--muted)]">
            <span>1s</span>
            {duration >= 10 && <span>{Math.ceil(duration / 2)}s</span>}
            <span>{duration}s</span>
          </div>
        </div>
      )}

      {/* Honest Explanation Notice */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[var(--text-soft)]">About CPS measurement: </span>
          Clicks Per Second measures raw button actuation speed across your selected time window (total clicks ÷ duration in seconds). It is a simple speed measurement rather than a gaming skill grade, and performance varies naturally by mouse switch stiffness, grip style, and test length.
        </div>
      </div>
    </div>
  );
}
