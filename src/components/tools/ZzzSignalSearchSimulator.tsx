/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Dices, Info, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import {
  POLYCHROME_PER_SEARCH,
  SignalRarity,
  ZZZ_CHANNELS,
  ZzzChannelType,
  createInitialZzzSimulatorState,
  getZzzSRankProbability,
  simulateSignalSearchBatch
} from '../../data/zzzSignalSearchData';

const RARITY_ORDER: Record<SignalRarity, number> = {
  S: 3,
  A: 2,
  B: 1
};

export default function ZzzSignalSearchSimulator() {
  const [activeChannel, setActiveChannel] = useState<ZzzChannelType>('exclusive');
  const [simState, setSimState] = useState(createInitialZzzSimulatorState);

  const channelConfig = ZZZ_CHANNELS[activeChannel];
  const channelStats = simState.channels[activeChannel];

  const totalSearchesAllChannels =
    simState.channels.exclusive.searchesUsed + simState.channels['w-engine'].searchesUsed;
  const totalPolychromeAllChannels = totalSearchesAllChannels * POLYCHROME_PER_SEARCH;
  const activeChannelPolychrome = channelStats.searchesUsed * POLYCHROME_PER_SEARCH;

  const nextSearchIndex = channelStats.pityS + 1;
  const nextSearchRatePct = (getZzzSRankProbability(activeChannel, nextSearchIndex) * 100).toFixed(1);
  const inEstimatedSoftPity = nextSearchIndex >= channelConfig.softPityModelStart;

  const handleSearch = (count: 1 | 10) => {
    setSimState((prev) => simulateSignalSearchBatch(prev, activeChannel, count));
  };

  const handleReset = () => {
    setSimState(createInitialZzzSimulatorState());
  };

  const sortedLatestBatch = [...simState.latestBatch].sort((a, b) => {
    if (RARITY_ORDER[b.rarity] !== RARITY_ORDER[a.rarity]) {
      return RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity];
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.id - b.id;
  });

  return (
    <div className="space-y-6">
      {/* Channel Mode Toggle & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div
          role="tablist"
          aria-label="Zenless Zone Zero Signal Search Channel Mode"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl"
        >
          {(['exclusive', 'w-engine'] as const).map((channelKey) => {
            const cfg = ZZZ_CHANNELS[channelKey];
            const isActive = activeChannel === channelKey;
            return (
              <button
                key={channelKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveChannel(channelKey)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)] hover:bg-[var(--surface-raised)]'
                }`}
              >
                {cfg.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleSearch(1)}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-bold text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Search x1</span>
            <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
              160 Polychrome
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSearch(10)}
            className="btn-primary text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            <span>Search x10</span>
            <span className="font-mono text-[11px] text-white/80 tabular-nums">
              1,600 Polychrome
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Pity, Guarantee & Polychrome Spent Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            S-Rank Pity ({channelConfig.shortName})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {channelStats.pityS} / {channelConfig.hardPity}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--accent)]">
            Next search: {nextSearchRatePct}%{' '}
            {inEstimatedSoftPity ? '· Community Est. Soft Pity' : '· Base Rate'}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Guarantee State
          </span>
          <div
            className={`text-lg sm:text-xl font-bold font-mono ${
              channelStats.guaranteedFeatured
                ? 'text-[var(--accent)]'
                : 'text-[var(--primary-light)]'
            }`}
          >
            {channelStats.guaranteedFeatured
              ? 'Guaranteed Next S-Rank'
              : `${channelConfig.rateSplitLabel} Active`}
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            A-Rank Pity: {channelStats.pityA} / {channelConfig.hardPityARank}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Searches ({channelConfig.shortName})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {channelStats.searchesUsed.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            All channels: {totalSearchesAllChannels.toLocaleString()} searches
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Total Polychrome Spent
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {activeChannelPolychrome.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            All channels: {totalPolychromeAllChannels.toLocaleString()} Polychrome
          </div>
        </div>
      </div>

      {/* Latest Signal Search Result Grid */}
      <section aria-label="Latest signal search results" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Signal Search Result Grid
          </h2>
          <span className="text-xs text-[var(--muted)] font-mono tabular-nums">
            {simState.latestBatch.length > 0
              ? `Showing latest ${simState.latestBatch.length} ${
                  simState.latestBatch.length === 1 ? 'search' : 'searches'
                }`
              : 'Ready to simulate'}
          </span>
        </div>

        {sortedLatestBatch.length > 0 ? (
          <div
            className={`grid gap-3 ${
              sortedLatestBatch.length === 1
                ? 'grid-cols-1 sm:max-w-xs'
                : 'grid-cols-2 sm:grid-cols-5'
            }`}
          >
            {sortedLatestBatch.map((pull) => {
              const isSRank = pull.rarity === 'S';
              const isARank = pull.rarity === 'A';

              let cardClasses = 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]';
              let rarityLabelClass = 'text-[var(--muted)]';

              if (isSRank && pull.isFeatured) {
                cardClasses =
                  'bg-[var(--surface-raised)] border-[var(--accent)] text-[var(--text)] glow-cyan';
                rarityLabelClass = 'text-[var(--accent)]';
              } else if (isSRank) {
                cardClasses =
                  'bg-[var(--surface-raised)] border-[var(--primary-light)] text-[var(--text)] glow-violet';
                rarityLabelClass = 'text-[var(--primary-light)]';
              } else if (isARank) {
                cardClasses =
                  'bg-[rgba(139,92,246,0.12)] border-[var(--primary)]/50 text-[var(--text)]';
                rarityLabelClass = 'text-[var(--primary-light)]';
              }

              return (
                <div
                  key={pull.id}
                  className={`border rounded-xl p-3.5 flex flex-col justify-between gap-2.5 min-h-[108px] ${cardClasses}`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-mono tabular-nums">
                    <span className={`font-bold ${rarityLabelClass}`}>{pull.rarity}-Rank</span>
                    <span className="text-[11px] text-[var(--muted)]">#{pull.id}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold leading-snug text-[var(--text)]">
                      {pull.label}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                      {isSRank
                        ? `${pull.rarityTag} · Pity ${pull.pityAtDrop}`
                        : `${pull.rarityTag} Drop`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--text)]">
              Click Search x1 or Search x10 to run your first Signal Search batch
            </p>
            <p className="text-xs text-[var(--muted)] max-w-lg mx-auto leading-relaxed">
              Pity counters, 10-search A-Rank+ guarantees, and{' '}
              {activeChannel === 'exclusive' ? '50/50 Exclusive' : '75/25 W-Engine'} guarantee state
              carry per channel family until you click Reset.
            </p>
          </div>
        )}
      </section>

      {/* Drop Breakdown & S-Rank History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            {channelConfig.name} Drop Totals
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--accent)] block">Featured S-Rank</span>
              <span className="text-base font-bold text-[var(--text)]">
                {channelStats.featuredSCount}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--primary-light)] block">
                Standard S-Rank
              </span>
              <span className="text-base font-bold text-[var(--text)]">
                {channelStats.standardSCount}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--text-soft)] block">A-Rank</span>
              <span className="text-base font-bold text-[var(--text)]">
                {channelStats.aRankCount}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--muted)] block">B-Rank</span>
              <span className="text-base font-bold text-[var(--text)]">
                {channelStats.bRankCount}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">S-Rank Search History</h3>
            <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
              {simState.sRankLog.length} total S-Rank
            </span>
          </div>
          {simState.sRankLog.length > 0 ? (
            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {simState.sRankLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-1.5"
                >
                  <span
                    className={
                      entry.isFeatured
                        ? 'text-[var(--accent)] font-bold'
                        : 'text-[var(--primary-light)] font-semibold'
                    }
                  >
                    {entry.label}
                  </span>
                  <span className="text-[var(--muted)]">
                    Pity {entry.pityAtDrop} · Search #{entry.id}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)]">
              No S-Rank drops logged yet in this session.
            </p>
          )}
        </div>
      </div>

      {/* Verified Channel Rules & Community Model Soft Pity Estimate Disclosure */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text)]">{channelConfig.name}:</strong>{' '}
            {activeChannel === 'exclusive'
              ? '0.6% S-Rank base rate · 9.4% A-Rank base rate (A-Rank or better guaranteed within every 10 searches) · 90 hard pity · 50/50 featured split with guarantee on loss (worst-case 180 searches)'
              : '1.0% S-Rank base rate · A-Rank or better guaranteed within every 10 searches · 80 hard pity · 75/25 featured split with guarantee on loss (worst-case 160 searches)'}{' '}
            · 1 search = 160 Polychrome ({channelConfig.tapeName}; Standard Channel uses Master
            Tape). Exclusive boards share one pity counter, while W-Engine Channel tracks its own
            separate counter.
          </p>
        </div>

        <div className="flex items-start gap-2.5 pt-2 border-t border-[var(--border)]">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[var(--muted)]">
            <strong className="text-[var(--text-soft)]">
              Community Model Soft Pity Estimate:
            </strong>{' '}
            {activeChannel === 'exclusive'
              ? 'Soft pity ramp from about search 74–75 (+6 pts/pull from 74)'
              : 'Soft pity ramp from about search 64–65 (+7 pts/pull from 65)'}{' '}
            is a <strong className="text-[var(--text-soft)]">community model estimate</strong> and
            is not officially published in-game; hard pity (
            {channelConfig.hardPity} searches) and base rates remain guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
}
