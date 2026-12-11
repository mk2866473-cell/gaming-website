/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Skull,
  Shield,
  Clock,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Copy,
  Check,
  Bell,
  Sun,
  Moon,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

const AEGIS_DURATION_SEC = 5 * 60; // 300s (5:00)
const ROSHAN_MIN_RESPAWN_SEC = 8 * 60; // 480s (8:00)
const ROSHAN_MAX_RESPAWN_SEC = 11 * 60; // 660s (11:00)

interface AlertMilestone {
  id: string;
  atSeconds: number;
  label: string;
  description: string;
  tone: 'amber' | 'red' | 'emerald';
}

const ALERT_MILESTONES: AlertMilestone[] = [
  {
    id: 'aegis-30s',
    atSeconds: 270,
    label: 'Aegis Expiring in 30s',
    description: '4:30 elapsed — force a fight or back off before Aegis disappears.',
    tone: 'amber',
  },
  {
    id: 'aegis-expired',
    atSeconds: 300,
    label: 'Aegis Expired (5:00)',
    description: 'Aegis of the Immortal has expired and regenerated the carrier.',
    tone: 'amber',
  },
  {
    id: 'respawn-warn',
    atSeconds: 465,
    label: 'Respawn Window in 15s',
    description: '7:45 elapsed — ward the active Roshan pit and prepare smoke.',
    tone: 'red',
  },
  {
    id: 'respawn-open',
    atSeconds: 480,
    label: 'Roshan Respawn Window Open (8:00)',
    description: 'Roshan can spawn at any second between 8:00 and 11:00.',
    tone: 'red',
  },
  {
    id: 'respawn-max',
    atSeconds: 660,
    label: 'Roshan Guaranteed Alive (11:00)',
    description: 'Maximum 11:00 window reached — Roshan has definitely respawned.',
    tone: 'emerald',
  },
];

function formatMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function parseClockInput(value: string): number | null {
  const cleaned = value.trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d{1,3}):([0-5]\d)$/);
  if (match) {
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  }
  const numericOnly = cleaned.match(/^(\d{3,4})$/);
  if (numericOnly) {
    const raw = numericOnly[1];
    const mins = parseInt(raw.slice(0, -2), 10);
    const secs = parseInt(raw.slice(-2), 10);
    if (secs < 60) return mins * 60 + secs;
  }
  return null;
}

