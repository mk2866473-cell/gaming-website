/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Dices, Info, RotateCcw } from 'lucide-react';
import {
  SpinCostMode,
  calculateLuckySpinMetrics,
} from '../../data/pubgMobileStatsAndSpinData';
import {
  PUBG_UC_BGMI_INR_PACKS,
  PUBG_UC_GLOBAL_USD_PACKS,
  PubgUcLadderId,
  formatCurrencyAmount,
  optimizeUcPacks,
} from '../../data/pubgMobileUcData';

export default function PubgMobileLuckySpinSimulator() {
  const [spinPriceInput, setSpinPriceInput] = useState<string>('60');
  const [useFirstDrawDiscount, setUseFirstDrawDiscount] =
    useState<boolean>(false);
  const [firstDrawPriceInput, setFirstDrawPriceInput] = useState<string>('10');
  const [dropRateInput, setDropRateInput] = useState<string>('1');
  const [usePity, setUsePity] = useState<boolean>(false);
  const [pitySpinsInput, setPitySpinsInput] = useState<string>('100');
  const [spinsDoneInput, setSpinsDoneInput] = useState<string>('0');
  const [targetSpinsInput, setTargetSpinsInput] = useState<string>('50');
  const [costMode, setCostMode] = useState<SpinCostMode>('flat_or_first_draw');
  const [scheduleText, setScheduleText] = useState<string>(
    '10, 20, 30, 40, 60, 80, 100, 120'
  );
  const [packLadder, setPackLadder] = useState<PubgUcLadderId>('global_usd');

  const escalatingScheduleUc = useMemo(() => {
    return scheduleText
      .split(',')
      .map((part) => parseInt(part.trim(), 10))
      .filter((n) => Number.isFinite(n) && n >= 0);
  }, [scheduleText]);

  const result = useMemo(
    () =>
      calculateLuckySpinMetrics({
        spinPriceUc: parseInt(spinPriceInput, 10) || 0,
        firstDrawDiscountUc: useFirstDrawDiscount
          ? parseInt(firstDrawPriceInput, 10) || 0
          : null,
        dropRatePercent: parseFloat(dropRateInput) || 0,
        pityGuaranteeSpins: usePity ? parseInt(pitySpinsInput, 10) || 1 : null,
        spinsAlreadyDone: parseInt(spinsDoneInput, 10) || 0,
        targetSpins: parseInt(targetSpinsInput, 10) || 1,
        costMode,
        escalatingScheduleUc,
      }),
    [
      spinPriceInput,
      useFirstDrawDiscount,
      firstDrawPriceInput,
      dropRateInput,
      usePity,
      pitySpinsInput,
      spinsDoneInput,
      targetSpinsInput,
      costMode,
      escalatingScheduleUc,
    ]
  );

  const ucBudgetToOptimize = useMemo(() => {
    if (result.worstCaseRemainingCostUc !== null && result.worstCaseRemainingCostUc > 0) {
      return result.worstCaseRemainingCostUc;
    }
    return result.targetSpinsCostUc;
  }, [result.worstCaseRemainingCostUc, result.targetSpinsCostUc]);

  const budgetPackPlan = useMemo(() => {
    if (ucBudgetToOptimize <= 0) return null;
    const packs =
      packLadder === 'global_usd'
        ? PUBG_UC_GLOBAL_USD_PACKS
        : PUBG_UC_BGMI_INR_PACKS;
    return optimizeUcPacks(ucBudgetToOptimize, packs, packLadder);
  }, [ucBudgetToOptimize, packLadder]);

  const applyPreset = (preset: 'no_pity_50' | 'pity_100' | 'first_draw_10') => {
    setCostMode('flat_or_first_draw');
    setSpinPriceInput('60');
    setDropRateInput('1');
    setSpinsDoneInput('0');
    if (preset === 'no_pity_50') {
      setUseFirstDrawDiscount(false);
      setUsePity(false);
      setTargetSpinsInput('50');
    } else if (preset === 'pity_100') {
      setUseFirstDrawDiscount(false);
      setUsePity(true);
      setPitySpinsInput('100');
      setTargetSpinsInput('69');
    } else {
      setUseFirstDrawDiscount(true);
      setFirstDrawPriceInput('10');
      setUsePity(false);
      setTargetSpinsInput('10');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Dices className="w-4 h-4" />
            <span>
              User-Entered Event Odds &amp; Costs · Standard 60 UC / 600 UC
              10-Spin Reference
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Lucky Spin &amp; Crate Cost Odds Simulator
          </h2>
        </div>

        <button
          type="button"
          onClick={() => applyPreset('no_pity_50')}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Event Inputs */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
          {/* Quick Presets */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-soft)]">
              Quick Event Benchmarks
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('no_pity_50')}
                className="px-2.5 py-1.5 rounded-lg border bg-[var(--surface-raised)] border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
              >
                1% Rate · 50 Spins (No Pity)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('pity_100')}
                className="px-2.5 py-1.5 rounded-lg border bg-[var(--surface-raised)] border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
              >
                1% Rate · 100-Spin Pity
              </button>
              <button
                type="button"
                onClick={() => applyPreset('first_draw_10')}
                className="px-2.5 py-1.5 rounded-lg border bg-[var(--surface-raised)] border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white cursor-pointer"
              >
                10 UC First Draw + 10 Spins
              </button>
            </div>
          </div>

          {/* Pricing Model Toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-[var(--text-soft)]">
              Spin Pricing Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl">
              <button
                type="button"
                onClick={() => setCostMode('flat_or_first_draw')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                  costMode === 'flat_or_first_draw'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                Flat (+ Optional 1st Draw)
              </button>
              <button
                type="button"
                onClick={() => setCostMode('escalating_schedule')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                  costMode === 'escalating_schedule'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-white'
                }`}
              >
                Escalating Price Schedule
              </button>
            </div>
          </div>

          {costMode === 'flat_or_first_draw' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label
                  htmlFor="spin-price"
                  className="block text-xs font-semibold text-[var(--text-soft)]"
                >
                  Standard Spin Price (UC)
                </label>
                <input
                  id="spin-price"
                  type="number"
                  min={0}
                  step={5}
                  value={spinPriceInput}
                  onChange={(e) => setSpinPriceInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                />
                <div className="text-[11px] font-mono text-[var(--text-soft)]">
                  Standard 10-spin bundle: 600 UC (no bulk discount)
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="spin-first-draw"
                    className="text-xs font-semibold text-[var(--text-soft)]"
                  >
                    1st Daily Draw Discount (UC)
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseFirstDrawDiscount((v) => !v)}
                    className={`text-[11px] font-mono font-bold cursor-pointer ${
                      useFirstDrawDiscount
                        ? 'text-emerald-400'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    {useFirstDrawDiscount ? 'Enabled' : 'Off (Click to Enable)'}
                  </button>
                </div>
                <input
                  id="spin-first-draw"
                  type="number"
                  min={0}
                  step={5}
                  disabled={!useFirstDrawDiscount}
                  value={firstDrawPriceInput}
                  onChange={(e) => setFirstDrawPriceInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] disabled:opacity-50 focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="spin-escalating-list"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Per-Spin UC Schedule (comma-separated: Spin 1, Spin 2, …)
              </label>
              <input
                id="spin-escalating-list"
                type="text"
                value={scheduleText}
                onChange={(e) => setScheduleText(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
              <div className="text-[11px] text-[var(--text-soft)]">
                Spins beyond the list repeat the final entered step price.
              </div>
            </div>
          )}

          {/* Odds, Pity, Spins Done, Target Spins */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="spin-drop-rate"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Item Drop Rate (%)
              </label>
              <input
                id="spin-drop-rate"
                type="number"
                min={0.01}
                max={100}
                step={0.1}
                value={dropRateInput}
                onChange={(e) => setDropRateInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="spin-pity"
                  className="text-xs font-semibold text-[var(--text-soft)]"
                >
                  Hard Guarantee / Pity Spin (G)
                </label>
                <button
                  type="button"
                  onClick={() => setUsePity((v) => !v)}
                  className={`text-[11px] font-mono font-bold cursor-pointer ${
                    usePity ? 'text-emerald-400' : 'text-[var(--text-soft)]'
                  }`}
                >
                  {usePity ? 'Enabled' : 'No Pity'}
                </button>
              </div>
              <input
                id="spin-pity"
                type="number"
                min={1}
                step={1}
                disabled={!usePity}
                value={pitySpinsInput}
                onChange={(e) => setPitySpinsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] disabled:opacity-50 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="spin-done"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Spins Already Done
              </label>
              <input
                id="spin-done"
                type="number"
                min={0}
                step={1}
                value={spinsDoneInput}
                onChange={(e) => setSpinsDoneInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="spin-target"
                className="block text-xs font-semibold text-[var(--text-soft)]"
              >
                Planned Spins (n)
              </label>
              <input
                id="spin-target"
                type="number"
                min={1}
                step={1}
                value={targetSpinsInput}
                onChange={(e) => setTargetSpinsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
        </div>

        {/* Right: Probability & UC Cost Breakdown */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  P(≥ 1 Hit in {result.targetSpins} Spins)
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--accent)] mt-1">
                  {(result.probabilityAtLeastOneInTarget * 100).toFixed(2)}%
                </div>
                {result.pityGuaranteeReached && (
                  <div className="text-[11px] font-mono font-semibold text-emerald-400 mt-1">
                    Hard pity guarantee reached (P = 1.00)
                  </div>
                )}
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  Cost for {result.targetSpins} spins:{' '}
                  <span className="text-white font-bold">
                    {result.targetSpinsCostUc.toLocaleString()} UC
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Expected Spins (No Pity, 1/p)
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)] mt-1">
                  {result.expectedSpinsNoPity !== null
                    ? Number(result.expectedSpinsNoPity.toFixed(1)).toLocaleString()
                    : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {result.expectedCostNoPityUc !== null
                    ? `${result.expectedCostNoPityUc.toLocaleString()} UC expected`
                    : 'Enter drop rate > 0%'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Median Spins (50% Odds)
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)] mt-1">
                  {result.medianSpinsNoPity !== null
                    ? `${result.medianSpinsNoPity.toLocaleString()} spins`
                    : 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {result.medianCostNoPityUc !== null
                    ? `${result.medianCostNoPityUc.toLocaleString()} UC`
                    : '—'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Worst Case (Hard Pity G)
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-white mt-1">
                  {result.worstCaseRemainingSpins !== null
                    ? `${result.worstCaseRemainingSpins.toLocaleString()} spins`
                    : 'No Pity Set'}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-soft)] mt-1">
                  {result.worstCaseRemainingCostUc !== null
                    ? `${result.worstCaseRemainingCostUc.toLocaleString()} UC remaining`
                    : 'Enable Hard Pity G to cap worst case'}
                </div>
              </div>
            </div>

            {/* Real-Money Pack Budget Estimate */}
            {budgetPackPlan && (
              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-soft)]">
                    Optimal Top-Up for{' '}
                    {result.worstCaseRemainingCostUc !== null
                      ? 'Worst-Case Guarantee'
                      : `${result.targetSpins} Planned Spins`}{' '}
                    ({ucBudgetToOptimize.toLocaleString()} UC)
                  </span>
                  <div className="flex items-center p-0.5 bg-[var(--bg)] border border-[var(--border)] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPackLadder('global_usd')}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                        packLadder === 'global_usd'
                          ? 'bg-[var(--primary)] text-white'
                          : 'text-[var(--text-soft)]'
                      }`}
                    >
                      USD ($)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPackLadder('bgmi_inr')}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                        packLadder === 'bgmi_inr'
                          ? 'bg-[var(--primary)] text-white'
                          : 'text-[var(--text-soft)]'
                      }`}
                    >
                      INR (₹)
                    </button>
                  </div>
                </div>
                <div className="text-sm font-mono text-[var(--text)] tabular-nums">
                  Estimated Pack Cost:{' '}
                  <span className="font-extrabold text-[var(--accent)]">
                    {formatCurrencyAmount(budgetPackPlan.totalCost, packLadder)}
                  </span>{' '}
                  (
                  {budgetPackPlan.breakdown
                    .map((b) => `${b.count}× ${b.pack.totalUc} UC`)
                    .join(' + ')}
                  )
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <span>
              Event drop rates, pity thresholds, and escalating spin prices vary
              by crate or Lucky Spin. All outputs strictly evaluate your
              entered numbers using P = 1 − (1 − p)^n, 1/p, and ceil(ln 0.5 /
              ln(1 − p)).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
