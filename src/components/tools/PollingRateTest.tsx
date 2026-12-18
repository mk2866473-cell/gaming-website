/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Activity, RotateCcw, Gauge, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  STANDARD_POLLING_LADDER,
  calculatePollingRateHz,
  getNearestStandardPollingRate
} from '../../data/pcAndDeviceToolsData';

interface SamplePoint {
  t: number;
  x: number;
  y: number;
}

const MAX_ACTIVE_GAP_MS = 100;
const PEAK_WINDOW_MS = 250;
const MIN_PEAK_SPAN_MS = 150;
const MIN_PEAK_GAPS = 6;
const MAX_STORED_GAPS = 300;
const MAX_TRAIL_POINTS = 28;

export default function PollingRateTest() {
  const [reportsCount, setReportsCount] = useState<number>(0);
  const [averageGapMs, setAverageGapMs] = useState<number | null>(null);
  const [averageHz, setAverageHz] = useState<number>(0);
  const [peakHz, setPeakHz] = useState<number>(0);
  const [coalescedSupported, setCoalescedSupported] = useState<boolean | null>(null);
  const [isMovingInside, setIsMovingInside] = useState<boolean>(false);
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);

  const lastTimestampRef = useRef<number | null>(null);
  const activeGapsRef = useRef<number[]>([]);
  const windowSamplesRef = useRef<{ t: number; gap: number }[]>([]);
  const reportsRef = useRef<number>(0);
  const peakHzRef = useRef<number>(0);
  const padRef = useRef<HTMLDivElement>(null);

  const resetTest = useCallback(() => {
    lastTimestampRef.current = null;
    activeGapsRef.current = [];
    windowSamplesRef.current = [];
    reportsRef.current = 0;
    peakHzRef.current = 0;
    setReportsCount(0);
    setAverageGapMs(null);
    setAverageHz(0);
    setPeakHz(0);
    setIsMovingInside(false);
    setTrail([]);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nativeEvent = e.nativeEvent;
    const hasCoalescedFn = typeof nativeEvent.getCoalescedEvents === 'function';
    if (coalescedSupported === null) {
      setCoalescedSupported(hasCoalescedFn);
    }

    const rawEvents = hasCoalescedFn ? nativeEvent.getCoalescedEvents() : [];
    const eventsToProcess = rawEvents && rawEvents.length > 0 ? rawEvents : [nativeEvent];

    const rect = padRef.current?.getBoundingClientRect();
    const incomingPoints: SamplePoint[] = [];

    for (const evt of eventsToProcess) {
      const t = typeof evt.timeStamp === 'number' && evt.timeStamp > 0 ? evt.timeStamp : performance.now();
      const relX = rect && rect.width > 0 ? ((evt.clientX - rect.left) / rect.width) * 100 : 50;
      const relY = rect && rect.height > 0 ? ((evt.clientY - rect.top) / rect.height) * 100 : 50;
      incomingPoints.push({ t, x: relX, y: relY });
    }

    if (incomingPoints.length === 0) return;

    setIsMovingInside(true);

    for (const pt of incomingPoints) {
      reportsRef.current += 1;

      if (lastTimestampRef.current !== null) {
        const gap = pt.t - lastTimestampRef.current;

        // Ignore duplicate zero-ms coalesced timestamps or idle pause gaps (> 100 ms)
        if (gap > 0 && gap <= MAX_ACTIVE_GAP_MS) {
          activeGapsRef.current.push(gap);
          if (activeGapsRef.current.length > MAX_STORED_GAPS) {
            activeGapsRef.current.shift();
          }

          windowSamplesRef.current.push({ t: pt.t, gap });
          const cutoff = pt.t - PEAK_WINDOW_MS;
          while (windowSamplesRef.current.length > 0 && windowSamplesRef.current[0].t < cutoff) {
            windowSamplesRef.current.shift();
          }

          if (windowSamplesRef.current.length >= MIN_PEAK_GAPS) {
            const firstT = windowSamplesRef.current[0].t;
            const span = pt.t - firstT;
            if (span >= MIN_PEAK_SPAN_MS) {
              const winSum = windowSamplesRef.current.reduce((acc, item) => acc + item.gap, 0);
              const winAvgGap = winSum / windowSamplesRef.current.length;
              const winHz = calculatePollingRateHz(winAvgGap);
              if (winHz > peakHzRef.current) {
                peakHzRef.current = winHz;
              }
            }
          }
        }
      }

      lastTimestampRef.current = pt.t;
    }

    const gaps = activeGapsRef.current;
    if (gaps.length > 0) {
      const sumGap = gaps.reduce((acc, g) => acc + g, 0);
      const meanGap = sumGap / gaps.length;
      const hz = calculatePollingRateHz(meanGap);
      setAverageGapMs(meanGap);
      setAverageHz(hz);
      setPeakHz(peakHzRef.current);
    }

    setReportsCount(reportsRef.current);

    const lastPt = incomingPoints[incomingPoints.length - 1];
    setTrail((prev) => {
      const next = [...prev, { x: lastPt.x, y: lastPt.y }];
      return next.length > MAX_TRAIL_POINTS ? next.slice(next.length - MAX_TRAIL_POINTS) : next;
    });
  };

  const handlePointerLeave = () => {
    setIsMovingInside(false);
    lastTimestampRef.current = null;
    windowSamplesRef.current = [];
  };

  const classificationHz = peakHz > 0 ? peakHz : averageHz;
  const nearestStep = useMemo(() => {
    return getNearestStandardPollingRate(classificationHz);
  }, [classificationHz]);

  const isAboveBrowserCeiling = averageHz > 1000 || peakHz > 1000;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Mouse Polling Rate Test (Hz)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              {coalescedSupported === false
                ? 'Fallback mode: plain pointermove timestamps (getCoalescedEvents unsupported)'
                : 'Unpacks getCoalescedEvents() sub-frame mouse reports when supported'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetTest}
          className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Telemetry</span>
        </button>
      </div>

      {/* Live Readouts Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Reports Counted</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {reportsCount.toLocaleString()}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Average Polling Rate</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {averageHz > 0 ? `${averageHz.toLocaleString()} Hz` : '—'}
          </span>
          {averageHz > 1000 && (
            <span className="text-[11px] font-mono text-amber-400 block mt-0.5">
              Lower bound (&gt; 1,000 Hz)
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Peak Rate (250 ms)</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-400">
            {peakHz > 0 ? `${peakHz.toLocaleString()} Hz` : '—'}
          </span>
          {peakHz > 1000 && (
            <span className="text-[11px] font-mono text-amber-400 block mt-0.5">
              Lower bound only
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Average Interval</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {averageGapMs !== null ? `${averageGapMs.toFixed(2)} ms` : '—'}
          </span>
          {nearestStep && (
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
              Nearest: {nearestStep.hz.toLocaleString()} Hz
            </span>
          )}
        </div>
      </div>

      {/* Interactive Circular Movement Pad */}
      <div
        ref={padRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`relative w-full min-h-[260px] sm:min-h-[300px] rounded-2xl border-2 transition-colors select-none touch-none overflow-hidden flex flex-col items-center justify-center p-6 text-center ${
          isMovingInside
            ? 'bg-violet-950/20 border-[var(--primary)] cursor-crosshair'
            : 'bg-[var(--bg)] border-dashed border-[var(--border)] hover:border-[var(--primary)]/70 cursor-crosshair'
        }`}
      >
        {/* Circular Guide & Live Trail SVG */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <ellipse
            cx="50"
            cy="50"
            rx="22"
            ry="32"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.35"
            strokeDasharray="1.5 1.5"
            className="text-[var(--border)] opacity-70"
          />
          {trail.length > 1 && (
            <polyline
              fill="none"
              stroke="var(--primary-light)"
              strokeWidth="0.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.65"
              points={trail.map((p) => `${p.x},${p.y}`).join(' ')}
            />
          )}
        </svg>

        <div className="relative z-10 max-w-md space-y-2 pointer-events-none">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
            <Gauge className="w-6 h-6 text-[var(--primary-light)]" />
          </div>
          {averageHz > 0 ? (
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[var(--text)]">
                {averageHz.toLocaleString()} Hz
              </div>
              <p className="text-xs font-mono tabular-nums text-[var(--text-soft)]">
                {averageGapMs !== null ? `${averageGapMs.toFixed(2)} ms avg gap` : ''} ·{' '}
                {nearestStep
                  ? nearestStep.browserReliable
                    ? `Nearest standard: ${nearestStep.hz.toLocaleString()} Hz (${nearestStep.intervalMs} ms)`
                    : `Nearest step: ${nearestStep.hz.toLocaleString()} Hz (browser lower bound)`
                  : ''}
              </p>
              <p className="text-[11px] text-[var(--muted)] pt-1">
                Keep moving your mouse in fast, continuous circles inside this pad.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-lg sm:text-xl font-bold text-[var(--text)]">
                Move Mouse Fast in Circles Inside Pad
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                Continuous fast circles keep your sensor reporting steadily so Hz = 1,000 ÷ average gap (ms) stays accurate.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Standard Polling Rate Ladder */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Standard USB Polling Rate Ladder
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Formula: Hz = 1,000 ÷ average gap between reports (ms)
            </p>
          </div>
          {nearestStep && (
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[var(--primary-light)] self-start sm:self-auto">
              Nearest: {nearestStep.hz.toLocaleString()} Hz ({nearestStep.intervalMs} ms)
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {STANDARD_POLLING_LADDER.map((step) => {
            const isNearest = nearestStep?.hz === step.hz;
            return (
              <div
                key={step.hz}
                className={`rounded-xl border p-3 text-center transition-colors ${
                  isNearest
                    ? step.browserReliable
                      ? 'bg-violet-500/15 border-[var(--primary)] shadow-sm'
                      : 'bg-amber-500/10 border-amber-500/50 shadow-sm'
                    : 'bg-[var(--surface)] border-[var(--border)]'
                }`}
              >
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <span
                    className={`text-sm font-bold font-mono tabular-nums ${
                      isNearest
                        ? step.browserReliable
                          ? 'text-[var(--primary-light)]'
                          : 'text-amber-300'
                        : 'text-[var(--text)]'
                    }`}
                  >
                    {step.hz.toLocaleString()} Hz
                  </span>
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
                  {step.intervalMs} ms
                </div>
                <div
                  className={`text-[10px] mt-1 font-medium ${
                    step.browserReliable ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {step.browserReliable ? 'Reliable' : 'Lower bound'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Browser Ceiling & Measurement Conditions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className={`rounded-xl border p-4 flex items-start gap-3 text-xs leading-relaxed ${
            isAboveBrowserCeiling
              ? 'bg-amber-500/10 border-amber-500/40 text-amber-100'
              : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)]'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isAboveBrowserCeiling ? 'text-amber-400' : 'text-[var(--primary-light)]'
            }`}
          />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Browser Ceiling Above 1,000 Hz
            </span>
            <p>
              Browser readings are reliable for <strong>125–1,000 Hz</strong> mice. Above 1,000 Hz, the browser caps and coarsens event delivery, so higher figures must be read strictly as a <strong>lower bound</strong>—never as an exact confirmation of 2,000 Hz, 4,000 Hz, or 8,000 Hz.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          {coalescedSupported ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Movement Speed &amp; Touchpad Caveat
            </span>
            <p>
              You must move fast and continuously in circles inside the pad or the measured polling rate drops when the sensor rests between steps. A laptop touchpad&apos;s rate is batched by OS gesture drivers and is not representative of a physical mouse.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
