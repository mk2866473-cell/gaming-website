/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Eye,
  Radio,
  Clock,
  Volume2,
  VolumeX,
  Coins,
  Plus,
  Trash2,
  Bell,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Info,
} from 'lucide-react';

export const OBSERVER_DURATION_SEC = 6 * 60; // 360s (6:00)
export const SENTRY_DURATION_SEC = 7 * 60; // 420s (7:00)

type WardKind = 'observer' | 'sentry';

interface ActiveWard {
  id: string;
  kind: WardKind;
  spot: string;
  totalSec: number;
  remainingSec: number;
  placedClockLabel: string;
  warned30s: boolean;
  expiredAlerted: boolean;
}

const WARD_SPOTS: string[] = [
  'Roshan Pit / River Cliff',
  'Radiant Triangle Highground',
  'Dire Triangle Highground',
  'Mid Tower / Power Rune',
  'Bot Lotus / Pull Camp',
  'Top Lotus / Pull Camp',
  'Enemy Main Jungle Cliff',
  'High-Ground Siege Spot',
];

function formatMmSs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function getObserverDewardGold(minute: number): number {
  return 100 + 2 * Math.max(0, Math.floor(minute));
}

export function getObserverDewardXp(minute: number): number {
  return 50 + 4 * Math.max(0, Math.floor(minute));
}

