/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, RotateCcw, Eraser, Info } from 'lucide-react';
import {
  DEFAULT_STICK_DRIFT_THRESHOLD,
  MAX_STICK_DRIFT_THRESHOLD,
  MIN_STICK_DRIFT_THRESHOLD,
  STICK_REST_SETTLE_MS,
  calculateStickMagnitude,
  evaluateStickThreshold,
  formatStickOffset
} from '../../data/pcAndDeviceToolsData';

interface StickRestSnapshot {
  x: number;
  y: number;
  magnitude: number;
}

interface StickUiState {
  liveX: number;
  liveY: number;
  liveMagnitude: number;
  restSnapshot: StickRestSnapshot | null;
  settleRemainingMs: number;
}

interface StickTracker {
  anchorX: number;
  anchorY: number;
  untouchedSince: number;
  trail: { x: number; y: number }[];
  restSnapshot: StickRestSnapshot | null;
}

function createInitialUiState(): StickUiState {
  return {
    liveX: 0,
    liveY: 0,
    liveMagnitude: 0,
    restSnapshot: null,
    settleRemainingMs: STICK_REST_SETTLE_MS
  };
}

function createInitialTracker(now: number): StickTracker {
  return {
    anchorX: 0,
    anchorY: 0,
    untouchedSince: now,
    trail: [],
    restSnapshot: null
  };
}

const MOVEMENT_EPSILON = 0.015;
const MAX_REST_CENTER_MAGNITUDE = 0.4;
const MAX_TRAIL_POINTS = 180;

