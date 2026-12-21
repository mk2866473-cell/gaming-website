/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Award, Layers, Info, RotateCcw } from 'lucide-react';

interface DuplicateTierRow {
  key: string;
  label: string;
  starsEach: number;
  isGold: boolean;
}

const DUPLICATE_TIERS: DuplicateTierRow[] = [
  { key: '1s', label: '1★ Regular Duplicates', starsEach: 1, isGold: false },
  { key: '2s', label: '2★ Regular Duplicates', starsEach: 2, isGold: false },
  { key: '3s', label: '3★ Regular Duplicates', starsEach: 3, isGold: false },
  { key: '4s', label: '4★ Regular Duplicates', starsEach: 4, isGold: false },
  { key: '5s', label: '5★ Regular Duplicates', starsEach: 5, isGold: false },
  { key: '4g', label: '4★ Gold Duplicates (2× Vault Value = 8★)', starsEach: 8, isGold: true },
  { key: '5g', label: '5★ Gold Duplicates (2× Vault Value = 10★)', starsEach: 10, isGold: true }
];

const VAULT_TIERS = [
  { id: 250, name: 'Orange Vault', stars: 250 },
  { id: 450, name: 'Blue Vault', stars: 450 },
  { id: 700, name: 'Gold Safe Vault', stars: 700 }
];

const DEFAULT_SETS_COUNT = 21;
const CARDS_PER_SET = 9;

