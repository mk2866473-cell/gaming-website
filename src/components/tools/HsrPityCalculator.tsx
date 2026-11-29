/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Dices, RotateCcw, ShieldCheck, AlertTriangle } from 'lucide-react';
import {
  HSR_BANNERS,
  HsrBannerType,
  MONTE_CARLO_RUNS,
  STELLAR_JADE_PER_WARP,
  get5StarProbability,
  runHsrPityMonteCarlo
} from '../../data/hsrWarpData';

const CHARACTER_COPIES = [
  { copies: 1, label: 'E0 (1 copy)' },
  { copies: 2, label: 'E1 (2 copies)' },
  { copies: 3, label: 'E2 (3 copies)' },
  { copies: 4, label: 'E3 (4 copies)' },
  { copies: 5, label: 'E4 (5 copies)' },
  { copies: 6, label: 'E5 (6 copies)' },
  { copies: 7, label: 'E6 (7 copies)' }
];

const LIGHT_CONE_COPIES = [
  { copies: 1, label: 'S1 (1 copy)' },
  { copies: 2, label: 'S2 (2 copies)' },
  { copies: 3, label: 'S3 (3 copies)' },
  { copies: 4, label: 'S4 (4 copies)' },
  { copies: 5, label: 'S5 (5 copies)' }
];

