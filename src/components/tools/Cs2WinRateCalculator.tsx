/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Check,
  Copy,
  Crosshair,
  Flame,
  RotateCcw,
  Swords,
  TrendingUp,
} from 'lucide-react';
import { calculateCs2WinRateAndKda } from '../../data/cs2CommunityToolsData';

interface Cs2RecordPreset {
  id: string;
  label: string;
  wins: string;
  games: string;
  target: string;
  kills: string;
  assists: string;
  deaths: string;
  teamKills: string;
  headshotKills: string;
  totalDamage: string;
  roundsPlayed: string;
}

const PRESETS: Cs2RecordPreset[] = [
  {
    id: 'benchmark',
    label: '137W / 260G · 55% Target · 18/6/14 · 1,940 DMG',
    wins: '137',
    games: '260',
    target: '55',
    kills: '18',
    assists: '6',
    deaths: '14',
    teamKills: '62',
    headshotKills: '9',
    totalDamage: '1940',
    roundsPlayed: '24',
  },
  {
    id: 'target-met',
    label: '60% Current vs 55% Target (0 Needed)',
    wins: '156',
    games: '260',
    target: '55',
    kills: '22',
    assists: '4',
    deaths: '11',
    teamKills: '58',
    headshotKills: '13',
    totalDamage: '2150',
    roundsPlayed: '22',
  },
  {
    id: 'perfect-kda',
    label: 'Perfect KDA (20 K / 5 A / 0 D)',
    wins: '45',
    games: '80',
    target: '60',
    kills: '20',
    assists: '5',
    deaths: '0',
    teamKills: '50',
    headshotKills: '12',
    totalDamage: '2400',
    roundsPlayed: '18',
  },
];

