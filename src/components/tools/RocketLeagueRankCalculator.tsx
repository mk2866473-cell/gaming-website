/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  Trophy,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

export type RlPlaylistId =
  | '2v2'
  | '3v3'
  | '1v1'
  | 'rumble'
  | 'hoops'
  | 'dropshot'
  | 'snowday'
  | 'tournaments';

export interface RlRankBracket {
  id: string;
  name: string;
  tierGroup: string;
  minMmr: number;
  maxMmr: number; // Next rank threshold (or display cap for SSL)
  hasDivisions: boolean;
  colorClass: string;
  barGradient: string;
  bgClass: string;
  borderClass: string;
}

export interface RlPlaylistConfig {
  id: RlPlaylistId;
  name: string;
  shortName: string;
  category: 'Core Competitive' | 'Extra Modes' | 'Tournament';
  description: string;
  thresholds: Array<{
    id: string;
    name: string;
    tierGroup: string;
    minMmr: number;
  }>;
}

const RANK_STYLE_MAP: Record<
  string,
  { colorClass: string; barGradient: string; bgClass: string; borderClass: string }
> = {
  Bronze: {
    colorClass: 'text-amber-600',
    barGradient: 'from-amber-700 to-amber-800',
    bgClass: 'bg-amber-950/35',
    borderClass: 'border-amber-800/60',
  },
  Silver: {
    colorClass: 'text-slate-300',
    barGradient: 'from-slate-400 to-slate-500',
    bgClass: 'bg-slate-800/40',
    borderClass: 'border-slate-600/60',
  },
  Gold: {
    colorClass: 'text-amber-400',
    barGradient: 'from-amber-400 to-yellow-500',
    bgClass: 'bg-amber-900/30',
    borderClass: 'border-amber-500/50',
  },
  Platinum: {
    colorClass: 'text-cyan-400',
    barGradient: 'from-cyan-400 to-sky-500',
    bgClass: 'bg-cyan-950/35',
    borderClass: 'border-cyan-500/50',
  },
  Diamond: {
    colorClass: 'text-blue-400',
    barGradient: 'from-blue-500 to-indigo-500',
    bgClass: 'bg-blue-950/40',
    borderClass: 'border-blue-500/50',
  },
  Champion: {
    colorClass: 'text-purple-400',
    barGradient: 'from-purple-500 to-fuchsia-500',
    bgClass: 'bg-purple-950/40',
    borderClass: 'border-purple-500/50',
  },
  'Grand Champion': {
    colorClass: 'text-rose-400',
    barGradient: 'from-rose-500 to-red-600',
    bgClass: 'bg-rose-950/40',
    borderClass: 'border-rose-500/50',
  },
  'Supersonic Legend': {
    colorClass: 'text-white',
    barGradient: 'from-zinc-100 via-sky-200 to-fuchsia-200',
    bgClass: 'bg-zinc-800/80',
    borderClass: 'border-zinc-200/70',
  },
};

function buildThresholds(starts: number[]): Array<{ id: string; name: string; tierGroup: string; minMmr: number }> {
  const specs: Array<{ id: string; name: string; tierGroup: string }> = [
    { id: 'b1', name: 'Bronze I', tierGroup: 'Bronze' },
    { id: 'b2', name: 'Bronze II', tierGroup: 'Bronze' },
    { id: 'b3', name: 'Bronze III', tierGroup: 'Bronze' },
    { id: 's1', name: 'Silver I', tierGroup: 'Silver' },
    { id: 's2', name: 'Silver II', tierGroup: 'Silver' },
    { id: 's3', name: 'Silver III', tierGroup: 'Silver' },
    { id: 'g1', name: 'Gold I', tierGroup: 'Gold' },
    { id: 'g2', name: 'Gold II', tierGroup: 'Gold' },
    { id: 'g3', name: 'Gold III', tierGroup: 'Gold' },
    { id: 'p1', name: 'Platinum I', tierGroup: 'Platinum' },
    { id: 'p2', name: 'Platinum II', tierGroup: 'Platinum' },
    { id: 'p3', name: 'Platinum III', tierGroup: 'Platinum' },
    { id: 'd1', name: 'Diamond I', tierGroup: 'Diamond' },
    { id: 'd2', name: 'Diamond II', tierGroup: 'Diamond' },
    { id: 'd3', name: 'Diamond III', tierGroup: 'Diamond' },
    { id: 'c1', name: 'Champion I', tierGroup: 'Champion' },
    { id: 'c2', name: 'Champion II', tierGroup: 'Champion' },
    { id: 'c3', name: 'Champion III', tierGroup: 'Champion' },
    { id: 'gc1', name: 'Grand Champion I', tierGroup: 'Grand Champion' },
    { id: 'gc2', name: 'Grand Champion II', tierGroup: 'Grand Champion' },
    { id: 'gc3', name: 'Grand Champion III', tierGroup: 'Grand Champion' },
    { id: 'ssl', name: 'Supersonic Legend', tierGroup: 'Supersonic Legend' },
  ];
  return specs.map((spec, idx) => ({
    ...spec,
    minMmr: starts[idx],
  }));
}

