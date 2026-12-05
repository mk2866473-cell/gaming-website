/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Crosshair,
  RotateCcw,
  Swords,
  TrendingUp,
} from 'lucide-react';
import { calculateValorantWinRateAndKda } from '../../data/valorantCommunityToolsData';

interface PresetConfig {
  id: string;
  label: string;
  wins: string;
  losses: string;
  target: string;
  kills: string;
  deaths: string;
  assists: string;
  teamKills: string;
  headshots: string;
  totalShots: string;
}

const PRESETS: PresetConfig[] = [
  {
    id: 'standard',
    label: '120W / 100L → 60% · 8/3/11 · 45/180 HS',
    wins: '120',
    losses: '100',
    target: '60',
    kills: '8',
    deaths: '3',
    assists: '11',
    teamKills: '25',
    headshots: '45',
    totalShots: '180',
  },
  {
    id: 'perfect-kda',
    label: 'Perfect KDA (8/0/11)',
    wins: '24',
    losses: '16',
    target: '65',
    kills: '8',
    deaths: '0',
    assists: '11',
    teamKills: '25',
    headshots: '30',
    totalShots: '100',
  },
  {
    id: 'zero-safe',
    label: 'Zero-Division Safe Check',
    wins: '0',
    losses: '0',
    target: '55',
    kills: '0',
    deaths: '0',
    assists: '0',
    teamKills: '0',
    headshots: '0',
    totalShots: '0',
  },
];