export default function Dota2RoshanTimer() {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [killNumber, setKillNumber] = useState<1 | 2 | 3>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [deathClockInput, setDeathClockInput] = useState<string>('22:15');
  const [copiedChat, setCopiedChat] = useState<boolean>(false);
  const [enabledAlerts, setEnabledAlerts] = useState<Record<string, boolean>>({
    'aegis-30s': true,
    'aegis-expired': true,
    'respawn-warn': true,
    'respawn-open': true,
    'respawn-max': true,
  });
  const [triggeredAlertIds, setTriggeredAlertIds] = useState<string[]>([]);
  const [activeToast, setActiveToast] = useState<AlertMilestone | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSecondCheckedRef = useRef<number>(-1);

  const playChime = useCallback((kind: 'warning' | 'urgent' | 'ready') => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const notes =
        kind === 'urgent'
          ? [660, 880, 660]
          : kind === 'ready'
          ? [523.25, 659.25, 783.99]
          : [440, 554.37];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.26);
      });
    } catch {
      // Ignore audio errors if browser blocks autoplay
    }
  }, []);

  // Main countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= ROSHAN_MAX_RESPAWN_SEC + 60) {
          setIsRunning(false);
          return ROSHAN_MAX_RESPAWN_SEC + 60;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  // Alert milestone watcher
  useEffect(() => {
    if (elapsedSec === lastSecondCheckedRef.current) return;
    lastSecondCheckedRef.current = elapsedSec;

    ALERT_MILESTONES.forEach((milestone) => {
      if (
        elapsedSec === milestone.atSeconds &&
        enabledAlerts[milestone.id] &&
        !triggeredAlertIds.includes(milestone.id)
      ) {
        setTriggeredAlertIds((prev) => [...prev, milestone.id]);
        setActiveToast(milestone);
        if (soundEnabled) {
          playChime(
            milestone.tone === 'red'
              ? 'urgent'
              : milestone.tone === 'emerald'
              ? 'ready'
              : 'warning'
          );
        }
      }
    });
  }, [elapsedSec, enabledAlerts, triggeredAlertIds, soundEnabled, playChime]);

  const handleRoshanSlainNow = () => {
    setElapsedSec(0);
    setTriggeredAlertIds([]);
    setActiveToast(null);
    lastSecondCheckedRef.current = -1;
    setIsRunning(true);
    if (soundEnabled) {
      playChime('warning');
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedSec(0);
    setTriggeredAlertIds([]);
    setActiveToast(null);
    lastSecondCheckedRef.current = -1;
  };

  const jumpToSeconds = (sec: number) => {
    setTriggeredAlertIds([]);
    setActiveToast(null);
    lastSecondCheckedRef.current = -1;
    setElapsedSec(sec);
    setIsRunning(true);
  };

  const toggleAlert = (id: string) => {
    setEnabledAlerts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Derived countdowns
  const aegisRemaining = Math.max(0, AEGIS_DURATION_SEC - elapsedSec);
  const minRespawnRemaining = Math.max(0, ROSHAN_MIN_RESPAWN_SEC - elapsedSec);
  const maxRespawnRemaining = Math.max(0, ROSHAN_MAX_RESPAWN_SEC - elapsedSec);

  const isAegisActive = elapsedSec < AEGIS_DURATION_SEC;
  const isRespawnWindowOpen =
    elapsedSec >= ROSHAN_MIN_RESPAWN_SEC && elapsedSec < ROSHAN_MAX_RESPAWN_SEC;
  const isRoshanGuaranteed = elapsedSec >= ROSHAN_MAX_RESPAWN_SEC;

  // Progress percentages on 11-min timeline (660s)
  const timelinePct = Math.min(100, (elapsedSec / ROSHAN_MAX_RESPAWN_SEC) * 100);
  const aegisMarkerPct = (AEGIS_DURATION_SEC / ROSHAN_MAX_RESPAWN_SEC) * 100; // ~45.45%
  const minWindowMarkerPct = (ROSHAN_MIN_RESPAWN_SEC / ROSHAN_MAX_RESPAWN_SEC) * 100; // ~72.73%

  // In-game clock conversion
  const parsedDeathSec = parseClockInput(deathClockInput);
  const aegisClockStr = parsedDeathSec !== null ? formatMmSs(parsedDeathSec + AEGIS_DURATION_SEC) : '--:--';
  const minRespawnClockStr = parsedDeathSec !== null ? formatMmSs(parsedDeathSec + ROSHAN_MIN_RESPAWN_SEC) : '--:--';
  const maxRespawnClockStr = parsedDeathSec !== null ? formatMmSs(parsedDeathSec + ROSHAN_MAX_RESPAWN_SEC) : '--:--';

  // Estimate pit location by Dota 2 5-minute day/night cycle
  const clockForPit = parsedDeathSec !== null ? parsedDeathSec + ROSHAN_MIN_RESPAWN_SEC : null;
  const isDaytimeAtMinRespawn =
    clockForPit !== null ? Math.floor(clockForPit / 300) % 2 === 0 : null;

  const handleCopyChatTiming = () => {
    const line =
      parsedDeathSec !== null
        ? `${aegisClockStr} aegis | ${minRespawnClockStr} - ${maxRespawnClockStr} rosh`
        : `Aegis expires in ${formatMmSs(aegisRemaining)} | Rosh window ${formatMmSs(minRespawnRemaining)} - ${formatMmSs(maxRespawnRemaining)}`;
    navigator.clipboard.writeText(line);
    setCopiedChat(true);
    setTimeout(() => setCopiedChat(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Status Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-red-500/15 text-red-400 border border-red-500/30">
                <Skull className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Live Roshan & Aegis Respawn Tracker
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  5:00 Aegis expiry · 8:00–11:00 respawn window · Cheese, Shard & Banner drops
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRoshanSlainNow}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-950/50 transition cursor-pointer"
            >
              <Skull className="w-4 h-4" />
              {elapsedSec === 0 && !isRunning ? 'Start at Roshan Death' : 'Restart at Roshan Death'}
            </button>

            <button
              onClick={() => setIsRunning((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 transition cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
              {isRunning ? 'Pause' : 'Resume'}
            </button>

            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>

            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playChime('ready');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40 hover:bg-emerald-900/50'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-700 hover:text-zinc-200'
              }`}
              title="Toggle audio alerts"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {soundEnabled ? 'Sound On' : 'Muted'}
            </button>
          </div>
        </div>

        {/* Live Alert Banner */}
        {activeToast && (
          <div
            className={`mb-5 rounded-xl px-4 py-3 border flex items-center justify-between gap-3 ${
              activeToast.tone === 'red'
                ? 'bg-red-950/50 border-red-500/50 text-red-200'
                : activeToast.tone === 'emerald'
                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
                : 'bg-amber-950/50 border-amber-500/50 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">{activeToast.label}</div>
                <div className="text-xs opacity-90">{activeToast.description}</div>
              </div>
            </div>
            <button
              onClick={() => setActiveToast(null)}
              className="text-xs font-semibold px-2.5 py-1 rounded bg-black/30 hover:bg-black/50 text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Primary 3 Countdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Card 1: Aegis Expiry */}
          <div
            className={`rounded-xl p-4 border transition ${
              isAegisActive
                ? aegisRemaining <= 30 && elapsedSec > 0
                  ? 'bg-amber-950/40 border-amber-500/60'
                  : 'bg-zinc-950/80 border-amber-900/50'
                : 'bg-zinc-950/40 border-zinc-800 opacity-75'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Shield className="w-4 h-4" />
                Aegis Expiry (5:00)
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase ${
                  isAegisActive
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {isAegisActive ? (aegisRemaining <= 30 && elapsedSec > 0 ? 'Expiring Soon' : 'Active') : 'Expired'}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white tabular-nums tracking-tight">
              {formatMmSs(aegisRemaining)}
            </div>
            <div className="text-xs text-zinc-400 mt-1 flex justify-between">
              <span>Match Expiry: <strong className="text-zinc-200">{aegisClockStr}</strong></span>
              <span>Elapsed: {formatMmSs(elapsedSec)}</span>
            </div>
          </div>

          {/* Card 2: Min Respawn (8:00) */}
          <div
            className={`rounded-xl p-4 border transition ${
              isRespawnWindowOpen
                ? 'bg-red-950/40 border-red-500/70'
                : 'bg-zinc-950/80 border-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <Clock className="w-4 h-4" />
                Min Respawn (8:00)
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase ${
                  isRoshanGuaranteed
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : isRespawnWindowOpen
                    ? 'bg-red-500/25 text-red-300 animate-pulse'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {isRoshanGuaranteed
                  ? 'Spawned'
                  : isRespawnWindowOpen
                  ? 'Window Open'
                  : 'Cooldown'}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white tabular-nums tracking-tight">
              {isRespawnWindowOpen || isRoshanGuaranteed ? '0:00' : formatMmSs(minRespawnRemaining)}
            </div>
            <div className="text-xs text-zinc-400 mt-1 flex justify-between">
              <span>Earliest Spawn: <strong className="text-zinc-200">{minRespawnClockStr}</strong></span>
              <span>{isRespawnWindowOpen ? 'Roshan may spawn!' : 'Safe before 8:00'}</span>
            </div>
          </div>

          {/* Card 3: Max Respawn (11:00) */}
          <div
            className={`rounded-xl p-4 border transition ${
              isRoshanGuaranteed
                ? 'bg-emerald-950/40 border-emerald-500/70'
                : 'bg-zinc-950/80 border-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                Max Respawn (11:00)
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase ${
                  isRoshanGuaranteed
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : isRespawnWindowOpen
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {isRoshanGuaranteed ? '100% Alive' : isRespawnWindowOpen ? 'Spawning' : 'Guaranteed At'}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white tabular-nums tracking-tight">
              {formatMmSs(maxRespawnRemaining)}
            </div>
            <div className="text-xs text-zinc-400 mt-1 flex justify-between">
              <span>Latest Spawn: <strong className="text-zinc-200">{maxRespawnClockStr}</strong></span>
              <span>8:00–11:00 range</span>
            </div>
          </div>
        </div>

        {/* 11-Minute Timeline Bar */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 mb-5">
          <div className="flex justify-between items-center text-xs text-zinc-400 mb-2">
            <span className="font-semibold text-zinc-300">
              11-Minute Roshan Lifecycle Timeline ({formatMmSs(elapsedSec)} / 11:00)
            </span>
            <span className="text-[11px] text-zinc-400">
              Aegis 0:00–5:00 · Quiet 5:00–8:00 · Respawn Window 8:00–11:00
            </span>
          </div>

          <div className="relative h-5 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden">
            {/* Respawn window shaded zone (8:00 to 11:00) */}
            <div
              className="absolute top-0 bottom-0 right-0 bg-red-950/50 border-l border-red-500/50"
              style={{ left: `${minWindowMarkerPct}%` }}
            />
            {/* Aegis milestone line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-amber-400/70 z-10"
              style={{ left: `${aegisMarkerPct}%` }}
              title="5:00 Aegis Expiry"
            />
            {/* Active progress fill */}
            <div
              className={`h-full transition-all duration-300 ${
                isRoshanGuaranteed
                  ? 'bg-emerald-500'
                  : isRespawnWindowOpen
                  ? 'bg-red-500'
                  : isAegisActive
                  ? 'bg-amber-500'
                  : 'bg-sky-500'
              }`}
              style={{ width: `${timelinePct}%` }}
            />
          </div>

          <div className="relative h-5 mt-1 text-[10px] text-zinc-400 font-medium">
            <span className="absolute left-0">0:00 Death</span>
            <span className="absolute -translate-x-1/2 text-amber-400" style={{ left: `${aegisMarkerPct}%` }}>
              5:00 Aegis
            </span>
            <span className="absolute -translate-x-1/2 text-red-400" style={{ left: `${minWindowMarkerPct}%` }}>
              8:00 Min
            </span>
            <span className="absolute right-0 text-emerald-400">11:00 Max</span>
          </div>

          {/* Quick Jump & Test Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-2 border-t border-zinc-800/70">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-zinc-400 mr-1">Time Adjust / Preview:</span>
              <button
                onClick={() => setElapsedSec((s) => Math.max(0, s - 30))}
                className="px-2 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
              >
                -30s
              </button>
              <button
                onClick={() => setElapsedSec((s) => Math.min(660, s + 30))}
                className="px-2 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
              >
                +30s
              </button>
              <button
                onClick={() => jumpToSeconds(265)}
                className="px-2 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 border border-amber-500/30 text-amber-300 cursor-pointer"
              >
                Jump 4:25 (Pre-Aegis)
              </button>
              <button
                onClick={() => jumpToSeconds(462)}
                className="px-2 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 border border-red-500/30 text-red-300 cursor-pointer"
              >
                Jump 7:42 (Pre-Window)
              </button>
              <button
                onClick={() => jumpToSeconds(655)}
                className="px-2 py-1 text-[11px] rounded bg-zinc-900 hover:bg-zinc-800 border border-emerald-500/30 text-emerald-300 cursor-pointer"
              >
                Jump 10:55 (Max Spawn)
              </button>
            </div>

            <button
              onClick={() => playChime('ready')}
              className="text-[11px] font-semibold px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
            >
              Test Alert Sound
            </button>
          </div>
        </div>

        {/* In-Game Match Clock Input + Chat Copy + Pit Day/Night */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                In-Game Roshan Death Clock (MM:SS)
              </label>
              <button
                onClick={handleCopyChatTiming}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 transition cursor-pointer"
              >
                {copiedChat ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedChat ? 'Copied!' : 'Copy Team Chat Line'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="text"
                value={deathClockInput}
                onChange={(e) => setDeathClockInput(e.target.value)}
                placeholder="e.g. 22:15"
                className="w-32 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-bold text-white focus:border-red-500 focus:outline-none tabular-nums"
              />
              <div className="text-xs text-zinc-300 font-mono bg-zinc-900 px-3 py-2 rounded-lg border border-zinc-800 flex-1 truncate">
                {parsedDeathSec !== null
                  ? `${aegisClockStr} aegis | ${minRespawnClockStr} - ${maxRespawnClockStr} rosh`
                  : 'Enter MM:SS (e.g. 22:15)'}
              </div>
            </div>

            {isDaytimeAtMinRespawn !== null && (
              <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-400">
                {isDaytimeAtMinRespawn ? (
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Moon className="w-4 h-4 text-sky-400 shrink-0" />
                )}
                <span>
                  At earliest spawn ({minRespawnClockStr}):{' '}
                  <strong className="text-white">
                    {isDaytimeAtMinRespawn
                      ? 'Daytime — Radiant Corner Pit (Bottom-Right)'
                      : 'Nighttime — Dire Corner Pit (Top-Left)'}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Sound Alert Checkboxes */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-red-400" />
                Respawn & Aegis Alert Checkpoints
              </span>
              <span className="text-[11px] text-zinc-400">
                {Object.values(enabledAlerts).filter(Boolean).length}/5 active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {ALERT_MILESTONES.map((m) => {
                const isTriggered = triggeredAlertIds.includes(m.id);
                return (
                  <label
                    key={m.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition ${
                      enabledAlerts[m.id]
                        ? 'bg-zinc-900 border-zinc-700 text-zinc-200'
                        : 'bg-zinc-950 border-zinc-800/70 text-zinc-500'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <input
                        type="checkbox"
                        checked={!!enabledAlerts[m.id]}
                        onChange={() => toggleAlert(m.id)}
                        className="accent-red-500 rounded"
                      />
                      <span className="truncate">{m.label}</span>
                    </div>
                    {isTriggered && (
                      <span className="text-[10px] font-bold text-emerald-400 shrink-0">Fired</span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Roshan Kill Sequence Drops & Cheese / Shard / Banner Reference */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                Roshan Drop Table: Aegis, Cheese, Aghanim&apos;s Shard &amp; Refresher Notes
              </h3>
              <p className="text-xs text-zinc-400">
                Select which Roshan kill number just occurred to track guaranteed drops
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {([1, 2, 3] as const).map((num) => (
              <button
                key={num}
                onClick={() => setKillNumber(num)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  killNumber === num
                    ? 'bg-red-950/70 border-red-500 text-red-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {num === 3 ? '3rd+ Kill' : num === 2 ? '2nd Kill' : '1st Kill'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-zinc-950/70 border border-amber-900/40 rounded-xl p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-amber-400">Aegis of the Immortal</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                Every Kill
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Lasts <strong>5:00</strong> after pickup. Reincarnates the carrier after a 5-second delay with full HP and Mana. Cannot be dropped or shared; heals holder to full when expiring naturally.
            </p>
          </div>

          <div
            className={`bg-zinc-950/70 rounded-xl p-4 border ${
              killNumber >= 2 ? 'border-yellow-500/50' : 'border-zinc-800 opacity-65'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-yellow-400">Cheese</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  killNumber >= 2
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {killNumber >= 2 ? 'Drops Now (2nd+)' : '2nd+ Kill Only'}
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Consumable item restoring <strong>2,500 HP &amp; 1,500 Mana</strong> instantly on use (40s CD). Fully sharable with teammates or sells for <strong>500 gold</strong>. Stacks with Lotus to build Block of Cheese.
            </p>
          </div>

          <div
            className={`bg-zinc-950/70 rounded-xl p-4 border ${
              killNumber >= 2 ? 'border-sky-500/50' : 'border-zinc-800 opacity-65'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-sky-400">Aghanim&apos;s Shard / Banner</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  killNumber >= 2
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {killNumber >= 2 ? '2nd+ Utility Note' : 'Unlocks 15:00 / 2nd+'}
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Aghanim&apos;s Shard (1,400g from 15:00 in shop; previously a 2nd-Roshan drop) pairs with Roshan&apos;s 2nd-kill rewards: <strong>Roshan&apos;s Banner</strong> buffs lane creeps in an aura, and <strong>Cheese</strong> sustains burst skirmishes.
            </p>
          </div>

          <div
            className={`bg-zinc-950/70 rounded-xl p-4 border ${
              killNumber >= 3 ? 'border-purple-500/50' : 'border-zinc-800 opacity-65'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-purple-400">Refresher Shard / Blessing</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  killNumber >= 3
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {killNumber >= 3 ? 'Drops Now (3rd+)' : '3rd+ Kill Only'}
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              On <strong>3rd+ Roshan kills</strong>, drops <strong>Refresher Shard</strong> (resets all abilities &amp; items on single use; Night kill) or <strong>Aghanim&apos;s Blessing</strong> (consumable Scepter buff; Day kill), enabling massive double-ultimate high-ground pushes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
