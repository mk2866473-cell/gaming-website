/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Coins, RotateCcw, ShieldCheck, AlertTriangle } from 'lucide-react';
import {
  CHARACTER_GUARANTEE_JADE,
  DEFAULT_DAILY_JADE_INCOME,
  EXPRESS_SUPPLY_PASS_DAILY_JADE,
  LIGHT_CONE_GUARANTEE_JADE,
  STELLAR_JADE_PER_WARP,
  calculateStellarJadePlan
} from '../../data/hsrWarpData';

const DAY_PRESETS = [
  { label: '21d (1 Phase)', value: 21 },
  { label: '42d (1 Patch)', value: 42 },
  { label: '84d (2 Patches)', value: 84 }
];

export default function HsrStellarJadePlanner() {
  const [currentJade, setCurrentJade] = useState<number>(3200);
  const [days, setDays] = useState<number>(42);
  const [dailyJadeIncome, setDailyJadeIncome] = useState<number>(DEFAULT_DAILY_JADE_INCOME);
  const [monthlyCardOn, setMonthlyCardOn] = useState<boolean>(false);
  const [otherDailyIncome, setOtherDailyIncome] = useState<number>(0);

  const handleReset = () => {
    setCurrentJade(3200);
    setDays(42);
    setDailyJadeIncome(DEFAULT_DAILY_JADE_INCOME);
    setMonthlyCardOn(false);
    setOtherDailyIncome(0);
  };

  const plan = useMemo(
    () =>
      calculateStellarJadePlan({
        currentJade,
        days,
        dailyJadeIncome,
        monthlyCardOn,
        otherDailyIncome
      }),
    [currentJade, days, dailyJadeIncome, monthlyCardOn, otherDailyIncome]
  );

  const charProgressPct = Math.min(100, (plan.totalJade / CHARACTER_GUARANTEE_JADE) * 100);
  const lcProgressPct = Math.min(100, (plan.totalJade / LIGHT_CONE_GUARANTEE_JADE) * 100);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Stellar Jade &amp; Warp Savings Projection
          </h2>
          <p className="text-xs text-[var(--muted)]">
            160 Stellar Jade per warp · 28,800 Jade (180 warps) for guaranteed Featured Character · 25,600 Jade (160 warps) for guaranteed Featured Light Cone
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Current Jade & Horizon */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Coins className="w-4 h-4 text-[var(--accent)]" />
            <span>Starting Reserve &amp; Timeframe</span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hsr-planner-current-jade"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Current Stellar Jade</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                {Math.floor(currentJade / STELLAR_JADE_PER_WARP).toLocaleString()} warps
              </span>
            </label>
            <input
              id="hsr-planner-current-jade"
              type="number"
              min={0}
              step={160}
              value={currentJade}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setCurrentJade(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="hsr-planner-days"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Number of Days</span>
              <span className="font-mono text-[11px] text-[var(--accent)] tabular-nums">
                {days} {days === 1 ? 'day' : 'days'}
              </span>
            </label>
            <input
              id="hsr-planner-days"
              type="number"
              min={0}
              max={730}
              step={1}
              value={days}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setDays(Number.isNaN(parsed) ? 0 : Math.min(730, Math.max(0, parsed)));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {DAY_PRESETS.map((preset) => {
                const active = days === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setDays(preset.value)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Daily Income + Monthly Card */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)]">
            <Calendar className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Daily Income &amp; Monthly Pass</span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hsr-planner-daily-jade"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Daily Jade Income</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">Default 60/day</span>
            </label>
            <input
              id="hsr-planner-daily-jade"
              type="number"
              min={0}
              step={10}
              value={dailyJadeIncome}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                setDailyJadeIncome(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
            />
            <p className="text-[11px] text-[var(--muted)]">
              Standard Daily Training awards 60 Stellar Jade per day.
            </p>
          </div>

          <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer transition-colors">
            <div className="text-xs space-y-0.5">
              <span className="font-semibold text-[var(--text)] block">
                Monthly Card (Express Supply Pass)
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--accent)] block">
                +{EXPRESS_SUPPLY_PASS_DAILY_JADE} Jade / day ({(EXPRESS_SUPPLY_PASS_DAILY_JADE * days).toLocaleString()} total)
              </span>
            </div>
            <input
              type="checkbox"
              checked={monthlyCardOn}
              onChange={(e) => setMonthlyCardOn(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] bg-[var(--bg)] cursor-pointer shrink-0"
            />
          </label>
        </div>

        {/* Other Daily Income & Combined Rate */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="hsr-planner-other-daily"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Other Income per Day</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">Jade / day</span>
            </label>
            <input
              id="hsr-planner-other-daily"
              type="number"
              min={0}
              step={5}
              value={otherDailyIncome}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                setOtherDailyIncome(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
            />
            <p className="text-[11px] text-[var(--muted)] leading-relaxed">
              Include your daily average from Simulated/Divergent Universe, Pure Fiction, Apocalyptic Shadow, Memory of Chaos, and events.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 space-y-1">
            <span className="text-[11px] text-[var(--muted)] block">Combined Daily Rate</span>
            <div className="text-xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
              {plan.totalDailyRate.toLocaleString()} Jade / day
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
              +{plan.projectedEarnedJade.toLocaleString()} Jade over {plan.days} days
            </div>
          </div>
        </div>
      </div>

      {/* Primary Total Output Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Stellar Jade by Target Date
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {plan.totalJade.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            {plan.currentJade.toLocaleString()} starting + {plan.projectedEarnedJade.toLocaleString()} earned
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Warps (totalJade / 160)
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {plan.totalWarpsWhole.toLocaleString()} warps
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact: {plan.totalWarpsExact.toFixed(2)} warps ({plan.leftoverJade} Jade remainder)
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Guarantee Milestones Covered
          </span>
          <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {plan.characterGuarantee.covered
              ? 'Character + Light Cone'
              : plan.lightConeGuarantee.covered
                ? 'Light Cone Only'
                : 'Building Reserve'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            25,600 LC · 28,800 Character
          </div>
        </div>
      </div>

      {/* Guarantee Goal Cards (28,800 Character & 25,600 Light Cone) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 28,800 Jade Character Guarantee */}
        <div
          className={`bg-[var(--bg)] border rounded-xl p-5 space-y-4 ${
            plan.characterGuarantee.covered ? 'border-[var(--accent)]' : 'border-[var(--border)]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {plan.characterGuarantee.covered ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
                )}
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Guaranteed Featured Character (28,800 Jade)
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Covers 180 warps (two 90-warp cycles if 50/50 is lost from 0 pity).
              </p>
            </div>
            <span
              className={`text-xs font-mono font-bold whitespace-nowrap shrink-0 ${
                plan.characterGuarantee.covered ? 'text-[var(--accent)]' : 'text-[var(--primary-light)]'
              }`}
            >
              {plan.characterGuarantee.covered ? 'Covered' : 'Shortfall'}
            </span>
          </div>

          <div className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                plan.characterGuarantee.covered ? 'bg-[var(--accent)]' : 'bg-[var(--primary)]'
              }`}
              style={{ width: `${charProgressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">
                {plan.characterGuarantee.covered ? 'Surplus Jade' : 'Jade Shortfall'}
              </span>
              <span
                className={`text-sm font-bold ${
                  plan.characterGuarantee.covered ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                }`}
              >
                {plan.characterGuarantee.covered
                  ? `+${plan.characterGuarantee.deltaJade.toLocaleString()} Jade`
                  : `${Math.abs(plan.characterGuarantee.deltaJade).toLocaleString()} Jade`}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">Extra Days Needed</span>
              <span className="text-sm font-bold text-[var(--primary-light)]">
                {plan.characterGuarantee.covered
                  ? '0 days (Ready)'
                  : plan.characterGuarantee.extraDaysNeeded !== null
                    ? `${plan.characterGuarantee.extraDaysNeeded.toLocaleString()} days`
                    : 'Set daily income'}
              </span>
            </div>
          </div>
        </div>

        {/* 25,600 Jade Light Cone Guarantee */}
        <div
          className={`bg-[var(--bg)] border rounded-xl p-5 space-y-4 ${
            plan.lightConeGuarantee.covered ? 'border-[var(--accent)]' : 'border-[var(--border)]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {plan.lightConeGuarantee.covered ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
                )}
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Guaranteed Featured Light Cone (25,600 Jade)
                </h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Covers 160 warps (two 80-warp cycles if 75/25 is lost from 0 pity).
              </p>
            </div>
            <span
              className={`text-xs font-mono font-bold whitespace-nowrap shrink-0 ${
                plan.lightConeGuarantee.covered ? 'text-[var(--accent)]' : 'text-[var(--primary-light)]'
              }`}
            >
              {plan.lightConeGuarantee.covered ? 'Covered' : 'Shortfall'}
            </span>
          </div>

          <div className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
            <div
              className={`h-full rounded-full ${
                plan.lightConeGuarantee.covered ? 'bg-[var(--accent)]' : 'bg-[var(--primary)]'
              }`}
              style={{ width: `${lcProgressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">
                {plan.lightConeGuarantee.covered ? 'Surplus Jade' : 'Jade Shortfall'}
              </span>
              <span
                className={`text-sm font-bold ${
                  plan.lightConeGuarantee.covered ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                }`}
              >
                {plan.lightConeGuarantee.covered
                  ? `+${plan.lightConeGuarantee.deltaJade.toLocaleString()} Jade`
                  : `${Math.abs(plan.lightConeGuarantee.deltaJade).toLocaleString()} Jade`}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">Extra Days Needed</span>
              <span className="text-sm font-bold text-[var(--primary-light)]">
                {plan.lightConeGuarantee.covered
                  ? '0 days (Ready)'
                  : plan.lightConeGuarantee.extraDaysNeeded !== null
                    ? `${plan.lightConeGuarantee.extraDaysNeeded.toLocaleString()} days`
                    : 'Set daily income'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Formula Reference Bar */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text)]">Projection Formula:</strong>{' '}
          <span className="font-mono tabular-nums">
            totalJade = currentJade + days × (dailyJade + {monthlyCardOn ? '90 monthly' : '0 monthly'} + otherDaily)
          </span>
          , divided by 160 Stellar Jade per Star Rail Special Pass warp.
        </p>
      </div>
    </div>
  );
}
