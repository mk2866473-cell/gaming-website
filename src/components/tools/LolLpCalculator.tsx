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
  Trophy,
} from 'lucide-react';
import {
  LOL_APEX_FLOORS_S3_2026,
  LOL_APEX_REGIONAL_SEATS,
  LOL_DIVISIONS,
  LOL_RANKED_SYSTEM_FACTS,
  LOL_RANKED_TIERS,
  LolDivisionId,
  LolTierId,
  calculateLolLpClimb,
  getTierMeta,
} from '../../data/lolRankData';

export default function LolLpCalculator() {
  const [currentTier, setCurrentTier] = useState<LolTierId>('gold');
  const [currentDivision, setCurrentDivision] = useState<LolDivisionId>('II');
  const [currentLpInput, setCurrentLpInput] = useState<string>('50');

  const [targetTier, setTargetTier] = useState<LolTierId>('platinum');
  const [targetDivision, setTargetDivision] = useState<LolDivisionId>('IV');
  const [targetApexLpInput, setTargetApexLpInput] = useState<string>('0');
  const [apexRegionType, setApexRegionType] = useState<'reset' | 'other'>('reset');

  const [avgGainInput, setAvgGainInput] = useState<string>('20');
  const [avgLossInput, setAvgLossInput] = useState<string>('20');
  const [winRateInput, setWinRateInput] = useState<string>('55');
  const [gameLengthInput, setGameLengthInput] = useState<string>('30');
  const [copied, setCopied] = useState<boolean>(false);

  const currentMeta = getTierMeta(currentTier);
  const targetMeta = getTierMeta(targetTier);

  const handleTargetTierChange = (nextTier: LolTierId) => {
    setTargetTier(nextTier);
    if (nextTier === 'master') {
      setTargetApexLpInput('0');
    } else if (nextTier === 'grandmaster') {
      setTargetApexLpInput(apexRegionType === 'reset' ? '400' : '200');
    } else if (nextTier === 'challenger') {
      setTargetApexLpInput(apexRegionType === 'reset' ? '800' : '500');
    }
  };

  const handleRegionTypeToggle = (type: 'reset' | 'other') => {
    setApexRegionType(type);
    if (targetTier === 'grandmaster') {
      setTargetApexLpInput(type === 'reset' ? '400' : '200');
    } else if (targetTier === 'challenger') {
      setTargetApexLpInput(type === 'reset' ? '800' : '500');
    }
  };

  const handleReset = () => {
    setCurrentTier('gold');
    setCurrentDivision('II');
    setCurrentLpInput('50');
    setTargetTier('platinum');
    setTargetDivision('IV');
    setTargetApexLpInput('0');
    setApexRegionType('reset');
    setAvgGainInput('20');
    setAvgLossInput('20');
    setWinRateInput('55');
    setGameLengthInput('30');
  };

  const parsedCurrentLp = useMemo(() => {
    const val = parseInt(currentLpInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return currentMeta.hasDivisions ? Math.min(100, val) : Math.min(3000, val);
  }, [currentLpInput, currentMeta.hasDivisions]);

  const parsedTargetLp = useMemo(() => {
    if (targetMeta.hasDivisions) return 0;
    const val = parseInt(targetApexLpInput, 10);
    if (!Number.isFinite(val) || val < 0) {
      if (targetTier === 'grandmaster') return apexRegionType === 'reset' ? 400 : 200;
      if (targetTier === 'challenger') return apexRegionType === 'reset' ? 800 : 500;
      return 0;
    }
    return Math.min(3000, val);
  }, [targetApexLpInput, targetMeta.hasDivisions, targetTier, apexRegionType]);

  const parsedGain = useMemo(() => {
    const val = parseFloat(avgGainInput);
    if (!Number.isFinite(val) || val <= 0) return 20;
    return Math.min(100, val);
  }, [avgGainInput]);

  const parsedLoss = useMemo(() => {
    const val = parseFloat(avgLossInput);
    if (!Number.isFinite(val) || val <= 0) return 20;
    return Math.min(100, val);
  }, [avgLossInput]);

  const parsedWinRate = useMemo(() => {
    const val = parseFloat(winRateInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(100, val);
  }, [winRateInput]);

  const parsedGameLength = useMemo(() => {
    const val = parseFloat(gameLengthInput);
    if (!Number.isFinite(val) || val < 5) return 30;
    return Math.min(120, val);
  }, [gameLengthInput]);

  const result = useMemo(
    () =>
      calculateLolLpClimb({
        current: {
          tier: currentTier,
          division: currentDivision,
          lp: parsedCurrentLp,
        },
        target: {
          tier: targetTier,
          division: targetDivision,
          lp: parsedTargetLp,
        },
        avgGainPerWin: parsedGain,
        avgLossPerDefeat: parsedLoss,
        winRatePct: parsedWinRate,
        avgGameLengthMin: parsedGameLength,
      }),
    [
      currentTier,
      currentDivision,
      parsedCurrentLp,
      targetTier,
      targetDivision,
      parsedTargetLp,
      parsedGain,
      parsedLoss,
      parsedWinRate,
      parsedGameLength,
    ]
  );

  const handleCopy = async () => {
    const lines = [
      `League of Legends LP Climb: ${result.currentLabel} → ${result.targetLabel}`,
      `Net LP Needed: ${result.netLpNeeded.toLocaleString()} LP`,
      `Net LP per Game: ${result.netLpPerGame >= 0 ? '+' : ''}${result.netLpPerGame} LP (+${parsedGain}W / -${parsedLoss}L at ${parsedWinRate}% WR)`,
      result.alreadyReached
        ? 'Status: Already at or above target rank (0 games needed)'
        : result.isReachable && result.gamesNeeded !== null && result.estimatedHours !== null
        ? `Estimated Climb: ${result.gamesNeeded} games (~${result.estimatedHours} hours at ${parsedGameLength} min/game)`
        : `Unreachable at ${parsedWinRate}% win rate (Break-even Win Rate: ${result.breakEvenWinRatePct}%)`,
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
            <Trophy className="w-4 h-4 shrink-0" />
            <span>Ranked Climb Calculator · Season 3 2026 Structure (§2)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends LP Calculator — Games to Target Rank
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

      {/* Rank Selection & Pace Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Current & Target Rank */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text)]">Current Rank &amp; LP</div>
            <div className={`grid gap-2.5 ${currentMeta.hasDivisions ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <div>
                <label htmlFor="lol-cur-tier" className="block text-[11px] text-[var(--muted)] mb-1">
                  Tier
                </label>
                <select
                  id="lol-cur-tier"
                  value={currentTier}
                  onChange={(e) => setCurrentTier(e.target.value as LolTierId)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                >
                  {LOL_RANKED_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {currentMeta.hasDivisions && (
                <div>
                  <label htmlFor="lol-cur-div" className="block text-[11px] text-[var(--muted)] mb-1">
                    Division
                  </label>
                  <select
                    id="lol-cur-div"
                    value={currentDivision}
                    onChange={(e) => setCurrentDivision(e.target.value as LolDivisionId)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    {LOL_DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="lol-cur-lp" className="block text-[11px] text-[var(--muted)] mb-1">
                  Current LP
                </label>
                <input
                  id="lol-cur-lp"
                  type="number"
                  min={0}
                  max={currentMeta.hasDivisions ? 100 : 3000}
                  value={currentLpInput}
                  onChange={(e) => setCurrentLpInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border)] space-y-2">
            <div className="text-xs font-bold text-[var(--text)]">Target Rank</div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="lol-tgt-tier" className="block text-[11px] text-[var(--muted)] mb-1">
                  Target Tier
                </label>
                <select
                  id="lol-tgt-tier"
                  value={targetTier}
                  onChange={(e) => handleTargetTierChange(e.target.value as LolTierId)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                >
                  {LOL_RANKED_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {targetMeta.hasDivisions ? (
                <div>
                  <label htmlFor="lol-tgt-div" className="block text-[11px] text-[var(--muted)] mb-1">
                    Target Division
                  </label>
                  <select
                    id="lol-tgt-div"
                    value={targetDivision}
                    onChange={(e) => setTargetDivision(e.target.value as LolDivisionId)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    {LOL_DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label htmlFor="lol-tgt-lp" className="block text-[11px] text-[var(--muted)] mb-1">
                    Target {targetMeta.name} LP (Season 3 2026)
                  </label>
                  <input
                    id="lol-tgt-lp"
                    type="number"
                    min={0}
                    max={3000}
                    value={targetApexLpInput}
                    onChange={(e) => setTargetApexLpInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                  />
                  {(targetTier === 'grandmaster' || targetTier === 'challenger') && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[10px] text-[var(--muted)]">Region Floor:</span>
                      <button
                        type="button"
                        onClick={() => handleRegionTypeToggle('reset')}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                          apexRegionType === 'reset'
                            ? 'bg-[var(--primary)] text-white'
                            : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
                        }`}
                      >
                        Reset Regions ({targetTier === 'grandmaster' ? '400' : '800'} LP)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRegionTypeToggle('other')}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                          apexRegionType === 'other'
                            ? 'bg-[var(--primary)] text-white'
                            : 'bg-[var(--surface)] text-[var(--text-soft)] border border-[var(--border)]'
                        }`}
                      >
                        Other Regions ({targetTier === 'grandmaster' ? '200' : '500'} LP)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {targetMeta.isApex && (
              <p className="text-[11px] text-[var(--muted)]">
                {targetTier === 'grandmaster'
                  ? 'Grandmaster floor: 400 LP in reset regions (NA/EUW/KR/SEA/VN) or 200 LP in other regions (BR/EUNE/TR/LATAM/TW/JP/RU/OCE/ME) AND above the region’s lowest GM.'
                  : targetTier === 'challenger'
                  ? 'Challenger floor: 800 LP in reset regions (NA/EUW/KR/SEA/VN) or 500 LP in other regions (BR/EUNE/TR/LATAM/TW/JP/RU/OCE/ME) AND above the region’s lowest Challenger.'
                  : 'Master starts at 0 LP upon reaching 100 LP in Diamond I.'}
              </p>
            )}
          </div>
        </div>

        {/* User-Entered Gain, Loss, Win Rate, Game Length */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--text)]">
              Your Average LP &amp; Win Rate
            </span>
            <span className="text-[11px] text-[var(--muted)]">
              User-entered (MMR is hidden)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lol-lp-gain" className="block text-[11px] text-[var(--muted)] mb-1">
                Avg LP Gain per Win (+)
              </label>
              <input
                id="lol-lp-gain"
                type="number"
                min={1}
                max={100}
                value={avgGainInput}
                onChange={(e) => setAvgGainInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-emerald-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-lp-loss" className="block text-[11px] text-[var(--muted)] mb-1">
                Avg LP Loss per Defeat (−)
              </label>
              <input
                id="lol-lp-loss"
                type="number"
                min={1}
                max={100}
                value={avgLossInput}
                onChange={(e) => setAvgLossInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-rose-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-win-rate" className="block text-[11px] text-[var(--muted)] mb-1">
                Win Rate (%)
              </label>
              <input
                id="lol-win-rate"
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={winRateInput}
                onChange={(e) => setWinRateInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-game-len" className="block text-[11px] text-[var(--muted)] mb-1">
                Avg Game Length (min)
              </label>
              <input
                id="lol-game-len"
                type="number"
                min={5}
                max={120}
                value={gameLengthInput}
                onChange={(e) => setGameLengthInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {LOL_RANKED_SYSTEM_FACTS.mmrDisclaimer}
          </p>
        </div>
      </div>

      {/* Unreachable Warning State */}
      {!result.alreadyReached && !result.isReachable && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-sm font-bold text-rose-300">
              Target unreachable at current win rate ({parsedWinRate}%)
            </div>
            <p className="text-xs text-[var(--text-soft)]">
              At +{parsedGain} / −{parsedLoss} LP and {parsedWinRate}% win rate, net LP per game is{' '}
              <strong className="font-mono text-[var(--text)] tabular-nums">
                {result.netLpPerGame >= 0 ? `+${result.netLpPerGame}` : result.netLpPerGame} LP/game
              </strong>
              . Break-even win rate ={' '}
              <strong className="font-mono text-[var(--accent)] tabular-nums">
                {result.breakEvenWinRatePct}%
              </strong>{' '}
              ({parsedLoss} / ({parsedGain} + {parsedLoss}) × 100) — you need strictly higher than{' '}
              {result.breakEvenWinRatePct}% win rate to climb.
            </p>
          </div>
        </div>
      )}

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Games Needed
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.alreadyReached
              ? '0 Games'
              : result.isReachable && result.gamesNeeded !== null
              ? `${result.gamesNeeded.toLocaleString()} Games`
              : 'Unreachable'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.alreadyReached
              ? 'Already at or above target'
              : result.isReachable
              ? `ceil(${result.netLpNeeded} / ${result.netLpPerGame})`
              : `Break-even WR: ${result.breakEvenWinRatePct}%`}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Net LP Needed
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.netLpNeeded.toLocaleString()} LP
          </div>
          <div className="text-xs text-[var(--muted)] truncate">
            {result.currentLabel} → {result.targetLabel}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Net LP per Game
          </div>
          <div
            className={`text-2xl font-bold font-mono tabular-nums ${
              result.netLpPerGame > 0
                ? 'text-emerald-400'
                : result.netLpPerGame === 0
                ? 'text-amber-400'
                : 'text-rose-400'
            }`}
          >
            {result.netLpPerGame > 0 ? `+${result.netLpPerGame}` : result.netLpPerGame} LP
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Break-even win rate: {result.breakEvenWinRatePct}%
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Estimated Play Time
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.estimatedHours !== null ? `${result.estimatedHours.toLocaleString()} hrs` : '—'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.estimatedMinutes !== null
              ? `${result.estimatedMinutes.toLocaleString()} min (${parsedGameLength}m/game)`
              : 'Requires positive net LP/game'}
          </div>
        </div>
      </div>

      {/* Per-Division Step Breakdown Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Per-Division LP Breakdown
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            100 LP per division · LP overflow carries · no promo series
          </span>
        </div>

        {result.divisionSteps.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2.5 px-4 font-semibold">Division Step</th>
                  <th className="py-2.5 px-4 font-semibold text-right">LP Needed</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Cumulative LP</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Est. Games</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {result.divisionSteps.map((step, idx) => (
                  <tr key={`${step.fromLabel}-${idx}`} className="text-[var(--text)]">
                    <td className="py-2.5 px-4 font-mono">
                      {step.fromLabel} → {step.toLabel}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {step.lpNeeded.toLocaleString()} LP
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-[var(--text-soft)] tabular-nums">
                      {step.cumulativeLp.toLocaleString()} LP
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                      {step.gamesAtPace !== null ? `${step.gamesAtPace} games` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-[var(--muted)]">
            Target rank is already at or below your current rank ({result.currentLabel}). Select a
            higher target tier or division to project LP steps.
          </div>
        )}
      </div>

      {/* §2 Apex Floors & Placements Reference (Season 3 2026) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Apex Floors &amp; Demotion Rules (Season 3 2026)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              {LOL_RANKED_SYSTEM_FACTS.apexRefresh}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-3 font-semibold">Apex Tier</th>
                  <th className="py-2 px-3 font-semibold text-right">Reset Regions Floor</th>
                  <th className="py-2 px-3 font-semibold text-right">Other Regions Floor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {LOL_APEX_FLOORS_S3_2026.map((row) => (
                  <tr key={row.tier} className="text-[var(--text)]">
                    <td className="py-2.5 px-3">
                      <div className="font-bold">{row.tier}</div>
                      <div className="text-[11px] text-[var(--muted)] mt-0.5">
                        {row.requirementNote}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums align-top whitespace-nowrap">
                      {row.resetRegionFloorLp} LP
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400 tabular-nums align-top whitespace-nowrap">
                      {row.otherRegionFloorLp} LP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Regional Apex Seats &amp; Season Placement Rules (§2)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              {LOL_RANKED_SYSTEM_FACTS.placements}
            </p>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-2.5 font-semibold">Region Group</th>
                  <th className="py-2 px-2 font-semibold">Type</th>
                  <th className="py-2 px-2 font-semibold text-right">GM Seats</th>
                  <th className="py-2 px-2 font-semibold text-right">Challenger</th>
                  <th className="py-2 px-2.5 font-semibold text-right">Floor (GM/Chall)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {LOL_APEX_REGIONAL_SEATS.map((reg) => (
                  <tr key={reg.regionGroup} className="text-[var(--text)]">
                    <td className="py-2 px-2.5 font-medium">{reg.regionGroup}</td>
                    <td className="py-2 px-2 text-[10px] text-[var(--muted)] whitespace-nowrap">{reg.regionType}</td>
                    <td className="py-2 px-2 text-right font-mono font-bold tabular-nums">
                      {reg.grandmasterSeats}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {reg.challengerSeats}
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono text-[11px] text-emerald-400 tabular-nums whitespace-nowrap">
                      {reg.gmFloorLp} / {reg.challengerFloorLp} LP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              {LOL_RANKED_SYSTEM_FACTS.divisionProgression} {LOL_RANKED_SYSTEM_FACTS.seasonCadence}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
