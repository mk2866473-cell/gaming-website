/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Info,
  Layers,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  CHEMISTRY_SCALING_BY_LEVEL,
  EAFC_CHEMISTRY_STYLES,
  EAFC_POSITION_GROUPS,
  EafcPositionGroup,
  EafcStatCategory,
  findMatchingChemStyles,
  GOALKEEPER_CATEGORIES,
  OUTFIELD_CATEGORIES,
} from '../../data/eafcChemStylesData';

type OptionalChemistry = null | 0 | 1 | 2 | 3;

export default function EafcChemistryStylePicker() {
  const [positionGroup, setPositionGroup] = useState<EafcPositionGroup>('Striker');
  const [primaryCategory, setPrimaryCategory] = useState<EafcStatCategory>('PAC');
  const [secondaryCategory, setSecondaryCategory] = useState<EafcStatCategory | null>('SHO');
  const [chemistry, setChemistry] = useState<OptionalChemistry>(null);
  const [referenceFilter, setReferenceFilter] = useState<'All' | 'Outfield' | 'Goalkeeper'>('All');

  const isGoalkeeper = positionGroup === 'Goalkeeper';
  const activeCategoryPool: EafcStatCategory[] = isGoalkeeper
    ? GOALKEEPER_CATEGORIES
    : OUTFIELD_CATEGORIES;

  const activeGroupConfig = useMemo(
    () => EAFC_POSITION_GROUPS.find((g) => g.id === positionGroup) || EAFC_POSITION_GROUPS[0],
    [positionGroup]
  );

  const handleSelectPosition = (nextPos: EafcPositionGroup) => {
    const prevPoolIsGk = positionGroup === 'Goalkeeper';
    const nextPoolIsGk = nextPos === 'Goalkeeper';
    const nextConfig =
      EAFC_POSITION_GROUPS.find((g) => g.id === nextPos) || EAFC_POSITION_GROUPS[0];
    setPositionGroup(nextPos);
    if (prevPoolIsGk !== nextPoolIsGk) {
      setPrimaryCategory(nextConfig.defaultPrimary);
      setSecondaryCategory(nextConfig.defaultSecondary);
    }
  };

  const handleSelectPrimary = (cat: EafcStatCategory) => {
    setPrimaryCategory(cat);
    if (secondaryCategory === cat) {
      setSecondaryCategory(null);
    }
  };

  const handleSelectSecondary = (cat: EafcStatCategory | null) => {
    if (cat === primaryCategory) return;
    setSecondaryCategory(cat);
  };

  const selectedCategories = useMemo(() => {
    const list: EafcStatCategory[] = [primaryCategory];
    if (secondaryCategory && secondaryCategory !== primaryCategory) {
      list.push(secondaryCategory);
    }
    return list;
  }, [primaryCategory, secondaryCategory]);

  const matches = useMemo(
    () => findMatchingChemStyles(positionGroup, selectedCategories),
    [positionGroup, selectedCategories]
  );

  const scalingInfo = chemistry !== null ? CHEMISTRY_SCALING_BY_LEVEL[chemistry] : null;

  const referenceStyles = useMemo(() => {
    if (referenceFilter === 'All') return EAFC_CHEMISTRY_STYLES;
    return EAFC_CHEMISTRY_STYLES.filter((s) => s.pool === referenceFilter);
  }, [referenceFilter]);

  return (
    <div className="space-y-6">
      {/* Header & Position + Category Selector */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono font-bold text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>EA FC 27 — 24 Verified Styles (Unchanged from FC 26)</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Chemistry Style Picker &amp; Boost Scaling Guide
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
              Choose a position group and one or two target stat categories to list every matching
              chemistry style, ordered from most concentrated (2 categories) to spread (3 or 6
              categories).
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-center shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block">
              Matching Styles
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tabular-nums">
              {matches.length}
              <span className="text-sm text-[var(--muted)] font-semibold">
                {' '}
                / {isGoalkeeper ? 5 : 19}
              </span>
            </span>
          </div>
        </div>

        {/* Step 1: Position Group */}
        <div className="space-y-2.5 pt-3 border-t border-[var(--border)]">
          <label className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>1. Select Position Group</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {EAFC_POSITION_GROUPS.map((group) => {
              const active = positionGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => handleSelectPosition(group.id)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-violet-600/20 border-violet-500 text-violet-200 shadow-sm'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                  }`}
                >
                  {group.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: 1 or 2 Face-Stat Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                2A. Primary Stat Category
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                {isGoalkeeper ? 'Goalkeeper Pool' : 'Outfield Pool'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {activeCategoryPool.map((cat) => {
                const isSelected = primaryCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectPrimary(cat)}
                    className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                2B. Second Stat Category (Optional)
              </span>
              {secondaryCategory && (
                <button
                  type="button"
                  onClick={() => handleSelectSecondary(null)}
                  className="text-[11px] font-semibold text-[var(--muted)] hover:text-violet-300 cursor-pointer"
                >
                  Single Category Only
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleSelectSecondary(null)}
                className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  secondaryCategory === null
                    ? 'bg-violet-600/20 border-violet-500 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                None (1 Stat)
              </button>
              {activeCategoryPool.map((cat) => {
                const isSelected = secondaryCategory === cat;
                const isSameAsPrimary = primaryCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    disabled={isSameAsPrimary}
                    onClick={() => handleSelectSecondary(cat)}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                      isSameAsPrimary
                        ? 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] opacity-40 cursor-not-allowed'
                        : isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 cursor-pointer'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40 cursor-pointer'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Common Position Pair Shortcuts */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-[var(--muted)] font-semibold">
            Quick {positionGroup} Pairs:
          </span>
          {activeGroupConfig.quickPairs.map(([c1, c2]) => {
            const active =
              (primaryCategory === c1 && secondaryCategory === c2) ||
              (primaryCategory === c2 && secondaryCategory === c1);
            return (
              <button
                key={`${c1}-${c2}`}
                type="button"
                onClick={() => {
                  setPrimaryCategory(c1);
                  setSecondaryCategory(c2);
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                }`}
              >
                {c1} + {c2}
              </button>
            );
          })}
        </div>

        {/* Step 3: Optional Current Chemistry (0-3) */}
        <div className="pt-3 border-t border-[var(--border)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 block">
                3. Player&apos;s Current Chemistry (Optional · 0–3)
              </span>
              <p className="text-xs text-[var(--muted)]">
                Inspect how the 3/6/9 scaling model scales +9-class, +6-class, and +3-class
                attribute tiers at that chemistry.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {([null, 0, 1, 2, 3] as OptionalChemistry[]).map((lvl) => {
                const active = chemistry === lvl;
                return (
                  <button
                    key={lvl === null ? 'none' : lvl}
                    type="button"
                    onClick={() => setChemistry(lvl)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                    }`}
                  >
                    {lvl === null ? 'Skip' : `${lvl} Chem`}
                  </button>
                );
              })}
            </div>
          </div>

          {scalingInfo && (
            <div className="bg-[var(--surface)] border border-violet-500/30 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-violet-300 font-mono">
                  Boost Scaling at {scalingInfo.chemistry} Chemistry (3/6/9 Model)
                </span>
                <span className="text-[11px] text-[var(--muted)]">
                  Attributes always cap at 99
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text)]">{scalingInfo.summary}</p>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2.5 text-center">
                  <span className="text-[10px] text-[var(--muted)] uppercase block">
                    +9-Class Tier
                  </span>
                  <span className="text-base font-extrabold font-mono text-emerald-400 tabular-nums">
                    +{scalingInfo.plus9ClassGain}
                  </span>
                </div>
                <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2.5 text-center">
                  <span className="text-[10px] text-[var(--muted)] uppercase block">
                    +6-Class Tier
                  </span>
                  <span className="text-base font-extrabold font-mono text-violet-300 tabular-nums">
                    +{scalingInfo.plus6ClassGain}
                  </span>
                </div>
                <div className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2.5 text-center">
                  <span className="text-[10px] text-[var(--muted)] uppercase block">
                    +3-Class Tier
                  </span>
                  <span className="text-base font-extrabold font-mono text-[var(--text)] tabular-nums">
                    +{scalingInfo.plus3ClassGain}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Matching Styles Results */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h3 className="text-base font-bold text-[var(--text)]">
              Matching Chemistry Styles for {selectedCategories.join(' + ')}
            </h3>
          </div>
          <span className="text-xs text-[var(--muted)] font-mono">
            Ordered by fewest categories first
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {matches.map((item) => {
            const { style, extraCategories, isExactPairMatch, classificationLabel } = item;
            const isConcentrated = classificationLabel === 'concentrated';
            const isBasic = classificationLabel === 'basic';
            return (
              <div
                key={style.id}
                className={`rounded-xl border p-4 space-y-3 transition-colors ${
                  isExactPairMatch
                    ? 'bg-emerald-500/5 border-emerald-500/40'
                    : 'bg-[var(--surface)] border-[var(--border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-bold text-[var(--text)]">{style.name}</span>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md border ${
                          isConcentrated
                            ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                            : isBasic
                            ? 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                            : 'bg-violet-500/15 border-violet-500/35 text-violet-300'
                        }`}
                      >
                        {classificationLabel}
                      </span>
                      {isExactPairMatch && (
                        <span className="text-[10px] font-mono font-semibold text-emerald-400 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Exact 2-stat match
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                      {style.categories.length} boosted categories
                      {extraCategories.length > 0 && style.categories.length <= 3
                        ? ` · also adds ${extraCategories.join(', ')}`
                        : style.isDefaultBasic
                        ? ' · default starting style (all six categories)'
                        : ''}
                    </p>
                  </div>
                </div>

                {/* Full category list */}
                <div className="flex flex-wrap gap-1.5">
                  {style.categories.map((cat) => {
                    const isRequested = selectedCategories.includes(cat);
                    return (
                      <span
                        key={cat}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border ${
                          isRequested
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)]'
                        }`}
                      >
                        {cat}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explanatory Rules Card */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-400">
          <Info className="w-4 h-4" />
          <span>How Chemistry Styles Work in EA FC 27</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[var(--muted)] leading-relaxed">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1.5">
            <div className="font-bold text-[var(--text)]">
              Styles Redirect Chemistry — They Never Add Chemistry
            </div>
            <p>
              Applying a chemistry style does not increase a player&apos;s chemistry points (0–3).
              Instead, it redirects the attribute boost unlocked by your squad&apos;s chemistry. Every
              card starts on <strong className="text-[var(--text-soft)]">Basic</strong> (or{' '}
              <strong className="text-[var(--text-soft)]">GK Basic</strong>), and all boosted
              in-game attributes cap at <strong className="text-[var(--text-soft)]">99</strong>.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1.5">
            <div className="font-bold text-[var(--text)]">
              Concentrated (2-Category) vs. Spread (3-Category)
            </div>
            <p>
              <strong className="text-[var(--text-soft)]">Concentrated</strong> styles focus the
              total boost across 2 categories, whereas{' '}
              <strong className="text-[var(--text-soft)]">spread</strong> styles divide the boost
              across 3 categories, while{' '}
              <strong className="text-[var(--text-soft)]">basic</strong> gives default boosts across all 6. Under the 3/6/9 model, at
              chemistry 1/2/3 a +9-class attribute gains +3/+6/+9, a +6-class gains +2/+4/+6, and a
              +3-class gains +1/+2/+3 (0 at 0 chemistry).
            </p>
          </div>
        </div>
      </div>

      {/* Full Verified 24-Style Reference Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
              Complete Verified Chemistry Styles Reference (19 Outfield + 5 Goalkeeper)
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            {(['All', 'Outfield', 'Goalkeeper'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setReferenceFilter(tab)}
                className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  referenceFilter === tab
                    ? 'bg-violet-600/20 border-violet-500 text-violet-200'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                }`}
              >
                {tab === 'All' ? 'All 24' : tab === 'Outfield' ? 'Outfield (19)' : 'GK (5)'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase tracking-wider text-[11px]">
                <th className="py-2.5 pr-4 font-bold">Style</th>
                <th className="py-2.5 pr-4 font-bold">Pool</th>
                <th className="py-2.5 pr-4 font-bold">Focus</th>
                <th className="py-2.5 font-bold">Boosted Face-Stat Categories</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {referenceStyles.map((style) => {
                const label =
                  style.spreadType === 'concentrated'
                    ? 'concentrated (2)'
                    : style.spreadType === 'spread'
                    ? 'spread (3)'
                    : 'basic (all 6)';
                return (
                  <tr key={style.id} className="hover:bg-[var(--surface)]/40">
                    <td className="py-2.5 pr-4 font-bold text-[var(--text)] whitespace-nowrap">
                      {style.name}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--text-soft)] whitespace-nowrap">
                      {style.pool}
                    </td>
                    <td className="py-2.5 pr-4 font-mono whitespace-nowrap">
                      <span
                        className={
                          style.spreadType === 'concentrated'
                            ? 'text-emerald-400 font-semibold'
                            : style.spreadType === 'basic'
                            ? 'text-[var(--text-soft)]'
                            : 'text-violet-300'
                        }
                      >
                        {label}
                      </span>
                    </td>
                    <td className="py-2.5 font-mono text-[var(--text-soft)]">
                      {style.categories.join(' · ')}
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