export default function ValorantWinRateCalculator() {
  const [winsInput, setWinsInput] = useState<string>('120');
  const [lossesInput, setLossesInput] = useState<string>('100');
  const [targetWinRateInput, setTargetWinRateInput] = useState<string>('60');

  const [killsInput, setKillsInput] = useState<string>('8');
  const [deathsInput, setDeathsInput] = useState<string>('3');
  const [assistsInput, setAssistsInput] = useState<string>('11');
  const [teamKillsInput, setTeamKillsInput] = useState<string>('25');

  const [headshotsInput, setHeadshotsInput] = useState<string>('45');
  const [totalShotsInput, setTotalShotsInput] = useState<string>('180');

  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateValorantWinRateAndKda({
        wins: parseInt(winsInput, 10) || 0,
        losses: parseInt(lossesInput, 10) || 0,
        targetWinRatePct: parseFloat(targetWinRateInput) || 0,
        kills: parseInt(killsInput, 10) || 0,
        deaths: parseInt(deathsInput, 10) || 0,
        assists: parseInt(assistsInput, 10) || 0,
        teamKills: parseInt(teamKillsInput, 10) || 0,
        headshots: parseInt(headshotsInput, 10) || 0,
        totalShots: parseInt(totalShotsInput, 10) || 0,
      }),
    [
      winsInput,
      lossesInput,
      targetWinRateInput,
      killsInput,
      deathsInput,
      assistsInput,
      teamKillsInput,
      headshotsInput,
      totalShotsInput,
    ]
  );

  const applyPreset = (p: PresetConfig) => {
    setWinsInput(p.wins);
    setLossesInput(p.losses);
    setTargetWinRateInput(p.target);
    setKillsInput(p.kills);
    setDeathsInput(p.deaths);
    setAssistsInput(p.assists);
    setTeamKillsInput(p.teamKills);
    setHeadshotsInput(p.headshots);
    setTotalShotsInput(p.totalShots);
  };

  const handleReset = () => applyPreset(PRESETS[0]);

  const handleCopy = async () => {
    const wrLine =
      result.currentWinRatePct !== null
        ? `${result.currentWinRatePct.toFixed(1)}% (${result.wins}W / ${result.losses}L)`
        : '0 matches played';
    const streakLine =
      result.winsInRowNeeded !== null
        ? `${result.winsInRowNeeded} wins in a row to reach ${result.targetWinRatePct}%`
        : result.streakNote || 'Target unreachable';
    const kpLine =
      result.killParticipationPct !== null
        ? `${result.killParticipationPct.toFixed(1)}% KP`
        : 'KP n/a';
    const hsLine =
      result.headshotPct !== null ? `${result.headshotPct.toFixed(1)}% HS` : 'HS n/a';

    const summary = [
      'Valorant Win Rate & KDA Summary',
      `Win Rate: ${wrLine} · ${streakLine}`,
      `KDA: ${result.kills}/${result.deaths}/${result.assists} = ${result.kdaFormatted}${
        result.isPerfectKda ? ' (perfect — no deaths)' : ''
      } · ${kpLine} · ${hsLine}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Win Rate · Consecutive Wins Solver · KDA · Kill Participation · HS%</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant Win Rate &amp; KDA Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Primary KPI Strip (4 columns on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            Current Win Rate
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.currentWinRatePct !== null
              ? `${result.currentWinRatePct.toFixed(1)}%`
              : '—'}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.wins}W / {result.losses}L ({result.totalGames} games)
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            Wins in a Row for {result.targetWinRatePct}%
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.winsInRowNeeded !== null ? `${result.winsInRowNeeded} wins` : 'N/A'}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.streakNote
              ? result.streakNote
              : result.projectedTotalAfterStreak > 0
                ? `${result.projectedWinsAfterStreak} / ${result.projectedTotalAfterStreak} (${result.projectedWinRateAfterStreakPct?.toFixed(1)}%)`
                : 'Enter wins or losses above'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            KDA Ratio &amp; Kill Participation
          </span>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
              {result.kdaFormatted}
            </span>
            {result.isPerfectKda && (
              <span className="text-xs font-semibold text-emerald-400">
                perfect — no deaths
              </span>
            )}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.killParticipationPct !== null
              ? `${result.killParticipationPct.toFixed(1)}% Kill Participation`
              : 'KP: — (enter team kills)'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            Headshot %
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.headshotPct !== null ? `${result.headshotPct.toFixed(1)}%` : '—'}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.totalShots > 0
              ? `${result.headshots} HS / ${result.totalShots} shots`
              : 'Enter shots to calculate'}
          </span>
        </div>
      </div>

      {/* Input Sections (Two-Column Balanced Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Section 1: Win / Loss & Target Win Rate */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border)]">
            <TrendingUp className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Win Rate &amp; Win-Streak Target
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="val-wr-wins"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Wins
              </label>
              <input
                id="val-wr-wins"
                type="number"
                min={0}
                value={winsInput}
                onChange={(e) => setWinsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="val-wr-losses"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Losses
              </label>
              <input
                id="val-wr-losses"
                type="number"
                min={0}
                value={lossesInput}
                onChange={(e) => setLossesInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="val-wr-target"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Target Win Rate (%)
              </label>
              <input
                id="val-wr-target"
                type="number"
                min={1}
                max={100}
                step="0.5"
                value={targetWinRateInput}
                onChange={(e) => setTargetWinRateInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--text-soft)] space-y-1.5 font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Total Matches:</span>
              <span>{result.totalGames}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Exact Formula:</span>
              <span>
                {result.winsInRowNeeded !== null
                  ? `(${result.wins} + ${result.winsInRowNeeded}) / (${result.totalGames} + ${result.winsInRowNeeded})`
                  : 'Target ≥ 100% with losses'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: KDA, Kill Participation & Optional Headshot % */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border)]">
            <Swords className="w-4 h-4 text-[var(--primary-light)]" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Match KDA, Kill Participation &amp; Shot Accuracy
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="val-wr-kills"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Kills
              </label>
              <input
                id="val-wr-kills"
                type="number"
                min={0}
                value={killsInput}
                onChange={(e) => setKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="val-wr-deaths"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Deaths
              </label>
              <input
                id="val-wr-deaths"
                type="number"
                min={0}
                value={deathsInput}
                onChange={(e) => setDeathsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="val-wr-assists"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Assists
              </label>
              <input
                id="val-wr-assists"
                type="number"
                min={0}
                value={assistsInput}
                onChange={(e) => setAssistsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="val-wr-team-kills"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Team Kills
              </label>
              <input
                id="val-wr-team-kills"
                type="number"
                min={0}
                value={teamKillsInput}
                onChange={(e) => setTeamKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="val-wr-headshots"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5 flex items-center gap-1.5"
              >
                <Crosshair className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Headshots Hit (optional)</span>
              </label>
              <input
                id="val-wr-headshots"
                type="number"
                min={0}
                value={headshotsInput}
                onChange={(e) => setHeadshotsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="val-wr-total-shots"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Total Shots (Body + Head + Leg)
              </label>
              <input
                id="val-wr-total-shots"
                type="number"
                min={0}
                value={totalShotsInput}
                onChange={(e) => setTotalShotsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {(result.kpExceedsTeamKills || result.headshotsExceedTotalShots) && (
            <p className="text-xs text-amber-400">
              {result.kpExceedsTeamKills
                ? 'Note: Kills + Assists exceeds entered Team Kills (Kill Participation > 100%). '
                : ''}
              {result.headshotsExceedTotalShots
                ? 'Note: Headshots exceeds Total Shots entered.'
                : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
