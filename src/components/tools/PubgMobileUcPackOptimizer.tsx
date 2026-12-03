/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  PUBG_UC_ECONOMY_NOTES,
  PUBG_UC_GOAL_PRESETS,
  PubgUcLadderId,
  PubgUcPack,
  formatCurrencyAmount,
  formatUcRate,
  getCostPerUc,
  getDefaultPacksForLadder,
  optimizeUcPacks,
} from '../../data/pubgMobileUcData';

export default function PubgMobileUcPackOptimizer() {
  const [ladder, setLadder] = useState<PubgUcLadderId>('global_usd');
  const [usdPacks, setUsdPacks] = useState<PubgUcPack[]>(() =>
    getDefaultPacksForLadder('global_usd')
  );
  const [inrPacks, setInrPacks] = useState<PubgUcPack[]>(() =>
    getDefaultPacksForLadder('bgmi_inr')
  );
  const [targetUcInput, setTargetUcInput] = useState<string>('720');

  const activePacks = ladder === 'global_usd' ? usdPacks : inrPacks;
  const setActivePacks = ladder === 'global_usd' ? setUsdPacks : setInrPacks;

  const parsedTargetUc = useMemo(() => {
    const val = parseInt(targetUcInput, 10);
    if (!Number.isFinite(val) || val < 1) return 1;
    return Math.min(250000, val);
  }, [targetUcInput]);

  const matchedPreset = useMemo(
    () => PUBG_UC_GOAL_PRESETS.find((g) => g.uc === parsedTargetUc) ?? null,
    [parsedTargetUc]
  );

  const result = useMemo(() => {
    return optimizeUcPacks(parsedTargetUc, activePacks, ladder);
  }, [parsedTargetUc, activePacks, ladder]);

  const presetSummaries = useMemo(() => {
    return PUBG_UC_GOAL_PRESETS.map((goal) => ({
      goal,
      opt: optimizeUcPacks(goal.uc, activePacks, ladder),
    }));
  }, [activePacks, ladder]);

  const handleUpdatePackField = (
    packId: string,
    field: 'baseUc' | 'bonusUc' | 'price',
    rawVal: string
  ) => {
    const parsed = parseFloat(rawVal);
    if (!Number.isFinite(parsed) || parsed < 0) return;

    setActivePacks((prev) =>
      prev.map((pack) => {
        if (pack.id !== packId) return pack;
        const nextBase = field === 'baseUc' ? Math.round(parsed) : pack.baseUc;
        const nextBonus = field === 'bonusUc' ? Math.round(parsed) : pack.bonusUc;
        const nextPrice =
          field === 'price' ? Math.round(parsed * 100) / 100 : pack.price;
        return {
          ...pack,
          baseUc: Math.max(0, nextBase),
          bonusUc: Math.max(0, nextBonus),
          totalUc: Math.max(1, nextBase + nextBonus),
          price: Math.max(0.01, nextPrice),
        };
      })
    );
  };

  const handleResetActiveLadder = () => {
    setActivePacks(getDefaultPacksForLadder(ladder));
    setTargetUcInput('720');
  };

  const perUcUnitLabel = ladder === 'global_usd' ? '$ per UC' : '₹ per UC';

  return (
    <div className="space-y-6">
      {/* Header & Currency Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Layers className="w-4 h-4" />
            <span>Lowest-Cost Bundle Solver (≥ Target UC) · Current A-Series RP Goals</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            UC Pack Optimizer &amp; Royale Pass Bundle Planner
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
            <button
              type="button"
              onClick={() => setLadder('global_usd')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                ladder === 'global_usd'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Global USD ($)
            </button>
            <button
              type="button"
              onClick={() => setLadder('bgmi_inr')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                ladder === 'bgmi_inr'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              BGMI India (₹)
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetActiveLadder}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Prices</span>
          </button>
        </div>
      </div>

      {/* Goal Input & Optimal Combination Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Target UC + Goal Presets */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="uc-opt-target"
              className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Target UC Amount
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)] tabular-nums">
              {parsedTargetUc.toLocaleString()} UC Needed
            </span>
          </div>

          <input
            id="uc-opt-target"
            type="number"
            min={1}
            max={250000}
            step={10}
            value={targetUcInput}
            onChange={(e) => setTargetUcInput(e.target.value)}
            className="field w-full px-3.5 py-2.5 text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none"
          />

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Verified In-Game Goal Presets
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PUBG_UC_GOAL_PRESETS.map((goal) => {
                const active = parsedTargetUc === goal.uc;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setTargetUcInput(String(goal.uc))}
                    className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer space-y-0.5 ${
                      active
                        ? 'bg-[var(--surface-raised)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="truncate">{goal.label}</span>
                      <span className="font-mono text-[var(--accent)] shrink-0 tabular-nums">
                        {goal.uc.toLocaleString()} UC
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {matchedPreset && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 text-xs text-[var(--text-soft)] leading-relaxed">
              <strong className="text-[var(--text)]">{matchedPreset.label}:</strong>{' '}
              {matchedPreset.note}
            </div>
          )}
        </div>

        {/* Right: Cheapest Pack Combination Card */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          {result ? (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Cheapest Pack Combination (≥ {result.targetUc.toLocaleString()} UC)</span>
                  </span>
                  <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {result.totalPackCount} pack{result.totalPackCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      Total Cost
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--accent)] tabular-nums mt-0.5">
                      {formatCurrencyAmount(result.totalCost, ladder)}
                    </div>
                  </div>

                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      Total UC
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--text)] tabular-nums mt-0.5">
                      {result.totalUcReceived.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--muted)] tabular-nums">
                      {result.excessUc === 0
                        ? 'Exact match'
                        : `+${result.excessUc.toLocaleString()} leftover`}
                    </div>
                  </div>

                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      {perUcUnitLabel}
                    </div>
                    <div className="text-base sm:text-lg font-bold font-mono text-[var(--primary-light)] tabular-nums mt-1">
                      {formatUcRate(result.effectiveCostPerUc, ladder)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[var(--text)]">Pack Breakdown</div>
                  <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--surface)]">
                    {result.breakdown.map((item) => (
                      <div
                        key={item.pack.id}
                        className="px-3.5 py-2.5 flex items-center justify-between text-xs font-mono tabular-nums"
                      >
                        <div className="text-[var(--text)]">
                          <strong className="text-[var(--accent)]">{item.count}×</strong>{' '}
                          {item.pack.totalUc.toLocaleString()} UC Pack{' '}
                          <span className="text-[var(--muted)]">
                            ({item.pack.baseUc.toLocaleString()} + {item.pack.bonusUc.toLocaleString()} @{' '}
                            {formatCurrencyAmount(item.pack.price, ladder)})
                          </span>
                        </div>
                        <div className="text-right font-bold text-[var(--text)]">
                          {item.subtotalUc.toLocaleString()} UC ·{' '}
                          {formatCurrencyAmount(item.subtotalCost, ladder)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {result.singlePackOvershoot &&
                result.singlePackOvershoot.totalCost > result.totalCost && (
                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3.5 py-2.5 text-xs text-[var(--text-soft)]">
                    Overshoot comparison: A single{' '}
                    <strong className="font-mono text-[var(--text)]">
                      {result.singlePackOvershoot.totalUcReceived.toLocaleString()} UC
                    </strong>{' '}
                    pack costs{' '}
                    <strong className="font-mono text-[var(--text)]">
                      {formatCurrencyAmount(result.singlePackOvershoot.totalCost, ladder)}
                    </strong>{' '}
                    (
                    {formatCurrencyAmount(
                      result.singlePackOvershoot.totalCost - result.totalCost,
                      ladder
                    )}{' '}
                    more expensive than this bundle).
                  </div>
                )}
            </>
          ) : (
            <div className="text-xs text-[var(--muted)]">
              Enter valid positive pack prices to compute optimal bundles.
            </div>
          )}
        </div>
      </div>

      {/* Fixed Goal Presets Quick Comparison */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[var(--border)]">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Optimal Bundles Across All Verified Goal Presets ({ladder === 'global_usd' ? 'USD' : 'INR'})
          </h3>
          <p className="text-[11px] text-[var(--muted)]">
            Current A-series Royale Pass goals (360 / 720 / 1,920 UC), Rename Card (180 UC), and standard spins (60 / 600 UC).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[11px] uppercase tracking-wider text-[var(--muted)]">
                <th className="py-2.5 px-4 font-sans">Goal Preset</th>
                <th className="py-2.5 px-3 text-right">Target UC</th>
                <th className="py-2.5 px-3 font-sans">Cheapest Pack Combination</th>
                <th className="py-2.5 px-3 text-right">UC Received</th>
                <th className="py-2.5 px-3 text-right">{perUcUnitLabel}</th>
                <th className="py-2.5 px-4 text-right">Total Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {presetSummaries.map(({ goal, opt }) => (
                <tr
                  key={goal.id}
                  onClick={() => setTargetUcInput(String(goal.uc))}
                  className={`cursor-pointer transition-colors ${
                    parsedTargetUc === goal.uc
                      ? 'bg-[rgba(34,211,238,0.06)]'
                      : 'hover:bg-[var(--surface)]/50'
                  }`}
                >
                  <td className="py-2.5 px-4 font-sans font-semibold text-[var(--text)]">
                    {goal.label}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[var(--text-soft)]">
                    {goal.uc.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-sans text-[var(--text-soft)]">
                    {opt
                      ? opt.breakdown
                          .map((b) => `${b.count}× ${b.pack.totalUc.toLocaleString()} UC`)
                          .join(' + ')
                      : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[var(--text)]">
                    {opt ? opt.totalUcReceived.toLocaleString() : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[var(--primary-light)]">
                    {opt ? formatUcRate(opt.effectiveCostPerUc, ladder) : '—'}
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-[var(--accent)]">
                    {opt ? formatCurrencyAmount(opt.totalCost, ladder) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Editable Store Ladder Table */}
      <details className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4" open>
        <summary className="text-xs font-bold text-[var(--text-soft)] hover:text-white cursor-pointer select-none">
          Edit Store Pack Ladder ({ladder === 'global_usd' ? 'Global USD' : 'BGMI INR'})
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase">
                <th className="py-2 pr-4 font-sans">Pack</th>
                <th className="py-2 px-3 text-right">Base UC</th>
                <th className="py-2 px-3 text-right">Bonus UC</th>
                <th className="py-2 px-3 text-right">Total UC</th>
                <th className="py-2 px-3 text-right">Price</th>
                <th className="py-2 pl-3 text-right">{perUcUnitLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {activePacks.map((pack) => (
                <tr key={pack.id}>
                  <td className="py-2 pr-4 font-sans font-semibold text-[var(--text)]">
                    {pack.totalUc.toLocaleString()} UC
                  </td>
                  <td className="py-2 px-3 text-right">
                    <input
                      type="number"
                      min={1}
                      aria-label={`${pack.totalUc} pack Base UC`}
                      value={pack.baseUc}
                      onChange={(e) =>
                        handleUpdatePackField(pack.id, 'baseUc', e.target.value)
                      }
                      className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs text-[var(--text)]"
                    />
                  </td>
                  <td className="py-2 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      aria-label={`${pack.totalUc} pack Bonus UC`}
                      value={pack.bonusUc}
                      onChange={(e) =>
                        handleUpdatePackField(pack.id, 'bonusUc', e.target.value)
                      }
                      className="w-20 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs text-[var(--text-soft)]"
                    />
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-[var(--text)]">
                    {pack.totalUc.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right">
                    <input
                      type="number"
                      min={0.01}
                      step={ladder === 'global_usd' ? 0.01 : 1}
                      aria-label={`${pack.totalUc} pack Price`}
                      value={pack.price}
                      onChange={(e) =>
                        handleUpdatePackField(pack.id, 'price', e.target.value)
                      }
                      className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs font-bold text-[var(--accent)]"
                    />
                  </td>
                  <td className="py-2 pl-3 text-right text-[var(--primary-light)]">
                    {formatUcRate(getCostPerUc(pack.price, pack.totalUc), ladder)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {/* Verified Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <div className="font-bold text-[var(--text)]">
              Royale Pass &amp; Crate Spin Notes
            </div>
            <ul className="space-y-1 text-[var(--text-soft)] leading-relaxed list-disc pl-4">
              <li>{PUBG_UC_ECONOMY_NOTES.supersededRpNote}</li>
              <li>{PUBG_UC_ECONOMY_NOTES.bgmiInAppListingNote}</li>
              <li>
                {PUBG_UC_ECONOMY_NOTES.globalRegionalVariant}{' '}
                {PUBG_UC_ECONOMY_NOTES.globalExcludedTier}
              </li>
            </ul>
          </div>
        </div>

        <div className="bg-amber-950/20 border border-amber-500/35 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <div className="font-bold text-amber-300">
              Non-Transferable Ecosystem Rule
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {PUBG_UC_ECONOMY_NOTES.nonTransferableNote} Always verify your region ladder before
              purchasing bundles.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
