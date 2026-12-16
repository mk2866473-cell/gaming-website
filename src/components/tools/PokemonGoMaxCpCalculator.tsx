/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Crown,
  Heart,
  Info,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  TrendingUp,
} from 'lucide-react';

export type TargetCpLevel = 40 | 50 | 51;

export const CPM_BY_LEVEL: Record<TargetCpLevel, number> = {
  40: 0.7903,
  50: 0.8403,
  51: 0.8453,
};

export interface ExampleSpeciesPreset {
  id: string;
  name: string;
  baseAttack: number;
  baseDefense: number;
  baseStamina: number;
  note: string;
}

export const EXAMPLE_SPECIES_PRESETS: ExampleSpeciesPreset[] = [
  {
    id: 'mewtwo',
    name: 'Mewtwo',
    baseAttack: 300,
    baseDefense: 182,
    baseStamina: 214,
    note: 'Example: Psychic Legendary',
  },
  {
    id: 'dragonite',
    name: 'Dragonite',
    baseAttack: 263,
    baseDefense: 198,
    baseStamina: 209,
    note: 'Example: Dragon/Flying',
  },
  {
    id: 'tyranitar',
    name: 'Tyranitar',
    baseAttack: 251,
    baseDefense: 207,
    baseStamina: 225,
    note: 'Example: Rock/Dark',
  },
  {
    id: 'gengar',
    name: 'Gengar',
    baseAttack: 261,
    baseDefense: 149,
    baseStamina: 155,
    note: 'Example: Ghost/Poison',
  },
];

export interface MaxCpInput {
  baseAttack: number;
  baseDefense: number;
  baseStamina: number;
  atkIv: number;
  defIv: number;
  staIv: number;
  selectedLevel: TargetCpLevel;
}

export interface MaxCpResult {
  valid: boolean;
  error?: string;
  baseAttackUsed: number;
  baseDefenseUsed: number;
  baseStaminaUsed: number;
  atkIvUsed: number;
  defIvUsed: number;
  staIvUsed: number;
  selectedLevel: TargetCpLevel;
  cpmSelected: number;
  ivTotal: number;
  ivPercentage: number;
  cpAtSelectedLevel: number;
  cpAt40: number;
  cpAt50: number;
  cpAt51: number;
  cpGain40To50: number;
  cpGain50To51: number;
  hundoCpAtSelectedLevel: number;
  hundoCpAt40: number;
  hundoCpAt50: number;
  hundoCpAt51: number;
  cpDiffFromHundo: number;
  effectiveAttack: number;
  effectiveDefense: number;
  effectiveHp: number;
}

export function computeCp(
  baseAttack: number,
  baseDefense: number,
  baseStamina: number,
  atkIv: number,
  defIv: number,
  staIv: number,
  level: TargetCpLevel
): number {
  const cpm = CPM_BY_LEVEL[level];
  const raw =
    ((baseAttack + atkIv) *
      Math.sqrt(baseDefense + defIv) *
      Math.sqrt(baseStamina + staIv) *
      (cpm * cpm)) /
    10;
  return Math.max(10, Math.floor(raw));
}

