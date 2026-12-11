/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  HelpCircle,
  Info,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  DOTA2_RANK_BRACKETS,
  calculateDotaClimb,
  getDota2RankFromMmr,
} from '../../data/dota2MmrData';

const MMR_PRESETS = [
  { label: 'Herald', mmr: 500 },
  { label: 'Guardian', mmr: 1200 },
  { label: 'Crusader', mmr: 1900 },
  { label: 'Archon', mmr: 2600 },
  { label: 'Legend', mmr: 3400 },
  { label: 'Ancient', mmr: 4200 },
  { label: 'Divine', mmr: 5000 },
  { label: 'Immortal', mmr: 6000 },
];

const WIN_RATE_PRESETS = [50, 52, 55, 60, 65, 70];

export default function Dota2MmrRankCalculator() {
  const [currentMmr, setCurrentMmr] = useState<number>(2450);
  const [winRate, setWinRate] = useState<number>(55);
  const [mmrPerMatch, setMmrPerMatch] = useState<number>(25);
  const [customTargetMmr, setCustomTargetMmr] = useState<number | null>(null);

  // Derived rank details
  const rankDetail = useMemo(() => getDota2RankFromMmr(currentMmr), [currentMmr]);

  // Target MMR (either custom target or default to next rank minimum)
  const targetMmr = useMemo(() => {
    if (customTargetMmr !== null && customTargetMmr > currentMmr) {
      return customTargetMmr;
    }
    if (rankDetail.nextBracket) {
      return rankDetail.nextBracket.minMmr;
    }
    return currentMmr + 500;
  }, [customTargetMmr, currentMmr, rankDetail.nextBracket]);

  const targetRankDetail = useMemo(() => getDota2RankFromMmr(targetMmr), [targetMmr]);

  // Climb math
  const climb = useMemo(
    () => calculateDotaClimb(currentMmr, targetMmr, winRate, mmrPerMatch),
    [currentMmr, targetMmr, winRate, mmrPerMatch]
  );

  // Reset to median Archon level
  const handleReset = () => {
    setCurrentMmr(2450);
    setWinRate(55);
    setMmrPerMatch(25);
    setCustomTargetMmr(null);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Context Card */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Dota 2 Medal, MMR &amp; Climb Simulator
              </h2>
              <p className="text-xs text-slate-400">
                Calibrated across all 8 medal tiers from Herald to Immortal (~25 MMR/win).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls & Parameters (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Current MMR Input */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="current-mmr-input" className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <span>1. Current Matchmaking Rating (MMR)</span>
              </label>
              <span className="text-xs font-mono text-cyan-300 font-semibold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                {currentMmr.toLocaleString()} MMR
              </span>
            </div>

            <div className="space-y-3">
              <input
                id="current-mmr-input"
                type="number"
                min={0}
                max={16000}
                step={25}
                value={currentMmr}
                onChange={(e) => setCurrentMmr(Math.max(0, Math.min(16000, Number(e.target.value) || 0)))}
                className="w-full px-4 py-3 rounded-xl bg-[#0b101d] border border-slate-700 text-white font-mono text-lg font-bold focus:outline-none focus:border-cyan-500"
              />

              <input
                type="range"
                min={0}
                max={8000}
                step={25}
                value={Math.min(8000, currentMmr)}
                onChange={(e) => setCurrentMmr(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
                aria-label="Current MMR slider"
              />

              {/* Quick MMR Presets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {MMR_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setCurrentMmr(p.mmr)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      Math.abs(currentMmr - p.mmr) < 150
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {p.label} ({p.mmr})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Win Rate & Target Settings */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="win-rate-input" className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>2. Expected Ranked Win Rate</span>
              </label>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                winRate > 50
                  ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-800/40 text-rose-300'
              }`}>
                {winRate}% {winRate > 50 ? '(Climbing)' : winRate === 50 ? '(Even)' : '(Dropping)'}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  id="win-rate-input"
                  type="number"
                  min={35}
                  max={90}
                  step={0.5}
                  value={winRate}
                  onChange={(e) => setWinRate(Math.max(30, Math.min(95, Number(e.target.value) || 50)))}
                  className="w-28 px-3 py-2 rounded-xl bg-[#0b101d] border border-slate-700 text-white font-mono text-base font-bold text-center focus:outline-none focus:border-cyan-500"
                />
                <input
                  type="range"
                  min={40}
                  max={80}
                  step={1}
                  value={winRate}
                  onChange={(e) => setWinRate(Number(e.target.value))}
                  className="flex-1 accent-amber-400 cursor-pointer"
                  aria-label="Win rate slider"
                />
              </div>

              {/* Win Rate Quick Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {WIN_RATE_PRESETS.map((wr) => (
                  <button
                    key={wr}
                    type="button"
                    onClick={() => setWinRate(wr)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      winRate === wr
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {wr}% WR
                  </button>
                ))}
              </div>
            </div>

            {/* Match Type / MMR Delta */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400 font-medium">Standard Solo MMR Gain/Loss</span>
              <div className="flex items-center gap-2">
                {[20, 25, 30].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMmrPerMatch(val)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                      mmrPerMatch === val
                        ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                        : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    ±{val} MMR
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Target Medal Goal Selection */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-violet-400" />
                <span>3. Target Goal Medal</span>
              </span>
              <button
                type="button"
                onClick={() => setCustomTargetMmr(null)}
                className="text-[11px] font-semibold text-slate-400 hover:text-violet-300 transition-colors cursor-pointer"
              >
                Auto Next Rank
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['Archon 1', 'Legend 1', 'Ancient 1', 'Divine 1', 'Immortal'].map((tierLabel) => {
                const b = DOTA2_RANK_BRACKETS.find(
                  (item) => (item.star > 0 ? `${item.tierName} ${item.star}` : item.tierName) === tierLabel
                );
                if (!b) return null;
                const isSelected = targetMmr === b.minMmr;
                return (
                  <button
                    key={tierLabel}
                    type="button"
                    onClick={() => setCustomTargetMmr(b.minMmr)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-violet-500/20 border-violet-400 text-white'
                        : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-200">{tierLabel}</div>
                    <div className="text-[11px] font-mono text-slate-400">{b.minMmr} MMR</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Results & Medal Badge (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Main Current Medal Card */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 sm:p-6 space-y-5 relative overflow-hidden">
            <div
              className="absolute -right-16 -top-16 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
              style={{ backgroundColor: rankDetail.bracket.badgeColor }}
            />

            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block">
                  Current Medal
                </span>
                <h3 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <span style={{ color: rankDetail.bracket.badgeColor }}>
                    {rankDetail.fullName}
                  </span>
                </h3>
              </div>
              <div
                className="w-14 h-14 rounded-2xl border flex flex-col items-center justify-center font-bold text-white shadow-lg"
                style={{
                  backgroundColor: `${rankDetail.bracket.badgeColor}15`,
                  borderColor: rankDetail.bracket.badgeColor,
                }}
              >
                <Award className="w-6 h-6" style={{ color: rankDetail.bracket.badgeColor }} />
                {rankDetail.bracket.star > 0 && (
                  <span className="text-[10px] font-mono mt-0.5 font-bold">
                    ★ {rankDetail.bracket.star}
                  </span>
                )}
              </div>
            </div>

            {/* Stars visual representation */}
            {rankDetail.bracket.star > 0 && (
              <div className="flex items-center gap-1.5 justify-center py-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-5 h-5 ${
                      s <= rankDetail.bracket.star
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Progress to Next Star / Tier */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">
                  {rankDetail.nextBracket ? `Progress to ${rankDetail.nextBracket.tierName} ${rankDetail.nextBracket.star || ''}` : 'Top Rank Tier'}
                </span>
                <span className="font-mono text-cyan-300 font-bold">{rankDetail.progressPercent}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${rankDetail.progressPercent}%` }}
                />
              </div>
              {rankDetail.mmrToNextRank > 0 && (
                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>MMR needed for next star:</span>
                  <span className="font-mono text-white font-semibold">+{rankDetail.mmrToNextRank} MMR</span>
                </div>
              )}
            </div>

            {/* Rank Distribution & Percentile Snapshot */}
            <div className="bg-[#0b101d] rounded-xl p-3.5 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Playerbase Standing</span>
                <span className="font-mono font-bold text-emerald-400">
                  Top {(100 - rankDetail.percentile).toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your rating places you higher than <strong className="text-white">{rankDetail.percentile}%</strong> of all active Dota 2 ranked competitors worldwide.
              </p>
            </div>
          </div>

          {/* Climb Calculation Results Card */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white uppercase tracking-wider">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>Climb Pacing to {targetRankDetail.fullName}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#0b101d] border border-slate-800 p-3 rounded-xl text-center">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">MMR Gap</span>
                <span className="text-xl font-bold font-mono text-white">+{climb.deltaMmr}</span>
                <span className="text-[10px] text-slate-500 block">points</span>
              </div>
              <div className="bg-[#0b101d] border border-slate-800 p-3 rounded-xl text-center">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Net Wins</span>
                <span className="text-xl font-bold font-mono text-cyan-300">
                  {climb.netWinsNeeded}
                </span>
                <span className="text-[10px] text-slate-500 block">unanswered wins</span>
              </div>
            </div>

            {climb.isClimbing ? (
              <div className="space-y-3 bg-[#0b101d] border border-slate-800 p-3.5 rounded-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Net Gain Per Match:</span>
                  <span className="font-mono font-bold text-emerald-400">+{climb.netMmrPerGame} MMR</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Est. Total Matches:</span>
                  <span className="font-mono font-bold text-white">{climb.estimatedGames} games</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Est. Match Record:</span>
                  <span className="font-mono text-slate-300">
                    <span className="text-emerald-400 font-bold">{climb.estimatedWins}W</span> –{' '}
                    <span className="text-rose-400 font-bold">{climb.estimatedLosses}L</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Est. Playtime (~38m/match):</span>
                  </span>
                  <span className="font-mono font-bold text-amber-300">~{climb.estimatedHours} hrs</span>
                </div>
              </div>
            ) : (
              <div className="bg-rose-950/20 border border-rose-800/30 rounded-xl p-3 text-xs text-rose-300 flex items-start gap-2">
                <TrendingDown className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong>No Net Gain:</strong> With a {winRate}% win rate, your expected net rating change is {climb.netMmrPerGame} MMR per game. Increase win rate above 50% to simulate positive rank progress.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Global Dota 2 Rank Distribution Table */}
      <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <span>Dota 2 Ranked Medal Tier Distribution</span>
            </h3>
            <p className="text-xs text-slate-400">
              Approximate MMR brackets, percentiles, and player density across active ranked matchmaking.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">Median Rank: ~Crusader 4 / Archon 1</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {[
            { tier: 'Herald', range: '0–769', pct: '11.2%', color: '#94a3b8' },
            { tier: 'Guardian', range: '770–1539', pct: '19.0%', color: '#38bdf8' },
            { tier: 'Crusader', range: '1540–2309', pct: '24.5%', color: '#34d399' },
            { tier: 'Archon', range: '2310–3079', pct: '22.1%', color: '#facc15' },
            { tier: 'Legend', range: '3080–3849', pct: '14.3%', color: '#a855f7' },
            { tier: 'Ancient', range: '3850–4619', pct: '6.6%', color: '#f97316' },
            { tier: 'Divine', range: '4620–5619', pct: '2.0%', color: '#ec4899' },
            { tier: 'Immortal', range: '5620+', pct: '0.3%', color: '#e11d48' },
          ].map((item) => {
            const isCurrentTier = rankDetail.bracket.tierName === item.tier;
            return (
              <div
                key={item.tier}
                className={`p-3 rounded-xl border transition-all ${
                  isCurrentTier
                    ? 'bg-slate-800/80 border-cyan-400 shadow-sm ring-1 ring-cyan-500/30'
                    : 'bg-[#0b101d] border-slate-800/80 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{item.tier}</span>
                  {isCurrentTier && <span className="w-2 h-2 rounded-full bg-cyan-400" />}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-1">{item.range}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{item.pct} of players</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
