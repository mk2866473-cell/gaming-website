/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw, Shield, Sparkles, Heart } from 'lucide-react';

export const POINT_BUY_COSTS: Readonly<Record<number, number>> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9
};

export const POINT_BUY_BUDGET = 27;
export const MAX_CHARACTER_LEVEL = 12;

export const ABILITY_KEYS = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'] as const;
export type AbilityKey = (typeof ABILITY_KEYS)[number];

export const ABILITY_NAMES: Readonly<Record<AbilityKey, string>> = {
  STR: 'Strength',
  DEX: 'Dexterity',
  CON: 'Constitution',
  INT: 'Intelligence',
  WIS: 'Wisdom',
  CHA: 'Charisma'
};

export type Bg3ClassId =
  | 'Barbarian'
  | 'Fighter'
  | 'Paladin'
  | 'Ranger'
  | 'Bard'
  | 'Cleric'
  | 'Druid'
  | 'Monk'
  | 'Rogue'
  | 'Warlock'
  | 'Sorcerer'
  | 'Wizard';

export interface Bg3ClassInfo {
  id: Bg3ClassId;
  hitDie: 'd12' | 'd10' | 'd8' | 'd6';
  startHp: number;
  gainHp: number;
}

export const BG3_CLASSES: readonly Bg3ClassInfo[] = [
  { id: 'Barbarian', hitDie: 'd12', startHp: 12, gainHp: 7 },
  { id: 'Fighter', hitDie: 'd10', startHp: 10, gainHp: 6 },
  { id: 'Paladin', hitDie: 'd10', startHp: 10, gainHp: 6 },
  { id: 'Ranger', hitDie: 'd10', startHp: 10, gainHp: 6 },
  { id: 'Bard', hitDie: 'd8', startHp: 8, gainHp: 5 },
  { id: 'Cleric', hitDie: 'd8', startHp: 8, gainHp: 5 },
  { id: 'Druid', hitDie: 'd8', startHp: 8, gainHp: 5 },
  { id: 'Monk', hitDie: 'd8', startHp: 8, gainHp: 5 },
  { id: 'Rogue', hitDie: 'd8', startHp: 8, gainHp: 5 },
  { id: 'Warlock', hitDie: 'd8', startHp: 8, gainHp: 5 },
  { id: 'Sorcerer', hitDie: 'd6', startHp: 6, gainHp: 4 },
  { id: 'Wizard', hitDie: 'd6', startHp: 6, gainHp: 4 }
];

export const BG3_CLASS_MAP: Readonly<Record<Bg3ClassId, Bg3ClassInfo>> = BG3_CLASSES.reduce(
  (acc, cls) => {
    acc[cls.id] = cls;
    return acc;
  },
  {} as Record<Bg3ClassId, Bg3ClassInfo>
);

export type CastingClassOptionId =
  | 'Wizard'
  | 'Sorcerer'
  | 'Warlock'
  | 'Bard'
  | 'Cleric'
  | 'Druid'
  | 'Paladin'
  | 'Ranger'
  | 'Fighter (Eldritch Knight)'
  | 'Rogue (Arcane Trickster)';

export interface CastingClassOption {
  id: CastingClassOptionId;
  baseClass: Bg3ClassId;
  ability: 'INT' | 'WIS' | 'CHA';
}

export const CASTING_CLASS_OPTIONS: readonly CastingClassOption[] = [
  { id: 'Wizard', baseClass: 'Wizard', ability: 'INT' },
  { id: 'Sorcerer', baseClass: 'Sorcerer', ability: 'CHA' },
  { id: 'Warlock', baseClass: 'Warlock', ability: 'CHA' },
  { id: 'Bard', baseClass: 'Bard', ability: 'CHA' },
  { id: 'Cleric', baseClass: 'Cleric', ability: 'WIS' },
  { id: 'Druid', baseClass: 'Druid', ability: 'WIS' },
  { id: 'Paladin', baseClass: 'Paladin', ability: 'CHA' },
  { id: 'Ranger', baseClass: 'Ranger', ability: 'WIS' },
  { id: 'Fighter (Eldritch Knight)', baseClass: 'Fighter', ability: 'INT' },
  { id: 'Rogue (Arcane Trickster)', baseClass: 'Rogue', ability: 'INT' }
];