export const RL_PLAYLISTS: RlPlaylistConfig[] = [
  {
    id: '2v2',
    name: '2v2 Doubles (Ranked)',
    shortName: '2v2 Doubles',
    category: 'Core Competitive',
    description: 'Most active competitive playlist with higher top-end MMR spread (GC1 ~1,435, SSL ~1,860).',
    thresholds: buildThresholds([
      0, 175, 235, 295, 355, 415, 475, 535, 595, 655, 715, 775, 835, 915, 995, 1075, 1195, 1315,
      1435, 1575, 1715, 1860,
    ]),
  },
  {
    id: '3v3',
    name: '3v3 Standard (Ranked)',
    shortName: '3v3 Standard',
    category: 'Core Competitive',
    description: 'Classic 3-player competitive mode; uses the same estimated MMR thresholds as 2v2 Doubles (GC1 ~1,435, SSL ~1,860), with natural team MMR spread in 3s.',
    thresholds: buildThresholds([
      0, 175, 235, 295, 355, 415, 475, 535, 595, 655, 715, 775, 835, 915, 995, 1075, 1195, 1315,
      1435, 1575, 1715, 1860,
    ]),
  },
  {
    id: '1v1',
    name: '1v1 Solo Duel (Ranked)',
    shortName: '1v1 Duel',
    category: 'Core Competitive',
    description: 'Compressed high-rank thresholds compared to 2v2/3v3 (GC1 starts near ~1,175, SSL ~1,340).',
    thresholds: buildThresholds([
      0, 155, 215, 275, 335, 395, 455, 515, 575, 635, 695, 755, 815, 875, 935, 995, 1055, 1115,
      1175, 1230, 1285, 1340,
    ]),
  },
  {
    id: 'rumble',
    name: 'Rumble (Competitive Extra)',
    shortName: 'Rumble',
    category: 'Extra Modes',
    description: 'Power-up competitive Extra Mode with community-estimated compressed Champion through SSL thresholds.',
    thresholds: buildThresholds([
      0, 155, 215, 275, 335, 395, 455, 515, 575, 635, 695, 755, 815, 875, 935, 995, 1055, 1115,
      1175, 1235, 1295, 1355,
    ]),
  },
  {
    id: 'hoops',
    name: 'Hoops (2v2 Basketball)',
    shortName: 'Hoops',
    category: 'Extra Modes',
    description: 'Aerial-focused 2v2 Extra Mode with community-estimated cutoffs (GC1 ~1,135, SSL ~1,315 est.).',
    thresholds: buildThresholds([
      0, 155, 215, 275, 335, 395, 455, 515, 575, 635, 695, 755, 805, 855, 915, 975, 1030, 1085,
      1135, 1195, 1255, 1315,
    ]),
  },
  {
    id: 'dropshot',
    name: 'Dropshot (Competitive Extra)',
    shortName: 'Dropshot',
    category: 'Extra Modes',
    description: 'Lower-population Extra Mode with community-estimated tighter MMR brackets (GC1 ~1,075, SSL ~1,255 est.).',
    thresholds: buildThresholds([
      0, 155, 205, 255, 305, 365, 425, 485, 545, 605, 665, 715, 775, 835, 895, 940, 985, 1030,
      1075, 1135, 1195, 1255,
    ]),
  },
  {
    id: 'snowday',
    name: 'Snowday (Hockey Mode)',
    shortName: 'Snowday',
    category: 'Extra Modes',
    description: 'Puck physics Extra Mode with community-estimated compressed thresholds (seasonal queue rotation affects MMR pools).',
    thresholds: buildThresholds([
      0, 155, 205, 255, 305, 365, 425, 485, 545, 605, 665, 715, 775, 835, 895, 940, 985, 1030,
      1075, 1135, 1195, 1255,
    ]),
  },
  {
    id: 'tournaments',
    name: 'Scheduled Tournaments',
    shortName: 'Tournaments',
    category: 'Tournament',
    description: 'Independent Tournament MMR bracket (unverified community estimate — Psyonix does not publish official Tournament rank cutoffs).',
    thresholds: buildThresholds([
      0, 175, 235, 295, 355, 415, 475, 535, 595, 655, 715, 775, 835, 915, 995, 1075, 1195, 1315,
      1435, 1575, 1715, 1855,
    ]),
  },
];

