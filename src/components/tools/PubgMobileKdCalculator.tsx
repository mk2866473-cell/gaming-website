/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Info, RotateCcw } from 'lucide-react';
import { calculateKdStats } from '../../data/pubgMobileStatsAndSpinData';

export default function PubgMobileKdCalculator() {
  const [matchesInput, setMatchesInput] = useState<string>('850');
  const [winsInput, setWinsInput] = useState<string>('96');
  const [killsInput, setKillsInput] = useState<string>('3400');
  const [deathsInput, setDeathsInput] = useState<string>('754');
  const [headshotsInput, setHeadshotsInput] = useState<string>('1020');
  const [totalDamageInput, setTotalDamageInput] = useState<string>('512350');
  const [targetKdInput, setTargetKdInput] = useState<string>('5.00');

  const stats = useMemo(
    () =>
      calculateKdStats({
        matches: parseInt(matchesInput, 10) || 0,
        wins: parseInt(winsInput, 10) || 0,
        kills: parseInt(killsInput, 10) || 0,
        deaths: parseInt(deathsInput, 10) || 0,
        headshots: parseInt(headshotsInput, 10) || 0,
        totalDamage: parseFloat(totalDamageInput) || 0,
        targetKd: parseFloat(targetKdInput) || 0,
      }),
    [
      matchesInput,
      winsInput,
      killsInput,
      deathsInput,
      headshotsInput,
      totalDamageInput,
      targetKdInput,
    ]
  );

  const milestoneTargets = useMemo(() => {
    const benchmarks = [2.0, 3.0, 4.0, 5.0, 6.0, 8.0];
    return benchmarks.map((t) => {
      const res = calculateKdStats({
        matches: stats.matches,
        wins: stats.wins,
        kills: stats.kills,
        deaths: stats.deaths,
        headshots: stats.headshots,
        totalDamage: stats.totalDamage,
        targetKd: t,
      });
      return {
        targetKd: t,
        totalRequired: res.targetTotalKillsRequired,
        moreNeeded: res.additionalKillsNeeded,
      };
    });
  }, [stats]);

  const handleLoadSample = () => {
    setMatchesInput('850');
    setWinsInput('96');
    setKillsInput('3400');
    setDeathsInput('754');
    setHeadshotsInput('1020');
    setTotalDamageInput('512350');
    setTargetKdInput('5.00');
  };

  const handleClear = () => {
    setMatchesInput('0');
    setWinsInput('0');
    setKillsInput('0');
    setDeathsInput('0');
    setHeadshotsInput('0');
    setTotalDamageInput('0');
    setTargetKdInput('3.00');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Calculator className="w-4 h-4" />
            <span>
              Pure Match Arithmetic · Zero-Division Safe · Deaths Held Constant
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            PUBG Mobile &amp; BGMI KD &amp; Match Stats Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer whitespace-nowrap"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: User Career / Season Inputs */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="text-xs font-bold text-[var(--text-soft)]">
            Enter Season / Career Totals (from In-Game Profile)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="kd-matches"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Matches Played
              </label>
              <input
                id="kd-matches"
                type="number"
                min={0}
                step={1}
                value={matchesInput}
                onChange={(e) => setMatchesInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="kd-wins"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Wins (Chicken Dinners)
              </label>
              <input
                id="kd-wins"
                type="number"
                min={0}
                step={1}
                value={winsInput}
                onChange={(e) => setWinsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="kd-kills"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Total Kills
              </label>
              <input
                id="kd-kills"
                type="number"
                min={0}
                step={1}
                value={killsInput}
                onChange={(e) => setKillsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="kd-deaths"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Total Deaths (or Matches − Wins)
              </label>
              <input
                id="kd-deaths"
                type="number"
                min={0}
                step={1}
                value={deathsInput}
                onChange={(e) => setDeathsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="kd-headshots"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Headshots
              </label>
              <input
                id="kd-headshots"
                type="number"
                min={0}
                step={1}
                value={headshotsInput}
                onChange={(e) => setHeadshotsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="kd-damage"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Total Damage Dealt
              </label>
              <input
                id="kd-damage"
                type="number"
                min={0}
                step={10}
                value={totalDamageInput}
                onChange={(e) => setTotalDamageInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {/* Target KD Planner */}
          <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="kd-target"
                className="text-xs font-bold text-[var(--text-soft)]"
              >
                Target KD Goal
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['3.00', '4.00', '5.00', '6.00'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTargetKdInput(val)}
                    className={`px-2 py-1 rounded-md border text-[11px] font-mono font-bold cursor-pointer ${
                      targetKdInput === val
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                        : 'bg-[var(--surface-raised)] text-[var(--text-soft)] border-[var(--border)] hover:text-white'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="kd-target"
              type="number"
              min={0.1}
              step={0.1}
              value={targetKdInput}
              onChange={(e) => setTargetKdInput(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          {(stats.validationErrors.length > 0 || stats.validationWarnings.length > 0) && (
            <div className="space-y-2">
              {stats.validationErrors.length > 0 && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/35 text-xs text-red-200 space-y-1">
                  {stats.validationErrors.map((err) => (
                    <div key={err} className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}
              {stats.validationWarnings.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 space-y-1">
                  {stats.validationWarnings.map((warn) => (
                    <div key={warn} className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Output KPIs & Target Kills Breakdown */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  KD Ratio
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--accent)] mt-1">
                  {stats.kdZeroDeathsNote
                    ? stats.kills.toLocaleString()
                    : stats.kdRatio.toFixed(2)}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {stats.kdZeroDeathsNote
                    ? '0 deaths — displaying total kills as KD'
                    : `${stats.kills.toLocaleString()} ÷ ${stats.deaths.toLocaleString()} deaths`}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Win %
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-1">
                  {stats.wins > stats.matches
                    ? 'Invalid'
                    : stats.winPercent !== null
                      ? `${stats.winPercent.toFixed(2)}%`
                      : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {stats.wins > stats.matches
                    ? 'Wins exceed Matches'
                    : stats.matches > 0
                      ? `${stats.wins.toLocaleString()} / ${stats.matches.toLocaleString()} matches`
                      : 'Enter matches > 0'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Headshot %
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-1">
                  {stats.headshots > stats.kills
                    ? 'Invalid'
                    : stats.headshotPercent !== null
                      ? `${stats.headshotPercent.toFixed(2)}%`
                      : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {stats.headshots > stats.kills
                    ? 'Headshots exceed Kills'
                    : stats.kills > 0
                      ? `${stats.headshots.toLocaleString()} / ${stats.kills.toLocaleString()} kills`
                      : 'Enter kills > 0'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Average Damage
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)] mt-1">
                  {stats.avgDamage !== null ? stats.avgDamage.toFixed(1) : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {stats.matches > 0
                    ? `${stats.totalDamage.toLocaleString()} ÷ ${stats.matches.toLocaleString()} matches`
                    : 'Enter matches > 0'}
                </div>
              </div>
            </div>

            {/* Target KD Result */}
            <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-soft)]">
                  Kills Needed for {stats.targetKd.toFixed(2)} KD (Deaths Held
                  Constant at {stats.deaths.toLocaleString()})
                </span>
                <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
                  Target Total: {stats.targetTotalKillsRequired.toLocaleString()}
                </span>
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-white">
                {stats.additionalKillsNeeded.toLocaleString()} more kills needed
              </div>
              <p className="text-xs text-[var(--text-soft)] font-mono tabular-nums">
                {stats.deaths > 0
                  ? `max(0, ceil(${stats.targetKd.toFixed(2)} × ${stats.deaths}) − ${stats.kills}) = ${stats.additionalKillsNeeded}`
                  : 'With 0 deaths entered, KD equals total kills until your first death.'}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <span>
              All rates are computed strictly from your entered profile totals.
              Target KD projections hold current deaths constant.
            </span>
          </div>
        </div>
      </div>

      {/* Benchmark Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">
          Kills Needed Across Common KD Benchmarks (at {stats.deaths.toLocaleString()}{' '}
          Deaths)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-soft)] uppercase text-[11px]">
                <th className="py-2 pr-3">Target KD</th>
                <th className="py-2 px-3 text-right">Total Kills Required</th>
                <th className="py-2 pl-3 text-right">Additional Kills Needed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {milestoneTargets.map((row) => (
                <tr key={row.targetKd}>
                  <td className="py-2 pr-3 font-mono font-bold tabular-nums text-[var(--text)]">
                    {row.targetKd.toFixed(2)} KD
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-[var(--text-soft)]">
                    {row.totalRequired.toLocaleString()}
                  </td>
                  <td className="py-2 pl-3 text-right font-mono font-bold tabular-nums text-[var(--accent)]">
                    {row.moreNeeded === 0
                      ? 'Achieved'
                      : `+${row.moreNeeded.toLocaleString()} kills`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
