/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import {
  PUBG_GUN_LAB_NOTES,
  PUBG_GUN_LAB_STANDARD_TRACK,
  calculateGunLabUpgrade,
} from '../../data/pubgMobileGunLabData';
import {
  PUBG_UC_BGMI_INR_PACKS,
  PUBG_UC_GLOBAL_USD_PACKS,
  PubgUcLadderId,
  formatCurrencyAmount,
  optimizeUcPacks,
} from '../../data/pubgMobileUcData';

export default function PubgMobileGunLabCalculator() {
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(7);
  const [ownedMaterialsInput, setOwnedMaterialsInput] = useState<string>('0');
  const [ownedPaintsInput, setOwnedPaintsInput] = useState<string>('0');
  const [ucEstimateInput, setUcEstimateInput] = useState<string>('');
  const [projectionLadder, setProjectionLadder] =
    useState<PubgUcLadderId>('global_usd');

  const ownedMaterials = useMemo(() => {
    const val = parseInt(ownedMaterialsInput, 10);
    return Number.isFinite(val) && val > 0 ? Math.min(9999, val) : 0;
  }, [ownedMaterialsInput]);

  const ownedPaints = useMemo(() => {
    const val = parseInt(ownedPaintsInput, 10);
    return Number.isFinite(val) && val > 0 ? Math.min(99999, val) : 0;
  }, [ownedPaintsInput]);

  const parsedUcEstimate = useMemo(() => {
    const trimmed = ucEstimateInput.trim();
    if (!trimmed) return null;
    const val = parseFloat(trimmed);
    if (!Number.isFinite(val) || val <= 0) return null;
    return Math.min(100000, val);
  }, [ucEstimateInput]);

  const result = useMemo(
    () =>
      calculateGunLabUpgrade({
        currentLevel,
        targetLevel,
        ownedMaterials,
        ownedPaints,
        ucPerMaterialEstimate: parsedUcEstimate,
      }),
    [
      currentLevel,
      targetLevel,
      ownedMaterials,
      ownedPaints,
      parsedUcEstimate,
    ]
  );

  const ucPackProjection = useMemo(() => {
    if (
      result.estimatedUcForNetMaterials === null ||
      result.estimatedUcForNetMaterials <= 0
    ) {
      return null;
    }
    const packs =
      projectionLadder === 'global_usd'
        ? PUBG_UC_GLOBAL_USD_PACKS
        : PUBG_UC_BGMI_INR_PACKS;
    return optimizeUcPacks(
      result.estimatedUcForNetMaterials,
      packs,
      projectionLadder
    );
  }, [result.estimatedUcForNetMaterials, projectionLadder]);

  const handleCurrentLevelChange = (nextCurrent: number) => {
    const clamped = Math.max(1, Math.min(7, nextCurrent));
    setCurrentLevel(clamped);
    if (targetLevel < clamped) {
      setTargetLevel(clamped);
    }
  };

  const handleTargetLevelChange = (nextTarget: number) => {
    const clamped = Math.max(currentLevel, Math.min(7, nextTarget));
    setTargetLevel(clamped);
  };

  const applyRangePreset = (fromLv: number, toLv: number) => {
    setCurrentLevel(fromLv);
    setTargetLevel(toLv);
  };

  const handleReset = () => {
    setCurrentLevel(1);
    setTargetLevel(7);
    setOwnedMaterialsInput('0');
    setOwnedPaintsInput('0');
    setUcEstimateInput('');
  };

  const currentStepInfo = PUBG_GUN_LAB_STANDARD_TRACK[result.currentLevel - 1];
  const targetStepInfo = PUBG_GUN_LAB_STANDARD_TRACK[result.targetLevel - 1];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Wrench className="w-4 h-4" />
            <span>
              Standard 7-Level Upgradable Track (M416 Glacier / The Fool Pattern)
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Gun Lab Materials &amp; Paints Calculator
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Inputs</span>
        </button>
      </div>

      {/* Main Controls + Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Level Range, Owned Inventory, Optional UC Estimate */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-5">
          {/* Quick Range Presets */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-soft)]">
              Common Upgrade Plans
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { from: 1, to: 4, label: 'Lv 1 → Lv 4 (Kill Msg)' },
                { from: 1, to: 7, label: 'Lv 1 → Lv 7 (Loot Crate)' },
                { from: 5, to: 7, label: 'Lv 5 → Lv 7 (Max Out)' },
              ].map((preset) => {
                const isActive =
                  result.currentLevel === preset.from &&
                  result.targetLevel === preset.to;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyRangePreset(preset.from, preset.to)}
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white'
                        : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Level Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="gunlab-current-level"
                className="block text-xs font-bold text-[var(--text-soft)]"
              >
                Current Weapon Level (1–7)
              </label>
              <select
                id="gunlab-current-level"
                value={result.currentLevel}
                onChange={(e) =>
                  handleCurrentLevelChange(parseInt(e.target.value, 10))
                }
                className="w-full px-3 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                {PUBG_GUN_LAB_STANDARD_TRACK.map((step) => (
                  <option key={step.level} value={step.level}>
                    Lv {step.level} — {step.perk}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="gunlab-target-level"
                className="block text-xs font-bold text-[var(--text-soft)]"
              >
                Target Weapon Level (1–7)
              </label>
              <select
                id="gunlab-target-level"
                value={result.targetLevel}
                onChange={(e) =>
                  handleTargetLevelChange(parseInt(e.target.value, 10))
                }
                className="w-full px-3 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                {PUBG_GUN_LAB_STANDARD_TRACK.map((step) => {
                  const disabled = step.level < result.currentLevel;
                  return (
                    <option
                      key={step.level}
                      value={step.level}
                      disabled={disabled}
                    >
                      Lv {step.level} — {step.perk}
                      {disabled ? ' (Below Current)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Owned Materials & Paints */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="gunlab-owned-materials"
                className="block text-xs font-bold text-[var(--text-soft)]"
              >
                Materials Already Owned
              </label>
              <input
                id="gunlab-owned-materials"
                type="number"
                min={0}
                max={9999}
                step={1}
                value={ownedMaterialsInput}
                onChange={(e) => setOwnedMaterialsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                placeholder="0"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="gunlab-owned-paints"
                className="block text-xs font-bold text-[var(--text-soft)]"
              >
                Paints Already Owned
              </label>
              <input
                id="gunlab-owned-paints"
                type="number"
                min={0}
                max={99999}
                step={1}
                value={ownedPaintsInput}
                onChange={(e) => setOwnedPaintsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-base font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                placeholder="0"
              />
            </div>
          </div>

          {/* Optional User-Entered UC-per-Material Estimate */}
          <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gunlab-uc-estimate"
                className="text-xs font-bold text-[var(--text-soft)]"
              >
                Optional UC-per-Material Estimate (Blank = Off)
              </label>
              <span className="text-[11px] font-mono text-amber-300">
                Estimate Only · RNG
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  id="gunlab-uc-estimate"
                  type="number"
                  min={1}
                  max={100000}
                  step={50}
                  value={ucEstimateInput}
                  onChange={(e) => setUcEstimateInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                  placeholder="Optional user estimate (e.g. 2000)"
                />
              </div>

              <div className="flex items-center p-1 bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl self-start">
                <button
                  type="button"
                  onClick={() => setProjectionLadder('global_usd')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    projectionLadder === 'global_usd'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => setProjectionLadder('bgmi_inr')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    projectionLadder === 'bgmi_inr'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  INR (₹)
                </button>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-soft)] leading-relaxed">
              {PUBG_GUN_LAB_NOTES.rngUcDisclaimer}
            </p>
          </div>
        </div>

        {/* Right: Required Materials & Paints Summary */}
        <div className="lg:col-span-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[var(--text-soft)]">
                Required Resources (Lv {result.currentLevel} → Lv{' '}
                {result.targetLevel})
              </div>
              <div className="text-xs font-mono text-[var(--accent)]">
                {currentStepInfo.perk} → {targetStepInfo.perk}
              </div>
            </div>

            {result.currentLevel === result.targetLevel ? (
              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] text-sm text-[var(--text-soft)] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Target Level matches Current Level (Lv {result.currentLevel} —{' '}
                  {currentStepInfo.perk}). Raise Target Level above Lv{' '}
                  {result.currentLevel} to plan additional upgrades.
                </span>
              </div>
            ) : (
              <>
                {/* Net Materials & Net Paints Needed */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                    <div className="text-xs font-semibold text-[var(--text-soft)]">
                      Materials Still Needed
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--accent)]">
                      {result.netMaterialsNeeded.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[var(--text-soft)] font-mono tabular-nums">
                      Step total: {result.rawStepMaterialsNeeded} −{' '}
                      {result.ownedMaterials} owned
                      {result.surplusMaterials > 0
                        ? ` (${result.surplusMaterials} surplus)`
                        : ''}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                    <div className="text-xs font-semibold text-[var(--text-soft)]">
                      Paints Still Needed
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
                      {result.netPaintsNeeded.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[var(--text-soft)] font-mono tabular-nums">
                      Step total: {result.rawStepPaintsNeeded} −{' '}
                      {result.ownedPaints} owned
                      {result.surplusPaints > 0
                        ? ` (${result.surplusPaints} surplus)`
                        : ''}
                    </div>
                  </div>
                </div>

                {/* Step Totals vs Cumulative Totals */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                    <div className="text-[11px] text-[var(--text-soft)]">
                      Range Step Mats
                    </div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)] mt-0.5">
                      {result.rawStepMaterialsNeeded}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                    <div className="text-[11px] text-[var(--text-soft)]">
                      Range Step Paints
                    </div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)] mt-0.5">
                      {result.rawStepPaintsNeeded}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                    <div className="text-[11px] text-[var(--text-soft)]">
                      Lv 1–{result.targetLevel} Cum. Mats
                    </div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)] mt-0.5">
                      {result.targetCumulativeMaterials}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                    <div className="text-[11px] text-[var(--text-soft)]">
                      Lv 1–{result.targetLevel} Cum. Paints
                    </div>
                    <div className="text-sm font-bold font-mono tabular-nums text-[var(--text)] mt-0.5">
                      {result.targetCumulativePaints}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Optional User-Entered UC Projection */}
            {result.ucPerMaterialEstimate !== null ? (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-300">
                  <span>
                    Optional Estimate Only (At{' '}
                    {result.ucPerMaterialEstimate.toLocaleString()} UC /
                    Material)
                  </span>
                  <span className="font-mono tabular-nums">
                    {(result.estimatedUcForNetMaterials ?? 0).toLocaleString()}{' '}
                    UC Est.
                  </span>
                </div>
                {ucPackProjection ? (
                  <p className="text-xs text-[var(--text-soft)] leading-relaxed font-mono tabular-nums">
                    Estimated top-up for {result.netMaterialsNeeded} remaining
                    materials ({ucPackProjection.targetUc.toLocaleString()} UC
                    est.):{' '}
                    <span className="text-white font-bold">
                      {formatCurrencyAmount(
                        ucPackProjection.totalCost,
                        projectionLadder
                      )}
                    </span>{' '}
                    ({ucPackProjection.breakdown
                      .map((b) => `${b.count}× ${b.pack.totalUc} UC`)
                      .join(' + ')}
                    ). Spin results vary widely and Paints are not included.
                  </p>
                ) : (
                  <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                    0 remaining materials needed — 0 UC projected for materials.
                  </p>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] text-xs text-[var(--text-soft)] leading-relaxed">
                <span className="font-semibold text-[var(--text)]">
                  Materials &amp; Paints Only by Default:
                </span>{' '}
                {PUBG_GUN_LAB_NOTES.resourceSources} Enter your own
                UC-per-material assumption on the left if you want a rough
                spend estimate.
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
            <span>{PUBG_GUN_LAB_NOTES.verifiedScope}</span>
          </div>
        </div>
      </div>

      {/* Per-Level Breakdown Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Verified 7-Level Upgrade Progression Table
            </h3>
            <p className="text-xs text-[var(--text-soft)] mt-0.5">
              Shows step costs, cumulative totals from Level 1, and remaining
              resources needed from your current level after owned inventory.
            </p>
          </div>
          <div className="text-xs font-mono text-[var(--text-soft)] tabular-nums">
            Max Track (Lv 1–7): 27 Materials · 370 Paints
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-soft)] text-[11px] uppercase">
                <th className="py-2.5 pr-3">Level</th>
                <th className="py-2.5 px-3">Unlock Perk</th>
                <th className="py-2.5 px-3 text-right">Step Mats</th>
                <th className="py-2.5 px-3 text-right">Step Paints</th>
                <th className="py-2.5 px-3 text-right">Cum. Mats</th>
                <th className="py-2.5 px-3 text-right">Cum. Paints</th>
                <th className="py-2.5 px-3 text-right">Still Needed</th>
                <th className="py-2.5 pl-3 text-right">Plan State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {result.rows.map((row) => {
                const isPlanned = row.status === 'planned';
                const isUnlocked = row.status === 'unlocked';
                return (
                  <tr
                    key={row.level}
                    className={
                      isPlanned
                        ? 'bg-[var(--primary)]/10'
                        : isUnlocked
                          ? 'opacity-70'
                          : ''
                    }
                  >
                    <td className="py-2.5 pr-3 font-mono font-bold tabular-nums text-[var(--text)]">
                      Lv {row.level}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[var(--text)]">
                      {row.perk}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-soft)]">
                      {row.stepMaterials}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-soft)]">
                      {row.stepPaints}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[var(--text)]">
                      {row.cumulativeMaterials}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[var(--text)]">
                      {row.cumulativePaints}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--accent)]">
                      {isUnlocked
                        ? '—'
                        : `${row.remainingMaterialsAfterOwned}M / ${row.remainingPaintsAfterOwned}P`}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-xs whitespace-nowrap">
                      {isUnlocked ? (
                        <span className="text-emerald-400">Unlocked</span>
                      ) : isPlanned ? (
                        <span className="text-[var(--primary-light)] font-semibold">
                          In Plan
                        </span>
                      ) : (
                        <span className="text-[var(--text-soft)]">
                          Above Target
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Scope & Data Guardrails */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--text-soft)] leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>
            <span className="font-semibold text-[var(--text)]">
              Verified Scope Notice:
            </span>{' '}
            {PUBG_GUN_LAB_NOTES.verifiedScope}
          </p>
          <p>{PUBG_GUN_LAB_NOTES.rngUcDisclaimer}</p>
        </div>
      </div>
    </div>
  );
}