export default function HsrPityCalculator() {
  const [banner, setBanner] = useState<HsrBannerType>('character');
  const [currentPity, setCurrentPity] = useState<number>(0);
  const [guaranteedFeatured, setGuaranteedFeatured] = useState<boolean>(false);
  const [targetCopies, setTargetCopies] = useState<number>(1);
  const [stellarJade, setStellarJade] = useState<number>(14400);
  const [passes, setPasses] = useState<number>(10);
  const [simSeed, setSimSeed] = useState<number>(20261129);

  const bannerConfig = HSR_BANNERS[banner];
  const maxPityInput = bannerConfig.hardPity - 1;
  const copyOptions = banner === 'character' ? CHARACTER_COPIES : LIGHT_CONE_COPIES;
  const maxCopies = copyOptions.length;

  const clampedPity = Math.min(maxPityInput, Math.max(0, currentPity));
  const clampedTargetCopies = Math.min(maxCopies, Math.max(1, targetCopies));

  const handleBannerChange = (nextBanner: HsrBannerType) => {
    setBanner(nextBanner);
    const nextMaxPity = HSR_BANNERS[nextBanner].hardPity - 1;
    const nextMaxCopies = nextBanner === 'character' ? 7 : 5;
    setCurrentPity((prev) => Math.min(nextMaxPity, prev));
    setTargetCopies((prev) => Math.min(nextMaxCopies, prev));
  };

  const handleReset = () => {
    setBanner('character');
    setCurrentPity(0);
    setGuaranteedFeatured(false);
    setTargetCopies(1);
    setStellarJade(14400);
    setPasses(10);
    setSimSeed(20261129);
  };

  const handleRerunMonteCarlo = () => {
    setSimSeed((prev) => (prev + 7919) >>> 0);
  };

  const result = useMemo(
    () =>
      runHsrPityMonteCarlo(
        {
          banner,
          currentPity: clampedPity,
          guaranteedFeatured,
          targetCopies: clampedTargetCopies,
          stellarJade,
          passes,
          seed: simSeed
        },
        MONTE_CARLO_RUNS
      ),
    [banner, clampedPity, guaranteedFeatured, clampedTargetCopies, stellarJade, passes, simSeed]
  );

  const nextPullProbPct = (get5StarProbability(banner, clampedPity + 1) * 100).toFixed(1);
  const activeTargetLabel =
    copyOptions.find((opt) => opt.copies === clampedTargetCopies)?.label ?? `${clampedTargetCopies} copies`;
  const isWorstCaseCovered = result.warpsDeltaVsWorstCase >= 0;

  return (
    <div className="space-y-6">
      {/* Banner Type Selector & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div
          role="tablist"
          aria-label="Honkai: Star Rail Event Warp Banner"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl"
        >
          {(['character', 'light-cone'] as const).map((bannerKey) => {
            const cfg = HSR_BANNERS[bannerKey];
            const isActive = banner === bannerKey;
            return (
              <button
                key={bannerKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleBannerChange(bannerKey)}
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
            onClick={handleRerunMonteCarlo}
            className="btn-primary text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            <span>Re-run 10,000 Sims</span>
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

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Column 1: Pity & Guarantee */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="hsr-pity-input"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Current 5★ Pity</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                0 – {maxPityInput}
              </span>
            </label>
            <input
              id="hsr-pity-input"
              type="number"
              min={0}
              max={maxPityInput}
              step={1}
              value={clampedPity}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setCurrentPity(Number.isNaN(parsed) ? 0 : Math.min(maxPityInput, Math.max(0, parsed)));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] focus:outline-none"
            />
            <p className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
              Next warp rate: {nextPullProbPct}% ({clampedPity + 1 >= bannerConfig.softPityStart ? 'Soft Pity' : 'Base Rate'})
            </p>
          </div>

          <label className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={guaranteedFeatured}
              onChange={(e) => setGuaranteedFeatured(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] bg-[var(--bg)] cursor-pointer"
            />
            <div className="text-xs space-y-0.5">
              <span className="font-semibold text-[var(--text)] block">
                Featured Guarantee On
              </span>
              <span className="text-[11px] text-[var(--muted)] block leading-snug">
                {guaranteedFeatured
                  ? `Next 5★ is 100% Featured (max ${bannerConfig.hardPity - clampedPity} warps)`
                  : `${bannerConfig.rateSplitLabel} active — worst case needs up to ${bannerConfig.hardPity - clampedPity + bannerConfig.hardPity} warps for 1st copy`}
              </span>
            </div>
          </label>
        </div>

        {/* Column 2: Target Copies */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Target Copies ({banner === 'character' ? 'E0–E6' : 'S1–S5'})
            </span>
            <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
              {activeTargetLabel}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={banner === 'character' ? 'Target Eidolon level E0 to E6' : 'Target Superimposition S1 to S5'}
            className="grid grid-cols-4 gap-1.5"
          >
            {copyOptions.map((opt) => {
              const selected = clampedTargetCopies === opt.copies;
              const shortTag = opt.label.split(' ')[0];
              return (
                <button
                  key={opt.copies}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTargetCopies(opt.copies)}
                  className={`py-2 px-2 rounded-lg text-xs font-mono font-bold border whitespace-nowrap cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary-light)]'
                  }`}
                >
                  {shortTag}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            Simulates rolling until {clampedTargetCopies} featured {banner === 'character' ? '5★ character' : '5★ Light Cone'}{' '}
            {clampedTargetCopies === 1 ? 'copy is' : 'copies are'} obtained across {MONTE_CARLO_RUNS.toLocaleString()} trials.
          </p>
        </div>

        {/* Column 3: Resources Owned */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="hsr-jade-owned"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Stellar Jade Owned</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">160 = 1 warp</span>
            </label>
            <input
              id="hsr-jade-owned"
              type="number"
              min={0}
              step={160}
              value={stellarJade}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setStellarJade(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hsr-passes-owned"
              className="text-xs font-semibold text-[var(--text-soft)] flex items-center justify-between gap-2"
            >
              <span>Star Rail Special Passes</span>
              <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">1 pass = 1 warp</span>
            </label>
            <input
              id="hsr-passes-owned"
              type="number"
              min={0}
              step={1}
              value={passes}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setPasses(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="field w-full px-3.5 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Primary KPI Output Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--accent)]/60 rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Monte Carlo Success Chance
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {result.successChancePct.toFixed(1)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--text-soft)]">
            {result.successCount.toLocaleString()} / {result.runs.toLocaleString()} runs succeeded
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Guaranteed Worst-Case Cost
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {result.worstCaseWarps.toLocaleString()} warps
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--primary-light)]">
            {result.worstCaseJade.toLocaleString()} Stellar Jade eq.
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Your Available Warps
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.availableWarps.toLocaleString()} warps
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {passes.toLocaleString()} passes + {Math.floor(stellarJade / STELLAR_JADE_PER_WARP).toLocaleString()} from Jade ({result.leftoverJade} left)
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            vs Guaranteed Worst Case
          </span>
          <div
            className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums flex items-center gap-2 ${
              isWorstCaseCovered ? 'text-[var(--accent)]' : 'text-[var(--text)]'
            }`}
          >
            {isWorstCaseCovered ? (
              <CheckCircle2 className="w-5 h-5 text-[var(--accent)] shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[var(--primary-light)] shrink-0" />
            )}
            <span>
              {isWorstCaseCovered
                ? `+${result.warpsDeltaVsWorstCase.toLocaleString()}`
                : `${result.warpsDeltaVsWorstCase.toLocaleString()}`}
            </span>
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {isWorstCaseCovered
              ? '100% hard-pity guaranteed'
              : `${Math.abs(result.warpsDeltaVsWorstCase).toLocaleString()} warps (${(Math.abs(result.warpsDeltaVsWorstCase) * STELLAR_JADE_PER_WARP).toLocaleString()} Jade) short of 100%`}
          </div>
        </div>
      </div>

      {/* Percentile & Simulation Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--primary-light)]" />
              <span>10,000-Run Warp Distribution</span>
            </h2>
            <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
              Avg {result.averageWarps.toFixed(1)} · Median {result.medianWarps} warps
            </span>
          </div>

          <div className="space-y-2.5">
            {result.percentiles.map((pct) => {
              const barWidth = Math.min(100, Math.max(4, (pct.warps / Math.max(1, result.worstCaseWarps)) * 100));
              const affordable = pct.warps <= result.availableWarps;
              return (
                <div key={pct.label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="text-[var(--text-soft)] font-sans font-medium">{pct.label}</span>
                    <span className={affordable ? 'text-[var(--accent)] font-bold' : 'text-[var(--text)]'}>
                      {pct.warps.toLocaleString()} warps · {pct.jade.toLocaleString()} Jade
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        affordable ? 'bg-[var(--accent)]' : 'bg-[var(--primary)]'
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
              <span>Exact {bannerConfig.name} Model</span>
            </h2>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              Every trial steps pull-by-pull from your current pity ({clampedPity}) and guarantee state ({guaranteedFeatured ? 'On' : `${bannerConfig.rateSplitLabel} Off`}) using the exact soft pity curve until {activeTargetLabel} drops.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">5★ Base / Soft / Hard</span>
              <span className="text-sm font-bold text-[var(--text)]">
                {(bannerConfig.baseRate5Star * 100).toFixed(1)}% · {bannerConfig.softPityStart} · {bannerConfig.hardPity}
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">Featured Split &amp; Cap</span>
              <span className="text-sm font-bold text-[var(--primary-light)]">
                {bannerConfig.rateSplitLabel} · {bannerConfig.worstCaseFeatured} max
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">Soft Pity Ramp</span>
              <span className="text-sm font-bold text-[var(--text)]">
                +{(bannerConfig.softPityStep * 100).toFixed(0)}% / warp
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
              <span className="text-[10px] text-[var(--muted)] block">90% Safe Target</span>
              <span className="text-sm font-bold text-[var(--accent)]">
                {result.p90Warps.toLocaleString()} warps
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