export default function StickDriftTest() {
  const [connectedIds, setConnectedIds] = useState<{ index: number; id: string; axesCount: number }[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [threshold, setThreshold] = useState<number>(DEFAULT_STICK_DRIFT_THRESHOLD);
  const [leftUi, setLeftUi] = useState<StickUiState>(createInitialUiState);
  const [rightUi, setRightUi] = useState<StickUiState>(createInitialUiState);

  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftTrackerRef = useRef<StickTracker>(createInitialTracker(performance.now()));
  const rightTrackerRef = useRef<StickTracker>(createInitialTracker(performance.now()));
  const thresholdRef = useRef<number>(threshold);
  const lastUiCommitRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    thresholdRef.current = threshold;
  }, [threshold]);

  const drawStickPlot = useCallback(
    (
      canvas: HTMLCanvasElement | null,
      x: number,
      y: number,
      trail: { x: number; y: number }[],
      refRadius: number
    ) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssSize = 240;
      if (canvas.width !== cssSize * dpr || canvas.height !== cssSize * dpr) {
        canvas.width = cssSize * dpr;
        canvas.height = cssSize * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#070b19';
      ctx.fillRect(0, 0, cssSize, cssSize);

      const cx = cssSize / 2;
      const cy = cssSize / 2;
      const radius = cssSize * 0.42;

      // Outer unit circle (-1..+1)
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#0c1228';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Crosshairs at (0, 0)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();

      // User reference threshold ring
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * refRadius, 0, Math.PI * 2);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // Rotation trail
      if (trail.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const px = cx + Math.max(-1, Math.min(1, trail[i].x)) * radius;
          const py = cy + Math.max(-1, Math.min(1, trail[i].y)) * radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Live stick dot
      const dotX = cx + Math.max(-1, Math.min(1, x)) * radius;
      const dotY = cy + Math.max(-1, Math.min(1, y)) * radius;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#34d399';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    },
    []
  );

  const updateTracker = (
    tracker: StickTracker,
    x: number,
    y: number,
    now: number
  ): StickUiState => {
    const liveMagnitude = calculateStickMagnitude(x, y);
    const isNearCenter = liveMagnitude <= MAX_REST_CENTER_MAGNITUDE;
    const movedDist = Math.hypot(x - tracker.anchorX, y - tracker.anchorY);
    if (!isNearCenter || movedDist > MOVEMENT_EPSILON) {
      tracker.anchorX = x;
      tracker.anchorY = y;
      tracker.untouchedSince = now;
      tracker.restSnapshot = null;
    }

    const lastTrail = tracker.trail[tracker.trail.length - 1];
    if (!lastTrail || Math.hypot(x - lastTrail.x, y - lastTrail.y) > 0.008) {
      tracker.trail.push({ x, y });
      if (tracker.trail.length > MAX_TRAIL_POINTS) {
        tracker.trail.shift();
      }
    }

    const elapsed = now - tracker.untouchedSince;
    const settleRemainingMs = Math.max(0, STICK_REST_SETTLE_MS - elapsed);

    if (isNearCenter && elapsed >= STICK_REST_SETTLE_MS) {
      tracker.restSnapshot = {
        x,
        y,
        magnitude: liveMagnitude
      };
    }

    return {
      liveX: x,
      liveY: y,
      liveMagnitude,
      restSnapshot: tracker.restSnapshot,
      settleRemainingMs
    };
  };

  useEffect(() => {
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      const rawPads =
        typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
          ? navigator.getGamepads()
          : [];
      const activePads: { pad: Gamepad; id: string; index: number }[] = [];
      for (let i = 0; i < rawPads.length; i++) {
        const p = rawPads[i];
        if (p && p.connected) {
          activePads.push({ pad: p, id: p.id || `Controller ${p.index}`, index: p.index });
        }
      }

      if (now - lastUiCommitRef.current >= 60) {
        setConnectedIds(
          activePads.map((a) => ({
            index: a.index,
            id: a.id,
            axesCount: a.pad.axes.length
          }))
        );
      }

      const chosen =
        activePads.find((a) => a.index === selectedIndex)?.pad ?? activePads[0]?.pad;

      if (chosen) {
        const lx = chosen.axes[0] ?? 0;
        const ly = chosen.axes[1] ?? 0;
        const rx = chosen.axes[2] ?? 0;
        const ry = chosen.axes[3] ?? 0;

        const nextLeft = updateTracker(leftTrackerRef.current, lx, ly, now);
        const nextRight = updateTracker(rightTrackerRef.current, rx, ry, now);

        drawStickPlot(
          leftCanvasRef.current,
          lx,
          ly,
          leftTrackerRef.current.trail,
          thresholdRef.current
        );
        drawStickPlot(
          rightCanvasRef.current,
          rx,
          ry,
          rightTrackerRef.current.trail,
          thresholdRef.current
        );

        if (now - lastUiCommitRef.current >= 60) {
          lastUiCommitRef.current = now;
          setLeftUi(nextLeft);
          setRightUi(nextRight);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [drawStickPlot, selectedIndex]);

  const handleClearTrails = () => {
    leftTrackerRef.current.trail = [];
    rightTrackerRef.current.trail = [];
  };

  const handleResetHold = () => {
    const now = performance.now();
    leftTrackerRef.current.untouchedSince = now;
    leftTrackerRef.current.restSnapshot = null;
    rightTrackerRef.current.untouchedSince = now;
    rightTrackerRef.current.restSnapshot = null;
    setLeftUi((prev) => ({ ...prev, restSnapshot: null, settleRemainingMs: STICK_REST_SETTLE_MS }));
    setRightUi((prev) => ({ ...prev, restSnapshot: null, settleRemainingMs: STICK_REST_SETTLE_MS }));
  };

  const activeMeta = connectedIds.find((c) => c.index === selectedIndex) ?? connectedIds[0];

  const renderStickCard = (
    title: string,
    axesLabel: string,
    ui: StickUiState,
    canvasRef: React.RefObject<HTMLCanvasElement | null>
  ) => {
    const rest = ui.restSnapshot;
    const thresholdEval = rest ? evaluateStickThreshold(rest.magnitude, threshold) : null;

    return (
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">{title}</h3>
            <span className="text-[11px] font-mono text-[var(--muted)]">{axesLabel}</span>
          </div>
          <span className="text-xs font-mono font-bold tabular-nums text-emerald-400">
            Live ({formatStickOffset(ui.liveX)}, {formatStickOffset(ui.liveY)})
          </span>
        </div>

        {/* 2D Plot Canvas */}
        <div className="flex justify-center">
          <div className="rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b19]">
            <canvas
              ref={canvasRef}
              width={240}
              height={240}
              aria-label={`${title} 2D position plot`}
              className="w-[240px] h-[240px] block"
            />
          </div>
        </div>

        {/* 2-Second Untouched Rest Readout */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--text)]">
              2-Second Untouched Rest Readout
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
              {rest
                ? 'Recorded (2.0s still)'
                : `Hold untouched: ${(ui.settleRemainingMs / 1000).toFixed(1)}s`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2">
              <span className="text-[10px] text-[var(--muted)] block">Rest X</span>
              <span className="text-sm font-mono font-bold tabular-nums text-[var(--text)]">
                {rest ? formatStickOffset(rest.x) : '—'}
              </span>
            </div>
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2">
              <span className="text-[10px] text-[var(--muted)] block">Rest Y</span>
              <span className="text-sm font-mono font-bold tabular-nums text-[var(--text)]">
                {rest ? formatStickOffset(rest.y) : '—'}
              </span>
            </div>
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2">
              <span className="text-[10px] text-[var(--muted)] block">Rest √(x²+y²)</span>
              <span className="text-sm font-mono font-extrabold tabular-nums text-[var(--primary-light)]">
                {rest ? formatStickOffset(rest.magnitude) : '—'}
              </span>
            </div>
          </div>

          {thresholdEval && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs font-semibold text-center ${
                thresholdEval.isAboveThreshold
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              {thresholdEval.statusText} ({threshold.toFixed(2)})
            </div>
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Crosshair className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Stick Drift &amp; 2-Second Rest Offset Plotter
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Rotate sticks to trace movement, then leave untouched for 2 seconds to measure rest magnitude √(x² + y²)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleClearTrails}
            className="px-3 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear Trails</span>
          </button>

          <button
            type="button"
            onClick={handleResetHold}
            className="px-3 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Re-sample 2s Rest</span>
          </button>
        </div>
      </div>

      {/* Reference Threshold Slider */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label
            htmlFor="stick-threshold-slider"
            className="text-xs sm:text-sm font-bold text-[var(--text)]"
          >
            User Reference Threshold (your own reference line, not an official standard)
          </label>
          <span className="text-base font-mono font-extrabold tabular-nums text-amber-300">
            {threshold.toFixed(2)}
          </span>
        </div>

        <input
          id="stick-threshold-slider"
          type="range"
          min={MIN_STICK_DRIFT_THRESHOLD}
          max={MAX_STICK_DRIFT_THRESHOLD}
          step="0.01"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />

        <div className="flex justify-between text-[11px] font-mono tabular-nums text-[var(--muted)]">
          <span>0.02</span>
          <span>0.10 (default)</span>
          <span>0.30</span>
        </div>
      </div>

      {/* Waiting vs Connected Controller Plots */}
      {!activeMeta ? (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-10 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
            <Crosshair className="w-7 h-7 text-[var(--primary-light)]" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Connect your controller and press any button
          </h3>
          <p className="text-xs text-[var(--muted)] max-w-md mx-auto leading-relaxed">
            Press any button or nudge a thumbstick so the browser exposes your controller&apos;s raw X/Y axes.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] text-[var(--muted)] mr-2">Connected Controller:</span>
              <span className="text-xs font-mono font-bold text-[var(--text)] break-words">
                {activeMeta.id}
              </span>
            </div>
            {connectedIds.length > 1 && (
              <select
                aria-label="Select controller"
                value={activeMeta.index}
                onChange={(e) => setSelectedIndex(Number(e.target.value))}
                className="field px-2.5 py-1 text-xs max-w-[240px] truncate cursor-pointer"
              >
                {connectedIds.map((c) => (
                  <option key={c.index} value={c.index}>
                    #{c.index}: {c.id}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {renderStickCard('Left Stick', 'Axes 0 (X) & 1 (Y)', leftUi, leftCanvasRef)}
            {activeMeta.axesCount >= 4 &&
              renderStickCard('Right Stick', 'Axes 2 (X) & 3 (Y)', rightUi, rightCanvasRef)}
          </div>
        </>
      )}

      {/* Plain Explanation & Verified Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              How to Read Your Resting Offset Number
            </span>
            <p>
              A healthy stick reports values near (0, 0) at rest; a worn stick reports a constant offset, so your character or camera moves on its own. This test shows your exact offset number so you can set an in-game deadzone larger than the offset.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              No Pass / Fail Verdict
            </span>
            <p>
              The Gamepad API reports strictly what the controller sends; it cannot certify hardware health, and no official drift threshold exists. The 0.02–0.30 slider is a personal reference line only—sticks and games differ, so the measured offset number is the result.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
