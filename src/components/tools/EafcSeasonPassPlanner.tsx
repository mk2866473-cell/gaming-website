/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Info,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  calculateSeasonPassPlan,
  SEASON_PASS_BOOST_LVL_11,
  SEASON_PASS_BOOST_LVL_25,
  SEASON_PASS_MAX_LEVEL,
  SEASON_PASS_PREMIUM_COINS,
  SEASON_PASS_PREMIUM_FP,
  SEASON_PASS_SP_PER_LEVEL,
  SEASON_PASS_TOTAL_SP,
} from '../../data/eafcSeasonAndChampionsData';

export default function EafcSeasonPassPlanner() {
  const [currentLevel, setCurrentLevel] = useState<number>(0);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [targetLevel, setTargetLevel] = useState<number>(30);
  const [premiumOwned, setPremiumOwned] = useState<boolean>(false);
  const [boost11Unclaimed, setBoost11Unclaimed] = useState<boolean>(true);
  const [boost25Unclaimed, setBoost25Unclaimed] = useState<boolean>(true);
  const [spPerDayInput, setSpPerDayInput] = useState<string>('');
  const [daysLeftInput, setDaysLeftInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedSpPerDay = useMemo(() => {
    if (spPerDayInput.trim() === '') return null;
    const n = Number(spPerDayInput);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [spPerDayInput]);

  const parsedDaysLeft = useMemo(() => {
    if (daysLeftInput.trim() === '') return null;
    const n = Number(daysLeftInput);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [daysLeftInput]);

  const plan = useMemo(
    () =>
      calculateSeasonPassPlan({
        currentLevel,
        currentProgress,
        targetLevel,
        premiumOwned,
        boost11Unclaimed,
        boost25Unclaimed,
        spPerDay: parsedSpPerDay,
        daysLeft: parsedDaysLeft,
      }),
    [
      currentLevel,
      currentProgress,
      targetLevel,
      premiumOwned,
      boost11Unclaimed,
      boost25Unclaimed,
      parsedSpPerDay,
      parsedDaysLeft,
    ]
  );

  const loadPreset = (
    preset: 'fresh' | 'lvl11' | 'lvl8Premium' | 'complete'
  ) => {
    if (preset === 'fresh') {
      setCurrentLevel(0);
      setCurrentProgress(0);
      setTargetLevel(30);
      setPremiumOwned(false);
      setBoost11Unclaimed(true);
      setBoost25Unclaimed(true);
      setSpPerDayInput('');
      setDaysLeftInput('');
    } else if (preset === 'lvl11') {
      setCurrentLevel(11);
      setCurrentProgress(400);
      setTargetLevel(30);
      setPremiumOwned(false);
      setBoost11Unclaimed(false);
      setBoost25Unclaimed(false);
      setSpPerDayInput('800');
      setDaysLeftInput('28');
    } else if (preset === 'lvl8Premium') {
      setCurrentLevel(8);
      setCurrentProgress(0);
      setTargetLevel(30);
      setPremiumOwned(true);
      setBoost11Unclaimed(true);
      setBoost25Unclaimed(true);
      setSpPerDayInput('');
      setDaysLeftInput('');
    } else {
      setCurrentLevel(30);
      setCurrentProgress(0);
      setTargetLevel(30);
      setPremiumOwned(false);
      setSpPerDayInput('');
      setDaysLeftInput('');
    }
  };

  const handleCopy = () => {
    const lines = [
      `EA FC 27 Season Pass Plan (Level ${plan.currentLevel} + ${plan.currentProgress} SP → Level ${plan.targetLevel})`,
      `SP Still To Earn: ${plan.spToEarn.toLocaleString()} SP${plan.isComplete ? ' (Pass Complete)' : ''}`,
      plan.daysNeeded !== null
        ? `Days Needed at ${parsedSpPerDay?.toLocaleString()} SP/day: ${plan.daysNeeded} days`
        : 'Days Needed: Enter your SP/day pace to compute',
      plan.verdict === 'on-pace'
        ? `Verdict: On Pace (${plan.daysMargin} days ahead)`
        : plan.verdict === 'behind-pace'
        ? `Verdict: Behind Pace (need ${plan.requiredSpPerDay?.toLocaleString()} SP/day)`
        : '',
    ].filter(Boolean);

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((plan.currentTotalSp / SEASON_PASS_TOTAL_SP) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Main Planner Card */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono font-bold text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>EA FC 27 — 30 Levels × 1,000 SP (30,000 SP Total)</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Season Pass SP &amp; Daily Pace Planner
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
              Calculate exact Season Points (SP) remaining toward Level 30 or a custom target level,
              factor in unclaimed Premium SP boosts at Levels 11 and 25, and check your pace
              using your own daily SP rate.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied' : 'Copy Plan'}</span>
            </button>
            <button
              type="button"
              onClick={() => loadPreset('fresh')}
              title="Reset planner"
              className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mr-1">
            Examples:
          </span>
          <button
            type="button"
            onClick={() => loadPreset('fresh')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
          >
            Fresh → Lvl 30 (30,000 SP)
          </button>
          <button
            type="button"
            onClick={() => loadPreset('lvl11')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
          >
            Lvl 11 + 400 · 800 SP/day
          </button>
          <button
            type="button"
            onClick={() => loadPreset('lvl8Premium')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
          >
            Lvl 8 + Premium Unclaimed
          </button>
          <button
            type="button"
            onClick={() => loadPreset('complete')}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
          >
            Lvl 30 Complete
          </button>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label
              htmlFor="sp-current-level"
              className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
            >
              Current Level (0–30)
            </label>
            <input
              id="sp-current-level"
              type="number"
              min={0}
              max={SEASON_PASS_MAX_LEVEL}
              value={currentLevel}
              onChange={(e) => {
                const v = Math.max(0, Math.min(30, Math.floor(Number(e.target.value) || 0)));
                setCurrentLevel(v);
                if (v >= 30) setCurrentProgress(0);
              }}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="sp-current-progress"
              className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
            >
              SP Into Level (0–999)
            </label>
            <input
              id="sp-current-progress"
              type="number"
              min={0}
              max={999}
              disabled={currentLevel >= 30}
              value={currentLevel >= 30 ? 0 : currentProgress}
              onChange={(e) =>
                setCurrentProgress(
                  Math.max(0, Math.min(999, Math.floor(Number(e.target.value) || 0)))
                )
              }
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="sp-target-level"
              className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
            >
              Target Level (Default 30)
            </label>
            <input
              id="sp-target-level"
              type="number"
              min={0}
              max={SEASON_PASS_MAX_LEVEL}
              value={targetLevel}
              onChange={(e) =>
                setTargetLevel(Math.max(0, Math.min(30, Math.floor(Number(e.target.value) || 0))))
              }
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="sp-per-day"
              className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
            >
              Your SP Per Day
            </label>
            <input
              id="sp-per-day"
              type="number"
              min={0}
              value={spPerDayInput}
              onChange={(e) => setSpPerDayInput(e.target.value)}
              placeholder="Enter SP/day (e.g. 800)"
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="sp-days-left"
              className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
            >
              Days Left in Season
            </label>
            <input
              id="sp-days-left"
              type="number"
              min={0}
              value={daysLeftInput}
              onChange={(e) => setDaysLeftInput(e.target.value)}
              placeholder="Optional (days)"
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {/* Premium Pass Track & Boost Toggles */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Premium Pass Track (Optional)</span>
              </span>
              <p className="text-xs text-[var(--muted)]">
                Premium grants no instant levels, and boosts only trigger after you earn the SP to
                reach{' '}
                <strong className="text-[var(--text-soft)]">Level 11 (+2,500 SP)</strong> and{' '}
                <strong className="text-[var(--text-soft)]">Level 25 (+2,500 SP)</strong>{' '}
                (when Current Level ≤ Boost Level and Target Level &gt; Boost Level).
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPremiumOwned(false)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  !premiumOwned
                    ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                Standard Track
              </button>
              <button
                type="button"
                onClick={() => setPremiumOwned(true)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  premiumOwned
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                Premium Owned
              </button>
            </div>
          </div>

          {premiumOwned && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]">
              <label className="flex items-center justify-between gap-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs cursor-pointer">
                <span className="font-semibold text-[var(--text)]">
                  Level 11 Boost (+2,500 SP) still unclaimed
                  {!plan.boost11Eligible && (
                    <span className="block text-[11px] text-[var(--muted)] font-normal">
                      Outside remaining climb (requires current level ≤ 11 &amp; target &gt; 11)
                    </span>
                  )}
                </span>
                <input
                  type="checkbox"
                  checked={boost11Unclaimed}
                  onChange={(e) => setBoost11Unclaimed(e.target.checked)}
                  className="accent-violet-500 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between gap-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs cursor-pointer">
                <span className="font-semibold text-[var(--text)]">
                  Level 25 Boost (+2,500 SP) still unclaimed
                  {!plan.boost25Eligible && (
                    <span className="block text-[11px] text-[var(--muted)] font-normal">
                      Outside remaining climb (requires current level ≤ 25 &amp; target &gt; 25)
                    </span>
                  )}
                </span>
                <input
                  type="checkbox"
                  checked={boost25Unclaimed}
                  onChange={(e) => setBoost25Unclaimed(e.target.checked)}
                  className="accent-violet-500 w-4 h-4"
                />
              </label>
            </div>
          )}
        </div>

        {/* Outputs Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className={`rounded-2xl border p-5 space-y-1 ${
              plan.isComplete
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-[var(--surface)] border-[var(--border)]'
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
              SP Still To Earn
            </span>
            <div className="text-3xl font-extrabold font-mono text-emerald-400 tabular-nums">
              {plan.spToEarn.toLocaleString()} SP
            </div>
            <p className="text-xs text-[var(--muted)] font-mono">
              {plan.isComplete
                ? 'Pass complete — 0 SP remaining'
                : plan.totalBoostSubtractedSp > 0
                ? `${plan.rawRemainingSp.toLocaleString()} raw − ${plan.totalBoostSubtractedSp.toLocaleString()} Premium boost${
                    plan.boost11AppliedSp > 0 && plan.boost25AppliedSp > 0 ? 's' : ''
                  } (earned sequentially)`
                : `Current: ${plan.currentTotalSp.toLocaleString()} / Target: ${plan.targetTotalSp.toLocaleString()} SP`}
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
              Days Needed at Your Pace
            </span>
            <div className="text-3xl font-extrabold font-mono text-violet-300 tabular-nums">
              {plan.daysNeeded !== null ? `${plan.daysNeeded} days` : '—'}
            </div>
            <p className="text-xs text-[var(--muted)]">
              {plan.isComplete
                ? 'Pass complete'
                : plan.daysNeeded !== null
                ? `ceil(${plan.spToEarn.toLocaleString()} ÷ ${parsedSpPerDay?.toLocaleString()})`
                : 'Type your daily SP rate above to calculate days.'}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-5 space-y-1 ${
              plan.verdict === 'complete' || plan.verdict === 'on-pace'
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : plan.verdict === 'behind-pace'
                ? 'bg-rose-500/10 border-rose-500/40'
                : 'bg-[var(--surface)] border-[var(--border)]'
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
              Season Pace Verdict
            </span>
            <div className="text-xl font-extrabold flex items-center gap-2">
              {plan.verdict === 'complete' && (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-emerald-400">Pass Complete</span>
                </>
              )}
              {plan.verdict === 'on-pace' && (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-emerald-400">On Pace</span>
                </>
              )}
              {plan.verdict === 'behind-pace' && (
                <>
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span className="text-rose-300">Behind Pace</span>
                </>
              )}
              {plan.verdict === 'no-pace' && (
                <span className="text-[var(--text-soft)]">Enter Pace &amp; Days Left</span>
              )}
            </div>
            <p className="text-xs text-[var(--muted)]">
              {plan.verdict === 'complete' && 'Target reached — no extra daily SP required.'}
              {plan.verdict === 'on-pace' &&
                `${plan.daysMargin} day${plan.daysMargin === 1 ? '' : 's'} ahead of schedule (${plan.requiredSpPerDay?.toLocaleString()} SP/day min needed).`}
              {plan.verdict === 'behind-pace' &&
                `${Math.abs(plan.daysMargin || 0)} day${Math.abs(plan.daysMargin || 0) === 1 ? '' : 's'} short — need ${plan.requiredSpPerDay?.toLocaleString()} SP/day over ${parsedDaysLeft} days.`}
              {plan.verdict === 'no-pace' &&
                'Provide both Your SP Per Day and Days Left to check schedule status.'}
            </p>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--muted)]">
            <span>Full Pass Progress ({plan.currentTotalSp.toLocaleString()} / 30,000 SP)</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Verified Reference Box */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-violet-400" />
          <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
            EA FC 27 Season Pass Reference Structure
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Total Levels
            </span>
            <span className="text-base font-mono font-bold text-[var(--text)]">
              {SEASON_PASS_MAX_LEVEL} Levels
            </span>
            <span className="block text-[11px] text-[var(--muted)] mt-0.5">
              {SEASON_PASS_SP_PER_LEVEL.toLocaleString()} SP per level
            </span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Full Completion
            </span>
            <span className="text-base font-mono font-bold text-emerald-400">
              {SEASON_PASS_TOTAL_SP.toLocaleString()} SP
            </span>
            <span className="block text-[11px] text-[var(--muted)] mt-0.5">
              30 × 1,000 SP
            </span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Premium Track Unlock
            </span>
            <span className="text-base font-mono font-bold text-violet-300">
              {SEASON_PASS_PREMIUM_FP.toLocaleString()} FP / {SEASON_PASS_PREMIUM_COINS.toLocaleString()} Coins
            </span>
            <span className="block text-[11px] text-[var(--muted)] mt-0.5">
              Grants 0 instant levels
            </span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
              Premium SP Boosts
            </span>
            <span className="text-base font-mono font-bold text-emerald-400">
              2,500 + 2,500 SP
            </span>
            <span className="block text-[11px] text-[var(--muted)] mt-0.5">
              Paid at Level 11 and Level 25
            </span>
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <p>
            Unlike instant level skips, unlocking the Premium Pass grants no levels upfront. Its
            two 2,500 SP payouts only apply once you reach Level 11 and Level 25, reducing the SP
            left to grind across the rest of your climb.
          </p>
        </div>
      </div>
    </div>
  );
}