export function getAbilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatSignedModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function getProficiencyBonus(totalLevel: number): number {
  if (totalLevel <= 0) return 0;
  if (totalLevel <= 4) return 2;
  if (totalLevel <= 8) return 3;
  return 4;
}

export type BaseAbilities = Record<AbilityKey, number>;
export type ClassLevels = Partial<Record<Bg3ClassId, number>>;

export interface Bg3BuildInput {
  baseAbilities: BaseAbilities;
  plusTwoAbility: AbilityKey;
  plusOneAbility: AbilityKey;
  classLevels: ClassLevels;
  startingClass: Bg3ClassId;
  castingClass?: CastingClassOptionId | null;
}

export interface Bg3AbilitySummary {
  key: AbilityKey;
  base: number;
  bonus: number;
  finalScore: number;
  modifier: number;
  pointCost: number;
}

export interface Bg3ClassHpBreakdown {
  classId: Bg3ClassId;
  hitDie: 'd12' | 'd10' | 'd8' | 'd6';
  levels: number;
  isStarting: boolean;
  hpContributed: number;
}

export interface Bg3BuildResult {
  abilities: Record<AbilityKey, Bg3AbilitySummary>;
  pointsSpent: number;
  pointsRemaining: number;
  isPointBuyValid: boolean;
  totalLevel: number;
  effectiveStartingClass: Bg3ClassId | null;
  conModifier: number;
  totalHp: number;
  classBreakdown: Bg3ClassHpBreakdown[];
  proficiencyBonus: number;
  availableCastingClasses: CastingClassOption[];
  activeCastingClass: CastingClassOption | null;
  castingModifier: number | null;
  spellSaveDc: number | null;
  spellAttackBonus: number | null;
}

export function calculateBg3Build(input: Bg3BuildInput): Bg3BuildResult {
  // Ensure +2 and +1 never land on the same ability
  const plusTwoAbility = input.plusTwoAbility;
  const plusOneAbility: AbilityKey =
    input.plusOneAbility === plusTwoAbility
      ? ABILITY_KEYS.find((k) => k !== plusTwoAbility) ?? 'DEX'
      : input.plusOneAbility;

  let pointsSpent = 0;
  const abilities = {} as Record<AbilityKey, Bg3AbilitySummary>;

  for (const key of ABILITY_KEYS) {
    const raw = Number.isFinite(input.baseAbilities[key]) ? input.baseAbilities[key] : 8;
    const base = Math.max(8, Math.min(15, Math.round(raw)));
    const pointCost = POINT_BUY_COSTS[base] ?? 0;
    pointsSpent += pointCost;

    const bonus = (key === plusTwoAbility ? 2 : 0) + (key === plusOneAbility ? 1 : 0);
    const finalScore = base + bonus;
    const modifier = getAbilityModifier(finalScore);

    abilities[key] = {
      key,
      base,
      bonus,
      finalScore,
      modifier,
      pointCost
    };
  }

  const pointsRemaining = POINT_BUY_BUDGET - pointsSpent;
  const isPointBuyValid = pointsSpent <= POINT_BUY_BUDGET;

  const activeEntries: Array<{ classId: Bg3ClassId; levels: number }> = [];
  let totalLevel = 0;

  for (const cls of BG3_CLASSES) {
    const rawLvl = input.classLevels[cls.id] ?? 0;
    const levels = Math.max(0, Math.min(MAX_CHARACTER_LEVEL, Math.round(Number.isFinite(rawLvl) ? rawLvl : 0)));
    if (levels > 0) {
      activeEntries.push({ classId: cls.id, levels });
      totalLevel += levels;
    }
  }

  const effectiveStartingClass: Bg3ClassId | null =
    activeEntries.find((e) => e.classId === input.startingClass)?.classId ??
    activeEntries[0]?.classId ??
    null;

  const conModifier = abilities.CON.modifier;
  let totalHp = 0;
  const classBreakdown: Bg3ClassHpBreakdown[] = [];

  for (const entry of activeEntries) {
    const info = BG3_CLASS_MAP[entry.classId];
    const isStarting = entry.classId === effectiveStartingClass;
    const hpContributed = isStarting
      ? info.startHp + conModifier + Math.max(0, entry.levels - 1) * (info.gainHp + conModifier)
      : entry.levels * (info.gainHp + conModifier);

    totalHp += hpContributed;
    classBreakdown.push({
      classId: entry.classId,
      hitDie: info.hitDie,
      levels: entry.levels,
      isStarting,
      hpContributed
    });
  }

  const proficiencyBonus = getProficiencyBonus(totalLevel);

  const availableCastingClasses = CASTING_CLASS_OPTIONS.filter(
    (opt) => (input.classLevels[opt.baseClass] ?? 0) > 0
  );

  const activeCastingClass =
    (input.castingClass
      ? availableCastingClasses.find((opt) => opt.id === input.castingClass)
      : undefined) ??
    availableCastingClasses[0] ??
    null;

  const castingModifier = activeCastingClass
    ? abilities[activeCastingClass.ability].modifier
    : null;
  const spellSaveDc =
    totalLevel > 0 && castingModifier !== null ? 8 + proficiencyBonus + castingModifier : null;
  const spellAttackBonus =
    totalLevel > 0 && castingModifier !== null ? proficiencyBonus + castingModifier : null;

  return {
    abilities,
    pointsSpent,
    pointsRemaining,
    isPointBuyValid,
    totalLevel,
    effectiveStartingClass,
    conModifier,
    totalHp,
    classBreakdown,
    proficiencyBonus,
    availableCastingClasses,
    activeCastingClass,
    castingModifier,
    spellSaveDc,
    spellAttackBonus
  };
}

