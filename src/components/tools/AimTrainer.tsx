/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Target, Play, RotateCcw, Info } from 'lucide-react';
import {
  AIM_TRAINER_DURATIONS,
  AimTrainerDuration,
  AimTrainerMode,
  computeAimTrainerStats
} from '../../data/pcAndDeviceToolsData';

type SessionPhase = 'idle' | 'running' | 'finished';

interface ActiveTarget {
  x: number;
  y: number;
  radius: number;
  side: 'left' | 'right';
}

interface ClickPulseFeedback {
  x: number;
  y: number;
  hit: boolean;
  createdAt: number;
}

const TARGET_RADIUS_PX = 24;
const ARENA_PADDING_PX = 38;

function spawnNextTarget(
  width: number,
  height: number,
  mode: AimTrainerMode,
  previousSide: 'left' | 'right'
): ActiveTarget {
  const safeWidth = Math.max(width, 280);
  const safeHeight = Math.max(height, 220);
  const minY = ARENA_PADDING_PX;
  const maxY = Math.max(minY + 10, safeHeight - ARENA_PADDING_PX);
  const y = minY + Math.random() * (maxY - minY);

  if (mode === 'flick') {
    const nextSide: 'left' | 'right' = previousSide === 'left' ? 'right' : 'left';
    const edgeBand = Math.max(36, Math.min(84, safeWidth * 0.1));
    const minLeftX = ARENA_PADDING_PX;
    const maxLeftX = Math.max(minLeftX + 12, ARENA_PADDING_PX + edgeBand);
    const maxRightX = safeWidth - ARENA_PADDING_PX;
    const minRightX = Math.max(minLeftX + 12, maxRightX - edgeBand);

    const x =
      nextSide === 'left'
        ? minLeftX + Math.random() * (maxLeftX - minLeftX)
        : minRightX + Math.random() * (maxRightX - minRightX);

    return { x, y, radius: TARGET_RADIUS_PX, side: nextSide };
  }

  const minX = ARENA_PADDING_PX;
  const maxX = Math.max(minX + 12, safeWidth - ARENA_PADDING_PX);
  const x = minX + Math.random() * (maxX - minX);
  return { x, y, radius: TARGET_RADIUS_PX, side: 'left' };
}

