/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ResetFrequency = 'daily' | 'weekly';

export interface ResetTimerRowSpec {
  id: string;
  label: string;
  serverLabel: string;
  frequency: ResetFrequency;
  /** Fixed UTC offset in hours (never shifts for DST) */
  offsetHours: number;
  /** Reset hour in the target clock (0-23) */
  resetHour: number;
  /** Reset minute in the target clock (0-59) */
  resetMinute: number;
  /** Day of week for weekly resets (0 = Sun, 1 = Mon, ..., 4 = Thu) */
  resetWeekday?: number;
  /** Human-readable fixed schedule note */
  scheduleText: string;
}

export interface ResetTimerGameSpec {
  id: string;
  gameId: string;
  name: string;
  hubPath: string;
  summary: string;
  timers: readonly ResetTimerRowSpec[];
}

export const RESET_TIMER_GAMES: readonly ResetTimerGameSpec[] = [
  {
    id: 'genshin',
    gameId: 'genshin',
    name: 'Genshin Impact',
    hubPath: '/games/genshin',
    summary: 'Daily reset at 04:00 server time; Weekly reset Monday 04:00 server time across fixed regional UTC offsets.',
    timers: [
      {
        id: 'genshin-na-daily',
        label: 'America — Daily Reset',
        serverLabel: 'America (UTC-5)',
        frequency: 'daily',
        offsetHours: -5,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (09:00 UTC)'
      },
      {
        id: 'genshin-na-weekly',
        label: 'America — Weekly Reset',
        serverLabel: 'America (UTC-5)',
        frequency: 'weekly',
        offsetHours: -5,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Mon 09:00 UTC)'
      },
      {
        id: 'genshin-eu-daily',
        label: 'Europe — Daily Reset',
        serverLabel: 'Europe (UTC+1)',
        frequency: 'daily',
        offsetHours: 1,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (03:00 UTC)'
      },
      {
        id: 'genshin-eu-weekly',
        label: 'Europe — Weekly Reset',
        serverLabel: 'Europe (UTC+1)',
        frequency: 'weekly',
        offsetHours: 1,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Mon 03:00 UTC)'
      },
      {
        id: 'genshin-asia-daily',
        label: 'Asia — Daily Reset',
        serverLabel: 'Asia (UTC+8)',
        frequency: 'daily',
        offsetHours: 8,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (20:00 UTC prev day)'
      },
      {
        id: 'genshin-asia-weekly',
        label: 'Asia — Weekly Reset',
        serverLabel: 'Asia (UTC+8)',
        frequency: 'weekly',
        offsetHours: 8,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Sun 20:00 UTC)'
      }
    ]
  },
  {
    id: 'wuwa',
    gameId: 'wuwa',
    name: 'Wuthering Waves',
    hubPath: '/games/wuthering-waves',
    summary: 'Daily reset at 04:00 server time; Weekly reset Monday 04:00 server time across America, Europe, and Asia.',
    timers: [
      {
        id: 'wuwa-na-daily',
        label: 'America — Daily Reset',
        serverLabel: 'America (UTC-5)',
        frequency: 'daily',
        offsetHours: -5,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (09:00 UTC)'
      },
      {
        id: 'wuwa-na-weekly',
        label: 'America — Weekly Reset',
        serverLabel: 'America (UTC-5)',
        frequency: 'weekly',
        offsetHours: -5,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Mon 09:00 UTC)'
      },
      {
        id: 'wuwa-eu-daily',
        label: 'Europe — Daily Reset',
        serverLabel: 'Europe (UTC+1)',
        frequency: 'daily',
        offsetHours: 1,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (03:00 UTC)'
      },
      {
        id: 'wuwa-eu-weekly',
        label: 'Europe — Weekly Reset',
        serverLabel: 'Europe (UTC+1)',
        frequency: 'weekly',
        offsetHours: 1,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Mon 03:00 UTC)'
      },
      {
        id: 'wuwa-asia-daily',
        label: 'Asia — Daily Reset',
        serverLabel: 'Asia (UTC+8)',
        frequency: 'daily',
        offsetHours: 8,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (20:00 UTC prev day)'
      },
      {
        id: 'wuwa-asia-weekly',
        label: 'Asia — Weekly Reset',
        serverLabel: 'Asia (UTC+8)',
        frequency: 'weekly',
        offsetHours: 8,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Sun 20:00 UTC)'
      }
    ]
  },
  {
    id: 'zzz',
    gameId: 'zzz',
    name: 'Zenless Zone Zero',
    hubPath: '/games/zenless-zone-zero',
    summary: 'Daily reset at 04:00 server time; Weekly reset Monday 04:00 server time across America, Europe, and Asia / TW, HK, MO.',
    timers: [
      {
        id: 'zzz-na-daily',
        label: 'America — Daily Reset',
        serverLabel: 'America (UTC-5)',
        frequency: 'daily',
        offsetHours: -5,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (09:00 UTC)'
      },
      {
        id: 'zzz-na-weekly',
        label: 'America — Weekly Reset',
        serverLabel: 'America (UTC-5)',
        frequency: 'weekly',
        offsetHours: -5,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Mon 09:00 UTC)'
      },
      {
        id: 'zzz-eu-daily',
        label: 'Europe — Daily Reset',
        serverLabel: 'Europe (UTC+1)',
        frequency: 'daily',
        offsetHours: 1,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (03:00 UTC)'
      },
      {
        id: 'zzz-eu-weekly',
        label: 'Europe — Weekly Reset',
        serverLabel: 'Europe (UTC+1)',
        frequency: 'weekly',
        offsetHours: 1,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Mon 03:00 UTC)'
      },
      {
        id: 'zzz-asia-daily',
        label: 'Asia / TW, HK, MO — Daily Reset',
        serverLabel: 'Asia / TW, HK, MO (UTC+8)',
        frequency: 'daily',
        offsetHours: 8,
        resetHour: 4,
        resetMinute: 0,
        scheduleText: '04:00 server time (20:00 UTC prev day)'
      },
      {
        id: 'zzz-asia-weekly',
        label: 'Asia / TW, HK, MO — Weekly Reset',
        serverLabel: 'Asia / TW, HK, MO (UTC+8)',
        frequency: 'weekly',
        offsetHours: 8,
        resetHour: 4,
        resetMinute: 0,
        resetWeekday: 1,
        scheduleText: 'Mon 04:00 server time (Sun 20:00 UTC)'
      }
    ]
  },
  {
    id: 'fortnite',
    gameId: 'fortnite',
    name: 'Fortnite',
    hubPath: '/games/fortnite',
    summary: 'Single global Item Shop rotation resetting every day at 00:00 UTC across all regions.',
    timers: [
      {
        id: 'fortnite-shop-daily',
        label: 'Item Shop Rotation — Daily Reset',
        serverLabel: 'Global (UTC)',
        frequency: 'daily',
        offsetHours: 0,
        resetHour: 0,
        resetMinute: 0,
        scheduleText: '00:00 UTC daily'
      }
    ]
  },
  {
    id: 'gtaonline',
    gameId: 'gtaonline',
    name: 'GTA Online',
    hubPath: '/games/gta-online',
    summary: 'Global UTC timers for Weekly Event updates (Thursday 10:00 UTC) and Daily Challenges & Gun Van (06:00 UTC).',
    timers: [
      {
        id: 'gta-weekly',
        label: 'Weekly Event & Bonuses — Weekly Reset',
        serverLabel: 'Global (UTC)',
        frequency: 'weekly',
        offsetHours: 0,
        resetHour: 10,
        resetMinute: 0,
        resetWeekday: 4,
        scheduleText: 'Every Thursday at 10:00 UTC'
      },
      {
        id: 'gta-daily',
        label: 'Daily Challenges & Gun Van — Daily Reset',
        serverLabel: 'Global (UTC)',
        frequency: 'daily',
        offsetHours: 0,
        resetHour: 6,
        resetMinute: 0,
        scheduleText: '06:00 UTC daily'
      }
    ]
  }
];

