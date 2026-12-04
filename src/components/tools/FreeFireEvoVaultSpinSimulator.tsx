/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Dices,
  Gem,
  Info,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN,
} from '../../data/freeFireEvoGunData';
import {
  FREE_FIRE_SPIN_PRESETS,
  calculateFreeFireSpinMetrics,
} from '../../data/freeFireStatsSpinRankData';

interface SimulationSummary {
  trials: number;
  meanSpins: number;
  medianSpins: number;
  p90Spins: number;
  guaranteeHits: number;
  guaranteeHitPct: number;
}

export default function FreeFireEvoVaultSpinSimulator() {
  const [singleSpinPriceInput, setSingleSpinPriceInput] = useState<string>('20');
  const [useBundles, setUseBundles] = useState<boolean>(true);
  const [bundleSpinsInput, setBundleSpinsInput] = useState<string>('11');
  const [bundlePriceInput, setBundlePriceInput] = useState<string>('200');
  const [dropRateInput, setDropRateInput] = useState<string>('2');
  const [hasGuarantee, setHasGuarantee] = useState<boolean>(true);
  const [guaranteeSpinsInput, setGuaranteeSpinsInput] = useState<string>('50');
  const [spinsDoneInput, setSpinsDoneInput] = useState<string>('0');
  const [targetSpinsInput, setTargetSpinsInput] = useState<string>('50');
  const [evoTargetLevel, setEvoTargetLevel] = useState<7 | 8>(7);
  const [diamondsPerTokenInput, setDiamondsPerTokenInput] = useState<string>(
    String(FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN)
  );
  const [simResult, setSimResult] = useState<SimulationSummary | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateFreeFireSpinMetrics({
        singleSpinPrice: Math.max(0, parseFloat(singleSpinPriceInput) || 0),
        bundleSpins: Math.max(1, parseInt(bundleSpinsInput, 10) || 1),
        bundlePrice: Math.max(0, parseFloat(bundlePriceInput) || 0),
        useBundles,
        dropRatePercent: Math.max(0, Math.min(100, parseFloat(dropRateInput) || 0)),
        hasGuarantee,
        guaranteeSpins: Math.max(1, parseInt(guaranteeSpinsInput, 10) || 50),
        spinsAlreadyDone: Math.max(0, parseInt(spinsDoneInput, 10) || 0),
        targetSpins: Math.max(1, parseInt(targetSpinsInput, 10) || 1),
        evoTargetLevel,
        diamondsPerEvoToken:
          diamondsPerTokenInput.trim() === ''
            ? 0
            : Math.max(0, parseFloat(diamondsPerTokenInput) || 0),
      }),
    [
      singleSpinPriceInput,
      useBundles,
      bundleSpinsInput,
      bundlePriceInput,
      dropRateInput,
      hasGuarantee,
      guaranteeSpinsInput,
      spinsDoneInput,
      targetSpinsInput,
      evoTargetLevel,
      diamondsPerTokenInput,
    ]
  );

  const applyPreset = (presetId: string) => {
    const preset = FREE_FIRE_SPIN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSingleSpinPriceInput(String(preset.singleSpinPrice));
    setBundleSpinsInput(String(preset.bundleSpins));
    setBundlePriceInput(String(preset.bundlePrice));
    setUseBundles(preset.useBundles);
    setHasGuarantee(preset.hasGuarantee);
    setGuaranteeSpinsInput(String(preset.guaranteeSpins));
    setSpinsDoneInput('0');
    setTargetSpinsInput('50');
    setDropRateInput('2');
    setEvoTargetLevel(7);
    setDiamondsPerTokenInput(String(FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN));
    setSimResult(null);
  };

  const runTrialSimulation = () => {
    const trials = 1000;
    const p = result.dropRatePercent / 100;
    const cap = result.remainingSpinsToGuarantee;

    if (p <= 0 && cap === null) {
      setSimResult(null);
      return;
    }

    const spinsList: number[] = [];
    let guaranteeHits = 0;

    for (let t = 0; t < trials; t++) {
      let spin = 0;
      while (true) {
        spin += 1;
        if (cap !== null && spin >= cap) {
          guaranteeHits += 1;
          spinsList.push(cap);
          break;
        }
        if (p > 0 && Math.random() < p) {
          spinsList.push(spin);
          break;
        }
        if (spin >= 5000) {
          spinsList.push(spin);
          break;
        }
      }
    }

    spinsList.sort((a, b) => a - b);
    const total = spinsList.reduce((acc, v) => acc + v, 0);
    const medianSpins = spinsList[Math.floor(trials * 0.5)] ?? 0;
    const p90Spins = spinsList[Math.floor(trials * 0.9)] ?? 0;

    setSimResult({
      trials,
      meanSpins: total / trials,
      medianSpins,
      p90Spins,
      guaranteeHits,
      guaranteeHitPct: (guaranteeHits / trials) * 100,
    });
  };

  const handleCopy = async () => {
    const lines = [
      'Free Fire & Free Fire MAX — Evo Vault / Luck Royale Plan',
      `Spin Price: ${result.singleSpinPrice}💎 | Bundle: ${
        result.useBundles ? `${result.bundleSpins} spins for ${result.bundlePrice}💎` : 'Singles only'
      }`,
      `User-Entered Drop Rate: ${result.dropRatePercent}% | Guarantee: ${
        result.hasGuarantee && result.guaranteeSpins !== null
          ? `${result.guaranteeSpins} spins (Remaining: ${result.remainingSpinsToGuarantee})`
          : 'Disabled (No Pity)'
      }`,
      `Target (${result.targetSpins} spins): P(≥1 raw) = ${result.pAtLeastOneInTargetPct.toFixed(2)}% | Cost = ${result.targetPlan.optimizedCost.toLocaleString('en-US')}💎 (${result.targetPlan.bundlesBought} bundles + ${result.targetPlan.singlesBought} singles)`,
      result.fullGuaranteePlan
        ? `Guarantee Worst Case (${result.guaranteeSpins} spins): Singles ${result.fullGuaranteePlan.singlesOnlyCost.toLocaleString('en-US')}💎 | Bundle-Optimized ${result.fullGuaranteePlan.optimizedCost.toLocaleString('en-US')}💎`
        : '',
      result.combinedWorstCaseSinglesDiamonds !== null
        ? `Combined Gun + L1→L${evoTargetLevel} Tokens (${result.evoTokensRequired.toLocaleString('en-US')} tokens = ${result.evoTokenDiamonds.toLocaleString('en-US')}💎): ${result.combinedWorstCaseSinglesDiamonds.toLocaleString('en-US')}💎 (Singles) / ${result.combinedWorstCaseOptimizedDiamonds?.toLocaleString('en-US')}💎 (Bundle-Optimized)`
        : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Dices className="w-4 h-4" />
            <span>
              §13 Evo Vault Defaults (20💎 / 200💎 10+1 Bundle · 50 Guarantee) + §5 Token
              View
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            All event prices, bundle sizes, guarantees, and drop rates are editable
            inputs for rotating Luck Royale &amp; Evo Vault events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyPreset('evo_vault_bundles')}
          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Evo Defaults</span>
        </button>
      </div>

      {/* Audit Transparency Banner */}
      <div className="bg-[rgba(34,211,238,0.06)] border border-[rgba(34,211,238,0.28)] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <span>
          <strong>Rotating Event Rule:</strong> Garena rotates Luck Royale / Evo Vault
          events monthly and does <strong>not</strong> publish official Evo Vault drop
          rates. Spin prices, bundle terms, guarantee caps, and per-spin probability (%)
          are user-entered inputs rather than fixed facts.
        </span>
      </div>

      {/* Quick Worked-Check Presets */}
      <div className="flex flex-wrap gap-2">
        {FREE_FIRE_SPIN_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] text-[var(--text-soft)] hover:text-white transition-colors cursor-pointer text-left"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Editable Event & Probability Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Single Spin Price (💎)
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={singleSpinPriceInput}
            onChange={(e) => setSingleSpinPriceInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Evo Vault default: 20💎 per spin
          </span>
        </label>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Bundle Pricing
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={useBundles}
                onChange={(e) => setUseBundles(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              <span className="text-[var(--accent)] font-mono">
                {useBundles ? 'Bundles On' : 'Singles Only'}
              </span>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[10px] text-[var(--muted)] block mb-1">
                Spins / Bundle
              </span>
              <input
                type="number"
                min={1}
                step={1}
                disabled={!useBundles}
                value={bundleSpinsInput}
                onChange={(e) => setBundleSpinsInput(e.target.value)}
                className="w-full field px-2.5 py-1.5 text-xs font-mono font-bold text-white disabled:opacity-45 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[10px] text-[var(--muted)] block mb-1">
                Bundle Price (💎)
              </span>
              <input
                type="number"
                min={0}
                step={1}
                disabled={!useBundles}
                value={bundlePriceInput}
                onChange={(e) => setBundlePriceInput(e.target.value)}
                className="w-full field px-2.5 py-1.5 text-xs font-mono font-bold text-white disabled:opacity-45 focus:outline-none"
              />
            </label>
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            Default 10+1 = 11 spins for 200💎 (or 5 spins for 90💎)
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Guarantee / Pity Cap (G)
            </span>
            <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={hasGuarantee}
                onChange={(e) => setHasGuarantee(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              <span className="text-[var(--primary-light)] font-mono">
                {hasGuarantee ? 'Pity On' : 'No Pity'}
              </span>
            </label>
          </div>
          <input
            type="number"
            min={1}
            step={1}
            disabled={!hasGuarantee}
            value={guaranteeSpinsInput}
            onChange={(e) => setGuaranteeSpinsInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white disabled:opacity-45 focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Evo Vault default: guaranteed within 50 spins
          </span>
        </div>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            User-Entered Drop Rate p (%)
          </span>
          <input
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={dropRateInput}
            onChange={(e) => setDropRateInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Assumed per-spin rate (not published by Garena)
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Spins Already Done
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={spinsDoneInput}
            onChange={(e) => setSpinsDoneInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Subtracted from guarantee cap G
          </span>
        </label>

        <label className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5 block">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Target Spin Count (n)
          </span>
          <input
            type="number"
            min={1}
            step={1}
            value={targetSpinsInput}
            onChange={(e) => setTargetSpinsInput(e.target.value)}
            className="w-full field px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Evaluates P(≥1 in n) = 1 − (1 − p)^n &amp; cost
          </span>
        </label>
      </div>

      {/* Core Output KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg)] border border-[rgba(139,92,246,0.4)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary-light)] block">
            {result.hasGuarantee ? 'Worst-Case Guarantee Cost' : 'Target Spin Cost'}
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {(result.hasGuarantee && result.remainingGuaranteePlan
              ? result.remainingGuaranteePlan.optimizedCost
              : result.targetPlan.optimizedCost
            ).toLocaleString('en-US')}
            💎
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.hasGuarantee && result.remainingGuaranteePlan
              ? result.remainingGuaranteePlan.bundlesBought > 0
                ? `${result.remainingGuaranteePlan.bundlesBought}×${result.bundleSpins}-spin + ${result.remainingGuaranteePlan.singlesBought} singles (${result.remainingSpinsToGuarantee} rem.)`
                : `${result.remainingSpinsToGuarantee} spins × ${result.singleSpinPrice}💎`
              : result.targetPlan.bundlesBought > 0
              ? `${result.targetPlan.bundlesBought}×${result.bundleSpins}-spin + ${result.targetPlan.singlesBought} singles`
              : `${result.targetSpins} spins × ${result.singleSpinPrice}💎`}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] block">
            P(≥1 Hit in {result.targetSpins} Spins)
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.pAtLeastOneInTargetPct.toFixed(2)}%
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.effectiveTargetSuccessPct === 100 &&
            result.pAtLeastOneInTargetPct < 100
              ? `100% with ${result.remainingSpinsToGuarantee}-spin pity cap`
              : `Formula: 1 − (1 − ${(result.dropRatePercent / 100).toFixed(4)})^${result.targetSpins}`}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--primary-light)] block">
            Expected Spins (1 / p)
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.expectedSpinsNoPity !== null
              ? result.expectedSpinsNoPity.toLocaleString('en-US', {
                  maximumFractionDigits: 1,
                })
              : '—'}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            {result.expectedDiamondsSinglesNoPity !== null
              ? `≈ ${Math.round(result.expectedDiamondsSinglesNoPity).toLocaleString('en-US')}💎 singles (no pity)`
              : 'Enter drop rate > 0%'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] block">
            Median Spins (50% Odds)
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">
            {result.medianSpinsNoPity !== null ? `${result.medianSpinsNoPity}` : '—'}
          </div>
          <span className="text-[11px] text-[var(--muted)] block">
            ceil(ln 0.5 / ln(1 − p)) without pity
          </span>
        </div>
      </div>

      {/* Singles vs Bundle Comparison Strip */}
      {result.fullGuaranteePlan && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
              <span>
                Full {result.guaranteeSpins}-Spin Guarantee Cost Breakdown (Before{' '}
                {result.spinsAlreadyDone} Done)
              </span>
            </div>
            <p className="text-[var(--muted)]">
              Singles only: {result.guaranteeSpins} × {result.singleSpinPrice}💎 ={' '}
              <strong className="text-white">
                {result.fullGuaranteePlan.singlesOnlyCost.toLocaleString('en-US')}💎
              </strong>
              {result.useBundles && (
                <>
                  {' '}
                  · Bundle-optimized ({result.fullGuaranteePlan.bundlesBought}×
                  {result.bundleSpins}-spin + {result.fullGuaranteePlan.singlesBought}{' '}
                  singles):{' '}
                  <strong className="text-[var(--accent)]">
                    {result.fullGuaranteePlan.optimizedCost.toLocaleString('en-US')}💎
                  </strong>{' '}
                  (saves {result.fullGuaranteePlan.diamondSavings.toLocaleString('en-US')}
                  💎)
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-soft)] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Combined §13 + §5 Evo Gun Unlock + Upgrade Cost View */}
      <div className="bg-[rgba(139,92,246,0.08)] border border-[rgba(139,92,246,0.35)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--primary-light)]">
              <Layers className="w-4 h-4" />
              <span>Combined View: Evo Vault Unlock (§13) + Evo Tokens (§5)</span>
            </div>
            <p className="text-xs text-[var(--text-soft)]">
              Combines worst-case Evo Vault gun unlock cost with full L1 → L
              {evoTargetLevel} Evo upgrade tokens from §5.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setEvoTargetLevel(7)}
              className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition-colors cursor-pointer ${
                evoTargetLevel === 7
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              L1 → L7 (1,450 tokens)
            </button>
            <button
              type="button"
              onClick={() => setEvoTargetLevel(8)}
              className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition-colors cursor-pointer ${
                evoTargetLevel === 8
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              L1 → L8 (2,150 tokens)
            </button>
            <label className="flex items-center gap-1.5 text-xs font-mono bg-[var(--bg)] border border-[var(--border)] rounded-lg px-2.5 py-1">
              <span className="text-[var(--muted)]">💎/token:</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={diamondsPerTokenInput}
                onChange={(e) => setDiamondsPerTokenInput(e.target.value)}
                className="w-12 bg-transparent text-white font-bold text-right focus:outline-none"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[11px] font-mono text-[var(--muted)] block">
              §5 Evo Tokens (L1 → L{evoTargetLevel})
            </span>
            <div className="text-lg font-extrabold font-mono text-white mt-0.5 tabular-nums">
              {result.evoTokenDiamonds.toLocaleString('en-US')}💎
            </div>
            <span className="text-[11px] text-[var(--muted)] block">
              {result.evoTokensRequired.toLocaleString('en-US')} tokens ×{' '}
              {diamondsPerTokenInput || '0'}💎 editable rate
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5">
            <span className="text-[11px] font-mono text-[var(--primary-light)] block">
              Combined Worst-Case (Singles Gun)
            </span>
            <div className="text-lg font-extrabold font-mono text-white mt-0.5 tabular-nums">
              {result.combinedWorstCaseSinglesDiamonds !== null
                ? `${result.combinedWorstCaseSinglesDiamonds.toLocaleString('en-US')}💎`
                : 'Enable Pity Cap'}
            </div>
            <span className="text-[11px] text-[var(--muted)] block">
              {result.fullGuaranteePlan
                ? `${result.fullGuaranteePlan.singlesOnlyCost.toLocaleString('en-US')}💎 gun + ${result.evoTokenDiamonds.toLocaleString('en-US')}💎 tokens`
                : 'Turn on guarantee G to include gun cap'}
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[rgba(34,211,238,0.35)] rounded-xl p-3.5">
            <span className="text-[11px] font-mono text-[var(--accent)] block">
              Combined (Bundle-Optimized Gun)
            </span>
            <div className="text-lg font-extrabold font-mono text-[var(--accent)] mt-0.5 tabular-nums">
              {result.combinedRemainingOptimizedDiamonds !== null
                ? `${result.combinedRemainingOptimizedDiamonds.toLocaleString('en-US')}💎`
                : 'Enable Pity Cap'}
            </div>
            <span className="text-[11px] text-[var(--muted)] block">
              {result.remainingGuaranteePlan
                ? `${result.remainingGuaranteePlan.optimizedCost.toLocaleString('en-US')}💎 remaining gun + ${result.evoTokenDiamonds.toLocaleString('en-US')}💎 tokens`
                : 'Includes remaining spins after spins done'}
            </span>
          </div>
        </div>
      </div>

      {/* Browser Simulation Runner + Cumulative Odds Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Simulation Box */}
        <div className="lg:col-span-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                1,000-Run Browser Trial Simulator
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Simulates your user-entered {result.dropRatePercent}% rate
                {result.remainingSpinsToGuarantee !== null
                  ? ` + ${result.remainingSpinsToGuarantee}-spin guarantee`
                  : ' (no pity cap)'}
                .
              </p>
            </div>
            <button
              type="button"
              onClick={runTrialSimulation}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Simulate</span>
            </button>
          </div>

          {simResult ? (
            <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                <span className="text-[10px] text-[var(--muted)] block">Mean Spins</span>
                <strong className="font-mono text-white text-sm">
                  {simResult.meanSpins.toFixed(1)}
                </strong>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                <span className="text-[10px] text-[var(--muted)] block">Median Spins</span>
                <strong className="font-mono text-white text-sm">
                  {simResult.medianSpins}
                </strong>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                <span className="text-[10px] text-[var(--muted)] block">
                  90th Percentile
                </span>
                <strong className="font-mono text-white text-sm">
                  {simResult.p90Spins} spins
                </strong>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                <span className="text-[10px] text-[var(--muted)] block">Hit Pity Cap</span>
                <strong className="font-mono text-[var(--accent)] text-sm">
                  {result.hasGuarantee ? `${simResult.guaranteeHitPct.toFixed(1)}%` : 'Off'}
                </strong>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[var(--muted)] bg-[var(--surface)] border border-dashed border-[var(--border)] rounded-xl p-4 text-center">
              Click <strong>Simulate</strong> to test 1,000 random pull sequences using your
              entered drop rate and pity rules.
            </div>
          )}
        </div>

        {/* Milestone Odds & Cost Table */}
        <div className="lg:col-span-7 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3 overflow-x-auto">
          <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
            <Gem className="w-4 h-4 text-[var(--accent)]" />
            <span>Spin Milestone Odds &amp; Diamond Cost Table</span>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[10px] font-mono uppercase text-[var(--muted)]">
                <th className="py-2 pr-3">Spins</th>
                <th className="py-2 pr-3">Raw P(≥1)</th>
                <th className="py-2 pr-3">With Pity</th>
                <th className="py-2 pr-3">Bundle Plan</th>
                <th className="py-2 text-right">Cost (💎)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60 font-mono">
              {result.milestoneRows.map((row) => {
                const isHighlight = row.spins === result.targetSpins;
                return (
                  <tr
                    key={row.spins}
                    className={
                      isHighlight ? 'bg-[rgba(139,92,246,0.12)]' : ''
                    }
                  >
                    <td className="py-2 pr-3 font-bold text-white">{row.spins}</td>
                    <td className="py-2 pr-3 text-[var(--text-soft)]">
                      {row.rawOddsPct.toFixed(2)}%
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={
                          row.hitsGuarantee
                            ? 'text-emerald-400 font-bold'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        {row.effectiveOddsPct.toFixed(2)}%
                        {row.hitsGuarantee ? ' (Cap)' : ''}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-[var(--muted)]">
                      {row.costPlan.bundlesBought > 0
                        ? `${row.costPlan.bundlesBought}×${result.bundleSpins} + ${row.costPlan.singlesBought}×1`
                        : `${row.costPlan.singlesBought}×1`}
                    </td>
                    <td className="py-2 text-right font-bold text-[var(--accent)]">
                      {row.costPlan.optimizedCost.toLocaleString('en-US')}💎
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
