/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Clock,
  Copy,
  Info,
  RotateCcw,
  Shield,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CS2_COMPETITIVE_SKILL_GROUPS,
  CS2_PREMIER_BANDS,
  CS2_PREMIER_FACTS,
  calculateCs2PremierClimb,
  getNextBoundaryTargets,
} from '../../data/cs2PremierRatingData';

interface PremierPreset {
  id: string;
  label: string;
  currentRating: number;
  targetRating: number;
  avgGain: number;
  avgLoss: number;
  winRate: number;
  matchMinutes: number;
}

const PREMIER_PRESETS: PremierPreset[] = [
  {
    id: 'w1-2-climb',
    label: '8,450 → 10,000 (+110 / −90 · 55% WR)',
    currentRating: 8450,
    targetRating: 10000,
    avgGain: 110,
    avgLoss: 90,
    winRate: 55,
    matchMinutes: 35,
  },
  {
    id: 'w3-breakeven',
    label: 'Break-Even Test (+120 / −80 → 40.0%)',
    currentRating: 12000,
    targetRating: 15000,
    avgGain: 120,
    avgLoss: 80,
    winRate: 50,
    matchMinutes: 35,
  },
  {
    id: 'w5-nonclimbing',
    label: 'Net ≤ 0 Test (+100 / −100 · 45% WR)',
    currentRating: 8450,
    targetRating: 10000,
    avgGain: 100,
    avgLoss: 100,
    winRate: 45,
    matchMinutes: 35,
  },
  {
    id: 'pink-push',
    label: '16,500 → 20,000 (+125 / −100 · 56% WR)',
    currentRating: 16500,
    targetRating: 20000,
    avgGain: 125,
    avgLoss: 100,
    winRate: 56,
    matchMinutes: 35,
  },
];

