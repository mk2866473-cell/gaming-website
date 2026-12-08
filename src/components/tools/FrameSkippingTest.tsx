/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Layers, Play, Pause, RotateCcw, Info, Eye } from 'lucide-react';
import {
  FrameDeltaSummary,
  analyzeFrameDeltas,
  calculateRefreshRateHz
} from '../../data/pcAndDeviceToolsData';

type PatternVariant = 'both' | 'grid' | 'bar';

const TOTAL_CELLS = 60;
const BAR_COLUMNS = 30;
const UI_SYNC_INTERVAL_MS = 160;
const MAX_STORED_DELTAS = 1200;

export default function FrameSkippingTest() {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [variant, setVariant] = useState<PatternVariant>('both');
  const [summary, setSummary] = useState<FrameDeltaSummary>({
    totalDeltas: 0,
    medianDeltaMs: null,
    thresholdMs: null,
    irregularCount: 0
  });
  const [estimatedHz, setEstimatedHz] = useState<number>(0);

  const isRunningRef = useRef<boolean>(true);
  const frameIndexRef = useRef<number>(0);
  const prevActiveCellRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);
  const deltasRef = useRef<number[]>([]);
  const lastUiSyncRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barWrapperRef = useRef<HTMLDivElement | null>(null);
  const barSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 600,
    height: 76,
    dpr: 1
  });

  const drawMovingBarFrame = useCallback((stepIdx: number) => {
    const canvas = barCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = barSizeRef.current;
    const colWidth = width / BAR_COLUMNS;
    const activeCol = stepIdx % BAR_COLUMNS;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear track background
    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    // Subtle column grid separators
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= BAR_COLUMNS; i++) {
      const x = Math.round(i * colWidth) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Highlight exact 1-column bar for this animation frame
    const bx = activeCol * colWidth;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(bx + 1, 6, Math.max(4, colWidth - 2), height - 12);

    // Column index indicator on dark background cleanly below/above? Crisp centered label on lit bar
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (colWidth >= 16) {
      ctx.fillText(String(activeCol + 1), bx + colWidth / 2, height / 2);
    }

    ctx.restore();
  }, []);

  const syncBarCanvasSize = useCallback(() => {
    const canvas = barCanvasRef.current;
    const wrapper = barWrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = 76;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    barSizeRef.current = { width, height, dpr };
    drawMovingBarFrame(frameIndexRef.current);
  }, [drawMovingBarFrame]);

  const setActiveCellHighlight = useCallback((nextIndex: number) => {
    const prevIdx = prevActiveCellRef.current;
    if (prevIdx !== null && cellRefs.current[prevIdx]) {
      cellRefs.current[prevIdx]?.setAttribute('data-active', 'false');
    }
    const nextEl = cellRefs.current[nextIndex];
    if (nextEl) {
      nextEl.setAttribute('data-active', 'true');
    }
    prevActiveCellRef.current = nextIndex;
  }, []);

  const resetRun = useCallback(() => {
    frameIndexRef.current = 0;
    lastTimestampRef.current = null;
    deltasRef.current = [];
    lastUiSyncRef.current = 0;
    setActiveCellHighlight(0);
    drawMovingBarFrame(0);
    setSummary({
      totalDeltas: 0,
      medianDeltaMs: null,
      thresholdMs: null,
      irregularCount: 0
    });
    setEstimatedHz(0);
  }, [drawMovingBarFrame, setActiveCellHighlight]);

  useEffect(() => {
    syncBarCanvasSize();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncBarCanvasSize())
        : null;
    if (observer && barWrapperRef.current) {
      observer.observe(barWrapperRef.current);
    }

    const handleVisibility = () => {
      lastTimestampRef.current = null;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncBarCanvasSize, variant]);

  useEffect(() => {
    isRunningRef.current = isRunning;
    if (!isRunning) {
      lastTimestampRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = (now: number) => {
      if (!isRunningRef.current) return;

      const idx = frameIndexRef.current;
      const cellIdx = idx % TOTAL_CELLS;

      setActiveCellHighlight(cellIdx);
      drawMovingBarFrame(idx);

      if (lastTimestampRef.current !== null) {
        const delta = now - lastTimestampRef.current;
        // Skip massive background tab sleep deltas (> 500 ms)
        if (delta > 0 && delta <= 500) {
          deltasRef.current.push(delta);
          if (deltasRef.current.length > MAX_STORED_DELTAS) {
            deltasRef.current.shift();
          }
        }
      }
      lastTimestampRef.current = now;
      frameIndexRef.current += 1;

      if (now - lastUiSyncRef.current >= UI_SYNC_INTERVAL_MS && deltasRef.current.length > 0) {
        lastUiSyncRef.current = now;
        const analyzed = analyzeFrameDeltas(deltasRef.current);
        setSummary(analyzed);
        if (analyzed.medianDeltaMs && analyzed.medianDeltaMs > 0) {
          setEstimatedHz(calculateRefreshRateHz(1, analyzed.medianDeltaMs / 1000));
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isRunning, drawMovingBarFrame, setActiveCellHighlight]);

  const showGrid = variant === 'both' || variant === 'grid';
  const showBar = variant === 'both' || variant === 'bar';

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Frame Skipping Test (60-Cell Sequence)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Advances strictly 1 step per animation frame · Visual continuity is the primary check
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
            {(
              [
                { id: 'both', label: 'Both Views' },
                { id: 'grid', label: '60-Cell Grid' },
                { id: 'bar', label: 'Moving Bar' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVariant(opt.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  variant === opt.id
                    ? 'bg-[var(--surface-raised)] text-[var(--text)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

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
            onClick={resetRun}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Browser rAF Delta Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Irregular Frames Detected by Browser
          </span>
          <span
            className={`text-2xl sm:text-3xl font-extrabold font-mono tabular-nums ${
              summary.irregularCount > 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {summary.irregularCount}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
            {summary.thresholdMs !== null
              ? `Frames > ${summary.thresholdMs.toFixed(2)} ms (1.5× median)`
              : 'Threshold: > 1.5× median delta'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Median Frame Delta
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)]">
            {summary.medianDeltaMs !== null ? `${summary.medianDeltaMs.toFixed(2)} ms` : '—'}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
            {estimatedHz > 0 ? `~${estimatedHz} Hz browser cadence` : 'Measuring rAF deltas'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Frame Deltas Logged
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
            {summary.totalDeltas.toLocaleString()}
          </span>
          <span className="text-[11px] text-[var(--muted)] block mt-0.5">
            Browser-side observation only
          </span>
        </div>
      </div>

      {/* 60-Cell Sequential Frame Grid */}
      {showGrid && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              60-Cell Numbered Frame Sequence
            </h3>
            <span className="text-xs text-[var(--muted)]">
              Watch for jumped or repeated numbers across consecutive cells
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-1.5">
            {Array.from({ length: TOTAL_CELLS }, (_, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  cellRefs.current[idx] = el;
                }}
                data-active={idx === 0 ? 'true' : 'false'}
                className="h-10 rounded-lg border border-[var(--border)] bg-[#070b19] text-[var(--muted)] font-mono text-xs font-bold tabular-nums flex items-center justify-center select-none data-[active=true]:bg-white data-[active=true]:text-slate-950 data-[active=true]:border-white"
              >
                {idx + 1}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Moving Bar Variant */}
      {showBar && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Moving Bar Sequence Strip (30 Columns)
            </h3>
            <span className="text-xs text-[var(--muted)]">
              Steps 1 column per rAF tick · Breaks or doubled bars indicate missed sequence alignment
            </span>
          </div>

          <div
            ref={barWrapperRef}
            className="w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b19]"
          >
            <canvas
              ref={barCanvasRef}
              aria-label="Moving frame sequence bar"
              className="w-full h-[76px] block"
            />
          </div>
        </div>
      )}

      {/* Honest Explanations: Frame Skipping & Primary Visual Check */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Eye className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Visual Check Is the Primary Test
            </span>
            <p>
              <strong>Frame skipping</strong> occurs when a display drops frames that the GPU sent—most commonly seen with overclocked monitors or certain TV panels. Follow the lit square or moving bar across the grid (or take a short camera exposure): if the display skips frames, cells in the sequence will visibly appear jumped or repeated.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Browser-Side Delta Observation
            </span>
            <p>
              The counter above reports <strong>irregular frames detected by the browser</strong> whenever a <code>requestAnimationFrame</code> timestamp gap exceeds <strong>1.5× the median delta</strong>. This reflects browser and OS frame scheduling to the tab—it is a browser-side observation, not a hardware panel certification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
