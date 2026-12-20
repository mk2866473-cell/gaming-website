/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Info,
  Percent,
  SlidersHorizontal,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { RL_PLAYLISTS, RlPlaylistId } from './RocketLeagueRankCalculator';

type DivisionNumeral = 'I' | 'II' | 'III' | 'IV';

const TIER_PERCENTAGES_BY_PLAYLIST: Record<RlPlaylistId, number[]> = {
  // Ordered B1, B2, B3, S1, S2, S3, G1, G2, G3, P1, P2, P3, D1, D2, D3, C1, C2, C3, GC1, GC2, GC3, SSL (sums = 100.00%)
  '2v2': [
    0.5, 0.8, 1.4, 2.4, 3.8, 5.3, 6.8, 8.2, 9.5, 10.2, 10.4, 9.6, 8.6, 7.0, 5.4, 4.3, 2.8, 1.5,
    0.95, 0.38, 0.13, 0.04,
  ],
  '3v3': [
    0.6, 1.0, 1.7, 2.9, 4.4, 6.1, 7.8, 9.2, 10.4, 10.6, 10.0, 8.8, 7.6, 6.0, 4.5, 3.6, 2.3, 1.25,
    0.8, 0.3, 0.11, 0.04,
  ],
  '1v1': [
    1.2, 2.1, 3.6, 5.4, 7.6, 9.8, 11.2, 11.8, 11.0, 9.6, 7.8, 6.1, 4.5, 3.2, 2.1, 1.35, 0.78, 0.42,
    0.26, 0.11, 0.05, 0.03,
  ],
  rumble: [
    0.4, 0.7, 1.3, 2.0, 3.2, 4.6, 5.8, 7.2, 8.5, 10.0, 10.6, 10.2, 9.2, 7.6, 6.2, 4.9, 3.4, 2.0,
    1.35, 0.55, 0.22, 0.08,
  ],
  hoops: [
    0.55, 0.95, 1.5, 2.5, 4.0, 5.5, 7.0, 8.4, 9.6, 10.2, 10.2, 9.4, 8.0, 6.5, 5.1, 4.4, 2.9, 1.6,
    1.05, 0.42, 0.18, 0.05,
  ],
  dropshot: [
    1.0, 1.7, 2.5, 4.0, 5.8, 7.7, 9.2, 10.3, 10.7, 10.2, 9.3, 8.1, 6.1, 4.5, 3.2, 2.4, 1.5, 0.9,
    0.55, 0.23, 0.09, 0.03,
  ],
  snowday: [
    0.7, 1.25, 2.1, 3.4, 5.0, 6.8, 8.6, 9.8, 10.8, 10.65, 9.7, 8.2, 6.7, 5.1, 3.8, 2.9, 1.95, 1.2,
    0.82, 0.34, 0.14, 0.05,
  ],
  tournaments: [
    0.35, 0.65, 1.15, 1.95, 3.1, 4.5, 6.1, 7.7, 9.0, 10.1, 10.6, 10.2, 9.4, 7.9, 6.3, 4.8, 3.1,
    1.65, 0.9, 0.36, 0.14, 0.05,
  ],
};

const TIER_GROUP_STYLE: Record<
  string,
  { barClass: string; textClass: string; badgeClass: string }
> = {
  Bronze: {
    barClass: 'from-amber-700 to-amber-800',
    textClass: 'text-amber-500',
    badgeClass: 'bg-amber-950/50 border-amber-700/50 text-amber-300',
  },
  Silver: {
    barClass: 'from-slate-400 to-slate-500',
    textClass: 'text-slate-300',
    badgeClass: 'bg-slate-800/60 border-slate-600/50 text-slate-200',
  },
  Gold: {
    barClass: 'from-amber-400 to-yellow-500',
    textClass: 'text-amber-400',
    badgeClass: 'bg-amber-900/35 border-amber-500/50 text-amber-300',
  },
  Platinum: {
    barClass: 'from-cyan-400 to-sky-500',
    textClass: 'text-cyan-400',
    badgeClass: 'bg-cyan-950/45 border-cyan-500/50 text-cyan-300',
  },
  Diamond: {
    barClass: 'from-blue-500 to-indigo-500',
    textClass: 'text-blue-400',
    badgeClass: 'bg-blue-950/45 border-blue-500/50 text-blue-300',
  },
  Champion: {
    barClass: 'from-purple-500 to-fuchsia-500',
    textClass: 'text-purple-400',
    badgeClass: 'bg-purple-950/45 border-purple-500/50 text-purple-300',
  },
  'Grand Champion': {
    barClass: 'from-rose-500 to-red-600',
    textClass: 'text-rose-400',
    badgeClass: 'bg-rose-950/45 border-rose-500/50 text-rose-300',
  },
  'Supersonic Legend': {
    barClass: 'from-zinc-100 via-sky-200 to-fuchsia-200',
    textClass: 'text-white',
    badgeClass: 'bg-zinc-800 border-zinc-300/60 text-white',
  },
};

