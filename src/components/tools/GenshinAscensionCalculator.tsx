/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Coins,
  Gem,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export type AscensionPhase = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface AscensionPhaseCost {
  phase: 1 | 2 | 3 | 4 | 5 | 6;
  levelRangeLabel: string;
  mora: number;
  expRequired: number;
  levelingMora: number;
  slivers: number;
  fragments: number;
  chunks: number;
  gemstones: number;
  common: number;
  uncommon: number;
  rare: number;
  localSpecialty: number;
  bossMaterials: number;
}

export interface ElementGemOption {
  id: string;
  element: string;
  gemFamily: string;
}

export interface GenshinAscensionResult {
  currentPhaseUsed: AscensionPhase;
  targetPhaseUsed: AscensionPhase;
  phasesIncluded: AscensionPhaseCost[];
  phasesCount: number;
  totalMora: number;
  gems: {
    slivers: number;
    fragments: number;
    chunks: number;
    gemstones: number;
    sliverEquivalent: number;
  };
  enemyMaterials: {
    common: number;
    uncommon: number;
    rare: number;
  };
  localSpecialty: number;
  bossMaterials: number;
  totalExp: number;
  includesPhase0Leveling: boolean;
  approxHerosWit: number;
  approxLevelingMora: number;
}

export const PHASE_0_LEVELING = {
  levelRangeLabel: '1 → 20',
  expRequired: 120175,
  levelingMora: 24035,
};

export const TOTAL_EXP_1_TO_90 = 8362650;
export const TOTAL_HEROS_WIT_1_TO_90 = 419;
export const APPROX_LEVELING_MORA_1_TO_90 = 1672530;

export const PHASE_LEVEL_RANGES: Record<AscensionPhase, string> = {
  0: 'Lv. 1–20',
  1: 'Lv. 20–40',
  2: 'Lv. 40–50',
  3: 'Lv. 50–60',
  4: 'Lv. 60–70',
  5: 'Lv. 70–80',
  6: 'Lv. 80–90',
};

export const PHASE_LABELS: Record<AscensionPhase, string> = {
  0: 'Phase 0 (Lv. 1–20)',
  1: 'Phase 1 (Lv. 20–40)',
  2: 'Phase 2 (Lv. 40–50)',
  3: 'Phase 3 (Lv. 50–60)',
  4: 'Phase 4 (Lv. 60–70)',
  5: 'Phase 5 (Lv. 70–80)',
  6: 'Phase 6 (Lv. 80–90)',
};

export const ASCENSION_PHASE_COSTS: AscensionPhaseCost[] = [
  {
    phase: 1,
    levelRangeLabel: '20 → 40',
    mora: 20000,
    expRequired: 578325,
    levelingMora: 115665,
    slivers: 1,
    fragments: 0,
    chunks: 0,
    gemstones: 0,
    common: 3,
    uncommon: 0,
    rare: 0,
    localSpecialty: 3,
    bossMaterials: 0,
  },
  {
    phase: 2,
    levelRangeLabel: '40 → 50',
    mora: 40000,
    expRequired: 579100,
    levelingMora: 115820,
    slivers: 0,
    fragments: 3,
    chunks: 0,
    gemstones: 0,
    common: 15,
    uncommon: 0,
    rare: 0,
    localSpecialty: 10,
    bossMaterials: 2,
  },
  {
    phase: 3,
    levelRangeLabel: '50 → 60',
    mora: 60000,
    expRequired: 854125,
    levelingMora: 170825,
    slivers: 0,
    fragments: 6,
    chunks: 0,
    gemstones: 0,
    common: 0,
    uncommon: 12,
    rare: 0,
    localSpecialty: 20,
    bossMaterials: 4,
  },
  {
    phase: 4,
    levelRangeLabel: '60 → 70',
    mora: 80000,
    expRequired: 1195925,
    levelingMora: 239185,
    slivers: 0,
    fragments: 0,
    chunks: 3,
    gemstones: 0,
    common: 0,
    uncommon: 18,
    rare: 0,
    localSpecialty: 30,
    bossMaterials: 8,
  },
  {
    phase: 5,
    levelRangeLabel: '70 → 80',
    mora: 100000,
    expRequired: 1611875,
    levelingMora: 322375,
    slivers: 0,
    fragments: 0,
    chunks: 6,
    gemstones: 0,
    common: 0,
    uncommon: 0,
    rare: 12,
    localSpecialty: 45,
    bossMaterials: 12,
  },
  {
    phase: 6,
    levelRangeLabel: '80 → 90',
    mora: 120000,
    expRequired: 3423125,
    levelingMora: 684625,
    slivers: 0,
    fragments: 0,
    chunks: 0,
    gemstones: 6,
    common: 0,
    uncommon: 0,
    rare: 24,
    localSpecialty: 60,
    bossMaterials: 20,
  },
];