export default function MogoStickerTrackerTool() {
  const [duplicateCounts, setDuplicateCounts] = useState<Record<string, number>>({
    '1s': 45,
    '2s': 32,
    '3s': 24,
    '4s': 8,
    '5s': 3,
    '4g': 2,
    '5g': 1
  });

  const [selectedVaultTarget, setSelectedVaultTarget] = useState<number>(700);
  const [totalSets, setTotalSets] = useState<number>(DEFAULT_SETS_COUNT);
  const [setProgress, setSetProgress] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    for (let i = 1; i <= DEFAULT_SETS_COUNT; i++) {
      initial[i] = i <= 6 ? 9 : i <= 12 ? 7 : 4;
    }
    return initial;
  });

  const stats = useMemo(() => {
    let totalDuplicates = 0;
    let totalVaultStars = 0;

    DUPLICATE_TIERS.forEach(t => {
      const count = duplicateCounts[t.key] || 0;
      totalDuplicates += count;
      totalVaultStars += count * t.starsEach;
    });

    let ownedTotal = 0;
    let completedSets = 0;
    const totalStickersInAlbum = totalSets * CARDS_PER_SET;

    for (let s = 1; s <= totalSets; s++) {
      const owned = Math.min(CARDS_PER_SET, Math.max(0, setProgress[s] || 0));
      ownedTotal += owned;
      if (owned === CARDS_PER_SET) completedSets++;
    }

    const completionPercent = totalStickersInAlbum > 0 ? Math.round((ownedTotal / totalStickersInAlbum) * 100) : 0;

    return {
      totalDuplicates,
      totalVaultStars,
      starsRemaining: Math.max(0, selectedVaultTarget - totalVaultStars),
      ownedTotal,
      totalStickersInAlbum,
      completedSets,
      completionPercent
    };
  }, [duplicateCounts, selectedVaultTarget, totalSets, setProgress]);

  const updateDupCount = (key: string, delta: number) => {
    setDuplicateCounts(prev => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + delta)
    }));
  };

  const setExactDupCount = (key: string, val: number) => {
    setDuplicateCounts(prev => ({
      ...prev,
      [key]: Math.max(0, val)
    }));
  };

  const updateSetOwned = (setNum: number, delta: number) => {
    setSetProgress(prev => ({
      ...prev,
      [setNum]: Math.min(CARDS_PER_SET, Math.max(0, (prev[setNum] || 0) + delta))
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-red-900/20 to-zinc-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400 font-mono">
                250★ / 450★ / 700★ VAULT &amp; ALBUM TRACKER
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Award className="w-6 h-6 text-red-400" />
              Monopoly GO Sticker &amp; Duplicate Vault Tracker
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Calculate your duplicate Vault Stars (with 2× Gold star values) toward the 250★, 450★, and 700★ vaults, and track progress across your seasonal album sets.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right">
            <div>
              <div className="text-xs text-zinc-400">Vault Stars Stored</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                {stats.totalVaultStars} / {selectedVaultTarget}★
              </div>
            </div>
            <div className="border-l border-zinc-800 pl-4">
              <div className="text-xs text-zinc-400">Album Progress</div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {stats.ownedTotal} / {stats.totalStickersInAlbum} ({stats.completionPercent}%)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vault Tier Selector & Progress */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {VAULT_TIERS.map(v => (
              <button
                key={v.id}
                onClick={() => setSelectedVaultTarget(v.stars)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                  selectedVaultTarget === v.stars
                    ? 'bg-amber-500 text-zinc-950 border-amber-400'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {v.name} ({v.stars}★)
              </button>
            ))}
          </div>

          <span className="text-amber-400 font-mono text-xs font-bold">
            {stats.starsRemaining === 0 ? 'READY TO OPEN!' : `${stats.starsRemaining} stars needed for ${selectedVaultTarget}★ Vault`}
          </span>
        </div>

        <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300"
            style={{ width: `${Math.min(100, (stats.totalVaultStars / selectedVaultTarget) * 100)}%` }}
          />
        </div>
      </div>

      {/* Duplicate Vault Calculator */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-red-400" />
            1. Duplicate Stickers Inventory ({stats.totalDuplicates} total duplicates)
          </h3>
          <button
            onClick={() => setDuplicateCounts({ '1s': 0, '2s': 0, '3s': 0, '4s': 0, '5s': 0, '4g': 0, '5g': 0 })}
            className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Zero All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {DUPLICATE_TIERS.map(tier => {
            const count = duplicateCounts[tier.key] || 0;
            const starsYield = count * tier.starsEach;
            return (
              <div
                key={tier.key}
                className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-3 ${
                  tier.isGold ? 'bg-amber-950/20 border-amber-500/30' : 'bg-zinc-950/60 border-zinc-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-xs font-bold ${tier.isGold ? 'text-amber-300' : 'text-zinc-200'}`}>
                    {tier.label}
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-400 shrink-0">
                    ={starsYield}★
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => updateDupCount(tier.key, -1)}
                    className="w-8 h-8 rounded bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={0}
                    value={count}
                    onChange={e => setExactDupCount(tier.key, parseInt(e.target.value, 10) || 0)}
                    className="w-20 text-center bg-zinc-900 border border-zinc-700 rounded py-1 text-xs font-mono font-bold text-white"
                  />
                  <button
                    onClick={() => updateDupCount(tier.key, 1)}
                    className="w-8 h-8 rounded bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Album Set Completion Tracker */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              2. Seasonal Album Set Progress ({stats.completedSets} / {totalSets} Sets Complete)
            </h3>
            <p className="text-xs text-zinc-400">
              Adjust total album sets for the current season (typically 18–21 regular sets, 9 stickers per set).
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-400">Album Sets:</span>
            <select
              value={totalSets}
              onChange={e => setTotalSets(parseInt(e.target.value, 10))}
              className="bg-zinc-950 border border-zinc-700 rounded px-2.5 py-1.5 text-amber-300 font-bold"
            >
              {[18, 19, 20, 21, 22].map(n => (
                <option key={n} value={n}>{n} Sets ({n * 9} Stickers)</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {Array.from({ length: totalSets }, (_, idx) => idx + 1).map(setNum => {
            const owned = Math.min(CARDS_PER_SET, Math.max(0, setProgress[setNum] || 0));
            const isComplete = owned === CARDS_PER_SET;
            return (
              <div
                key={setNum}
                className={`p-3 rounded-xl border text-center space-y-2 ${
                  isComplete
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-zinc-950/60 border-zinc-800'
                }`}
              >
                <div className="text-xs font-bold text-zinc-300">Set {setNum}</div>
                <div className={`text-base font-mono font-black ${isComplete ? 'text-emerald-400' : 'text-white'}`}>
                  {owned}/{CARDS_PER_SET}
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    onClick={() => updateSetOwned(setNum, -1)}
                    className="w-6 h-6 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                  >
                    -
                  </button>
                  <button
                    onClick={() => updateSetOwned(setNum, 1)}
                    className="w-6 h-6 rounded bg-red-500/20 hover:bg-red-500/30 text-xs font-bold text-red-300 border border-red-500/40"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Note */}
      <div className="p-3.5 bg-zinc-950/80 border border-zinc-800 rounded-xl text-xs text-zinc-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Seasonal album titles and individual sticker names rotate every Monopoly GO album season, so this tracker focuses on verified duplicate star values (1× for regular stickers, 2× for Gold duplicates) and current vault tiers (250★, 450★, 700★). Note: Duplicate Vaults rotate rewards between seasons (Blue/Purple/Swap Packs); check the active vault preview in-game before trading stars in.
        </p>
      </div>
    </div>
  );
}