export const RELATED_RESET_HUBS: ReadonlyArray<{
  gameId: string;
  name: string;
  path: string;
  tagline: string;
}> = [
  {
    gameId: 'genshin',
    name: 'Genshin Impact Hub',
    path: '/games/genshin',
    tagline: 'Wish pity, resin cap, and artifact CV calculators'
  },
  {
    gameId: 'wuwa',
    name: 'Wuthering Waves Hub',
    path: '/games/wuthering-waves',
    tagline: 'Damage, echo tuning, and pity pull planners'
  },
  {
    gameId: 'zzz',
    name: 'Zenless Zone Zero Hub',
    path: '/games/zenless-zone-zero',
    tagline: 'Agent damage, daze stun, and battery planners'
  },
  {
    gameId: 'fortnite',
    name: 'Fortnite Hub',
    path: '/games/fortnite',
    tagline: 'XP pacing, sensitivity, and V-Bucks calculators'
  },
  {
    gameId: 'gtaonline',
    name: 'GTA Online Hub',
    path: '/games/gta-online',
    tagline: 'Heist split, Nightclub, and business ROI calculators'
  }
];

export const RESET_TIMER_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Why do servers reset at different times across regions?',
    answer:
      'Regional servers in Genshin Impact, Wuthering Waves, and Zenless Zone Zero each lock their reset to 04:00 in their target regional timezone (UTC-5 for America, UTC+1 for Europe, and UTC+8 for Asia) so maintenance and daily rollovers land during low-traffic early morning hours locally. Global titles like Fortnite (00:00 UTC) and GTA Online (06:00 / 10:00 UTC) roll over simultaneously worldwide on UTC.'
  },
  {
    question: 'Do reset times change with daylight saving time (DST)?',
    answer:
      'No — server clocks never move for daylight saving time because their UTC offsets stay fixed year-round. Instead, your own local clock shifts forward or back when DST starts or ends, which makes the same fixed UTC reset instant appear one hour later or earlier in your local timezone.'
  },
  {
    question: 'What resets each day and each week across these games?',
    answer:
      'Daily resets refresh daily commissions, stamina or battle pass tasks, Gun Van inventory and Daily Challenges in GTA Online, and the Fortnite Item Shop. Weekly resets refresh weekly boss attempts, endgame challenge cycles (Monday 04:00 server time), and GTA Online weekly event bonuses, podium vehicles, and discounts (Thursday 10:00 UTC).'
  }
];

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

