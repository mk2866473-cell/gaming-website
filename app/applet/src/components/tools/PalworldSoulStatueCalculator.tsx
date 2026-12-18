/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Heart,
  Info,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Wrench,
  Zap,
} from 'lucide-react';

export type PalStatType = 'hp' | 'attack' | 'defense' | 'work_speed';

export interface PalStatOption {
  id: PalStatType;
  name: string;
  iconName: string;
  description: string;
}

export const PAL_STAT_OPTIONS: PalStatOption[] = [
  { id: 'hp', name: 'Max HP', iconName: 'Heart', description: '+3% Max Health per level (up to +60% at 20 Ranks)' },
  { id: 'attack', name: 'Attack', iconName: 'Swords', description: '+3% Attack power per level (up to +60% at 20 Ranks)' },
  { id: 'defense', name: 'Defense', iconName: 'Shield', description: '+3% Defense per level (up to +60% at 20 Ranks)' },
  { id: 'work_speed', name: 'Work Speed', iconName: 'Wrench', description: '+3% Work Speed per level (up to +60% at 20 Ranks)' }
];

export default function PalworldSoulStatueCalculator() {
  const [stat, setStat] = useState<PalStatType>('attack');
  const [currentLevel, setCurrentLevel] = useState<number>(0);
  const [targetLevel, setTargetLevel] = useState<number>(20);
  const [smallSoulsOwned, setSmallSoulsOwned] = useState<number>(10);
  const [mediumSoulsOwned, setMediumSoulsOwned] = useState<number>(6);
  const [largeSoulsOwned, setLargeSoulsOwned] = useState<number>(6);
  const [giantSoulsOwned, setGiantSoulsOwned] = useState<number>(30);

  const statInfo = PAL_STAT_OPTIONS.find(s => s.id === stat) || PAL_STAT_OPTIONS[1];

  const analysis = useMemo(() => {
    const levelsToUpgrade = Math.max(0, targetLevel - currentLevel);
    // Total required per stat across 20 ranks: 10 Small + 6 Medium + 6 Large + 30 Giant
    const smallNeeded = Math.round((targetLevel / 20) * 10);
    const mediumNeeded = Math.round((targetLevel / 20) * 6);
    const largeNeeded = Math.round((targetLevel / 20) * 6);
    const giantNeeded = Math.round((targetLevel / 20) * 30);

    const totalEquivalentOwned = smallSoulsOwned + (mediumSoulsOwned * 5) + (largeSoulsOwned * 25) + (giantSoulsOwned * 100);
    const totalEquivalentNeeded = smallNeeded + (mediumNeeded * 5) + (largeNeeded * 25) + (giantNeeded * 100);

    const hasEnough = totalEquivalentOwned >= totalEquivalentNeeded;
    const currentBonus = currentLevel * 3;
    const targetBonus = targetLevel * 3;

    return {
      levelsToUpgrade,
      smallNeeded,
      mediumNeeded,
      largeNeeded,
      giantNeeded,
      totalEquivalentOwned,
      totalEquivalentNeeded,
      hasEnough,
      currentBonus,
      targetBonus
    };
  }, [stat, currentLevel, targetLevel, smallSoulsOwned, mediumSoulsOwned, largeSoulsOwned, giantSoulsOwned]);

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/40 via-zinc-900 to-pink-950/40 border border-purple-500/20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-xs font-semibold text-purple-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Statue of Power Soul Upgrade Engine (20 Ranks, +60% Max)
            </div>
            <h2 className="text-xl font-bold text-white">Palworld Soul Statue & Upgrade Calculator</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Calculate exact soul requirements per stat (10 Small + 6 Medium + 6 Large + 30 Giant for 20 Ranks / +60% max stat boost).
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-400" />
              1. Stat & Rank Targets (0 - 20 Ranks)
            </h3>

            {/* Select Stat */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Target Pal Stat</label>
              <div className="grid grid-cols-2 gap-2">
                {PAL_STAT_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setStat(opt.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                      stat === opt.id
                        ? 'bg-purple-500/20 border-purple-500 text-white font-bold'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <div>{opt.name}</div>
                    <div className="text-[10px] text-zinc-500">{opt.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Ranks */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Current Rank (0-20)</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={currentLevel}
                  onChange={e => setCurrentLevel(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Target Rank (0-20)</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={targetLevel}
                  onChange={e => setTargetLevel(parseInt(e.target.value) || 20)}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-purple-400 font-bold text-sm font-mono"
                />
              </div>
            </div>

            {/* Soul Inventories */}
            <div className="pt-3 border-t border-zinc-800 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Pal Souls Owned:</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Small Souls</label>
                  <input
                    type="number"
                    value={smallSoulsOwned}
                    onChange={e => setSmallSoulsOwned(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Medium Souls</label>
                  <input
                    type="number"
                    value={mediumSoulsOwned}
                    onChange={e => setMediumSoulsOwned(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Large Souls</label>
                  <input
                    type="number"
                    value={largeSoulsOwned}
                    onChange={e => setLargeSoulsOwned(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Giant Souls</label>
                  <input
                    type="number"
                    value={giantSoulsOwned}
                    onChange={e => setGiantSoulsOwned(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Soul Investment Requirement
            </h3>

            {/* Summary Banner */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-purple-950/60 via-zinc-950 to-zinc-950 border border-purple-500/40 text-center">
              <div className="text-xs uppercase tracking-wider text-purple-300 font-semibold">Statue Bonus Progress</div>
              <div className="text-4xl font-black text-amber-400 font-mono my-2">
                +{analysis.targetBonus}% <span className="text-sm font-normal text-zinc-400">(from +{analysis.currentBonus}%)</span>
              </div>
              <div className="text-xs text-zinc-400">
                Status: {analysis.hasEnough ? <span className="text-emerald-400 font-bold">✓ Sufficient Souls Owned</span> : <span className="text-rose-400 font-bold">More Souls Needed</span>}
              </div>
            </div>

            {/* Soul Breakdown */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Required Souls for {analysis.levelsToUpgrade} Rank Upgrades:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs">
                <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-center">
                  <div className="text-zinc-500 text-[10px]">Small</div>
                  <div className="text-white font-bold">{analysis.smallNeeded}</div>
                </div>
                <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-center">
                  <div className="text-zinc-500 text-[10px]">Medium</div>
                  <div className="text-white font-bold">{analysis.mediumNeeded}</div>
                </div>
                <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-center">
                  <div className="text-zinc-500 text-[10px]">Large</div>
                  <div className="text-white font-bold">{analysis.largeNeeded}</div>
                </div>
                <div className="p-2 rounded bg-zinc-900 border border-zinc-800 text-center">
                  <div className="text-zinc-500 text-[10px]">Giant</div>
                  <div className="text-white font-bold">{analysis.giantNeeded}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
