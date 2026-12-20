/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Info,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import {
  PUBG_RANK_SEASON_META,
  PubgRankTierRow,
  calculateRankPlan,
  getDefaultRankTiers,
} from '../../data/pubgMobileStatsAndSpinData';

export default function PubgMobileRankPointsPlanner() {
  const [tiers, setTiers] = useState<PubgRankTierRow[]>(() =>
    getDefaultRankTiers()
  );
  const [currentRpInput, setCurrentRpInput] = useState<string>('3450');
  const [targetRpInput, setTargetRpInput] = useState<string>('4200');
  const [avgRpInput, setAvgRpInput] = useState<string>('18');
  const [avgMinutesInput, setAvgMinutesInput] = useState<string>('22');

  const plan = useMemo(
    () =>
      calculateRankPlan({
        currentRp: parseInt(currentRpInput, 10) || 0,
        targetRp: parseInt(targetRpInput, 10) || 0,
        avgRpPerMatch: parseFloat(avgRpInput) || 0,
        avgMinutesPerMatch: parseFloat(avgMinutesInput) || 0,
        tiers,
      }),
    [currentRpInput, targetRpInput, avgRpInput, avgMinutesInput, tiers]
  );

  const handleUpdateTierFloor = (tierId: string, rawVal: string) => {
    const parsed = parseInt(rawVal, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setTiers((prev) =>
      prev.map((row) =>
        row.id === tierId && !row.isConqueror
          ? { ...row, floorRp: Math.min(20000, parsed) }
          : row
      )
    );
  };

  const applyPreset = (
    current: number,
    target: number,
    avgRp: number,
    avgMin: number
  ) => {
    setCurrentRpInput(String(current));
    setTargetRpInput(String(target));
    setAvgRpInput(String(avgRp));
    setAvgMinutesInput(String(avgMin));
  };

  const handleReset = () => {
    setTiers(getDefaultRankTiers());
    applyPreset(3450, 4200, 18, 22);
  };

  const numericTiers = useMemo(
    () => tiers.filter((t) => t.floorRp !== null),
    [tiers]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Trophy className="w-4 h-4" />
            <span>{PUBG_RANK_SEASON_META.seasonLabel}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Rank Points Planner &amp; Ace Promotion Gate Guide
          </h2>
          <p className="text-xs font-mono text-amber-300">
            {PUBG_RANK_SEASON_META.reverifyBadgeLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Table &amp; Inputs</span>
        </button>
      </div>

      {/* Main Controls + Output Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Player RP Inputs */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-soft)]">
              Quick Rank Push Scenarios
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset(3450, 4200, 18, 22)}
                className="px-2.5 py-1.5 rounded-lg border bg-[var(--surface-raised)] border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
              >
                Diamond 3,450 → Ace (4,200)
              </button>
              <button
                type="button"
                onClick={() => applyPreset(3700, 4700, 25, 22)}
                className="px-2.5 py-1.5 rounded-lg border bg-[var(--surface-raised)] border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
              >
                Crown V 3,700 → Ace Master (4,700)
              </button>
              <button
                type="button"
                onClick={() => applyPreset(4200, 5200, 20, 24)}
                className="px-2.5 py-1.5 rounded-lg border bg-[var(--surface-raised)] border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
              >
                Ace 4,200 → Dominator (5,200)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="rank-current-rp"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Current RP (Points)
              </label>
              <input
                id="rank-current-rp"
                type="number"
                min={0}
                step={10}
                value={currentRpInput}
                onChange={(e) => setCurrentRpInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
              <div className="text-[11px] font-mono text-[var(--text-soft)]">
                Current Tier: {plan.currentTierName}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="rank-target-rp"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Target RP (or Pick Tier Below)
              </label>
              <input
                id="rank-target-rp"
                type="number"
                min={0}
                step={10}
                value={targetRpInput}
                onChange={(e) => setTargetRpInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
              <div className="text-[11px] font-mono text-[var(--text-soft)]">
                Target Tier Floor: {plan.targetTierName}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="rank-avg-rp"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Your Avg RP / Match (User-Entered)
              </label>
              <input
                id="rank-avg-rp"
                type="number"
                min={0.5}
                step={1}
                value={avgRpInput}
                onChange={(e) => setAvgRpInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="rank-avg-min"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Avg Minutes / Match (Optional)
              </label>
              <input
                id="rank-avg-min"
                type="number"
                min={0}
                step={1}
                value={avgMinutesInput}
                onChange={(e) => setAvgMinutesInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {/* Quick Target Tier Buttons */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Set Target RP to Tier Floor
            </div>
            <div className="flex flex-wrap gap-1.5">
              {numericTiers.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTargetRpInput(String(t.floorRp))}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    plan.targetRp === t.floorRp
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--surface-raised)] text-[var(--text-soft)] border-[var(--border)] hover:text-white'
                  }`}
                >
                  {t.name} ({t.floorRp?.toLocaleString()})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Projections & Promotion Gate */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  RP Needed
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--accent)] mt-1">
                  {plan.rpNeeded.toLocaleString()}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {plan.currentRp.toLocaleString()} →{' '}
                  {plan.targetRp.toLocaleString()} RP
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Matches Needed
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)] mt-1">
                  {plan.matchesNeeded !== null
                    ? plan.matchesNeeded.toLocaleString()
                    : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {plan.avgRpPerMatch > 0
                    ? `ceil(${plan.rpNeeded} ÷ ${plan.avgRpPerMatch})`
                    : 'Enter avg RP > 0'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Est. Hours
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-1">
                  {plan.estimatedHours !== null
                    ? `${plan.estimatedHours.toFixed(1)} hrs`
                    : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {plan.avgMinutesPerMatch > 0
                    ? `at ${plan.avgMinutesPerMatch} min / match`
                    : 'Optional match time off'}
                </div>
              </div>
            </div>

            {/* Ace Promotion Match Gate Alert */}
            <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Promotion Matches Gate (Informational — Not an RP Threshold)
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                {PUBG_RANK_SEASON_META.promotionMatchesRule}
              </p>
              {plan.applicableGates.length > 0 && (
                <div className="pt-1 space-y-1 text-xs font-mono text-[var(--accent)]">
                  {plan.applicableGates.map((g) => (
                    <div key={g.tierName}>
                      • {g.tierName} Gate on your push: {g.gate}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Conqueror Rule */}
            <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] text-xs text-[var(--text-soft)] leading-relaxed">
              <span className="font-bold text-[var(--text)]">
                Conqueror Tier Rule:
              </span>{' '}
              {PUBG_RANK_SEASON_META.conquerorRule}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <span>{PUBG_RANK_SEASON_META.noFormulaDisclaimer}</span>
          </div>
        </div>
      </div>

      {/* Editable Season-Labelled Tier Thresholds Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Editable Tier Floor Thresholds ({PUBG_RANK_SEASON_META.seasonLabel})
            </h3>
            <p className="text-xs text-[var(--text-soft)] mt-0.5">
              Verified from Gold up across all sources. Edit Bronze/Silver or
              seasonal floors directly if your current season shifts.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold text-amber-300 shrink-0">
            {PUBG_RANK_SEASON_META.reverifyBadgeLabel}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-soft)] uppercase text-[11px]">
                <th className="py-2.5 pr-3">Tier</th>
                <th className="py-2.5 px-3">Floor RP (Editable)</th>
                <th className="py-2.5 px-3">Structure &amp; Gates</th>
                <th className="py-2.5 pl-3 text-right">From Current RP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {tiers.map((row) => {
                const diff =
                  row.floorRp !== null
                    ? Math.max(0, row.floorRp - plan.currentRp)
                    : null;
                return (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--text)] whitespace-nowrap">
                      {row.name}
                      {row.hasConflictNote ? ' ⚠️' : ''}
                    </td>
                    <td className="py-2.5 px-3">
                      {row.isConqueror ? (
                        <span className="font-mono text-xs text-amber-300">
                          Top 500 Live Leaderboard
                        </span>
                      ) : (
                        <input
                          type="number"
                          min={0}
                          max={20000}
                          step={50}
                          aria-label={`${row.name} floor RP`}
                          value={row.floorRp ?? 0}
                          onChange={(e) =>
                            handleUpdateTierFloor(row.id, e.target.value)
                          }
                          className="w-24 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] font-mono text-xs tabular-nums text-[var(--text)]"
                        />
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[var(--text-soft)]">
                      <div>{row.structure}</div>
                      {row.hasConflictNote && (
                        <div className="text-[11px] text-amber-300">
                          {row.hasConflictNote}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-xs">
                      {row.isConqueror ? (
                        <span className="text-[var(--text-soft)]">
                          Top 500 Gate
                        </span>
                      ) : diff === 0 ? (
                        <span className="text-emerald-400">Reached</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setTargetRpInput(String(row.floorRp ?? 0))
                          }
                          className="text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          +{diff?.toLocaleString()} RP (Set Target)
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bronze/Silver Conflict Disclosure */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>{PUBG_RANK_SEASON_META.bronzeSilverConflictNote}</p>
      </div>
    </div>
  );
}
