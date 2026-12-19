/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Shield,
  Clock,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Copy,
  Check,
  Zap,
  Info,
  Gift,
  Coins,
  ChevronRight,
} from 'lucide-react';
import {
  BATTLE_PASS_TOTAL_TIERS,
  BATTLE_PASS_BASE_PRICE_CP,
  BATTLE_PASS_BUNDLE_PRICE_CP,
  BATTLE_PASS_BUNDLE_SKIPS,
  BATTLE_PASS_RETURNED_CP,
  calculateBattlePassPacing,
} from '../../data/codBattlePassAndPointsData';

export default function CodBattlePassPlanner() {
  const [currentTier, setCurrentTier] = useState<number>(35);
  const [targetTier, setTargetTier] = useState<number>(100);
  const [skipsOwned, setSkipsOwned] = useState<number>(0);
  // STRICT RULE: No token-rate default is pre-filled — minutes per token is user-entered only.
  const [minutesPerTokenInput, setMinutesPerTokenInput] = useState<string>('');
  const [minutesPerDay, setMinutesPerDay] = useState<number>(120);
  const [daysLeftInSeason, setDaysLeftInSeason] = useState<number>(30);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedMinutesPerToken = useMemo(() => {
    const val = parseFloat(minutesPerTokenInput.replace(/,/g, ''));
    return Number.isFinite(val) && val > 0 ? val : null;
  }, [minutesPerTokenInput]);

  const pacing = useMemo(() => {
    return calculateBattlePassPacing({
      currentTier,
      targetTier,
      skipsOwned,
      minutesPerToken: parsedMinutesPerToken,
      minutesPerDay,
      daysLeftInSeason,
    });
  }, [currentTier, targetTier, skipsOwned, parsedMinutesPerToken, minutesPerDay, daysLeftInSeason]);

  const handleReset = () => {
    setCurrentTier(0);
    setTargetTier(100);
    setSkipsOwned(0);
    setMinutesPerTokenInput('');
    setMinutesPerDay(120);
    setDaysLeftInSeason(30);
  };

  const handleApplyBundle = () => {
    setSkipsOwned((prev) => prev + BATTLE_PASS_BUNDLE_SKIPS);
  };

  const handleCopy = () => {
    const text = [
      `[Call of Duty Battle Pass Pacing]`,
      `Progress: Tier ${pacing.currentTier} → Tier ${pacing.targetTier} (${pacing.skipsOwned} skips owned)`,
      pacing.isComplete
        ? `Status: Pass Complete! (Tier 100/100, 0 tokens needed)`
        : pacing.tokensNeeded === 0
          ? pacing.skipsOwned > 0 && pacing.currentTier < pacing.targetTier
            ? `Status: 0 tokens needed (covered to Tier ${pacing.targetTier} with ${pacing.skipsOwned} skips; currently Tier ${pacing.currentTier}/100)`
            : `Status: Target Tier ${pacing.targetTier} reached (0 tokens needed; currently Tier ${pacing.currentTier}/100)`
          : parsedMinutesPerToken !== null && pacing.totalHoursNeeded !== null
            ? `Tokens Needed: ${pacing.tokensNeeded} tokens (${pacing.totalHoursNeeded} hours at ${parsedMinutesPerToken} min/token)`
            : `Tokens Needed: ${pacing.tokensNeeded} tokens (enter min/token to compute hours)`,
      pacing.daysNeeded !== null ? `Pace: ${pacing.daysNeeded} days needed at ${minutesPerDay} min/day` : '',
      pacing.isOnPace !== null && pacing.daysDifference !== null
        ? `Verdict: ${pacing.isOnPace ? 'ON PACE' : 'BEHIND PACE'} (${Math.abs(pacing.daysDifference)} days ${pacing.isOnPace ? 'ahead' : 'deficit'})`
        : '',
      `Calculated on GamingToolsHub.com/tools/cod-battle-pass-planner`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Progress Bar Percentages
  const currentPct = Math.min(100, Math.max(0, (pacing.currentTier / BATTLE_PASS_TOTAL_TIERS) * 100));
  const skipsPct = Math.min(
    100 - currentPct,
    Math.max(0, (pacing.skipsOwned / BATTLE_PASS_TOTAL_TIERS) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <Shield className="w-3.5 h-3.5" />
                Battle Pass Pacing Engine — Dec 2026
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Call of Duty Battle Pass Planner</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Calculate exact Battle Pass tokens required, playtime hours, and calendar days to reach Tier 100, with a
              live on-pace check against remaining season days.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyBundle}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Add 20 Tier Skips from the Battle Pass Bundle"
            >
              <Gift className="w-4 h-4 text-violet-400" />
              +20 Skips (Bundle)
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
              title="Reset planner"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reference Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-2">
          <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3 text-xs">
            <span className="text-slate-400 block font-medium">Total Pass Tiers</span>
            <span className="text-white font-bold text-sm mt-0.5 block">100 Tiers (1 Token/Tier)</span>
          </div>
          <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3 text-xs">
            <span className="text-slate-400 block font-medium">Base Pass Cost</span>
            <span className="text-violet-300 font-bold text-sm mt-0.5 block">
              {BATTLE_PASS_BASE_PRICE_CP.toLocaleString()} COD Points
            </span>
          </div>
          <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3 text-xs">
            <span className="text-slate-400 block font-medium">Battle Pass Bundle</span>
            <span className="text-amber-300 font-bold text-sm mt-0.5 block">
              {BATTLE_PASS_BUNDLE_PRICE_CP.toLocaleString()} CP (20 Skips)
            </span>
          </div>
          <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-3 text-xs">
            <span className="text-slate-400 block font-medium">Max CP Returned</span>
            <span className="text-emerald-300 font-bold text-sm mt-0.5 block">
              +{BATTLE_PASS_RETURNED_CP.toLocaleString()} CP (Complete)
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Inputs Column (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Progression Inputs Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Zap className="w-5 h-5 text-violet-400" />
              <h3 className="font-semibold text-white">Tier Progress & Skips</h3>
            </div>

            {/* Current Tier Slider & Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Current Tier Achieved (0–100)
                </label>
                <span className="text-sm font-bold text-violet-400">Tier {currentTier}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={currentTier}
                onChange={(e) => setCurrentTier(Number(e.target.value))}
                className="w-full accent-violet-600 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-slate-400">Quick jump:</span>
                {[0, 20, 35, 50, 75, 100].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCurrentTier(t)}
                    className={`px-2 py-0.5 text-xs rounded border transition ${
                      currentTier === t
                        ? 'bg-violet-600 text-white border-violet-500'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                    }`}
                  >
                    T{t}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Tier Slider & Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Target Tier Goal (1–100)
                </label>
                <span className="text-sm font-bold text-indigo-400">Tier {targetTier}</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={targetTier}
                onChange={(e) => setTargetTier(Math.max(currentTier, Number(e.target.value)))}
                className="w-full accent-indigo-600 bg-slate-800 rounded-lg cursor-pointer h-2"
              />
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-slate-400">Quick set:</span>
                {[50, 75, 90, 100].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTargetTier(t)}
                    className={`px-2 py-0.5 text-xs rounded border transition ${
                      targetTier === t
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                    }`}
                  >
                    T{t}
                  </button>
                ))}
              </div>
            </div>

            {/* Tier Skips Owned */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Tier Skips Owned / Unused
                </label>
                <span className="text-xs text-amber-400 font-semibold">{skipsOwned} skips</span>
              </div>
              <input
                type="number"
                min={0}
                max={100}
                value={skipsOwned}
                onChange={(e) => setSkipsOwned(Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-slate-400">Presets:</span>
                {[0, 5, 20, 25, 50].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSkipsOwned(s)}
                    className={`px-2 py-0.5 text-xs rounded border transition ${
                      skipsOwned === s
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                    }`}
                  >
                    {s === 20 ? '20 (Bundle)' : `${s} skips`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Time & Pacing Inputs Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Clock className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-semibold text-white">Your Earn Rate & Schedule</h3>
                <p className="text-xs text-slate-400">
                  Earn rates vary by score and active Double Battle Pass XP tokens. All rates are user inputs.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Minutes Per Token <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={minutesPerTokenInput}
                  onChange={(e) => setMinutesPerTokenInput(e.target.value)}
                  placeholder="Enter your min/token (e.g. 45)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  {[30, 40, 45, 50, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinutesPerTokenInput(String(m))}
                      className={`px-2 py-0.5 text-xs rounded border ${
                        parsedMinutesPerToken === m
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Minutes Played Per Day (120m example default)
                </label>
                <input
                  type="number"
                  min={15}
                  max={720}
                  value={minutesPerDay}
                  onChange={(e) => setMinutesPerDay(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  {[60, 90, 120, 180].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinutesPerDay(m)}
                      className={`px-2 py-0.5 text-xs rounded border ${
                        minutesPerDay === m
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {m / 60}h/day
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Days Left in Season (30d example default)
              </label>
              <input
                type="number"
                min={1}
                max={90}
                value={daysLeftInSeason}
                onChange={(e) => setDaysLeftInSeason(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Prefilled 30-day / 120-min examples — enter your active in-game season timer and daily playtime to test
                your pace.
              </p>
            </div>
          </div>
        </div>

        {/* Right Output Column (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Hero Pacing Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 border border-violet-500/30 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Pacing Verdict
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {daysLeftInSeason} season days remaining
              </span>
            </div>

            {/* Verdict Alert Box */}
            {pacing.isComplete ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5 text-emerald-400" />
                <div>
                  <div className="font-bold text-base">Pass Complete!</div>
                  <div className="text-xs text-emerald-200/90 mt-0.5">
                    You have reached Tier 100. 0 Battle Pass tokens needed!
                  </div>
                </div>
              </div>
            ) : pacing.tokensNeeded === 0 ? (
              <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5 text-indigo-400" />
                <div>
                  <div className="font-bold text-base">
                    {pacing.skipsOwned > 0 && pacing.currentTier < pacing.targetTier
                      ? '0 Tokens Needed (Covered by Skips)'
                      : `Target Tier ${pacing.targetTier} Reached`}
                  </div>
                  <div className="text-xs text-indigo-200/90 mt-0.5">
                    {pacing.skipsOwned > 0 && pacing.currentTier < pacing.targetTier
                      ? `You are at Tier ${pacing.currentTier} of 100, and your ${pacing.skipsOwned} tier skips cover your Tier ${pacing.targetTier} target without grinding extra tokens. Redeem skips to advance.`
                      : `You are at Tier ${pacing.currentTier} of 100 (0 tokens needed for Tier ${pacing.targetTier}). Full Battle Pass completion requires reaching Tier 100.`}
                  </div>
                </div>
              </div>
            ) : parsedMinutesPerToken === null ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-start gap-3">
                <Clock className="w-6 h-6 shrink-0 mt-0.5 text-amber-400" />
                <div>
                  <div className="font-bold text-base">Token Rate Required</div>
                  <div className="text-xs text-amber-200/90 mt-0.5">
                    Please enter your average minutes per token on the left to estimate play hours, calendar days, and
                    on-pace status for your remaining {pacing.tokensNeeded} tokens.
                  </div>
                </div>
              </div>
            ) : pacing.isOnPace ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5 text-emerald-400" />
                <div>
                  <div className="font-bold text-base">ON PACE TO COMPLETE</div>
                  <div className="text-xs text-emerald-200/90 mt-0.5">
                    At your current schedule ({minutesPerDay} min/day), you will finish in{' '}
                    <span className="font-semibold">{pacing.daysNeeded} days</span>, leaving a{' '}
                    <span className="font-semibold text-emerald-200">{pacing.daysDifference} day safety cushion</span>{' '}
                    before the season concludes.
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5 text-rose-400" />
                <div>
                  <div className="font-bold text-base">BEHIND PACE — DEFICIT OF {Math.abs(pacing.daysDifference ?? 0)} DAYS</div>
                  <div className="text-xs text-rose-200/90 mt-0.5">
                    Finishing requires <span className="font-semibold">{pacing.daysNeeded} days</span>, but only{' '}
                    <span className="font-semibold">{daysLeftInSeason} days</span> remain. To finish on time, increase
                    playtime to at least{' '}
                    <span className="font-bold text-white underline">
                      {pacing.requiredMinutesPerDay} min/day
                    </span>{' '}
                    or acquire tier skips.
                  </div>
                </div>
              </div>
            )}

            {/* Headline Metric Numbers */}
            <div className="grid grid-cols-3 gap-3 py-2 border-y border-slate-800">
              <div className="bg-slate-800/60 rounded-xl p-3 text-center border border-slate-700/60">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Tokens</div>
                <div className="text-2xl font-bold text-amber-300 mt-1">{pacing.tokensNeeded}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">tokens needed</div>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-3 text-center border border-slate-700/60">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Hours</div>
                <div className="text-2xl font-bold text-indigo-300 mt-1">
                  {pacing.totalHoursNeeded !== null ? pacing.totalHoursNeeded : '—'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {pacing.totalHoursNeeded !== null ? 'play hours' : 'enter min/token'}
                </div>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-3 text-center border border-slate-700/60">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Days</div>
                <div className="text-2xl font-bold text-emerald-300 mt-1">
                  {pacing.daysNeeded !== null ? pacing.daysNeeded : '—'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {pacing.daysNeeded !== null ? 'days at pace' : 'enter min/token'}
                </div>
              </div>
            </div>

            {/* Visual Tier Track */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Tier 0</span>
                <span>Current: T{pacing.currentTier}</span>
                <span>Target: T{pacing.targetTier}</span>
              </div>
              <div className="h-3.5 bg-slate-800 rounded-full overflow-hidden flex border border-slate-700">
                <div
                  style={{ width: `${currentPct}%` }}
                  className="bg-violet-600 transition-all duration-300"
                  title={`Current: Tier ${pacing.currentTier}`}
                />
                <div
                  style={{ width: `${skipsPct}%` }}
                  className="bg-amber-500 transition-all duration-300"
                  title={`Skips: ${pacing.skipsOwned}`}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-violet-600 inline-block"></span> Current Progress
                </span>
                {skipsOwned > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span> Skips Applied
                  </span>
                )}
                <span>100 Tiers</span>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  Copied Plan to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Battle Pass Plan
                </>
              )}
            </button>
          </div>

          {/* Quick FAQ / Mechanics Note */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 text-xs text-slate-400 space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <Coins className="w-4 h-4 text-violet-400" />
              Battle Pass COD Points Recoup
            </div>
            <p>
              The premium Battle Pass costs <strong className="text-white">1,100 COD Points</strong> and rewards up to{' '}
              <strong className="text-emerald-300">1,100 COD Points</strong> back across its 100 tiers. Reaching Tier
              100 fully refunds your CP investment for the next season.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
