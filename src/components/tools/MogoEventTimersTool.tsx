/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Calendar, Info } from 'lucide-react';

/**
 * Checks whether US Eastern Time (America/New_York) is observing Daylight Saving Time (EDT, UTC-4)
 * vs Eastern Standard Time (EST, UTC-5) for the given timestamp.
 * Quick Wins / Daily Reset typically occurs around 9:00 AM Eastern Time (~13:00 UTC during EDT, ~14:00 UTC during EST;
 * Quick Wins itself often remains anchored near 13:00 UTC / 8:00 AM EST - 9:00 AM EDT).
 */
function isUsEasternDst(date: Date): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      timeZoneName: 'short',
    }).formatToParts(date);
    const tzName = parts.find((p) => p.type === 'timeZoneName')?.value;
    if (tzName === 'EDT') return true;
    if (tzName === 'EST') return false;
  } catch {
    // Fallback below if Intl timeZone is unavailable
  }

  // Fallback US DST rule: 2nd Sunday of March 07:00 UTC to 1st Sunday of November 06:00 UTC
  const year = date.getUTCFullYear();
  const marchFirst = new Date(Date.UTC(year, 2, 1));
  const dstStartDay = 1 + ((7 - marchFirst.getUTCDay()) % 7) + 7; // 2nd Sunday
  const dstStartMs = Date.UTC(year, 2, dstStartDay, 7, 0, 0, 0);

  const novFirst = new Date(Date.UTC(year, 10, 1));
  const dstEndDay = 1 + ((7 - novFirst.getUTCDay()) % 7); // 1st Sunday
  const dstEndMs = Date.UTC(year, 10, dstEndDay, 6, 0, 0, 0);

  const ms = date.getTime();
  return ms >= dstStartMs && ms < dstEndMs;
}

function getDailyResetUtcHour(date: Date): number {
  // 09:00 AM US Eastern Time -> 13:00 UTC during EDT (DST), 14:00 UTC during EST (Standard Time)
  return isUsEasternDst(date) ? 13 : 14;
}

function getNextDailyReset(nowMs: number): { target: Date; utcHour: number; isDst: boolean } {
  const now = new Date(nowMs);
  const utcHourToday = getDailyResetUtcHour(now);
  const todayTargetMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    utcHourToday,
    0,
    0,
    0
  );

  if (nowMs < todayTargetMs) {
    return {
      target: new Date(todayTargetMs),
      utcHour: utcHourToday,
      isDst: isUsEasternDst(now),
    };
  }

  const tomorrowSample = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 12, 0, 0, 0)
  );
  const utcHourTomorrow = getDailyResetUtcHour(tomorrowSample);
  const tomorrowTargetMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    utcHourTomorrow,
    0,
    0,
    0
  );

  return {
    target: new Date(tomorrowTargetMs),
    utcHour: utcHourTomorrow,
    isDst: isUsEasternDst(tomorrowSample),
  };
}

function getNextWeeklyReset(nowMs: number): { target: Date; utcHour: number } {
  const now = new Date(nowMs);
  const utcDay = now.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysToMonday = (8 - utcDay) % 7;

  const candidateDay = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysToMonday, 12, 0, 0, 0)
  );
  let utcHour = getDailyResetUtcHour(candidateDay);
  let targetMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + daysToMonday,
    utcHour,
    0,
    0,
    0
  );

  if (targetMs <= nowMs) {
    const nextWeekDay = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + daysToMonday + 7,
        12,
        0,
        0,
        0
      )
    );
    utcHour = getDailyResetUtcHour(nextWeekDay);
    targetMs = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + daysToMonday + 7,
      utcHour,
      0,
      0,
      0
    );
  }

  return { target: new Date(targetMs), utcHour };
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
    dailyUtcLabel,
    weeklyUtcLabel,
    dstLabel,
  } = useMemo(() => {
    const nextDaily = getNextDailyReset(nowMs);
    const nextWeekly = getNextWeeklyReset(nowMs);
    const nowDate = new Date(nowMs);

    return {
      dailyCountdown: formatDuration(nextDaily.target.getTime() - nowMs, false),
      weeklyCountdown: formatDuration(nextWeekly.target.getTime() - nowMs, true),
      nextDailyLocal: nextDaily.target.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      nextWeeklyLocal: nextWeekly.target.toLocaleString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      currentUtcLabel: nowDate.toISOString().slice(11, 19) + ' UTC',
      dailyUtcLabel: `~${nextDaily.utcHour}:00 UTC Daily (${nextDaily.isDst ? 'EDT' : 'EST'})`,
      weeklyUtcLabel: `Monday ~${nextWeekly.utcHour}:00 UTC`,
      dstLabel: nextDaily.isDst
        ? 'US DST active (EDT): 13:00 UTC (~9:00 AM EDT)'
        : 'US Standard Time (EST): ~13:00–14:00 UTC (8–9 AM EST)',
    };
  }, [nowMs]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-red-900/20 to-zinc-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
              DST-Aware Reset Clock (~13:00–14:00 UTC)
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-2">
              <Clock className="w-6 h-6 text-red-400" />
              Monopoly GO Reset &amp; Event Timers
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Live countdowns to Monopoly GO&apos;s daily Quick Wins &amp; weekly milestone cycle resets (~13:00 UTC during US DST / ~14:00 UTC during Standard Time), plus variable in-game flash event guidance.
            </p>
          </div>
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg px-4 py-2.5 text-left md:text-right shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">Current UTC Time</div>
            <div className="text-base font-bold font-mono tabular-nums text-white mt-0.5">
              {currentUtcLabel}
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">{dstLabel}</div>
          </div>
        </div>
      </div>

      {/* Daily & Weekly Reset Countdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl border bg-red-950/20 border-red-500/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2 gap-2">
              <span className="text-xs text-zinc-400 font-mono">Quick Wins &amp; Daily Reset</span>
              <span className="text-xs px-2.5 py-0.5 rounded font-semibold bg-zinc-900 text-zinc-200 border border-zinc-700">
                {dailyUtcLabel}
              </span>
            </div>
            <h3 className="text-base font-bold text-white">Next Daily Reset</h3>
            <p className="text-xs text-zinc-300 mt-1">
              Quick Wins daily tasks and primary reset cycle (~13:00 UTC in EDT, ~14:00 UTC in EST; Quick Wins often locks at 13:00 UTC / 8–9 AM Eastern). Next window: {nextDailyLocal} local time.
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
            <div className="flex items-center justify-between mb-2 gap-2">
              <span className="text-xs text-zinc-400 font-mono">Weekly Quick Wins Reset</span>
              <span className="text-xs px-2.5 py-0.5 rounded font-semibold bg-zinc-900 text-zinc-200 border border-zinc-700">
                {weeklyUtcLabel}
              </span>
            </div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-400" />
              Next Weekly Event Reset
            </h3>
            <p className="text-xs text-zinc-300 mt-1">
              Weekly Quick Wins progress bar rollover aligned with the Monday ~13:00–14:00 UTC cycle. Resets on {nextWeeklyLocal} in your local time.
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
            Flash events and special mini-events do not run on a permanently fixed global timer — Scopely rotates them dynamically by album season and tournament cycle. Note: Daily Treats reset individually based on local login/midnight, while Quick Wins &amp; main reset cycles follow ~13:00 UTC (accounting for DST). No simulated flash countdown is shown below.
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
