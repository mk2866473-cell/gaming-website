/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  Compass,
  Coins,
  Layers,
  AlertTriangle,
  Info,
  Sparkles,
  ArrowRightLeft,
} from 'lucide-react';

export type FactionFilter = 'All' | 'Radiant' | 'Dire';
export type CampRole = 'Lane Pull' | 'Triangle / Ancient' | 'Main Jungle';

export interface NeutralCampInfo {
  id: string;
  name: string;
  faction: 'Radiant' | 'Dire';
  tier: 'Small' | 'Medium' | 'Large' | 'Ancient';
  role: CampRole;
  baseStackSec: number; // standard 1st-stack pull second (e.g., 55 for :55)
  pullWindowNote: string;
  pullDirection: string;
  lanePullWindow?: string;
  doubleStackPartner?: string;
  treeCutTip: string;
  avgGold: number;
  avgXp: number;
}

export const NEUTRAL_CAMPS: NeutralCampInfo[] = [
  {
    id: 'rad-safe-small',
    name: 'Radiant Safe-Lane Small Pull Camp',
    faction: 'Radiant',
    tier: 'Small',
    role: 'Lane Pull',
    baseStackSec: 55,
    pullWindowNote: ':54–:55 (or :53 vs slow ranged creeps)',
    pullDirection: 'Walk straight West / North-West toward Tier 2 tower or river.',
    lanePullWindow: ':17–:18 & :47–:48 (pull allied creeps South-West into camp)',
    doubleStackPartner: 'Ranged support can tag Hard Camp at :53, then Small Camp at :55.',
    treeCutTip: 'Eat one tree on the left edge of the camp to open a straight connect-pull line from the Hard Camp.',
    avgGold: 62,
    avgXp: 112,
  },
  {
    id: 'rad-safe-hard',
    name: 'Radiant Safe-Lane Hard Pull Camp',
    faction: 'Radiant',
    tier: 'Large',
    role: 'Lane Pull',
    baseStackSec: 54,
    pullWindowNote: ':53–:55 depending on Centaur/Troll movement speed',
    pullDirection: 'Walk North-East toward Dire lane or straight East into the river.',
    lanePullWindow: ':15 & :45 (side-pull allied wave diagonally South-East)',
    doubleStackPartner: 'Pull East toward Mid / Small camp after attacking at :53.',
    treeCutTip: 'Quelling Blade the upper-right tree cluster to cleanly side-pull the :15/:45 wave without losing lane vision.',
    avgGold: 102,
    avgXp: 198,
  },
  {
    id: 'rad-triangle-ancients',
    name: 'Radiant Triangle Ancient Camp',
    faction: 'Radiant',
    tier: 'Ancient',
    role: 'Triangle / Ancient',
    baseStackSec: 54,
    pullWindowNote: ':53–:54 (Granite Golems walk slowly — pull at :53 if already 2×+)',
    pullDirection: 'Walk straight North toward Radiant Tier 2 Top or West toward Secret Shop.',
    doubleStackPartner: 'Hit Ancients at :53, then attack Triangle Large Camp at :55 while walking North.',
    treeCutTip: 'Cut the two trees north-west of the Ancient pit for faster exit leash and clean 5× stacking.',
    avgGold: 174,
    avgXp: 310,
  },
  {
    id: 'rad-triangle-large',
    name: 'Radiant Triangle Large Camp',
    faction: 'Radiant',
    tier: 'Large',
    role: 'Triangle / Ancient',
    baseStackSec: 55,
    pullWindowNote: ':54–:55 (tight spawn box vertically)',
    pullDirection: 'Walk West toward Radiant Top Tier 2 or straight South toward Mid ramp.',
    doubleStackPartner: 'Classic double-stack with Radiant Ancients (:53 Ancient → :55 Large).',
    treeCutTip: 'No tree cut required, though cutting the northern tree lets you stack both camps on any ranged hero.',
    avgGold: 102,
    avgXp: 198,
  },
  {
    id: 'rad-main-mid-large',
    name: 'Radiant Main Jungle Center Large',
    faction: 'Radiant',
    tier: 'Large',
    role: 'Main Jungle',
    baseStackSec: 55,
    pullWindowNote: ':54–:55 (pull straight away from spawn rectangle)',
    pullDirection: 'Walk North toward Mid Tier 1/2 lane or West toward Mid Medium camp.',
    doubleStackPartner: 'Attack Center Large at :53, walk West and aggro Mid Medium at :55.',
    treeCutTip: 'Cut one tree between the center Large and Medium camp to double-stack cleanly with zero body-block.',
    avgGold: 102,
    avgXp: 198,
  },
  {
    id: 'dire-safe-small',
    name: 'Dire Safe-Lane Small Pull Camp',
    faction: 'Dire',
    tier: 'Small',
    role: 'Lane Pull',
    baseStackSec: 55,
    pullWindowNote: ':54–:55 (pull straight North or East away from lane)',
    pullDirection: 'Walk East toward Dire Outer Jungle or North-East toward Dire Tier 2 Top.',
    lanePullWindow: ':17–:18 & :47–:48 (pull allied creeps North-East into camp)',
    doubleStackPartner: 'Attack Dire Hard Camp at :53, then hit Dire Small Camp at :55.',
    treeCutTip: 'Cut the tree on the north-west corner of the Small camp to execute a seamless connect-pull.',
    avgGold: 62,
    avgXp: 112,
  },
  {
    id: 'dire-safe-hard',
    name: 'Dire Safe-Lane Hard Pull Camp',
    faction: 'Dire',
    tier: 'Large',
    role: 'Lane Pull',
    baseStackSec: 54,
    pullWindowNote: ':53–:55 (larger leash box — keep moving West/North-West)',
    pullDirection: 'Walk straight West toward Dire Top ramp or South-West into river.',
    lanePullWindow: ':15 & :45 (side-pull Dire wave straight North-West into hard camp)',
    doubleStackPartner: 'Can be double-stacked with Dire Small Camp by walking East.',
    treeCutTip: 'Eat one tree between the Top lane trees and the Hard camp at 0:30 to guarantee :15/:45 side-pulls.',
    avgGold: 102,
    avgXp: 198,
  },
  {
    id: 'dire-triangle-ancients',
    name: 'Dire Triangle Ancient Camp',
    faction: 'Dire',
    tier: 'Ancient',
    role: 'Triangle / Ancient',
    baseStackSec: 54,
    pullWindowNote: ':53–:54 (pull early on Prowler/Dragon spawns with slow movespeed)',
    pullDirection: 'Walk straight South toward Dire Bot Tier 2 or East toward Secret Shop.',
    doubleStackPartner: 'Hit Ancients at :53, walk East/South-East to hit Dire Triangle Large at :55.',
    treeCutTip: 'Trimming one tree on the eastern ledge prevents big Black Dragons from colliding during 4×–5× stacks.',
    avgGold: 174,
    avgXp: 310,
  },
  {
    id: 'dire-triangle-large',
    name: 'Dire Triangle Large Camp',
    faction: 'Dire',
    tier: 'Large',
    role: 'Triangle / Ancient',
    baseStackSec: 55,
    pullWindowNote: ':54–:55 (short leash, pull directly toward Dire Mid Tier 2)',
    pullDirection: 'Walk West toward Dire Mid Tier 2 or North toward Dire Secret Shop.',
    doubleStackPartner: 'Pairs directly with Dire Ancients (:53 Ancients → :55 Large).',
    treeCutTip: 'Clear the tree blocking the straight corridor to Mid Tier 2 for effortless offlaner double stacks.',
    avgGold: 102,
    avgXp: 198,
  },
  {
    id: 'dire-main-bot-large',
    name: 'Dire Main Jungle Outer Large',
    faction: 'Dire',
    tier: 'Large',
    role: 'Main Jungle',
    baseStackSec: 54,
    pullWindowNote: ':53–:55 (pull straight North toward Dire Shrine / Outpost area)',
    pullDirection: 'Walk North toward Dire Main Jungle highground or West toward Mid Medium.',
    doubleStackPartner: 'Hit Outer Large at :53, walk North-West to tag adjacent Medium Camp at :55.',
    treeCutTip: 'Open one tree on the highground ramp so you keep line-of-sight while dragging creeps uphill.',
    avgGold: 102,
    avgXp: 198,
  },
];

