/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Info, RotateCcw } from 'lucide-react';
import {
  OSRS_CONSTRUCTION_BUILDS,
  OSRS_CONSTRUCTION_PLANK_XP,
  OSRS_MAHOGANY_HOMES_TIERS
} from '../../data/osrsConstructionData';
import {
  calculateOsrsSkillMethodPlan,
  evaluateOsrsSkillMethods
} from '../../data/osrsSkillMethodEngine';
import {
  OSRS_MAX_LEVEL,
  OSRS_MAX_XP,
  OSRS_MIN_LEVEL,
  getOsrsXpForLevel
} from '../../data/osrsXpData';

type ConstructionMode = 'poh' | 'mahogany_homes';

export default function OsrsConstructionCalculator() {
  const [mode, setMode] = useState<ConstructionMode>('poh');
  const [currentXpRaw, setCurrentXpRaw] = useState<string>(
    String(getOsrsXpForLevel(33))
  ); // 18,247 XP (Lv 33)
  const [targetLevelRaw, setTargetLevelRaw] = useState<string>('52');
  const [selectedPohId, setSelectedPohId] = useState<string>('oak_larder');
  const [selectedMhId, setSelectedMhId] = useState<string>('mh_novice');
  const [unlockedOnly, setUnlockedOnly] = useState<boolean>(false);
  const [optionalPlankPriceRaw, setOptionalPlankPriceRaw] =
    useState<string>('');

  const parsedCurrentXp = currentXpRaw.trim() === '' ? 0 : Number(currentXpRaw);
  const parsedTargetLevel =
    targetLevelRaw.trim() === '' ? OSRS_MAX_LEVEL : Number(targetLevelRaw);
  const parsedPlankPrice =
    optionalPlankPriceRaw.trim() === '' ? null : Number(optionalPlankPriceRaw);

  const validCurrentXp = Number.isFinite(parsedCurrentXp) ? parsedCurrentXp : 0;
  const validTargetLevel = Number.isFinite(parsedTargetLevel)
    ? parsedTargetLevel
    : OSRS_MAX_LEVEL;
  const validPlankPrice =
    parsedPlankPrice !== null &&
    Number.isFinite(parsedPlankPrice) &&
    parsedPlankPrice > 0
      ? parsedPlankPrice
      : null;

  const selectedPohBuild = useMemo(
    () =>
      OSRS_CONSTRUCTION_BUILDS.find((b) => b.id === selectedPohId) ??
      OSRS_CONSTRUCTION_BUILDS[0],
    [selectedPohId]
  );

  const selectedMhTier = useMemo(
    () =>
      OSRS_MAHOGANY_HOMES_TIERS.find((t) => t.id === selectedMhId) ??
      OSRS_MAHOGANY_HOMES_TIERS[0],
    [selectedMhId]
  );

  const activeMethod = mode === 'poh' ? selectedPohBuild : selectedMhTier;

  const plan = useMemo(
    () =>
      calculateOsrsSkillMethodPlan({
        currentXp: validCurrentXp,
        targetLevel: validTargetLevel,
        xpPerAction: activeMethod.xpPerAction,
        userPricePerAction: null
      }),
    [validCurrentXp, validTargetLevel, activeMethod.xpPerAction]
  );

  const totalPlanksNeeded = useMemo(() => {
    if (mode === 'poh') {
      return plan.actionsNeededCeil * selectedPohBuild.plankCount;
    }
    return plan.actionsNeededCeil * selectedMhTier.avgPlanksPerContract;
  }, [mode, plan.actionsNeededCeil, selectedPohBuild, selectedMhTier]);

  const totalMinNails =
    mode === 'poh' && selectedPohBuild.hasNails
      ? plan.actionsNeededCeil * selectedPohBuild.minNailsPerBuild
      : 0;
  const totalWikiNails = totalMinNails * 2;

  const totalAvgSteelBars =
    mode === 'mahogany_homes'
      ? plan.actionsNeededCeil * selectedMhTier.avgSteelBarsPerContract
      : 0;

  const userTotalPlankCost =
    validPlankPrice !== null ? totalPlanksNeeded * validPlankPrice : null;

  const pohEvaluation = useMemo(
    () =>
      evaluateOsrsSkillMethods(
        OSRS_CONSTRUCTION_BUILDS,
        validCurrentXp,
        validTargetLevel,
        null
      ),
    [validCurrentXp, validTargetLevel]
  );

  const mhEvaluation = useMemo(
    () =>
      evaluateOsrsSkillMethods(
        OSRS_MAHOGANY_HOMES_TIERS,
        validCurrentXp,
        validTargetLevel,
        null
      ),
    [validCurrentXp, validTargetLevel]
  );

  const handleCurrentLevelChange = (lvl: number) => {
    const clamped = Math.max(
      OSRS_MIN_LEVEL,
      Math.min(OSRS_MAX_LEVEL, Math.floor(lvl || OSRS_MIN_LEVEL))
    );
    setCurrentXpRaw(String(getOsrsXpForLevel(clamped)));
  };

  const handleReset = () => {
    setMode('poh');
    setCurrentXpRaw(String(getOsrsXpForLevel(33)));
    setTargetLevelRaw('52');
    setSelectedPohId('oak_larder');
    setSelectedMhId('mh_novice');
    setUnlockedOnly(false);
    setOptionalPlankPriceRaw('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Construction &amp; Mahogany Homes Calculator (Levels 1–99)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Calculate exact POH furniture builds, total planks, nail counts, or Mahogany Homes
            contracts (average XP per contract) using the shared Batch-1 1–99 XP curve.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-[var(--bg)] p-1 rounded-xl border border-[var(--border)]">
          <button
            type="button"
            onClick={() => setMode('poh')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'poh'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            Standard POH Furniture (16)
          </button>
          <button
            type="button"
            onClick={() => setMode('mahogany_homes')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'mahogany_homes'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            Mahogany Homes (Average XP per Contract)
          </button>
        </div>

        <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
          Per-Plank XP: Plank {OSRS_CONSTRUCTION_PLANK_XP.Plank} · Oak{' '}
          {OSRS_CONSTRUCTION_PLANK_XP.Oak} · Teak {OSRS_CONSTRUCTION_PLANK_XP.Teak} · Mahogany{' '}
          {OSRS_CONSTRUCTION_PLANK_XP.Mahogany}
        </div>
      </div>

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {/* Current XP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-con-current-xp"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Current Construction XP
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                Lv {plan.currentLevel}
              </span>
            </div>
            <input
              id="osrs-con-current-xp"
              type="number"
              min={0}
              max={OSRS_MAX_XP}
              step={1}
              value={currentXpRaw}
              onChange={(e) => setCurrentXpRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Current Level */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-con-current-lvl"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Or Current Level (1–99)
            </label>
            <input
              id="osrs-con-current-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={plan.currentLevel}
              onChange={(e) => handleCurrentLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Target Level */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label
                htmlFor="osrs-con-target-lvl"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target Level
              </label>
              <div className="flex gap-1">
                {[50, 52, 77, 83, 99].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetLevelRaw(String(lvl))}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                      plan.targetLevel === lvl
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="osrs-con-target-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={targetLevelRaw}
              onChange={(e) => setTargetLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          {/* Build / Tier Selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-con-method"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              {mode === 'poh' ? 'POH Furniture Build' : 'Mahogany Homes Tier'}
            </label>
            {mode === 'poh' ? (
              <select
                id="osrs-con-method"
                value={selectedPohBuild.id}
                onChange={(e) => setSelectedPohId(e.target.value)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_CONSTRUCTION_BUILDS.map((b) => (
                  <option key={b.id} value={b.id}>
                    Lv {b.requiredLevel} · {b.name} ({b.xpPerAction} XP)
                  </option>
                ))}
              </select>
            ) : (
              <select
                id="osrs-con-method"
                value={selectedMhTier.id}
                onChange={(e) => setSelectedMhId(e.target.value)}
                className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                {OSRS_MAHOGANY_HOMES_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    Lv {t.requiredLevel} · {t.tierName} (~{t.xpPerAction.toLocaleString()} avg XP)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Optional User-Entered Plank Price */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <label
              htmlFor="osrs-con-plank-price"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Optional Price per Plank (Leave Blank to Hide Cost)
            </label>
            <p className="text-[11px] text-[var(--muted)]">
              No Grand Exchange prices are bundled. Enter a custom GP per plank if you want
              an estimated plank spend (plus nail/steel bar quantities shown separately).
            </p>
          </div>
          <input
            id="osrs-con-plank-price"
            type="number"
            min={1}
            step="any"
            placeholder="Optional GP / plank"
            value={optionalPlankPriceRaw}
            onChange={(e) => setOptionalPlankPriceRaw(e.target.value)}
            className="field w-full sm:w-52 px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
          />
        </div>
      </div>

      {/* Dragon Slayer II Flag for Mounted Mythical Cape */}
      {mode === 'poh' && selectedPohBuild.requiresDs2 && (
        <div className="bg-[rgba(245,158,11,0.12)] border border-amber-500/40 rounded-xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-amber-300">
              Dragon Slayer II Quest Requirement (50 Construction Needed)
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              Although Mounted mythical cape unlocks at Level 47 Construction (370 XP, 3 Teak
              planks + 1 Mythical cape returned on removal), building it requires completing{' '}
              <strong>Dragon Slayer II</strong>, which itself requires{' '}
              <strong>Level 50 Construction</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Bent Nails Note */}
      {mode === 'poh' && selectedPohBuild.hasNails && (
        <div className="bg-[rgba(34,211,238,0.08)] border border-cyan-500/30 rounded-xl p-4 flex items-start gap-3 text-xs">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-[var(--text)]">
              Nails Can Bend — Plan Extra Steel Nails
            </div>
            <p className="text-[var(--text-soft)] leading-relaxed">
              {selectedPohBuild.name} requires at least{' '}
              <strong className="font-mono">{totalMinNails.toLocaleString()}</strong> nails (
              {selectedPohBuild.minNailsPerBuild} per build). Because nails can bend, OSRS Wiki
              training totals assume ~2× nails (
              <strong className="font-mono">~{totalWikiNails.toLocaleString()}</strong> nails).
              Oak, teak, and mahogany builds require zero nails.
            </p>
          </div>
        </div>
      )}

      {/* Primary Outputs */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          userTotalPlankCost !== null ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        } gap-3.5`}
      >
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            XP Remaining (Lv {plan.currentLevel} → {plan.targetLevel})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {plan.xpRemaining.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Target Lv {plan.targetLevel}: {plan.targetXp.toLocaleString()} XP
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {mode === 'poh'
              ? `${selectedPohBuild.name} Needed`
              : `${selectedMhTier.tierName} Contracts Needed`}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {plan.actionsNeededCeil.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {mode === 'poh'
              ? `${selectedPohBuild.xpPerAction} XP/build (exact ${plan.actionsNeededExact.toFixed(2)})`
              : `${selectedMhTier.xpPerAction.toLocaleString()} average XP per contract`}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {mode === 'poh'
              ? `${selectedPohBuild.plankType} Planks Required`
              : `Est. ${selectedMhTier.plankLabel}s & Steel Bars`}
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {mode === 'poh'
              ? totalPlanksNeeded.toLocaleString()
              : `~${Math.round(totalPlanksNeeded).toLocaleString()}`}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            {mode === 'poh'
              ? selectedPohBuild.hasNails
                ? `At least ${totalMinNails.toLocaleString()} nails (~${totalWikiNails.toLocaleString()} w/ bending)`
                : selectedPohBuild.extraMaterialsNote ?? 'No nails required'
              : `~${Math.round(totalAvgSteelBars).toLocaleString()} steel bars (0.5 avg/contract)`}
          </div>
        </div>

        {userTotalPlankCost !== null && (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">
              Estimated Plank Cost (User Price)
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
              {Math.round(userTotalPlankCost).toLocaleString()} gp
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
              {(plan.xpRemaining > 0
                ? userTotalPlankCost / plan.xpRemaining
                : 0
              ).toFixed(2)}{' '}
              gp/XP (planks only)
            </div>
          </div>
        )}
      </div>

      {/* Mode Tables */}
      {mode === 'poh' ? (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                Standard POH Furniture Builds (16 Verified Builds)
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Click any build to recalculate planks and builds for Level {plan.currentLevel} →{' '}
                {plan.targetLevel}.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={unlockedOnly}
                onChange={(e) => setUnlockedOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-[var(--primary)] cursor-pointer"
              />
              <span>Unlocked only (Lv ≤ {plan.currentLevel})</span>
            </label>
          </div>

          <div className="max-h-96 overflow-y-auto border border-[var(--border)] rounded-xl">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)] sticky top-0 z-10">
                <tr>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Lvl
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Build
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans hidden md:table-cell">
                    Materials per Build
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    XP/Build
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Builds
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Planks
                  </th>
                </tr>
              </thead>
              <tbody>
                {pohEvaluation.rows
                  .filter((r) => !unlockedOnly || r.unlocked)
                  .map((row) => {
                    const isSelected = row.method.id === selectedPohBuild.id;
                    const planks = row.actionsNeededCeil * row.method.plankCount;
                    return (
                      <tr
                        key={row.method.id}
                        onClick={() => setSelectedPohId(row.method.id)}
                        className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[rgba(139,92,246,0.16)] text-[var(--text)]'
                            : row.unlocked
                            ? 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                            : 'text-[var(--muted)] hover:bg-[var(--surface)]'
                        }`}
                      >
                        <td className="px-3 py-2 text-right font-bold">
                          {row.method.requiredLevel}
                          {row.method.requiresDs2 ? '‡' : ''}
                        </td>
                        <td className="px-3 py-2 font-sans font-semibold">
                          {row.method.name}
                          {row.method.requiresDs2 && (
                            <span className="ml-2 text-[10px] font-mono text-amber-400">
                              DS2 (50 Con)
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-sans hidden md:table-cell">
                          {row.method.materialsSummary}
                        </td>
                        <td className="px-3 py-2 text-right text-[var(--accent)]">
                          {row.method.xpPerAction}
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-[var(--text)]">
                          {row.actionsNeededCeil.toLocaleString()}
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-[var(--primary-light)]">
                          {planks.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Mahogany Homes Tiers (Average XP per Contract — Not Fixed)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Figures reflect average XP, average planks, and average steel bars per contract.
              Unverified flat completion bonuses are intentionally omitted.
            </p>
          </div>

          <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="bg-[var(--surface)] text-[var(--muted)]">
                <tr>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Lvl
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Tier
                  </th>
                  <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                    Plank
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Avg Planks / Contract
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Avg Steel Bars
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Average XP / Contract
                  </th>
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    Est. Contracts
                  </th>
                </tr>
              </thead>
              <tbody>
                {mhEvaluation.rows.map((row) => {
                  const isSelected = row.method.id === selectedMhTier.id;
                  return (
                    <tr
                      key={row.method.id}
                      onClick={() => setSelectedMhId(row.method.id)}
                      className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[rgba(139,92,246,0.16)] text-[var(--text)]'
                          : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                      }`}
                    >
                      <td className="px-3 py-2 text-right font-bold">
                        {row.method.requiredLevel}
                      </td>
                      <td className="px-3 py-2 font-sans font-semibold">
                        {row.method.tierName}
                      </td>
                      <td className="px-3 py-2 font-sans">{row.method.plankLabel}</td>
                      <td className="px-3 py-2 text-right">
                        {row.method.avgPlanksPerContract}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {row.method.avgSteelBarsPerContract}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--accent)]">
                        {row.method.xpPerAction.toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-[var(--primary-light)]">
                        {row.actionsNeededCeil.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Verification Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Verified Construction Notes:</strong>{' '}
          Crude wooden chair gives 58 XP; Oak larder (33) gives 480 XP (8 Oak planks); Mahogany
          table (52) gives 840 XP (6 Mahogany planks). Mounted mythical cape (47) requires
          Dragon Slayer II completion (50 Construction). Mahogany Homes figures are contract
          averages, and no Grand Exchange prices are embedded.
        </p>
      </div>
    </div>
  );
}