export function calculateMaxCp(input: MaxCpInput): MaxCpResult {
  const {
    baseAttack,
    baseDefense,
    baseStamina,
    atkIv,
    defIv,
    staIv,
    selectedLevel,
  } = input;

  const invalid = (error: string): MaxCpResult => ({
    valid: false,
    error,
    baseAttackUsed: 300,
    baseDefenseUsed: 182,
    baseStaminaUsed: 214,
    atkIvUsed: 15,
    defIvUsed: 15,
    staIvUsed: 15,
    selectedLevel: 50,
    cpmSelected: CPM_BY_LEVEL[50],
    ivTotal: 45,
    ivPercentage: 100,
    cpAtSelectedLevel: 4724,
    cpAt40: 4178,
    cpAt50: 4724,
    cpAt51: 4780,
    cpGain40To50: 546,
    cpGain50To51: 56,
    hundoCpAtSelectedLevel: 4724,
    hundoCpAt40: 4178,
    hundoCpAt50: 4724,
    hundoCpAt51: 4780,
    cpDiffFromHundo: 0,
    effectiveAttack: 264.7,
    effectiveDefense: 165.5,
    effectiveHp: 192,
  });

  if (!Number.isFinite(baseAttack) || baseAttack < 1 || baseAttack > 600) {
    return invalid('Base Attack must be between 1 and 600.');
  }
  if (!Number.isFinite(baseDefense) || baseDefense < 1 || baseDefense > 600) {
    return invalid('Base Defense must be between 1 and 600.');
  }
  if (!Number.isFinite(baseStamina) || baseStamina < 1 || baseStamina > 600) {
    return invalid('Base Stamina must be between 1 and 600.');
  }
  if (!Number.isFinite(atkIv) || !Number.isInteger(atkIv) || atkIv < 0 || atkIv > 15) {
    return invalid('Attack IV must be a whole number from 0 to 15.');
  }
  if (!Number.isFinite(defIv) || !Number.isInteger(defIv) || defIv < 0 || defIv > 15) {
    return invalid('Defense IV must be a whole number from 0 to 15.');
  }
  if (!Number.isFinite(staIv) || !Number.isInteger(staIv) || staIv < 0 || staIv > 15) {
    return invalid('Stamina IV must be a whole number from 0 to 15.');
  }
  if (![40, 50, 51].includes(selectedLevel)) {
    return invalid('Level must be 40, 50, or 51 (Best Buddy).');
  }

  const cpAt40 = computeCp(baseAttack, baseDefense, baseStamina, atkIv, defIv, staIv, 40);
  const cpAt50 = computeCp(baseAttack, baseDefense, baseStamina, atkIv, defIv, staIv, 50);
  const cpAt51 = computeCp(baseAttack, baseDefense, baseStamina, atkIv, defIv, staIv, 51);
  const cpAtSelectedLevel =
    selectedLevel === 40 ? cpAt40 : selectedLevel === 50 ? cpAt50 : cpAt51;

  const hundoCpAt40 = computeCp(baseAttack, baseDefense, baseStamina, 15, 15, 15, 40);
  const hundoCpAt50 = computeCp(baseAttack, baseDefense, baseStamina, 15, 15, 15, 50);
  const hundoCpAt51 = computeCp(baseAttack, baseDefense, baseStamina, 15, 15, 15, 51);
  const hundoCpAtSelectedLevel =
    selectedLevel === 40 ? hundoCpAt40 : selectedLevel === 50 ? hundoCpAt50 : hundoCpAt51;

  const ivTotal = atkIv + defIv + staIv;
  const ivPercentage = Number(((ivTotal / 45) * 100).toFixed(1));
  const cpmSelected = CPM_BY_LEVEL[selectedLevel];

  const effectiveAttack = Number(((baseAttack + atkIv) * cpmSelected).toFixed(1));
  const effectiveDefense = Number(((baseDefense + defIv) * cpmSelected).toFixed(1));
  const effectiveHp = Math.max(10, Math.floor((baseStamina + staIv) * cpmSelected));

  return {
    valid: true,
    baseAttackUsed: baseAttack,
    baseDefenseUsed: baseDefense,
    baseStaminaUsed: baseStamina,
    atkIvUsed: atkIv,
    defIvUsed: defIv,
    staIvUsed: staIv,
    selectedLevel,
    cpmSelected,
    ivTotal,
    ivPercentage,
    cpAtSelectedLevel,
    cpAt40,
    cpAt50,
    cpAt51,
    cpGain40To50: cpAt50 - cpAt40,
    cpGain50To51: cpAt51 - cpAt50,
    hundoCpAtSelectedLevel,
    hundoCpAt40,
    hundoCpAt50,
    hundoCpAt51,
    cpDiffFromHundo: hundoCpAtSelectedLevel - cpAtSelectedLevel,
    effectiveAttack,
    effectiveDefense,
    effectiveHp,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function PokemonGoMaxCpCalculator() {
  const [baseAttackText, setBaseAttackText] = useState<string>('300');
  const [baseDefenseText, setBaseDefenseText] = useState<string>('182');
  const [baseStaminaText, setBaseStaminaText] = useState<string>('214');
  const [atkIvText, setAtkIvText] = useState<string>('15');
  const [defIvText, setDefIvText] = useState<string>('15');
  const [staIvText, setStaIvText] = useState<string>('15');
  const [selectedLevel, setSelectedLevel] = useState<TargetCpLevel>(50);

  const baseAttack = parseNumStrict(baseAttackText);
  const baseDefense = parseNumStrict(baseDefenseText);
  const baseStamina = parseNumStrict(baseStaminaText);
  const atkIv = parseNumStrict(atkIvText);
  const defIv = parseNumStrict(defIvText);
  const staIv = parseNumStrict(staIvText);

  const baseStatsError = useMemo(() => {
    const fields = [
      { label: 'Base Attack', raw: baseAttackText, val: baseAttack },
      { label: 'Base Defense', raw: baseDefenseText, val: baseDefense },
      { label: 'Base Stamina', raw: baseStaminaText, val: baseStamina },
    ];
    for (const f of fields) {
      if (f.raw.trim() === '') return `Enter ${f.label} (1–600).`;
      if (!Number.isFinite(f.val) || f.val < 1 || f.val > 600) {
        return `${f.label} must be between 1 and 600.`;
      }
    }
    return null;
  }, [baseAttackText, baseDefenseText, baseStaminaText, baseAttack, baseDefense, baseStamina]);

  const ivError = useMemo(() => {
    const fields = [
      { label: 'Attack IV', raw: atkIvText, val: atkIv },
      { label: 'Defense IV', raw: defIvText, val: defIv },
      { label: 'Stamina IV', raw: staIvText, val: staIv },
    ];
    for (const f of fields) {
      if (f.raw.trim() === '') return `Enter ${f.label} (0–15).`;
      if (!Number.isFinite(f.val) || !Number.isInteger(f.val) || f.val < 0 || f.val > 15) {
        return `${f.label} must be a whole number from 0 to 15.`;
      }
    }
    return null;
  }, [atkIvText, defIvText, staIvText, atkIv, defIv, staIv]);

  const isAtkIvValid = Number.isFinite(atkIv) && Number.isInteger(atkIv) && atkIv >= 0 && atkIv <= 15;
  const isDefIvValid = Number.isFinite(defIv) && Number.isInteger(defIv) && defIv >= 0 && defIv <= 15;
  const isStaIvValid = Number.isFinite(staIv) && Number.isInteger(staIv) && staIv >= 0 && staIv <= 15;

  const result = useMemo(
    () =>
      calculateMaxCp({
        baseAttack,
        baseDefense,
        baseStamina,
        atkIv,
        defIv,
        staIv,
        selectedLevel,
      }),
    [baseAttack, baseDefense, baseStamina, atkIv, defIv, staIv, selectedLevel]
  );

  const activePresetId = useMemo(() => {
    const match = EXAMPLE_SPECIES_PRESETS.find(
      (p) =>
        p.baseAttack === baseAttack &&
        p.baseDefense === baseDefense &&
        p.baseStamina === baseStamina
    );
    return match ? match.id : 'custom';
  }, [baseAttack, baseDefense, baseStamina]);

  const applyExamplePreset = (preset: ExampleSpeciesPreset) => {
    setBaseAttackText(String(preset.baseAttack));
    setBaseDefenseText(String(preset.baseDefense));
    setBaseStaminaText(String(preset.baseStamina));
  };

  const applyIvPreset = (atk: number, def: number, sta: number) => {
    setAtkIvText(String(atk));
    setDefIvText(String(def));
    setStaIvText(String(sta));
  };

  const handleReset = () => {
    setBaseAttackText('300');
    setBaseDefenseText('182');
    setBaseStaminaText('214');
    setAtkIvText('15');
    setDefIvText('15');
    setStaIvText('15');
    setSelectedLevel(50);
  };

  const totalAtkTerm = result.baseAttackUsed + result.atkIvUsed;
  const totalDefTerm = result.baseDefenseUsed + result.defIvUsed;
  const totalStaTerm = result.baseStaminaUsed + result.staIvUsed;
  const cpmSquared = result.cpmSelected * result.cpmSelected;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                Stats, IVs &amp; Level
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Enter any species&apos; base stats or pick an example preset below.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Example Species Presets (Labelled as Examples) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Example Species Presets
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                {activePresetId === 'custom' ? 'Custom Base Stats' : 'Example Selected'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Example species presets">
              {EXAMPLE_SPECIES_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyExamplePreset(preset)}
                    className={`rounded-xl border p-2.5 text-left transition-all min-h-[58px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--text)]">{preset.name}</div>
                    <div className="text-[11px] font-mono text-amber-300 mt-0.5 tabular-nums">
                      {preset.baseAttack} / {preset.baseDefense} / {preset.baseStamina}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">
                      {preset.note}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Presets are illustrative examples only — edit the Base Attack, Defense, and Stamina fields below for any Pokémon.
            </p>
          </div>

          {/* Base Stats Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <span className="block text-xs font-semibold text-[var(--text)]">
              Base Stats (Custom Entry)
            </span>
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              <div>
                <label
                  htmlFor="pogo-maxcp-base-atk"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Base Atk
                </label>
                <input
                  id="pogo-maxcp-base-atk"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={600}
                  step={1}
                  value={baseAttackText}
                  onChange={(e) => setBaseAttackText(e.target.value)}
                  aria-invalid={!Number.isFinite(baseAttack) || baseAttack < 1 || baseAttack > 600}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !Number.isFinite(baseAttack) || baseAttack < 1 || baseAttack > 600
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : ''
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="pogo-maxcp-base-def"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Base Def
                </label>
                <input
                  id="pogo-maxcp-base-def"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={600}
                  step={1}
                  value={baseDefenseText}
                  onChange={(e) => setBaseDefenseText(e.target.value)}
                  aria-invalid={!Number.isFinite(baseDefense) || baseDefense < 1 || baseDefense > 600}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !Number.isFinite(baseDefense) || baseDefense < 1 || baseDefense > 600
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : ''
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="pogo-maxcp-base-sta"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Base Sta
                </label>
                <input
                  id="pogo-maxcp-base-sta"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={600}
                  step={1}
                  value={baseStaminaText}
                  onChange={(e) => setBaseStaminaText(e.target.value)}
                  aria-invalid={!Number.isFinite(baseStamina) || baseStamina < 1 || baseStamina > 600}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !Number.isFinite(baseStamina) || baseStamina < 1 || baseStamina > 600
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : ''
                  }`}
                />
              </div>
            </div>
            {baseStatsError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{baseStatsError}</span>
              </p>
            )}
          </div>

          {/* IV Inputs (0-15) */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text)]">
                Individual Values (IVs 0–15)
              </span>
              <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                {result.valid ? `${result.ivPercentage}% (${result.ivTotal}/45)` : 'Invalid IV'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              <div>
                <label
                  htmlFor="pogo-maxcp-iv-atk"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Atk IV (0–15)
                </label>
                <input
                  id="pogo-maxcp-iv-atk"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={15}
                  step={1}
                  value={atkIvText}
                  onChange={(e) => setAtkIvText(e.target.value)}
                  aria-invalid={!isAtkIvValid}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !isAtkIvValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="pogo-maxcp-iv-def"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Def IV (0–15)
                </label>
                <input
                  id="pogo-maxcp-iv-def"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={15}
                  step={1}
                  value={defIvText}
                  onChange={(e) => setDefIvText(e.target.value)}
                  aria-invalid={!isDefIvValid}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !isDefIvValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="pogo-maxcp-iv-sta"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Sta IV (0–15)
                </label>
                <input
                  id="pogo-maxcp-iv-sta"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={15}
                  step={1}
                  value={staIvText}
                  onChange={(e) => setStaIvText(e.target.value)}
                  aria-invalid={!isStaIvValid}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !isStaIvValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
              </div>
            </div>
            {ivError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{ivError}</span>
              </p>
            )}

            {/* IV Quick Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {[
                { a: 15, d: 15, s: 15, label: '15/15/15 (100%)' },
                { a: 15, d: 15, s: 14, label: '15/15/14 (98%)' },
                { a: 14, d: 14, s: 14, label: '14/14/14 (93%)' },
                { a: 10, d: 10, s: 10, label: '10/10/10 (67%)' },
              ].map((ivp) => (
                <button
                  key={ivp.label}
                  type="button"
                  onClick={() => applyIvPreset(ivp.a, ivp.d, ivp.s)}
                  className={`rounded-lg border py-1.5 px-1.5 text-[11px] font-semibold tabular-nums transition-colors min-h-[38px] ${
                    atkIv === ivp.a && defIv === ivp.d && staIv === ivp.s
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)] hover:border-amber-400/40'
                  }`}
                >
                  {ivp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Level Selector (40 / 50 / 51) */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Target Power-Up Level
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Level selector 40 50 51">
              {([
                { lvl: 40 as TargetCpLevel, title: 'Level 40', sub: 'CPM 0.7903' },
                { lvl: 50 as TargetCpLevel, title: 'Level 50', sub: 'CPM 0.8403' },
                { lvl: 51 as TargetCpLevel, title: 'Level 51', sub: 'Best Buddy' },
              ]).map((item) => {
                const isSelected = selectedLevel === item.lvl;
                return (
                  <button
                    key={item.lvl}
                    type="button"
                    onClick={() => setSelectedLevel(item.lvl)}
                    className={`rounded-xl border p-2.5 text-center transition-all min-h-[58px] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100 ring-1 ring-amber-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.title}</div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5 font-mono">{item.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Results & 40 vs 50 Comparison */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Combat Power &amp; Level Comparison
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `Base ${result.baseAttackUsed}/${result.baseDefenseUsed}/${result.baseStaminaUsed} · IVs ${result.atkIvUsed}/${result.defIvUsed}/${result.staIvUsed} (${result.ivPercentage}%) · Level ${result.selectedLevel}`
                  : 'Fix the highlighted inputs to calculate Combat Power.'}
              </p>
            </div>
            {result.valid && (
              <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                Level {result.selectedLevel} {result.selectedLevel === 51 ? '(Best Buddy)' : ''}
              </span>
            )}
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* 3 Primary Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. CP at Chosen Level */}
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
                  <div className="text-xs text-amber-200 flex items-center justify-between">
                    <span>CP at Level {result.selectedLevel}</span>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="pogo-maxcp-chosen"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-100 tabular-nums"
                  >
                    {result.cpAtSelectedLevel.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-amber-300/80 mt-1 tabular-nums">
                    {result.cpDiffFromHundo === 0
                      ? '100% Hundo Ceiling'
                      : `-${result.cpDiffFromHundo} CP vs Hundo (${result.hundoCpAtSelectedLevel.toLocaleString()})`}
                  </div>
                </div>

                {/* 2. Level 40 vs Level 50 Gain */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Level 40 → Level 50</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="pogo-maxcp-40-vs-50"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
                  >
                    +{result.cpGain40To50}{' '}
                    <span className="text-base font-normal font-sans text-[var(--text-soft)]">CP</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.cpAt40.toLocaleString()} (Lv 40) → {result.cpAt50.toLocaleString()} (Lv 50)
                  </div>
                </div>

                {/* 3. IV Percentage */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>IV Appraisal</span>
                    <Award className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div
                    data-testid="pogo-maxcp-iv-pct"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.ivPercentage}%
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.ivTotal} / 45 total IV points
                  </div>
                </div>
              </div>

              {/* Effective Stats at Selected Level */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center gap-2.5">
                  <Swords className="w-4 h-4 text-rose-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-[var(--muted)]">Effective Atk</div>
                    <div className="text-sm font-bold font-mono text-[var(--text)] tabular-nums">
                      {result.effectiveAttack}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-[var(--muted)]">Effective Def</div>
                    <div className="text-sm font-bold font-mono text-[var(--text)] tabular-nums">
                      {result.effectiveDefense}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center gap-2.5">
                  <Heart className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-[var(--muted)]">In-Game HP</div>
                    <div className="text-sm font-bold font-mono text-[var(--text)] tabular-nums">
                      {result.effectiveHp}
                    </div>
                  </div>
                </div>
              </div>

              {/* Level 40 vs 50 vs 51 Comparison Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    Level 40 vs Level 50 vs Level 51 (Best Buddy) Comparison
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">
                    CPM Scaling Applied
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                  <table className="w-full min-w-[500px] text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                        <th className="py-2.5 px-3 font-semibold">Level Milestone</th>
                        <th className="py-2.5 px-3 font-semibold">CPM</th>
                        <th className="py-2.5 px-3 font-semibold">
                          Your IVs ({result.atkIvUsed}/{result.defIvUsed}/{result.staIvUsed})
                        </th>
                        <th className="py-2.5 px-3 font-semibold">100% Hundo (15/15/15)</th>
                        <th className="py-2.5 px-3 font-semibold">Boost vs Prev</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                      <tr
                        className={
                          result.selectedLevel === 40
                            ? 'bg-amber-500/15 font-semibold text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          Level 40 (Classic Max)
                          {result.selectedLevel === 40 && (
                            <span className="ml-1.5 text-[10px] text-amber-300 font-bold">(Selected)</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{CPM_BY_LEVEL[40]}</td>
                        <td className="py-2.5 px-3 text-[var(--text)] font-bold whitespace-nowrap">
                          {result.cpAt40.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{result.hundoCpAt40.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-[var(--muted)] whitespace-nowrap">Baseline</td>
                      </tr>

                      <tr
                        className={
                          result.selectedLevel === 50
                            ? 'bg-amber-500/15 font-semibold text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          Level 50 (XL Max)
                          {result.selectedLevel === 50 && (
                            <span className="ml-1.5 text-[10px] text-amber-300 font-bold">(Selected)</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{CPM_BY_LEVEL[50]}</td>
                        <td className="py-2.5 px-3 text-amber-300 font-bold whitespace-nowrap">
                          {result.cpAt50.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{result.hundoCpAt50.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-emerald-400 whitespace-nowrap">
                          +{result.cpGain40To50} CP
                        </td>
                      </tr>

                      <tr
                        className={
                          result.selectedLevel === 51
                            ? 'bg-amber-500/15 font-semibold text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          Level 51 (Best Buddy)
                          {result.selectedLevel === 51 && (
                            <span className="ml-1.5 text-[10px] text-amber-300 font-bold">(Selected)</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{CPM_BY_LEVEL[51]}</td>
                        <td className="py-2.5 px-3 text-sky-300 font-bold whitespace-nowrap">
                          {result.cpAt51.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{result.hundoCpAt51.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-emerald-400 whitespace-nowrap">
                          +{result.cpGain50To51} CP
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Formula & Live Calculation Step-by-Step */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                  <Info className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Pokémon GO Combat Power (CP) Formula</span>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px] sm:text-xs space-y-1.5 overflow-x-auto">
                  <div className="text-[var(--muted)]">
                    CP = max(10, floor( (BaseAtk + AtkIV) × √(BaseDef + DefIV) × √(BaseSta + StaIV) × CPM² ÷ 10 ))
                  </div>
                  <div className="text-[var(--text)] whitespace-nowrap">
                    Level {result.selectedLevel} = floor( ({totalAtkTerm} × √{totalDefTerm} × √{totalStaTerm} × {result.cpmSelected}²) ÷ 10 )
                  </div>
                  <div className="text-amber-300 font-semibold whitespace-nowrap">
                    = floor( ({totalAtkTerm} × {Math.sqrt(totalDefTerm).toFixed(3)} × {Math.sqrt(totalStaTerm).toFixed(3)} × {cpmSquared.toFixed(4)}) ÷ 10 ) = {result.cpAtSelectedLevel.toLocaleString()} CP
                  </div>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  Minimum CP is 10. Level 51 Best Buddy boost (CPM 0.8453) applies only while the Pokémon is actively assigned as your buddy.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