export default function Cs2WinRateCalculator() {
  const [winsInput, setWinsInput] = useState<string>('137');
  const [gamesInput, setGamesInput] = useState<string>('260');
  const [targetWinRateInput, setTargetWinRateInput] = useState<string>('55');

  const [killsInput, setKillsInput] = useState<string>('18');
  const [assistsInput, setAssistsInput] = useState<string>('6');
  const [deathsInput, setDeathsInput] = useState<string>('14');
  const [teamKillsInput, setTeamKillsInput] = useState<string>('62');
  const [headshotKillsInput, setHeadshotKillsInput] = useState<string>('9');
  const [totalDamageInput, setTotalDamageInput] = useState<string>('1940');
  const [roundsPlayedInput, setRoundsPlayedInput] = useState<string>('24');

  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateCs2WinRateAndKda({
        wins: parseInt(winsInput, 10) || 0,
        games: parseInt(gamesInput, 10) || 0,
        targetWinRatePct: parseFloat(targetWinRateInput) || 0,
        kills: parseInt(killsInput, 10) || 0,
        assists: parseInt(assistsInput, 10) || 0,
        deaths: parseInt(deathsInput, 10) || 0,
        teamKills: teamKillsInput.trim() === '' ? null : parseInt(teamKillsInput, 10) || 0,
        headshotKills: parseInt(headshotKillsInput, 10) || 0,
        totalDamage: parseFloat(totalDamageInput) || 0,
        roundsPlayed: parseInt(roundsPlayedInput, 10) || 0,
      }),
    [
      winsInput,
      gamesInput,
      targetWinRateInput,
      killsInput,
      assistsInput,
      deathsInput,
      teamKillsInput,
      headshotKillsInput,
      totalDamageInput,
      roundsPlayedInput,
    ]
  );

  const applyPreset = (p: Cs2RecordPreset) => {
    setWinsInput(p.wins);
    setGamesInput(p.games);
    setTargetWinRateInput(p.target);
    setKillsInput(p.kills);
    setAssistsInput(p.assists);
    setDeathsInput(p.deaths);
    setTeamKillsInput(p.teamKills);
    setHeadshotKillsInput(p.headshotKills);
    setTotalDamageInput(p.totalDamage);
    setRoundsPlayedInput(p.roundsPlayed);
  };

  const handleReset = () => applyPreset(PRESETS[0]);

  const handleCopy = async () => {
    const wrLine =
      result.currentWinRatePct !== null
        ? `${result.currentWinRatePct.toFixed(1)}% (${result.wins} / ${result.games} games)`
        : '0 games entered';
    const streakLine =
      result.winsInRowNeeded !== null
        ? `${result.winsInRowNeeded} straight wins needed for ${result.targetWinRatePct}%`
        : result.streakNote || 'Target unreachable';
    const kpLine =
      result.killParticipationPct !== null
        ? `${result.killParticipationPct.toFixed(1)}% KP`
        : 'KP n/a';
    const hsLine =
      result.headshotPct !== null ? `${result.headshotPct.toFixed(1)}% HS` : 'HS n/a';
    const adrLine = result.adr !== null ? `${result.adr.toFixed(1)} ADR` : 'ADR n/a';

    const summary = [
      'CS2 Win Rate, KDA & ADR Summary',
      `Record: ${wrLine} · ${streakLine}`,
      `Match Line: ${result.kills}K / ${result.assists}A / ${result.deaths}D = ${result.kdaFormatted} KDA${
        result.isPerfectKda ? ' (perfect — no deaths)' : ''
      } · ${kpLine} · ${hsLine} · ${adrLine}`,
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
            <Activity className="w-4 h-4 shrink-0" />
            <span>Win Rate · Straight-Wins Target · KDA · Kill Participation · HS% · ADR</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Win Rate, KDA &amp; ADR Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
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

      {/* Presets */}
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

      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            Win Rate
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.currentWinRatePct !== null
              ? `${result.currentWinRatePct.toFixed(1)}%`
              : '—'}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.wins} wins / {result.games} games
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            Straight Wins for {result.targetWinRatePct}%
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.winsInRowNeeded !== null ? `${result.winsInRowNeeded} wins` : 'N/A'}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.streakNote
              ? result.streakNote
              : result.projectedGamesAfterStreak > 0
                ? `${result.projectedWinsAfterStreak}/${result.projectedGamesAfterStreak} (${result.projectedWinRateAfterStreakPct?.toFixed(1)}%)`
                : 'Enter games played'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            KDA &amp; Kill Participation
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
              : 'KP: — (team kills optional)'}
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
            {result.kills > 0
              ? `${result.headshotKills} HS / ${result.kills} kills`
              : 'Enter kills below'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <span className="text-[11px] font-medium text-[var(--muted)] block mb-1">
            ADR (Damage / Round)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.adr !== null ? result.adr.toFixed(1) : '—'}
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] mt-1 block">
            {result.roundsPlayed > 0
              ? `${result.totalDamage.toLocaleString()} dmg / ${result.roundsPlayed} rds`
              : 'Enter rounds played'}
          </span>
        </div>
      </div>

      {/* Two Panels: Record Panel + Match-Line Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Panel 1: Record Panel */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border)]">
            <TrendingUp className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Record Panel — Win Rate &amp; Target Streak
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="cs2-wr-wins"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Wins
              </label>
              <input
                id="cs2-wr-wins"
                type="number"
                min={0}
                value={winsInput}
                onChange={(e) => setWinsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-games"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Total Games
              </label>
              <input
                id="cs2-wr-games"
                type="number"
                min={0}
                value={gamesInput}
                onChange={(e) => setGamesInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-target"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Target Win Rate (%)
              </label>
              <input
                id="cs2-wr-target"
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

          {result.winsExceedGames && (
            <p className="text-xs text-amber-400">
              Note: Entered wins exceeds total games played. Verify your match count above.
            </p>
          )}

          <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--text-soft)] space-y-1.5 font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Non-Win Games (Losses / Ties):</span>
              <span>{result.lossesOrDraws}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Formula Check:</span>
              <span>
                {result.winsInRowNeeded !== null
                  ? `(${result.wins} + ${result.winsInRowNeeded}) ÷ (${result.games} + ${result.winsInRowNeeded})`
                  : 'Target 100% unreachable'}
              </span>
            </div>
          </div>
        </div>

        {/* Panel 2: Match-Line Panel */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border)]">
            <Swords className="w-4 h-4 text-[var(--primary-light)]" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Match-Line Panel — KDA, KP%, HS% &amp; ADR
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="cs2-wr-kills"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Kills
              </label>
              <input
                id="cs2-wr-kills"
                type="number"
                min={0}
                value={killsInput}
                onChange={(e) => setKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-assists"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Assists
              </label>
              <input
                id="cs2-wr-assists"
                type="number"
                min={0}
                value={assistsInput}
                onChange={(e) => setAssistsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-deaths"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Deaths
              </label>
              <input
                id="cs2-wr-deaths"
                type="number"
                min={0}
                value={deathsInput}
                onChange={(e) => setDeathsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-team-kills"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Team Kills (opt.)
              </label>
              <input
                id="cs2-wr-team-kills"
                type="number"
                min={0}
                placeholder="Optional"
                value={teamKillsInput}
                onChange={(e) => setTeamKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="cs2-wr-hs-kills"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5 flex items-center gap-1.5"
              >
                <Crosshair className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Headshot Kills</span>
              </label>
              <input
                id="cs2-wr-hs-kills"
                type="number"
                min={0}
                value={headshotKillsInput}
                onChange={(e) => setHeadshotKillsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-damage"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5 flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                <span>Total Damage</span>
              </label>
              <input
                id="cs2-wr-damage"
                type="number"
                min={0}
                value={totalDamageInput}
                onChange={(e) => setTotalDamageInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cs2-wr-rounds"
                className="block text-xs font-medium text-[var(--text-soft)] mb-1.5"
              >
                Rounds Played
              </label>
              <input
                id="cs2-wr-rounds"
                type="number"
                min={0}
                value={roundsPlayedInput}
                onChange={(e) => setRoundsPlayedInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          {(result.kpExceedsTeamKills || result.headshotsExceedKills) && (
            <p className="text-xs text-amber-400">
              {result.kpExceedsTeamKills
                ? 'Note: Kills + Assists exceeds entered Team Kills (Kill Participation > 100%). '
                : ''}
              {result.headshotsExceedKills
                ? 'Note: Headshot Kills exceeds total Kills entered.'
                : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