export interface LanePullPreset {
  id: string;
  label: string;
  campType: string;
  exactWindow: string;
  waveResult: string;
  whenToUse: string;
}

export const LANE_PULL_GUIDES: LanePullPreset[] = [
  {
    id: 'small-single',
    label: 'Single Small Camp Pull (Caution: Pushes After!)',
    campType: 'Small Pull Camp',
    exactWindow: ':17–:18 or :47–:48',
    waveResult: 'Kills ~2 allied melee creeps → surviving allied creeps merge into next wave (DOUBLE WAVE push).',
    whenToUse: 'Use deliberately when preparing a Siege Catapult tower push at 5:00 / 10:00, or chain-pull into Hard Camp.',
  },
  {
    id: 'small-half',
    label: 'Half-Pull (Only 2 Creeps Caught)',
    campType: 'Small Pull Camp',
    exactWindow: ':18–:19 or :48–:49 (step out early)',
    waveResult: 'Only the back Ranged + 1 Melee creep peel off → denies 1–2 creeps without forcing a double wave.',
    whenToUse: 'Best default safe-lane equilibrium reset when the wave is creeping slightly past river.',
  },
  {
    id: 'small-stacked',
    label: 'Stacked (2×) Small Camp Full Pull',
    campType: '2× Stacked Small Camp',
    exactWindow: ':17–:18 or :47–:48',
    waveResult: 'Denies 100% of your allied creep wave in ~14 seconds while denying enemy offlaner full XP.',
    whenToUse: 'Stack Small Camp at :55, then pull at :17/:47 or :47 next cycle to freeze lane outside your Tier 1.',
  },
  {
    id: 'hard-side',
    label: 'Safe-Lane / Offlane Hard Camp Side-Pull',
    campType: 'Lane Hard Camp',
    exactWindow: ':15 / :45 (Safe) · :18–:19 / :48–:49 (Offlane)',
    waveResult: 'Denies the full wave rapidly OR forces enemy carry to tank creeps under tower and risk a contested fight.',
    whenToUse: 'Use whenever enemy blocks your Small Camp or when playing a strong 2v2 lane duo.',
  },
];

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getAdjustedStackSecond(baseSec: number, existingStacks: number): number {
  return Math.max(50, Math.min(56, baseSec - existingStacks));
}

