/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Info,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  LOL_DECAY_TIERS,
  LolDecayTierId,
  calculateLolRankDecay,
  getDecayTierRule,
} from '../../data/lolRankData';

function getTodayIsoUtc(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function LolRankDecayCalculator() {
  const [tier, setTier] = useState<LolDecayTierId>('diamond');
  const [bankedDaysInput, setBankedDaysInput] = useState<string>('28');
  const [lastGameDate, setLastGameDate] = useState<string>(getTodayIsoUtc);
  const [idleDaysInput, setIdleDaysInput] = useState<string>('30');
  const [currentLpInput, setCurrentLpInput] = useState<string>('60');
  const [copied, setCopied] = useState<boolean>(false);

  const rule = getDecayTierRule(tier);

  const handleTierChange = (nextTier: LolDecayTierId) => {
    setTier(nextTier);
    const nextRule = getDecayTierRule(nextTier);
    setBankedDaysInput(String(nextRule.startingBankDays));
    if (nextTier === 'diamond') {
      setIdleDaysInput('30');
    } else {
      setIdleDaysInput('16');
    }
  };

  const handleReset = () => {
    setTier('diamond');
    setBankedDaysInput('28');
    setLastGameDate(getTodayIsoUtc());
    setIdleDaysInput('30');
    setCurrentLpInput('60');
  };

  const parsedBankedDays = useMemo(() => {
    const val = parseInt(bankedDaysInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(rule.maxBankDays, val);
  }, [bankedDaysInput, rule.maxBankDays]);

  const parsedIdleDays = useMemo(() => {
    const val = parseInt(idleDaysInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(365, val);
  }, [idleDaysInput]);

  const parsedCurrentLp = useMemo(() => {
    if (currentLpInput.trim() === '') return undefined;
    const val = parseInt(currentLpInput, 10);
    if (!Number.isFinite(val) || val < 0) return undefined;
    return Math.min(3000, val);
  }, [currentLpInput]);

  const result = useMemo(
    () =>
      calculateLolRankDecay({
        tier,
        currentBankedDays: parsedBankedDays,
        lastGameDate,
        idleDaysToSimulate: parsedIdleDays,
        currentLp: parsedCurrentLp,
      }),
    [tier, parsedBankedDays, lastGameDate, parsedIdleDays, parsedCurrentLp]
  );

  const handleCopy = async () => {
    const lines = [
      `League of Legends Rank Decay (${result.rule.name})`,
      `Current Banked Days: ${result.clampedBankedDays} / ${result.rule.maxBankDays} days (+${result.rule.bankedDaysPerGame} day/game)`,
      `Decay Starts: Day ${result.decayStartDayNumber} after last game (${result.decayStartDate})`,
      `LP Penalty: -${result.rule.lpLostPerDecayDay} LP per decay day`,
      `Simulated ${result.simulatedIdleDays} Idle Days: ${result.decayDaysInSimulation} decay day(s) = -${result.totalLpLostInSimulation} LP lost`,
      `Games to Refill Bank to Full: ${result.gamesToRefillBank} game(s)`,
      'Note: Each ranked queue has its own separate decay bank.',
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
      {/* Header & Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Separate Bank per Queue · Iron–Emerald Never Decay (§3)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Rank Decay Countdown Calculator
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
                <span>Copy Result</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Tier Selector & Inputs */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text)]">
            Decay-Eligible Ranked Tier
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LOL_DECAY_TIERS.map((t) => {
              const isActive = t.id === tier;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTierChange(t.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {t.name} (−{t.lpLostPerDecayDay} LP/day)
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[var(--border)]">
          <div>
            <label htmlFor="lol-decay-bank" className="block text-[11px] text-[var(--muted)] mb-1">
              Current Banked Days (0–{rule.maxBankDays})
            </label>
            <input
              id="lol-decay-bank"
              type="number"
              min={0}
              max={rule.maxBankDays}
              value={bankedDaysInput}
              onChange={(e) => setBankedDaysInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-decay-date" className="block text-[11px] text-[var(--muted)] mb-1">
              Date of Last Ranked Game
            </label>
            <input
              id="lol-decay-date"
              type="date"
              value={lastGameDate}
              onChange={(e) => setLastGameDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-decay-idle" className="block text-[11px] text-[var(--muted)] mb-1">
              Idle Days to Simulate
            </label>
            <input
              id="lol-decay-idle"
              type="number"
              min={0}
              max={365}
              value={idleDaysInput}
              onChange={(e) => setIdleDaysInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-decay-lp" className="block text-[11px] text-[var(--muted)] mb-1">
              Current LP (Optional, for 0 LP day)
            </label>
            <input
              id="lol-decay-lp"
              type="number"
              min={0}
              max={3000}
              placeholder="e.g. 60"
              value={currentLpInput}
              onChange={(e) => setCurrentLpInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[var(--muted)] mr-1">Simulate idle days:</span>
          {[0, 7, 14, 16, 28, 29, 30, 35].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setIdleDaysInput(String(days))}
              className={`px-2.5 py-1 rounded-md font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                parsedIdleDays === days
                  ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              {days}d
            </button>
          ))}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Decay Start Date</span>
          </div>
          <div className="text-2xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.decayStartDate}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Day {result.decayStartDayNumber} after last game (bank hits 0 on night {result.daysUntilEmptyBank})
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-rose-400">
            LP Lost After {result.simulatedIdleDays} Idle Days
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.totalLpLostInSimulation > 0
              ? `−${result.totalLpLostInSimulation.toLocaleString()} LP`
              : '0 LP'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.decayDaysInSimulation} decay day
            {result.decayDaysInSimulation === 1 ? '' : 's'} × −{result.rule.lpLostPerDecayDay} LP/day
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Games to Refill Full Bank
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.gamesToRefillBank}{' '}
            {result.gamesToRefillBank === 1 ? 'Game' : 'Games'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            +{result.rule.bankedDaysPerGame} banked day
            {result.rule.bankedDaysPerGame === 1 ? '' : 's'}/game · Max {result.rule.maxBankDays}d
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            {result.daysUntilZeroLp !== null ? '0 LP Reached On' : 'Decay Rate by Tier'}
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.daysUntilZeroLp !== null
              ? `Day ${result.daysUntilZeroLp}`
              : `−${result.rule.lpLostPerDecayDay} LP/day`}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.zeroLpDate !== null
              ? `${result.zeroLpDate} · Left after sim: ${result.remainingLpAfterSim} LP`
              : `Starts at ${result.rule.startingBankDays}d bank`}
          </div>
        </div>
      </div>

      {/* Demotion Consequences & Tier Bank Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Demotion &amp; Bank Rules ({result.rule.name})
          </h3>
          <ul className="space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <li>
              <strong className="text-[var(--text)]">Bank Mechanics:</strong> One banked day is
              consumed each night; decay only begins on the night after your bank reaches empty
              (day {result.decayStartDayNumber} from last game).
            </li>
            <li>
              <strong className="text-[var(--text)]">Queue Isolation:</strong> Each ranked queue
              (Solo/Duo vs Flex) maintains its own separate decay bank.
            </li>
            <li>
              <strong className="text-[var(--text)]">Demotion Consequences (§3):</strong>{' '}
              Dropping out of Master, Grandmaster, or Challenger through decay or demotion lands at{' '}
              <strong className="text-[var(--text)]">Diamond II</strong>. Dropping out of Diamond IV
              lands at <strong className="text-[var(--text)]">Emerald I</strong>, where decay stops.
            </li>
            <li>
              <strong className="text-[var(--text)]">Exempt Tiers:</strong> Iron through Emerald
              never decay.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Official §3 Decay Reference Table
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Per-tier banked days, caps, and daily LP penalty
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-3 font-semibold">Tier</th>
                  <th className="py-2 px-3 font-semibold text-right">Per Game</th>
                  <th className="py-2 px-3 font-semibold text-right">Start / Max</th>
                  <th className="py-2 px-3 font-semibold text-right">LP / Decay Day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                <tr className="text-[var(--muted)]">
                  <td className="py-2 px-3">Iron – Emerald</td>
                  <td className="py-2 px-3 text-right font-mono">—</td>
                  <td className="py-2 px-3 text-right font-mono">No limit</td>
                  <td className="py-2 px-3 text-right font-mono">Never decays</td>
                </tr>
                {LOL_DECAY_TIERS.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      row.id === tier
                        ? 'bg-[var(--surface-raised)] text-[var(--text)] font-semibold'
                        : 'text-[var(--text)]'
                    }
                  >
                    <td className="py-2 px-3">{row.name}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      +{row.bankedDaysPerGame} day{row.bankedDaysPerGame === 1 ? '' : 's'}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {row.startingBankDays}d / {row.maxBankDays}d
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-rose-400 tabular-nums">
                      −{row.lpLostPerDecayDay} LP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
            <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              Playing 1 ranked game right now raises your bank from {result.clampedBankedDays}d to{' '}
              {result.bankAfterOneGame}d (out of {result.rule.maxBankDays}d max).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