export const ELEMENT_GEM_OPTIONS: ElementGemOption[] = [
  { id: 'pyro', element: 'Pyro', gemFamily: 'Agnidus Agate' },
  { id: 'hydro', element: 'Hydro', gemFamily: 'Varunada Lazurite' },
  { id: 'electro', element: 'Electro', gemFamily: 'Vajrada Amethyst' },
  { id: 'cryo', element: 'Cryo', gemFamily: 'Shivada Jade' },
  { id: 'anemo', element: 'Anemo', gemFamily: 'Vayuda Turquoise' },
  { id: 'geo', element: 'Geo', gemFamily: 'Prithiva Topaz' },
  { id: 'dendro', element: 'Dendro', gemFamily: 'Nagadus Emerald' },
];

function clampPhase(value: number): AscensionPhase {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value);
  if (rounded <= 0) return 0;
  if (rounded >= 6) return 6;
  return rounded as AscensionPhase;
}

export function calculateGenshinAscension(
  currentPhase: number,
  targetPhase: number
): GenshinAscensionResult {
  const currentPhaseUsed = clampPhase(currentPhase);
  const targetPhaseUsed = clampPhase(targetPhase);

  const phasesIncluded =
    targetPhaseUsed > currentPhaseUsed
      ? ASCENSION_PHASE_COSTS.filter(
          (row) => row.phase > currentPhaseUsed && row.phase <= targetPhaseUsed
        )
      : [];

  let totalMora = 0;
  let slivers = 0;
  let fragments = 0;
  let chunks = 0;
  let gemstones = 0;
  let common = 0;
  let uncommon = 0;
  let rare = 0;
  let localSpecialty = 0;
  let bossMaterials = 0;
  let totalExp = 0;
  let exactLevelingMora = 0;

  const includesPhase0Leveling = currentPhaseUsed === 0 && targetPhaseUsed > 0;
  if (includesPhase0Leveling) {
    totalExp += PHASE_0_LEVELING.expRequired;
    exactLevelingMora += PHASE_0_LEVELING.levelingMora;
  }

  for (const row of phasesIncluded) {
    totalMora += row.mora;
    slivers += row.slivers;
    fragments += row.fragments;
    chunks += row.chunks;
    gemstones += row.gemstones;
    common += row.common;
    uncommon += row.uncommon;
    rare += row.rare;
    localSpecialty += row.localSpecialty;
    bossMaterials += row.bossMaterials;
    totalExp += row.expRequired;
    exactLevelingMora += row.levelingMora;
  }

  const phasesCount = phasesIncluded.length;
  const sliverEquivalent = slivers + fragments * 3 + chunks * 9 + gemstones * 27;
  const approxHerosWit = Math.ceil(totalExp / 20000);
  const approxLevelingMora = exactLevelingMora;

  return {
    currentPhaseUsed,
    targetPhaseUsed,
    phasesIncluded,
    phasesCount,
    totalMora,
    gems: {
      slivers,
      fragments,
      chunks,
      gemstones,
      sliverEquivalent,
    },
    enemyMaterials: {
      common,
      uncommon,
      rare,
    },
    localSpecialty,
    bossMaterials,
    totalExp,
    includesPhase0Leveling,
    approxHerosWit,
    approxLevelingMora,
  };
}

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export default function GenshinAscensionCalculator() {
  const [currentPhase, setCurrentPhase] = useState<AscensionPhase>(0);
  const [targetPhase, setTargetPhase] = useState<AscensionPhase>(6);
  const [selectedElementId, setSelectedElementId] = useState<string>('pyro');

  const selectedElement =
    ELEMENT_GEM_OPTIONS.find((item) => item.id === selectedElementId) ?? ELEMENT_GEM_OPTIONS[0];

  const result = useMemo(
    () => calculateGenshinAscension(currentPhase, targetPhase),
    [currentPhase, targetPhase]
  );

  const handleSelectCurrentPhase = (phase: AscensionPhase) => {
    setCurrentPhase(phase);
  };

  const handleSelectTargetPhase = (phase: AscensionPhase) => {
    setTargetPhase(phase);
  };

  const handleReset = () => {
    setCurrentPhase(0);
    setTargetPhase(6);
    setSelectedElementId('pyro');
  };

  const isRangeValid = targetPhase > currentPhase;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Phase Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--primary-light)]" />
                Ascension Phase Range
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Same material costs for 4★ and 5★ characters (only gem element differs).
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset (0 → 6)
            </button>
          </div>

          {/* Current Phase */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Current Ascension Phase (0–6)
              </span>
              <span className="text-xs text-[var(--primary-light)] font-medium">
                {PHASE_LABELS[currentPhase]}
              </span>
            </div>
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              role="group"
              aria-label="Current ascension phase"
            >
              {([0, 1, 2, 3, 4, 5, 6] as AscensionPhase[]).map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => handleSelectCurrentPhase(phase)}
                  aria-pressed={currentPhase === phase}
                  className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                    currentPhase === phase
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div className="text-xs font-semibold">Phase {phase}</div>
                  <div className="text-[11px] text-[var(--muted)] tabular-nums">
                    {PHASE_LEVEL_RANGES[phase]}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Target Phase */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Target Ascension Phase (must be &gt; Current)
              </span>
              <span className="text-xs text-[var(--accent)] font-medium">
                {PHASE_LABELS[targetPhase]}
              </span>
            </div>
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              role="group"
              aria-label="Target ascension phase"
            >
              {([0, 1, 2, 3, 4, 5, 6] as AscensionPhase[]).map((phase) => {
                const isActive = targetPhase === phase;
                const isNotHigher = phase <= currentPhase;
                return (
                  <button
                    key={phase}
                    type="button"
                    onClick={() => handleSelectTargetPhase(phase)}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                      isActive && isNotHigher
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)]'
                          : isNotHigher
                            ? 'border-[var(--border)] bg-[var(--bg)]/50 text-[var(--muted)] hover:border-amber-500/40'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="text-xs font-semibold">Phase {phase}</div>
                    <div className="text-[11px] text-[var(--muted)] tabular-nums">
                      {PHASE_LEVEL_RANGES[phase]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {!isRangeValid && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  {currentPhase === 6
                    ? 'Current phase is already max Phase 6 (Lv. 80–90) — 0 remaining ascensions.'
                    : `Target phase (${targetPhase}) must be greater than Current phase (${currentPhase}) to calculate remaining materials.`}
                </span>
              </div>
              {currentPhase < 6 && (
                <button
                  type="button"
                  onClick={() => setTargetPhase(Math.min(6, currentPhase + 1) as AscensionPhase)}
                  className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30 transition-colors"
                >
                  Set Target to Phase {Math.min(6, currentPhase + 1)} (
                  {PHASE_LEVEL_RANGES[Math.min(6, currentPhase + 1) as AscensionPhase]})
                </button>
              )}
            </div>
          )}

          {/* Quick Milestone Presets */}
          <div>
            <span className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Quick Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '0 → 4 (Lv. 70)', from: 0 as AscensionPhase, to: 4 as AscensionPhase },
                { label: '0 → 5 (Lv. 80)', from: 0 as AscensionPhase, to: 5 as AscensionPhase },
                { label: '0 → 6 (Lv. 90)', from: 0 as AscensionPhase, to: 6 as AscensionPhase },
                { label: '4 → 6 (70 → 90)', from: 4 as AscensionPhase, to: 6 as AscensionPhase },
                { label: '5 → 6 (80 → 90)', from: 5 as AscensionPhase, to: 6 as AscensionPhase },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setCurrentPhase(preset.from);
                    setTargetPhase(preset.to);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    currentPhase === preset.from && targetPhase === preset.to
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary-light)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Element Gem Family Selector (Informational) */}
          <div>
            <label
              htmlFor="genshin-element-select"
              className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
            >
              Character Element (Gem Type Label)
            </label>
            <select
              id="genshin-element-select"
              value={selectedElementId}
              onChange={(e) => setSelectedElementId(e.target.value)}
              className="field w-full"
            >
              {ELEMENT_GEM_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.element} — {opt.gemFamily}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Quantities are identical across all elements and 4★/5★ rarities.
            </p>
          </div>
        </section>

        {/* Right: Materials Summary */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--accent)]" />
                Materials Needed (Phase {currentPhase} → Phase {targetPhase})
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.phasesCount} ascension phase{result.phasesCount === 1 ? '' : 's'} remaining ·{' '}
                {selectedElement.gemFamily}
              </p>
            </div>
          </div>

          {/* Primary Top Cards: Mora, Local Specialty, Boss Materials */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                Ascension Mora
              </div>
              <div className="mt-1.5 text-2xl font-bold text-[var(--text)] tabular-nums">
                {formatNumber(result.totalMora)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Ascension fees only
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="text-xs text-[var(--muted)]">Local Specialty</div>
              <div className="mt-1.5 text-2xl font-bold text-[var(--text)] tabular-nums">
                {formatNumber(result.localSpecialty)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Regional harvest items
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="text-xs text-[var(--muted)]">Boss Materials</div>
              <div className="mt-1.5 text-2xl font-bold text-[var(--text)] tabular-nums">
                {formatNumber(result.bossMaterials)}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                World boss drops
              </div>
            </div>
          </div>

          {/* Gem Pieces by Tier */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                <Gem className="w-4 h-4 text-[var(--primary-light)]" />
                {selectedElement.gemFamily} Gems by Tier
              </h3>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                Craft value: {formatNumber(result.gems.sliverEquivalent)} Sliver equivalents
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Gem Sliver (2★)', count: result.gems.slivers },
                { label: 'Gem Fragment (3★)', count: result.gems.fragments },
                { label: 'Gem Chunk (4★)', count: result.gems.chunks },
                { label: 'Gemstone (5★)', count: result.gems.gemstones },
              ].map((tier) => (
                <div
                  key={tier.label}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <div className="text-[11px] text-[var(--muted)]">{tier.label}</div>
                  <div className="text-xl font-bold text-[var(--text)] mt-1 tabular-nums">
                    {formatNumber(tier.count)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enemy Materials by Tier */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Common / Uncommon / Rare Enemy Materials
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Common (1★)', count: result.enemyMaterials.common },
                { label: 'Uncommon (2★)', count: result.enemyMaterials.uncommon },
                { label: 'Rare (3★)', count: result.enemyMaterials.rare },
              ].map((mat) => (
                <div
                  key={mat.label}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <div className="text-[11px] text-[var(--muted)]">{mat.label}</div>
                  <div className="text-xl font-bold text-[var(--text)] mt-1 tabular-nums">
                    {formatNumber(mat.count)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Character EXP Books (Per-Phase Exact Table) */}
          <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/5 p-4 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[var(--primary-light)]" />
                Character EXP &amp; Hero&apos;s Wit (Per-Phase Table)
              </h3>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]">
                Exact per-phase EXP curve
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <div className="text-2xl font-bold text-[var(--primary-light)] tabular-nums">
                {formatNumber(result.approxHerosWit)} Hero&apos;s Wit
              </div>
              <div className="text-xs text-[var(--text-soft)] tabular-nums">
                {formatNumber(result.totalExp)} EXP · Leveling Mora: {formatNumber(result.approxLevelingMora)}
              </div>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Summed from Genshin&apos;s exact per-phase level EXP table (1 Hero&apos;s Wit = 20,000 EXP; 1 Mora per 5 EXP
              {result.includesPhase0Leveling
                ? `, including Lv. 1→20 pre-ascension ${formatNumber(PHASE_0_LEVELING.expRequired)} EXP`
                : ''}
              ). Combined Ascension + Leveling Mora: {formatNumber(result.totalMora + result.approxLevelingMora)}.
            </p>
          </div>
        </section>
      </div>

      {/* Phase-by-Phase Reference Breakdown */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--text)]">
              Ascension Phase Cost Breakdown (Phases 1–6)
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Phases marked <strong className="text-emerald-300">Included</strong> count toward your Phase {currentPhase} → Phase {targetPhase} total.
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--text-soft)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md">
            {result.phasesCount} of 6 phases included
          </span>
        </div>

        {/* Mobile Card Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:hidden">
          {ASCENSION_PHASE_COSTS.map((row) => {
            const included =
              row.phase > result.currentPhaseUsed && row.phase <= result.targetPhaseUsed;
            const statusLabel = included
              ? 'Included'
              : row.phase <= result.currentPhaseUsed
                ? 'Already done'
                : 'Above target';
            const gemText =
              row.slivers > 0
                ? `${row.slivers} Sliver`
                : row.fragments > 0
                  ? `${row.fragments} Fragment`
                  : row.chunks > 0
                    ? `${row.chunks} Chunk`
                    : `${row.gemstones} Gemstone`;
            const enemyText =
              row.common > 0
                ? `${row.common} Common`
                : row.uncommon > 0
                  ? `${row.uncommon} Uncommon`
                  : `${row.rare} Rare`;

            return (
              <div
                key={row.phase}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  included
                    ? 'border-[var(--primary)]/50 bg-[var(--primary)]/10'
                    : 'border-[var(--border)] bg-[var(--bg)] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[var(--text)]">
                      Phase {row.phase}
                    </span>
                    <span className="text-xs text-[var(--muted)] ml-1.5 tabular-nums">
                      ({row.levelRangeLabel})
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold border ${
                      included
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                    }`}
                  >
                    {included && <CheckCircle2 className="w-3 h-3" />}
                    {statusLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <div className="text-[var(--muted)]">
                    Asc. Mora:{' '}
                    <span className="text-[var(--text)] font-medium tabular-nums">
                      {formatNumber(row.mora)}
                    </span>
                  </div>
                  <div className="text-[var(--muted)]">
                    EXP / Wit:{' '}
                    <span className="text-[var(--text)] font-medium tabular-nums">
                      {Math.ceil(row.expRequired / 20000)} ({formatNumber(row.levelingMora)} Mora)
                    </span>
                  </div>
                  <div className="text-[var(--muted)]">
                    Gem: <span className="text-[var(--text)] font-medium">{gemText}</span>
                  </div>
                  <div className="text-[var(--muted)]">
                    Enemy: <span className="text-[var(--text)] font-medium">{enemyText}</span>
                  </div>
                  <div className="text-[var(--muted)] col-span-2">
                    Local:{' '}
                    <span className="text-[var(--text)] font-medium tabular-nums">
                      {row.localSpecialty}
                    </span>{' '}
                    · Boss:{' '}
                    <span className="text-[var(--text)] font-medium tabular-nums">
                      {row.bossMaterials}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 pr-3 font-medium">Phase</th>
                <th className="py-2 pr-3 font-medium">Level Range</th>
                <th className="py-2 pr-3 font-medium">Asc. Mora</th>
                <th className="py-2 pr-3 font-medium">EXP (Hero&apos;s Wit / Mora)</th>
                <th className="py-2 pr-3 font-medium">Gems</th>
                <th className="py-2 pr-3 font-medium">Enemy Drops</th>
                <th className="py-2 pr-3 font-medium">Local</th>
                <th className="py-2 font-medium">Boss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {ASCENSION_PHASE_COSTS.map((row) => {
                const included =
                  row.phase > result.currentPhaseUsed && row.phase <= result.targetPhaseUsed;
                const statusLabel = included
                  ? 'Included'
                  : row.phase <= result.currentPhaseUsed
                    ? 'Done'
                    : 'Skipped';
                const gemText =
                  row.slivers > 0
                    ? `${row.slivers} Sliver`
                    : row.fragments > 0
                      ? `${row.fragments} Fragment`
                      : row.chunks > 0
                        ? `${row.chunks} Chunk`
                        : `${row.gemstones} Gemstone`;
                const enemyText =
                  row.common > 0
                    ? `${row.common} Common`
                    : row.uncommon > 0
                      ? `${row.uncommon} Uncommon`
                      : `${row.rare} Rare`;

                return (
                  <tr
                    key={row.phase}
                    className={
                      included
                        ? 'bg-[var(--primary)]/10 text-[var(--text)] font-medium'
                        : 'text-[var(--muted)]'
                    }
                  >
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold border ${
                          included
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                        }`}
                      >
                        {included && <CheckCircle2 className="w-3 h-3" />}
                        {statusLabel}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">Phase {row.phase}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {row.levelRangeLabel}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {formatNumber(row.mora)}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {Math.ceil(row.expRequired / 20000)} Wit ({formatNumber(row.levelingMora)})
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{gemText}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">{enemyText}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {row.localSpecialty}
                    </td>
                    <td className="py-2.5 whitespace-nowrap tabular-nums">{row.bossMaterials}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
