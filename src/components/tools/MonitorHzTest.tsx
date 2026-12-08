/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Monitor, Play, Pause, RotateCcw, Info } from 'lucide-react';
import {
  STANDARD_REFRESH_LADDER,
  calculateFrameTimeMs,
  calculateRefreshRateHz,
  getNearestRefreshRung
} from '../../data/pcAndDeviceToolsData';

const ROLLING_WINDOW_MS = 2000;
const UI_UPDATE_INTERVAL_MS = 150;

export default function MonitorHzTest() {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [measuredHz, setMeasuredHz] = useState<number>(0);
  const [frameTimeMs, setFrameTimeMs] = useState<number>(0);
  const [windowFrames, setWindowFrames] = useState<number>(0);
  const [windowElapsedSec, setWindowElapsedSec] = useState<number>(0);

  const isRunningRef = useRef<boolean>(true);
  const timestampsRef = useRef<number[]>([]);
  const lastUiSyncRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 600,
    height: 96,
    dpr: 1
  });

  const drawSmoothnessStrip = useCallback((timeMs: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear dark track
    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    // Subtle vertical tick grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    const spacing = 48;
    for (let x = spacing; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Center horizontal baseline
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Smooth continuous constant-velocity gliding box (420 px/s)
    const boxWidth = 56;
    const boxHeight = 38;
    const travelRange = Math.max(120, width + boxWidth);
    const speedPxPerSec = 420;
    const posX = ((timeMs / 1000) * speedPxPerSec) % travelRange - boxWidth;
    const posY = (height - boxHeight) / 2;

    // Gliding box fill & crisp border
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(posX, posY, boxWidth, boxHeight);

    ctx.strokeStyle = '#ddd6fe';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(posX + 0.5, posY + 0.5, boxWidth - 1, boxHeight - 1);

    // Crisp center vertical crosshair inside box to judge motion clarity
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(posX + boxWidth / 2 - 1, posY + 6, 2, boxHeight - 12);

    ctx.restore();
  }, []);

  const syncCanvasResolution = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = containerRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = 96;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
  }, []);

  const resetMeasurement = useCallback(() => {
    timestampsRef.current = [];
    lastUiSyncRef.current = 0;
    setMeasuredHz(0);
    setFrameTimeMs(0);
    setWindowFrames(0);
    setWindowElapsedSec(0);
    drawSmoothnessStrip(0);
  }, [drawSmoothnessStrip]);

  useEffect(() => {
    syncCanvasResolution();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvasResolution())
        : null;
    if (observer && containerRef.current) {
      observer.observe(containerRef.current);
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        timestampsRef.current = [];
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [syncCanvasResolution]);

  useEffect(() => {
    isRunningRef.current = isRunning;
    if (!isRunning) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const step = (now: number) => {
      if (!isRunningRef.current) return;

      const buffer = timestampsRef.current;
      // Guard against long background tab suspension jumps (> 500 ms between frames)
      if (buffer.length > 0 && now - buffer[buffer.length - 1] > 500) {
        timestampsRef.current = [];
      }

      timestampsRef.current.push(now);
      const cutoff = now - ROLLING_WINDOW_MS;
      while (timestampsRef.current.length > 0 && timestampsRef.current[0] < cutoff) {
        timestampsRef.current.shift();
      }

      drawSmoothnessStrip(now);

      if (
        timestampsRef.current.length >= 4 &&
        now - lastUiSyncRef.current >= UI_UPDATE_INTERVAL_MS
      ) {
        lastUiSyncRef.current = now;
        const firstT = timestampsRef.current[0];
        const lastT = timestampsRef.current[timestampsRef.current.length - 1];
        const elapsedSec = (lastT - firstT) / 1000;
        const intervalsCount = timestampsRef.current.length - 1;

        if (elapsedSec >= 0.2 && intervalsCount > 0) {
          const hz = calculateRefreshRateHz(intervalsCount, elapsedSec);
          const ft = calculateFrameTimeMs(hz);
          setMeasuredHz(hz);
          setFrameTimeMs(ft);
          setWindowFrames(intervalsCount);
          setWindowElapsedSec(elapsedSec);
        }
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isRunning, drawSmoothnessStrip]);

  const nearestRung = useMemo(() => {
    return getNearestRefreshRung(measuredHz);
  }, [measuredHz]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Monitor Refresh Rate (Hz) Test
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Rolling 2-second requestAnimationFrame measurement · Hz = frames ÷ elapsed seconds
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="px-3.5 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Pause' : 'Resume'}</span>
          </button>
          <button
            type="button"
            onClick={resetMeasurement}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Browser Rendering Rate
          </span>
          <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
            {measuredHz > 0 ? `${measuredHz} Hz` : 'Sampling...'}
          </span>
          {nearestRung && (
            <span className="text-[11px] font-mono text-[var(--muted)] block mt-1">
              Nearest standard rung: {nearestRung.hz} Hz
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Frame Time (1,000 ÷ Hz)
          </span>
          <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[var(--text)]">
            {frameTimeMs > 0 ? `${frameTimeMs.toFixed(2)} ms` : '—'}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] block mt-1">
            2 decimal places
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Rolling 2s Sample
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {windowFrames > 0 ? `${windowFrames} frames` : '—'}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block mt-1">
            {windowElapsedSec > 0
              ? `in ${windowElapsedSec.toFixed(3)} s window`
              : 'Collecting 2.000s window'}
          </span>
        </div>
      </div>

      {/* Moving-Object Smoothness Strip (visual motion only, no smoothness grade) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Moving-Object Smoothness Strip
          </h3>
          <span className="text-xs text-[var(--muted)] font-mono">
            Driven by requestAnimationFrame · Observe motion cadence visually
          </span>
        </div>
        <div
          ref={containerRef}
          className="w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b19]"
        >
          <canvas
            ref={canvasRef}
            aria-label="Moving block motion cadence strip"
            className="w-full h-24 block"
          />
        </div>
      </div>

      {/* Standard Refresh Rate Ladder (Exact 7 Verified Rungs) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Standard Display Refresh Ladder
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Frame time (ms) = 1,000 ÷ Hz · Nearest rung to your rendered rate is highlighted
            </p>
          </div>
          {nearestRung && (
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[var(--primary-light)] self-start sm:self-auto">
              Nearest: {nearestRung.hz} Hz ({nearestRung.frameTimeMs.toFixed(2)} ms)
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {STANDARD_REFRESH_LADDER.map((step) => {
            const isNearest = nearestRung?.hz === step.hz;
            return (
              <div
                key={step.hz}
                className={`rounded-xl border p-3 text-center transition-colors ${
                  isNearest
                    ? 'bg-violet-500/15 border-[var(--primary)] shadow-sm'
                    : 'bg-[var(--surface)] border-[var(--border)]'
                }`}
              >
                <div
                  className={`text-sm font-bold font-mono tabular-nums ${
                    isNearest ? 'text-[var(--primary-light)]' : 'text-[var(--text)]'
                  }`}
                >
                  {step.hz} Hz
                </div>
                <div className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-0.5">
                  {step.frameTimeMs.toFixed(2)} ms
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Browser-Rendering Disclosure */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[var(--text-soft)] block mb-1">
            About This Browser Refresh Rate Measurement
          </span>
          <p>
            This is the refresh rate your browser is actually rendering at right now. If your monitor supports more, check that the higher rate is selected in your OS display settings and that your cable supports it.
          </p>
        </div>
      </div>
    </div>
  );
}
