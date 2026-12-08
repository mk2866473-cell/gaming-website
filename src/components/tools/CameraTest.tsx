/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, VideoOff, AlertTriangle, ShieldCheck, Info } from 'lucide-react';
import {
  CameraTrackReadout,
  formatCameraTrackReadout
} from '../../data/pcAndDeviceToolsData';

type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'error';

type VideoWithRVFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: (now: number, metadata: unknown) => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

const FPS_WINDOW_MS = 2000;
const FPS_UI_SYNC_MS = 200;

export default function CameraTest() {
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [trackReadout, setTrackReadout] = useState<CameraTrackReadout>({
    deviceLabel: 'not reported',
    resolutionText: 'not reported',
    reportedFpsText: 'not reported'
  });
  const [measuredFps, setMeasuredFps] = useState<number | null>(null);

  const videoRef = useRef<VideoWithRVFC | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rvfcHandleRef = useRef<number | null>(null);
  const rafHandleRef = useRef<number | null>(null);
  const frameTimestampsRef = useRef<number[]>([]);
  const lastUiSyncRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);
  const isStoppingRef = useRef<boolean>(false);

  const stopFrameCounter = useCallback(() => {
    const videoEl = videoRef.current;
    if (rvfcHandleRef.current !== null && videoEl?.cancelVideoFrameCallback) {
      try {
        videoEl.cancelVideoFrameCallback(rvfcHandleRef.current);
      } catch {
        // Ignore cleanup errors
      }
      rvfcHandleRef.current = null;
    }
    if (rafHandleRef.current !== null) {
      cancelAnimationFrame(rafHandleRef.current);
      rafHandleRef.current = null;
    }
    frameTimestampsRef.current = [];
    lastVideoTimeRef.current = -1;
  }, []);

  const stopCamera = useCallback(() => {
    isStoppingRef.current = true;
    stopFrameCounter();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setMeasuredFps(null);
    setTrackReadout({
      deviceLabel: 'not reported',
      resolutionText: 'not reported',
      reportedFpsText: 'not reported'
    });
    setStatus('idle');
  }, [stopFrameCounter]);

  const refreshTrackReadout = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;
    const videoTrack = stream.getVideoTracks()[0];
    if (!videoTrack) return;
    const settings =
      typeof videoTrack.getSettings === 'function' ? videoTrack.getSettings() : null;
    setTrackReadout(formatCameraTrackReadout(settings, videoTrack.label));
  }, []);

  const startFrameCounter = useCallback(() => {
    stopFrameCounter();
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const recordFrameTimestamp = (now: number) => {
      const buffer = frameTimestampsRef.current;
      buffer.push(now);
      const cutoff = now - FPS_WINDOW_MS;
      while (buffer.length > 0 && buffer[0] < cutoff) {
        buffer.shift();
      }

      if (buffer.length >= 2 && now - lastUiSyncRef.current >= FPS_UI_SYNC_MS) {
        lastUiSyncRef.current = now;
        const firstT = buffer[0];
        const lastT = buffer[buffer.length - 1];
        const elapsedSec = (lastT - firstT) / 1000;
        if (elapsedSec >= 0.4) {
          const fps = Math.round((buffer.length - 1) / elapsedSec);
          setMeasuredFps(fps);
        }
      }
    };

    if (typeof videoEl.requestVideoFrameCallback === 'function') {
      const onVideoFrame = (now: number) => {
        if (!streamRef.current) return;
        recordFrameTimestamp(now);
        refreshTrackReadout();
        if (videoEl.requestVideoFrameCallback) {
          rvfcHandleRef.current = videoEl.requestVideoFrameCallback(onVideoFrame);
        }
      };
      rvfcHandleRef.current = videoEl.requestVideoFrameCallback(onVideoFrame);
    } else {
      const onRafTick = (now: number) => {
        if (!streamRef.current) return;
        if (videoEl.readyState >= 2 && videoEl.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = videoEl.currentTime;
          recordFrameTimestamp(now);
          refreshTrackReadout();
        }
        rafHandleRef.current = requestAnimationFrame(onRafTick);
      };
      rafHandleRef.current = requestAnimationFrame(onRafTick);
    }
  }, [refreshTrackReadout, stopFrameCounter]);

  const startCamera = useCallback(
    async (requestedDeviceId?: string) => {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        setStatus('error');
        setErrorMessage(
          'Camera capture (getUserMedia) is unavailable in this browser or context (HTTPS required).'
        );
        return;
      }

      // Stop any existing stream before opening the next one
      stopFrameCounter();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      isStoppingRef.current = false;
      setStatus('requesting');
      setErrorMessage(null);
      setMeasuredFps(null);

      try {
        const videoConstraints: MediaTrackConstraints | boolean = requestedDeviceId
          ? { deviceId: { exact: requestedDeviceId } }
          : true;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false
        });

        if (isStoppingRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          const settings =
            typeof videoTrack.getSettings === 'function' ? videoTrack.getSettings() : null;
          setTrackReadout(formatCameraTrackReadout(settings, videoTrack.label));
          if (settings?.deviceId) {
            setSelectedDeviceId(settings.deviceId);
          }
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }

        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          try {
            const allDevices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
            setDevices(videoInputs);
            if (!requestedDeviceId && videoInputs.length > 0 && !videoTrack?.getSettings?.().deviceId) {
              setSelectedDeviceId(videoInputs[0].deviceId);
            }
          } catch {
            // Device enumeration optional
          }
        }

        setStatus('active');
        startFrameCounter();
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setStatus('denied');
          setErrorMessage(
            'Camera permission was denied. Allow camera access in your browser site permissions bar and try again.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setStatus('error');
          setErrorMessage(
            'No camera device was detected. Connect or enable a camera in your operating system and retry.'
          );
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          setStatus('error');
          setErrorMessage(
            'The selected camera is busy in another application. Close other video apps and try again.'
          );
        } else {
          setStatus('error');
          setErrorMessage(
            'Unable to start the camera stream in this browser. Check OS privacy settings and retry.'
          );
        }
      }
    },
    [startFrameCounter, stopFrameCounter]
  );

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleSwitchCamera = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = e.target.value;
    setSelectedDeviceId(nextId);
    if (nextId) {
      startCamera(nextId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Camera Test &amp; Reported Settings
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Mirrored local preview · Readouts taken strictly from browser getSettings() and counted frames
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {devices.length > 1 && status === 'active' && (
            <select
              aria-label="Switch camera device"
              value={selectedDeviceId}
              onChange={handleSwitchCamera}
              className="field px-3 py-2 text-xs max-w-[220px] truncate cursor-pointer"
            >
              {devices.map((dev, idx) => (
                <option key={dev.deviceId || idx} value={dev.deviceId}>
                  {dev.label || `Camera ${idx + 1}`}
                </option>
              ))}
            </select>
          )}

          {status !== 'active' ? (
            <button
              type="button"
              onClick={() => startCamera(selectedDeviceId || undefined)}
              disabled={status === 'requesting'}
              className="btn-primary text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Camera className="w-4 h-4" />
              <span>{status === 'requesting' ? 'Requesting camera...' : 'Start camera'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <VideoOff className="w-3.5 h-3.5" />
              <span>Stop camera</span>
            </button>
          )}
        </div>
      </div>

      {/* Permission Denied / Error Message */}
      {(status === 'denied' || status === 'error') && errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-amber-100 leading-relaxed"
        >
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-200 block mb-0.5">
              {status === 'denied' ? 'Camera Permission Denied' : 'Camera Unavailable'}
            </span>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Mirrored Video Preview + Reported Readouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Mirrored Video Viewport (7 cols) */}
        <div className="lg:col-span-7 bg-[#070b19] border border-[var(--border)] rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-[var(--border)] bg-[var(--bg)] flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-soft)]">
              Mirrored Live Preview
            </span>
            <span className="font-mono text-[var(--muted)]">
              {status === 'active' ? trackReadout.resolutionText : 'Preview inactive'}
            </span>
          </div>

          <div className="relative aspect-video w-full bg-[#070b19] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={refreshTrackReadout}
              className={`w-full h-full object-contain -scale-x-100 ${
                status === 'active' ? 'block' : 'hidden'
              }`}
            />

            {status !== 'active' && (
              <div className="p-6 text-center space-y-3 max-w-sm">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
                  <Camera className="w-6 h-6 text-[var(--primary-light)]" />
                </div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Click &quot;Start camera&quot; to inspect your video feed
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Preview is mirrored horizontally just like standard call and streaming apps.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Browser Track getSettings() + Measured FPS Panel (5 cols) */}
        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                Active Video Track Readouts
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Only browser-reported track settings and counted frames — unavailable values show &quot;not reported&quot;.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                <span className="text-[11px] text-[var(--muted)] block">
                  Device Label
                </span>
                <span className="text-xs sm:text-sm font-mono font-semibold text-[var(--text)] break-words">
                  {status === 'active' ? trackReadout.deviceLabel : 'not reported'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                  <span className="text-[11px] text-[var(--muted)] block">
                    Reported Width × Height
                  </span>
                  <span className="text-sm sm:text-base font-mono font-bold tabular-nums text-[var(--text)]">
                    {status === 'active' ? trackReadout.resolutionText : 'not reported'}
                  </span>
                </div>

                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                  <span className="text-[11px] text-[var(--muted)] block">
                    Reported Frame Rate
                  </span>
                  <span className="text-sm sm:text-base font-mono font-bold tabular-nums text-[var(--text)]">
                    {status === 'active' ? trackReadout.reportedFpsText : 'not reported'}
                  </span>
                </div>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-[var(--muted)] block">
                    Measured FPS (2s counted)
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Frames delivered over 2-second rolling window
                  </span>
                </div>
                <span className="text-lg sm:text-xl font-mono font-extrabold tabular-nums text-[var(--primary-light)] shrink-0">
                  {status === 'active'
                    ? measuredFps !== null
                      ? `${measuredFps} fps`
                      : 'measuring...'
                    : 'not reported'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed pt-1 border-t border-[var(--border)]">
            For checking a webcam before a call or stream: the numbers shown are what your camera is actually delivering to the browser right now, which can be lower than the box specification if the app or browser negotiated less.
          </p>
        </div>
      </div>

      {/* Honest Scope & On-Device Privacy Notices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              On-Device Video Processing Only
            </span>
            <p>
              Camera video is processed locally in your browser and is <strong>never uploaded or stored</strong>. Stopping the camera releases every media track immediately.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              No Estimation or Upscaling
            </span>
            <p>
              Every resolution and frame rate field reflects only what the active video track&apos;s <code>getSettings()</code> or the 2-second delivered-frame counter reports. Unavailable settings read &quot;not reported&quot;.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