export default function AimTrainer() {
  const [mode, setMode] = useState<AimTrainerMode>('precision');
  const [durationSec, setDurationSec] = useState<AimTrainerDuration>(30);
  const [phase, setPhase] = useState<SessionPhase>('idle');
  const [remainingMs, setRemainingMs] = useState<number>(30_000);
  const [hitTimesMs, setHitTimesMs] = useState<number[]>([]);
  const [misses, setMisses] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const phaseRef = useRef<SessionPhase>('idle');
  const modeRef = useRef<AimTrainerMode>('precision');
  const durationMsRef = useRef<number>(30_000);
  const sessionStartRef = useRef<number>(0);
  const targetSpawnTimeRef = useRef<number>(0);
  const currentTargetRef = useRef<ActiveTarget | null>(null);
  const hitTimesRef = useRef<number[]>([]);
  const missesRef = useRef<number>(0);
  const pulsesRef = useRef<ClickPulseFeedback[]>([]);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 780,
    height: 400,
    dpr: 1
  });

  modeRef.current = mode;
  durationMsRef.current = durationSec * 1000;

  const drawArena = useCallback((now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Arena backdrop
    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    // Subtle spatial reference grid
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
    ctx.lineWidth = 1;
    const gridSpacing = 48;
    for (let gx = gridSpacing; gx < width; gx += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = gridSpacing; gy < height; gy += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    // Center crosshair line cues for Flick awareness
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.16)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 16);
    ctx.lineTo(width / 2, height - 16);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active click pulses (fade over 220 ms)
    const activePulses: ClickPulseFeedback[] = [];
    for (const p of pulsesRef.current) {
      const age = now - p.createdAt;
      if (age <= 220) {
        activePulses.push(p);
        const progress = age / 220;
        const alpha = 1 - progress;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (p.hit ? 14 : 8) + progress * 16, 0, Math.PI * 2);
        ctx.strokeStyle = p.hit
          ? `rgba(16, 185, 129, ${alpha.toFixed(2)})`
          : `rgba(244, 63, 94, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    pulsesRef.current = activePulses;

    // Draw Target when running
    const target = currentTargetRef.current;
    if (phaseRef.current === 'running' && target) {
      // Outer ring
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#8b5cf6';
      ctx.fill();
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner ring
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius * 0.52, 0, Math.PI * 2);
      ctx.fillStyle = '#c4b5fd';
      ctx.fill();

      // Center bullseye dot
      ctx.beginPath();
      ctx.arc(target.x, target.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#070b19';
      ctx.fill();
    }

    ctx.restore();
  }, []);

  const syncCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = Math.max(300, Math.min(440, Math.floor(width * 0.52)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
    drawArena(performance.now());
  }, [drawArena]);

  useEffect(() => {
    syncCanvasDimensions();
    window.addEventListener('resize', syncCanvasDimensions);
    return () => {
      window.removeEventListener('resize', syncCanvasDimensions);
    };
  }, [syncCanvasDimensions]);

  const stopAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const finishSession = useCallback(
    (now: number) => {
      phaseRef.current = 'finished';
      currentTargetRef.current = null;
      setPhase('finished');
      setRemainingMs(0);
      setHitTimesMs([...hitTimesRef.current]);
      setMisses(missesRef.current);
      stopAnimationLoop();
      drawArena(now);
    },
    [drawArena, stopAnimationLoop]
  );

  const tickSession = useCallback(() => {
    if (phaseRef.current !== 'running') return;
    const now = performance.now();
    const elapsed = now - sessionStartRef.current;
    const rem = Math.max(0, durationMsRef.current - elapsed);
    setRemainingMs(rem);
    drawArena(now);

    if (rem <= 0) {
      finishSession(now);
      return;
    }

    rafRef.current = requestAnimationFrame(tickSession);
  }, [drawArena, finishSession]);

  const startSession = useCallback(() => {
    stopAnimationLoop();
    syncCanvasDimensions();
    const { width, height } = canvasSizeRef.current;

    hitTimesRef.current = [];
    missesRef.current = 0;
    pulsesRef.current = [];
    setHitTimesMs([]);
    setMisses(0);

    const now = performance.now();
    sessionStartRef.current = now;
    targetSpawnTimeRef.current = now;
    currentTargetRef.current = spawnNextTarget(width, height, modeRef.current, 'right');

    phaseRef.current = 'running';
    setPhase('running');
    setRemainingMs(durationMsRef.current);
    drawArena(now);
    rafRef.current = requestAnimationFrame(tickSession);
  }, [drawArena, stopAnimationLoop, syncCanvasDimensions, tickSession]);

  const resetSession = useCallback(() => {
    stopAnimationLoop();
    phaseRef.current = 'idle';
    currentTargetRef.current = null;
    hitTimesRef.current = [];
    missesRef.current = 0;
    pulsesRef.current = [];
    setPhase('idle');
    setRemainingMs(durationMsRef.current);
    setHitTimesMs([]);
    setMisses(0);
    drawArena(performance.now());
  }, [drawArena, stopAnimationLoop]);

  useEffect(() => {
    return () => stopAnimationLoop();
  }, [stopAnimationLoop]);

  const handleArenaPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'running') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const now = performance.now();
    if (now - sessionStartRef.current >= durationMsRef.current) {
      finishSession(now);
      return;
    }

    const canvas = canvasRef.current;
    const target = currentTargetRef.current;
    if (!canvas || !target) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const dx = clickX - target.x;
    const dy = clickY - target.y;
    const distance = Math.hypot(dx, dy);

    if (distance <= target.radius) {
      const hitDeltaMs = Math.max(0, now - targetSpawnTimeRef.current);
      hitTimesRef.current.push(hitDeltaMs);
      setHitTimesMs([...hitTimesRef.current]);
      pulsesRef.current.push({ x: target.x, y: target.y, hit: true, createdAt: now });

      const { width, height } = canvasSizeRef.current;
      currentTargetRef.current = spawnNextTarget(width, height, modeRef.current, target.side);
      targetSpawnTimeRef.current = now;
    } else {
      missesRef.current += 1;
      setMisses(missesRef.current);
      pulsesRef.current.push({ x: clickX, y: clickY, hit: false, createdAt: now });
    }

    drawArena(now);
  };

  const stats = useMemo(() => computeAimTrainerStats(hitTimesMs, misses), [hitTimesMs, misses]);

  const handleModeChange = (nextMode: AimTrainerMode) => {
    if (phaseRef.current === 'running') return;
    setMode(nextMode);
    if (phaseRef.current === 'finished') {
      resetSession();
    }
  };

  const handleDurationChange = (nextDur: AimTrainerDuration) => {
    if (phaseRef.current === 'running') return;
    setDurationSec(nextDur);
    setRemainingMs(nextDur * 1000);
    if (phaseRef.current === 'finished') {
      resetSession();
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & Mode Selection */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Mouse Warm-Up Aim Trainer
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Practice Precision or wide-angle Flick clicks over 30s or 60s and track your personal score
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Toggle */}
          <div className="inline-flex rounded-xl bg-[var(--bg)] border border-[var(--border)] p-1">
            <button
              type="button"
              disabled={phase === 'running'}
              onClick={() => handleModeChange('precision')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'precision'
                  ? 'bg-violet-600 text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              } ${phase === 'running' ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              Precision mode
            </button>
            <button
              type="button"
              disabled={phase === 'running'}
              onClick={() => handleModeChange('flick')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'flick'
                  ? 'bg-violet-600 text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              } ${phase === 'running' ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              Flick mode
            </button>
          </div>

          {/* Session Length Toggle */}
          <div className="inline-flex rounded-xl bg-[var(--bg)] border border-[var(--border)] p-1">
            {AIM_TRAINER_DURATIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                disabled={phase === 'running'}
                onClick={() => handleDurationChange(sec)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                  durationSec === sec
                    ? 'bg-[var(--surface-raised)] text-[var(--primary-light)] border border-violet-500/40'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                } ${phase === 'running' ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {sec}s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetSession}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Counter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--muted)]">
            Time Remaining
          </div>
          <div className="text-xl font-bold font-mono text-[var(--text)] mt-0.5 tabular-nums">
            {(remainingMs / 1000).toFixed(1)}s
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--muted)]">
            Hits
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5 tabular-nums">
            {stats.hits}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--muted)]">
            Misses
          </div>
          <div className="text-xl font-bold font-mono text-rose-400 mt-0.5 tabular-nums">
            {stats.misses}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--muted)]">
            Live Accuracy
          </div>
          <div className="text-xl font-bold font-mono text-[var(--primary-light)] mt-0.5 tabular-nums">
            {stats.accuracyText}
          </div>
        </div>
      </div>

      {/* Full-Width Interactive Arena */}
      <div
        ref={wrapperRef}
        className="relative w-full rounded-2xl overflow-hidden border border-[var(--border)] bg-[#070b19] select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handleArenaPointerDown}
          aria-label="Aim trainer target arena"
          className={`block w-full touch-none ${
            phase === 'running' ? 'cursor-crosshair' : 'cursor-default'
          }`}
        />

        {phase === 'idle' && (
          <div className="absolute inset-0 bg-[#070b19]/80 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="space-y-1.5 max-w-md">
              <h3 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
                {mode === 'precision' ? 'Precision Mode Ready' : 'Flick Mode Ready'}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed">
                {mode === 'precision'
                  ? 'One target appears at a random position inside the arena. Click inside each target cleanly without missing.'
                  : 'Targets alternate near the far left and far right edges for wide-angle horizontal flick practice.'}
              </p>
            </div>
            <button
              type="button"
              onClick={startSession}
              className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors shadow-lg shadow-violet-950/50 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Start {durationSec}s Session</span>
            </button>
          </div>
        )}

        {phase === 'finished' && (
          <div className="absolute inset-0 bg-[#070b19]/90 backdrop-blur-[3px] flex flex-col items-center justify-center p-5 sm:p-6">
            <div className="w-full max-w-2xl p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-5 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[var(--text)]">
                    Session Complete ({durationSec}s · {mode === 'precision' ? 'Precision' : 'Flick'})
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    Personal session summary — re-run to beat your own average.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startSession}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Play Again ({durationSec}s)</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                    Targets Hit
                  </div>
                  <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">
                    {stats.hits}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                    Misses
                  </div>
                  <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">
                    {stats.misses}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                    Accuracy
                  </div>
                  <div className="text-lg font-bold font-mono text-[var(--primary-light)] mt-0.5">
                    {stats.accuracyText}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                    Avg Hit Time
                  </div>
                  <div className="text-lg font-bold font-mono text-[var(--text)] mt-0.5">
                    {stats.avgHitTimeMs !== null ? `${stats.avgHitTimeMs} ms` : '—'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] col-span-2 sm:col-span-1">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                    Best Hit
                  </div>
                  <div className="text-lg font-bold font-mono text-cyan-300 mt-0.5">
                    {stats.bestHitTimeMs !== null ? `${stats.bestHitTimeMs} ms` : '—'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Plain Warm-up Note */}
      <div className="p-4 rounded-xl bg-[var(--surface-raised)]/40 border border-[var(--border)] flex items-start gap-2.5 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <span>
          This is a personal mouse control warm-up tool. Accuracy equals hits ÷ (hits + misses) × 100 (or{' '}
          <span className="font-mono text-[var(--text-soft)]">—</span> when 0 clicks were made). No ranks or
          external player comparisons are calculated—re-run to improve your own session average.
        </span>
      </div>
    </div>
  );
}
