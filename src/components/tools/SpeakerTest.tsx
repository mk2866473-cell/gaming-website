/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, AlertTriangle, Info, Activity } from 'lucide-react';
import {
  SPEAKER_CHANNEL_PAN,
  SPEAKER_REFERENCE_HZ,
  SPEAKER_SWEEP_DURATION_SEC,
  SPEAKER_SWEEP_END_HZ,
  SPEAKER_SWEEP_START_HZ,
  SpeakerChannelMode,
  calculateSweepFrequencyHz
} from '../../data/pcAndDeviceToolsData';

type PlaybackMode = 'idle' | SpeakerChannelMode | 'sweep';

export default function SpeakerTest() {
  const [activeMode, setActiveMode] = useState<PlaybackMode>('idle');
  const [liveFrequencyHz, setLiveFrequencyHz] = useState<number>(SPEAKER_REFERENCE_HZ);
  const [activePan, setActivePan] = useState<number | null>(null);
  const [sweepProgressPct, setSweepProgressPct] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeOscRef = useRef<OscillatorNode | null>(null);
  const activeGainRef = useRef<GainNode | null>(null);
  const channelIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sweepRafRef = useRef<number | null>(null);
  const sweepStartTimeRef = useRef<number>(0);
  const sweepCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sweepWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 600,
    height: 44,
    dpr: 1
  });

  const drawSweepGauge = useCallback((freqHz: number, mode: PlaybackMode) => {
    const canvas = sweepCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Track base
    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    // Log scale position from 20 Hz to 20,000 Hz
    const ratio =
      Math.log(Math.max(SPEAKER_SWEEP_START_HZ, freqHz) / SPEAKER_SWEEP_START_HZ) /
      Math.log(SPEAKER_SWEEP_END_HZ / SPEAKER_SWEEP_START_HZ);
    const clampedRatio = Math.max(0, Math.min(1, ratio));

    if (mode === 'sweep') {
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, '#8b5cf6');
      grad.addColorStop(0.5, '#a78bfa');
      grad.addColorStop(1, '#34d399');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width * clampedRatio, height);
    }

    // Frequency landmark lines: 100 Hz, 440 Hz, 1 kHz, 10 kHz
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    for (const markHz of [100, 440, 1000, 10000]) {
      const mr =
        Math.log(markHz / SPEAKER_SWEEP_START_HZ) /
        Math.log(SPEAKER_SWEEP_END_HZ / SPEAKER_SWEEP_START_HZ);
      const mx = Math.round(mr * width) + 0.5;
      ctx.beginPath();
      ctx.moveTo(mx, 0);
      ctx.lineTo(mx, height);
      ctx.stroke();
    }

    ctx.restore();
  }, []);

  const syncCanvasResolution = useCallback(() => {
    const canvas = sweepCanvasRef.current;
    const wrapper = sweepWrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(260, Math.floor(rect.width));
    const height = 44;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
    drawSweepGauge(SPEAKER_SWEEP_START_HZ, 'idle');
  }, [drawSweepGauge]);

  const stopPlayback = useCallback(() => {
    if (channelIntervalRef.current !== null) {
      clearInterval(channelIntervalRef.current);
      channelIntervalRef.current = null;
    }
    if (sweepRafRef.current !== null) {
      cancelAnimationFrame(sweepRafRef.current);
      sweepRafRef.current = null;
    }
    if (activeOscRef.current) {
      try {
        activeOscRef.current.onended = null;
        activeOscRef.current.stop();
        activeOscRef.current.disconnect();
      } catch {
        // Ignore already stopped oscillator
      }
      activeOscRef.current = null;
    }
    if (activeGainRef.current) {
      try {
        activeGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      activeGainRef.current = null;
    }

    setActiveMode('idle');
    setActivePan(null);
    setSweepProgressPct(0);
    setLiveFrequencyHz(SPEAKER_REFERENCE_HZ);
    drawSweepGauge(SPEAKER_SWEEP_START_HZ, 'idle');
  }, [drawSweepGauge]);

  useEffect(() => {
    syncCanvasResolution();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvasResolution())
        : null;
    if (observer && sweepWrapperRef.current) {
      observer.observe(sweepWrapperRef.current);
    }

    return () => {
      if (observer) observer.disconnect();
      stopPlayback();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopPlayback, syncCanvasResolution]);

  const ensureAudioContext = async (): Promise<AudioContext> => {
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const triggerTonePulse = (ctx: AudioContext, panValue: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const panner = ctx.createStereoPanner();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(SPEAKER_REFERENCE_HZ, now);
    panner.pan.setValueAtTime(panValue, now);

    // Double-pulse 440 Hz tone pattern without clicks
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.setValueAtTime(0.18, now + 0.22);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.25);

    gain.gain.setValueAtTime(0.0001, now + 0.36);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.38);
    gain.gain.setValueAtTime(0.18, now + 0.58);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.62);

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.65);
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
        panner.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };
  };

  const startChannelTest = async (channel: SpeakerChannelMode) => {
    stopPlayback();
    const ctx = await ensureAudioContext();
    const panValue = SPEAKER_CHANNEL_PAN[channel];

    setActiveMode(channel);
    setActivePan(panValue);
    setLiveFrequencyHz(SPEAKER_REFERENCE_HZ);

    triggerTonePulse(ctx, panValue);
    channelIntervalRef.current = setInterval(() => {
      if (audioCtxRef.current) {
        triggerTonePulse(audioCtxRef.current, panValue);
      }
    }, 1050);
  };

  const startSweepTest = async () => {
    stopPlayback();
    const ctx = await ensureAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const panner = ctx.createStereoPanner();
    const gain = ctx.createGain();

    osc.type = 'sine';
    panner.pan.setValueAtTime(SPEAKER_CHANNEL_PAN.centre, now);

    osc.frequency.setValueAtTime(SPEAKER_SWEEP_START_HZ, now);
    osc.frequency.exponentialRampToValueAtTime(
      SPEAKER_SWEEP_END_HZ,
      now + SPEAKER_SWEEP_DURATION_SEC
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    gain.gain.setValueAtTime(0.16, now + SPEAKER_SWEEP_DURATION_SEC - 0.15);
    gain.gain.linearRampToValueAtTime(0.0001, now + SPEAKER_SWEEP_DURATION_SEC);

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(ctx.destination);

    activeOscRef.current = osc;
    activeGainRef.current = gain;
    sweepStartTimeRef.current = performance.now();

    setActiveMode('sweep');
    setActivePan(SPEAKER_CHANNEL_PAN.centre);
    setLiveFrequencyHz(SPEAKER_SWEEP_START_HZ);
    setSweepProgressPct(0);

    osc.start(now);
    osc.stop(now + SPEAKER_SWEEP_DURATION_SEC);

    osc.onended = () => {
      if (sweepRafRef.current !== null) {
        cancelAnimationFrame(sweepRafRef.current);
        sweepRafRef.current = null;
      }
      activeOscRef.current = null;
      activeGainRef.current = null;
      setActiveMode('idle');
      setActivePan(null);
      setSweepProgressPct(100);
      setLiveFrequencyHz(SPEAKER_SWEEP_END_HZ);
    };

    const tick = () => {
      if (!activeOscRef.current) return;
      const elapsedSec = (performance.now() - sweepStartTimeRef.current) / 1000;
      const freq = calculateSweepFrequencyHz(elapsedSec, SPEAKER_SWEEP_DURATION_SEC);
      const pct = Math.min(100, Math.round((elapsedSec / SPEAKER_SWEEP_DURATION_SEC) * 100));
      setLiveFrequencyHz(freq);
      setSweepProgressPct(pct);
      drawSweepGauge(freq, 'sweep');
      if (elapsedSec < SPEAKER_SWEEP_DURATION_SEC) {
        sweepRafRef.current = requestAnimationFrame(tick);
      }
    };

    sweepRafRef.current = requestAnimationFrame(tick);
  };

  return (
    <div className="space-y-6">
      {/* Header & Stop Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Speaker &amp; Headphone Test
            </h2>
            <p className="text-xs text-[var(--muted)]">
              StereoPanner (−1 / 0 / +1) 440 Hz tone pattern &amp; 20 Hz–20,000 Hz sine sweep
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={stopPlayback}
          disabled={activeMode === 'idle'}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-[var(--surface-raised)] disabled:text-[var(--muted)] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          <VolumeX className="w-4 h-4" />
          <span>Stop Sound</span>
        </button>
      </div>

      {/* Live Output Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Active Mode</span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--text)]">
            {activeMode === 'left'
              ? 'Left Channel'
              : activeMode === 'centre'
              ? 'Centre'
              : activeMode === 'right'
              ? 'Right Channel'
              : activeMode === 'sweep'
              ? 'Frequency Sweep'
              : 'Idle'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            StereoPanner Value
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
            {activePan !== null
              ? activePan > 0
                ? '+1'
                : String(activePan)
              : '—'}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
            Left = −1 · Centre = 0 · Right = +1
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Current Frequency
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-400">
            {activeMode === 'idle' && sweepProgressPct === 0
              ? '—'
              : `${liveFrequencyHz.toLocaleString()} Hz`}
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] block mt-0.5">
            {activeMode === 'sweep'
              ? `${sweepProgressPct}% of 10s sweep`
              : '440 Hz = A4 standard tuning reference'}
          </span>
        </div>
      </div>

      {/* Stereo Channel Test Buttons (440 Hz Tone Pattern) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Stereo Channel Balance (440 Hz Tone Pattern)
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            440 Hz (A4 standard reference tone)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => startChannelTest('left')}
            className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
              activeMode === 'left'
                ? 'bg-violet-500/15 border-[var(--primary)]'
                : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-sm font-bold text-[var(--text)]">Left channel</span>
              <span className="text-xs font-mono font-bold text-[var(--primary-light)]">
                pan = −1
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Plays 440 Hz tone pattern strictly in the left speaker or ear cup
            </p>
          </button>

          <button
            type="button"
            onClick={() => startChannelTest('centre')}
            className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
              activeMode === 'centre'
                ? 'bg-violet-500/15 border-[var(--primary)]'
                : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-sm font-bold text-[var(--text)]">Centre</span>
              <span className="text-xs font-mono font-bold text-[var(--primary-light)]">
                pan = 0
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Plays balanced 440 Hz tone pattern equally across both channels
            </p>
          </button>

          <button
            type="button"
            onClick={() => startChannelTest('right')}
            className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
              activeMode === 'right'
                ? 'bg-violet-500/15 border-[var(--primary)]'
                : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-sm font-bold text-[var(--text)]">Right channel</span>
              <span className="text-xs font-mono font-bold text-[var(--primary-light)]">
                pan = +1
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Plays 440 Hz tone pattern strictly in the right speaker or ear cup
            </p>
          </button>
        </div>
      </div>

      {/* 20 Hz to 20,000 Hz Frequency Sweep with Volume Warning */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs text-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-200">Volume warning: </span>
            Start at low volume before running the 20 Hz to 20,000 Hz sine sweep, especially when wearing headphones.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--primary-light)]" />
              <span>Frequency Sweep ({SPEAKER_SWEEP_START_HZ} Hz → {SPEAKER_SWEEP_END_HZ.toLocaleString()} Hz)</span>
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Continuous ~{SPEAKER_SWEEP_DURATION_SEC}-second sine wave across the conventional range of human hearing
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startSweepTest}
              className="btn-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{activeMode === 'sweep' ? 'Restart Sweep' : 'Start 10s Sweep'}</span>
            </button>
          </div>
        </div>

        <div
          ref={sweepWrapperRef}
          className="w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b19]"
        >
          <canvas
            ref={sweepCanvasRef}
            aria-label="20 Hz to 20,000 Hz frequency sweep progress bar"
            className="w-full h-[44px] block"
          />
        </div>

        <div className="flex justify-between text-[11px] font-mono tabular-nums text-[var(--muted)]">
          <span>20 Hz</span>
          <span>100 Hz</span>
          <span>440 Hz (A4)</span>
          <span>1,000 Hz</span>
          <span>10,000 Hz</span>
          <span>20,000 Hz</span>
        </div>
      </div>

      {/* Verified Context Notes (No dB loudness values printed) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Physical Device Limits Across 20 Hz–20 kHz
            </span>
            <p>
              <strong>440 Hz</strong> is the standard A4 tuning reference, and <strong>20 Hz–20 kHz</strong> (20 Hz to 20,000 Hz) is the conventional range of human hearing. Laptop speakers physically cannot reproduce the lowest part of the sweep and every headphone differs—where the sound disappears reflects a property of your device, which is what the test shows.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Uncalibrated Output Notice
            </span>
            <p>
              Tones are generated locally with Web Audio oscillators through a <code>StereoPannerNode</code> (left = −1, centre = 0, right = +1). Because browser playback has no acoustic microphone calibration, speaker output loudness depends entirely on your OS and hardware volume settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
