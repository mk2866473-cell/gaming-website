/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Calendar, Info } from 'lucide-react';

function getNextDailyUtcReset(nowMs: number): Date {
  const now = new Date(nowMs);
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0)
  );
}

function getNextWeeklyUtcReset(nowMs: number): Date {
  const now = new Date(nowMs);
  const utcDay = now.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysUntilMonday = utcDay === 1 ? 7 : (8 - utcDay) % 7;
  let target = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + daysUntilMonday,
    0,
    0,
    0,
    0
  );
  if (target <= nowMs) {
    target += 7 * 24 * 60 * 60 * 1000;
  }
  return new Date(target);
}

function formatDuration(diffMs: number, includeDays = false): string {
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  if (includeDays && days > 0) {
    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  const totalHours = includeDays ? hours : days * 24 + hours;
  return `${pad(totalHours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

interface VariableEvent {
  name: string;
  type: string;
  desc: string;
}

const VARIABLE_EVENTS: VariableEvent[] = [
  {
    name: 'High Roller (+500x / +1000x Multiplier)',
    type: 'Flash Event',
    desc: 'Temporarily raises the maximum dice multiplier cap during short timed windows.',
  },
  {
    name: 'Wheel Boost (2x Color Wheel Spins)',
    type: 'Flash Event',
    desc: 'Awards double Color Wheel spins whenever you upgrade a full hotel color set.',
  },
  {
    name: 'Sticker Boom (+50% Extra Stickers)',
    type: 'Special Event',
    desc: 'Adds bonus stickers to packs opened while the event window is active.',
  },
  {
    name: 'Golden Blitz (Trade Gold Stickers)',
    type: 'Special Event',
    desc: 'Lets players exchange 2 featured Gold Stickers with friends up to the daily trade limit.',
  },
];

export default function MogoEventTimersTool() {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const {
    dailyCountdown,
    weeklyCountdown,
    nextDailyLocal,
    nextWeeklyLocal,
    currentUtcLabel,
  } = useMemo(() => {
    const nextDaily = getNextDailyUtcReset(nowMs);
    const nextWeekly = getNextWeeklyUtcReset(nowMs);
    const nowDate = new Date(nowMs);

    return {
      dailyCountdown: formatDuration(nextDaily.getTime() - nowMs, false),
      weeklyCountdown: formatDuration(nextWeekly.getTime() - nowMs, true),
      nextDailyLocal: nextDaily.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      nextWeeklyLocal: nextWeekly.toLocaleString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      currentUtcLabel: nowDate.toISOString().slice(11, 19) + ' UTC',
    };
  }, [nowMs]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-red-900/20 to-zinc-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
              Live UTC Reset Clock
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-2">
              <Clock className="w-6 h-6 text-red-400" />
              Monopoly GO Reset & Event Timers
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Live countdowns to Monopoly GO&apos;s fixed daily and weekly UTC resets calculated from your clock, plus variable in-game flash event guidance.
            </p>
          </div>
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-2.5 text-left md:text-right shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">Current UTC Time</div>
            <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">
              {currentUtcLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Live Countdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl border bg-red-950/20 border-red-500/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 font-mono">Fixed Daily Reset</span>
              <span className="text-xs px-2.5 py-0.5 rounded font-semibold bg-zinc-900 text-zinc-200 border border-zinc-700">
                00:00 UTC Daily
              </span>
            </div>
            <h3 className="text-base font-bold text-white">Next Daily Reset</h3>
            <p className="text-xs text-zinc-300 mt-1">
              Daily Treats, gift shop refresh, and daily UTC cycle rollover. Resets at {nextDailyLocal} in your local time.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-red-500/20 flex items-center justify-between">
            <span className="text-xs text-zinc-400">Time Remaining:</span>
            <span
              data-testid="daily-reset-countdown"
              className="text-lg font-bold font-mono tabular-nums text-amber-400"
            >
              {dailyCountdown}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-xl border bg-zinc-950/80 border-zinc-700 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-400 font-mono">Fixed Weekly Reset</span>
              <span className="text-xs px-2.5 py-0.5 rounded font-semibold bg-zinc-900 text-zinc-200 border border-zinc-700">
                Monday 00:00 UTC
              </span>
            </div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-400" />
              Next Weekly Event Reset
            </h3>
            <p className="text-xs text-zinc-300 mt-1">
              Weekly milestone cycle rollover. Resets on {nextWeeklyLocal} in your local time.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-xs text-zinc-400">Time Remaining:</span>
            <span
              data-testid="weekly-reset-countdown"
              className="text-lg font-bold font-mono tabular-nums text-amber-400"
            >
              {weeklyCountdown}
            </span>
          </div>
        </div>
      </div>

      {/* Non-fixed Flash & Special Events */}
      <div className="space-y-3">
        <div className="flex items-start gap-2 text-xs text-zinc-400 bg-zinc-950/60 border border-zinc-800 rounded-lg p-3">
          <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <span>
            Flash events and special mini-events do not run on a permanently fixed global timer — Scopely rotates them dynamically by album season and tournament cycle. No simulated countdown is shown below.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VARIABLE_EVENTS.map((ev) => (
            <div
              key={ev.name}
              className="p-5 rounded-xl border bg-zinc-950/60 border-zinc-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-zinc-400 font-mono">{ev.type}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded font-medium bg-zinc-800 text-zinc-300">
                    No Fixed Timer
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{ev.name}</h3>
                <p className="text-xs text-zinc-300 mt-1">{ev.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-900 flex items-center justify-between">
                <span className="text-xs text-zinc-400">Schedule:</span>
                <span className="text-xs font-semibold text-zinc-300">
                  Schedule varies — check in-game
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