export default function Dota2WardTimer() {
  const [wards, setWards] = useState<ActiveWard[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<string>(WARD_SPOTS[0]);
  const [customSpot, setCustomSpot] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [alertBanner, setAlertBanner] = useState<string | null>(null);
  const [matchMinute, setMatchMinute] = useState<number>(18);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = useCallback(
    (type: 'warn' | 'expired' | 'place') => {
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
        const freqs =
          type === 'expired'
            ? [587.33, 440]
            : type === 'warn'
            ? [659.25, 880]
            : [523.25];

        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.12);
          gain.gain.setValueAtTime(0.001, now + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.12 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.24);
        });
      } catch {
        // Ignore audio blocks
      }
    },
    [soundEnabled]
  );

  // Tick all active wards once per second
  useEffect(() => {
    if (wards.length === 0) return;
    const interval = window.setInterval(() => {
      setWards((prev) =>
        prev.map((ward) => {
          if (ward.remainingSec <= 0) return ward;
          const nextRemaining = Math.max(0, ward.remainingSec - 1);
          let nextWarned = ward.warned30s;
          let nextExpired = ward.expiredAlerted;

          if (nextRemaining <= 30 && nextRemaining > 0 && !ward.warned30s) {
            nextWarned = true;
            setAlertBanner(
              `30s Warning: ${
                ward.kind === 'observer' ? 'Observer Ward' : 'Sentry Ward'
              } at "${ward.spot}" expiring soon!`
            );
            playChime('warn');
          } else if (nextRemaining === 0 && !ward.expiredAlerted) {
            nextExpired = true;
            setAlertBanner(
              `EXPIRED: ${
                ward.kind === 'observer' ? 'Observer Ward (6:00)' : 'Sentry Ward (7:00)'
              } at "${ward.spot}" has expired!`
            );
            playChime('expired');
          }

          return {
            ...ward,
            remainingSec: nextRemaining,
            warned30s: nextWarned,
            expiredAlerted: nextExpired,
          };
        })
      );
    }, 1000);

    return () => window.clearInterval(interval);
  }, [wards.length, playChime]);

  const placeWard = (kind: WardKind) => {
    const label = customSpot.trim() || selectedSpot;
    const totalSec =
      kind === 'observer' ? OBSERVER_DURATION_SEC : SENTRY_DURATION_SEC;
    const newWard: ActiveWard = {
      id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      spot: label,
      totalSec,
      remainingSec: totalSec,
      placedClockLabel: `${matchMinute}:00`,
      warned30s: false,
      expiredAlerted: false,
    };
    setWards((prev) => [newWard, ...prev]);
    if (customSpot.trim()) setCustomSpot('');
    playChime('place');
  };

  const removeWard = (id: string) => {
    setWards((prev) => prev.filter((w) => w.id !== id));
  };

  const fastForwardWard = (id: string, secLeft: number) => {
    setWards((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, remainingSec: secLeft, warned30s: false, expiredAlerted: false }
          : w
      )
    );
  };

  const clearAllWards = () => {
    setWards([]);
    setAlertBanner(null);
  };

  const dewardStats = useMemo(() => {
    const obsGold = getObserverDewardGold(matchMinute);
    const obsXp = getObserverDewardXp(matchMinute);
    const sentryCost = 50;
    const netProfit = obsGold - sentryCost;
    return { obsGold, obsXp, sentryCost, netProfit };
  }, [matchMinute]);

  const activeObservers = wards.filter(
    (w) => w.kind === 'observer' && w.remainingSec > 0
  ).length;
  const activeSentries = wards.filter(
    (w) => w.kind === 'sentry' && w.remainingSec > 0
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Placement & Alert Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Eye className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Observer &amp; Sentry Ward Expiry Timer
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Observer (6:00 lifespan) · Sentry (7:00 True Sight) · 30s &amp; expiry audio alerts · Deward gold tracker
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-700'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {soundEnabled ? 'Alerts On' : 'Muted'}
            </button>

            {wards.length > 0 && (
              <button
                onClick={clearAllWards}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Clear All ({wards.length})
              </button>
            )}
          </div>
        </div>

        {/* Alert Notification Banner */}
        {alertBanner && (
          <div className="mb-5 rounded-xl px-4 py-3 bg-amber-950/40 border border-amber-500/50 text-amber-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-bold">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{alertBanner}</span>
            </div>
            <button
              onClick={() => setAlertBanner(null)}
              className="text-xs font-semibold px-2.5 py-1 rounded bg-black/30 hover:bg-black/50 text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Spot Selector & Place Ward Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end mb-5">
          <div className="lg:col-span-4">
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Map Spot Preset
            </label>
            <select
              value={selectedSpot}
              onChange={(e) => setSelectedSpot(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              {WARD_SPOTS.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Custom Label (Optional)
            </label>
            <input
              type="text"
              value={customSpot}
              onChange={(e) => setCustomSpot(e.target.value)}
              placeholder="e.g. Dire Ancient Cliff"
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
            <button
              onClick={() => placeWard('observer')}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Place Observer (6:00)
            </button>

            <button
              onClick={() => placeWard('sentry')}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-md transition cursor-pointer"
            >
              <Radio className="w-4 h-4" />
              Place Sentry (7:00)
            </button>
          </div>
        </div>

        {/* Active Placed Wards Grid */}
        {wards.length === 0 ? (
          <div className="bg-zinc-950/70 border border-dashed border-zinc-800 rounded-xl p-6 text-center space-y-2">
            <div className="text-sm font-bold text-zinc-300">
              No active ward timers running yet
            </div>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Select a map cliff or lane spot above and click{' '}
              <strong className="text-amber-400">Place Observer (6:00)</strong> or{' '}
              <strong className="text-sky-400">Place Sentry (7:00)</strong> to start live countdowns with 30-second expiry alerts.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>
                Running Timers:{' '}
                <strong className="text-amber-400">{activeObservers} Observer</strong> ·{' '}
                <strong className="text-sky-400">{activeSentries} Sentry</strong>
              </span>
              <span>Auto-alerts trigger at 0:30 remaining and 0:00 expiry</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {wards.map((ward) => {
                const pct = Math.max(0, (ward.remainingSec / ward.totalSec) * 100);
                const isExpiring = ward.remainingSec > 0 && ward.remainingSec <= 30;
                const isExpired = ward.remainingSec === 0;
                const isObs = ward.kind === 'observer';

                return (
                  <div
                    key={ward.id}
                    className={`rounded-xl p-4 border transition ${
                      isExpired
                        ? 'bg-red-950/25 border-red-500/40 opacity-85'
                        : isExpiring
                        ? 'bg-amber-950/35 border-amber-400'
                        : isObs
                        ? 'bg-zinc-950/80 border-amber-500/30'
                        : 'bg-zinc-950/80 border-sky-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`p-1.5 rounded-lg shrink-0 ${
                            isObs
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-sky-500/15 text-sky-400'
                          }`}
                        >
                          {isObs ? <Eye className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">
                            {ward.spot}
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            {isObs ? 'Observer Ward (6:00)' : 'Sentry Ward (7:00)'} · Placed ~{ward.placedClockLabel}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`text-xl font-black tabular-nums ${
                            isExpired
                              ? 'text-red-400'
                              : isExpiring
                              ? 'text-amber-300 animate-pulse'
                              : 'text-white'
                          }`}
                        >
                          {isExpired ? 'EXPIRED' : formatMmSs(ward.remainingSec)}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden mb-3">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isExpired
                            ? 'bg-red-600'
                            : isExpiring
                            ? 'bg-amber-400'
                            : isObs
                            ? 'bg-amber-500'
                            : 'bg-sky-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => fastForwardWard(ward.id, 33)}
                          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
                          title="Jump timer to 0:33 left to test 30s alert"
                        >
                          Jump 0:33
                        </button>
                        <button
                          onClick={() => fastForwardWard(ward.id, ward.totalSec)}
                          className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer"
                        >
                          Re-place
                        </button>
                      </div>

                      <button
                        onClick={() => removeWard(ward.id)}
                        className="flex items-center gap-1 text-zinc-400 hover:text-red-400 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Deward Gold Bounty & Sentry Economics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-yellow-400" />
              <h3 className="text-base font-bold text-white">
                Deward Gold &amp; XP Bounty Calculator
              </h3>
            </div>
            <span className="text-xs font-bold text-amber-400">Minute {matchMinute}:00</span>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
              <span>Match Clock (Minutes)</span>
              <span className="font-bold text-white">{matchMinute}:00</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={matchMinute}
              onChange={(e) => setMatchMinute(Number(e.target.value))}
              className="w-full accent-yellow-500 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
              <div className="text-[11px] text-zinc-400">Obs Deward Gold</div>
              <div className="text-xl font-black text-yellow-400 mt-0.5">
                +{dewardStats.obsGold}g
              </div>
              <div className="text-[10px] text-zinc-500">100 + 2×Min</div>
            </div>

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
              <div className="text-[11px] text-zinc-400">Obs Deward XP</div>
              <div className="text-xl font-black text-sky-400 mt-0.5">
                +{dewardStats.obsXp} XP
              </div>
              <div className="text-[10px] text-zinc-500">50 + 4×Min</div>
            </div>

            <div className="bg-emerald-950/25 border border-emerald-500/40 rounded-lg p-3">
              <div className="text-[11px] text-emerald-300">Net After 50g Sentry</div>
              <div className="text-xl font-black text-emerald-400 mt-0.5">
                +{dewardStats.netProfit}g
              </div>
              <div className="text-[10px] text-zinc-400">Pure Profit</div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 text-xs text-zinc-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Deward Bounty Rule:</strong> Gold and XP are awarded strictly to the hero whose Sentry Ward or Gem revealed the enemy Observer Ward—even if an ally delivers the last hit. Destroying an enemy Sentry Ward gives <strong>0g / 0 XP</strong>.
            </span>
          </div>
        </div>

        {/* Ward Specifications & Stock Rules */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg overflow-x-auto">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-sky-400" />
              <h3 className="text-base font-bold text-white">
                Ward Lifespan, Restock &amp; Vision Specifications
              </h3>
            </div>
            <Info className="w-4 h-4 text-zinc-400" />
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-3 font-semibold">Stat / Rule</th>
                <th className="py-2 px-3 font-semibold text-amber-400">Observer Ward</th>
                <th className="py-2 pl-3 font-semibold text-sky-400">Sentry Ward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              <tr>
                <td className="py-2 pr-3 text-zinc-400">Gold Cost</td>
                <td className="py-2 px-3 font-bold text-emerald-400">0 Gold (Free)</td>
                <td className="py-2 pl-3 font-bold text-white">50 Gold</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 text-zinc-400">Duration</td>
                <td className="py-2 px-3 font-bold text-white">6 Minutes (360s)</td>
                <td className="py-2 pl-3 font-bold text-white">7 Minutes (420s)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 text-zinc-400">Vision / True Sight</td>
                <td className="py-2 px-3 text-zinc-200">1,600 Ground Vision</td>
                <td className="py-2 pl-3 text-zinc-200">1,000 True Sight</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 text-zinc-400">Shop Restock Time</td>
                <td className="py-2 px-3 text-zinc-200">135s (Max 4 stock)</td>
                <td className="py-2 pl-3 text-zinc-200">70s (Max 10 stock)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 text-zinc-400">Deward Bounty</td>
                <td className="py-2 px-3 font-bold text-yellow-400">100 + 2×Min Gold</td>
                <td className="py-2 pl-3 text-zinc-400">0 Gold / 0 XP</td>
              </tr>
            </tbody>
          </table>

          <div className="mt-3 pt-3 border-t border-zinc-800 text-[11px] text-zinc-400 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>
              <strong>Camp Blocking Note:</strong> Any ward placed inside a neutral spawn box blocks spawns at `:00` every minute—prefer placing Sentries on the edge of camps or cliff edges unless intentionally blocking pulls.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