/**
 * Computes the next UTC instant (epoch ms) when a fixed-offset server clock
 * reaches the target daily hour or weekly weekday+hour.
 */
export function getNextResetTimestamp(
  timer: Pick<ResetTimerRowSpec, 'frequency' | 'offsetHours' | 'resetHour' | 'resetMinute' | 'resetWeekday'>,
  nowMs: number
): number {
  const offsetMs = timer.offsetHours * HOUR_MS;
  const serverShiftedNow = nowMs + offsetMs;
  const serverDate = new Date(serverShiftedNow);

  if (timer.frequency === 'daily') {
    let candidateServerMs = Date.UTC(
      serverDate.getUTCFullYear(),
      serverDate.getUTCMonth(),
      serverDate.getUTCDate(),
      timer.resetHour,
      timer.resetMinute,
      0,
      0
    );
    if (candidateServerMs <= serverShiftedNow) {
      candidateServerMs += DAY_MS;
    }
    return candidateServerMs - offsetMs;
  }

  const targetWeekday = timer.resetWeekday ?? 1;
  const currentWeekday = serverDate.getUTCDay();
  const daysUntil = (targetWeekday - currentWeekday + 7) % 7;

  let candidateServerMs = Date.UTC(
    serverDate.getUTCFullYear(),
    serverDate.getUTCMonth(),
    serverDate.getUTCDate() + daysUntil,
    timer.resetHour,
    timer.resetMinute,
    0,
    0
  );

  if (candidateServerMs <= serverShiftedNow) {
    candidateServerMs += 7 * DAY_MS;
  }

  return candidateServerMs - offsetMs;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

export function formatCountdownParts(diffMs: number): CountdownParts {
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const formatted = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

  return { days, hours, minutes, seconds, formatted };
}

export function formatLocalResetLabel(targetUtcMs: number, frequency: ResetFrequency): string {
  const date = new Date(targetUtcMs);
  if (frequency === 'weekly') {
    const formatted = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
    return `Resets ${formatted} your time`;
  }

  const timeFormatted = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
  return `Resets at ${timeFormatted} your time`;
}
