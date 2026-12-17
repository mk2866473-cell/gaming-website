/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  LOL_BATTLE_PASS_ACT_VARIANTS,
  LOL_BATTLE_PASS_PRICES,
  LolBattlePassActType,
  calculateLolBattlePass,
} from '../../data/lolEconomyData';

export default function LolBattlePassPlanner() {
  const [actType, setActType] = useState<LolBattlePassActType>('standard');
  const [milestoneBxpInput, setMilestoneBxpInput] = useState<string>('500');
  const [currentMilestoneInput, setCurrentMilestoneInput] = useState<string>('20');
  const [bxpProgressInput, setBxpProgressInput] = useState<string>('0');
  const [avgBxpPerGameInput, setAvgBxpPerGameInput] = useState<string>('800');
  const [gamesPerDayInput, setGamesPerDayInput] = useState<string>('3');
  const [daysRemainingInput, setDaysRemainingInput] = useState<string>('20');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedMilestoneBxp = useMemo(() => {
    const val = parseInt(milestoneBxpInput, 10);
    return Number.isFinite(val) && val >= 100 ? Math.min(5000, val) : 500;
  }, [milestoneBxpInput]);

  const parsedCurrentMilestone = useMemo(() => {
    const val = parseInt(currentMilestoneInput, 10);
    return Number.isFinite(val) && val >= 0 ? Math.min(48, val) : 0;
  }, [currentMilestoneInput]);

  const parsedProgress = useMemo(() => {
    const val = parseInt(bxpProgressInput, 10);
    return Number.isFinite(val) && val >= 0 ? Math.min(parsedMilestoneBxp - 1, val) : 0;
  }, [bxpProgressInput, parsedMilestoneBxp]);

  const parsedAvgBxp = useMemo(() => {
    const val = parseFloat(avgBxpPerGameInput);
    return Number.isFinite(val) && val > 0 ? Math.min(10000, val) : 800;
  }, [avgBxpPerGameInput]);

  const parsedGamesPerDay = useMemo(() => {
    const val = parseFloat(gamesPerDayInput);
    return Number.isFinite(val) && val > 0 ? Math.min(100, val) : 2;
  }, [gamesPerDayInput]);

  const parsedDaysRemaining = useMemo(() => {
    const val = parseFloat(daysRemainingInput);
    return Number.isFinite(val) && val >= 0 ? Math.min(365, val) : 0;
  }, [daysRemainingInput]);

  const result = useMemo(
    () =>
      calculateLolBattlePass({
        actType,
        milestoneBxp: parsedMilestoneBxp,
        currentMilestone: parsedCurrentMilestone,
        bxpProgress: parsedProgress,
        avgBxpPerGame: parsedAvgBxp,
        gamesPerDay: parsedGamesPerDay,
        daysRemaining: parsedDaysRemaining,
      }),
    [
      actType,
      parsedMilestoneBxp,
      parsedCurrentMilestone,
      parsedProgress,
      parsedAvgBxp,
      parsedGamesPerDay,
      parsedDaysRemaining,
    ]
  );

  const loadPreset = (preset: 'zero_full' | 'ms20_800' | 'pandemonium_400') => {
    if (preset === 'zero_full') {
      setActType('standard');
      setMilestoneBxpInput('500');
      setCurrentMilestoneInput('0');
      setBxpProgressInput('0');
      setAvgBxpPerGameInput('800');
    } else if (preset === 'ms20_800') {
      setActType('standard');
      setMilestoneBxpInput('500');
      setCurrentMilestoneInput('20');
      setBxpProgressInput('0');
      setAvgBxpPerGameInput('800');
    } else {
      setActType('standard');
      setMilestoneBxpInput('400');
      setCurrentMilestoneInput('0');
      setBxpProgressInput('0');
      setAvgBxpPerGameInput('800');
    }
  };

  const handleReset = () => loadPreset('ms20_800');

  const handleCopy = async () => {
    const lines = [
      `LoL Battle Pass Planner (${result.actVariant.label})`,
      `Milestone: ${result.currentMilestone}/48 (${result.milestoneBxp} BXP/milestone) → ${result.bxpToFinish.toLocaleString()} BXP to finish`,
      `Pace: ${result.gamesNeeded} games (${result.daysNeeded} days @ ${parsedGamesPerDay}/day) — ${result.fitsInAct ? 'Fits in Act' : 'Exceeds Act Window'}`,
      `Buy Remaining ${result.missingLevels} Levels @ 95 RP: ${result.buyMissingLevelsRp.toLocaleString()} RP (vs 1,650 RP Pass / 2,650 Bundle / 3,650 Premium)`,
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
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Layers className="w-4 h-4 shrink-0" />
            <span>§10 Per-Act Reference · 48 Main Milestones + 8 Repeatables</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Battle Pass Planner &amp; Worth-It Checker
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
                <span>Copy Plan</span>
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

      {/* Act Variant + Inputs */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-soft)] mr-1">
            Per-Act Reference Selector:
          </span>
          {LOL_BATTLE_PASS_ACT_VARIANTS.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={() => setActType(variant.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                actType === variant.id
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                  : 'bg-[var(--surface)] text-[var(--text-soft)] border-[var(--border)]'
              }`}
            >
              {variant.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label htmlFor="lol-bp-bxp" className="block text-[11px] text-[var(--muted)] mb-1">
              Milestone BXP (Editable — Varies Per Act, Default 500)
            </label>
            <input
              id="lol-bp-bxp"
              type="number"
              min={100}
              max={5000}
              step={50}
              value={milestoneBxpInput}
              onChange={(e) => setMilestoneBxpInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-bp-ms" className="block text-[11px] text-[var(--muted)] mb-1">
              Current Milestone Reached (0–48)
            </label>
            <input
              id="lol-bp-ms"
              type="number"
              min={0}
              max={48}
              value={currentMilestoneInput}
              onChange={(e) => setCurrentMilestoneInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-bp-prog" className="block text-[11px] text-[var(--muted)] mb-1">
              BXP Toward Next Milestone (Optional)
            </label>
            <input
              id="lol-bp-prog"
              type="number"
              min={0}
              max={Math.max(0, parsedMilestoneBxp - 1)}
              step={25}
              value={bxpProgressInput}
              onChange={(e) => setBxpProgressInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-bp-avggame" className="block text-[11px] text-[var(--muted)] mb-1">
              Average BXP per Game (User-Entered)
            </label>
            <input
              id="lol-bp-avggame"
              type="number"
              min={1}
              max={10000}
              step={25}
              value={avgBxpPerGameInput}
              onChange={(e) => setAvgBxpPerGameInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-bp-gpd" className="block text-[11px] text-[var(--muted)] mb-1">
              Games Played per Day
            </label>
            <input
              id="lol-bp-gpd"
              type="number"
              min={0.5}
              max={100}
              step="0.5"
              value={gamesPerDayInput}
              onChange={(e) => setGamesPerDayInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-bp-days" className="block text-[11px] text-[var(--muted)] mb-1">
              Days Remaining in Act
            </label>
            <input
              id="lol-bp-days"
              type="number"
              min={0}
              max={365}
              value={daysRemainingInput}
              onChange={(e) => setDaysRemainingInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {/* §10 Worked Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">§10 Worked Presets:</span>
          <button
            type="button"
            onClick={() => loadPreset('zero_full')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Lv 0 → 48 @ 500 BXP (24,000 BXP · 4,560 RP skip)
          </button>
          <button
            type="button"
            onClick={() => loadPreset('ms20_800')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Lv 20 @ 800/game (14,000 BXP · 18 games · 2,660 RP)
          </button>
          <button
            type="button"
            onClick={() => loadPreset('pandemonium_400')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Pandemonium Act I (400 BXP/milestone)
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            BXP Needed to Finish (48)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.bxpToFinish.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Full 48-pass: {result.totalPassBxp.toLocaleString()} BXP
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Games Needed
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.gamesNeeded.toLocaleString()} Games
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.daysNeeded} days @ {parsedGamesPerDay}/day
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Act Timeline Fit
          </div>
          <div
            className={`text-xl font-black ${
              result.fitsInAct ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {result.fitsInAct ? 'Fits in Act' : 'Does Not Fit'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Needs {result.daysNeeded}d vs {parsedDaysRemaining}d remaining
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Free-Track BE ({result.actVariant.id === 'worlds_2026' ? 'Worlds 2026' : 'Standard'})
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {result.actVariant.freeTrackBeWithRepeatables.toLocaleString()} BE
          </div>
          <div className="text-xs text-[var(--muted)]">
            {result.actVariant.freeTrackBeMain.toLocaleString()} main + {result.actVariant.beRepeatableCount} × {result.actVariant.bePerRepeatable} BE repeatables
          </div>
        </div>
      </div>

      {/* Worth-It RP Comparison Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Worth-It RP Comparison (Per-Act Reference · {LOL_BATTLE_PASS_PRICES.singleLevelRp} RP/Level)
          </h3>
          <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
            Free Chests Per Act: 8 on Track + 2 Honor = 10
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2.5 px-4 font-semibold">Purchase Option</th>
                <th className="py-2.5 px-4 font-semibold text-right">RP Cost</th>
                <th className="py-2.5 px-4 font-semibold">Per-Act Reference Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {result.passComparison.map((row) => (
                <tr key={row.id} className="text-[var(--text)]">
                  <td className="py-2.5 px-4 font-bold">{row.label}</td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                    {row.rpCost.toLocaleString()} RP
                  </td>
                  <td className="py-2.5 px-4 text-[var(--muted)]">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
          <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            {result.actVariant.scheduleNote} Paid repeatables (49–56) award{' '}
            {result.actVariant.paidTrackOePerRepeatable} Orange Essence each.
          </span>
        </div>
      </div>
    </div>
  );
}
