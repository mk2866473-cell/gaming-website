/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  SPIKE_BEEP_PHASES,
  VALORANT_SPIKE_ROUND_TIMINGS,
  evaluateDefuseWindow,
  getSpikeBeepPhase,
} from '../../data/valorantTimerUltData';
import { useSharedValorantTimer } from '../../hooks/useSharedValorantTimer';

type SecondaryClockKind = 'round' | 'plant' | 'post_round';

const SECONDARY_CLOCKS: {
  id: SecondaryClockKind;
  label: string;
  durationSec: number;
  note: string;
}[] = [
  {
    id: 'round',
    label: 'Round Timer (100s)',
    durationSec: VALORANT_SPIKE_ROUND_TIMINGS.roundTimerSeconds,
    note: 'Standard regulation round phase prior to plant',
  },
  {
    id: 'plant',
    label: 'Plant Channel (4s)',
    durationSec: VALORANT_SPIKE_ROUND_TIMINGS.plantTimeSeconds,
    note: 'Time required to complete Spike plant',
  },
  {
    id: 'post_round',
    label: 'Post-Round (7s)',
    durationSec: VALORANT_SPIKE_ROUND_TIMINGS.postRoundSeconds,
    note: 'Post-round celebration & weapon pickup window',
  },
];

export default function ValorantSpikeTimer() {
  // Primary shared countdown engine (45.0s Spike detonation)
  const spikeTimer = useSharedValorantTimer(
    VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds * 1000
  );

  // Secondary shared countdown engine (100s / 4s / 7s reference timer)
  const [secondaryKind, setSecondaryKind] = useState<SecondaryClockKind>('round');
  const secondaryTimer = useSharedValorantTimer(
    VALORANT_SPIKE_ROUND_TIMINGS.roundTimerSeconds * 1000
  );

  // Live Defusing Mode state (uses banked progress at 3.5s checkpoint)
  const [isDefusing, setIsDefusing] = useState<boolean>(false);
  const [bankedDefuseSeconds, setBankedDefuseSeconds] = useState<number>(0);
  const [defuseStartElapsedPostPlant, setDefuseStartElapsedPostPlant] = useState<number | null>(null);
  const [liveDefuseSegmentSeconds, setLiveDefuseSegmentSeconds] = useState<number>(0);
  const [defuseCompleted, setDefuseCompleted] = useState<boolean>(false);
  const defuseAnchorRef = useRef<{ startedAtPerfMs: number; startingPostPlant: number } | null>(null);

  // Visual & optional device audio beep state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [visualBeatPulse, setVisualBeatPulse] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastBeepEpochRef = useRef<number>(-1);

  const playDeviceBeep = useCallback((ratePerSecond: 1 | 2 | 4 | 7) => {
    setVisualBeatPulse(true);
    window.setTimeout(() => setVisualBeatPulse(false), 90);

    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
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
      osc.frequency.value =
        ratePerSecond === 7
          ? 1240
          : ratePerSecond === 4
            ? 1040
            : ratePerSecond === 2
              ? 880
              : 740;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch {
      // Audio playback skipped cleanly if blocked by browser autoplay policy
    }
  }, [soundEnabled]);

  const activePhase = useMemo(
    () => getSpikeBeepPhase(spikeTimer.remainingSeconds),
    [spikeTimer.remainingSeconds]
  );

  // Trigger synchronized visual & optional audio pulse while Spike countdown is running
  useEffect(() => {
    if (spikeTimer.status !== 'running' || defuseCompleted) {
      lastBeepEpochRef.current = -1;
      return;
    }
    const phase = getSpikeBeepPhase(spikeTimer.remainingSeconds);
    const epoch = Math.floor(spikeTimer.elapsedSeconds * phase.ratePerSecond);
    if (epoch !== lastBeepEpochRef.current) {
      lastBeepEpochRef.current = epoch;
      playDeviceBeep(phase.ratePerSecond);
    }
  }, [
    spikeTimer.status,
    spikeTimer.elapsedSeconds,
    spikeTimer.remainingSeconds,
    defuseCompleted,
    playDeviceBeep,
  ]);

  // Track live defuse progression when Defusing Mode is active
  useEffect(() => {
    if (!isDefusing) return;
    let rafId: number | null = null;

    const updateDefuse = () => {
      if (spikeTimer.status === 'completed') {
        setIsDefusing(false);
        return;
      }
      const anchor = defuseAnchorRef.current;
      if (!anchor) return;
      const heldSec = Math.max(0, (performance.now() - anchor.startedAtPerfMs) / 1000);
      const totalWithBank = bankedDefuseSeconds + heldSec;

      // Bank halfway checkpoint at 3.5s automatically while continuing toward 7.0s
      if (
        bankedDefuseSeconds < VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds &&
        totalWithBank >= VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
      ) {
        // Carry over cleanly
      }

      if (totalWithBank >= VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds) {
        setLiveDefuseSegmentSeconds(
          VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds - bankedDefuseSeconds
        );
        setBankedDefuseSeconds(VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds);
        setDefuseCompleted(true);
        setIsDefusing(false);
        spikeTimer.pause();
        return;
      }

      setLiveDefuseSegmentSeconds(heldSec);
      rafId = requestAnimationFrame(updateDefuse);
    };

    rafId = requestAnimationFrame(updateDefuse);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isDefusing, bankedDefuseSeconds, spikeTimer]);

  const effectiveDefuseProgress = useMemo(() => {
    if (defuseCompleted) return VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds;
    const raw = isDefusing
      ? bankedDefuseSeconds + liveDefuseSegmentSeconds
      : bankedDefuseSeconds;
    return Math.min(VALORANT_SPIKE_ROUND_TIMINGS.defuseTimeSeconds, raw);
  }, [defuseCompleted, isDefusing, bankedDefuseSeconds, liveDefuseSegmentSeconds]);

  const effectiveBankedAfterHeld =
    effectiveDefuseProgress >= VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
      ? VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
      : 0;

  const defuseWindow = useMemo(
    () =>
      evaluateDefuseWindow(
        spikeTimer.remainingSeconds,
        isDefusing ? effectiveBankedAfterHeld : bankedDefuseSeconds
      ),
    [spikeTimer.remainingSeconds, isDefusing, effectiveBankedAfterHeld, bankedDefuseSeconds]
  );

  const handleSpikePlanted = () => {
    setIsDefusing(false);
    setBankedDefuseSeconds(0);
    setLiveDefuseSegmentSeconds(0);
    setDefuseStartElapsedPostPlant(null);
    setDefuseCompleted(false);
    defuseAnchorRef.current = null;
    spikeTimer.startFromScratch(VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds * 1000);
  };

  const handleFullReset = () => {
    setIsDefusing(false);
    setBankedDefuseSeconds(0);
    setLiveDefuseSegmentSeconds(0);
    setDefuseStartElapsedPostPlant(null);
    setDefuseCompleted(false);
    defuseAnchorRef.current = null;
    spikeTimer.reset(VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds * 1000);
  };

  const handleStartDefusing = () => {
    if (spikeTimer.status === 'completed' || defuseCompleted) return;
    if (spikeTimer.status === 'idle') {
      spikeTimer.start();
    }
    const now = performance.now();
    defuseAnchorRef.current = {
      startedAtPerfMs: now,
      startingPostPlant: spikeTimer.elapsedSeconds,
    };
    setDefuseStartElapsedPostPlant(Number(spikeTimer.elapsedSeconds.toFixed(2)));
    setLiveDefuseSegmentSeconds(0);
    setIsDefusing(true);
  };

  const handleReleaseDefuse = () => {
    if (!isDefusing) return;
    const totalHeld = bankedDefuseSeconds + liveDefuseSegmentSeconds;
    const banked =
      totalHeld >= VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
        ? VALORANT_SPIKE_ROUND_TIMINGS.defuseCheckpointSeconds
        : 0;
    setBankedDefuseSeconds(banked);
    setIsDefusing(false);
    setLiveDefuseSegmentSeconds(0);
    defuseAnchorRef.current = null;
  };

  // Scenario inspector / quick test presets (allow exact verification without waiting 45s)
  const applyScenarioJump = (elapsedSec: number, bankedSec: number) => {
    setIsDefusing(false);
    setLiveDefuseSegmentSeconds(0);
    setDefuseCompleted(false);
    defuseAnchorRef.current = null;
    setBankedDefuseSeconds(bankedSec);
    setDefuseStartElapsedPostPlant(bankedSec > 0 ? Number((elapsedSec - bankedSec).toFixed(2)) : null);
    spikeTimer.pause();
    spikeTimer.seekElapsed(elapsedSec * 1000);
  };

  const handleSelectSecondary = (kind: SecondaryClockKind) => {
    setSecondaryKind(kind);
    const meta = SECONDARY_CLOCKS.find((c) => c.id === kind) ?? SECONDARY_CLOCKS[0];
    secondaryTimer.reset(meta.durationSec * 1000);
  };

  const handleCopyReadout = async () => {
    const lines = [
      `Valorant Spike Timer (§9): ${spikeTimer.remainingSeconds.toFixed(2)}s remaining (${spikeTimer.elapsedSeconds.toFixed(2)}s post-plant)`,
      `Beep Phase: ${activePhase.label} (${activePhase.windowLabel})`,
      `Defuse Banked: ${bankedDefuseSeconds.toFixed(1)}s / 7.0s (Remaining needed: ${defuseWindow.remainingDefuseNeeded.toFixed(1)}s)`,
      `Last Safe Full Start: 38.0s post-plant | Last Safe Half Start: 41.5s post-plant`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  const detonationProgressPct = Math.min(
    100,
    Math.max(
      0,
      (spikeTimer.elapsedSeconds / VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds) * 100
    )
  );
  const fullCutoffPct = (38 / 45) * 100; // 84.44%
  const halfCutoffPct = (41.5 / 45) * 100; // 92.22%
  const defuseProgressPct = (effectiveDefuseProgress / 7) * 100;

  return (
    <div className="space-y-6">
      {/* Main Spike Detonation & Defuse Panel */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
        {/* Top Action Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Live Spike Detonation &amp; Half-Defuse Checkpoint Timer
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              45.0s countdown · 38.0s full-defuse cutoff · 41.5s half-defuse cutoff · §9 verified timings
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSpikePlanted}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Timer className="w-4 h-4" />
              Spike Planted (Start 45s)
            </button>

            {spikeTimer.status === 'running' ? (
              <button
                type="button"
                onClick={spikeTimer.pause}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={spikeTimer.start}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4" />
                {spikeTimer.status === 'paused' ? 'Resume' : 'Start'}
              </button>
            )}

            <button
              type="button"
              onClick={handleFullReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-pressed={soundEnabled}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {soundEnabled ? 'Audio On' : 'Audio Off'}
            </button>
          </div>
        </div>

        {/* Big Countdown Display & Defuse Cutoff Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Primary Numeric Timer */}
          <div
            className={`lg:col-span-5 rounded-xl border p-5 flex flex-col justify-between transition-colors duration-100 ${
              defuseCompleted
                ? 'bg-emerald-950/30 border-emerald-500/40'
                : spikeTimer.status === 'completed'
                  ? 'bg-rose-950/40 border-rose-500/50'
                  : visualBeatPulse
                    ? 'bg-slate-950 border-rose-500/60'
                    : 'bg-slate-950/90 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                {defuseCompleted
                  ? 'Spike Defused'
                  : spikeTimer.status === 'completed'
                    ? 'Detonated at 45.0s'
                    : spikeTimer.status === 'running'
                      ? 'Counting down to detonation'
                      : spikeTimer.status === 'paused'
                        ? 'Paused'
                        : 'Ready — tap Spike Planted'}
              </span>
              <span className="font-mono tabular-nums text-slate-300">
                Beep Phase: {activePhase.label}
              </span>
            </div>

            <div className="my-4">
              <div
                className={`text-5xl sm:text-6xl font-bold font-mono tabular-nums tracking-tight ${
                  defuseCompleted
                    ? 'text-emerald-400'
                    : spikeTimer.remainingSeconds <= 5
                      ? 'text-rose-400'
                      : spikeTimer.remainingSeconds <= 10
                        ? 'text-amber-400'
                        : 'text-white'
                }`}
              >
                {spikeTimer.remainingSeconds.toFixed(2)}s
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-slate-400 font-mono tabular-nums">
                <span>Post-plant: {spikeTimer.elapsedSeconds.toFixed(2)}s / 45.00s</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
              <span className="text-slate-400">
                Current Rate: <strong className="text-white">{activePhase.ratePerSecond} beep{activePhase.ratePerSecond > 1 ? 's' : ''}/sec</strong> ({activePhase.windowLabel})
              </span>
              <button
                type="button"
                onClick={handleCopyReadout}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSummary ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Defuse Windows & Safe Start Checkpoints */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Defuse Window */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Full Defuse (7.0s)</span>
                  <span
                    className={`font-medium ${
                      defuseWindow.fullDefuseStillViable ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {defuseWindow.fullDefuseStillViable ? 'Window Open' : 'Too Late for Full'}
                  </span>
                </div>
                <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-white">
                  38.0s <span className="text-xs font-normal text-slate-400">post-plant cutoff</span>
                </div>
                <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
                  {defuseWindow.fullDefuseStillViable
                    ? `Margin: +${(spikeTimer.remainingSeconds - 7).toFixed(2)}s left to start`
                    : `Missed by ${(7 - spikeTimer.remainingSeconds).toFixed(2)}s (needs 7.0s left)`}
                </div>
              </div>

              {/* Half Defuse Window */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Half Defuse (3.5s banked)</span>
                  <span
                    className={`font-medium ${
                      defuseWindow.halfDefuseStillViable ? 'text-amber-300' : 'text-rose-400'
                    }`}
                  >
                    {defuseWindow.halfDefuseStillViable ? 'Half Window Open' : 'Past Half Cutoff'}
                  </span>
                </div>
                <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-white">
                  41.5s <span className="text-xs font-normal text-slate-400">post-plant cutoff</span>
                </div>
                <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
                  {defuseWindow.halfDefuseStillViable
                    ? `Margin: +${(spikeTimer.remainingSeconds - 3.5).toFixed(2)}s left for 2nd half`
                    : `Detonates in ${spikeTimer.remainingSeconds.toFixed(2)}s (< 3.5s)`}
                </div>
              </div>
            </div>

            {/* 45s Detonation Timeline Bar with 38.0s and 41.5s Markers */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Post-Plant Detonation Timeline (0.0s → 45.0s)</span>
                <span className="font-mono tabular-nums text-slate-200">
                  {detonationProgressPct.toFixed(1)}% elapsed
                </span>
              </div>

              <div className="relative h-4 bg-slate-800 rounded-md overflow-hidden">
                {/* Filled progress */}
                <div
                  className={`h-full transition-none ${
                    spikeTimer.remainingSeconds <= 5
                      ? 'bg-rose-500'
                      : spikeTimer.remainingSeconds <= 10
                        ? 'bg-amber-500'
                        : 'bg-violet-500'
                  }`}
                  style={{ width: `${detonationProgressPct}%` }}
                />
                {/* 38.0s Full-Defuse Last Safe Marker */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-emerald-400"
                  style={{ left: `${fullCutoffPct}%` }}
                  title="38.0s — Last safe full-defuse start"
                />
                {/* 41.5s Half-Defuse Last Safe Marker */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-amber-300"
                  style={{ left: `${halfCutoffPct}%` }}
                  title="41.5s — Last safe half-defuse start"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
                <span>0.0s Plant</span>
                <span>25.0s (2/s)</span>
                <span className="text-emerald-400">38.0s Last Full Start</span>
                <span className="text-amber-300">41.5s Last Half Start</span>
                <span className="text-rose-400">45.0s Boom</span>
              </div>
            </div>
          </div>
        </div>

        {/* §9 Visual Beep-Rate Pulse Stages */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Visual Beep-Rate Stages (§9 Verified Cadence)</span>
            <span>Synced to time remaining until detonation</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {SPIKE_BEEP_PHASES.map((phase) => {
              const isCurrent = activePhase.stageIndex === phase.stageIndex;
              const isFlashing = isCurrent && spikeTimer.status === 'running' && visualBeatPulse;
              return (
                <div
                  key={phase.stageIndex}
                  className={`rounded-xl border p-3.5 transition-colors duration-75 ${
                    isFlashing
                      ? 'bg-rose-500/20 border-rose-400 text-white'
                      : isCurrent
                        ? 'bg-violet-500/15 border-violet-500/50 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold font-mono tabular-nums text-white">
                      {phase.label}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums">
                      {phase.windowLabel}
                    </span>
                  </div>
                  <p className="text-xs mt-1 text-slate-300 leading-relaxed">
                    {phase.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Defusing Mode & Checkpoint Banking Panel */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Defusing Mode — 3.5s Halfway Checkpoint &amp; Second-Player Finish
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Hold to 3.5s to bank the halfway checkpoint. Any teammate can finish the remaining 3.5s later.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isDefusing ? (
              <button
                type="button"
                onClick={handleStartDefusing}
                disabled={spikeTimer.status === 'completed' || defuseCompleted}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-4 h-4" />
                {bankedDefuseSeconds >= 3.5 ? 'Resume Defuse (3.5s Left)' : 'Start Defusing (7.0s)'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReleaseDefuse}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pause className="w-4 h-4" />
                Release Defuse
              </button>
            )}
          </div>
        </div>

        {/* 2-Stage Defuse Progress Bar (0 -> 3.5s -> 7.0s) */}
        <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-slate-200">
              Progress: {effectiveDefuseProgress.toFixed(2)}s / 7.00s
              {defuseStartElapsedPostPlant !== null ? ` · Started at ${defuseStartElapsedPostPlant.toFixed(2)}s post-plant` : ''}
            </span>
            <span
              className={`font-semibold ${
                defuseCompleted
                  ? 'text-emerald-400'
                  : effectiveBankedAfterHeld >= 3.5
                    ? 'text-amber-300'
                    : 'text-slate-400'
              }`}
            >
              {defuseCompleted
                ? 'Defuse Complete (7.0s)'
                : effectiveBankedAfterHeld >= 3.5
                  ? '3.5s Checkpoint Banked — 3.5s Remaining'
                  : '0.0s Banked — Reach 3.5s to Bank'}
            </span>
          </div>

          <div className="relative h-5 bg-slate-800 rounded-md overflow-hidden">
            <div
              className={`h-full transition-none ${
                defuseCompleted
                  ? 'bg-emerald-500'
                  : effectiveBankedAfterHeld >= 3.5
                    ? 'bg-amber-400'
                    : 'bg-sky-500'
              }`}
              style={{ width: `${defuseProgressPct}%` }}
            />
            {/* Exact 50% (3.5s) Checkpoint Line */}
            <div
              className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/80"
              title="3.5s Halfway Checkpoint"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block">Remaining Defuse Time</span>
              <span className="font-mono tabular-nums text-base font-bold text-white">
                {Math.max(0, 7 - effectiveDefuseProgress).toFixed(2)}s
              </span>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block">Last Safe Resume Post-Plant</span>
              <span className="font-mono tabular-nums text-base font-bold text-white">
                {defuseWindow.lastSafeStartForRemaining.toFixed(1)}s
              </span>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2">
              <span className="text-slate-400 block">Viability With Current Bank</span>
              <span
                className={`font-semibold text-sm ${
                  defuseWindow.canStillDefuseWithCurrentBank ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {defuseWindow.canStillDefuseWithCurrentBank
                  ? `Viable (+${Math.max(0, defuseWindow.marginSeconds).toFixed(2)}s margin)`
                  : `Impossible (${defuseWindow.marginSeconds.toFixed(2)}s short)`}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Breakpoint Test Controls */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-400">
            Quick Breakpoint Scenarios (Paused Inspection — Click Start/Resume to Play From Breakpoint)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyScenarioJump(30, 0)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              30.0s Post-Plant (15.0s left · 2/s)
            </button>
            <button
              type="button"
              onClick={() => applyScenarioJump(33.5, 3.5)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              Half Banked at 33.5s (3.5s remaining)
            </button>
            <button
              type="button"
              onClick={() => applyScenarioJump(41.5, 3.5)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              41.5s Post-Plant + Half Banked (Exact 45.0s Finish)
            </button>
            <button
              type="button"
              onClick={() => applyScenarioJump(38, 0)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              38.0s Cutoff (7.0s left · 4/s)
            </button>
            <button
              type="button"
              onClick={() => applyScenarioJump(42, 0)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              42.0s Post-Plant (3.0s left · 7/s)
            </button>
          </div>
        </div>
      </div>

      {/* §9 Reference Panel & Secondary Practice Clocks (Round 100s / Plant 4s / Post-Round 7s) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-violet-400" />
              Round, Plant &amp; Post-Round Clocks
            </h3>
            <span className="text-xs text-slate-400">Shared Engine</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SECONDARY_CLOCKS.map((clock) => (
              <button
                key={clock.id}
                type="button"
                onClick={() => handleSelectSecondary(clock.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  secondaryKind === clock.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {clock.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-bold font-mono tabular-nums text-white">
                {secondaryTimer.remainingSeconds.toFixed(1)}s
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {SECONDARY_CLOCKS.find((c) => c.id === secondaryKind)?.note}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={
                  secondaryTimer.status === 'running'
                    ? secondaryTimer.pause
                    : secondaryTimer.start
                }
                className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
              >
                {secondaryTimer.status === 'running' ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => secondaryTimer.reset()}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* §9 Verified Timings Table */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-violet-400" />
              §9 Spike &amp; Round Timings Reference
            </h3>
            <span className="text-xs text-slate-400">Verified Mechanics</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Plant Time</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">4.0s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Detonation</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">45.0s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Round Timer</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">100.0s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Post-Round</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">7.0s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Full Defuse</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">7.0s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Half Checkpoint</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">3.5s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Last Full Start</div>
              <div className="text-base font-bold font-mono tabular-nums text-emerald-400 mt-0.5">38.0s</div>
            </div>
            <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-slate-400">Last Half Start</div>
              <div className="text-base font-bold font-mono tabular-nums text-amber-300 mt-0.5">41.5s</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
