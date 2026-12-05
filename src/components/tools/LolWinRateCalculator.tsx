/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  RotateCcw,
  Swords,
  TrendingUp,
} from 'lucide-react';
import { calculateLolWinRateAndKda } from '../../data/lolMatchStatsData';

export default function LolWinRateCalculator() {
  const [winsInput, setWinsInput] = useState<string>('120');
  const [lossesInput, setLossesInput] = useState<string>('100');
  const [targetWinRateInput, setTargetWinRateInput] = useState<string>('60');
  const [dropTargetInput, setDropTargetInput] = useState<string>('50');

  const [killsInput, setKillsInput] = useState<string>('8');
  const [deathsInput, setDeathsInput] = useState<string>('3');
  const [assistsInput, setAssistsInput] = useState<string>('11');
  const [teamKillsInput, setTeamKillsInput] = useState<string>('25');

  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateLolWinRateAndKda({
        wins: parseInt(winsInput, 10) || 0,
        losses: parseInt(lossesInput, 10) || 0,
        targetWinRatePct: parseFloat(targetWinRateInput) || 0,
        dropTargetWinRatePct: parseFloat(dropTargetInput) || 0,
        kills: parseInt(killsInput, 10) || 0,
        deaths: parseInt(deathsInput, 10) || 0,
        assists: parseInt(assistsInput, 10) || 0,
        teamKills: parseInt(teamKillsInput, 10) || 0,
      }),
    [
      winsInput,
      lossesInput,
      targetWinRateInput,
      dropTargetInput,
      killsInput,
      deathsInput,
      assistsInput,
      teamKillsInput,
    ]
  );

  const handleReset = () => {
    setWinsInput('120');
    setLossesInput('100');
    setTargetWinRateInput('60');
    setDropTargetInput('50');
    setKillsInput('8');
    setDeathsInput('3');
    setAssistsInput('11');
    setTeamKillsInput('25');
  };

  const handleCopy = async () => {
    const streakLine =
      result.winsInRowNeeded !== null
        ? `${result.winsInRowNeeded} wins in a row to reach ${result.targetWinRatePct}% (${result.projectedWinsAfterStreak}/${result.projectedTotalAfterStreak})`
        : result.winStreakImpossibleReason || 'Target unreachable';
    const kpLine =
      result.killParticipationPct !== null ? `${result.killParticipationPct.toFixed(1)}% KP` : 'KP n/a';
    const lines = [
      `LoL Win Rate & KDA Summary`,
      `Record: ${result.wins}W / ${result.losses}L (${result.currentWinRatePct.toFixed(1)}% over ${result.totalGames} games) → ${streakLine}`,
      `KDA: ${result.kills}/${result.deaths}/${result.assists} = ${result.kdaFormatted}${result.isPerfectKda ? ' (perfect — no deaths)' : ''} · ${kpLine}`,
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
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Exact Win Streak Arithmetic · KDA Ratio · Kill Participation %</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Win Rate &amp; KDA Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Stats'}</span>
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

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[var(--muted)]">Presets:</span>
        <button
          type="button"
          onClick={() => {
            setWinsInput('120');
            setLossesInput('100');
            setTargetWinRateInput('60');
            setDropTargetInput('50');
            setKillsInput('8');
            setDeathsInput('3');
            setAssistsInput('11');
            setTeamKillsInput('25');
          }}
          className="px-2.5 py-1 rounded-md bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          120W / 100L → 60% &amp; 8/3/11
        </button>
        <button
          type="button"
          onClick={() => {
            setKillsInput('8');
            setDeathsInput('0');
            setAssistsInput('11');
            setTeamKillsInput('25');
          }}
          className="px-2.5 py-1 rounded-md bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          8/0/11 Perfect KDA
        </button>
        <button
          type="button"
          onClick={() => {
            setWinsInput('55');
            setLossesInput('45');
            setTargetWinRateInput('60');
            setDropTargetInput('50');
          }}
          className="px-2.5 py-1 rounded-md bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-soft)] hover:text-[var(--text)] transition-colors cursor-pointer"
        >
          55W / 45L → 60%
        </button>
      </div>

      {/* Dual Calculator Input Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Win Rate Panel */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <TrendingUp className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>Win Rate &amp; Streak Projection</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lol-wr-wins" className="block text-[11px] text-[var(--muted)] mb-1">
                Wins
              </label>
              <input
                id="lol-wr-wins"
                type="number"
                min={0}
                max={100000}
                value={winsInput}
                onChange={(e) => setWinsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-emerald-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-wr-losses" className="block text-[11px] text-[var(--muted)] mb-1">
                Losses
              </label>
              <input
                id="lol-wr-losses"
                type="number"
                min={0}
                max={100000}
                value={lossesInput}
                onChange={(e) => setLossesInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-rose-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-wr-target" className="block text-[11px] text-[var(--muted)] mb-1">
                Target Win Rate (%)
              </label>
              <input
                id="lol-wr-target"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={targetWinRateInput}
                onChange={(e) => setTargetWinRateInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-wr-drop" className="block text-[11px] text-[var(--muted)] mb-1">
                Optional Lower Drop Target (%)
              </label>
              <input
                id="lol-wr-drop"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={dropTargetInput}
                onChange={(e) => setDropTargetInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border)]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--muted)]">
              Optional Drop Check (≤ {result.dropTargetWinRatePct}%):
            </span>
            <span className="font-mono font-bold text-[var(--text)] tabular-nums">
              {result.lossesInRowToDrop !== null
                ? `${result.lossesInRowToDrop} consecutive losses`
                : result.dropImpossibleReason}
            </span>
          </div>
        </div>

        {/* KDA & KP Panel */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Swords className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <span>KDA &amp; Kill Participation</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lol-kda-kills" className="block text-[11px] text-[var(--muted)] mb-1">
                Kills
              </label>
              <input
                id="lol-kda-kills"
                type="number"
                min={0}
                max={10000}
                value={killsInput}
                onChange={(e) => setKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-kda-deaths" className="block text-[11px] text-[var(--muted)] mb-1">
                Deaths
              </label>
              <input
                id="lol-kda-deaths"
                type="number"
                min={0}
                max={10000}
                value={deathsInput}
                onChange={(e) => setDeathsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-kda-assists" className="block text-[11px] text-[var(--muted)] mb-1">
                Assists
              </label>
              <input
                id="lol-kda-assists"
                type="number"
                min={0}
                max={10000}
                value={assistsInput}
                onChange={(e) => setAssistsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label htmlFor="lol-kda-teamkills" className="block text-[11px] text-[var(--muted)] mb-1">
                Total Team Kills
              </label>
              <input
                id="lol-kda-teamkills"
                type="number"
                min={0}
                max={10000}
                value={teamKillsInput}
                onChange={(e) => setTeamKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {result.kpWarning && (
            <div className="pt-2 text-xs text-amber-300 font-medium">
              {result.kpWarning}
            </div>
          )}
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Current Win Rate
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.totalGames > 0 ? `${result.currentWinRatePct.toFixed(1)}%` : '0.0%'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.wins}W – {result.losses}L ({result.totalGames} games)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Wins in a Row for {result.targetWinRatePct}%
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.winsInRowNeeded !== null ? `${result.winsInRowNeeded} wins` : 'Unreachable'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.winsInRowNeeded !== null
              ? `${result.projectedWinsAfterStreak}W / ${result.projectedTotalAfterStreak}G (${result.projectedWinRateAfterStreak?.toFixed(1)}%)`
              : result.winStreakImpossibleReason}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-emerald-400">
            KDA Ratio
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.kdaFormatted}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.isPerfectKda
              ? 'Perfect — no deaths'
              : `(${result.kills} + ${result.assists}) ÷ ${result.deaths} deaths`}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Kill Participation (KP%)
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.killParticipationPct !== null
              ? `${result.killParticipationPct.toFixed(1)}%`
              : '—'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.takedowns} takedowns / {result.teamKills} team kills
          </div>
        </div>
      </div>
    </div>
  );
}
