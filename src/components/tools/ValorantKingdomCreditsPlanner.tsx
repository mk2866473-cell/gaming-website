/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Info,
  RotateCcw,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  KcMatchMode,
  KcTargetPreset,
  VALORANT_KC_CONSTANTS,
  VALORANT_KC_MATCH_MODES,
  calculateKingdomCreditsPlan,
} from '../../data/valorantKcDamageData';

interface KcPreset {
  id: string;
  label: string;
  balance: number;
  targetPreset: KcTargetPreset;
  customTarget: number;
  checkpoints: number;
  matchesPerDay: number;
  mode: KcMatchMode;
  roundsPlayed: number;
  roundsWon: number;
}

const KC_PRESETS: KcPreset[] = [
  {
    id: 'agent-800-day',
    label: 'Agent 8,000 KC (600 + 2×100 KC = 800/day → 10d)',
    balance: 0,
    targetPreset: 'agent',
    customTarget: 8000,
    checkpoints: 4,
    matchesPerDay: 2,
    mode: 'round_based',
    roundsPlayed: 24,
    roundsWon: 13,
  },
  {
    id: 'checkpoints-only',
    label: 'Checkpoints Only 600/day (0 → 8,000 = 14d)',
    balance: 0,
    targetPreset: 'agent',
    customTarget: 8000,
    checkpoints: 4,
    matchesPerDay: 0,
    mode: 'round_based',
    roundsPlayed: 24,
    roundsWon: 13,
  },
  {
    id: 'cap-warning-9600',
    label: '9,600 KC + 800/day (Day-1 Cap Warning)',
    balance: 9600,
    targetPreset: 'agent',
    customTarget: 8000,
    checkpoints: 4,
    matchesPerDay: 2,
    mode: 'round_based',
    roundsPlayed: 24,
    roundsWon: 13,
  },
  {
    id: 'gear-tier-5',
    label: 'Agent Gear Tier 5 (2,000 KC)',
    balance: 0,
    targetPreset: 'gear_tier_5',
    customTarget: 2000,
    checkpoints: 4,
    matchesPerDay: 1,
    mode: 'spike_rush',
    roundsPlayed: 10,
    roundsWon: 5,
  },
];

