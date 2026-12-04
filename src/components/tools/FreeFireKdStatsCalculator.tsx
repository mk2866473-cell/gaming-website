/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calculator,
  Check,
  Copy,
  Crosshair,
  Info,
  RotateCcw,
  Target,
} from 'lucide-react';
import { calculateFreeFireKdStats } from '../../data/freeFireStatsSpinRankData';

export default function FreeFireKdStatsCalculator() {
  const [matchesInput, setMatchesInput] = useState<string>('500');
  const [killsInput, setKillsInput] = useState<string>('2150');
  const [deathsInput, setDeathsInput] = useState<string>('480');
  const [booyahsInput, setBooyahsInput] = useState<string>('62');
  const [headshotsInput, setHeadshotsInput] = useState<string>('860');
  const [totalDamageInput, setTotalDamageInput] = useState<string>('645000');
  const [targetKdInput, setTargetKdInput] = useState<string>('5.00');
  const [copied, setCopied] = useState<boolean>(false);

  const parseNonNegInt = (val: string) => {
    const n = parseInt(val, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const parseNonNegFloat = (val: string) => {
    const n = parseFloat(val);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const result = useMemo(
    () =>
      calculateFreeFireKdStats({
        matches: parseNonNegInt(matchesInput),
        kills: parseNonNegInt(killsInput),
        deaths: parseNonNegInt(deathsInput),
        booyahs: parseNonNegInt(booyahsInput),
        headshots: parseNonNegInt(headshotsInput),
        totalDamage: parseNonNegFloat(totalDamageInput),
        targetKd: parseNonNegFloat(targetKdInput),
      }),
    [
      matchesInput,
      killsInput,
      deathsInput,
      booyahsInput,
      headshotsInput,
      totalDamageInput,
      targetKdInput,
    ]
  );

  const loadWorkedCheck = () => {
    setMatchesInput('500');
    setKillsInput('2150');
    setDeathsInput('480');
    setBooyahsInput('62');
    setHeadshotsInput('860');
    setTotalDamageInput('645000');
    setTargetKdInput('5.00');
  };

  const loadZeroDeathsCheck = () => {
    setMatchesInput('12');
    setKillsInput('48');
    setDeathsInput('0');
    setBooyahsInput('12');
    setHeadshotsInput('24');
    setTotalDamageInput('28800');
    setTargetKdInput('5.00');
  };

  const loadZeroBaselineCheck = () => {
    setMatchesInput('0');
    setKillsInput('0');
    setDeathsInput('0');
    setBooyahsInput('0');
    setHeadshotsInput('0');
    setTotalDamageInput('0');
    setTargetKdInput('3.00');
  };

  const handleCopy = async () => {
    const lines = [
      'Free Fire & Free Fire MAX — KD & Combat Stats Summary',
      `Matches: ${result.matches.toLocaleString('en-US')} | Kills: ${result.kills.toLocaleString('en-US')} | Deaths: ${result.deaths.toLocaleString('en-US')}`,
      `KD Ratio: ${result.kdRatio.toFixed(2)}${result.isZeroDeaths ? ' (0 deaths — kills shown as KD)' : ''}`,
      `Win % (Booyah Rate): ${result.winRatePct.toFixed(1)}% (${result.booyahs.toLocaleString('en-US')} Booyahs)`,
      `Headshot %: ${result.headshotRatePct.toFixed(1)}% (${result.headshots.toLocaleString('en-US')} Headshots)`,
      `Average Damage / Match: ${result.averageDamage.toFixed(1)}`,
      result.targetKd > 0
        ? `Target KD (${result.targetKd.toFixed(2)} at ${result.deaths} deaths): ${
            result.killsNeededForTargetKd !== null
              ? `${result.killsNeededForTargetKd.toLocaleString('en-US')} more kills needed (Total ${result.targetTotalKills?.toLocaleString('en-US')})`
              : 'N/A'
          }`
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
      {/* Header & Worked Check Loaders */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Calculator className="w-4 h-4" />
            <span>
              §12 Pure Profile Arithmetic · BR &amp; CS Totals · Zero-Division Safe
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Enter your in-game profile totals for matches, kills, deaths, Booyahs,
            headshots, and damage to calculate exact rates and target KD kill goals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadWorkedCheck}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--primary-light)] transition-colors cursor-pointer"
          >
            500-Match Check
          </button>
          <button
            type="button"
            onClick={loadZeroDeathsCheck}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] transition-colors cursor-pointer"
          >
            0 Deaths Edge
          </button>
          <button
            type="button"
            onClick={loadZeroBaselineCheck}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] transition-colors cursor-pointer"
          >
            Zero Reset
          </button>
          <button
            type="button"
            onClick={loadWorkedCheck}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1 transition-colors cursor-pointer"
            title="Reset to default §12 worked check"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Matches Played
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={matchesInput}
            onChange={(e) => setMatchesInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Denominator for Win % &amp; Avg Damage
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Total Kills
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={killsInput}
            onChange={(e) => setKillsInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Numerator for KD; denominator for Headshot %
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Total Deaths
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={deathsInput}
            onChange={(e) => setDeathsInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            If 0, KD displays total kills directly
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Booyahs (Wins)
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={booyahsInput}
            onChange={(e) => setBooyahsInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Win % = Booyahs ÷ Matches × 100
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Headshots
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={headshotsInput}
            onChange={(e) => setHeadshotsInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Headshot % = Headshots ÷ Kills × 100
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Total Damage Dealt
          </span>
          <input
            type="number"
            min={0}
            step={100}
            value={totalDamageInput}
            onChange={(e) => setTotalDamageInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Average Damage = Total Damage ÷ Matches
          </span>
        </label>
      </div>

      {/* Optional Target KD Goal Input */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Target className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Optional Target KD Ratio (Deaths Held Constant)</span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Calculates <code className="text-[var(--accent)]">ceil(Target KD × Deaths) − Kills</code>{' '}
            required to reach your goal without adding extra deaths.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="number"
            min={0}
            step={0.1}
            aria-label="Target KD Ratio"
            value={targetKdInput}
            onChange={(e) => setTargetKdInput(e.target.value)}
            className="w-28 field px-3 py-2 text-sm font-mono font-bold text-white text-right focus:outline-none"
          />
          <span className="text-xs font-mono text-[var(--muted)]">KD</span>
        </div>
      </div>

      {/* Zero-Division & Sanity Warnings */}
      {result.warnings.length > 0 && (
        <div className="bg-amber-950/25 border border-amber-500/35 rounded-xl p-3.5 space-y-1.5">
          {result.warnings.map((w, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Primary KPI Results */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg)] border border-[rgba(139,92,246,0.4)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary-light)] block">
            KD Ratio
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.isZeroDeaths
              ? result.kills.toLocaleString('en-US')
              : result.kdRatio.toFixed(2)}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.isZeroDeaths
              ? '0 deaths → total kills shown as KD'
              : `${result.kills.toLocaleString('en-US')} ÷ ${result.deaths.toLocaleString('en-US')} deaths`}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] block">
            Win % (Booyah Rate)
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.winRatePct.toFixed(1)}%
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.booyahs.toLocaleString('en-US')} ÷ {result.matches.toLocaleString('en-US')} matches
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary-light)] block">
            Headshot %
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.headshotRatePct.toFixed(1)}%
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.headshots.toLocaleString('en-US')} ÷ {result.kills.toLocaleString('en-US')} kills
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] block">
            Avg Damage / Match
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.averageDamage.toLocaleString('en-US', {
              maximumFractionDigits: 1,
            })}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.killsPerMatch.toFixed(2)} avg kills / match
          </span>
        </div>
      </div>

      {/* Target KD Projection Card */}
      {result.targetKd > 0 && (
        <div className="bg-[rgba(139,92,246,0.08)] border border-[rgba(139,92,246,0.35)] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--primary-light)]">
              <Award className="w-4 h-4" />
              <span>Target {result.targetKd.toFixed(2)} KD Projection</span>
            </div>
            {result.isZeroDeaths ? (
              <p className="text-sm text-[var(--text-soft)]">
                With <strong>0 deaths</strong> recorded, your current KD equals your{' '}
                <strong>{result.kills.toLocaleString('en-US')} kills</strong>. Enter at
                least 1 death to compute additional kills needed against fixed deaths.
              </p>
            ) : result.alreadyAtTargetKd ? (
              <p className="text-sm text-emerald-300 font-semibold">
                Target reached — your current KD ({result.kdRatio.toFixed(2)}) already
                meets or exceeds {result.targetKd.toFixed(2)}!
              </p>
            ) : (
              <p className="text-sm text-[var(--text-soft)]">
                To reach{' '}
                <strong className="text-white">{result.targetKd.toFixed(2)} KD</strong> at{' '}
                <strong className="text-white">
                  {result.deaths.toLocaleString('en-US')} deaths
                </strong>{' '}
                (held constant), you need{' '}
                <strong className="text-white">
                  {result.targetTotalKills?.toLocaleString('en-US')} total kills
                </strong>
                .
              </p>
            )}
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl px-5 py-3 text-center shrink-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] block">
              More Kills Needed
            </span>
            <span className="text-2xl font-extrabold font-mono text-[var(--accent)] tabular-nums">
              +{result.killsNeededForTargetKd?.toLocaleString('en-US') ?? '0'}
            </span>
          </div>
        </div>
      )}

      {/* Formula Verification Breakdown & Copy */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Crosshair className="w-4 h-4 text-[var(--accent)]" />
            <span>Exact §12 Arithmetic Breakdown</span>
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
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs font-mono text-[var(--text-soft)]">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2">
            KD = {result.kills.toLocaleString('en-US')} ÷ {result.deaths.toLocaleString('en-US')}{' '}
            ={' '}
            <strong className="text-white">
              {result.isZeroDeaths ? `${result.kills} (0 deaths)` : result.kdRatio.toFixed(2)}
            </strong>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2">
            Win % = {result.booyahs} ÷ {result.matches} × 100 ={' '}
            <strong className="text-white">{result.winRatePct.toFixed(1)}%</strong>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2">
            Headshot % = {result.headshots} ÷ {result.kills} × 100 ={' '}
            <strong className="text-white">{result.headshotRatePct.toFixed(1)}%</strong>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2">
            Kills Needed = ceil({result.targetKd.toFixed(2)} × {result.deaths}) −{' '}
            {result.kills} ={' '}
            <strong className="text-[var(--accent)]">
              {result.killsNeededForTargetKd ?? 0}
            </strong>
          </div>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-[var(--muted)] pt-1">
          <Info className="w-3.5 h-3.5 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <span>
            Works identically for Battle Royale (BR) Ranked, Clash Squad (CS) Ranked, or
            Career totals — enter the matching section totals from your Free Fire or Free
            Fire MAX profile.
          </span>
        </div>
      </div>
    </div>
  );
}
