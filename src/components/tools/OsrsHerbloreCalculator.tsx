/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Info, RotateCcw, Search } from 'lucide-react';
import {
  OSRS_HERBLORE_ALL_METHODS,
  OSRS_HERBLORE_CLEANING,
  OSRS_HERBLORE_POTIONS,
  OsrsHerbloreCategory
} from '../../data/osrsHerbloreData';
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

type HerbloreFilterTab = 'All' | OsrsHerbloreCategory;

export default function OsrsHerbloreCalculator() {
  const [currentXpRaw, setCurrentXpRaw] = useState<string>('496254'); // Level 66
  const [targetLevelRaw, setTargetLevelRaw] = useState<string>('81');
  const [selectedMethodId, setSelectedMethodId] = useState<string>('super_defence');
  const [categoryFilter, setCategoryFilter] = useState<HerbloreFilterTab>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [unlockedOnly, setUnlockedOnly] = useState<boolean>(false);
  const [optionalCostRaw, setOptionalCostRaw] = useState<string>('');

  const parsedCurrentXp = currentXpRaw.trim() === '' ? 0 : Number(currentXpRaw);
  const parsedTargetLevel =
    targetLevelRaw.trim() === '' ? OSRS_MAX_LEVEL : Number(targetLevelRaw);
  const parsedUserCost =
    optionalCostRaw.trim() === '' ? null : Number(optionalCostRaw);

  const validCurrentXp = Number.isFinite(parsedCurrentXp) ? parsedCurrentXp : 0;
  const validTargetLevel = Number.isFinite(parsedTargetLevel)
    ? parsedTargetLevel
    : OSRS_MAX_LEVEL;
  const validUserCost =
    parsedUserCost !== null &&
    Number.isFinite(parsedUserCost) &&
    parsedUserCost !== 0
      ? parsedUserCost
      : null;

  const selectedMethod = useMemo(
    () =>
      OSRS_HERBLORE_ALL_METHODS.find((m) => m.id === selectedMethodId) ??
      OSRS_HERBLORE_POTIONS[0],
    [selectedMethodId]
  );

  const selectedPlan = useMemo(
    () =>
      calculateOsrsSkillMethodPlan({
        currentXp: validCurrentXp,
        targetLevel: validTargetLevel,
        xpPerAction: selectedMethod.xpPerAction,
        userPricePerAction: validUserCost
      }),
    [validCurrentXp, validTargetLevel, selectedMethod.xpPerAction, validUserCost]
  );

  const methodEvaluation = useMemo(
    () =>
      evaluateOsrsSkillMethods(
        OSRS_HERBLORE_ALL_METHODS,
        validCurrentXp,
        validTargetLevel,
        validUserCost
      ),
    [validCurrentXp, validTargetLevel, validUserCost]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return methodEvaluation.rows.filter((row) => {
      if (categoryFilter !== 'All' && row.method.category !== categoryFilter) {
        return false;
      }
      if (unlockedOnly && !row.unlocked) {
        return false;
      }
      if (!q) return true;
      return (
        row.method.name.toLowerCase().includes(q) ||
        row.method.herbBase.toLowerCase().includes(q) ||
        row.method.secondary.toLowerCase().includes(q)
      );
    });
  }, [methodEvaluation.rows, categoryFilter, unlockedOnly, searchQuery]);

  const handleCurrentLevelChange = (lvl: number) => {
    const clamped = Math.max(
      OSRS_MIN_LEVEL,
      Math.min(OSRS_MAX_LEVEL, Math.floor(lvl || OSRS_MIN_LEVEL))
    );
    setCurrentXpRaw(String(getOsrsXpForLevel(clamped)));
  };

  const handleReset = () => {
    setCurrentXpRaw('496254');
    setTargetLevelRaw('81');
    setSelectedMethodId('super_defence');
    setCategoryFilter('All');
    setSearchQuery('');
    setUnlockedOnly(false);
    setOptionalCostRaw('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Herblore Potion &amp; Herb Cleaning Calculator (Levels 1–99)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Compute exact finished potions and herb-cleaning counts using the Batch-1 1–99 XP
            table. XP is awarded only when adding the secondary (unfinished potions = 0 XP).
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

      {/* Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {/* Current Herblore XP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-herb-current-xp"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Current Herblore XP
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                Lv {selectedPlan.currentLevel}
              </span>
            </div>
            <input
              id="osrs-herb-current-xp"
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
              htmlFor="osrs-herb-current-lvl"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Or Current Level (1–99)
            </label>
            <input
              id="osrs-herb-current-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={selectedPlan.currentLevel}
              onChange={(e) => handleCurrentLevelChange(Number(e.target.value))}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          {/* Target Level */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label
                htmlFor="osrs-herb-target-lvl"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Target Level
              </label>
              <div className="flex gap-1">
                {[38, 66, 81, 90, 99].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setTargetLevelRaw(String(lvl))}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                      selectedPlan.targetLevel === lvl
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
              id="osrs-herb-target-lvl"
              type="number"
              min={OSRS_MIN_LEVEL}
              max={OSRS_MAX_LEVEL}
              step={1}
              value={targetLevelRaw}
              onChange={(e) => setTargetLevelRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          {/* Selected Method */}
          <div className="space-y-1.5">
            <label
              htmlFor="osrs-herb-method"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Active Method / Potion
            </label>
            <select
              id="osrs-herb-method"
              value={selectedMethod.id}
              onChange={(e) => setSelectedMethodId(e.target.value)}
              className="field w-full px-3 py-2 text-xs font-semibold text-[var(--text)]"
            >
              <optgroup label={`Finished Potions (${OSRS_HERBLORE_POTIONS.length})`}>
                {OSRS_HERBLORE_POTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    Lv {m.requiredLevel} · {m.name} ({m.xpPerAction} XP)
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Cleaning Herbs (${OSRS_HERBLORE_CLEANING.length})`}>
                {OSRS_HERBLORE_CLEANING.map((m) => (
                  <option key={m.id} value={m.id}>
                    Lv {m.requiredLevel} · {m.name} ({m.xpPerAction} XP)
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Optional User-Entered GP per Action */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <label
              htmlFor="osrs-herb-optional-cost"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Optional Net GP Cost/Action (Leave Blank to Hide Cost)
            </label>
            <p className="text-[11px] text-[var(--muted)]">
              No Grand Exchange prices are embedded. Enter your own net GP per potion or herb
              if you want a total cost and GP/XP estimate.
            </p>
          </div>
          <input
            id="osrs-herb-optional-cost"
            type="number"
            step="any"
            placeholder="Optional GP / action"
            value={optionalCostRaw}
            onChange={(e) => setOptionalCostRaw(e.target.value)}
            className="field w-full sm:w-52 px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)] placeholder:font-sans placeholder:font-normal placeholder:text-[var(--muted)]"
          />
        </div>
      </div>

      {/* Primary Outputs */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 ${
          selectedPlan.totalUserCost !== null ? 'lg:grid-cols-4' : ''
        } gap-3.5`}
      >
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            XP Remaining (Lv {selectedPlan.currentLevel} → {selectedPlan.targetLevel})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {selectedPlan.xpRemaining.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Target Lv {selectedPlan.targetLevel}: {selectedPlan.targetXp.toLocaleString()} XP
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {selectedMethod.name} (Lv {selectedMethod.requiredLevel})
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {selectedMethod.xpPerAction} XP
          </div>
          <div className="text-[11px] text-[var(--muted)] truncate">
            {selectedMethod.materialsSummary}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Actions / Items Needed
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {selectedPlan.actionsNeededCeil.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact: {selectedPlan.actionsNeededExact.toLocaleString(undefined, {
              maximumFractionDigits: 2
            })}{' '}
            {selectedPlan.currentLevel < selectedMethod.requiredLevel
              ? `· Req Lv ${selectedMethod.requiredLevel}`
              : '· Unlocked'}
          </div>
        </div>

        {selectedPlan.totalUserCost !== null && selectedPlan.gpPerXp !== null && (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">
              User Estimated Total GP
            </span>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
              {Math.round(selectedPlan.totalUserCost).toLocaleString()} gp
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
              {selectedPlan.gpPerXp.toFixed(2)} gp/XP
            </div>
          </div>
        )}
      </div>

      {/* Filter Bar & Methods Comparison Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-[var(--surface)] p-1 rounded-xl border border-[var(--border)]">
            {(['All', 'Finished Potions', 'Cleaning Herbs'] as const).map((tab) => {
              const count =
                tab === 'All'
                  ? OSRS_HERBLORE_ALL_METHODS.length
                  : tab === 'Finished Potions'
                  ? OSRS_HERBLORE_POTIONS.length
                  : OSRS_HERBLORE_CLEANING.length;
              const active = categoryFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCategoryFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Filter potions or herbs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter potion, herb, or secondary..."
                className="field pl-8 pr-3 py-1.5 text-xs text-[var(--text)] w-full sm:w-64"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-soft)] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={unlockedOnly}
                onChange={(e) => setUnlockedOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-[var(--primary)] cursor-pointer"
              />
              <span>Unlocked only (Lv ≤ {selectedPlan.currentLevel})</span>
            </label>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)] sticky top-0 z-10">
              <tr>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Lvl
                </th>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans">
                  Method / Potion
                </th>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans hidden md:table-cell">
                  Herb (Unf Base)
                </th>
                <th className="text-left px-3 py-2 border-b border-[var(--border)] font-sans hidden md:table-cell">
                  Secondary / Action
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  XP
                </th>
                <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                  Needed
                </th>
                {validUserCost !== null && (
                  <th className="text-right px-3 py-2 border-b border-[var(--border)]">
                    User Total GP
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredRows.length > 0 ? (
                filteredRows.map((row) => {
                  const isSelected = row.method.id === selectedMethod.id;
                  return (
                    <tr
                      key={row.method.id}
                      onClick={() => setSelectedMethodId(row.method.id)}
                      className={`border-b border-[var(--border)]/60 last:border-b-0 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[rgba(139,92,246,0.16)] text-[var(--text)]'
                          : row.unlocked
                          ? 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
                          : 'text-[var(--muted)] hover:bg-[var(--surface)]'
                      }`}
                    >
                      <td className="px-3 py-2 text-right font-bold">
                        {row.method.requiredLevel}
                      </td>
                      <td className="px-3 py-2 font-sans font-semibold">
                        <span>{row.method.name}</span>
                        {!row.unlocked && (
                          <span className="ml-2 text-[10px] font-mono text-amber-400">
                            Locked
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 font-sans hidden md:table-cell">
                        {row.method.herbBase}
                      </td>
                      <td className="px-3 py-2 font-sans hidden md:table-cell">
                        {row.method.secondary}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--accent)]">
                        {row.method.xpPerAction}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-[var(--text)]">
                        {row.actionsNeededCeil.toLocaleString()}
                      </td>
                      {validUserCost !== null && (
                        <td className="px-3 py-2 text-right">
                          {row.totalUserCost !== null
                            ? Math.round(row.totalUserCost).toLocaleString()
                            : '—'}
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={validUserCost !== null ? 7 : 6}
                    className="px-4 py-8 text-center font-sans text-[var(--muted)]"
                  >
                    No Herblore methods match your current search or level filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mechanics & Exclusions Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Verified OSRS Herblore Rules:</strong>{' '}
          Making unfinished potions (clean herb + vial of water) grants{' '}
          <strong className="text-[var(--text-soft)]">0 XP</strong>; Herblore XP is awarded
          only when the secondary ingredient is added. Cleaning herbs uses exact fractional XP
          values (e.g., Guam 2.5, Marrentill 3.75, Harralander 6.25, Irit 8.75, Kwuarm 11.25,
          Snapdragon 11.8, Lantadyme 13.1, Dwarf weed 13.75). Stamina potions (Lv 77, 102 XP =
          4 × 25.5 per dose-step) and Sanfew serums (partial XP per secondary) are excluded from
          the single-action model, and no Grand Exchange prices are embedded.
        </p>
      </div>
    </div>
  );
}
