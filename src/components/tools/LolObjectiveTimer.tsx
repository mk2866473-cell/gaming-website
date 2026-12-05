/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  LOL_OBJECTIVES,
  LOL_TIMER_SEASON_LABEL,
  LolObjectiveId,
  evaluateObjectiveStatus,
  formatLolClock,
  parseLolClockInput,
} from '../../data/lolTimerData';
import { useLolGameClock } from '../../utils/useLolGameClock';

type KillClockMap = Record<LolObjectiveId, number | null>;
type ManualKillInputMap = Record<LolObjectiveId, string>;

const INITIAL_KILLS: KillClockMap = {
  'elemental-drake': null,
  'elder-dragon': null,
  voidgrubs: null,
  'rift-herald': null,
  'baron-nashor': null,
};

const INITIAL_MANUAL_INPUTS: ManualKillInputMap = {
  'elemental-drake': '',
  'elder-dragon': '',
  voidgrubs: '',
  'rift-herald': '',
  'baron-nashor': '',
};

export default function LolObjectiveTimer() {
  const clock = useLolGameClock(0);
  const [killClocks, setKillClocks] = useState<KillClockMap>(INITIAL_KILLS);
  const [manualInputs, setManualInputs] = useState<ManualKillInputMap>(INITIAL_MANUAL_INPUTS);
  const [blueDrakes, setBlueDrakes] = useState<number>(0);
  const [redDrakes, setRedDrakes] = useState<number>(0);
  const [fourthDrakeKillClockSec, setFourthDrakeKillClockSec] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const soulAchieved = blueDrakes >= 4 || redDrakes >= 4;
  const soulTeam = blueDrakes >= 4 ? 'Blue Team' : redDrakes >= 4 ? 'Red Team' : null;

  const evaluatedObjectives = useMemo(
    () =>
      LOL_OBJECTIVES.map((def) => ({
        def,
        evalResult: evaluateObjectiveStatus(def, clock.gameClockSec, {
          killClockSec: killClocks[def.id],
          soulAchieved,
          fourthDrakeKillClockSec,
        }),
      })),
    [clock.gameClockSec, killClocks, soulAchieved, fourthDrakeKillClockSec]
  );

  const handleMarkKilledNow = (id: LolObjectiveId, team?: 'blue' | 'red') => {
    const nowSec = clock.gameClockSec;
    if (id === 'elemental-drake') {
      const nextBlue = team === 'blue' ? Math.min(4, blueDrakes + 1) : blueDrakes;
      const nextRed = team === 'red' ? Math.min(4, redDrakes + 1) : redDrakes;
      setBlueDrakes(nextBlue);
      setRedDrakes(nextRed);
      setKillClocks((prev) => ({ ...prev, 'elemental-drake': nowSec }));
      setManualInputs((prev) => ({ ...prev, 'elemental-drake': formatLolClock(nowSec) }));
      if ((nextBlue === 4 || nextRed === 4) && fourthDrakeKillClockSec === null) {
        setFourthDrakeKillClockSec(nowSec);
      }
      return;
    }

    setKillClocks((prev) => ({ ...prev, [id]: nowSec }));
    setManualInputs((prev) => ({ ...prev, [id]: formatLolClock(nowSec) }));
  };

  const handleApplyManualKill = (id: LolObjectiveId) => {
    const parsed = parseLolClockInput(manualInputs[id]);
    if (parsed === null) return;
    setKillClocks((prev) => ({ ...prev, [id]: parsed }));
    setManualInputs((prev) => ({ ...prev, [id]: formatLolClock(parsed) }));
    if (id === 'elder-dragon' && !soulAchieved) {
      setBlueDrakes(4);
      setFourthDrakeKillClockSec(parsed);
    }
  };

  const handleResetCard = (id: LolObjectiveId) => {
    setKillClocks((prev) => ({ ...prev, [id]: null }));
    setManualInputs((prev) => ({ ...prev, [id]: '' }));
    if (id === 'elemental-drake') {
      setBlueDrakes(0);
      setRedDrakes(0);
      setFourthDrakeKillClockSec(null);
    }
    if (id === 'elder-dragon') {
      setFourthDrakeKillClockSec(null);
    }
  };

  const handleResetAll = () => {
    clock.resetClock(0);
    setKillClocks(INITIAL_KILLS);
    setManualInputs(INITIAL_MANUAL_INPUTS);
    setBlueDrakes(0);
    setRedDrakes(0);
    setFourthDrakeKillClockSec(null);
  };

  const loadWorkedPreset = (
    preset: 'drake_730' | 'elder_2210' | 'baron_2600' | 'despawn_1450'
  ) => {
    handleResetAll();
    if (preset === 'drake_730') {
      clock.jumpToSeconds(450); // 7:30
      setBlueDrakes(1);
      setKillClocks((p) => ({ ...p, 'elemental-drake': 450 }));
      setManualInputs((p) => ({ ...p, 'elemental-drake': '7:30' }));
    } else if (preset === 'elder_2210') {
      clock.jumpToSeconds(1330); // 22:10
      setBlueDrakes(4);
      setFourthDrakeKillClockSec(1330);
      setKillClocks((p) => ({ ...p, 'elemental-drake': 1330 }));
      setManualInputs((p) => ({
        ...p,
        'elemental-drake': '22:10',
        'elder-dragon': '22:10',
      }));
    } else if (preset === 'baron_2600') {
      clock.jumpToSeconds(1560); // 26:00
      setKillClocks((p) => ({ ...p, 'baron-nashor': 1560 }));
      setManualInputs((p) => ({ ...p, 'baron-nashor': '26:00' }));
    } else {
      clock.jumpToSeconds(890); // 14:50
    }
  };

  const handleCopyTimers = async () => {
    const lines = [
      `LoL Objective Timers (${LOL_TIMER_SEASON_LABEL}) — Clock ${formatLolClock(clock.gameClockSec)}`,
      ...evaluatedObjectives.map((item) => `${item.def.name}: ${item.evalResult.statusLabel}`),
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
            <Clock className="w-4 h-4 shrink-0" />
            <span>{LOL_TIMER_SEASON_LABEL}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Objective Respawn Timer
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyTimers}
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
            <span>Reset Match</span>
          </button>
        </div>
      </div>

      {/* Shared Live Match Clock & Drake Tracker */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40">
              <div className="text-[11px] text-[var(--primary-light)] font-semibold">
                Match Game Clock
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
                {formatLolClock(clock.gameClockSec)}
              </div>
            </div>

            <div className="flex items-center gap-2">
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
                  aria-label="Set match game clock"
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
          </div>

          {/* Dragon Soul Tracker */}
          <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Drakes (Soul @ 4):
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-sky-400">Blue {blueDrakes}/4</span>
              <button
                type="button"
                onClick={() => setBlueDrakes((v) => Math.max(0, v - 1))}
                className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-xs cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(4, blueDrakes + 1);
                  setBlueDrakes(next);
                  if (next === 4 && fourthDrakeKillClockSec === null) {
                    setFourthDrakeKillClockSec(clock.gameClockSec);
                  }
                }}
                className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-xs cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-rose-400">Red {redDrakes}/4</span>
              <button
                type="button"
                onClick={() => setRedDrakes((v) => Math.max(0, v - 1))}
                className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-xs cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(4, redDrakes + 1);
                  setRedDrakes(next);
                  if (next === 4 && fourthDrakeKillClockSec === null) {
                    setFourthDrakeKillClockSec(clock.gameClockSec);
                  }
                }}
                className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-xs cursor-pointer"
              >
                +
              </button>
            </div>
            {soulAchieved && (
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-bold text-emerald-300">
                {soulTeam} Soul → Elder Unlocked
              </span>
            )}
          </div>
        </div>

        {/* Worked Check Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">§6 Worked Scenarios:</span>
          <button
            type="button"
            onClick={() => loadWorkedPreset('drake_730')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Drake @ 7:30 → 12:30
          </button>
          <button
            type="button"
            onClick={() => loadWorkedPreset('elder_2210')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            4th Drake @ 22:10 → Elder 28:10
          </button>
          <button
            type="button"
            onClick={() => loadWorkedPreset('baron_2600')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Baron @ 26:00 → 32:00
          </button>
          <button
            type="button"
            onClick={() => loadWorkedPreset('despawn_1450')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Clock @ 14:50 (Grubs Despawned)
          </button>
        </div>
      </div>

      {/* Objective Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {evaluatedObjectives.map(({ def, evalResult }) => {
          const badgeColor =
            evalResult.status === 'alive'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : evalResult.status === 'respawning'
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : evalResult.status === 'upcoming'
              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
              : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)]';

          return (
            <div
              key={def.id}
              className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text)]">{def.name}</h3>
                    <div className="text-[11px] text-[var(--muted)]">{def.spawnRuleText}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-bold uppercase shrink-0 ${badgeColor}`}
                  >
                    {evalResult.status}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-between gap-2">
                  <div className="text-xs font-medium text-[var(--text-soft)]">
                    {evalResult.statusLabel}
                  </div>
                  {evalResult.remainingSec !== null && evalResult.remainingSec > 0 && (
                    <div className="text-xl font-black font-mono text-[var(--accent)] tabular-nums shrink-0">
                      {formatLolClock(evalResult.remainingSec)}
                    </div>
                  )}
                </div>

                <div className="text-xs text-[var(--text-soft)]">
                  <strong className="text-[var(--text)]">§6 Reward:</strong> {def.rewardText}
                  {def.buffDurationSec ? ` · Buff: ${def.buffDurationSec}s` : ''}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                <div className="flex flex-wrap items-center gap-2">
                  {def.id === 'elemental-drake' ? (
                    <>
                      <button
                        type="button"
                        disabled={soulAchieved}
                        onClick={() => handleMarkKilledNow('elemental-drake', 'blue')}
                        className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-xs font-bold text-sky-300 cursor-pointer disabled:opacity-40"
                      >
                        Killed Now (Blue)
                      </button>
                      <button
                        type="button"
                        disabled={soulAchieved}
                        onClick={() => handleMarkKilledNow('elemental-drake', 'red')}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-xs font-bold text-rose-300 cursor-pointer disabled:opacity-40"
                      >
                        Killed Now (Red)
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        (def.id === 'voidgrubs' || def.id === 'rift-herald') &&
                        evalResult.status === 'despawned'
                      }
                      onClick={() => handleMarkKilledNow(def.id)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--primary)] hover:opacity-90 text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                    >
                      {def.respawnSec === null ? 'Cleared Now' : 'Killed Now'}
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    <input
                      type="text"
                      value={manualInputs[def.id]}
                      onChange={(e) =>
                        setManualInputs((p) => ({ ...p, [def.id]: e.target.value }))
                      }
                      placeholder="Kill MM:SS"
                      aria-label={`${def.name} kill timestamp`}
                      className="w-24 px-2 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyManualKill(def.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] cursor-pointer"
                    >
                      Set
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResetCard(def.id)}
                      className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                      aria-label={`Reset ${def.name}`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Season 16 Notice */}
      <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Season 16 Standard Summoner’s Rift Notice</span>
          </div>
          <p className="text-[var(--muted)]">
            All timings reflect Season 16 (Patch 26.1–26.23) for Standard Summoner’s Rift only (including Baron at 20:00). Swiftplay timings differ and are intentionally excluded from these timers.
          </p>
        </div>
      </div>
    </div>
  );
}
