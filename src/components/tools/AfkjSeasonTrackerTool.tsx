/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Info } from 'lucide-react';

interface SeasonOption {
  id: string;
  name: string;
  patchInfo: string;
  summary: string;
}

const SEASONS: SeasonOption[] = [
  {
    id: 's8',
    name: 'Veil of Memories (Season 8)',
    patchInfo: 'Current Season (Launched Sep 23, 2026 · Bantus / Novaris)',
    summary: 'Features Graveborn territory Bantus, Stellar Union guild progression, and Season Magic Charms & Talent Trees.',
  },
  {
    id: 's7',
    name: 'Crown of Ashes (Season 7)',
    patchInfo: 'May – Sep 2026 · Royal Capital of Savannah',
    summary: 'Three-phase seasonal campaign set in the royal capital of Savannah.',
  },
  {
    id: 's6',
    name: 'Tower of Memory (Season 6)',
    patchInfo: 'Jan – May 2026',
    summary: 'Seasonal story arc with faction artifacts and district progression milestones.',
  },
];

function formatCountdown(diffMs: number, includeDays: boolean): string {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (includeDays) {
    return `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
  }
  return `${pad(h)}h ${pad(m)}m ${pad(s)}s`;
}

export default function AfkjSeasonTrackerTool() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [seasonResonanceLevel, setSeasonResonanceLevel] = useState<number>(320);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('s8');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeSeason = useMemo(() => {
    return SEASONS.find((s) => s.id === selectedSeasonId) || SEASONS[0];
  }, [selectedSeasonId]);

  const { dailyResetFormatted, weeklyResetFormatted, currentUtcLabel } = useMemo(() => {
    const nowMs = now.getTime();

    // Daily reset: 00:00 UTC
    const nextDailyMs = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0,
      0
    );

    // Weekly reset (Supreme Arena & Weekly Quests): Monday 00:00 UTC
    const utcDay = now.getUTCDay(); // 0 = Sun, 1 = Mon...
    const daysToMonday = utcDay === 1 ? 7 : (8 - utcDay) % 7;
    const nextWeeklyMs = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + daysToMonday,
      0,
      0,
      0,
      0
    );

    return {
      dailyResetFormatted: formatCountdown(nextDailyMs - nowMs, false),
      weeklyResetFormatted: formatCountdown(nextWeeklyMs - nowMs, true),
      currentUtcLabel: now.toISOString().slice(11, 19) + ' UTC',
    };
  }, [now]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/40 via-purple-900/20 to-zinc-900 border border-purple-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Live UTC Reset Clock &amp; Season Guide
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Clock className="w-6 h-6 text-purple-400" />
              AFK Journey Season Progression &amp; Reset Tracker
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Track live Daily (00:00 UTC) and Weekly Monday (00:00 UTC) server resets alongside Veil of Memories (Season 8) mechanics.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right shrink-0">
            <div>
              <div className="text-xs text-zinc-400">Daily Reset (00:00 UTC)</div>
              <div className="text-xl font-bold text-amber-400 font-mono tabular-nums">
                {dailyResetFormatted}
              </div>
              <div className="text-[10px] text-zinc-500 font-mono">{currentUtcLabel}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-purple-300 uppercase font-semibold">Active Season</div>
            <select
              value={selectedSeasonId}
              onChange={(e) => setSelectedSeasonId(e.target.value)}
              aria-label="Select AFK Journey Season"
              className="bg-zinc-950 text-[11px] text-amber-300 border border-zinc-800 rounded px-2 py-1 outline-none"
            >
              {SEASONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <h3 className="text-lg font-bold text-white">{activeSeason.name}</h3>
          <div className="text-[11px] text-amber-300 font-medium">{activeSeason.patchInfo}</div>
          <p className="text-xs text-zinc-400">{activeSeason.summary}</p>
          <div className="pt-2 border-t border-zinc-800 text-[11px] text-zinc-400 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
            <span>Exact season end varies by server district launch (~4-month cycle) — check your in-game Season tab.</span>
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-3">
          <div className="text-xs text-purple-300 uppercase font-semibold">Season Resonance Planner</div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            Season Lv {seasonResonanceLevel}
          </div>
          <input
            type="range"
            min="1"
            max="1000"
            value={seasonResonanceLevel}
            onChange={(e) => setSeasonResonanceLevel(parseInt(e.target.value, 10))}
            aria-label="Season Resonance Level"
            className="w-full accent-purple-500"
          />
          <p className="text-xs text-zinc-400">
            Season Resonance uses Season Manuals and Season Essence on top of your base Lv 240 Resonating Hall to boost seasonal mode stats.
          </p>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-xs text-purple-300 uppercase font-semibold">Weekly Reset &amp; Supreme Arena</div>
            <h3 className="text-lg font-bold text-white">Monday 00:00 UTC</h3>
            <p className="text-xs text-zinc-400">
              Weekly Quests, Guild Chest tallies, Honor Duel rotations, and Supreme Arena weekly reset align with Monday 00:00 UTC.
            </p>
          </div>
          <div className="pt-2 border-t border-zinc-800 text-xs font-mono tabular-nums text-emerald-400 flex items-center justify-between">
            <span>Weekly Reset In:</span>
            <span className="font-bold">{weeklyResetFormatted}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
