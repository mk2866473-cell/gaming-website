/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Play, Pause, RotateCcw, SkipForward, Flame, HeartPulse } from 'lucide-react';

interface RingRoundSpec {
  round: number;
  waitSec: number;
  closeSec: number;
  tickDmgPct: number;
  tickIntervalSec: number;
  dps: number;
  notes: string;
}

const RING_ROUNDS: RingRoundSpec[] = [
  { round: 1, waitSec: 90, closeSec: 200, tickDmgPct: 3, tickIntervalSec: 1.5, dps: 2.0, notes: 'Safe to craft banners or out-heal with Syringes (5s = 10 HP lost / +25 HP gained)' },
  { round: 2, waitSec: 90, closeSec: 180, tickDmgPct: 6, tickIntervalSec: 1.5, dps: 4.0, notes: 'Syringes net +5 HP/cycle; Heat Shield + Medkit easily stabilizes long rotates' },
  { round: 3, waitSec: 75, closeSec: 160, tickDmgPct: 15, tickIntervalSec: 1.5, dps: 10.0, notes: 'Lethal in 10.5s; impossible to stick a raw Medkit (8s) below ~85 HP without Heat Shield' },
  { round: 4, waitSec: 75, closeSec: 120, tickDmgPct: 30, tickIntervalSec: 1.5, dps: 20.0, notes: '4-tick lethal storm (6.0s); stay inside zone before close starts' },
  { round: 5, waitSec: 60, closeSec: 90, tickDmgPct: 30, tickIntervalSec: 1.5, dps: 20.0, notes: 'Crowded endgame circle; 20 DPS forces instant Valk/Wraith/Heat Shield plays' },
  { round: 6, waitSec: 60, closeSec: 60, tickDmgPct: 37.5, tickIntervalSec: 1.5, dps: 25.0, notes: 'Final ring collapses to zero; Heat Shields shatter almost immediately (~2–3s)' },
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export default function ApexRingTimer() {
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [phase, setPhase] = useState<'wait' | 'close'>('wait');
  const [secondsLeft, setSecondsLeft] = useState<number>(RING_ROUNDS[0].waitSec);
  const [running, setRunning] = useState<boolean>(false);

  const currentRound = RING_ROUNDS[roundIdx];

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        // Advance phase automatically
        if (phase === 'wait') {
          setPhase('close');
          return RING_ROUNDS[roundIdx].closeSec;
        }
        if (roundIdx < RING_ROUNDS.length - 1) {
          const nextIdx = roundIdx + 1;
          setRoundIdx(nextIdx);
          setPhase('wait');
          return RING_ROUNDS[nextIdx].waitSec;
        }
        setRunning(false);
        return 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, phase, roundIdx]);

  const selectRoundPhase = (idx: number, nextPhase: 'wait' | 'close') => {
    setRunning(false);
    setRoundIdx(idx);
    setPhase(nextPhase);
    setSecondsLeft(nextPhase === 'wait' ? RING_ROUNDS[idx].waitSec : RING_ROUNDS[idx].closeSec);
  };

  const handleNextStep = () => {
    if (phase === 'wait') {
      selectRoundPhase(roundIdx, 'close');
    } else if (roundIdx < RING_ROUNDS.length - 1) {
      selectRoundPhase(roundIdx + 1, 'wait');
    } else {
      selectRoundPhase(0, 'wait');
    }
  };

  const resetTimer = () => {
    setRunning(false);
    setPhase('wait');
    setSecondsLeft(currentRound.waitSec);
  };

  const matchStats = useMemo(() => {
    const totalMatchDuration = RING_ROUNDS.reduce((sum, r) => sum + r.waitSec + r.closeSec, 0);
    let elapsedBeforeCurrent = 0;
    for (let i = 0; i < roundIdx; i++) {
      elapsedBeforeCurrent += RING_ROUNDS[i].waitSec + RING_ROUNDS[i].closeSec;
    }
    if (phase === 'wait') {
      elapsedBeforeCurrent += currentRound.waitSec - secondsLeft;
    } else {
      elapsedBeforeCurrent += currentRound.waitSec + (currentRound.closeSec - secondsLeft);
    }

    const totalPhaseSec = phase === 'wait' ? currentRound.waitSec : currentRound.closeSec;
    const phasePct = totalPhaseSec > 0 ? ((totalPhaseSec - secondsLeft) / totalPhaseSec) * 100 : 100;
    const ticksToDie = Math.ceil(100 / currentRound.tickDmgPct);
    const secToDie = ticksToDie * currentRound.tickIntervalSec;
    const hpLostDuringSyringe = Math.round(currentRound.dps * 5 * 10) / 10;
    const hpLostDuringMedkit = Math.round(currentRound.dps * 8 * 10) / 10;
    const canRawSyringe = hpLostDuringSyringe < 25;
    const canRawMedkit = hpLostDuringMedkit < 100;

    return {
      totalMatchDuration,
      elapsedBeforeCurrent,
      phasePct,
      secToDie,
      hpLostDuringSyringe,
      hpLostDuringMedkit,
      canRawSyringe,
      canRawMedkit,
    };
  }, [roundIdx, phase, secondsLeft, currentRound]);

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Live Ring Countdown Console */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
              <Clock className="w-4 h-4" /> Round {currentRound.round} · {phase === 'wait' ? 'Pre-Shrink Hold' : 'Ring Closing'}
            </div>
            <div className="mt-1 text-4xl sm:text-5xl font-black font-mono text-white">
              {formatTime(secondsLeft)}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              Match Elapsed: <span className="font-mono text-zinc-200">{formatTime(matchStats.elapsedBeforeCurrent)}</span> / {formatTime(matchStats.totalMatchDuration)}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                running
                  ? 'bg-amber-500/20 border border-amber-400/60 text-amber-200'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start Timer'}
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-zinc-200 hover:border-rose-500 transition"
            >
              <SkipForward className="w-4 h-4 text-rose-400" /> Next Phase
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-zinc-300 hover:border-zinc-500 transition"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>

        {/* Phase Progress */}
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                phase === 'wait' ? 'bg-sky-500' : 'bg-gradient-to-r from-amber-500 to-rose-500'
              }`}
              style={{ width: `${matchStats.phasePct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-zinc-400">
            <span>Wait: {formatTime(currentRound.waitSec)}</span>
            <span>Close: {formatTime(currentRound.closeSec)}</span>
          </div>
        </div>

        {/* Round & Phase Jump Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-800">
          <div className="flex flex-wrap gap-1.5">
            {RING_ROUNDS.map((r, idx) => (
              <button
                key={r.round}
                type="button"
                onClick={() => selectRoundPhase(idx, 'wait')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  idx === roundIdx
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                }`}
              >
                Round {r.round}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => selectRoundPhase(roundIdx, 'wait')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                phase === 'wait'
                  ? 'border-sky-500 bg-sky-500/20 text-sky-200'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-400'
              }`}
            >
              Wait ({formatTime(currentRound.waitSec)})
            </button>
            <button
              type="button"
              onClick={() => selectRoundPhase(roundIdx, 'close')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                phase === 'close'
                  ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-400'
              }`}
            >
              Close ({formatTime(currentRound.closeSec)})
            </button>
          </div>
        </div>
      </div>

      {/* Ring Damage & Heal Survival Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-rose-500/35 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Flame className="w-3.5 h-3.5" /> Ring {currentRound.round} Damage
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {currentRound.dps.toFixed(1)} <span className="text-base font-semibold text-zinc-400">DPS</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {currentRound.tickDmgPct} HP per {currentRound.tickIntervalSec}s tick ({matchStats.secToDie}s from 100 HP)
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <HeartPulse className="w-3.5 h-3.5 text-emerald-400" /> Syringe Check (5.0s)
          </div>
          <div className={`mt-1.5 text-2xl font-extrabold font-mono ${matchStats.canRawSyringe ? 'text-emerald-300' : 'text-rose-400'}`}>
            {matchStats.canRawSyringe ? 'Out-Heals Ring' : 'Too Slow Without Heat Shield'}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            Takes {matchStats.hpLostDuringSyringe} HP dmg during 5.0s cast (+25 HP)
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <HeartPulse className="w-3.5 h-3.5 text-sky-400" /> Medkit Check (8.0s)
          </div>
          <div className={`mt-1.5 text-2xl font-extrabold font-mono ${matchStats.canRawMedkit ? 'text-sky-300' : 'text-rose-400'}`}>
            {matchStats.canRawMedkit ? 'Survivable w/ HP Buffer' : 'Fatal Raw Cast'}
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            Takes {matchStats.hpLostDuringMedkit} HP dmg during 8.0s cast
          </div>
        </div>
      </div>

      {/* Complete Ring Schedule Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
        <div>
          <h2 className="text-base font-bold text-white">All 6 Apex Legends Ring Rounds — Timings &amp; Damage Schedule</h2>
          <p className="text-xs text-zinc-400">Click any round row to jump the countdown helper directly to that round.</p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">Round</th>
                <th className="py-3 px-3 text-right">Wait</th>
                <th className="py-3 px-3 text-right">Close</th>
                <th className="py-3 px-3 text-right">Total</th>
                <th className="py-3 px-3 text-right">Tick (1.5s)</th>
                <th className="py-3 px-3 text-right">Ring DPS</th>
                <th className="py-3 px-3">Tactical Heal Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {RING_ROUNDS.map((r, idx) => (
                <tr
                  key={r.round}
                  onClick={() => selectRoundPhase(idx, 'wait')}
                  className={`cursor-pointer transition ${
                    idx === roundIdx ? 'bg-rose-500/15' : 'hover:bg-zinc-800/40'
                  }`}
                >
                  <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">Round {r.round}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-sky-300">{formatTime(r.waitSec)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-amber-300">{formatTime(r.closeSec)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-zinc-300">{formatTime(r.waitSec + r.closeSec)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-zinc-200">{r.tickDmgPct} HP</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-300">{r.dps.toFixed(1)} DPS</td>
                  <td className="py-2.5 px-3 text-xs text-zinc-400">{r.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
