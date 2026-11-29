/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Dices, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import {
  HSR_BANNERS,
  HsrBannerType,
  STELLAR_JADE_PER_WARP,
  createInitialSimulatorState,
  get5StarProbability,
  simulateWarpBatch
} from '../../data/hsrWarpData';

export default function HsrWarpSimulator() {
  const [activeBanner, setActiveBanner] = useState<HsrBannerType>('character');
  const [simState, setSimState] = useState(createInitialSimulatorState);

  const bannerConfig = HSR_BANNERS[activeBanner];
  const bannerStats = simState.banners[activeBanner];

  const totalWarpsAllBanners =
    simState.banners.character.warpsUsed + simState.banners['light-cone'].warpsUsed;
  const totalJadeAllBanners = totalWarpsAllBanners * STELLAR_JADE_PER_WARP;
  const activeBannerJade = bannerStats.warpsUsed * STELLAR_JADE_PER_WARP;

  const nextWarpIndex = bannerStats.pity5 + 1;
  const nextWarpRatePct = (get5StarProbability(activeBanner, nextWarpIndex) * 100).toFixed(1);
  const inSoftPity = nextWarpIndex >= bannerConfig.softPityStart;

  const handleWarp = (count: 1 | 10) => {
    setSimState((prev) => simulateWarpBatch(prev, activeBanner, count));
  };

  const handleReset = () => {
    setSimState(createInitialSimulatorState());
  };

  const sortedLatestBatch = [...simState.latestBatch].sort((a, b) => {
    if (b.rarity !== a.rarity) return b.rarity - a.rarity;
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.id - b.id;
  });

  return (
    <div className="space-y-6">
      {/* Banner Toggle & Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div
          role="tablist"
          aria-label="Honkai: Star Rail Event Warp Banner"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl"
        >
          {(['character', 'light-cone'] as const).map((bannerKey) => {
            const cfg = HSR_BANNERS[bannerKey];
            const isActive = activeBanner === bannerKey;
            return (
              <button
                key={bannerKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveBanner(bannerKey)}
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
            onClick={() => handleWarp(1)}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-bold text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Warp x1</span>
            <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">160 Jade</span>
          </button>

          <button
            type="button"
            onClick={() => handleWarp(10)}
            className="btn-primary text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            <span>Warp x10</span>
            <span className="font-mono text-[11px] text-white/80 tabular-nums">1,600 Jade</span>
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

      {/* Live Pity & Running Totals Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            5★ Pity ({bannerConfig.shortName})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {bannerStats.pity5} / {bannerConfig.hardPity}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--accent)]">
            Next pull: {nextWarpRatePct}% {inSoftPity ? '· Soft Pity' : '· Base Rate'}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            5★ Featured Status
          </span>
          <div
            className={`text-lg sm:text-xl font-bold font-mono ${
              bannerStats.guaranteedFeatured ? 'text-[var(--accent)]' : 'text-[var(--primary-light)]'
            }`}
          >
            {bannerStats.guaranteedFeatured ? 'Guaranteed' : `${bannerConfig.rateSplitLabel} Active`}
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            4★ Pity: {bannerStats.pity4} / {bannerConfig.hardPity4Star}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Warps Used ({bannerConfig.shortName})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {bannerStats.warpsUsed.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            All banners: {totalWarpsAllBanners.toLocaleString()} warps
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Stellar Jade Spent
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {activeBannerJade.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
            All banners: {totalJadeAllBanners.toLocaleString()} Jade
          </div>
        </div>
      </div>

      {/* Latest Pull Result Grid */}
      <section aria-label="Latest warp results" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Warp Result Grid
          </h2>
          <span className="text-xs text-[var(--muted)] font-mono tabular-nums">
            {simState.latestBatch.length > 0
              ? `Showing latest ${simState.latestBatch.length} ${simState.latestBatch.length === 1 ? 'warp' : 'warps'}`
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
              const isFive = pull.rarity === 5;
              const isFour = pull.rarity === 4;

              let cardClasses = 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]';
              let rarityLabelClass = 'text-[var(--muted)]';

              if (isFive && pull.isFeatured) {
                cardClasses =
                  'bg-[var(--surface-raised)] border-[var(--accent)] text-[var(--text)] glow-cyan';
                rarityLabelClass = 'text-[var(--accent)]';
              } else if (isFive) {
                cardClasses =
                  'bg-[var(--surface-raised)] border-[var(--primary-light)] text-[var(--text)] glow-violet';
                rarityLabelClass = 'text-[var(--primary-light)]';
              } else if (isFour) {
                cardClasses =
                  'bg-[rgba(139,92,246,0.12)] border-[var(--primary)]/50 text-[var(--text)]';
                rarityLabelClass = 'text-[var(--primary-light)]';
              }

              return (
                <div
                  key={pull.id}
                  data-warp-card="true"
                  className={`border rounded-xl p-3.5 flex flex-col justify-between gap-2.5 min-h-[108px] ${cardClasses}`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-mono tabular-nums">
                    <span className={`font-bold ${rarityLabelClass}`}>
                      {'★'.repeat(pull.rarity)}
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">
                      #{pull.id}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold leading-snug text-[var(--text)]">
                      {pull.label}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                      {isFive
                        ? `${pull.isFeatured ? 'Featured' : 'Standard'} · Pity ${pull.pityAtDrop}`
                        : isFour
                          ? '4-Star Drop'
                          : '3-Star Drop'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--text)]">
              Click Warp x1 or Warp x10 to run your first pull batch
            </p>
            <p className="text-xs text-[var(--muted)] max-w-lg mx-auto leading-relaxed">
              Pity counters, 4-star 10-warp guarantees, and {bannerConfig.rateSplitLabel} guarantee state carry forward across every pull until you click Reset.
            </p>
          </div>
        )}
      </section>

      {/* Drop Breakdown & 5-Star History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            {bannerConfig.shortName} Drop Totals
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--accent)] block">5★ Featured</span>
              <span className="text-base font-bold text-[var(--text)]">{bannerStats.featured5Count}</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--primary-light)] block">5★ Standard</span>
              <span className="text-base font-bold text-[var(--text)]">{bannerStats.standard5Count}</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--text-soft)] block">4★ Drops</span>
              <span className="text-base font-bold text-[var(--text)]">{bannerStats.fourStarCount}</span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
              <span className="text-[10px] text-[var(--muted)] block">3★ Drops</span>
              <span className="text-base font-bold text-[var(--text)]">{bannerStats.threeStarCount}</span>
            </div>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">5★ Pull History</h3>
            <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
              {simState.fiveStarLog.length} total 5★
            </span>
          </div>
          {simState.fiveStarLog.length > 0 ? (
            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {simState.fiveStarLog.map((entry) => (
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
                    Pity {entry.pityAtDrop} · Pull #{entry.id}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)]">
              No 5-star drops logged yet in this session.
            </p>
          )}
        </div>
      </div>

      {/* Exact Active Banner Rules Summary */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-soft)]">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text)]">{bannerConfig.name}:</strong>{' '}
            {(bannerConfig.baseRate5Star * 100).toFixed(1)}% 5★ base rate · soft pity at warp{' '}
            {bannerConfig.softPityStart} (+{(bannerConfig.softPityStep * 100).toFixed(0)}%/warp) · hard pity{' '}
            {bannerConfig.hardPity} · {bannerConfig.rateSplitLabel} featured rule with guarantee (worst-case{' '}
            {bannerConfig.worstCaseFeatured} warps) · {(bannerConfig.baseRate4Star * 100).toFixed(1)}% 4★ base rate
            with 10-warp guarantee · 160 Stellar Jade per warp.
          </p>
        </div>
      </div>
    </div>
  );
}