export default function Cs2PremierRatingPlanner() {
  const [currentRatingInput, setCurrentRatingInput] = useState<string>('8450');
  const [targetRatingInput, setTargetRatingInput] = useState<string>('10000');
  const [avgGainInput, setAvgGainInput] = useState<string>('110');
  const [avgLossInput, setAvgLossInput] = useState<string>('90');
  const [winRateInput, setWinRateInput] = useState<string>('55');
  const [matchMinutesInput, setMatchMinutesInput] = useState<string>('35');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedCurrent = useMemo(() => {
    const val = parseInt(currentRatingInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(50000, val);
  }, [currentRatingInput]);

  const parsedTarget = useMemo(() => {
    const val = parseInt(targetRatingInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(50000, val);
  }, [targetRatingInput]);

  const parsedGain = useMemo(() => {
    const val = parseFloat(avgGainInput);
    if (!Number.isFinite(val) || val <= 0) return 1;
    return Math.min(2000, val);
  }, [avgGainInput]);

  const parsedLoss = useMemo(() => {
    const val = parseFloat(avgLossInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(2000, val);
  }, [avgLossInput]);

  const parsedWinRate = useMemo(() => {
    const val = parseFloat(winRateInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(100, val);
  }, [winRateInput]);

  const parsedMinutes = useMemo(() => {
    const val = parseFloat(matchMinutesInput);
    if (!Number.isFinite(val) || val < 5) return CS2_PREMIER_FACTS.defaultMatchMinutes;
    return Math.min(120, val);
  }, [matchMinutesInput]);

  const result = useMemo(
    () =>
      calculateCs2PremierClimb({
        currentRating: parsedCurrent,
        targetRating: parsedTarget,
        avgGainPerWin: parsedGain,
        avgLossPerDefeat: parsedLoss,
        winRatePct: parsedWinRate,
        matchMinutes: parsedMinutes,
      }),
    [
      parsedCurrent,
      parsedTarget,
      parsedGain,
      parsedLoss,
      parsedWinRate,
      parsedMinutes,
    ]
  );

  const nextBoundaries = useMemo(
    () => getNextBoundaryTargets(parsedCurrent),
    [parsedCurrent]
  );

  const applyPreset = (p: PremierPreset) => {
    setCurrentRatingInput(String(p.currentRating));
    setTargetRatingInput(String(p.targetRating));
    setAvgGainInput(String(p.avgGain));
    setAvgLossInput(String(p.avgLoss));
    setWinRateInput(String(p.winRate));
    setMatchMinutesInput(String(p.matchMinutes));
  };

  const handleReset = () => {
    applyPreset(PREMIER_PRESETS[0]);
  };

  const handleCopy = async () => {
    const lines = [
      `CS2 Premier Rating Plan: ${result.currentRating.toLocaleString()} (${result.currentBand.name}) → ${result.targetRating.toLocaleString()} (${result.targetBand.name})`,
      `Points Needed: ${result.pointsNeeded.toLocaleString()}`,
      `User-Entered Projected ±: +${parsedGain} / −${parsedLoss} @ ${parsedWinRate}% Win Rate`,
      `Expected Net Per Match: ${result.netPerMatch >= 0 ? '+' : ''}${result.netPerMatch.toFixed(1)}`,
      `Break-Even Win Rate: ${result.breakEvenWinRatePct.toFixed(1)}%`,
      result.alreadyReached
        ? 'Status: Target rating already reached.'
        : result.isClimbing && result.estimatedMatches !== null && result.estimatedHours !== null
        ? `Estimated Climb: ${result.estimatedMatches} matches (~${result.estimatedHours.toFixed(1)} hours at ${parsedMinutes} min/match) · Wins-only path: ${result.winsOnlyMatches} wins`
        : `Status: At this win rate your rating does not climb — you need at least ${result.breakEvenWinRatePct.toFixed(1)}% wins.`,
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Award className="w-4 h-4 shrink-0" />
            <span>5,000-Point Colour Bands · User-Input ± Rating Delta · Break-Even Math</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Premier Rating Planner
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Transparency Notice: Valve Never Publishes Rating Formula */}
      <div className="p-3.5 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-start gap-2.5 text-xs">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-0.5 text-[var(--text-soft)]">
          <span className="font-bold text-[var(--text)]">
            Copy your in-game ± numbers directly from Premier pre-match preview:
          </span>{' '}
          Valve has never published the CS Rating formula, so this planner never guesses or predicts your point gain/loss. Enter the projected win gain and defeat loss shown by CS2 before your matches.
        </div>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Scenarios &amp; Worked Checks</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {PREMIER_PRESETS.map((p) => {
            const isActive =
              parsedCurrent === p.currentRating &&
              parsedTarget === p.targetRating &&
              parsedGain === p.avgGain &&
              parsedLoss === p.avgLoss &&
              parsedWinRate === p.winRate;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--accent)] font-semibold shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Inputs & Outputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider pb-2 border-b border-[var(--border)]">
            Rating &amp; Match Inputs
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Current CS Rating */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>Current CS Rating</span>
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]"
                  style={{ color: result.currentBand.hex }}
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: result.currentBand.hex }}
                  />
                  {result.currentBand.name}
                </span>
              </label>
              <input
                type="number"
                min="0"
                max="50000"
                step="50"
                value={currentRatingInput}
                onChange={(e) => setCurrentRatingInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="8450"
              />
            </div>

            {/* Target CS Rating */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>Target CS Rating</span>
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]"
                  style={{ color: result.targetBand.hex }}
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: result.targetBand.hex }}
                  />
                  {result.targetBand.name}
                </span>
              </label>
              <input
                type="number"
                min="0"
                max="50000"
                step="50"
                value={targetRatingInput}
                onChange={(e) => setTargetRatingInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="10000"
              />
            </div>
          </div>

          {/* Quick-Pick Target Colour-Band Boundaries */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[var(--text-muted)]">
              Quick-Pick Next Colour-Band Boundaries
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nextBoundaries.length > 0 ? (
                nextBoundaries.map((nb) => (
                  <button
                    key={nb.band.id}
                    type="button"
                    onClick={() => setTargetRatingInput(String(nb.targetRating))}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono transition-all cursor-pointer ${
                      parsedTarget === nb.targetRating
                        ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-bold'
                        : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                      style={{ backgroundColor: nb.band.hex }}
                    />
                    <span>
                      {nb.targetRating.toLocaleString()} ({nb.band.name})
                    </span>
                  </button>
                ))
              ) : (
                <span className="text-[11px] text-amber-300 font-mono">
                  Already in top Gold band (30,000+) — enter any custom rating target above.
                </span>
              )}
            </div>
          </div>

          {/* User-Input Gain & Loss */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[var(--border)]">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>Average Gain per Win (+)</span>
                <span className="text-[10px] font-mono text-emerald-400">User Input</span>
              </label>
              <input
                type="number"
                min="1"
                max="2000"
                step="5"
                value={avgGainInput}
                onChange={(e) => setAvgGainInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-emerald-300 focus:outline-none focus:border-[var(--accent)]"
                placeholder="110"
              />
              <p className="text-[10px] text-[var(--text-muted)]">
                Positive points shown in-game before match start (e.g. +110).
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center justify-between">
                <span>Average Loss per Defeat (−)</span>
                <span className="text-[10px] font-mono text-rose-400">Enter Positive #</span>
              </label>
              <input
                type="number"
                min="0"
                max="2000"
                step="5"
                value={avgLossInput}
                onChange={(e) => setAvgLossInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-rose-300 focus:outline-none focus:border-[var(--accent)]"
                placeholder="90"
              />
              <p className="text-[10px] text-[var(--text-muted)]">
                Loss magnitude entered as a positive number (e.g. 90 for −90).
              </p>
            </div>
          </div>

          {/* Win Rate % & Average Match Length */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[var(--text)]">Expected Win Rate (%)</label>
                <span className="font-mono font-bold text-[var(--accent)]">
                  {parsedWinRate.toFixed(1).replace(/\.0$/, '')}%
                </span>
              </div>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={winRateInput}
                onChange={(e) => setWinRateInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="55"
              />
              <input
                type="range"
                min="10"
                max="90"
                step="1"
                value={Math.max(10, Math.min(90, parsedWinRate))}
                onChange={(e) => setWinRateInput(e.target.value)}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[var(--text)]">Avg Match Length (min)</label>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">Default 35 min</span>
              </div>
              <input
                type="number"
                min="5"
                max="120"
                step="1"
                value={matchMinutesInput}
                onChange={(e) => setMatchMinutesInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="35"
              />
              <div className="flex items-center gap-1.5 pt-1">
                {[30, 35, 40, 45].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setMatchMinutesInput(String(mins))}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer ${
                      parsedMinutes === mins
                        ? 'bg-[var(--accent)] text-white font-bold'
                        : 'bg-[var(--surface-raised)] text-[var(--text-soft)] hover:bg-[var(--border)]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Outputs */}
        <div className="lg:col-span-6 space-y-4">
          {/* Current vs Target Band Swatch Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Current Band
              </span>
              <div className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-lg border border-white/20 shrink-0 shadow-inner"
                  style={{ backgroundColor: result.currentBand.hex }}
                  title={`${result.currentBand.name} (${result.currentBand.hex})`}
                />
                <div>
                  <div className="text-lg font-black text-[var(--text)]">
                    {result.currentBand.name}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {result.currentBand.hex} · {result.currentRating.toLocaleString()} pts
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Target Band
              </span>
              <div className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-lg border border-white/20 shrink-0 shadow-inner"
                  style={{ backgroundColor: result.targetBand.hex }}
                  title={`${result.targetBand.name} (${result.targetBand.hex})`}
                />
                <div>
                  <div className="text-lg font-black text-[var(--text)]">
                    {result.targetBand.name}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {result.targetBand.hex} · {result.targetRating.toLocaleString()} pts
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Climb Result Card */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Points Needed to Target
                </span>
                <div className="text-3xl font-black font-mono text-[var(--text)]">
                  {result.pointsNeeded.toLocaleString()} points needed
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Net / Match
                </span>
                <span
                  className={`text-2xl font-black font-mono ${
                    result.netPerMatch > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {result.netPerMatch >= 0 ? '+' : ''}
                  {result.netPerMatch.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Conditional Climb Result OR Non-Climbing Warning */}
            {result.alreadyReached ? (
              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-semibold">
                Target rating ({result.targetRating.toLocaleString()}) is already reached at your current rating ({result.currentRating.toLocaleString()}).
              </div>
            ) : !result.isClimbing ? (
              <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Rating Not Climbing</span>
                </div>
                <p className="text-xs text-rose-200 leading-relaxed">
                  At this win rate your rating does not climb — you need at least{' '}
                  <strong className="font-mono text-white">
                    {result.breakEvenWinRatePct.toFixed(1)}%
                  </strong>{' '}
                  wins.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-[var(--accent)]" />
                    <span>Estimated Matches</span>
                  </div>
                  <div className="text-2xl font-black font-mono text-[var(--text)]">
                    {result.estimatedMatches} matches
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    At {parsedWinRate}% win rate
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    <span>Estimated Hours</span>
                  </div>
                  <div className="text-2xl font-black font-mono text-emerald-300">
                    {result.estimatedHours?.toFixed(1)} hours
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    At {parsedMinutes} min / match
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Wins-Only Path
                  </div>
                  <div className="text-2xl font-black font-mono text-amber-300">
                    {result.winsOnlyMatches} wins
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    If every match is won
                  </div>
                </div>
              </div>
            )}

            {/* Break-Even Win Rate Bar */}
            <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-[var(--text-muted)]">Break-Even Win Rate for +{parsedGain} / −{parsedLoss}: </span>
                <strong className="font-mono text-[var(--text)]">
                  {result.breakEvenWinRatePct.toFixed(1)}%
                </strong>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                loss ÷ (gain + loss)
              </span>
            </div>

            {result.crossesColorBoundary && (
              <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                Crosses {result.boundariesCrossedCount} colour boundary
                {result.boundariesCrossedCount > 1 ? ' thresholds' : ' threshold'} — promotion matches trigger when crossing 5,000-point colour boundaries.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visual 7-Band Colour Ladder */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              CS2 Premier Colour Band Ladder (5,000-Point Tiers)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Colour names are community names (Valve displays numeric ratings and colours without naming tiers).
            </p>
          </div>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">
            10 Premier wins required to reveal initial rating
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {CS2_PREMIER_BANDS.map((band) => {
            const isCurrent = band.id === result.currentBand.id;
            const isTarget = band.id === result.targetBand.id;
            return (
              <div
                key={band.id}
                className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                  isCurrent && isTarget
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] ring-1 ring-[var(--accent)]'
                    : isCurrent
                    ? 'bg-[var(--surface-raised)] border-emerald-400/70'
                    : isTarget
                    ? 'bg-[var(--surface-raised)] border-[var(--accent)]'
                    : 'bg-[var(--surface-raised)]/50 border-[var(--border)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-4 h-4 rounded shrink-0 border border-white/25"
                    style={{ backgroundColor: band.hex }}
                  />
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    {band.hex}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--text)]">{band.name}</div>
                  <div className="text-[11px] font-mono text-[var(--text-soft)]">
                    {band.rangeLabel}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 min-h-[18px]">
                  {isCurrent && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                      Current
                    </span>
                  )}
                  {isTarget && (
                    <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[9px] font-bold">
                      Target
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified Premier & Competitive Mode Reference Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
            <Info className="w-4 h-4 text-[var(--accent)]" />
            <span>Verified Premier Rating Mechanics (§6 Reference)</span>
          </div>
          <ul className="space-y-1.5 list-disc pl-5 text-[11px]">
            <li>
              <strong className="text-[var(--text)]">10-Win Calibration:</strong> Your CS Rating remains hidden until you earn 10 Premier wins in a season (lowest calibrated ratings sit around 1,000).
            </li>
            <li>
              <strong className="text-[var(--text)]">Promotion / Relegation Matches:</strong> Special boundary games occur only at 5,000-point colour thresholds (5k, 10k, 15k, 20k, 25k, 30k).
            </li>
            <li>
              <strong className="text-[var(--text)]">Formulas Used:</strong> Expected net = WinRate × Gain − (1 − WinRate) × Loss. Matches = ceil(Points ÷ Net) when Net &gt; 0. Break-even WR = Loss ÷ (Gain + Loss).
            </li>
          </ul>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <span>Competitive Mode Skill Groups (Reference Only — No Predictor)</span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Per-map Competitive matchmaking uses the 18 classic CS skill groups below and displays no numeric progress bar, so there is deliberately no Competitive rating calculator:
          </p>
          <div className="flex flex-wrap gap-1">
            {CS2_COMPETITIVE_SKILL_GROUPS.map((group) => (
              <span
                key={group}
                className="px-2 py-0.5 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-[10px] text-[var(--text-soft)]"
              >
                {group}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