const DIVISION_NUMERALS = ['I', 'II', 'III', 'IV'] as const;

export default function RocketLeagueRankCalculator() {
  const [playlistId, setPlaylistId] = useState<RlPlaylistId>('2v2');
  const [mmrInput, setMmrInput] = useState<number>(965);
  const [avgGainPerWin, setAvgGainPerWin] = useState<number>(9);

  const activePlaylist = useMemo(
    () => RL_PLAYLISTS.find((p) => p.id === playlistId) || RL_PLAYLISTS[0],
    [playlistId]
  );

  // Build full rank brackets for active playlist
  const brackets: RlRankBracket[] = useMemo(() => {
    const list = activePlaylist.thresholds;
    return list.map((item, idx) => {
      const next = list[idx + 1];
      const maxMmr = next ? next.minMmr : item.minMmr + 250;
      const styles = RANK_STYLE_MAP[item.tierGroup] || RANK_STYLE_MAP.Bronze;
      return {
        id: item.id,
        name: item.name,
        tierGroup: item.tierGroup,
        minMmr: item.minMmr,
        maxMmr,
        hasDivisions: item.id !== 'ssl',
        ...styles,
      };
    });
  }, [activePlaylist]);

  const safeMmr = Math.max(0, Math.min(3000, Number.isFinite(mmrInput) ? mmrInput : 0));

  const calculation = useMemo(() => {
    let rankIdx = 0;
    for (let i = 0; i < brackets.length; i++) {
      if (safeMmr >= brackets[i].minMmr) {
        rankIdx = i;
      }
    }

    const currentRank = brackets[rankIdx];
    const nextRank = rankIdx < brackets.length - 1 ? brackets[rankIdx + 1] : null;
    const prevRank = rankIdx > 0 ? brackets[rankIdx - 1] : null;

    const span = Math.max(1, currentRank.maxMmr - currentRank.minMmr);
    const mmrIntoRank = Math.max(0, safeMmr - currentRank.minMmr);
    const rankProgressPct = currentRank.hasDivisions
      ? Math.min(100, Math.max(0, (mmrIntoRank / span) * 100))
      : 100;

    // Division breakdown (Div I–IV evenly spaced within rank threshold span)
    let divisionIndex = 0;
    let divisionLabel = 'Single Tier';
    let mmrToNextDivision = 0;
    let nextDivisionLabel = 'Max Rank';
    let divisionStartMmr = currentRank.minMmr;
    let divisionEndMmr = currentRank.maxMmr;

    if (currentRank.hasDivisions) {
      const divWidth = span / 4;
      divisionIndex = Math.min(3, Math.floor(mmrIntoRank / divWidth));
      divisionLabel = `Division ${DIVISION_NUMERALS[divisionIndex]}`;
      divisionStartMmr = Math.round(currentRank.minMmr + divisionIndex * divWidth);
      divisionEndMmr =
        divisionIndex === 3
          ? currentRank.maxMmr
          : Math.round(currentRank.minMmr + (divisionIndex + 1) * divWidth);
      mmrToNextDivision = Math.max(0, divisionEndMmr - safeMmr);
      nextDivisionLabel =
        divisionIndex < 3
          ? `${currentRank.name} Div ${DIVISION_NUMERALS[divisionIndex + 1]}`
          : nextRank
          ? `${nextRank.name} Div I`
          : 'Max Rank';
    }

    const mmrToNextRank = nextRank ? Math.max(0, nextRank.minMmr - safeMmr) : 0;
    const mmrBufferAbovePrev = prevRank ? Math.max(0, safeMmr - currentRank.minMmr) : safeMmr;

    // Typical RL promotion/demotion overlap buffer (~12 MMR margin below rank floor before demotion triggers)
    const demotionFloorEstimate = prevRank ? Math.max(0, currentRank.minMmr - 12) : 0;
    const mmrBeforeDemotion = prevRank ? Math.max(0, safeMmr - demotionFloorEstimate) : safeMmr;

    const gain = Math.max(1, avgGainPerWin || 9);
    const winsToNextDiv = Math.ceil(mmrToNextDivision / gain);
    const winsToNextRank = Math.ceil(mmrToNextRank / gain);

    return {
      rankIdx,
      currentRank,
      nextRank,
      prevRank,
      divisionIndex,
      divisionLabel,
      divisionStartMmr,
      divisionEndMmr,
      mmrToNextDivision,
      nextDivisionLabel,
      mmrToNextRank,
      mmrBufferAbovePrev,
      demotionFloorEstimate,
      mmrBeforeDemotion,
      rankProgressPct,
      winsToNextDiv,
      winsToNextRank,
    };
  }, [brackets, safeMmr, avgGainPerWin]);

  // Tier group summaries for visual rank ladder (8 tier groups: Bronze -> SSL)
  const ladderGroups = useMemo(() => {
    const groups: Array<{
      tierGroup: string;
      ranks: RlRankBracket[];
      minMmr: number;
      maxMmr: number;
      colorClass: string;
      barGradient: string;
      bgClass: string;
      borderClass: string;
    }> = [];

    for (const b of brackets) {
      const existing = groups.find((g) => g.tierGroup === b.tierGroup);
      if (existing) {
        existing.ranks.push(b);
        existing.maxMmr = b.maxMmr;
      } else {
        groups.push({
          tierGroup: b.tierGroup,
          ranks: [b],
          minMmr: b.minMmr,
          maxMmr: b.maxMmr,
          colorClass: b.colorClass,
          barGradient: b.barGradient,
          bgClass: b.bgClass,
          borderClass: b.borderClass,
        });
      }
    }
    return groups;
  }, [brackets]);

  return (
    <div className="space-y-8">
      {/* Header & Playlist Controls */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-950/60 border border-sky-700/40 rounded-xl text-sky-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Rocket League Rank &amp; MMR Calculator
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Look up your rank division, promotion gap, demotion buffer, and playlist MMR thresholds
              </p>
            </div>
          </div>
          <span className="text-xs bg-amber-950/60 text-amber-300 px-3 py-1.5 rounded-full border border-amber-700/50 self-start md:self-auto">
            Estimated Thresholds (Vary by Season &amp; Playlist)
          </span>
        </div>

        {/* Playlist Buttons */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
            Select Competitive Playlist:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {RL_PLAYLISTS.map((pl) => {
              const isSelected = pl.id === playlistId;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setPlaylistId(pl.id)}
                  className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-950/60 border-sky-500 text-white shadow-sm'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="text-xs font-bold">{pl.shortName}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">{pl.category}</div>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-zinc-400">{activePlaylist.description}</p>
          {activePlaylist.category !== 'Core Competitive' && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-[11px] text-amber-200 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Estimated {activePlaylist.category} Cutoffs:</strong> Psyonix does not publish official live MMR tables for {activePlaylist.shortName}, and smaller/rotating pools shift boundary cutoffs each season.
              </span>
            </div>
          )}
        </div>

        {/* MMR Input & Quick Benchmarks */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 items-end">
          <div className="md:col-span-5">
            <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between mb-1.5">
              <span>Current Playlist MMR</span>
              <span className="text-[11px] font-mono text-zinc-500">0 – 2,500+</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                max={3000}
                step={5}
                value={mmrInput}
                onChange={(e) => setMmrInput(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-zinc-950 border border-zinc-700 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-lg px-4 py-2.5 text-white font-mono text-base"
              />
              <span className="absolute right-3.5 top-3 text-xs font-mono text-zinc-500">MMR</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between mb-1.5">
              <span>Avg MMR / Win</span>
              <span className="text-[11px] font-mono text-zinc-500">Default ~9</span>
            </label>
            <input
              type="number"
              min={5}
              max={25}
              value={avgGainPerWin}
              onChange={(e) => setAvgGainPerWin(Math.max(1, parseInt(e.target.value, 10) || 9))}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-sky-500 rounded-lg px-3 py-2.5 text-white font-mono text-sm"
            />
          </div>

          <div className="md:col-span-4 flex flex-wrap gap-1.5">
            {[
              { label: 'Gold II', mmr: 550 },
              { label: 'Plat II', mmr: 730 },
              { label: 'Diamond II', mmr: 940 },
              { label: 'Champ I', mmr: 1095 },
              { label: 'GC I', mmr: 1450 },
              { label: 'SSL', mmr: 1875 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setMmrInput(p.mmr)}
                className="px-2.5 py-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-xs border border-zinc-700 transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Standing & Gaps Readout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hero Current Rank Card */}
        <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div>
            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-sky-400" />
              Estimated Rank ({activePlaylist.shortName})
            </div>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className={`text-3xl sm:text-4xl font-extrabold ${calculation.currentRank.colorClass}`}>
                  {calculation.currentRank.name}
                </div>
                <div className="text-sm font-semibold text-zinc-300 mt-1 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {calculation.divisionLabel}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-mono font-bold text-white">
                  {safeMmr.toLocaleString()}
                </div>
                <div className="text-xs text-zinc-500 font-mono">Current MMR</div>
              </div>
            </div>
          </div>

          {/* Division/Rank Progress Bar */}
          <div className="space-y-2 pt-3 border-t border-zinc-800">
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span>{calculation.currentRank.minMmr} MMR</span>
              <span className="text-zinc-200 font-semibold">
                {calculation.currentRank.hasDivisions
                  ? `Rank Progress: ${calculation.rankProgressPct.toFixed(0)}%`
                  : 'Top Competitive Tier'}
              </span>
              <span>
                {calculation.nextRank
                  ? `${calculation.currentRank.maxMmr} MMR`
                  : `${calculation.currentRank.minMmr}+ MMR`}
              </span>
            </div>
            <div className="w-full h-3 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${calculation.currentRank.barGradient} transition-all duration-300`}
                style={{ width: `${calculation.rankProgressPct}%` }}
              />
            </div>

            {calculation.currentRank.hasDivisions && (
              <div className="grid grid-cols-4 gap-1.5 pt-2">
                {DIVISION_NUMERALS.map((num, idx) => {
                  const isCurrentDiv = idx === calculation.divisionIndex;
                  return (
                    <div
                      key={num}
                      className={`py-1.5 px-2 rounded text-center text-[11px] font-bold border ${
                        isCurrentDiv
                          ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                          : idx < calculation.divisionIndex
                          ? 'bg-zinc-800/60 border-zinc-700 text-zinc-400'
                          : 'bg-zinc-950/50 border-zinc-800/70 text-zinc-600'
                      }`}
                    >
                      Div {num}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 4 Key Delta Metrics */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4 text-cyan-400" />
              MMR to Next Division
            </div>
            <div className="text-2xl font-bold font-mono text-cyan-400">
              {calculation.nextRank || calculation.divisionIndex < 3
                ? `+${calculation.mmrToNextDivision} MMR`
                : '0 MMR'}
            </div>
            <div className="text-xs text-zinc-400">
              Target: <strong className="text-zinc-200">{calculation.nextDivisionLabel}</strong>
            </div>
            <div className="text-[11px] text-zinc-500 pt-1 font-mono">
              ~{calculation.winsToNextDiv} net {calculation.winsToNextDiv === 1 ? 'win' : 'wins'} at +
              {avgGainPerWin} MMR/win
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              MMR to Next Rank Tier
            </div>
            <div className="text-2xl font-bold font-mono text-purple-400">
              {calculation.nextRank ? `+${calculation.mmrToNextRank} MMR` : 'Max Tier'}
            </div>
            <div className="text-xs text-zinc-400">
              Target:{' '}
              <strong className="text-zinc-200">
                {calculation.nextRank ? calculation.nextRank.name : 'Supersonic Legend'}
              </strong>
            </div>
            <div className="text-[11px] text-zinc-500 pt-1 font-mono">
              {calculation.nextRank
                ? `~${calculation.winsToNextRank} net wins at +${avgGainPerWin} MMR/win`
                : 'Top seasonal playlist tier'}
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              MMR Buffer Above Previous Rank
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              +{calculation.mmrBufferAbovePrev} MMR
            </div>
            <div className="text-xs text-zinc-400">
              Above{' '}
              <strong className="text-zinc-200">
                {calculation.prevRank
                  ? `${calculation.prevRank.name} ceiling (${calculation.currentRank.minMmr})`
                  : '0 MMR floor'}
              </strong>
            </div>
            <div className="text-[11px] text-zinc-500 pt-1">
              Raw cushion above the current rank threshold
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
              <ArrowDownRight className="w-4 h-4 text-amber-400" />
              Est. Demotion Buffer Zone
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400">
              -{calculation.mmrBeforeDemotion} MMR
            </div>
            <div className="text-xs text-zinc-400">
              Est. Drop Point:{' '}
              <strong className="text-zinc-200">
                {calculation.prevRank ? `~${calculation.demotionFloorEstimate} MMR` : 'Cannot Demote'}
              </strong>
            </div>
            <div className="text-[11px] text-zinc-500 pt-1">
              Includes ~12 MMR rank-demotion overlap grace
            </div>
          </div>
        </div>
      </div>

      {/* Visual Rank Ladder (Bronze through Supersonic Legend) */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-sky-400" />
              Visual Rank Ladder — Bronze to Supersonic Legend ({activePlaylist.shortName})
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Click any rank step to inspect its MMR bracket and divisions
            </p>
          </div>
          <span className="text-[11px] text-zinc-500 font-mono">
            Active: {calculation.currentRank.name} ({safeMmr} MMR)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ladderGroups.map((group) => {
            const isActiveGroup = group.tierGroup === calculation.currentRank.tierGroup;
            return (
              <div
                key={group.tierGroup}
                className={`rounded-xl border p-4 transition-all space-y-3 ${
                  isActiveGroup
                    ? `${group.bgClass} ${group.borderClass} ring-1 ring-sky-400/50 shadow-md`
                    : 'bg-zinc-950/60 border-zinc-800/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold ${group.colorClass}`}>{group.tierGroup}</span>
                  {isActiveGroup && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-700/50">
                      Your Tier
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {group.ranks.map((r) => {
                    const isCurrentRank = r.id === calculation.currentRank.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setMmrInput(r.minMmr + 15)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                          isCurrentRank
                            ? 'bg-zinc-800 text-white font-bold border border-sky-500/70'
                            : 'bg-zinc-900/70 text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-200 border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          {isCurrentRank && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                          {r.name}
                        </span>
                        <span className="font-mono text-[11px] shrink-0">
                          {r.minMmr}+
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Complete Rank MMR Threshold Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">
            {activePlaylist.name} — Estimated MMR Thresholds Table
          </h3>
          <span className="text-[11px] text-amber-400/90 font-medium">
            {activePlaylist.category === 'Core Competitive'
              ? 'Note: Thresholds are estimates and vary slightly by season & playlist'
              : `Estimate Notice: ${activePlaylist.category} cutoffs are community estimates`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-semibold">
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Est. Entry MMR (Div I)</th>
                <th className="py-2.5 px-3">Next Rank Floor</th>
                <th className="py-2.5 px-3">Bracket Span</th>
                <th className="py-2.5 px-3">Est. Demote Margin</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-mono">
              {brackets.map((b, idx) => {
                const isCurrent = b.id === calculation.currentRank.id;
                const prev = idx > 0 ? brackets[idx - 1] : null;
                return (
                  <tr
                    key={b.id}
                    className={
                      isCurrent ? 'bg-sky-950/35 text-white font-semibold' : 'hover:bg-zinc-800/30'
                    }
                  >
                    <td className={`py-2 px-3 font-sans font-semibold ${b.colorClass}`}>
                      {b.name}
                    </td>
                    <td className="py-2 px-3">{b.minMmr} MMR</td>
                    <td className="py-2 px-3 text-zinc-400">
                      {b.hasDivisions ? `${b.maxMmr} MMR` : 'Top Tier'}
                    </td>
                    <td className="py-2 px-3 text-zinc-400">
                      {b.hasDivisions ? `${b.maxMmr - b.minMmr} MMR` : 'Uncapped'}
                    </td>
                    <td className="py-2 px-3 text-zinc-400">
                      {prev ? `~${Math.max(0, b.minMmr - 12)} MMR` : 'None'}
                    </td>
                    <td className="py-2 px-3 text-right font-sans">
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1 text-[11px] bg-sky-950 text-sky-300 border border-sky-700/60 px-2 py-0.5 rounded-full">
                          Your Rank ({calculation.divisionLabel})
                        </span>
                      ) : safeMmr > b.minMmr ? (
                        <span className="text-[11px] text-emerald-400/80">Cleared</span>
                      ) : (
                        <span className="text-[11px] text-zinc-500">
                          +{b.minMmr - safeMmr} MMR
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-zinc-950/60 border border-zinc-800 rounded-lg p-3.5 text-xs text-zinc-400 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p>
            <strong>Season &amp; Calibration Note:</strong> Psyonix periodically adjusts soft-reset
            compression and rank cutoff points between competitive seasons. Promotion into a new
            rank requires crossing the upper threshold (e.g. ~1,075 MMR for Champion I in 2v2/3v3),
            while demoting typically triggers ~10–15 MMR below that boundary due to Rocket League&apos;s
            anti-yo-yo overlap buffer.
          </p>
        </div>
      </div>
    </div>
  );
}
