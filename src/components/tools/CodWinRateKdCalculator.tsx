/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Trophy,
  Crosshair,
  Gauge,
  Target,
  ShieldCheck,
  RotateCcw,
  Copy,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { calculateCodStats } from '../../data/codLoadoutAndStatsData';

export default function CodWinRateKdCalculator() {
  const [wins, setWins] = useState<string>('342');
  const [games, setGames] = useState<string>('640');
  const [kills, setKills] = useState<string>('1250');
  const [deaths, setDeaths] = useState<string>('980');
  const [assists, setAssists] = useState<string>('250');
  const [totalScore, setTotalScore] = useState<string>('8450');
  const [minutesPlayed, setMinutesPlayed] = useState<string>('12');
  const [targetWinRatePercent, setTargetWinRatePercent] = useState<string>('60');
  const [targetKd, setTargetKd] = useState<string>('1.50');
  const [copied, setCopied] = useState<boolean>(false);

  const numWins = useMemo(() => Math.max(0, parseInt(wins.replace(/,/g, ''), 10) || 0), [wins]);
  const numGames = useMemo(() => Math.max(0, parseInt(games.replace(/,/g, ''), 10) || 0), [games]);
  const numKills = useMemo(() => Math.max(0, parseInt(kills.replace(/,/g, ''), 10) || 0), [kills]);
  const numDeaths = useMemo(() => Math.max(0, parseInt(deaths.replace(/,/g, ''), 10) || 0), [deaths]);
  const numAssists = useMemo(() => Math.max(0, parseInt(assists.replace(/,/g, ''), 10) || 0), [assists]);
  const numScore = useMemo(() => Math.max(0, parseInt(totalScore.replace(/,/g, ''), 10) || 0), [totalScore]);
  const numMinutes = useMemo(() => Math.max(0, parseFloat(minutesPlayed.replace(/,/g, '')) || 0), [minutesPlayed]);
  const numTargetWinPct = useMemo(
    () => Math.max(0, Math.min(100, parseFloat(targetWinRatePercent) || 0)),
    [targetWinRatePercent]
  );
  const numTargetKd = useMemo(() => Math.max(0, parseFloat(targetKd) || 0), [targetKd]);

  const stats = useMemo(() => {
    return calculateCodStats({
      wins: numWins,
      games: numGames,
      kills: numKills,
      deaths: numDeaths,
      assists: numAssists,
      totalScore: numScore,
      minutesPlayed: numMinutes,
      targetWinRatePercent: numTargetWinPct,
      targetKd: numTargetKd,
    });
  }, [numWins, numGames, numKills, numDeaths, numAssists, numScore, numMinutes, numTargetWinPct, numTargetKd]);

  const handleLoadSample = () => {
    setWins('342');
    setGames('640');
    setKills('1250');
    setDeaths('980');
    setAssists('250');
    setTotalScore('8450');
    setMinutesPlayed('12');
    setTargetWinRatePercent('60');
    setTargetKd('1.50');
  };

  const handleResetZero = () => {
    setWins('0');
    setGames('0');
    setKills('0');
    setDeaths('0');
    setAssists('0');
    setTotalScore('0');
    setMinutesPlayed('0');
    setTargetWinRatePercent('55');
    setTargetKd('1.25');
  };

  const handleCopy = () => {
    const kdLine = stats.isPerfectNoDeaths
      ? `K/D Ratio: ${stats.kills} kills (perfect — no deaths)`
      : `K/D Ratio: ${stats.kd2dp} (${stats.kills.toLocaleString()} K / ${stats.deaths.toLocaleString()} D)`;

    const kdaLine = stats.isPerfectNoDeaths
      ? `KDA Ratio: ${stats.kills + stats.assists} eliminations (perfect — no deaths)`
      : `KDA Ratio: ${stats.kda2dp}`;

    const winsTargetLine =
      stats.winsInARowNeeded === null
        ? `Target Win Rate (${stats.targetWinRatePercent}%): Cannot reach 100% after a loss`
        : `Wins in a Row to ${stats.targetWinRatePercent}%: ${stats.winsInARowNeeded} straight wins`;

    const lines = [
      `[Call of Duty Combat Record & Target Calculator]`,
      `Win Rate: ${stats.winRate1dp}% (${stats.wins.toLocaleString()} W / ${stats.games.toLocaleString()} GP)`,
      winsTargetLine,
      kdLine,
      kdaLine,
      `Kills to Reach ${stats.targetKd.toFixed(2)} K/D (assuming no further deaths): ${stats.killsToTargetKd.toLocaleString()} kills`,
      `Score Per Minute (SPM): ${stats.spm1dp} (${stats.totalScore.toLocaleString()} pts / ${stats.minutesPlayed} min)`,
      `Calculated on GamingToolsHub.com/tools/cod-win-rate-kd-calculator`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <TrendingUp className="w-3.5 h-3.5" />
                Combat Record Ratio & Target Streak Engine
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Call of Duty Win Rate, K/D & SPM Calculator</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Compute Win Rate %, K/D, KDA, Score Per Minute (SPM), and exact consecutive wins or kills needed to hit
              your career targets.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              Load Sample Stats
            </button>
            <button
              type="button"
              onClick={() => setDeaths('0')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-700/60 transition"
            >
              Test 0 Deaths
            </button>
            <button
              type="button"
              onClick={handleResetZero}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
              title="Reset to zero"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Win / Loss Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h3 className="font-semibold text-white">Matches & Target Win Rate</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Total Wins
                </label>
                <input
                  type="text"
                  value={wins}
                  onChange={(e) => setWins(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Games Played
                </label>
                <input
                  type="text"
                  value={games}
                  onChange={(e) => setGames(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Target Win Rate (%)
                </label>
                <input
                  type="text"
                  value={targetWinRatePercent}
                  onChange={(e) => setTargetWinRatePercent(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-amber-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
            <div className="text-xs text-slate-400 flex justify-between pt-1">
              <span>Implied Losses / Non-Wins:</span>
              <span className="font-mono text-slate-300">{stats.losses.toLocaleString()} games</span>
            </div>
          </div>

          {/* Combat Kills / Deaths / Assists Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Crosshair className="w-5 h-5 text-violet-400" />
              <h3 className="font-semibold text-white">Combat Eliminations & Target K/D</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Kills
                </label>
                <input
                  type="text"
                  value={kills}
                  onChange={(e) => setKills(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Deaths
                </label>
                <input
                  type="text"
                  value={deaths}
                  onChange={(e) => setDeaths(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Assists
                </label>
                <input
                  type="text"
                  value={assists}
                  onChange={(e) => setAssists(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Target K/D
                </label>
                <input
                  type="text"
                  value={targetKd}
                  onChange={(e) => setTargetKd(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-violet-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>
          </div>

          {/* Score & Time Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Gauge className="w-5 h-5 text-emerald-400" />
              <h3 className="font-semibold text-white">Score & Time Played (SPM)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Total Score
                </label>
                <input
                  type="text"
                  value={totalScore}
                  onChange={(e) => setTotalScore(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Minutes Played
                </label>
                <input
                  type="text"
                  value={minutesPlayed}
                  onChange={(e) => setMinutesPlayed(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Outputs (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 border border-violet-500/30 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Computed Career Metrics
              </span>
              <span className="text-xs text-slate-400 font-mono">Live Formula</span>
            </div>

            {/* Win Rate & Streak Box */}
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Win Rate</span>
                <span className="text-xs font-mono text-slate-400">
                  {stats.wins.toLocaleString()} / {stats.games.toLocaleString()}
                </span>
              </div>
              <div className="text-3xl font-extrabold text-amber-300 font-mono">{stats.winRate1dp}%</div>
              <div className="pt-2 border-t border-slate-700/60 text-xs flex items-center justify-between">
                <span className="text-slate-400">Wins in a row for {stats.targetWinRatePercent}%:</span>
                {stats.winsInARowNeeded === null ? (
                  <span className="text-rose-300 font-semibold">Impossible (already lost a game)</span>
                ) : stats.winsInARowNeeded === 0 ? (
                  <span className="text-emerald-300 font-bold">0 (Target reached!)</span>
                ) : (
                  <span className="text-white font-bold font-mono">
                    {stats.winsInARowNeeded.toLocaleString()} straight wins
                  </span>
                )}
              </div>
            </div>

            {/* KD & KDA Box */}
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">K/D Ratio</span>
                  {stats.isPerfectNoDeaths ? (
                    <div className="mt-1">
                      <span className="text-2xl font-extrabold text-emerald-300 font-mono">{stats.kills}</span>
                      <span className="block text-[11px] font-semibold text-emerald-400 mt-0.5 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        perfect — no deaths
                      </span>
                    </div>
                  ) : (
                    <div className="text-3xl font-extrabold text-violet-300 font-mono mt-1">{stats.kd2dp}</div>
                  )}
                </div>

                <div className="border-l border-slate-700/60 pl-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide block">KDA Ratio</span>
                  {stats.isPerfectNoDeaths ? (
                    <div className="mt-1">
                      <span className="text-2xl font-extrabold text-emerald-300 font-mono">
                        {stats.kills + stats.assists}
                      </span>
                      <span className="block text-[11px] font-semibold text-emerald-400 mt-0.5">
                        perfect — no deaths
                      </span>
                    </div>
                  ) : (
                    <div className="text-3xl font-extrabold text-indigo-300 font-mono mt-1">{stats.kda2dp}</div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-700/60 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Kills needed for {stats.targetKd.toFixed(2)} K/D:</span>
                  {stats.isTargetKdReached ? (
                    <span className="text-emerald-300 font-bold">0 (Target reached!)</span>
                  ) : (
                    <span className="text-white font-bold font-mono">
                      +{stats.killsToTargetKd.toLocaleString()} kills
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>Calculated assuming no further deaths (0 additional deaths).</span>
                </div>
              </div>
            </div>

            {/* SPM Box */}
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Score Per Minute (SPM)
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {stats.totalScore.toLocaleString()} pts / {stats.minutesPlayed} min
                </span>
              </div>
              <div className="text-3xl font-extrabold text-emerald-400 font-mono">{stats.spm1dp}</div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  Copied Combat Summary!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Combat Summary
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