const DEFAULT_BASE_ABILITIES: BaseAbilities = {
  STR: 8,
  DEX: 14,
  CON: 14,
  INT: 15,
  WIS: 12,
  CHA: 8
};

const DEFAULT_CLASS_LEVELS: ClassLevels = {
  Fighter: 5,
  Wizard: 3
};

function createZeroClassLevels(): ClassLevels {
  return {};
}

export default function Bg3CharacterBuildPlanner() {
  const [baseAbilities, setBaseAbilities] = useState<BaseAbilities>(DEFAULT_BASE_ABILITIES);
  const [plusTwoAbility, setPlusTwoAbility] = useState<AbilityKey>('INT');
  const [plusOneAbility, setPlusOneAbility] = useState<AbilityKey>('DEX');
  const [classLevels, setClassLevels] = useState<ClassLevels>(DEFAULT_CLASS_LEVELS);
  const [startingClass, setStartingClass] = useState<Bg3ClassId>('Fighter');
  const [castingClass, setCastingClass] = useState<CastingClassOptionId>('Wizard');

  const result = useMemo(
    () =>
      calculateBg3Build({
        baseAbilities,
        plusTwoAbility,
        plusOneAbility,
        classLevels,
        startingClass,
        castingClass
      }),
    [baseAbilities, plusTwoAbility, plusOneAbility, classLevels, startingClass, castingClass]
  );

  const updateAbility = (key: AbilityKey, delta: -1 | 1) => {
    setBaseAbilities((prev) => {
      const current = prev[key];
      const next = current + delta;
      if (next < 8 || next > 15) return prev;
      const marginalCost = (POINT_BUY_COSTS[next] ?? 0) - (POINT_BUY_COSTS[current] ?? 0);
      if (delta > 0 && marginalCost > result.pointsRemaining) {
        return prev;
      }
      return { ...prev, [key]: next };
    });
  };

  const handleSelectPlusTwo = (key: AbilityKey) => {
    if (key === plusOneAbility) {
      // Swap so +2 and +1 always remain on different abilities
      setPlusOneAbility(plusTwoAbility);
    }
    setPlusTwoAbility(key);
  };

  const handleSelectPlusOne = (key: AbilityKey) => {
    if (key === plusTwoAbility) {
      setPlusTwoAbility(plusOneAbility);
    }
    setPlusOneAbility(key);
  };

  const updateClassLevel = (classId: Bg3ClassId, delta: -1 | 1) => {
    setClassLevels((prev) => {
      const current = prev[classId] ?? 0;
      const next = current + delta;
      if (next < 0 || next > MAX_CHARACTER_LEVEL) return prev;
      if (delta > 0 && result.totalLevel >= MAX_CHARACTER_LEVEL) return prev;
      // Keep at least 1 character level across the build
      if (delta < 0 && result.totalLevel <= 1) return prev;

      const updated: ClassLevels = { ...prev };
      if (next === 0) {
        delete updated[classId];
      } else {
        updated[classId] = next;
      }

      // If starting class was removed, reassign to first active class
      if ((updated[startingClass] ?? 0) === 0) {
        const firstActive = BG3_CLASSES.find((c) => (updated[c.id] ?? 0) > 0)?.id;
        if (firstActive) {
          setStartingClass(firstActive);
        }
      } else if (result.totalLevel === 0 && next > 0) {
        setStartingClass(classId);
      }

      return updated;
    });
  };

  const handleReset = () => {
    setBaseAbilities(DEFAULT_BASE_ABILITIES);
    setPlusTwoAbility('INT');
    setPlusOneAbility('DEX');
    setClassLevels(DEFAULT_CLASS_LEVELS);
    setStartingClass('Fighter');
    setCastingClass('Wizard');
  };

  const handleClearToLv1Fighter = () => {
    setBaseAbilities({ STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8 });
    setPlusTwoAbility('STR');
    setPlusOneAbility('CON');
    const single = createZeroClassLevels();
    single.Fighter = 1;
    setClassLevels(single);
    setStartingClass('Fighter');
    setCastingClass('Fighter (Eldritch Knight)');
  };

  return (
    <div className="space-y-8">
      {/* Header & Frozen Scope Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs">
        <span className="text-[var(--text-soft)]">
          Patch 8 Rules (Frozen): 27-point ability buy (+2 / +1 bonuses), Level 1–12 multiclass fixed HP, Proficiency Bonus, and Spell Save DC / Spell Attack.
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClearToLv1Fighter}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium transition-colors cursor-pointer"
          >
            Start Fresh (Lv 1)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Example</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: 27-Point Ability Buy */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text)]">1. Ability Point Buy (27 Points)</h2>
            <p className="text-xs text-[var(--text-soft)]">
              Base scores range from 8 to 15 before racial/background bonuses (+2 to one ability and +1 to a different ability, max 17).
            </p>
          </div>
          <div className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2 font-mono text-xs tabular-nums">
            <div>
              <span className="text-[var(--muted)]">Spent: </span>
              <span className="font-bold text-[var(--text)]">{result.pointsSpent}</span>
              <span className="text-[var(--muted)]"> / 27</span>
            </div>
            <span className="text-[var(--border)]">|</span>
            <div>
              <span className="text-[var(--muted)]">Remaining: </span>
              <span
                className={`font-bold ${
                  result.pointsRemaining === 0 ? 'text-[var(--accent)]' : 'text-[var(--primary-light)]'
                }`}
              >
                {result.pointsRemaining}
              </span>
            </div>
          </div>
        </div>

        {/* +2 / +1 Bonus Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
            <label htmlFor="bg3-plus-two-ability" className="text-xs font-semibold text-[var(--text-soft)] block">
              +2 Ability Bonus
            </label>
            <select
              id="bg3-plus-two-ability"
              value={plusTwoAbility}
              onChange={(e) => handleSelectPlusTwo(e.target.value as AbilityKey)}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
            >
              {ABILITY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key} — {ABILITY_NAMES[key]} {key === plusOneAbility ? '(Swaps +1)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
            <label htmlFor="bg3-plus-one-ability" className="text-xs font-semibold text-[var(--text-soft)] block">
              +1 Ability Bonus (Must Differ from +2)
            </label>
            <select
              id="bg3-plus-one-ability"
              value={plusOneAbility}
              onChange={(e) => handleSelectPlusOne(e.target.value as AbilityKey)}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
            >
              {ABILITY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key} — {ABILITY_NAMES[key]} {key === plusTwoAbility ? '(Swaps +2)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Six Ability Score Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ABILITY_KEYS.map((key) => {
            const ab = result.abilities[key];
            const nextStepCost = ab.base < 15 ? (POINT_BUY_COSTS[ab.base + 1] ?? 0) - ab.pointCost : 0;
            const canDecrement = ab.base > 8;
            const canIncrement = ab.base < 15 && nextStepCost <= result.pointsRemaining;

            return (
              <div
                key={key}
                className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--text)]">
                      {key} <span className="font-normal text-xs text-[var(--text-soft)]">({ABILITY_NAMES[key]})</span>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                      Base {ab.base} ({ab.pointCost} pts){ab.bonus > 0 ? ` + ${ab.bonus} bonus` : ''}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-xl font-extrabold text-[var(--text)]">{ab.finalScore}</div>
                    <div className="text-xs font-bold text-[var(--primary-light)]">
                      Mod {formatSignedModifier(ab.modifier)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    aria-label={`Decrease base ${ABILITY_NAMES[key]}`}
                    disabled={!canDecrement}
                    onClick={() => updateAbility(key, -1)}
                    className="h-10 w-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[var(--text)] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <span className="text-xs font-mono text-[var(--text-soft)] tabular-nums">
                    Base: <strong className="text-[var(--text)]">{ab.base}</strong>
                    {ab.base < 15 ? ` (next +${nextStepCost} pt)` : ' (max base)'}
                  </span>

                  <button
                    type="button"
                    aria-label={`Increase base ${ABILITY_NAMES[key]}`}
                    disabled={!canIncrement}
                    onClick={() => updateAbility(key, 1)}
                    className="h-10 w-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[var(--text)] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: Classes & Levels (1–12) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text)]">2. Classes &amp; Levels (Total 1–12)</h2>
            <p className="text-xs text-[var(--text-soft)]">
              Assign 1 to 12 total character levels across the 12 classes. Starting Class receives full Level 1 Hit Die HP; additional levels add fixed average HP plus CON modifier per level.
            </p>
          </div>
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2 font-mono text-xs tabular-nums">
            <span className="text-[var(--muted)]">Total Level: </span>
            <span className="font-bold text-[var(--accent)]">{result.totalLevel}</span>
            <span className="text-[var(--muted)]"> / 12</span>
          </div>
        </div>

        {/* Starting Class Selector */}
        {result.classBreakdown.length > 0 && (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label htmlFor="bg3-starting-class" className="text-xs font-semibold text-[var(--text-soft)]">
              Starting Class (Level 1 Hit Die)
            </label>
            <select
              id="bg3-starting-class"
              value={result.effectiveStartingClass ?? ''}
              onChange={(e) => setStartingClass(e.target.value as Bg3ClassId)}
              className="sm:w-72 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
            >
              {result.classBreakdown.map((entry) => (
                <option key={entry.classId} value={entry.classId}>
                  {entry.classId} ({entry.hitDie} — starts {BG3_CLASS_MAP[entry.classId].startHp} + CON)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 12 Class Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BG3_CLASSES.map((cls) => {
            const lvl = classLevels[cls.id] ?? 0;
            const isStart = result.effectiveStartingClass === cls.id && lvl > 0;
            const canAdd = result.totalLevel < MAX_CHARACTER_LEVEL;
            const canSub = lvl > 0 && result.totalLevel > 1;

            return (
              <div
                key={cls.id}
                className={`border rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors ${
                  lvl > 0
                    ? 'bg-[rgba(139,92,246,0.08)] border-[var(--primary)]'
                    : 'bg-[var(--bg)] border-[var(--border)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                    <span className="truncate">{cls.id}</span>
                    {isStart && (
                      <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--primary)] text-white shrink-0">
                        Start
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                    {cls.hitDie} · Lv1 {cls.startHp} / +{cls.gainHp} per lv
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Remove ${cls.id} level`}
                    disabled={!canSub}
                    onClick={() => updateClassLevel(cls.id, -1)}
                    className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[var(--text)] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono font-bold text-sm text-[var(--text)] tabular-nums">
                    {lvl}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add ${cls.id} level`}
                    disabled={!canAdd}
                    onClick={() => updateClassLevel(cls.id, 1)}
                    className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[var(--text)] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: Derived Stats */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--text)]">3. Derived Combat &amp; Spellcasting Stats</h2>
          <div className="sm:w-72">
            <label htmlFor="bg3-casting-class" className="text-xs font-semibold text-[var(--text-soft)] block mb-1">
              Spellcasting Class (from Build)
            </label>
            <select
              id="bg3-casting-class"
              value={result.activeCastingClass?.id ?? ''}
              disabled={result.availableCastingClasses.length === 0}
              onChange={(e) => setCastingClass(e.target.value as CastingClassOptionId)}
              className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] disabled:opacity-50"
            >
              {result.availableCastingClasses.length === 0 ? (
                <option value="">No casting class in current build</option>
              ) : (
                result.availableCastingClasses.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.id} ({opt.ability})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Summary Output Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-[var(--primary-light)] flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5" />
              Total Max HP
            </span>
            <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              {result.totalHp}
            </div>
            <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
              Lv {result.totalLevel} · CON Mod {formatSignedModifier(result.conModifier)}/lv
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Proficiency Bonus
            </span>
            <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              {formatSignedModifier(result.proficiencyBonus)}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
              Lv 1–4 (+2) · 5–8 (+3) · 9–12 (+4)
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-cyan-500/40 rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Spell Save DC
            </span>
            <div className="text-3xl font-extrabold font-mono text-cyan-400 tabular-nums">
              {result.spellSaveDc !== null ? result.spellSaveDc : 'N/A'}
            </div>
            <span className="text-[11px] font-mono text-[var(--text-soft)] block tabular-nums">
              {result.activeCastingClass && result.castingModifier !== null
                ? `8 + ${result.proficiencyBonus} Prof + ${result.castingModifier} ${result.activeCastingClass.ability}`
                : 'Add a casting class'}
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Spell Attack Bonus
            </span>
            <div className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              {result.spellAttackBonus !== null ? formatSignedModifier(result.spellAttackBonus) : 'N/A'}
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)] block tabular-nums">
              {result.activeCastingClass && result.castingModifier !== null
                ? `${result.proficiencyBonus} Prof + ${result.castingModifier} ${result.activeCastingClass.ability}`
                : 'Add a casting class'}
            </span>
          </div>
        </div>

        {/* Per-Class HP Breakdown */}
        {result.classBreakdown.length > 0 && (
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
              HP Breakdown by Class
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {result.classBreakdown.map((entry) => {
                const info = BG3_CLASS_MAP[entry.classId];
                return (
                  <div
                    key={entry.classId}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2.5 flex items-center justify-between gap-2 font-mono tabular-nums"
                  >
                    <div>
                      <div className="font-bold text-[var(--text)]">
                        {entry.classId} {entry.levels}
                        {entry.isStarting ? ' (Starting)' : ''}
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {entry.isStarting
                          ? `Lv1 (${info.startHp}${formatSignedModifier(result.conModifier)})` +
                            (entry.levels > 1
                              ? ` + ${entry.levels - 1}×(${info.gainHp}${formatSignedModifier(result.conModifier)})`
                              : '')
                          : `${entry.levels}×(${info.gainHp}${formatSignedModifier(result.conModifier)})`}
                      </div>
                    </div>
                    <span className="font-bold text-[var(--primary-light)]">{entry.hpContributed} HP</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
