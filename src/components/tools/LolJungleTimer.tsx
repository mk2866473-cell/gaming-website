/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Info,
  Pause,
  Play,
  RotateCcw,
  Trees,
} from 'lucide-react';
import {
  LOL_JUNGLE_CAMPS,
  LOL_SMITE_PET_REFERENCE,
  LOL_TIMER_SEASON_LABEL,
  evaluateJungleCampStatus,
  formatLolClock,
  parseLolClockInput,
} from '../../data/lolTimerData';
import { useLolGameClock } from '../../utils/useLolGameClock';

export default function LolJungleTimer() {
  const clock = useLolGameClock(55);
  const [clearedClocks, setClearedClocks] = useState<Record<string, number | null>>({});
  const [manualClearInputs, setManualClearInputs] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<boolean>(false);

  const campStatuses = useMemo(
    () =>
      LOL_JUNGLE_CAMPS.map((camp) => ({
        camp,
        state: evaluateJungleCampStatus(camp, clock.gameClockSec, clearedClocks[camp.id] ?? null),
      })),
    [clock.gameClockSec, clearedClocks]
  );

  const handleClearNow = (campId: string) => {
    const nowSec = clock.gameClockSec;
    setClearedClocks((p) => ({ ...p, [campId]: nowSec }));
    setManualClearInputs((p) => ({ ...p, [campId]: formatLolClock(nowSec) }));
  };

  const handleSetManualClear = (campId: string) => {
    const parsed = parseLolClockInput(manualClearInputs[campId] ?? '');
    if (parsed === null) return;
    setClearedClocks((p) => ({ ...p, [campId]: parsed }));
    setManualClearInputs((p) => ({ ...p, [campId]: formatLolClock(parsed) }));
  };

  const handleResetCamp = (campId: string) => {
    setClearedClocks((p) => ({ ...p, [campId]: null }));
    setManualClearInputs((p) => ({ ...p, [campId]: '' }));
  };

  const handleResetAll = () => {
    clock.resetClock(55);
    setClearedClocks({});
    setManualClearInputs({});
  };

  const loadPreset = (preset: 'buff_300' | 'small_400' | 'scuttle_330') => {
    setClearedClocks({});
    setManualClearInputs({});
    if (preset === 'buff_300') {
      clock.jumpToSeconds(180); // 3:00
      setClearedClocks({ 'blue-buff': 180 });
      setManualClearInputs({ 'blue-buff': '3:00' });
    } else if (preset === 'small_400') {
      clock.jumpToSeconds(240); // 4:00
      setClearedClocks({ raptors: 240 });
      setManualClearInputs({ raptors: '4:00' });
    } else {
      clock.jumpToSeconds(210); // 3:30
      setClearedClocks({ 'scuttle-crabs': 210 });
      setManualClearInputs({ 'scuttle-crabs': '3:30' });
    }
  };

  const handleCopy = async () => {
    const lines = [
      `LoL Jungle Camp Timers (${LOL_TIMER_SEASON_LABEL}) — Clock ${formatLolClock(clock.gameClockSec)}`,
      ...campStatuses.map(
        ({ camp, state }) =>
          `${camp.name}: ${
            state.status === 'ready'
              ? 'READY'
              : `Up at ${formatLolClock(state.nextSpawnClockSec)} (${formatLolClock(state.remainingSec)})`
          }`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Trees className="w-4 h-4 shrink-0" />
            <span>{LOL_TIMER_SEASON_LABEL} · 26.1 Camp Spawns</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Jungle Camp Respawn Timer
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Timers</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Camps</span>
          </button>
        </div>
      </div>

      {/* Shared Match Clock & Presets */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40">
              <div className="text-[11px] text-[var(--primary-light)] font-semibold">
                Match Game Clock
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
                {formatLolClock(clock.gameClockSec)}
              </div>
            </div>

            <button
              type="button"
              onClick={clock.toggleRun}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                clock.isRunning
                  ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300'
                  : 'bg-[var(--primary)] text-white'
              }`}
            >
              {clock.isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Clock</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Clock</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={clock.clockInput}
                onChange={(e) => clock.setClockInput(e.target.value)}
                placeholder="MM:SS"
                aria-label="Set jungle timer game clock"
                className="w-20 px-2.5 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
              <button
                type="button"
                onClick={clock.applyClockInput}
                className="px-2.5 py-2 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
              >
                Sync
              </button>
            </div>
          </div>

          <div className="text-xs text-[var(--muted)] font-mono">
            First Spawns (26.1): Buffs/Wolves/Raptors 0:55 · Gromp/Krugs 1:07 · Scuttle 2:55
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">§6 Worked Scenarios:</span>
          <button
            type="button"
            onClick={() => loadPreset('buff_300')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Buff Cleared @ 3:00 → 8:00
          </button>
          <button
            type="button"
            onClick={() => loadPreset('small_400')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Small Camp @ 4:00 → 6:15
          </button>
          <button
            type="button"
            onClick={() => loadPreset('scuttle_330')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Scuttler @ 3:30 → 6:00
          </button>
        </div>
      </div>

      {/* 7 Jungle Camps Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {campStatuses.map(({ camp, state }) => {
          const isReady = state.status === 'ready';
          const isSoon = state.status === 'soon';
          const badgeClass = isReady
            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
            : isSoon
            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
            : state.status === 'respawning'
            ? 'bg-[var(--surface-raised)] border-[var(--primary)]/40 text-[var(--primary-light)]'
            : 'bg-sky-500/20 border-sky-500/40 text-sky-300';

          return (
            <div
              key={camp.id}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                isReady
                  ? 'bg-[var(--bg)] border-emerald-500/40'
                  : isSoon
                  ? 'bg-[var(--bg)] border-amber-500/40'
                  : 'bg-[var(--bg)] border-[var(--border)]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text)]">{camp.name}</h3>
                    <div className="text-[11px] text-[var(--muted)]">
                      {camp.category} · 1st {formatLolClock(camp.firstSpawnSec)} · Respawn{' '}
                      {formatLolClock(camp.respawnSec)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase inline-flex items-center gap-1 shrink-0 ${badgeClass}`}
                  >
                    {(isReady || isSoon) && <Bell className="w-3 h-3" />}
                    <span>
                      {isReady
                        ? 'READY'
                        : isSoon
                        ? 'SOON'
                        : state.status === 'upcoming'
                        ? '1ST SPAWN'
                        : 'RESPAWNING'}
                    </span>
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
                  <span className="text-xs text-[var(--text-soft)]">
                    {isReady
                      ? `Up since ${formatLolClock(state.nextSpawnClockSec)}`
                      : `Up at ${formatLolClock(state.nextSpawnClockSec)}`}
                  </span>
                  <span className="text-lg font-black font-mono text-[var(--accent)] tabular-nums">
                    {isReady ? 'UP' : formatLolClock(state.remainingSec)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => handleClearNow(camp.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--primary)] hover:opacity-90 text-xs font-bold text-white cursor-pointer shrink-0"
                >
                  Cleared Now
                </button>
                <input
                  type="text"
                  value={manualClearInputs[camp.id] ?? ''}
                  onChange={(e) =>
                    setManualClearInputs((p) => ({ ...p, [camp.id]: e.target.value }))
                  }
                  placeholder="MM:SS"
                  aria-label={`${camp.name} cleared timestamp`}
                  className="w-16 px-2 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)] ml-auto"
                />
                <button
                  type="button"
                  onClick={() => handleSetManualClear(camp.id)}
                  className="px-2 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
                >
                  Set
                </button>
                <button
                  type="button"
                  onClick={() => handleResetCamp(camp.id)}
                  className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                  aria-label={`Reset ${camp.name}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* §16 Smite & Jungle Pet Reference Panel */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Smite Damage &amp; Jungle Pet Reference (§16 · Season 16)
          </h3>
          <span className="text-xs font-mono text-[var(--accent)]">
            Smite: 600 → 1,000 → 1,400 True Damage
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {LOL_SMITE_PET_REFERENCE.smiteDamageStages.map((st) => (
            <div
              key={st.stage}
              className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between"
            >
              <span className="text-[var(--text-soft)]">{st.stage}</span>
              <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                {st.damage.toLocaleString()} dmg
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {LOL_SMITE_PET_REFERENCE.pets.map((pet) => (
            <div
              key={pet.name}
              className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]"
            >
              <div className="font-bold text-[var(--text)]">
                {pet.name} ({pet.costGold}g)
              </div>
              <div className="text-[11px] text-[var(--muted)]">{pet.effect}</div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
          <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            {LOL_SMITE_PET_REFERENCE.petEvolutions}{' '}
            {LOL_SMITE_PET_REFERENCE.championDamageNote} Standard Summoner’s Rift only (Season 16, patch 26.1+).
          </span>
        </div>
      </div>
    </div>
  );
}
