/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Flame,
  Info,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';

export type PadType = 'large' | 'small';
export type PadStatus = 'ready' | 'running' | 'paused';

export interface BoostPadSlot {
  id: string;
  label: string;
  zone: string;
  type: PadType;
  boostAmount: number; // 100 for large, 12 for small
  respawnMs: number; // 10000 for large (10s), 4000 for small (4s)
  remainingMs: number;
  status: PadStatus;
  flashUntil: number; // timestamp ms for sound-free visual respawn alert
  isCustom?: boolean;
}

interface VisualAlertItem {
  id: string;
  padLabel: string;
  boostAmount: number;
  type: PadType;
  timeText: string;
}

const LARGE_RESPAWN_MS = 10000;
const SMALL_RESPAWN_MS = 4000;
const VISUAL_FLASH_MS = 4500;

const INITIAL_PADS: BoostPadSlot[] = [
  // 6 Standard Large Boost Orbs (100 Boost · 10.0s Respawn)
  {
    id: 'large-blue-left',
    label: 'Blue Corner Left',
    zone: 'Defense Left',
    type: 'large',
    boostAmount: 100,
    respawnMs: LARGE_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'large-blue-right',
    label: 'Blue Corner Right',
    zone: 'Defense Right',
    type: 'large',
    boostAmount: 100,
    respawnMs: LARGE_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'large-mid-left',
    label: 'Midfield Left Orb',
    zone: 'Mid Left Wall',
    type: 'large',
    boostAmount: 100,
    respawnMs: LARGE_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'large-mid-right',
    label: 'Midfield Right Orb',
    zone: 'Mid Right Wall',
    type: 'large',
    boostAmount: 100,
    respawnMs: LARGE_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'large-orange-left',
    label: 'Enemy Corner Left',
    zone: 'Attack Left',
    type: 'large',
    boostAmount: 100,
    respawnMs: LARGE_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'large-orange-right',
    label: 'Enemy Corner Right',
    zone: 'Attack Right',
    type: 'large',
    boostAmount: 100,
    respawnMs: LARGE_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },

  // 8 Key Small Boost Pads (12 Boost · 4.0s Respawn)
  {
    id: 'small-goal-left',
    label: 'Blue Backpost Left',
    zone: 'Goal Box Left',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-goal-right',
    label: 'Blue Backpost Right',
    zone: 'Goal Box Right',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-def-center',
    label: 'Def Center Spine',
    zone: 'Defensive Mid',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-mid-left',
    label: 'Mid Left Lane Pad',
    zone: 'Rotation Left',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-center-kickoff',
    label: 'Center Kickoff Pad',
    zone: 'Mid Circle',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-mid-right',
    label: 'Mid Right Lane Pad',
    zone: 'Rotation Right',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-atk-left',
    label: 'Enemy Box Left',
    zone: 'Attack Inner Left',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
  {
    id: 'small-atk-right',
    label: 'Enemy Box Right',
    zone: 'Attack Inner Right',
    type: 'small',
    boostAmount: 12,
    respawnMs: SMALL_RESPAWN_MS,
    remainingMs: 0,
    status: 'ready',
    flashUntil: 0,
  },
];

const ECONOMY_MILESTONES = [
  {
    boost: '12 Boost (1 Small Pad)',
    usage: 'Fast kickoff flip, quick wavedash recovery, or urgent low aerial save on goal line.',
    respawn: '4.0s pad respawn',
  },
  {
    boost: '36 Boost (3 Small Pads)',
    usage: 'Enough for a double-jump aerial challenge, backpost clear, or controlled midfield dribble.',
    respawn: '3 pads along rotation lane (~1.5s drive)',
  },
  {
    boost: '48–60 Boost (4–5 Small Pads)',
    usage: 'Full competitive play readiness: aerial follow-up, backboard read, and fast rotation out.',
    respawn: 'Keeps you in the play without leaving for corners',
  },
  {
    boost: '100 Boost (1 Large Orb)',
    usage: 'Ceiling shot, air-dribble reset, cross-field supersonic pursuit (~3.0s continuous boost burn).',
    respawn: '10.0s orb respawn (6 orbs per arena)',
  },
];

function formatSeconds(ms: number): string {
  return (Math.max(0, ms) / 1000).toFixed(1);
}

function getClockStamp(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
}

export default function RocketLeagueBoostPadTimer() {
  const [pads, setPads] = useState<BoostPadSlot[]>(INITIAL_PADS);
  const [globalPaused, setGlobalPaused] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'large' | 'small'>('all');
  const [visualAlerts, setVisualAlerts] = useState<VisualAlertItem[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [customCounter, setCustomCounter] = useState(1);

  const lastTickRef = useRef<number>(Date.now());

  const hasActiveRunning = useMemo(
    () => !globalPaused && pads.some((p) => p.status === 'running'),
    [globalPaused, pads]
  );

  const hasAnyFlash = useMemo(
    () => pads.some((p) => p.flashUntil > nowMs),
    [pads, nowMs]
  );

  useEffect(() => {
    if (!hasActiveRunning && !hasAnyFlash) return;

    lastTickRef.current = Date.now();
    const interval = window.setInterval(() => {
      const current = Date.now();
      const delta = Math.max(0, current - lastTickRef.current);
      lastTickRef.current = current;
      setNowMs(current);

      if (globalPaused) return;

      const newlyRespawned: BoostPadSlot[] = [];

      setPads((prev) =>
        prev.map((pad) => {
          if (pad.status !== 'running') return pad;
          const nextRemaining = pad.remainingMs - delta;
          if (nextRemaining <= 0) {
            newlyRespawned.push(pad);
            return {
              ...pad,
              remainingMs: 0,
              status: 'ready',
              flashUntil: current + VISUAL_FLASH_MS,
            };
          }
          return {
            ...pad,
            remainingMs: nextRemaining,
          };
        })
      );

      if (newlyRespawned.length > 0) {
        const stamp = getClockStamp();
        setVisualAlerts((prevAlerts) => {
          const added: VisualAlertItem[] = newlyRespawned.map((p) => ({
            id: `${p.id}-${current}-${Math.random().toString(36).slice(2, 6)}`,
            padLabel: p.label,
            boostAmount: p.boostAmount,
            type: p.type,
            timeText: stamp,
          }));
          return [...added, ...prevAlerts].slice(0, 6);
        });
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [hasActiveRunning, hasAnyFlash, globalPaused]);

  const handlePadTap = (padId: string) => {
    const current = Date.now();
    setNowMs(current);
    setPads((prev) =>
      prev.map((pad) => {
        if (pad.id !== padId) return pad;
        if (pad.status === 'ready') {
          return {
            ...pad,
            remainingMs: pad.respawnMs,
            status: 'running',
            flashUntil: 0,
          };
        }
        if (pad.status === 'running') {
          return { ...pad, status: 'paused' };
        }
        return { ...pad, status: 'running' };
      })
    );
  };

  const handleResetPad = (e: React.MouseEvent, padId: string) => {
    e.stopPropagation();
    setPads((prev) =>
      prev.map((pad) =>
        pad.id === padId
          ? { ...pad, remainingMs: 0, status: 'ready', flashUntil: 0 }
          : pad
      )
    );
  };

  const handleTogglePadPause = (e: React.MouseEvent, padId: string) => {
    e.stopPropagation();
    setPads((prev) =>
      prev.map((pad) => {
        if (pad.id !== padId || pad.status === 'ready') return pad;
        return {
          ...pad,
          status: pad.status === 'running' ? 'paused' : 'running',
        };
      })
    );
  };

  const handleRemoveCustomPad = (e: React.MouseEvent, padId: string) => {
    e.stopPropagation();
    setPads((prev) => prev.filter((pad) => pad.id !== padId));
  };

  const handleAddCustomPad = (type: PadType) => {
    const idx = customCounter;
    setCustomCounter((n) => n + 1);
    const isLarge = type === 'large';
    const newSlot: BoostPadSlot = {
      id: `custom-${type}-${Date.now()}-${idx}`,
      label: isLarge ? `Custom Orb #${idx}` : `Custom Pad #${idx}`,
      zone: isLarge ? '100 Boost Slot' : '12 Boost Slot',
      type,
      boostAmount: isLarge ? 100 : 12,
      respawnMs: isLarge ? LARGE_RESPAWN_MS : SMALL_RESPAWN_MS,
      remainingMs: 0,
      status: 'ready',
      flashUntil: 0,
      isCustom: true,
    };
    setPads((prev) => [...prev, newSlot]);
  };

  const handleResetAll = () => {
    setGlobalPaused(false);
    setVisualAlerts([]);
    setPads((prev) =>
      prev.map((pad) => ({
        ...pad,
        remainingMs: 0,
        status: 'ready',
        flashUntil: 0,
      }))
    );
  };

  const handleTriggerStarvePreset = () => {
    const current = Date.now();
    setNowMs(current);
    setGlobalPaused(false);
    setPads((prev) =>
      prev.map((pad) =>
        pad.id === 'large-orange-left' ||
        pad.id === 'large-mid-left' ||
        pad.id === 'small-atk-left'
          ? { ...pad, remainingMs: pad.respawnMs, status: 'running', flashUntil: 0 }
          : pad
      )
    );
  };

  const stats = useMemo(() => {
    const active = pads.filter((p) => p.status !== 'ready');
    const ready = pads.filter((p) => p.status === 'ready');
    const flashing = pads.filter((p) => p.flashUntil > nowMs);
    const nextUp =
      active.length > 0
        ? active.reduce((min, p) => (p.remainingMs < min.remainingMs ? p : min), active[0])
        : null;
    return {
      activeCount: active.length,
      readyCount: ready.length,
      flashingCount: flashing.length,
      nextUp,
    };
  }, [pads, nowMs]);

  const visiblePads = useMemo(() => {
    if (filterType === 'all') return pads;
    return pads.filter((p) => p.type === filterType);
  }, [pads, filterType]);

  const largePads = useMemo(() => visiblePads.filter((p) => p.type === 'large'), [visiblePads]);
  const smallPads = useMemo(() => visiblePads.filter((p) => p.type === 'small'), [visiblePads]);

  const renderPadCard = (pad: BoostPadSlot) => {
    const isLarge = pad.type === 'large';
    const isReady = pad.status === 'ready';
    const isPaused = pad.status === 'paused' || (pad.status === 'running' && globalPaused);
    const isFlashing = isReady && pad.flashUntil > nowMs;

    const progress = isReady
      ? 1
      : Math.min(1, Math.max(0, (pad.respawnMs - pad.remainingMs) / pad.respawnMs));

    const radius = 22;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - progress);

    const ringStroke = isFlashing
      ? '#34d399'
      : isReady
      ? isLarge
        ? '#f59e0b'
        : '#38bdf8'
      : isPaused
      ? '#a1a1aa'
      : isLarge
      ? '#fb923c'
      : '#22d3ee';

    const cardSurface = isFlashing
      ? 'border-emerald-400 bg-emerald-950/45 shadow-lg shadow-emerald-500/20'
      : isReady
      ? isLarge
        ? 'border-amber-500/40 bg-zinc-900/90 hover:border-amber-400/70'
        : 'border-sky-500/35 bg-zinc-900/90 hover:border-sky-400/65'
      : isPaused
      ? 'border-zinc-600/70 bg-zinc-950/90'
      : 'border-violet-500/45 bg-zinc-950/95';

    return (
      <div
        key={pad.id}
        role="button"
        tabIndex={0}
        onClick={() => handlePadTap(pad.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePadTap(pad.id);
          }
        }}
        className={`relative group rounded-xl border p-3.5 transition-all cursor-pointer select-none ${cardSurface}`}
      >
        {/* Sound-free visual respawn alert pulse banner */}
        {isFlashing && (
          <div className="mb-2 flex items-center justify-between px-2 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold uppercase tracking-wider animate-pulse">
            <span className="flex items-center gap-1">
              <Bell className="w-3 h-3" /> Respawned!
            </span>
            <span>+{pad.boostAmount}</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          {/* SVG Countdown Ring */}
          <div className="relative w-14 h-14 flex-shrink-0 flex items-center justify-center">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke="rgba(63,63,70,0.45)"
                strokeWidth="4.5"
              />
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke={ringStroke}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-75"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              {isReady ? (
                <>
                  <span
                    className={`text-xs font-extrabold ${
                      isFlashing
                        ? 'text-emerald-300'
                        : isLarge
                        ? 'text-amber-300'
                        : 'text-sky-300'
                    }`}
                  >
                    +{pad.boostAmount}
                  </span>
                  <span className="text-[9px] text-zinc-400 uppercase mt-0.5">Ready</span>
                </>
              ) : (
                <>
                  <span className="text-xs font-mono font-extrabold text-white">
                    {formatSeconds(pad.remainingMs)}s
                  </span>
                  <span className="text-[9px] text-zinc-400 uppercase mt-0.5">
                    {isPaused ? 'Paused' : 'Left'}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Slot Details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-sm font-bold text-white truncate">{pad.label}</span>
              {pad.isCustom && (
                <button
                  type="button"
                  onClick={(e) => handleRemoveCustomPad(e, pad.id)}
                  className="text-zinc-500 hover:text-rose-400 p-0.5 rounded cursor-pointer"
                  title="Remove custom pad"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
              <span>{pad.zone}</span>
              <span>·</span>
              <span className={isLarge ? 'text-amber-300 font-semibold' : 'text-sky-300 font-semibold'}>
                {isLarge ? '10.0s' : '4.0s'}
              </span>
            </div>

            {/* Action hint / individual controls */}
            <div className="mt-2 flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-medium text-zinc-400">
                {isReady
                  ? 'Tap when taken'
                  : isPaused
                  ? 'Tap to resume'
                  : 'Respawning...'}
              </span>
              {!isReady && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleTogglePadPause(e, pad.id)}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 cursor-pointer"
                    title={pad.status === 'running' ? 'Pause pad' : 'Resume pad'}
                  >
                    {pad.status === 'running' ? (
                      <Pause className="w-3 h-3" />
                    ) : (
                      <Play className="w-3 h-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleResetPad(e, pad.id)}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 cursor-pointer"
                    title="Reset pad to Ready"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Horizontal Progress Bar */}
        <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={`h-full transition-[width] duration-75 ${
              isFlashing
                ? 'bg-emerald-400'
                : isReady
                ? isLarge
                  ? 'bg-amber-400/80'
                  : 'bg-sky-400/80'
                : isPaused
                ? 'bg-zinc-500'
                : isLarge
                ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                : 'bg-gradient-to-r from-sky-500 to-cyan-400'
            }`}
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Control & Live Status Bar */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Flame className="w-3.5 h-3.5" /> Large Orb: 100 Boost · 10.0s
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5" /> Small Pad: 12 Boost · 4.0s
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Tap any pad slot the moment it is collected to track its exact respawn countdown with sound-free visual alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGlobalPaused((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                globalPaused
                  ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30'
                  : 'bg-zinc-800 border-zinc-700 text-zinc-100 hover:bg-zinc-700'
              }`}
            >
              {globalPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {globalPaused ? 'Resume All' : 'Pause All'}
            </button>

            <button
              type="button"
              onClick={handleTriggerStarvePreset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-violet-200 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Test Left-Lane Starve
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          </div>
        </div>

        {/* Summary KPIs + Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-zinc-950/90 border border-zinc-800 flex items-center gap-2">
              <span className="text-zinc-400">Active Timers:</span>
              <span className="font-bold text-white">{stats.activeCount}</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-zinc-950/90 border border-zinc-800 flex items-center gap-2">
              <span className="text-zinc-400">Pads Ready:</span>
              <span className="font-bold text-emerald-300">{stats.readyCount}</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-zinc-950/90 border border-zinc-800 flex items-center gap-2">
              <span className="text-zinc-400">Next Pad Up:</span>
              <span className="font-bold text-amber-300 font-mono">
                {stats.nextUp
                  ? `${stats.nextUp.label} (${formatSeconds(stats.nextUp.remainingMs)}s)`
                  : 'All Ready'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${pads.length})` },
                { id: 'large', label: 'Large (100)' },
                { id: 'small', label: 'Small (12)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-violet-600 border-violet-500 text-white'
                    : 'bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sound-Free Visual Alert Log Banner */}
      <div
        className={`rounded-xl border px-4 py-3 transition-all ${
          stats.flashingCount > 0
            ? 'border-emerald-400/70 bg-emerald-950/35 shadow-md shadow-emerald-500/10'
            : 'border-zinc-800 bg-zinc-900/50'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-200">
            <Bell
              className={`w-4 h-4 ${
                stats.flashingCount > 0 ? 'text-emerald-400 animate-bounce' : 'text-zinc-400'
              }`}
            />
            <span>Visual Respawn Alerts (Sound-Free)</span>
          </div>
          {visualAlerts.length > 0 && (
            <button
              type="button"
              onClick={() => setVisualAlerts([])}
              className="text-[11px] text-zinc-400 hover:text-white cursor-pointer"
            >
              Clear log
            </button>
          )}
        </div>

        {visualAlerts.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No respawn alerts yet. Start any pad timer—when it reaches 0.0s, the slot flashes bright emerald and logs here silently.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {visualAlerts.map((alert, idx) => (
              <div
                key={alert.id}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs ${
                  idx === 0
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200 font-semibold'
                    : 'border-zinc-700/80 bg-zinc-950/70 text-zinc-300'
                }`}
              >
                <span className="font-mono text-[11px] text-zinc-400">{alert.timeText}</span>
                <span>{alert.padLabel}</span>
                <span
                  className={
                    alert.type === 'large' ? 'text-amber-300 font-bold' : 'text-sky-300 font-bold'
                  }
                >
                  +{alert.boostAmount} Ready
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Large Orbs Grid */}
      {largePads.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Large Boost Orbs (+100 Boost · 10.0s Respawn)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleAddCustomPad('large')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-amber-300 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Large Slot
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {largePads.map(renderPadCard)}
          </div>
        </section>
      )}

      {/* Small Pads Grid */}
      {smallPads.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wide">
                Small Boost Pads (+12 Boost · 4.0s Respawn)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => handleAddCustomPad('small')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-sky-300 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Small Slot
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {smallPads.map(renderPadCard)}
          </div>
        </section>
      )}

      {/* Boost Economy Guide */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-violet-400" />
            <h3 className="text-base font-bold text-white">
              Rocket League Boost Economy &amp; Exact Respawn Guide
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            Standard Soccar Arena: 6 Large Orbs + 28 Small Pads (34 Total)
          </span>
        </div>

        {/* Exact Respawn Reference Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Large Boost Orb
            </div>
            <div className="text-2xl font-extrabold text-white">
              100 Boost <span className="text-sm font-semibold text-amber-300">/ 10.0s</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              6 fixed positions (4 corners, 2 midfield walls). Yields up to 10.0 boost/sec theoretical rate, but steals 1–2s off defensive rotation if chased unnecessarily.
            </p>
          </div>

          <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Small Boost Pad
            </div>
            <div className="text-2xl font-extrabold text-white">
              12 Boost <span className="text-sm font-semibold text-sky-300">/ 4.0s</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              28 pads across goal boxes, spines, and midfield arcs. Picking up 3 pads along your rotation path grants 36 boost while keeping you goal-side.
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-4 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-violet-300">
              Tank Burn &amp; Kickoff Start
            </div>
            <div className="text-2xl font-extrabold text-white">
              33.3/s Burn <span className="text-sm font-semibold text-violet-300">(33 Start)</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Every player spawns at 33 boost on kickoff. Continuous boosting consumes ~33.3 boost/sec, emptying a full 100 tank in 3.0 seconds.
            </p>
          </div>
        </div>

        {/* Milestone Thresholds Table */}
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Boost Threshold</th>
                <th className="px-4 py-2.5 font-semibold">What It Unlocks In-Game</th>
                <th className="px-4 py-2.5 font-semibold">Timing / Pathing Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 bg-zinc-900/40 text-zinc-200">
              {ECONOMY_MILESTONES.map((row) => (
                <tr key={row.boost}>
                  <td className="px-4 py-2.5 font-bold text-white whitespace-nowrap">{row.boost}</td>
                  <td className="px-4 py-2.5">{row.usage}</td>
                  <td className="px-4 py-2.5 text-zinc-400 whitespace-nowrap">{row.respawn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Rotation Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white mb-0.5">Small-Pad Rotation Lanes</div>
              <p className="text-zinc-400 leading-relaxed">
                Drive straight down the central or inner-lane small pads when rotating backpost. Because small pads respawn every 4.0 seconds—2.5× faster than 10.0s big orbs—they are almost always available even right after teammates rotate through.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white mb-0.5">10-Second Boost Starve Window</div>
              <p className="text-zinc-400 leading-relaxed">
                Stealing an opponent’s corner orb locks out 100 boost for a full 10.0 seconds. Knowing whether a stolen orb has 3s or 8s left tells your team whether to keep pressure high or expect an immediate enemy clear.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
