/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Square, Play, RotateCcw, AlertTriangle, ShieldCheck, Info } from 'lucide-react';
import {
  DBFS_REFERENCE_POINTS,
  MAX_MIC_RECORDING_SECONDS,
  calculateDbfsFromRms,
  computeRmsFromSamples,
  formatDbfsReadout
} from '../../data/pcAndDeviceToolsData';

type MicStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'error';

const UI_METER_SYNC_MS = 80;

export default function MicTest() {
  const [micStatus, setMicStatus] = useState<MicStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentDbfs, setCurrentDbfs] = useState<number>(-Infinity);
  const [peakDbfs, setPeakDbfs] = useState<number>(-Infinity);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSec, setRecordingSec] = useState<number>(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recorderSupported, setRecorderSupported] = useState<boolean>(true);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const floatDataRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastUiSyncRef = useRef<number>(0);
  const peakDbfsRef = useRef<number>(-Infinity);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordStartRef = useRef<number>(0);
  const recordedUrlRef = useRef<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 600,
    height: 176,
    dpr: 1
  });

  const revokeRecordedUrl = useCallback(() => {
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
  }, []);

  const stopRecordingInternal = useCallback(() => {
    if (recordTimerRef.current !== null) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        // Ignore if already stopped
      }
    }
    setIsRecording(false);
  }, []);

  const stopMicrophone = useCallback(() => {
    stopRecordingInternal();

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      sourceNodeRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    analyserRef.current = null;
    floatDataRef.current = null;
    setCurrentDbfs(-Infinity);
    setMicStatus('idle');
  }, [stopRecordingInternal]);

  const drawAnalyzerCanvas = useCallback(
    (samples: Float32Array | null, dbfs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { width, height, dpr } = canvasSizeRef.current;
      const meterHeight = 22;
      const waveTop = meterHeight + 18;
      const waveHeight = height - waveTop;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Clear background
      ctx.fillStyle = '#070b19';
      ctx.fillRect(0, 0, width, height);

      // 1. Top Relative Level Bar (-60 to 0 dBFS visual span; digital silence sits at floor 0%)
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, width, meterHeight);

      let fillPct = 0;
      if (Number.isFinite(dbfs)) {
        const clampedFloor = Math.max(-60, Math.min(0, dbfs));
        fillPct = (clampedFloor + 60) / 60;
      }

      if (fillPct > 0) {
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, '#34d399');
        grad.addColorStop(0.75, '#8b5cf6');
        grad.addColorStop(0.95, '#f59e0b');
        grad.addColorStop(1, '#ef4444');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width * fillPct, meterHeight);
      }

      // Meter tick dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      for (const dbTick of [-40, -20, -12, -6]) {
        const tx = ((dbTick + 60) / 60) * width;
        ctx.beginPath();
        ctx.moveTo(tx, 0);
        ctx.lineTo(tx, meterHeight);
        ctx.stroke();
      }

      // 2. Waveform Box
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, waveTop + waveHeight / 2);
      ctx.lineTo(width, waveTop + waveHeight / 2);
      ctx.stroke();

      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 1.75;
      ctx.beginPath();

      if (samples && samples.length > 0) {
        const sliceWidth = width / samples.length;
        let x = 0;
        for (let i = 0; i < samples.length; i++) {
          const y = waveTop + waveHeight / 2 - samples[i] * (waveHeight * 0.45);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
      } else {
        ctx.moveTo(0, waveTop + waveHeight / 2);
        ctx.lineTo(width, waveTop + waveHeight / 2);
      }
      ctx.stroke();

      ctx.restore();
    },
    []
  );

  const syncCanvasResolution = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = canvasWrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = 176;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
    drawAnalyzerCanvas(floatDataRef.current, -Infinity);
  }, [drawAnalyzerCanvas]);

  useEffect(() => {
    syncCanvasResolution();
    setRecorderSupported(typeof MediaRecorder !== 'undefined');
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvasResolution())
        : null;
    if (observer && canvasWrapperRef.current) {
      observer.observe(canvasWrapperRef.current);
    }

    return () => {
      if (observer) observer.disconnect();
      stopMicrophone();
      revokeRecordedUrl();
    };
  }, [revokeRecordedUrl, stopMicrophone, syncCanvasResolution]);

  const startLoop = useCallback(() => {
    const step = (now: number) => {
      const analyser = analyserRef.current;
      const buf = floatDataRef.current;
      if (!analyser || !buf) return;

      analyser.getFloatTimeDomainData(buf);
      const rms = computeRmsFromSamples(buf);
      const dbfs = calculateDbfsFromRms(rms);

      drawAnalyzerCanvas(buf, dbfs);

      if (now - lastUiSyncRef.current >= UI_METER_SYNC_MS) {
        lastUiSyncRef.current = now;
        setCurrentDbfs(dbfs);
        if (Number.isFinite(dbfs) && dbfs > peakDbfsRef.current) {
          peakDbfsRef.current = dbfs;
          setPeakDbfs(dbfs);
        }
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [drawAnalyzerCanvas]);

  const startMicrophone = async () => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setMicStatus('error');
      setErrorMessage(
        'Microphone capture (getUserMedia) is unavailable in this browser or context (HTTPS required).'
      );
      return;
    }

    setMicStatus('requesting');
    setErrorMessage(null);
    peakDbfsRef.current = -Infinity;
    setPeakDbfs(-Infinity);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      streamRef.current = stream;
      audioContextRef.current = audioCtx;
      sourceNodeRef.current = source;
      analyserRef.current = analyser;
      floatDataRef.current = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));

      setMicStatus('active');
      startLoop();
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMicStatus('denied');
        setErrorMessage(
          'Microphone permission was denied. Allow microphone access in your browser site permissions bar and try again.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setMicStatus('error');
        setErrorMessage(
          'No microphone input device was found. Connect or enable an audio input device in your operating system settings.'
        );
      } else {
        setMicStatus('error');
        setErrorMessage(
          'Could not access the microphone. Check that no other application has locked the input device and try again.'
        );
      }
    }
  };

  const startRecording = () => {
    const stream = streamRef.current;
    if (!stream || typeof MediaRecorder === 'undefined') return;

    revokeRecordedUrl();
    setRecordedAudioUrl(null);
    chunksRef.current = [];

    try {
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (recordTimerRef.current !== null) {
          clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        setIsRecording(false);
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm'
        });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          recordedUrlRef.current = url;
          setRecordedAudioUrl(url);
        }
      };

      recorder.start();
      recordStartRef.current = performance.now();
      setRecordingSec(0);
      setIsRecording(true);

      recordTimerRef.current = setInterval(() => {
        const elapsedSec = (performance.now() - recordStartRef.current) / 1000;
        if (elapsedSec >= MAX_MIC_RECORDING_SECONDS) {
          setRecordingSec(MAX_MIC_RECORDING_SECONDS);
          stopRecordingInternal();
        } else {
          setRecordingSec(elapsedSec);
        }
      }, 100);
    } catch {
      setErrorMessage('Recording failed to start in this browser.');
      setIsRecording(false);
    }
  };

  const resetPeakAndClip = () => {
    peakDbfsRef.current = -Infinity;
    setPeakDbfs(-Infinity);
    revokeRecordedUrl();
    setRecordedAudioUrl(null);
    setRecordingSec(0);
  };

  return (
    <div className="space-y-6">
      {/* Header & Start/Stop Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Mic className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Microphone Test &amp; Local Playback
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Live AnalyserNode waveform · Relative dBFS = 20 × log₁₀(RMS), clamped at 0
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {micStatus !== 'active' ? (
            <button
              type="button"
              onClick={startMicrophone}
              disabled={micStatus === 'requesting'}
              className="btn-primary text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Mic className="w-4 h-4" />
              <span>
                {micStatus === 'requesting' ? 'Requesting access...' : 'Start microphone'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopMicrophone}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop microphone</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetPeakAndClip}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Permission Denied / Fallback Error Message */}
      {(micStatus === 'denied' || micStatus === 'error') && errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-amber-100 leading-relaxed"
        >
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-200 block mb-0.5">
              {micStatus === 'denied' ? 'Microphone Permission Denied' : 'Microphone Unavailable'}
            </span>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Telemetry Readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Live Input Level</span>
          <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
            {formatDbfsReadout(currentDbfs)}
          </span>
          <span className="text-[11px] text-[var(--muted)] block mt-1">
            {Number.isFinite(currentDbfs)
              ? 'relative level (dBFS) — not a calibrated sound-pressure measurement'
              : 'Silence (−∞ / meter floor) · relative level (dBFS) — not a calibrated sound-pressure measurement'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Session Peak Level</span>
          <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-emerald-400">
            {formatDbfsReadout(peakDbfs)}
          </span>
          <span className="text-[11px] text-[var(--muted)] block mt-1">
            0 dBFS is the loudest recordable digital signal
          </span>
        </div>
      </div>

      {/* Live Level Meter & Waveform Canvas */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Level Meter &amp; Live Waveform
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Top bar: relative digital level (−60 to 0 dBFS) · Bottom: live time-domain wave
          </span>
        </div>

        <div
          ref={canvasWrapperRef}
          className="w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b19] p-2"
        >
          <canvas
            ref={canvasRef}
            aria-label="Live microphone level meter and audio waveform"
            className="w-full h-[176px] block"
          />
        </div>

        <p className="text-xs text-[var(--muted)]">
          Speak at normal volume and watch the meter move. If the meter stays flat at the floor (&quot;—&quot;), your microphone is muted or the wrong input device is selected in your operating system.
        </p>
      </div>

      {/* Local Record & Playback (Up to 30 Seconds) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Record &amp; Local Playback (Up to {MAX_MIC_RECORDING_SECONDS}s)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Capture a short voice check via MediaRecorder and listen back inside this page
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {isRecording && (
              <span className="text-xs font-mono tabular-nums text-rose-400 font-semibold">
                {recordingSec.toFixed(1)}s / {MAX_MIC_RECORDING_SECONDS}.0s
              </span>
            )}

            {!isRecording ? (
              <button
                type="button"
                onClick={startRecording}
                disabled={micStatus !== 'active' || !recorderSupported}
                className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-rose-400" />
                <span>Record Test Clip</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecordingInternal}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop Recording</span>
              </button>
            )}
          </div>
        </div>

        {recordedAudioUrl ? (
          <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <audio
              controls
              src={recordedAudioUrl}
              className="w-full h-10"
              aria-label="Recorded microphone playback"
            />
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 text-xs text-[var(--muted)]">
            {micStatus === 'active'
              ? 'Click "Record Test Clip" to capture up to 30 seconds locally and play it back here.'
              : 'Start your microphone above to enable local test recording.'}
          </div>
        )}
      </div>

      {/* Reference Table & Privacy Guarantee */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5 text-xs">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span className="font-semibold text-[var(--text-soft)]">
              Digital Full-Scale Reference (20 × log₁₀ RMS)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono tabular-nums">
            {DBFS_REFERENCE_POINTS.map((pt) => (
              <div
                key={pt.rms}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 flex items-center justify-between"
              >
                <span className="text-[var(--muted)]">RMS {pt.rms}</span>
                <span className="text-[var(--text)] font-semibold">
                  {pt.dbfs === 0 ? '0 dBFS' : `${pt.dbfs.toFixed(2)} dBFS`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              On-Device Processing &amp; Uncalibrated Scale
            </span>
            <p>
              All microphone audio stays strictly on your device and is <strong>never uploaded or stored</strong>. Because dBFS measures relative digital amplitude (−∞ to 0 dBFS), it is an uncalibrated relative level — not a calibrated sound-pressure measurement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
