/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bomb,
  CheckCircle2,
  Clock,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Timer,
  Volume2,
  VolumeX,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  CS2_BOMB_TIMINGS,
  evaluateCs2BombState,
  formatSecondsTenth,
} from '../../data/cs2PracticeAndBombData';

type TimerPhase = 'idle' | 'pre_plant' | 'planting' | 'planted' | 'defused' | 'detonated';

export default function Cs2BombTimer() {
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [hasKit, setHasKit] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Timers in seconds
  const [roundRemainingSec, setRoundRemainingSec] = useState<number>(
    CS2_BOMB_TIMINGS.regulationRoundSeconds
  );
  const [plantProgressSec, setPlantProgressSec] = useState<number>(0);
  const [elapsedPostPlantSec, setElapsedPostPlantSec] = useState<number>(0);

  // Defuse tracking (CS2 NEVER banks defuse progress!)
  const [isDefusing, setIsDefusing] = useState<boolean>(false);
  const [defuseProgressSec, setDefuseProgressSec] = useState<number>(0);
  const [lastInterruptMessage, setLastInterruptMessage] = useState<string | null>(null);

  // Optional alerts — strictly OFF by default
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastBeepMarkRef = useRef<number>(-1);

  const defuseDurationSec = hasKit
    ? CS2_BOMB_TIMINGS.defuseWithKitSeconds
    : CS2_BOMB_TIMINGS.defuseNoKitSeconds;

  const triggerAlert = useCallback(
    (freq: number, vibrateMs: number) => {
      if (soundEnabled) {
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (AudioCtx) {
            if (!audioCtxRef.current) {
              audioCtxRef.current = new AudioCtx();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended') {
              void ctx.resume();
            }
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const now = ctx.currentTime;
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.07);
          }
        } catch {
          // Ignore browser autoplay restrictions
        }
      }
      if (vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(vibrateMs);
        } catch {
          // Ignore unsupported vibration calls
        }
      }
    },
    [soundEnabled, vibrationEnabled]
  );

  // Animation frame loop with ref-backed state to resolve exact 40.0s ties cleanly
  const lastTickMsRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(elapsedPostPlantSec);
  const defuseProgressRef = useRef<number>(defuseProgressSec);
  const plantProgressRef = useRef<number>(plantProgressSec);
  const roundRemainingRef = useRef<number>(roundRemainingSec);
  const isDefusingRef = useRef<boolean>(isDefusing);

  useEffect(() => {
    elapsedRef.current = elapsedPostPlantSec;
  }, [elapsedPostPlantSec]);

  useEffect(() => {
    defuseProgressRef.current = defuseProgressSec;
  }, [defuseProgressSec]);

  useEffect(() => {
    plantProgressRef.current = plantProgressSec;
  }, [plantProgressSec]);

  useEffect(() => {
    roundRemainingRef.current = roundRemainingSec;
  }, [roundRemainingSec]);

  useEffect(() => {
    isDefusingRef.current = isDefusing;
  }, [isDefusing]);

  useEffect(() => {
    if (
      isPaused ||
      phase === 'idle' ||
      phase === 'defused' ||
      phase === 'detonated'
    ) {
      lastTickMsRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (nowMs: number) => {
      if (lastTickMsRef.current === null) {
        lastTickMsRef.current = nowMs;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.25, Math.max(0, (nowMs - lastTickMsRef.current) / 1000));
      lastTickMsRef.current = nowMs;

      if (phase === 'pre_plant') {
        const nextRound = Math.max(0, roundRemainingRef.current - dt);
        roundRemainingRef.current = nextRound;
        setRoundRemainingSec(nextRound);
      } else if (phase === 'planting') {
        const nextRound = Math.max(0, roundRemainingRef.current - dt);
        roundRemainingRef.current = nextRound;
        setRoundRemainingSec(nextRound);

        const nextPlant = plantProgressRef.current + dt;
        if (nextPlant >= CS2_BOMB_TIMINGS.plantDurationSeconds) {
          plantProgressRef.current = CS2_BOMB_TIMINGS.plantDurationSeconds;
          elapsedRef.current = 0;
          isDefusingRef.current = false;
          defuseProgressRef.current = 0;
          setPlantProgressSec(CS2_BOMB_TIMINGS.plantDurationSeconds);
          setElapsedPostPlantSec(0);
          setIsDefusing(false);
          setDefuseProgressSec(0);
          setLastInterruptMessage(null);
          lastBeepMarkRef.current = -1;
          setPhase('planted');
          triggerAlert(960, 80);
          return;
        }
        plantProgressRef.current = nextPlant;
        setPlantProgressSec(nextPlant);
      } else if (phase === 'planted') {
        const prevElapsed = elapsedRef.current;
        const rawNextElapsed = prevElapsed + dt;
        const nextElapsed = Math.min(CS2_BOMB_TIMINGS.detonationSeconds, rawNextElapsed);

        if (isDefusingRef.current) {
          const prevDef = defuseProgressRef.current;
          const nextDef = prevDef + dt;
          const remainingDefuseNeeded = defuseDurationSec - prevDef;
          const projectedFinishAt = prevElapsed + remainingDefuseNeeded;

          // Exact 40.0s tie (projectedFinishAt <= 40.0) counts as defuse complete!
          if (
            nextDef >= defuseDurationSec - 1e-9 &&
            projectedFinishAt <= CS2_BOMB_TIMINGS.detonationSeconds + 1e-6
          ) {
            const clampedFinishElapsed = Math.min(
              CS2_BOMB_TIMINGS.detonationSeconds,
              projectedFinishAt
            );
            elapsedRef.current = clampedFinishElapsed;
            defuseProgressRef.current = defuseDurationSec;
            setElapsedPostPlantSec(clampedFinishElapsed);
            setDefuseProgressSec(defuseDurationSec);
            setPhase('defused');
            triggerAlert(1380, 110);
            return;
          }

          defuseProgressRef.current = nextDef;
          setDefuseProgressSec(nextDef);
        }

        if (nextElapsed >= CS2_BOMB_TIMINGS.detonationSeconds - 1e-9) {
          elapsedRef.current = CS2_BOMB_TIMINGS.detonationSeconds;
          isDefusingRef.current = false;
          setElapsedPostPlantSec(CS2_BOMB_TIMINGS.detonationSeconds);
          setIsDefusing(false);
          setPhase('detonated');
          triggerAlert(320, 220);
          return;
        }

        elapsedRef.current = nextElapsed;
        setElapsedPostPlantSec(nextElapsed);

        // Optional beep cadence feedback
        const intSec = Math.floor(nextElapsed);
        if (intSec !== lastBeepMarkRef.current && nextElapsed < 40) {
          lastBeepMarkRef.current = intSec;
          const freq = nextElapsed >= 35 ? 1240 : nextElapsed >= 30 ? 1040 : 840;
          triggerAlert(freq, nextElapsed >= 30 ? 45 : 25);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastTickMsRef.current = null;
    };
  }, [phase, isPaused, defuseDurationSec, triggerAlert]);

  const bombEval = useMemo(
    () =>
      evaluateCs2BombState({
        elapsedPostPlantSec,
        hasKit,
        isDefusing: phase === 'defused' ? true : isDefusing,
        defuseProgressSec: phase === 'defused' ? defuseDurationSec : defuseProgressSec,
      }),
    [elapsedPostPlantSec, hasKit, isDefusing, phase, defuseDurationSec, defuseProgressSec]
  );

  // Actions
  const handleBombPlanted = () => {
    setIsPaused(false);
    elapsedRef.current = 0;
    plantProgressRef.current = 0;
    isDefusingRef.current = false;
    defuseProgressRef.current = 0;
    setElapsedPostPlantSec(0);
    setPlantProgressSec(0);
    setIsDefusing(false);
    setDefuseProgressSec(0);
    setLastInterruptMessage(null);
    lastBeepMarkRef.current = -1;
    setPhase('planted');
    triggerAlert(960, 80);
  };

  const handleStartPrePlantRound = () => {
    setIsPaused(false);
    roundRemainingRef.current = CS2_BOMB_TIMINGS.regulationRoundSeconds;
    plantProgressRef.current = 0;
    elapsedRef.current = 0;
    isDefusingRef.current = false;
    defuseProgressRef.current = 0;
    setRoundRemainingSec(CS2_BOMB_TIMINGS.regulationRoundSeconds);
    setPlantProgressSec(0);
    setElapsedPostPlantSec(0);
    setIsDefusing(false);
    setDefuseProgressSec(0);
    setLastInterruptMessage(null);
    setPhase('pre_plant');
  };

  const handleStartPlanting = () => {
    setIsPaused(false);
    plantProgressRef.current = 0;
    setPlantProgressSec(0);
    setPhase('planting');
  };

  const handleStartDefuse = () => {
    if (phase !== 'planted') return;
    setLastInterruptMessage(null);
    defuseProgressRef.current = 0;
    isDefusingRef.current = true;
    setDefuseProgressSec(0);
    setIsDefusing(true);
  };

  const handleStopInterruptDefuse = () => {
    // CS2 does NOT bank defuse progress — reset immediately to 0!
    isDefusingRef.current = false;
    defuseProgressRef.current = 0;
    setIsDefusing(false);
    setDefuseProgressSec(0);
    setLastInterruptMessage(
      `Defuse interrupted — progress reset to 0.0 s (full ${defuseDurationSec.toFixed(0)} s required again).`
    );
  };

  const handleResetAll = () => {
    setIsPaused(false);
    setPhase('idle');
    roundRemainingRef.current = CS2_BOMB_TIMINGS.regulationRoundSeconds;
    plantProgressRef.current = 0;
    elapsedRef.current = 0;
    isDefusingRef.current = false;
    defuseProgressRef.current = 0;
    setRoundRemainingSec(CS2_BOMB_TIMINGS.regulationRoundSeconds);
    setPlantProgressSec(0);
    setElapsedPostPlantSec(0);
    setIsDefusing(false);
    setDefuseProgressSec(0);
    setLastInterruptMessage(null);
    lastBeepMarkRef.current = -1;
  };

  const jumpToScenario = (
    targetElapsed: number,
    kitState: boolean,
    startDefuseImmediately: boolean
  ) => {
    setHasKit(kitState);
    setIsPaused(true);
    setPhase('planted');
    elapsedRef.current = targetElapsed;
    setElapsedPostPlantSec(targetElapsed);
    setLastInterruptMessage(null);
    if (startDefuseImmediately) {
      isDefusingRef.current = true;
      defuseProgressRef.current = 0;
      setIsDefusing(true);
      setDefuseProgressSec(0);
    } else {
      isDefusingRef.current = false;
      defuseProgressRef.current = 0;
      setIsDefusing(false);
      setDefuseProgressSec(0);
    }
  };

  const formatRoundClock = (sec: number): string => {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const fuseElapsedPct = Math.min(
    100,
    (bombEval.elapsedPostPlantSec / CS2_BOMB_TIMINGS.detonationSeconds) * 100
  );

  // Status banner theme
  const statusStyles = useMemo(() => {
    switch (bombEval.status) {
      case 'defused':
        return {
          box: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200',
          badge: 'text-emerald-300',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
        };
      case 'defuse_possible':
        return {
          box: 'bg-cyan-500/10 border-cyan-500/40 text-cyan-100',
          badge: 'text-cyan-300',
          icon: <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />,
        };
      case 'only_kit_possible':
        return {
          box: 'bg-amber-500/15 border-amber-500/40 text-amber-100',
          badge: 'text-amber-300',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
        };
      case 'too_late':
      case 'detonated':
      default:
        return {
          box: 'bg-red-500/15 border-red-500/40 text-red-100',
          badge: 'text-red-300',
          icon: <XCircle className="w-5 h-5 text-red-400 shrink-0" />,
        };
    }
  }, [bombEval.status]);

  return (
    <div className="space-y-6">
      {/* Header + Optional Alert Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Timer className="w-4 h-4 shrink-0" />
            <span>40.0 s C4 Fuse · 5 s / 10 s Defuse · 3.2 s Plant · No Progress Banking</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Bomb Timer &amp; Defuse Window Tracker
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Sound {soundEnabled ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setVibrationEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              vibrationEnabled
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Vibrate {vibrationEnabled ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Top Controls: Big Tap Target BOMB PLANTED + Kit Toggle + Pre-Plant Toggle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Big Tap Target */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleBombPlanted}
            className="w-full py-6 px-6 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-light)] active:scale-[0.99] text-white font-extrabold text-xl sm:text-2xl tracking-wide shadow-lg border border-white/10 transition-all cursor-pointer flex items-center justify-center gap-3"
          >
            <Bomb className="w-7 h-7 shrink-0" />
            <span>BOMB PLANTED (40.0 s)</span>
          </button>

          {/* Optional Pre-Plant 115 s Mode */}
          <div className="bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Optional Pre-Plant Mode (1:55 / 115 s Round)</span>
              </div>
              <div className="text-[11px] font-mono text-[var(--muted)] mt-0.5">
                {phase === 'pre_plant' || phase === 'planting'
                  ? `Round Clock: ${formatRoundClock(roundRemainingSec)} (${roundRemainingSec.toFixed(1)} s)`
                  : 'Starts 115 s round clock + 3.2 s planting indicator'}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handleStartPrePlantRound}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:border-[var(--accent)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer transition-colors"
              >
                Start 115 s Round
              </button>
              <button
                type="button"
                onClick={handleStartPlanting}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-semibold text-amber-200 cursor-pointer transition-colors"
              >
                {phase === 'planting'
                  ? `Planting… (${plantProgressSec.toFixed(1)} / 3.2 s)`
                  : 'Plant Bomb (3.2 s)'}
              </button>
            </div>
          </div>

          {phase === 'planting' && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-amber-200">
                <span>Planting C4…</span>
                <span className="tabular-nums">
                  {plantProgressSec.toFixed(1)} s / 3.2 s
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[var(--bg)] overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-75"
                  style={{
                    width: `${Math.min(
                      100,
                      (plantProgressSec / CS2_BOMB_TIMINGS.plantDurationSeconds) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Kit Toggle & Last-Safe-Start Cutoffs */}
        <div className="lg:col-span-6 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Defuser Equipment
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setHasKit(true)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  hasKit
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-white'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">With Defuse Kit</div>
                <div className="text-[11px] font-mono text-[var(--accent)] mt-0.5">
                  5.0 s defuse · Cutoff 35.0 s
                </div>
              </button>

              <button
                type="button"
                onClick={() => setHasKit(false)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  !hasKit
                    ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">No Defuse Kit</div>
                <div className="text-[11px] font-mono text-[var(--primary-light)] mt-0.5">
                  10.0 s defuse · Cutoff 30.0 s
                </div>
              </button>
            </div>
          </div>

          {/* Last-Safe-Start Reference Bar */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[var(--border)]">
            <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                No-Kit Last Safe Start
              </div>
              <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)]">
                30.0 s elapsed
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                With-Kit Last Safe Start
              </div>
              <div className="text-sm font-bold font-mono tabular-nums text-[var(--accent)]">
                35.0 s elapsed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Countdown & Timeline Display */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
              Remaining to Detonation (mp_c4timer 40)
            </div>
            <div className="flex items-baseline gap-4 flex-wrap">
              <span className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-white">
                {formatSecondsTenth(bombEval.remainingToDetonationSec)} s
              </span>
              <span className="text-sm font-mono tabular-nums text-[var(--accent)]">
                Elapsed: T+{formatSecondsTenth(bombEval.elapsedPostPlantSec)} s
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(phase === 'planted' || phase === 'pre_plant' || phase === 'planting') && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] cursor-pointer"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            )}

            {!isDefusing ? (
              <button
                type="button"
                onClick={handleStartDefuse}
                disabled={phase !== 'planted'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <Wrench className="w-4 h-4" />
                <span>START DEFUSE ({defuseDurationSec.toFixed(0)} s)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopInterruptDefuse}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>STOP — interrupted</span>
              </button>
            )}
          </div>
        </div>

        {/* 40s Fuse Bar with 30.0s & 35.0s Markers */}
        <div className="space-y-2">
          <div className="relative w-full h-5 rounded-full bg-[var(--bg)] border border-[var(--border)] overflow-hidden">
            {/* Possible / Only-Kit / Too-Late zone hints */}
            <div
              className="absolute inset-y-0 left-0 bg-cyan-500/15"
              style={{ width: '75%' }}
            />
            <div
              className="absolute inset-y-0 bg-amber-500/20"
              style={{ left: '75%', width: '12.5%' }}
            />
            <div
              className="absolute inset-y-0 bg-red-500/20"
              style={{ left: '87.5%', width: '12.5%' }}
            />

            {/* Elapsed progress */}
            <div
              className={`relative z-10 h-full transition-all duration-75 ${
                bombEval.status === 'defused'
                  ? 'bg-emerald-500'
                  : bombEval.status === 'too_late' || bombEval.status === 'detonated'
                    ? 'bg-red-500'
                    : bombEval.status === 'only_kit_possible'
                      ? 'bg-amber-400'
                      : 'bg-[var(--primary)]'
              }`}
              style={{ width: `${fuseElapsedPct}%` }}
            />

            {/* 30.0s Marker (75%) */}
            <div
              className="absolute inset-y-0 w-0.5 bg-white/80 z-20"
              style={{ left: '75%' }}
              title="30.0 s — Last safe start without kit"
            />
            {/* 35.0s Marker (87.5%) */}
            <div
              className="absolute inset-y-0 w-0.5 bg-amber-300 z-20"
              style={{ left: '87.5%' }}
              title="35.0 s — Last safe start with kit"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted)]">
            <span>0.0 s (Plant)</span>
            <span>30.0 s (No-Kit Cutoff)</span>
            <span>35.0 s (Kit Cutoff)</span>
            <span>40.0 s (Boom)</span>
          </div>
        </div>

        {/* Active Defuse Progress Bar */}
        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--text)]">
              Defuse Progress ({hasKit ? '5.0 s Kit' : '10.0 s No Kit'})
            </span>
            <span className="font-mono tabular-nums text-[var(--accent)]">
              {bombEval.defuseProgressSec.toFixed(1)} s / {defuseDurationSec.toFixed(1)} s (
              {bombEval.defuseProgressPct.toFixed(0)}%)
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-[var(--surface-raised)] overflow-hidden">
            <div
              className={`h-full transition-all duration-75 ${
                bombEval.status === 'too_late' ? 'bg-red-500' : 'bg-emerald-400'
              }`}
              style={{ width: `${bombEval.defuseProgressPct}%` }}
            />
          </div>
          {lastInterruptMessage && (
            <div className="text-xs font-medium text-amber-300 pt-1">
              {lastInterruptMessage}
            </div>
          )}
        </div>

        {/* Clear Three-State + Outcome Status Banner */}
        <div className={`p-4 rounded-xl border flex items-start gap-3 ${statusStyles.box}`}>
          {statusStyles.icon}
          <div className="space-y-0.5">
            <div className={`text-sm font-bold ${statusStyles.badge}`}>
              {bombEval.statusHeadline}
            </div>
            <div className="text-xs opacity-90">{bombEval.statusDetail}</div>
          </div>
        </div>
      </div>

      {/* Interactive Scenario Checkpoints + No-Banking Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
            Quick Test Timestamps (Inspect Windows Without Waiting)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => jumpToScenario(20.0, true, true)}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:border-[var(--accent)] border border-[var(--border)] text-xs text-[var(--text)] cursor-pointer"
            >
              T+20.0 s · Kit ON · Start Defuse
            </button>
            <button
              type="button"
              onClick={() => jumpToScenario(32.0, true, false)}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:border-amber-400 border border-[var(--border)] text-xs text-amber-200 cursor-pointer"
            >
              T+32.0 s · Only-Kit Window
            </button>
            <button
              type="button"
              onClick={() => jumpToScenario(36.0, false, true)}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:border-red-400 border border-[var(--border)] text-xs text-red-300 cursor-pointer"
            >
              T+36.0 s · No Kit (Too Late)
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-start gap-2.5 text-xs">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1 text-[var(--text-soft)]">
            <div className="font-bold text-[var(--text)]">
              CS2 Does Not Bank Defuse Progress
            </div>
            <p>
              Unlike games with halfway checkpoints, tapping or releasing a defuse in CS2 resets
              progress immediately to <strong>0.0 s</strong>. Re-sticking requires the full{' '}
              <strong>10.0 s</strong> (no kit) or <strong>5.0 s</strong> (with kit).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
