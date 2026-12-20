/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Trophy,
  Award,
  TrendingUp,
  Percent,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react';

export interface DivisionData {
  id: string;
  name: string;
  division: string;
  minRp: number;
  maxRp: number;
  percentage: number; // % of total player base in this division
}

export interface TierData {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  minRp: number;
  maxRp: number;
  totalPercentage: number;
  divisions: DivisionData[];
}

export const APEX_RANK_DISTRIBUTION_DATA: TierData[] = [
  {
    id: 'rookie',
    name: 'Rookie',
    color: 'from-zinc-500 to-zinc-600',
    bgColor: 'bg-zinc-800/60',
    borderColor: 'border-zinc-700',
    textColor: 'text-zinc-300',
    minRp: 0,
    maxRp: 1000,
    totalPercentage: 8.5,
    divisions: [
      { id: 'rookie-4', name: 'Rookie IV', division: 'IV', minRp: 0, maxRp: 250, percentage: 2.3 },
      { id: 'rookie-3', name: 'Rookie III', division: 'III', minRp: 250, maxRp: 500, percentage: 2.1 },
      { id: 'rookie-2', name: 'Rookie II', division: 'II', minRp: 500, maxRp: 750, percentage: 2.1 },
      { id: 'rookie-1', name: 'Rookie I', division: 'I', minRp: 750, maxRp: 1000, percentage: 2.0 },
    ],
  },
  {
    id: 'bronze',
    name: 'Bronze',
    color: 'from-amber-700 to-amber-800',
    bgColor: 'bg-amber-950/40',
    borderColor: 'border-amber-800/60',
    textColor: 'text-amber-500',
    minRp: 1000,
    maxRp: 4000,
    totalPercentage: 18.2,
    divisions: [
      { id: 'bronze-4', name: 'Bronze IV', division: 'IV', minRp: 1000, maxRp: 1750, percentage: 5.8 },
      { id: 'bronze-3', name: 'Bronze III', division: 'III', minRp: 1750, maxRp: 2500, percentage: 4.5 },
      { id: 'bronze-2', name: 'Bronze II', division: 'II', minRp: 2500, maxRp: 3250, percentage: 4.1 },
      { id: 'bronze-1', name: 'Bronze I', division: 'I', minRp: 3250, maxRp: 4000, percentage: 3.8 },
    ],
  },
  {
    id: 'silver',
    name: 'Silver',
    color: 'from-slate-400 to-slate-500',
    bgColor: 'bg-slate-800/50',
    borderColor: 'border-slate-600/60',
    textColor: 'text-slate-300',
    minRp: 4000,
    maxRp: 7000,
    totalPercentage: 22.6,
    divisions: [
      { id: 'silver-4', name: 'Silver IV', division: 'IV', minRp: 4000, maxRp: 4750, percentage: 7.1 },
      { id: 'silver-3', name: 'Silver III', division: 'III', minRp: 4750, maxRp: 5500, percentage: 5.6 },
      { id: 'silver-2', name: 'Silver II', division: 'II', minRp: 5500, maxRp: 6250, percentage: 5.1 },
      { id: 'silver-1', name: 'Silver I', division: 'I', minRp: 6250, maxRp: 7000, percentage: 4.8 },
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    color: 'from-amber-400 to-yellow-500',
    bgColor: 'bg-amber-900/30',
    borderColor: 'border-amber-500/50',
    textColor: 'text-amber-400',
    minRp: 7000,
    maxRp: 10000,
    totalPercentage: 24.4,
    divisions: [
      { id: 'gold-4', name: 'Gold IV', division: 'IV', minRp: 7000, maxRp: 7750, percentage: 8.4 },
      { id: 'gold-3', name: 'Gold III', division: 'III', minRp: 7750, maxRp: 8500, percentage: 6.0 },
      { id: 'gold-2', name: 'Gold II', division: 'II', minRp: 8500, maxRp: 9250, percentage: 5.2 },
      { id: 'gold-1', name: 'Gold I', division: 'I', minRp: 9250, maxRp: 10000, percentage: 4.8 },
    ],
  },
  {
    id: 'platinum',
    name: 'Platinum',
    color: 'from-cyan-400 to-teal-500',
    bgColor: 'bg-cyan-950/40',
    borderColor: 'border-cyan-500/50',
    textColor: 'text-cyan-400',
    minRp: 10000,
    maxRp: 14000,
    totalPercentage: 18.4,
    divisions: [
      { id: 'platinum-4', name: 'Platinum IV', division: 'IV', minRp: 10000, maxRp: 11000, percentage: 7.9 },
      { id: 'platinum-3', name: 'Platinum III', division: 'III', minRp: 11000, maxRp: 12000, percentage: 4.3 },
      { id: 'platinum-2', name: 'Platinum II', division: 'II', minRp: 12000, maxRp: 13000, percentage: 3.4 },
      { id: 'platinum-1', name: 'Platinum I', division: 'I', minRp: 13000, maxRp: 14000, percentage: 2.8 },
    ],
  },
  {
    id: 'diamond',
    name: 'Diamond',
    color: 'from-sky-400 to-indigo-500',
    bgColor: 'bg-sky-950/40',
    borderColor: 'border-sky-500/50',
    textColor: 'text-sky-400',
    minRp: 14000,
    maxRp: 18000,
    totalPercentage: 6.4,
    divisions: [
      { id: 'diamond-4', name: 'Diamond IV', division: 'IV', minRp: 14000, maxRp: 15000, percentage: 3.2 },
      { id: 'diamond-3', name: 'Diamond III', division: 'III', minRp: 15000, maxRp: 16000, percentage: 1.4 },
      { id: 'diamond-2', name: 'Diamond II', division: 'II', minRp: 16000, maxRp: 17000, percentage: 1.0 },
      { id: 'diamond-1', name: 'Diamond I', division: 'I', minRp: 17000, maxRp: 18000, percentage: 0.8 },
    ],
  },
  {
    id: 'master',
    name: 'Master',
    color: 'from-purple-500 to-fuchsia-600',
    bgColor: 'bg-purple-950/40',
    borderColor: 'border-purple-500/50',
    textColor: 'text-purple-400',
    minRp: 18000,
    maxRp: 30000,
    totalPercentage: 1.4,
    divisions: [
      { id: 'master-all', name: 'Master (18,000+ RP)', division: '-', minRp: 18000, maxRp: 30000, percentage: 1.4 },
    ],
  },
  {
    id: 'predator',
    name: 'Apex Predator',
    color: 'from-red-500 to-rose-600',
    bgColor: 'bg-red-950/40',
    borderColor: 'border-red-500/60',
    textColor: 'text-red-400',
    minRp: 18000,
    maxRp: 0,
    totalPercentage: 0.1,
    divisions: [
      { id: 'predator-top', name: 'Apex Predator (Top 750 / Platform)', division: 'Top 750', minRp: 18000, maxRp: 0, percentage: 0.1 },
    ],
  },
];

// Flat array of all divisions with cumulative % below and top %
export interface FlattenedDivision extends DivisionData {
  tierId: string;
  tierName: string;
  color: string;
  textColor: string;
  cumBelow: number;
  topPercent: number;
}

export function getAllFlattenedDivisions(): FlattenedDivision[] {
  let runningSum = 0;
  const list: FlattenedDivision[] = [];
  for (const tier of APEX_RANK_DISTRIBUTION_DATA) {
    for (const div of tier.divisions) {
      const cumBelow = runningSum;
      runningSum += div.percentage;
      const topPercent = Math.max(0.1, 100 - cumBelow);
      list.push({
        ...div,
        tierId: tier.id,
        tierName: tier.name,
        color: tier.color,
        textColor: tier.textColor,
        cumBelow,
        topPercent,
      });
    }
  }
  return list;
}

export default function ApexRankDistribution() {
  const [selectedTierId, setSelectedTierId] = useState<string>('gold');
  const [selectedDivisionIndex, setSelectedDivisionIndex] = useState<number>(0); // 0 is IV
  const [rpInput, setRpInput] = useState<number>(7450);
  const [showDivisionView, setShowDivisionView] = useState<boolean>(true);

  // Flattened division reference
  const allDivisions = useMemo(() => getAllFlattenedDivisions(), []);

  // Sync when tier or division changes
  const handleSelectTier = (tierId: string) => {
    setSelectedTierId(tierId);
    const tier = APEX_RANK_DISTRIBUTION_DATA.find((t) => t.id === tierId);
    if (tier && tier.divisions.length > 0) {
      const divIdx = Math.min(selectedDivisionIndex, tier.divisions.length - 1);
      setSelectedDivisionIndex(divIdx);
      const targetDiv = tier.divisions[divIdx];
      if (tierId === 'master' || tierId === 'predator') {
        setRpInput((prev) => (prev >= 18000 ? prev : 18500));
      } else {
        setRpInput(Math.round((targetDiv.minRp + targetDiv.maxRp) / 2));
      }
    }
  };

  const handleSelectDivision = (divIndex: number) => {
    setSelectedDivisionIndex(divIndex);
    const tier = APEX_RANK_DISTRIBUTION_DATA.find((t) => t.id === selectedTierId);
    if (tier && tier.divisions[divIndex]) {
      const targetDiv = tier.divisions[divIndex];
      if (tier.id === 'master' || tier.id === 'predator') {
        setRpInput((prev) => (prev >= 18000 ? prev : 18500));
      } else {
        setRpInput(Math.round((targetDiv.minRp + targetDiv.maxRp) / 2));
      }
    }
  };

  const handleRpChange = (newRp: number) => {
    const clamped = Math.max(0, Math.min(100000, newRp || 0));
    setRpInput(clamped);

    // Master (18,000+ RP) has no fixed RP cap into Predator — Predator is dynamic Top 750 per platform
    if (clamped >= 18000) {
      setSelectedTierId((prev) => (prev === 'predator' ? 'predator' : 'master'));
      setSelectedDivisionIndex(0);
      return;
    }

    // Find corresponding tier and division below Master
    let foundTier = APEX_RANK_DISTRIBUTION_DATA[0];
    let foundDivIdx = 0;

    for (const tier of APEX_RANK_DISTRIBUTION_DATA) {
      if (tier.id === 'predator' || tier.id === 'master') continue;
      if (clamped >= tier.minRp) {
        foundTier = tier;
        const divIdx = tier.divisions.findIndex(
          (d) => clamped >= d.minRp && clamped < d.maxRp
        );
        foundDivIdx = divIdx !== -1 ? divIdx : tier.divisions.length - 1;
      }
    }

    setSelectedTierId(foundTier.id);
    setSelectedDivisionIndex(foundDivIdx);
  };

  // Current calculations
  const stats = useMemo(() => {
    const currentTier =
      APEX_RANK_DISTRIBUTION_DATA.find((t) => t.id === selectedTierId) ||
      APEX_RANK_DISTRIBUTION_DATA[3];
    const currentDiv =
      currentTier.divisions[selectedDivisionIndex] || currentTier.divisions[0];

    // Find current division from flat list for cumulative below
    const currentFlatIndex = allDivisions.findIndex((d) => d.id === currentDiv.id);
    const currentFlat = allDivisions[currentFlatIndex] || allDivisions[8];

    const isUncappedTier = currentTier.id === 'master' || currentTier.id === 'predator';

    // Sub-division progress calculation
    const divSpan = isUncappedTier ? 1 : Math.max(1, currentDiv.maxRp - currentDiv.minRp);
    const rpInDiv = isUncappedTier ? 1 : Math.max(0, Math.min(divSpan, rpInput - currentDiv.minRp));
    const fractionOfDiv = isUncappedTier ? 1 : Math.min(1, Math.max(0, rpInDiv / divSpan));

    // Precise cumulative below %: sum below this division + fraction inside division
    const preciseCumBelow = isUncappedTier
      ? currentFlat.cumBelow
      : currentFlat.cumBelow + currentDiv.percentage * fractionOfDiv;
    const preciseTopPercent = Math.max(0.1, Math.min(99.9, 100 - preciseCumBelow));

    // Next division and next tier RP needed
    let rpToNextDivision: number | null = 0;
    let nextDivisionName = '';
    let rpToNextTier: number | null = 0;
    let nextTierName = '';

    if (currentTier.id === 'master') {
      nextDivisionName = 'Top 750 / Platform';
      rpToNextDivision = null;
      nextTierName = 'Apex Predator (Top 750/platform)';
      rpToNextTier = null;
    } else if (currentTier.id === 'predator') {
      nextDivisionName = 'Top 750 Held';
      rpToNextDivision = null;
      nextTierName = 'Dynamic Top 750 Cutoff';
      rpToNextTier = null;
    } else {
      if (currentFlatIndex < allDivisions.length - 1) {
        const nextDiv = allDivisions[currentFlatIndex + 1];
        rpToNextDivision = Math.max(0, nextDiv.minRp - rpInput);
        nextDivisionName = nextDiv.name;
      }

      const currentTierIndex = APEX_RANK_DISTRIBUTION_DATA.findIndex(
        (t) => t.id === selectedTierId
      );
      if (currentTierIndex < APEX_RANK_DISTRIBUTION_DATA.length - 1) {
        const nextTier = APEX_RANK_DISTRIBUTION_DATA[currentTierIndex + 1];
        rpToNextTier = Math.max(0, nextTier.minRp - rpInput);
        nextTierName = nextTier.name;
      }
    }

    return {
      currentTier,
      currentDiv,
      isUncappedTier,
      preciseCumBelow,
      preciseTopPercent,
      rpToNextDivision,
      nextDivisionName,
      rpToNextTier,
      nextTierName,
      fractionOfDiv,
    };
  }, [selectedTierId, selectedDivisionIndex, rpInput, allDivisions]);

  const activeTier =
    APEX_RANK_DISTRIBUTION_DATA.find((t) => t.id === selectedTierId) ||
    APEX_RANK_DISTRIBUTION_DATA[3];

  return (
    <div className="space-y-8">
      {/* Tool Introduction Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-950/60 border border-red-800/40 rounded-xl text-red-400">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Apex Legends Rank Distribution & Percentile Calculator
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Calculate your exact player percentile, cumulative standing, and RP distance to the next competitive tier
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <span className="text-xs bg-amber-950/70 text-amber-300 px-3 py-1.5 rounded-full border border-amber-700/50 font-medium">
              Illustrative Estimate (Not Official Telemetry)
            </span>
            <span className="text-xs bg-red-950/80 text-red-400 px-3 py-1.5 rounded-full border border-red-800/50 font-medium">
              Predator: Dynamic Top 750 / Platform
            </span>
          </div>
        </div>

        {/* Estimate & Platform Disclosure */}
        <div className="mt-4 rounded-lg border border-amber-800/40 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200/90 leading-relaxed">
          <strong>Estimate Note:</strong> Respawn does not publish a live ranked ladder census. Tier shares below are an <strong>illustrative distribution estimate</strong> for planning (actual splits differ across PC, PlayStation, Xbox, and Switch). <strong>Apex Predator has no fixed RP floor</strong>—it tracks the live top 750 players per platform above Master (18,000+ RP).
        </div>

        {/* Preset Quick Selectors */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500 font-medium mr-1">Quick Presets:</span>
          {[
            { label: 'Bronze IV (Base)', rp: 1000 },
            { label: 'Silver II (Mid)', rp: 5500 },
            { label: 'Gold IV (Median)', rp: 7000 },
            { label: 'Plat IV (Threshold)', rp: 10000 },
            { label: 'Diamond IV', rp: 14000 },
            { label: 'Master (18k+)', rp: 18000 },
            { label: 'High Master (24k)', rp: 24000 },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => handleRpChange(preset.rp)}
              className="px-2.5 py-1 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded border border-zinc-700/80 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Controls & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Selector & RP input */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5 shadow-sm">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-red-400" />
              1. Select Your Rank Tier
            </h3>

            {/* Rank Tier Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {APEX_RANK_DISTRIBUTION_DATA.map((tier) => {
                const isSelected = selectedTierId === tier.id;
                return (
                  <button
                    key={tier.id}
                    onClick={() => handleSelectTier(tier.id)}
                    className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? `${tier.bgColor} ${tier.borderColor} ring-1 ring-red-500/50 shadow-md`
                        : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                    }`}
                  >
                    <div>
                      <div className={`text-xs font-bold ${isSelected ? tier.textColor : 'text-zinc-300'}`}>
                        {tier.name}
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">
                        {tier.id === 'predator'
                          ? 'Top 750 / Platform'
                          : tier.id === 'master'
                          ? '18,000+ RP'
                          : `${tier.minRp.toLocaleString()} RP`}
                      </div>
                    </div>
                    <div className="mt-2 text-[10px] font-mono font-medium text-zinc-400">
                      ~{tier.totalPercentage}% est.
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Division Selector (if tier has divisions) */}
            {activeTier.divisions.length > 1 && (
              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-2">
                  Select Division:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {activeTier.divisions.map((div, idx) => {
                    const isSelected = selectedDivisionIndex === idx;
                    return (
                      <button
                        key={div.id}
                        onClick={() => handleSelectDivision(idx)}
                        className={`py-2 px-3 rounded-md text-xs font-bold border transition-colors ${
                          isSelected
                            ? 'bg-zinc-800 text-white border-zinc-600 shadow-inner'
                            : 'bg-zinc-950/80 text-zinc-400 border-zinc-800/80 hover:border-zinc-700'
                        }`}
                      >
                        Div {div.division}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Direct RP Input */}
            <div className="pt-3 border-t border-zinc-800">
              <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between mb-2">
                <span>Or Enter Exact RP:</span>
                <span className="text-[11px] font-mono text-zinc-400">
                  Range: 0 - 50,000+
                </span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100000"
                  step="50"
                  value={rpInput}
                  onChange={(e) => handleRpChange(parseInt(e.target.value, 10))}
                  className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg px-4 py-2.5 text-white font-mono text-base tracking-wide"
                />
                <span className="absolute right-3.5 top-3 text-xs text-zinc-500 font-mono">
                  RP
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-2">
                Updating RP automatically synchronizes your division and recalculates your exact bracket percentile.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Key Standings & Percentile Metrics */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-6">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Percent className="w-4 h-4 text-red-400" />
              Your Ranked Standing & Distribution
            </h3>

            {/* Hero Percentile Banner */}
            <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-700/80 rounded-xl p-5 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Illustrative Player Bracket (Estimate)
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white mt-1 tracking-tight">
                    Top <span className="text-red-400">{stats.preciseTopPercent.toFixed(1)}%</span>
                  </div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Estimated higher than{' '}
                    <span className="text-emerald-400 font-semibold font-mono">
                      {stats.preciseCumBelow.toFixed(1)}%
                    </span>{' '}
                    in this illustrative split model.
                  </div>
                </div>

                <div className="text-right sm:border-l sm:border-zinc-800 sm:pl-5">
                  <div className={`text-lg font-bold ${stats.currentTier.textColor}`}>
                    {stats.currentDiv.name}
                  </div>
                  <div className="text-2xl font-mono font-bold text-white mt-0.5">
                    {rpInput.toLocaleString()} <span className="text-xs text-zinc-400">RP</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    {stats.currentTier.name} Tier
                  </div>
                </div>
              </div>

              {/* Progress bar within division */}
              <div className="mt-5 pt-4 border-t border-zinc-800">
                <div className="flex justify-between text-xs text-zinc-400 mb-1.5 font-mono">
                  <span>{stats.currentDiv.minRp.toLocaleString()} RP</span>
                  <span className="text-zinc-200 font-medium">
                    {stats.isUncappedTier
                      ? 'Uncapped Master / Top 750 Predator Pool'
                      : `Division Progress: ${(stats.fractionOfDiv * 100).toFixed(0)}%`}
                  </span>
                  <span>
                    {stats.isUncappedTier ? 'Dynamic Top 750' : `${stats.currentDiv.maxRp.toLocaleString()} RP`}
                  </span>
                </div>
                <div className="w-full bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${stats.currentTier.color} transition-all duration-300`}
                    style={{ width: `${stats.fractionOfDiv * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3.5">
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider font-medium">
                  Estimated Top %
                </div>
                <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                  {stats.preciseTopPercent.toFixed(1)}%
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">
                  Illustrative share above your RP
                </div>
              </div>

              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3.5">
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider font-medium">
                  Next Division
                </div>
                <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
                  {stats.rpToNextDivision !== null ? (
                    <>
                      +{stats.rpToNextDivision.toLocaleString()} <span className="text-xs font-normal">RP</span>
                    </>
                  ) : (
                    'No Div Cap'
                  )}
                </div>
                <div className="text-[11px] text-zinc-500 mt-1 truncate">
                  {stats.rpToNextDivision !== null ? `To ${stats.nextDivisionName}` : stats.nextDivisionName}
                </div>
              </div>

              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3.5">
                <div className="text-[11px] text-zinc-400 uppercase tracking-wider font-medium">
                  Next Major Tier
                </div>
                <div className="text-xl font-bold font-mono text-purple-400 mt-1">
                  {stats.rpToNextTier !== null ? (
                    <>
                      +{stats.rpToNextTier.toLocaleString()} <span className="text-xs font-normal">RP</span>
                    </>
                  ) : (
                    'Dynamic'
                  )}
                </div>
                <div className="text-[11px] text-zinc-500 mt-1 truncate">
                  {stats.nextTierName}
                </div>
              </div>
            </div>

            {/* Estimated Games to Next Tier */}
            <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-4 text-xs text-zinc-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ArrowUpRight className="w-4 h-4 text-emerald-400 shrink-0" />
                {stats.rpToNextTier !== null && stats.rpToNextDivision !== null ? (
                  <span>
                    At an average gain of <strong>+65 net RP/game</strong>, you need approx.{' '}
                    <span className="text-emerald-400 font-bold font-mono">
                      {Math.ceil(stats.rpToNextDivision / 65)} matches
                    </span>{' '}
                    for next division and{' '}
                    <span className="text-purple-400 font-bold font-mono">
                      {Math.ceil(stats.rpToNextTier / 65)} matches
                    </span>{' '}
                    for {stats.nextTierName}.
                  </span>
                ) : (
                  <span>
                    Apex Predator requires staying inside the <strong>Top 750 on your platform</strong> (PC, PlayStation, Xbox, or Switch)—the cutoff moves live each hour rather than at a fixed RP number.
                  </span>
                )}
              </div>
              <span className="text-[11px] text-zinc-500 shrink-0">
                {stats.rpToNextTier !== null ? 'Avg top 5 + 3 KP' : 'Live Platform Cap'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Rank Distribution Chart */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-red-400" />
              Illustrative Apex Rank Population Distribution (Estimate)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Indicative split estimate by tier — actual percentages vary by split and platform
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setShowDivisionView(false)}
              className={`px-3 py-1 rounded transition-colors ${
                !showDivisionView
                  ? 'bg-zinc-800 text-white font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Tier View
            </button>
            <button
              onClick={() => setShowDivisionView(true)}
              className={`px-3 py-1 rounded transition-colors ${
                showDivisionView
                  ? 'bg-zinc-800 text-white font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Division Breakdown
            </button>
          </div>
        </div>

        {/* Horizontal Stacked Percentage Bar */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-zinc-400">Total Player Base Distribution (100%):</div>
          <div className="w-full h-8 rounded-lg overflow-hidden flex bg-zinc-950 border border-zinc-800">
            {APEX_RANK_DISTRIBUTION_DATA.map((tier) => {
              const isSelected = selectedTierId === tier.id;
              return (
                <div
                  key={tier.id}
                  style={{ width: `${tier.totalPercentage}%` }}
                  className={`h-full relative group transition-all cursor-pointer flex items-center justify-center ${
                    isSelected ? 'ring-2 ring-white z-10' : 'opacity-85 hover:opacity-100'
                  }`}
                  onClick={() => handleSelectTier(tier.id)}
                  title={`${tier.name}: ${tier.totalPercentage}%`}
                >
                  <div className={`w-full h-full bg-gradient-to-r ${tier.color}`} />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow truncate px-1">
                    {tier.totalPercentage >= 6 ? `${tier.name} ${tier.totalPercentage}%` : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vertical/Horizontal Detailed Bars */}
        {!showDivisionView ? (
          <div className="space-y-3 pt-2">
            {APEX_RANK_DISTRIBUTION_DATA.map((tier) => {
              const isSelected = selectedTierId === tier.id;
              const maxPct = 25; // max bar scaling
              const barWidth = Math.min(100, (tier.totalPercentage / maxPct) * 100);

              return (
                <div
                  key={tier.id}
                  onClick={() => handleSelectTier(tier.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-zinc-800/80 border-red-500/60 shadow'
                      : 'bg-zinc-950/40 border-zinc-800/70 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${tier.textColor}`}>{tier.name}</span>
                      <span className="text-zinc-500 font-mono">
                        {tier.id === 'predator'
                          ? '(Top 750 / Platform · Dynamic RP)'
                          : tier.id === 'master'
                          ? '(18,000+ RP · Uncapped)'
                          : `(${tier.minRp.toLocaleString()} - ${tier.maxRp.toLocaleString()} RP)`}
                      </span>
                      {isSelected && (
                        <span className="bg-red-950 text-red-400 border border-red-800/40 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Your Tier
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-zinc-300 font-semibold">
                      {tier.totalPercentage}%
                    </div>
                  </div>
                  <div className="w-full bg-zinc-900 h-3 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${tier.color} transition-all duration-300`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {allDivisions.map((div) => {
              const isCurrentDiv = stats.currentDiv.id === div.id;
              const maxDivPct = 9;
              const barWidth = Math.min(100, (div.percentage / maxDivPct) * 100);

              return (
                <div
                  key={div.id}
                  onClick={() => {
                    handleSelectTier(div.tierId);
                    const tier = APEX_RANK_DISTRIBUTION_DATA.find((t) => t.id === div.tierId);
                    if (tier) {
                      const divIdx = tier.divisions.findIndex((d) => d.id === div.id);
                      if (divIdx !== -1) handleSelectDivision(divIdx);
                    }
                  }}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                    isCurrentDiv
                      ? 'bg-zinc-800/90 border-red-500/80 ring-1 ring-red-500/40'
                      : 'bg-zinc-950/40 border-zinc-800/60 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`font-bold ${div.textColor}`}>{div.name}</span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {div.minRp.toLocaleString()} RP
                      </span>
                      {isCurrentDiv && (
                        <span className="bg-red-950 text-red-400 text-[9px] font-bold px-1.5 py-0.2 rounded border border-red-800/40">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-300">
                      {div.percentage}% <span className="text-zinc-500 text-[10px]">(Top {div.topPercent.toFixed(1)}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${div.color}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Comprehensive Rank Distribution Reference Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-red-400" />
            Apex Legends Ranked Tiers &amp; Illustrative Estimate Table
          </h3>
          <span className="text-xs text-amber-300/90">Illustrative Estimate (Not Official Telemetry · Varies by Platform)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 font-semibold bg-zinc-950/50">
                <th className="py-3 px-3">Rank Tier / Division</th>
                <th className="py-3 px-3">RP Range</th>
                <th className="py-3 px-3">Division Size</th>
                <th className="py-3 px-3">Est. Population</th>
                <th className="py-3 px-3">Est. Top %</th>
                <th className="py-3 px-3">Entry Fee</th>
                <th className="py-3 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-mono">
              {allDivisions.map((div) => {
                const isCurrent = stats.currentDiv.id === div.id;
                let entryCost = 0;
                if (div.tierId === 'bronze') entryCost = 20;
                else if (div.tierId === 'silver') entryCost = 35;
                else if (div.tierId === 'gold') entryCost = 50;
                else if (div.tierId === 'platinum') entryCost = 65;
                else if (div.tierId === 'diamond') entryCost = 80;
                else if (div.tierId === 'master' || div.tierId === 'predator') entryCost = 100;

                const isMasterOrPred = div.tierId === 'master' || div.tierId === 'predator';
                const rangeLabel =
                  div.tierId === 'predator'
                    ? 'Top 750 / Platform (Dynamic)'
                    : div.tierId === 'master'
                    ? '18,000+ RP'
                    : `${div.minRp.toLocaleString()} - ${div.maxRp.toLocaleString()}`;
                const sizeLabel =
                  div.tierId === 'predator'
                    ? 'Dynamic Cutoff'
                    : isMasterOrPred
                    ? 'Uncapped'
                    : `${(div.maxRp - div.minRp).toLocaleString()} RP`;

                return (
                  <tr
                    key={div.id}
                    className={`transition-colors ${
                      isCurrent
                        ? 'bg-red-950/30 text-white font-medium'
                        : 'hover:bg-zinc-800/30'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-sans font-semibold flex items-center gap-2">
                      <span className={div.textColor}>{div.name}</span>
                    </td>
                    <td className="py-2.5 px-3 text-zinc-300">
                      {rangeLabel}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400">
                      {sizeLabel}
                    </td>
                    <td className="py-2.5 px-3 text-zinc-200">
                      ~{div.percentage}%
                    </td>
                    <td className="py-2.5 px-3 text-amber-400 font-bold">
                      Top {div.topPercent.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-zinc-400">
                      {entryCost > 0 ? `-${entryCost} RP` : '0 RP'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1 text-[11px] bg-red-950 text-red-400 border border-red-800/60 px-2 py-0.5 rounded-full font-sans font-medium">
                          <CheckCircle2 className="w-3 h-3" /> Current
                        </span>
                      ) : (
                        <span className="text-zinc-600 font-sans text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strategic Insights Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm space-y-3">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400" />
          Ranked Distribution Strategy Insights
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-zinc-400 leading-relaxed">
          <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-lg p-3.5 space-y-1.5">
            <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              The Platinum IV Bottleneck
            </div>
            <p>
              Platinum IV represents the steepest filter in Apex Ranked, housing nearly 8% of all players. Entry fee jumps to -65 RP, requiring early survival and consistent top-5 finishes to maintain upward momentum.
            </p>
          </div>
          <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-lg p-3.5 space-y-1.5">
            <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Diamond & Master Exclusivity
            </div>
            <p>
              In illustrative split estimates, Diamond places you near the upper single-digit percentiles, while Master (18,000+ RP) sits near ~1.5% with −100 RP entry fees against top-tier Master and Predator squads.
            </p>
          </div>
          <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-lg p-3.5 space-y-1.5">
            <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-red-400" />
              Apex Predator Threshold
            </div>
            <p>
              Apex Predator has no fixed RP floor—it is strictly the top 750 players per platform (PC, PlayStation, Xbox, Switch). Because the #750 cutoff fluctuates dynamically throughout each split, holding Predator requires staying ahead of your platform&apos;s live #750 RP bar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