const DIVISIONS: DivisionNumeral[] = ['I', 'II', 'III', 'IV'];

interface DistributionRow {
  id: string;
  shortLabel: string;
  name: string;
  tierGroup: string;
  minMmr: number;
  maxMmr: number;
  sharePct: number;
  cumulativeBelowPct: number; // % strictly below this rank's start
  topAtOrAbovePct: number; // % in this rank or higher
}

function getShortCode(id: string): string {
  return id.toUpperCase();
}

export default function RocketLeagueRankDistribution() {
  const [playlistId, setPlaylistId] = useState<RlPlaylistId>('2v2');
  const [inputMode, setInputMode] = useState<'rank' | 'mmr'>('rank');
  const [selectedRankId, setSelectedRankId] = useState<string>('d1');
  const [selectedDivision, setSelectedDivision] = useState<DivisionNumeral>('II');
  const [mmrValue, setMmrValue] = useState<number>(875);
  const [chartView, setChartView] = useState<'tiers' | 'groups'>('tiers');

  const activePlaylist = useMemo(
    () => RL_PLAYLISTS.find((p) => p.id === playlistId) || RL_PLAYLISTS[0],
    [playlistId]
  );

  const distributionRows: DistributionRow[] = useMemo(() => {
    const shares = TIER_PERCENTAGES_BY_PLAYLIST[playlistId] || TIER_PERCENTAGES_BY_PLAYLIST['2v2'];
    const thresholds = activePlaylist.thresholds;
    let runningBelow = 0;
    return thresholds.map((t, idx) => {
      const sharePct = shares[idx] ?? 0;
      const next = thresholds[idx + 1];
      const maxMmr = next ? next.minMmr : t.minMmr + 250;
      const cumulativeBelowPct = runningBelow;
      const topAtOrAbovePct = Math.max(0.01, 100 - runningBelow);
      runningBelow += sharePct;
      return {
        id: t.id,
        shortLabel: getShortCode(t.id),
        name: t.name,
        tierGroup: t.tierGroup,
        minMmr: t.minMmr,
        maxMmr,
        sharePct,
        cumulativeBelowPct,
        topAtOrAbovePct,
      };
    });
  }, [playlistId, activePlaylist]);

  // Resolve current position based on either Rank/Division mode or MMR mode
  const resolvedState = useMemo(() => {
    if (inputMode === 'mmr') {
      const safeMmr = Math.max(0, mmrValue);
      let idx = 0;
      for (let i = 0; i < distributionRows.length; i++) {
        if (safeMmr >= distributionRows[i].minMmr) {
          idx = i;
        }
      }
      const row = distributionRows[idx];
      const nextRow = distributionRows[idx + 1] || null;
      const span = Math.max(1, row.maxMmr - row.minMmr);
      const frac =
        row.id === 'ssl'
          ? Math.min(0.95, Math.max(0, (safeMmr - row.minMmr) / 300))
          : Math.min(0.99, Math.max(0, (safeMmr - row.minMmr) / span));
      const divIndex = row.id === 'ssl' ? 0 : Math.min(3, Math.floor(frac * 4));
      const division: DivisionNumeral | null =
        row.id === 'ssl' ? null : DIVISIONS[divIndex];

      const betterThanPct = Math.min(
        99.99,
        Math.max(0.1, row.cumulativeBelowPct + frac * row.sharePct)
      );
      const topPct = Math.max(0.01, 100 - betterThanPct);
      const mmrToNextTier = nextRow ? Math.max(0, nextRow.minMmr - safeMmr) : 0;

      return {
        row,
        nextRow,
        division,
        estimatedMmr: safeMmr,
        betterThanPct,
        topPct,
        mmrToNextTier,
      };
    }

    const rowIndex = Math.max(
      0,
      distributionRows.findIndex((r) => r.id === selectedRankId)
    );
    const row = distributionRows[rowIndex];
    const nextRow = distributionRows[rowIndex + 1] || null;
    const divIdx = row.id === 'ssl' ? 0 : DIVISIONS.indexOf(selectedDivision);
    const midpointFrac = row.id === 'ssl' ? 0.5 : (divIdx + 0.5) / 4;
    const estimatedMmr = Math.round(
      row.minMmr + midpointFrac * (row.maxMmr - row.minMmr)
    );
    const betterThanPct = Math.min(
      99.99,
      Math.max(0.1, row.cumulativeBelowPct + midpointFrac * row.sharePct)
    );
    const topPct = Math.max(0.01, 100 - betterThanPct);
    const mmrToNextTier = nextRow ? Math.max(0, nextRow.minMmr - estimatedMmr) : 0;

    return {
      row,
      nextRow,
      division: row.id === 'ssl' ? null : selectedDivision,
      estimatedMmr,
      betterThanPct,
      topPct,
      mmrToNextTier,
    };
  }, [inputMode, mmrValue, distributionRows, selectedRankId, selectedDivision]);

  const groupSummaries = useMemo(() => {
    const groups: Array<{
      tierGroup: string;
      sharePct: number;
      minMmr: number;
      topAtOrAbovePct: number;
      rows: DistributionRow[];
    }> = [];
    for (const row of distributionRows) {
      let existing = groups.find((g) => g.tierGroup === row.tierGroup);
      if (!existing) {
        existing = {
          tierGroup: row.tierGroup,
          sharePct: 0,
          minMmr: row.minMmr,
          topAtOrAbovePct: row.topAtOrAbovePct,
          rows: [],
        };
        groups.push(existing);
      }
      existing.sharePct += row.sharePct;
      existing.rows.push(row);
    }
    return groups;
  }, [distributionRows]);

  const maxTierShare = useMemo(
    () => Math.max(...distributionRows.map((r) => r.sharePct), 1),
    [distributionRows]
  );
  const maxGroupShare = useMemo(
    () => Math.max(...groupSummaries.map((g) => g.sharePct), 1),
    [groupSummaries]
  );

  const activeStyle =
    TIER_GROUP_STYLE[resolvedState.row.tierGroup] || TIER_GROUP_STYLE.Bronze;

  return (
    <div className="space-y-6">
      {/* Estimate Disclaimer Banner */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">Official-Based vs Estimated Distributions:</span> Core &amp; Extra Mode shares (2v2, 3v3, 1v1, Rumble, Hoops, Dropshot, Snowday) are rounded seasonal estimates derived from Psyonix/Epic official end-of-season distributions. <span className="font-bold">Scheduled Tournaments</span> has no official Psyonix % table and uses a separate rough community estimate.
        </p>
      </div>

      {/* Input Panel + Percentile Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Playlist, Mode Toggle & Rank/MMR Inputs */}
        <div className="lg:col-span-6 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-violet-400" />
              Select Playlist &amp; Rank or MMR
            </h3>

            {/* Mode Toggle */}
            <div className="flex items-center rounded-xl bg-zinc-950 border border-zinc-800 p-1 text-xs">
              <button
                type="button"
                onClick={() => setInputMode('rank')}
                className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  inputMode === 'rank'
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Pick Rank
              </button>
              <button
                type="button"
                onClick={() => setInputMode('mmr')}
                className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  inputMode === 'mmr'
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Enter MMR
              </button>
            </div>
          </div>

          {/* Playlist Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-400 block">Playlist</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RL_PLAYLISTS.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setPlaylistId(pl.id)}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer truncate ${
                    playlistId === pl.id
                      ? 'bg-sky-600/20 border-sky-500 text-white'
                      : 'bg-zinc-950/75 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {pl.shortName}
                </button>
              ))}
            </div>
          </div>

          {inputMode === 'rank' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">Rank Tier</span>
                <select
                  value={selectedRankId}
                  onChange={(e) => setSelectedRankId(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2.5 text-sm font-bold text-white focus:border-violet-500 focus:outline-none cursor-pointer"
                >
                  {distributionRows.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.name} ({row.minMmr}+ MMR)
                    </option>
                  ))}
                </select>
              </label>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300 block">Division</span>
                {selectedRankId === 'ssl' ? (
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-xs text-zinc-400">
                    Supersonic Legend has no divisions
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {DIVISIONS.map((div) => (
                      <button
                        key={div}
                        type="button"
                        onClick={() => setSelectedDivision(div)}
                        className={`py-2.5 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
                          selectedDivision === div
                            ? 'bg-violet-600 border-violet-500 text-white'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        Div {div}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">
                  Enter {activePlaylist.shortName} MMR
                </span>
                <span className="font-bold text-sky-300">{mmrValue} MMR</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  max={2600}
                  value={mmrValue}
                  onChange={(e) => setMmrValue(Math.max(0, Number(e.target.value) || 0))}
                  className="w-32 rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm font-bold text-white focus:border-violet-500 focus:outline-none"
                />
                <input
                  type="range"
                  min={0}
                  max={2100}
                  step={5}
                  value={Math.min(2100, mmrValue)}
                  onChange={(e) => setMmrValue(Number(e.target.value))}
                  className="flex-1 accent-violet-500 cursor-pointer"
                />
              </div>
            </div>
          )}

          <p className="text-[11px] text-zinc-400 leading-relaxed pt-1 border-t border-zinc-800/80">
            {activePlaylist.description}{' '}
            <span className="text-amber-300 font-semibold">
              {playlistId === 'tournaments'
                ? '(Rough Unverified Estimate — no official Psyonix Tournament % release.)'
                : '(Historical Psyonix seasonal distribution estimate.)'}
            </span>{' '}
            Tip: click any bar or row below to jump straight to that rank.
          </p>
        </div>

        {/* Right: Percentile Hero Card */}
        <div className="lg:col-span-6 rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900/95 to-zinc-950 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                {activePlaylist.shortName} Estimated Standing
              </div>
              <div className="flex items-center gap-2.5 mt-1">
                <h3 className={`text-2xl sm:text-3xl font-extrabold ${activeStyle.textClass}`}>
                  {resolvedState.row.name}
                  {resolvedState.division ? ` Div ${resolvedState.division}` : ''}
                </h3>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-lg border text-xs font-bold ${activeStyle.badgeClass}`}
            >
              ~{resolvedState.estimatedMmr} MMR
            </span>
          </div>

          {/* Primary Percentile KPIs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> Top Percentile (Est.)
              </div>
              <div className="text-3xl font-extrabold text-white">
                Top {resolvedState.topPct < 1 ? resolvedState.topPct.toFixed(2) : resolvedState.topPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-zinc-400">of ranked {activePlaylist.shortName} players</div>
            </div>

            <div className="rounded-xl border border-sky-500/35 bg-sky-950/20 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5" /> Better Than (Est.)
              </div>
              <div className="text-3xl font-extrabold text-white">
                {resolvedState.betterThanPct > 99 ? resolvedState.betterThanPct.toFixed(2) : resolvedState.betterThanPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-zinc-400">of ranked playlist population</div>
            </div>
          </div>

          {/* Share & Cumulative Stats */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-3">
              <div className="text-zinc-400 text-[11px]">In {resolvedState.row.name}</div>
              <div className="font-extrabold text-white mt-0.5">
                ~{resolvedState.row.sharePct.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-3">
              <div className="text-zinc-400 text-[11px]">At or Above Tier</div>
              <div className="font-extrabold text-white mt-0.5">
                {resolvedState.row.topAtOrAbovePct < 1
                  ? resolvedState.row.topAtOrAbovePct.toFixed(2)
                  : resolvedState.row.topAtOrAbovePct.toFixed(1)}
                %
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-3">
              <div className="text-zinc-400 text-[11px]">
                {resolvedState.nextRow ? `To ${resolvedState.nextRow.shortLabel}` : 'Peak Rank'}
              </div>
              <div className="font-extrabold text-amber-300 mt-0.5">
                {resolvedState.nextRow ? `+${resolvedState.mmrToNextTier} MMR` : 'SSL Top'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Distribution Chart */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-violet-400" />
              {activePlaylist.shortName} Rank Distribution Chart (Est. %)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Your highlighted tier shows where you sit along the competitive bell curve from Bronze I to Supersonic Legend.
            </p>
          </div>

          <div className="flex items-center rounded-xl bg-zinc-950 border border-zinc-800 p-1 text-xs self-start">
            <button
              type="button"
              onClick={() => setChartView('tiers')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                chartView === 'tiers'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              All 22 Ranks
            </button>
            <button
              type="button"
              onClick={() => setChartView('groups')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                chartView === 'groups'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              8 Tier Groups
            </button>
          </div>
        </div>

        {chartView === 'tiers' ? (
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[680px] flex items-end justify-between gap-1.5 h-56 pt-8 px-2 bg-zinc-950/75 rounded-xl border border-zinc-800/80">
              {distributionRows.map((row) => {
                const isSelected = row.id === resolvedState.row.id;
                const style = TIER_GROUP_STYLE[row.tierGroup] || TIER_GROUP_STYLE.Bronze;
                const heightPct = Math.max(4, Math.round((row.sharePct / maxTierShare) * 100));
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => {
                      setInputMode('rank');
                      setSelectedRankId(row.id);
                    }}
                    className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                    title={`${row.name}: ~${row.sharePct.toFixed(2)}% of players (${row.minMmr}+ MMR)`}
                  >
                    {isSelected && (
                      <span className="mb-1 px-1.5 py-0.5 rounded bg-emerald-500 text-zinc-950 text-[9px] font-extrabold uppercase tracking-wider">
                        You
                      </span>
                    )}
                    <span
                      className={`text-[9px] font-mono mb-1 ${
                        isSelected ? 'text-white font-bold' : 'text-zinc-500 group-hover:text-zinc-300'
                      }`}
                    >
                      {row.sharePct >= 1 ? row.sharePct.toFixed(1) : row.sharePct.toFixed(2)}%
                    </span>
                    <div
                      className={`w-full rounded-t-md bg-gradient-to-t ${style.barClass} transition-all ${
                        isSelected
                          ? 'ring-2 ring-white shadow-lg shadow-emerald-400/20 opacity-100'
                          : 'opacity-70 group-hover:opacity-100'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span
                      className={`mt-1.5 mb-1.5 text-[10px] font-bold ${
                        isSelected ? 'text-emerald-300' : 'text-zinc-400'
                      }`}
                    >
                      {row.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 bg-zinc-950/75 rounded-xl border border-zinc-800/80 p-4">
            {groupSummaries.map((group) => {
              const isSelected = group.tierGroup === resolvedState.row.tierGroup;
              const style = TIER_GROUP_STYLE[group.tierGroup] || TIER_GROUP_STYLE.Bronze;
              const widthPct = Math.max(2, Math.round((group.sharePct / maxGroupShare) * 100));
              return (
                <button
                  key={group.tierGroup}
                  type="button"
                  onClick={() => {
                    setInputMode('rank');
                    setSelectedRankId(group.rows[0].id);
                  }}
                  className={`w-full text-left rounded-lg p-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-900 ring-1 ring-emerald-400/60'
                      : 'hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={`font-bold ${style.textClass}`}>
                      {group.tierGroup}
                      {isSelected && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px]">
                          Your Tier
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-zinc-300">
                      ~{group.sharePct.toFixed(2)}% ({group.minMmr}+ MMR)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${style.barClass}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Complete Rank Distribution Table */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-400" />
            <h3 className="text-base font-bold text-white">
              {activePlaylist.shortName} Estimated Player % Per Rank
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            Click any rank row to inspect percentile
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">Rank Tier</th>
                <th className="px-4 py-3 font-semibold">Est. Min MMR</th>
                <th className="px-4 py-3 font-semibold">Est. % in Rank</th>
                <th className="px-4 py-3 font-semibold">Top X% (At/Above)</th>
                <th className="px-4 py-3 font-semibold">Population Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 bg-zinc-900/40 text-zinc-200">
              {distributionRows.map((row) => {
                const isSelected = row.id === resolvedState.row.id;
                const style = TIER_GROUP_STYLE[row.tierGroup] || TIER_GROUP_STYLE.Bronze;
                const barWidth = Math.max(2, Math.round((row.sharePct / maxTierShare) * 100));
                return (
                  <tr
                    key={row.id}
                    onClick={() => {
                      setInputMode('rank');
                      setSelectedRankId(row.id);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-950/35' : 'hover:bg-zinc-800/40'
                    }`}
                  >
                    <td className="px-4 py-2.5 font-bold whitespace-nowrap">
                      <span className={style.textClass}>{row.name}</span>
                      {isSelected && (
                        <span className="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> Selected
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-zinc-300">{row.minMmr}+</td>
                    <td className="px-4 py-2.5 font-bold text-white">
                      ~{row.sharePct.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 font-mono text-emerald-300">
                      Top {row.topAtOrAbovePct < 1 ? row.topAtOrAbovePct.toFixed(2) : row.topAtOrAbovePct.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 w-44">
                      <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${style.barClass}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
