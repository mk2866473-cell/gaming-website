/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Compass,
  Copy,
  Info,
  RotateCcw,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import {
  FREE_FIRE_BR_RANK_TIERS,
  FREE_FIRE_RANK_NOTES,
  calculateFreeFireRankPush,
} from '../../data/freeFireStatsSpinRankData';

export default function FreeFireRankPushPlanner() {
  const [currentRpInput, setCurrentRpInput] = useState<string>('2850');
  const [selectedTargetMode, setSelectedTargetMode] = useState<string>('heroic');
  const [customTargetRpInput, setCustomTargetRpInput] = useState<string>('3200');
  const [avgRpPerMatchInput, setAvgRpPerMatchInput] = useState<string>('22');
  const [avgMinutesPerMatchInput, setAvgMinutesPerMatchInput] =
    useState<string>('12');
  const [matchesPerDayInput, setMatchesPerDayInput] = useState<string>('6');
  const [copied, setCopied] = useState<boolean>(false);

  const effectiveTargetRp = useMemo(() => {
    if (selectedTargetMode === 'custom') {
      return Math.max(0, parseInt(customTargetRpInput, 10) || 0);
    }
    const found = FREE_FIRE_BR_RANK_TIERS.find((t) => t.id === selectedTargetMode);
    return found ? found.floorRp : 3200;
  }, [selectedTargetMode, customTargetRpInput]);

  const result = useMemo(
    () =>
      calculateFreeFireRankPush({
        currentRp: Math.max(0, parseInt(currentRpInput, 10) || 0),
        targetRp: effectiveTargetRp,
        avgRpPerMatch: Math.max(0, parseFloat(avgRpPerMatchInput) || 0),
        avgMinutesPerMatch: Math.max(
          1,
          parseFloat(avgMinutesPerMatchInput) || 12
        ),
        matchesPerDay: Math.max(1, parseInt(matchesPerDayInput, 10) || 6),
      }),
    [
      currentRpInput,
      effectiveTargetRp,
      avgRpPerMatchInput,
      avgMinutesPerMatchInput,
      matchesPerDayInput,
    ]
  );

  const applyPreset = (
    preset:
      | 'diamond2_to_heroic'
      | 'push_to_master'
      | 'lookup_gold4'
      | 'lookup_3199'
  ) => {
    if (preset === 'diamond2_to_heroic') {
      setCurrentRpInput('2850');
      setSelectedTargetMode('heroic');
      setCustomTargetRpInput('3200');
      setAvgRpPerMatchInput('22');
      setAvgMinutesPerMatchInput('12');
      setMatchesPerDayInput('6');
    } else if (preset === 'push_to_master') {
      setCurrentRpInput('5400');
      setSelectedTargetMode('master');
      setCustomTargetRpInput('6000');
      setAvgRpPerMatchInput('18');
      setAvgMinutesPerMatchInput('12');
      setMatchesPerDayInput('6');
    } else if (preset === 'lookup_gold4') {
      setCurrentRpInput('1975');
      setSelectedTargetMode('platinum-1');
      setCustomTargetRpInput('2100');
      setAvgRpPerMatchInput('25');
      setAvgMinutesPerMatchInput('12');
      setMatchesPerDayInput('6');
    } else {
      setCurrentRpInput('3199');
      setSelectedTargetMode('heroic');
      setCustomTargetRpInput('3200');
      setAvgRpPerMatchInput('22');
      setAvgMinutesPerMatchInput('12');
      setMatchesPerDayInput('6');
    }
  };

  const handleCopy = async () => {
    const targetTierLabel =
      selectedTargetMode === 'custom'
        ? `Custom (${result.targetRp.toLocaleString('en-US')} RP)`
        : `${result.targetLookup.currentTier?.label || 'Target'} (${result.targetRp.toLocaleString('en-US')} RP)`;

    const lines = [
      'Free Fire & Free Fire MAX — BR Ranked Push Plan',
      `Current RP: ${result.lookup.currentRp.toLocaleString('en-US')} RP (${result.lookup.statusLabel})`,
      `Target: ${targetTierLabel}`,
      `RP Needed: ${result.rpNeeded.toLocaleString('en-US')} RP`,
      `User Avg RP/Match: +${result.avgRpPerMatch} | Avg Match Duration: ${result.avgMinutesPerMatch} min`,
      `Matches Needed: ${result.matchesNeeded !== null ? result.matchesNeeded.toLocaleString('en-US') : 'Enter +RP > 0'}`,
      result.estimatedMinutes !== null && result.estimatedHours !== null
        ? `Estimated Playtime: ${Math.round(result.estimatedMinutes)} min (${result.estimatedHours.toFixed(1)} hours)`
        : '',
    ].filter(Boolean);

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
      {/* Header & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Trophy className="w-4 h-4" />
            <span>
              §14 BR Ranked Sub-Tier Floors (Bronze I 1,000 → Master 6,000+)
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Look up your current BR Ranked division and calculate exact matches &amp;
            hours using your own average RP per match.
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyPreset('diamond2_to_heroic')}
          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Check</span>
        </button>
      </div>

      {/* Quick §14 Worked Check Loaders */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => applyPreset('diamond2_to_heroic')}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--primary-light)] transition-colors cursor-pointer"
        >
          2,850 → Heroic (+22 RP)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('push_to_master')}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] transition-colors cursor-pointer"
        >
          5,400 → Master (+18 RP)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('lookup_gold4')}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] transition-colors cursor-pointer"
        >
          Lookup: 1,975 RP (Gold IV)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('lookup_3199')}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] transition-colors cursor-pointer"
        >
          Lookup: 3,199 RP (−1 to Heroic)
        </button>
      </div>

      {/* Input Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Current Rank Points (RP)
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={currentRpInput}
            onChange={(e) => setCurrentRpInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--accent)] font-mono block">
            {result.lookup.currentTier?.label ?? 'Below Bronze I'}
          </span>
        </label>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <label className="text-xs font-semibold text-[var(--text-soft)] block">
            Target BR Tier / RP
            <select
              value={selectedTargetMode}
              onChange={(e) => setSelectedTargetMode(e.target.value)}
              className="mt-1.5 w-full field px-3 py-2 text-xs font-semibold text-white focus:outline-none cursor-pointer"
            >
              {FREE_FIRE_BR_RANK_TIERS.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {tier.label} ({tier.floorRp.toLocaleString('en-US')} RP)
                </option>
              ))}
              <option value="custom">Custom RP Goal…</option>
            </select>
          </label>
          {selectedTargetMode === 'custom' ? (
            <input
              type="number"
              min={0}
              step={25}
              value={customTargetRpInput}
              onChange={(e) => setCustomTargetRpInput(e.target.value)}
              aria-label="Custom Target RP"
              className="w-full field px-3 py-1.5 text-xs font-mono font-bold text-white focus:outline-none mt-1"
            />
          ) : (
            <span className="text-[11px] text-[var(--muted)] block">
              Floor: {effectiveTargetRp.toLocaleString('en-US')} RP
            </span>
          )}
        </div>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Your Avg RP / Match
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={avgRpPerMatchInput}
            onChange={(e) => setAvgRpPerMatchInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            User-entered (no public formula exists)
          </span>
        </label>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-xs font-semibold text-[var(--text-soft)] block mb-1">
                Min / Match
              </span>
              <input
                type="number"
                min={1}
                step={1}
                value={avgMinutesPerMatchInput}
                onChange={(e) => setAvgMinutesPerMatchInput(e.target.value)}
                className="w-full field px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[var(--text-soft)] block mb-1">
                Matches / Day
              </span>
              <input
                type="number"
                min={1}
                step={1}
                value={matchesPerDayInput}
                onChange={(e) => setMatchesPerDayInput(e.target.value)}
                className="w-full field px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none"
              />
            </label>
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            Used for hours &amp; days pace estimate
          </span>
        </div>
      </div>

      {/* Live Tier Lookup Banner */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Compass className="w-4 h-4 text-[var(--primary-light)]" />
            <span>
              Live Tier Lookup ({result.lookup.currentRp.toLocaleString('en-US')} RP):{' '}
              <span className="text-[var(--accent)]">{result.lookup.statusLabel}</span>
            </span>
          </div>
          {result.lookup.currentTier && (
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Division Span: {result.lookup.currentTier.spanLabel}
            </span>
          )}
        </div>
        <div className="w-full h-2 rounded-full bg-[var(--surface-raised)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-all"
            style={{ width: `${result.lookup.progressWithinTierPct.toFixed(1)}%` }}
          />
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg)] border border-[rgba(139,92,246,0.4)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary-light)] block">
            RP Needed
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.rpNeeded.toLocaleString('en-US')}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.alreadyAtTarget
              ? 'Target already reached!'
              : `${result.targetRp.toLocaleString('en-US')} − ${result.lookup.currentRp.toLocaleString('en-US')} RP`}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] block">
            Matches Needed
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.matchesNeeded !== null
              ? result.matchesNeeded.toLocaleString('en-US')
              : '—'}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.avgRpPerMatch > 0
              ? `ceil(${result.rpNeeded} ÷ ${result.avgRpPerMatch})`
              : 'Enter Avg RP/match > 0'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary-light)] block">
            Estimated Hours
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.estimatedHours !== null
              ? `${result.estimatedHours.toFixed(1)}h`
              : '—'}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.estimatedMinutes !== null
              ? `${Math.round(result.estimatedMinutes).toLocaleString('en-US')} min @ ${result.avgMinutesPerMatch}m/match`
              : 'Requires matches > 0'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] block">
            Pace Estimate
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.estimatedDays !== null
              ? `${result.estimatedDays.toFixed(1)}d`
              : '—'}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            @ {result.matchesPerDay} ranked matches / day
          </span>
        </div>
      </div>

      {/* Grandmaster Leaderboard Gate & No-Formula Disclosures */}
      <div className="bg-[rgba(245,158,11,0.08)] border border-amber-500/35 rounded-2xl p-4 space-y-2 text-xs">
        <div className="flex items-start gap-2.5 text-amber-200">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>Grandmaster Gate (Live Leaderboard Only):</strong>{' '}
            {FREE_FIRE_RANK_NOTES.grandmasterGateNote}
          </div>
        </div>
        <div className="flex items-start gap-2.5 text-[var(--text-soft)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>{FREE_FIRE_RANK_NOTES.noPublicFormulaNote}</div>
        </div>
      </div>

      {/* Intermediate Division Milestones along the Push */}
      {result.intermediateSteps.length > 0 && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3 overflow-x-auto">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <Clock className="w-4 h-4 text-[var(--primary-light)]" />
              <span>Milestones Along Your Push</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Plan</span>
                </>
              )}
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[10px] font-mono uppercase text-[var(--muted)]">
                <th className="py-2 pr-3">Division</th>
                <th className="py-2 pr-3">Floor RP</th>
                <th className="py-2 pr-3">RP Needed</th>
                <th className="py-2 pr-3">Matches</th>
                <th className="py-2 text-right">Est. Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60 font-mono">
              {result.intermediateSteps.map((step) => (
                <tr key={step.tier.id}>
                  <td className="py-2 pr-3 font-bold text-white font-sans">
                    {step.tier.label}
                  </td>
                  <td className="py-2 pr-3 text-[var(--text-soft)]">
                    {step.tier.floorRp.toLocaleString('en-US')}
                  </td>
                  <td className="py-2 pr-3 text-[var(--primary-light)]">
                    +{step.rpNeeded.toLocaleString('en-US')}
                  </td>
                  <td className="py-2 pr-3 text-white">
                    {step.matchesNeeded !== null ? step.matchesNeeded : '—'}
                  </td>
                  <td className="py-2 text-right text-[var(--accent)]">
                    {step.estimatedMinutes !== null && step.estimatedHours !== null
                      ? `${Math.round(step.estimatedMinutes)}m (${step.estimatedHours.toFixed(1)}h)`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Full Verified BR Ranked Sub-Tier Floors Table (§14) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3 overflow-x-auto">
        <div className="space-y-1">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Verified BR Ranked Tier Floors (§14 — 3 Sources in Exact Agreement)
          </h3>
          <p className="text-[11px] text-[var(--muted)]">
            {FREE_FIRE_RANK_NOTES.floorAgreementNote}
          </p>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] text-[10px] font-mono uppercase text-[var(--muted)]">
              <th className="py-2 pr-3">Tier / Division</th>
              <th className="py-2 pr-3">Verified Floor</th>
              <th className="py-2 pr-3">RP Span</th>
              <th className="py-2">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/60">
            {FREE_FIRE_BR_RANK_TIERS.map((tier) => {
              const isCurrent = result.lookup.currentTier?.id === tier.id;
              const isTarget = selectedTargetMode === tier.id;
              return (
                <tr
                  key={tier.id}
                  className={
                    isCurrent
                      ? 'bg-[rgba(34,211,238,0.12)]'
                      : isTarget
                      ? 'bg-[rgba(139,92,246,0.12)]'
                      : ''
                  }
                >
                  <td className="py-2 pr-3 font-bold text-white whitespace-nowrap">
                    {tier.label}{' '}
                    {isCurrent && (
                      <span className="ml-1 text-[10px] font-mono text-[var(--accent)]">
                        [You]
                      </span>
                    )}
                    {isTarget && (
                      <span className="ml-1 text-[10px] font-mono text-[var(--primary-light)]">
                        [Goal]
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-3 font-mono text-[var(--primary-light)] font-bold">
                    {tier.floorRp.toLocaleString('en-US')} RP
                  </td>
                  <td className="py-2 pr-3 font-mono text-[var(--text-soft)]">
                    {tier.spanLabel}
                  </td>
                  <td className="py-2 text-[var(--muted)]">{tier.notes}</td>
                </tr>
              );
            })}
            <tr className="bg-amber-950/20">
              <td className="py-2 pr-3 font-bold text-amber-300">Grandmaster</td>
              <td className="py-2 pr-3 font-mono font-bold text-amber-300">
                Top 300 in Region
              </td>
              <td className="py-2 pr-3 font-mono text-amber-200">
                Live Leaderboard Cutoff
              </td>
              <td className="py-2 text-amber-200">
                No fixed RP floor — live regional Top 300 leaderboard gate only.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
