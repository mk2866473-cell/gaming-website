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
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Undo2,
  Zap,
} from 'lucide-react';
import {
  UltAgentRole,
  UltPointSourceId,
  VALORANT_PATCH_13_11_ULTIMATE_COSTS,
  VALORANT_SPIKE_ROUND_TIMINGS,
  VALORANT_ULT_PATCH_LABEL,
  computeUltTrackerSummary,
  getUltAgentById,
} from '../../data/valorantTimerUltData';
import { useSharedValorantTimer } from '../../hooks/useSharedValorantTimer';

interface UltEventLog {
  id: number;
  roundNumber: number;
  half: 1 | 2;
  label: string;
  delta: number;
  pointsAfter: number;
}

const ROLE_FILTERS: ('All' | UltAgentRole)[] = [
  'All',
  'Duelist',
  'Initiator',
  'Controller',
  'Sentinel',
];

export default function ValorantUltimatePointTracker() {
  // Companion live round/spike timer using the exact same shared timer engine
  const [clockMode, setClockMode] = useState<'round' | 'spike'>('round');
  const roundClock = useSharedValorantTimer(
    VALORANT_SPIKE_ROUND_TIMINGS.roundTimerSeconds * 1000
  );

  // Agent & tracker state
  const [roleFilter, setRoleFilter] = useState<'All' | UltAgentRole>('All');
  const [agentId, setAgentId] = useState<string>('killjoy');
  const [pointsEarned, setPointsEarned] = useState<number>(4);
  const [avgPointsPerRoundInput, setAvgPointsPerRoundInput] = useState<string>('2.0');
  const [roundNumber, setRoundNumber] = useState<number>(2);
  const [half, setHalf] = useState<1 | 2>(1);
  const [eventLog, setEventLog] = useState<UltEventLog[]>([
    { id: 1, roundNumber: 1, half: 1, label: 'Kill', delta: 1, pointsAfter: 1 },
    { id: 2, roundNumber: 1, half: 1, label: 'Kill', delta: 1, pointsAfter: 2 },
    { id: 3, roundNumber: 1, half: 1, label: 'Death', delta: 1, pointsAfter: 3 },
    { id: 4, roundNumber: 2, half: 1, label: 'Ult Orb', delta: 1, pointsAfter: 4 },
  ]);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  const selectedAgent = useMemo(() => getUltAgentById(agentId), [agentId]);

  const filteredAgents = useMemo(() => {
    if (roleFilter === 'All') return VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents;
    return VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents.filter(
      (a) => a.role === roleFilter
    );
  }, [roleFilter]);

  const parsedAvgPts = useMemo(() => {
    const val = parseFloat(avgPointsPerRoundInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(10, val);
  }, [avgPointsPerRoundInput]);

  const summary = useMemo(
    () => computeUltTrackerSummary(selectedAgent, pointsEarned, parsedAvgPts),
    [selectedAgent, pointsEarned, parsedAvgPts]
  );

  const handleSelectAgent = (nextId: string) => {
    const nextAgent = getUltAgentById(nextId);
    setAgentId(nextId);
    setPointsEarned((prev) => Math.min(nextAgent.ultCost, prev));
  };

  const handleLogPointSource = (sourceId: UltPointSourceId) => {
    const source = VALORANT_PATCH_13_11_ULTIMATE_COSTS.pointSources.find(
      (s) => s.id === sourceId
    );
    if (!source) return;
    setPointsEarned((prev) => {
      const next = Math.min(selectedAgent.ultCost, prev + source.points);
      setEventLog((logPrev) => [
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          roundNumber,
          half,
          label: source.label,
          delta: next - prev,
          pointsAfter: next,
        },
        ...logPrev.slice(0, 24),
      ]);
      return next;
    });
  };

  const handleAdjustManual = (delta: number) => {
    setPointsEarned((prev) => {
      const next = Math.max(0, Math.min(selectedAgent.ultCost, prev + delta));
      return next;
    });
  };

  const handleUndoLast = () => {
    setEventLog((prevLog) => {
      if (prevLog.length === 0) return prevLog;
      const [latest, ...rest] = prevLog;
      if (latest.delta > 0) {
        setPointsEarned((prevPts) => Math.max(0, prevPts - latest.delta));
      }
      return rest;
    });
  };

  const handleNewRound = () => {
    setRoundNumber((r) => r + 1);
    roundClock.reset(
      (clockMode === 'round'
        ? VALORANT_SPIKE_ROUND_TIMINGS.roundTimerSeconds
        : VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds) * 1000
    );
  };

  const handleNewHalf = () => {
    // Points explicitly carry across halves until spent
    setHalf((h) => (h === 1 ? 2 : 1));
    setRoundNumber((r) => (r < 13 ? 13 : r + 1));
    setEventLog((prev) => [
      {
        id: Date.now(),
        roundNumber: roundNumber < 13 ? 13 : roundNumber + 1,
        half: half === 1 ? 2 : 1,
        label: 'New Half (Ult points kept)',
        delta: 0,
        pointsAfter: summary.pointsEarned,
      },
      ...prev.slice(0, 24),
    ]);
    roundClock.reset(
      (clockMode === 'round'
        ? VALORANT_SPIKE_ROUND_TIMINGS.roundTimerSeconds
        : VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds) * 1000
    );
  };

  const handleUltUsed = () => {
    setPointsEarned(0);
    setEventLog((prev) => [
      {
        id: Date.now(),
        roundNumber,
        half,
        label: `Ult Used (${selectedAgent.ultimateName}) — Reset to 0`,
        delta: -summary.pointsEarned,
        pointsAfter: 0,
      },
      ...prev.slice(0, 24),
    ]);
  };

  const loadKilljoyCheck = () => {
    setRoleFilter('All');
    setAgentId('killjoy');
    setPointsEarned(4);
    setAvgPointsPerRoundInput('2.0');
    setRoundNumber(2);
    setHalf(1);
    setEventLog([
      { id: 101, roundNumber: 1, half: 1, label: 'Kill', delta: 1, pointsAfter: 1 },
      { id: 102, roundNumber: 1, half: 1, label: 'Kill', delta: 1, pointsAfter: 2 },
      { id: 103, roundNumber: 1, half: 1, label: 'Death', delta: 1, pointsAfter: 3 },
      { id: 104, roundNumber: 2, half: 1, label: 'Ult Orb', delta: 1, pointsAfter: 4 },
    ]);
  };

  const loadSageCheck = () => {
    setRoleFilter('All');
    setAgentId('sage');
    setPointsEarned(6);
    setAvgPointsPerRoundInput('2.0');
    setRoundNumber(5);
    setHalf(1);
    setEventLog([
      { id: 201, roundNumber: 5, half: 1, label: 'Loaded 6 banked pts (tap Death +1 → 7/7 Ready)', delta: 0, pointsAfter: 6 },
    ]);
  };

  const handleSwitchClockMode = (nextMode: 'round' | 'spike') => {
    setClockMode(nextMode);
    const sec =
      nextMode === 'round'
        ? VALORANT_SPIKE_ROUND_TIMINGS.roundTimerSeconds
        : VALORANT_SPIKE_ROUND_TIMINGS.detonationSeconds;
    roundClock.reset(sec * 1000);
  };

  const handleCopySummary = async () => {
    const lines = [
      `${selectedAgent.name} — ${selectedAgent.ultimateName} (${selectedAgent.ultCost} pts, ${VALORANT_ULT_PATCH_LABEL})`,
      `Points: ${summary.pointsEarned} / ${selectedAgent.ultCost} (${summary.isReady ? 'ULT READY' : `${summary.pointsRemaining} remaining`})`,
      `Projection @ ${parsedAvgPts.toFixed(1)} pts/round: ${
        summary.estimatedRoundsToUlt === null
          ? 'Enter avg > 0'
          : summary.estimatedRoundsToUlt === 0
            ? '0 rounds (Ready)'
            : `${summary.estimatedRoundsToUlt} more round${summary.estimatedRoundsToUlt === 1 ? '' : 's'}`
      }`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const tier7 = useMemo(
    () => VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents.filter((a) => a.ultCost === 7),
    []
  );
  const tier8 = useMemo(
    () => VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents.filter((a) => a.ultCost === 8),
    []
  );
  const tier9 = useMemo(
    () => VALORANT_PATCH_13_11_ULTIMATE_COSTS.agents.filter((a) => a.ultCost === 9),
    []
  );

  return (
    <div className="space-y-6">
      {/* Agent Picker & Companion Shared Round Timer */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Ultimate Point Tracker ({VALORANT_ULT_PATCH_LABEL} · 30 Agents)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Half {half} · Round {roundNumber} · Points carry across rounds &amp; halves until Ult Used
            </p>
          </div>

          {/* Companion Shared Timer Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2">
            <Clock className="w-4 h-4 text-violet-400 shrink-0" />
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={() => handleSwitchClockMode('round')}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  clockMode === 'round'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                100s Round
              </button>
              <button
                type="button"
                onClick={() => handleSwitchClockMode('spike')}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  clockMode === 'spike'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                45s Spike
              </button>
            </div>
            <span className="font-mono tabular-nums text-sm font-bold text-white min-w-[54px]">
              {roundClock.remainingSeconds.toFixed(1)}s
            </span>
            <button
              type="button"
              onClick={roundClock.status === 'running' ? roundClock.pause : roundClock.start}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              aria-label={roundClock.status === 'running' ? 'Pause clock' : 'Start clock'}
            >
              {roundClock.status === 'running' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => roundClock.reset()}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              aria-label="Reset clock"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Role Tabs & Agent Dropdown + Worked Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5 space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              Filter by Role &amp; Pick Agent
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_FILTERS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    roleFilter === r
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <select
              value={agentId}
              onChange={(e) => handleSelectAgent(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {filteredAgents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.role}) — {a.ultCost} pts · {a.ultimateName}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <label
              htmlFor="ult-avg-pts-input"
              className="block text-xs font-medium text-slate-300"
            >
              Your Avg Points / Round
            </label>
            <input
              id="ult-avg-pts-input"
              type="number"
              min={0}
              max={10}
              step={0.5}
              value={avgPointsPerRoundInput}
              onChange={(e) => setAvgPointsPerRoundInput(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="lg:col-span-4 space-y-2">
            <span className="block text-xs font-medium text-slate-300">
              Quick Scenarios
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadKilljoyCheck}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
              >
                Killjoy 4/9 (2 pts/rd)
              </button>
              <button
                type="button"
                onClick={loadSageCheck}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
              >
                Sage 6/7 Banked
              </button>
            </div>
          </div>
        </div>

        {/* Big Point Counter + Progress Pips */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div
            className={`lg:col-span-5 rounded-xl border p-5 flex flex-col justify-between ${
              summary.isReady
                ? 'bg-emerald-950/35 border-emerald-500/50'
                : 'bg-slate-950/90 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {selectedAgent.name} · {selectedAgent.ultimateName}
              </span>
              <span
                className={`font-semibold ${
                  summary.isReady ? 'text-emerald-400' : 'text-violet-300'
                }`}
              >
                {summary.isReady ? 'Ultimate Ready' : `${summary.pointsRemaining} Remaining`}
              </span>
            </div>

            <div className="my-4 flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-6xl font-bold font-mono tabular-nums ${
                    summary.isReady ? 'text-emerald-400' : 'text-white'
                  }`}
                >
                  {summary.pointsEarned}
                </span>
                <span className="text-2xl font-mono tabular-nums text-slate-500">
                  / {selectedAgent.ultCost}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAdjustManual(-1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
                  aria-label="Decrease points by 1"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustManual(1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
                  aria-label="Increase points by 1"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Segmented Ultimate Pips */}
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${selectedAgent.ultCost}, minmax(0, 1fr))` }}>
              {Array.from({ length: selectedAgent.ultCost }).map((_, idx) => {
                const filled = idx < summary.pointsEarned;
                return (
                  <div
                    key={idx}
                    className={`h-3 rounded transition-colors ${
                      filled
                        ? summary.isReady
                          ? 'bg-emerald-400'
                          : 'bg-violet-500'
                        : 'bg-slate-800'
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {selectedAgent.patchNote
                  ? `${VALORANT_ULT_PATCH_LABEL}: ${selectedAgent.patchNote}`
                  : `${VALORANT_ULT_PATCH_LABEL} cost: ${selectedAgent.ultCost} points`}
              </span>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSummary ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Tap-to-Log Point Sources (+1 Each) & Match Actions */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {VALORANT_PATCH_13_11_ULTIMATE_COSTS.pointSources.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => handleLogPointSource(src.id)}
                  className="text-left rounded-xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-violet-500/60 p-3.5 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white group-hover:text-violet-300">
                      {src.label}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-emerald-400">
                      +1 pt
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    {src.note}
                  </p>
                </button>
              ))}
            </div>

            {/* Projection + Match Flow Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 flex flex-col justify-between">
                <span className="text-xs text-slate-400">
                  Rounds to {selectedAgent.ultimateName} (@ {parsedAvgPts.toFixed(1)} pts/rd)
                </span>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-white">
                  {summary.isReady
                    ? '0 rounds (Ready)'
                    : summary.estimatedRoundsToUlt === null
                      ? 'Enter avg > 0'
                      : `${summary.estimatedRoundsToUlt} more round${summary.estimatedRoundsToUlt === 1 ? '' : 's'}`}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
                  ceil({summary.pointsRemaining} remaining ÷ {parsedAvgPts.toFixed(1)})
                </span>
              </div>

              <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 flex flex-col justify-between gap-2.5">
                <span className="text-xs text-slate-400">Match Flow &amp; Carryover</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleNewRound}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    New Round
                  </button>
                  <button
                    type="button"
                    onClick={handleNewHalf}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    New Half (Keep Pts)
                  </button>
                  <button
                    type="button"
                    onClick={handleUltUsed}
                    className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      Ult Used (Reset 0)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleUndoLast}
                    disabled={eventLog.length === 0}
                    className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs text-slate-300 cursor-pointer"
                    title="Undo last logged event"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Point History & Orb Note */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Event Log</h3>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {eventLog.length} events
            </span>
          </div>

          {eventLog.length === 0 ? (
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-xs text-slate-400">
              No events logged yet. Tap any +1 point button above to begin tracking.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {eventLog.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 text-xs"
                >
                  <span className="text-slate-200">
                    <span className="font-mono tabular-nums text-slate-400 mr-2">
                      H{item.half} R{item.roundNumber}
                    </span>
                    {item.label}
                  </span>
                  <span className="font-mono tabular-nums text-slate-300 shrink-0">
                    {item.delta > 0 ? `+${item.delta}` : item.delta === 0 ? 'Keep' : item.delta} →{' '}
                    <strong className="text-white">{item.pointsAfter}</strong>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* §10 Full Reference Table (patch 13.11) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-violet-400" />
              §10 Ultimate Point Costs ({VALORANT_ULT_PATCH_LABEL})
            </h3>
            <span className="text-xs text-slate-400">30 Agents · 7 / 8 / 9 Point Tiers</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-emerald-400">7 Points ({tier7.length} Agents)</span>
                <span className="text-slate-400">Includes Sage 8→7, Reyna 6→7 (12.02), Phoenix 6→7 (13.02)</span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                {tier7.map((a) => a.name).join(', ')}
              </p>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-violet-300">8 Points ({tier8.length} Agents)</span>
                <span className="text-slate-400">Standard Tier</span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                {tier8.map((a) => a.name).join(', ')}
              </p>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-amber-300">9 Points ({tier9.length} Agents)</span>
                <span className="text-slate-400">Highest Cost Tier</span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                {tier9.map((a) => a.name).join(', ')}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/60 border border-slate-800 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
            <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <span>{VALORANT_PATCH_13_11_ULTIMATE_COSTS.orbNote}</span>{' '}
              <span className="text-slate-400">
                Special rule (patch 13.09): killing a Clove who activated Not Dead Yet awards +1 ultimate point.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet disclaimer on Sage 7 pts */}
      <div className="rounded-xl bg-slate-900/50 border border-slate-800/80 px-4 py-3 flex items-center gap-2.5 text-xs text-slate-400">
        <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0" />
        <span>
          Updated to {VALORANT_ULT_PATCH_LABEL}: Sage&apos;s Resurrection is 7 points (not 8), Phoenix &amp; Reyna are 7 points, and points persist across rounds and halves until spent.
        </span>
      </div>
    </div>
  );
}