export function getSecondsUntilPull(currentTotalSec: number, targetPullSec: number): number {
  const secInMinute = ((currentTotalSec % 60) + 60) % 60;
  if (secInMinute <= targetPullSec) {
    return targetPullSec - secInMinute;
  }
  return 60 - secInMinute + targetPullSec;
}

export default function Dota2CreepStackTimer() {
  // Game clock in seconds (default 0:45 right before first 1:00 spawn / lane pulls)
  const [gameClockSec, setGameClockSec] = useState<number>(45);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Sync manual clock fields
  const [syncMinInput, setSyncMinInput] = useState<string>('0');
  const [syncSecInput, setSyncSecInput] = useState<string>('45');

  // Camp & multi-stack selections
  const [factionFilter, setFactionFilter] = useState<FactionFilter>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | CampRole>('All');
  const [selectedCampId, setSelectedCampId] = useState<string>('rad-triangle-ancients');
  const [existingStacks, setExistingStacks] = useState<number>(0);

  // Last alerted cycle to avoid duplicate chimes on same second
  const lastAlertKeyRef = useRef<string>('');
  const audioCtxRef = useRef<AudioContext | null>(null);

  const filteredCamps = useMemo(() => {
    return NEUTRAL_CAMPS.filter((camp) => {
      if (factionFilter !== 'All' && camp.faction !== factionFilter) return false;
      if (roleFilter !== 'All' && camp.role !== roleFilter) return false;
      return true;
    });
  }, [factionFilter, roleFilter]);

  const selectedCamp = useMemo(() => {
    return (
      NEUTRAL_CAMPS.find((c) => c.id === selectedCampId) ||
      filteredCamps[0] ||
      NEUTRAL_CAMPS[0]
    );
  }, [selectedCampId, filteredCamps]);

  const recommendedPullSec = useMemo(
    () => getAdjustedStackSecond(selectedCamp.baseStackSec, existingStacks),
    [selectedCamp.baseStackSec, existingStacks]
  );

  const secInMinute = ((gameClockSec % 60) + 60) % 60;
  const currentMinute = Math.floor(gameClockSec / 60);
  const secondsUntilPull = getSecondsUntilPull(gameClockSec, recommendedPullSec);
  const secondsUntilSpawn = secInMinute === 0 ? 0 : 60 - secInMinute;
  const nextSpawnMinute = secInMinute === 0 ? currentMinute : currentMinute + 1;

  const stackGoldBonusPerCamp = Math.round(selectedCamp.avgGold * 0.3);
  const totalStackGold = selectedCamp.avgGold * (existingStacks + 1);
  const totalStackXp = selectedCamp.avgXp * (existingStacks + 1);

  const playChime = useCallback(
    (kind: 'prep' | 'pull' | 'spawn') => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});

        const now = ctx.currentTime;
        const notes =
          kind === 'pull'
            ? [880, 1046.5]
            : kind === 'prep'
            ? [659.25]
            : [523.25];

        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          gain.gain.setValueAtTime(0.001, now + idx * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.11 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.24);
        });
      } catch {
        // Ignore audio blocks when muted or blocked
      }
    },
    [soundEnabled]
  );

  // Live 1-second match clock loop
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setGameClockSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  // Trigger audio alerts on key timing beats while clock is running
  useEffect(() => {
    if (!isRunning) return;
    const key = `${currentMinute}:${secInMinute}:${recommendedPullSec}`;
    if (lastAlertKeyRef.current === key) return;

    if (secInMinute === recommendedPullSec - 5) {
      lastAlertKeyRef.current = key;
      playChime('prep');
    } else if (secInMinute === recommendedPullSec) {
      lastAlertKeyRef.current = key;
      playChime('pull');
    } else if (secInMinute === 0 && currentMinute >= 1) {
      lastAlertKeyRef.current = key;
      playChime('spawn');
    }
  }, [isRunning, currentMinute, secInMinute, recommendedPullSec, playChime]);

  const applyManualSync = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const m = Math.max(0, Math.min(120, parseInt(syncMinInput, 10) || 0));
    const s = Math.max(0, Math.min(59, parseInt(syncSecInput, 10) || 0));
    setGameClockSec(m * 60 + s);
  };

  const jumpClock = (targetSec: number) => {
    const safe = Math.max(0, targetSec);
    setGameClockSec(safe);
    setSyncMinInput(String(Math.floor(safe / 60)));
    setSyncSecInput(String(safe % 60).padStart(2, '0'));
  };

  const nudgeClock = (delta: number) => {
    setGameClockSec((prev) => {
      const next = Math.max(0, prev + delta);
      setSyncMinInput(String(Math.floor(next / 60)));
      setSyncSecInput(String(next % 60).padStart(2, '0'));
      return next;
    });
  };

  // Determine pull status banner state
  const isPullNow = secondsUntilPull === 0 || (secInMinute > recommendedPullSec && secInMinute <= recommendedPullSec + 1);
  const isGetReady = !isPullNow && secondsUntilPull <= 6 && secondsUntilPull > 0;
  const beforeFirstSpawn = gameClockSec < 60;

  return (
    <div className="space-y-6">
      {/* Live Game-Clock Helper Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                Live Dota 2 Game-Clock Stack Helper
              </h2>
              <p className="text-xs text-zinc-400">
                Sync to your live match clock or test stack windows with audio chimes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'Stack Chimes On' : 'Muted'}</span>
          </button>
        </div>

        {/* Big Clock & Next Stack Window Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Match Clock + Controls */}
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Match Clock</span>
              <span className="font-mono text-zinc-500">
                {beforeFirstSpawn ? 'Pre-1:00 Creeps' : `Spawn Cycle #${nextSpawnMinute}`}
              </span>
            </div>

            <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white tabular-nums my-1">
              {formatClock(gameClockSec)}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isRunning
                    ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isRunning ? 'Pause Clock' : 'Start Live Clock'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  jumpClock(45);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-semibold cursor-pointer"
                title="Reset to 0:45"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>0:45</span>
              </button>

              <div className="flex items-center gap-1 ml-auto">
                <button
                  type="button"
                  onClick={() => nudgeClock(-1)}
                  className="px-2 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-300 cursor-pointer"
                >
                  -1s
                </button>
                <button
                  type="button"
                  onClick={() => nudgeClock(1)}
                  className="px-2 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-300 cursor-pointer"
                >
                  +1s
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Exact Next Stack Second */}
          <div
            className={`rounded-xl p-4 border flex flex-col justify-between transition-colors ${
              isPullNow
                ? 'bg-emerald-950/50 border-emerald-500'
                : isGetReady
                ? 'bg-amber-950/40 border-amber-500/70'
                : 'bg-zinc-950/80 border-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-zinc-400">
                Next Stack Pull Second
              </span>
              <span className="font-mono text-violet-300 font-semibold">
                {existingStacks === 0 ? '1st Stack' : `${existingStacks + 1}× → ${existingStacks + 2}×`}
              </span>
            </div>

            <div className="my-1 flex items-baseline gap-3">
              <span className="text-4xl sm:text-5xl font-black font-mono text-white tabular-nums">
                :{recommendedPullSec.toString().padStart(2, '0')}
              </span>
              <span
                className={`text-sm font-bold font-mono ${
                  isPullNow
                    ? 'text-emerald-400'
                    : isGetReady
                    ? 'text-amber-300'
                    : 'text-cyan-300'
                }`}
              >
                {beforeFirstSpawn
                  ? 'First spawn at 1:00'
                  : isPullNow
                  ? 'PULL NOW!'
                  : isGetReady
                  ? `GET READY (${secondsUntilPull}s)`
                  : `Pull in ${secondsUntilPull}s`}
              </span>
            </div>

            <div className="text-xs text-zinc-400 flex items-center justify-between pt-2 border-t border-zinc-800/80">
              <span className="truncate pr-2">{selectedCamp.name}</span>
              <span className="font-mono text-zinc-300 flex-shrink-0">
                at {currentMinute}:{recommendedPullSec.toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Card 3: Sync & Quick Minute Jump */}
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Sync to In-Game Time
            </div>

            <form onSubmit={applyManualSync} className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={120}
                value={syncMinInput}
                onChange={(e) => setSyncMinInput(e.target.value)}
                aria-label="Sync match minute"
                className="w-16 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-white focus:outline-none focus:border-violet-500"
              />
              <span className="text-zinc-500 font-mono font-bold">:</span>
              <input
                type="number"
                min={0}
                max={59}
                value={syncSecInput}
                onChange={(e) => setSyncSecInput(e.target.value)}
                aria-label="Sync match second"
                className="w-16 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-white focus:outline-none focus:border-violet-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer"
              >
                Sync
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '0:42 Pull', sec: 42 },
                { label: '1:48 Stack', sec: 108 },
                { label: '4:48 Pre-Stack', sec: 288 },
                { label: '9:48 Mid', sec: 588 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => jumpClock(preset.sec)}
                  className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-mono text-zinc-300 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visual 60-Second Minute Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
            <span>:00 Spawn Check</span>
            <span>:15–:18 Lane Pull</span>
            <span>:45–:48 Lane Pull</span>
            <span className="text-emerald-400 font-semibold">
              :{recommendedPullSec.toString().padStart(2, '0')} Stack Target
            </span>
            <span>:60 Next Spawn</span>
          </div>
          <div className="relative h-3 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden">
            {/* Lane Pull Window markers */}
            <div
              className="absolute top-0 bottom-0 bg-cyan-500/25"
              style={{ left: `${(15 / 60) * 100}%`, width: `${(4 / 60) * 100}%` }}
              title="Lane Pull Window (:15–:19)"
            />
            <div
              className="absolute top-0 bottom-0 bg-cyan-500/25"
              style={{ left: `${(45 / 60) * 100}%`, width: `${(4 / 60) * 100}%` }}
              title="Lane Pull Window (:45–:49)"
            />
            {/* Stack Window highlight */}
            <div
              className="absolute top-0 bottom-0 bg-emerald-500/50"
              style={{ left: `${(recommendedPullSec / 60) * 100}%`, width: `${(3 / 60) * 100}%` }}
              title={`Recommended Stack Pull (:${recommendedPullSec})`}
            />
            {/* Current Clock Playhead */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_8px_#fff] transition-all duration-300"
              style={{ left: `${(secInMinute / 60) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span>Next camp spawn check in {secondsUntilSpawn}s ({nextSpawnMinute}:00)</span>
            <span className="flex items-center gap-1 text-zinc-400">
              <Bell className="w-3 h-3 text-emerald-400" />
              Chimes sound 5s prior &amp; on exact pull second
            </span>
          </div>
        </div>
      </div>

      {/* Camp Selector & Multi-Stack Depth Adjuster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camp List & Filters */}
        <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-violet-400" />
              <span>Select Neutral Camp ({filteredCamps.length})</span>
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Radiant', 'Dire'] as FactionFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFactionFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    factionFilter === f
                      ? 'bg-violet-600/20 border-violet-500 text-violet-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Lane Pull', 'Triangle / Ancient', 'Main Jungle'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors ${
                  roleFilter === r
                    ? 'bg-cyan-500/15 border-cyan-500/60 text-cyan-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredCamps.map((camp) => {
              const adjSec = getAdjustedStackSecond(camp.baseStackSec, existingStacks);
              const isSelected = camp.id === selectedCamp.id;
              return (
                <button
                  key={camp.id}
                  type="button"
                  onClick={() => setSelectedCampId(camp.id)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-violet-950/40 border-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.18)]'
                      : 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        camp.faction === 'Radiant'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-red-500/15 text-red-300'
                      }`}
                    >
                      {camp.faction} · {camp.tier}
                    </span>
                    <span className="font-mono text-sm font-black text-emerald-400">
                      :{adjSec.toString().padStart(2, '0')}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white leading-snug">{camp.name}</div>
                  <div className="text-[11px] text-zinc-400 mt-1 line-clamp-1">
                    {camp.pullDirection}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Camp Details + Stack Depth Compensator */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                Active Camp Plan
              </span>
              <span className="text-xs font-mono text-zinc-400">
                Base :{selectedCamp.baseStackSec} → Adjusted :{recommendedPullSec}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-white">{selectedCamp.name}</h3>
          </div>

          {/* Existing Stacks Slider / Buttons */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Existing Stacks Already in Camp</span>
              </span>
              <span className="font-mono text-amber-300 font-bold">
                {existingStacks === 0 ? 'Empty / 1×' : `${existingStacks + 1}× Creeps`}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { val: 0, label: '1× (Base)' },
                { val: 1, label: '2× (−1s)' },
                { val: 2, label: '3× (−2s)' },
                { val: 3, label: '4×+ (−3s)' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setExistingStacks(opt.val)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-mono font-bold border cursor-pointer transition-colors ${
                    existingStacks === opt.val
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Crowded camps path slower out of the spawn box. Subtract 1 second earlier per prior stack so all creeps clear the rectangle before :00.
            </p>
          </div>

          {/* Pull Direction & Tree Cut */}
          <div className="space-y-2.5 text-xs">
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
              <div className="font-semibold text-emerald-400 mb-0.5">Pull Direction &amp; Window</div>
              <p className="text-zinc-200 leading-relaxed">{selectedCamp.pullDirection}</p>
              <p className="text-zinc-400 mt-1 font-mono text-[11px]">{selectedCamp.pullWindowNote}</p>
            </div>

            {selectedCamp.lanePullWindow && (
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
                <div className="font-semibold text-cyan-400 mb-0.5">Lane Equilibrium Pull Window</div>
                <p className="text-zinc-200 font-mono text-[11px]">{selectedCamp.lanePullWindow}</p>
              </div>
            )}

            {selectedCamp.doubleStackPartner && (
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
                <div className="font-semibold text-violet-300 mb-0.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Double-Stack Combo</span>
                </div>
                <p className="text-zinc-300 leading-relaxed">{selectedCamp.doubleStackPartner}</p>
              </div>
            )}

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
              <div className="font-semibold text-amber-300 mb-0.5">Tree Cut / Quelling Tip</div>
              <p className="text-zinc-300 leading-relaxed">{selectedCamp.treeCutTip}</p>
            </div>
          </div>

          {/* Payout Estimator */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>Cleared Stack Payout ({existingStacks + 1}×)</span>
              </div>
              <div className="text-sm font-bold text-white font-mono mt-0.5">
                ~{totalStackGold}g · ~{totalStackXp} XP
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-zinc-400">30% Stacker Bonus</div>
              <div className="text-sm font-bold text-emerald-400 font-mono">
                +{stackGoldBonusPerCamp * existingStacks}g Bonus
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lane Pull Timing Cheat Sheet */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
            <span>Lane Creep Pull &amp; Wave Equilibrium Timings</span>
          </h3>
          <span className="text-[11px] font-mono text-zinc-400">
            Camps spawn at 1:00 and every :00 thereafter
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {LANE_PULL_GUIDES.map((guide) => (
            <div
              key={guide.id}
              className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{guide.label}</span>
                <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded flex-shrink-0">
                  {guide.exactWindow}
                </span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">{guide.waveResult}</p>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                <strong className="text-zinc-300">When to use:</strong> {guide.whenToUse}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="flex-1 bg-zinc-950/60 border border-zinc-800 rounded-lg p-3 flex items-start gap-2.5 text-xs text-zinc-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Avoid Spawn-Box Blocking:</strong> Keep your hero, illusions, couriers, and Sentry Wards outside the camp rectangle at every <span className="font-mono text-amber-300">:00</span> second mark or no new creeps spawn.
            </span>
          </div>
          <div className="flex-1 bg-zinc-950/60 border border-zinc-800 rounded-lg p-3 flex items-start gap-2.5 text-xs text-zinc-300">
            <Info className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">30% Stack Gold Rule:</strong> Whenever an allied core clears a neutral stack you created, you automatically receive <span className="font-mono text-emerald-300">+30% bonus gold</span> globally.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