export default function ValorantKingdomCreditsPlanner() {
  const [balanceInput, setBalanceInput] = useState<string>('0');
  const [targetPreset, setTargetPreset] = useState<KcTargetPreset>('agent');
  const [customTargetInput, setCustomTargetInput] = useState<string>('8000');
  const [checkpointsInput, setCheckpointsInput] = useState<string>('4');
  const [matchesPerDayInput, setMatchesPerDayInput] = useState<string>('2');
  const [matchMode, setMatchMode] = useState<KcMatchMode>('round_based');
  const [roundsPlayedInput, setRoundsPlayedInput] = useState<string>('24');
  const [roundsWonInput, setRoundsWonInput] = useState<string>('13');
  const [copied, setCopied] = useState<boolean>(false);

  const plan = useMemo(
    () =>
      calculateKingdomCreditsPlan({
        currentKcBalance: parseInt(balanceInput, 10) || 0,
        targetPreset,
        customTargetKc: parseInt(customTargetInput, 10) || 1,
        dailyCheckpoints: parseInt(checkpointsInput, 10) || 0,
        matchesPerDay: parseFloat(matchesPerDayInput) || 0,
        matchMode,
        roundsPlayedPerMatch: parseInt(roundsPlayedInput, 10) || 0,
        roundsWonPerMatch: parseInt(roundsWonInput, 10) || 0,
      }),
    [
      balanceInput,
      targetPreset,
      customTargetInput,
      checkpointsInput,
      matchesPerDayInput,
      matchMode,
      roundsPlayedInput,
      roundsWonInput,
    ]
  );

  const applyPreset = (p: KcPreset) => {
    setBalanceInput(String(p.balance));
    setTargetPreset(p.targetPreset);
    setCustomTargetInput(String(p.customTarget));
    setCheckpointsInput(String(p.checkpoints));
    setMatchesPerDayInput(String(p.matchesPerDay));
    setMatchMode(p.mode);
    setRoundsPlayedInput(String(p.roundsPlayed));
    setRoundsWonInput(String(p.roundsWon));
  };

  const handleReset = () => applyPreset(KC_PRESETS[0]);

  const handleCopy = async () => {
    const lines = [
      `Valorant Kingdom Credits Plan: ${plan.currentKcBalance.toLocaleString()} → ${plan.targetKc.toLocaleString()} KC`,
      `Daily KC: ${plan.dailyKcTotal.toLocaleString()} KC/day (${plan.checkpointDailyKc} checkpoints + ${Math.round(plan.matchDailyKc)} matches)`,
      `Days Needed: ${plan.daysNeeded === null ? 'N/A' : `${plan.daysNeeded} days`}`,
      plan.hitsCapBeforeOrAtTarget
        ? `10,000 KC Cap Warning: Hits cap on Day ${plan.dayHittingCap} (${plan.wastedKcAtTargetOrDay1.toLocaleString()} KC overflow wasted)`
        : `Projected Balance: ${plan.projectedBalanceAtTargetDay.toLocaleString()} / 10,000 KC cap`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const selectedModeMeta =
    VALORANT_KC_MATCH_MODES.find((m) => m.id === matchMode) ?? VALORANT_KC_MATCH_MODES[0];

  return (
    <div className="space-y-6">
      {/* Main Planner Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Kingdom Credits (KC) &amp; Agent Unlock Planner (§13)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              10,000 KC cap · 4 daily checkpoints × 150 KC (600 KC/day max) · Agent unlock 8,000 KC · Gear Tier 5 2,000 KC
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start lg:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-2">
          {KC_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Cap Warning Banner */}
        {plan.hitsCapBeforeOrAtTarget && (
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/50 p-4 flex items-start gap-3 text-xs text-amber-200">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-amber-300">
                10,000 Kingdom Credits Cap Warning (Hits Cap on Day {plan.dayHittingCap})
              </div>
              <p className="mt-0.5 leading-relaxed">
                At {plan.currentKcBalance.toLocaleString()} KC + {Math.round(plan.dailyKcTotal).toLocaleString()} KC/day, KC stops accumulating at the 10,000 cap—wasting{' '}
                <strong className="font-mono tabular-nums">
                  {Math.round(plan.wastedKcAtTargetOrDay1).toLocaleString()} KC
                </strong>{' '}
                unless you spend KC on an Agent (8,000 KC) or Agent Gear Tier 5 (2,000 KC) beforehand.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Inputs Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Current KC Balance (0–10,000)
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  step={50}
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Daily Checkpoints Completed / Day (0–4)
                </label>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2, 3, 4].map((cp) => (
                    <button
                      key={cp}
                      type="button"
                      onClick={() => setCheckpointsInput(String(cp))}
                      className={`flex-1 py-2.5 rounded-xl border text-xs font-mono tabular-nums font-semibold cursor-pointer transition-colors ${
                        parseInt(checkpointsInput, 10) === cp
                          ? 'bg-violet-600 border-violet-500 text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {cp} ({cp * 150})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Target Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Target Goal
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetPreset('agent')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    targetPreset === 'agent'
                      ? 'bg-violet-600/20 border-violet-500 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">One Agent</div>
                  <div className="text-sm font-bold font-mono tabular-nums mt-0.5">8,000 KC</div>
                </button>

                <button
                  type="button"
                  onClick={() => setTargetPreset('gear_tier_5')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    targetPreset === 'gear_tier_5'
                      ? 'bg-violet-600/20 border-violet-500 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">Agent Gear Tier 5</div>
                  <div className="text-sm font-bold font-mono tabular-nums mt-0.5">2,000 KC</div>
                </button>

                <button
                  type="button"
                  onClick={() => setTargetPreset('custom')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    targetPreset === 'custom'
                      ? 'bg-violet-600/20 border-violet-500 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">Custom Amount</div>
                  <div className="text-xs text-slate-400 mt-0.5">1–10,000 KC</div>
                </button>
              </div>

              {targetPreset === 'custom' && (
                <div className="pt-1">
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={customTargetInput}
                    onChange={(e) => setCustomTargetInput(e.target.value)}
                    className="w-full sm:w-56 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm font-mono tabular-nums text-white"
                    placeholder="Custom KC target"
                  />
                </div>
              )}
            </div>

            {/* Match Mode & Average Scoreline */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Primary Match Mode
                  </label>
                  <select
                    value={matchMode}
                    onChange={(e) => setMatchMode(e.target.value as KcMatchMode)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                  >
                    {VALORANT_KC_MATCH_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Matches / Day
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    step={0.5}
                    value={matchesPerDayInput}
                    onChange={(e) => setMatchesPerDayInput(e.target.value)}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              {matchMode === 'round_based' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Avg Rounds Played / Match (2 KC each)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={roundsPlayedInput}
                      onChange={(e) => setRoundsPlayedInput(e.target.value)}
                      className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Avg Rounds Won / Match (4 KC each)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      value={roundsWonInput}
                      onChange={(e) => setRoundsWonInput(e.target.value)}
                      className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono tabular-nums text-white"
                    />
                  </div>
                </div>
              )}

              <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1">
                <span>{selectedModeMeta.kcNote}</span>
                <span className="font-mono tabular-nums text-violet-300">
                  {plan.kcPerMatch} KC / match · {selectedModeMeta.checkpointProgressNote}
                </span>
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-5 rounded-xl bg-slate-950/90 border border-slate-800 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Target: {plan.targetKc.toLocaleString()} KC
                </span>
                <span
                  className={`font-semibold ${
                    plan.kcRemaining === 0 ? 'text-emerald-400' : 'text-violet-300'
                  }`}
                >
                  {plan.kcRemaining === 0
                    ? 'Target Covered Now'
                    : `${plan.kcRemaining.toLocaleString()} KC Left`}
                </span>
              </div>

              <div>
                <div className="text-4xl font-bold font-mono tabular-nums text-white">
                  {plan.daysNeeded === null ? '∞' : `${plan.daysNeeded}`}{' '}
                  <span className="text-base font-normal text-slate-400">
                    {plan.daysNeeded === 1 ? 'day needed' : 'days needed'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
                  {plan.kcRemaining === 0
                    ? `Balance ${plan.currentKcBalance.toLocaleString()} ≥ ${plan.targetKc.toLocaleString()} KC`
                    : `ceil(${plan.kcRemaining.toLocaleString()} ÷ ${Math.round(plan.dailyKcTotal).toLocaleString()} KC/day)`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-slate-400 block">Daily KC Income</span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {Math.round(plan.dailyKcTotal).toLocaleString()}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {plan.checkpointDailyKc} checkpoints + {Math.round(plan.matchDailyKc)} matches
                  </span>
                </div>

                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-slate-400 block">Checkpoint Steps / Day</span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {plan.dailyStepsEarned} / 16
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {Math.min(4, Math.floor(plan.dailyStepsEarned / 4))} checkpoints cleared via play
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">KC never expire &amp; cannot be bought</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* §13 Unlock Alternatives & Checkpoint Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-violet-400" />
              §13 Agent Unlock Alternatives &amp; Launch Window Rules
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <div className="font-semibold text-white mb-1">Standard Agent Unlock Options</div>
              <p className="text-slate-300 leading-relaxed">
                Unlock any existing agent with{' '}
                <strong className="text-white font-mono tabular-nums">8,000 KC</strong>,{' '}
                <strong className="text-white font-mono tabular-nums">1,000 VP</strong>, or a{' '}
                <strong className="text-emerald-400">Free Agent Token</strong> (2 Free Agent Tokens are awarded from Basic Training). Agent Gear / Mastery Tier 5 costs{' '}
                <strong className="text-white font-mono tabular-nums">2,000 KC</strong> per agent.
              </p>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <div className="font-semibold text-amber-300 mb-1">
                New Agent Launch Window (First {VALORANT_KC_CONSTANTS.newAgentLaunchWindowDays} Days)
              </div>
              <p className="text-slate-300 leading-relaxed">
                During a new agent&apos;s first 28 days, it can ONLY be unlocked via its{' '}
                <strong className="text-white font-mono tabular-nums">200,000 XP Recruitment Event</strong> or{' '}
                <strong className="text-white font-mono tabular-nums">1,000 VP</strong>—Kingdom Credits and Free Agent Tokens do not work until the 28-day window ends.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-violet-400" />
              §13 Checkpoint-Progress &amp; Mode KC Reference
            </h3>
            <span className="text-xs text-slate-400">4 Steps / Checkpoint</span>
          </div>

          <div className="space-y-2 text-xs">
            {VALORANT_KC_MATCH_MODES.map((m) => (
              <div
                key={m.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2"
              >
                <span className="font-medium text-white">{m.label}</span>
                <span className="text-slate-300 font-mono tabular-nums">
                  {m.kcNote} · <span className="text-violet-300">{m.checkpointProgressNote}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 flex items-start gap-2 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <span>
              Daily checkpoints grant 150 KC each (4 checkpoints × 4 steps = 16 steps/day = 600 KC/day max). Deathmatch grants 15 KC/match but 0 checkpoint steps.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
