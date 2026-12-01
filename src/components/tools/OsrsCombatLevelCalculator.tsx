/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import {
  OSRS_COMBAT_SKILL_META,
  OsrsCombatLevels,
  OsrsCombatSkillKey,
  calculateOsrsCombatLevel
} from '../../data/osrsCombatData';
import { OSRS_MAX_LEVEL, OSRS_MIN_LEVEL } from '../../data/osrsXpData';

const DEFAULT_STARTER_LEVELS: OsrsCombatLevels = {
  attack: 1,
  strength: 1,
  defence: 1,
  hitpoints: 10,
  ranged: 1,
  magic: 1,
  prayer: 1
};

const MAXED_LEVELS: OsrsCombatLevels = {
  attack: 99,
  strength: 99,
  defence: 99,
  hitpoints: 99,
  ranged: 99,
  magic: 99,
  prayer: 99
};

export default function OsrsCombatLevelCalculator() {
  const [rawInputs, setRawInputs] = useState<Record<OsrsCombatSkillKey, string>>({
    attack: '1',
    strength: '1',
    defence: '1',
    hitpoints: '10',
    ranged: '1',
    magic: '1',
    prayer: '1'
  });

  const parsedLevels = useMemo<OsrsCombatLevels>(() => {
    const parse = (val: string) => {
      const n = Number(val);
      if (!Number.isFinite(n) || val.trim() === '') return OSRS_MIN_LEVEL;
      return n;
    };
    return {
      attack: parse(rawInputs.attack),
      strength: parse(rawInputs.strength),
      defence: parse(rawInputs.defence),
      hitpoints: parse(rawInputs.hitpoints),
      ranged: parse(rawInputs.ranged),
      magic: parse(rawInputs.magic),
      prayer: parse(rawInputs.prayer)
    };
  }, [rawInputs]);

  const hasOutOfRange = useMemo(() => {
    return OSRS_COMBAT_SKILL_META.some(({ key }) => {
      const val = rawInputs[key].trim();
      if (val === '') return true;
      const n = Number(val);
      return !Number.isFinite(n) || n < OSRS_MIN_LEVEL || n > OSRS_MAX_LEVEL;
    });
  }, [rawInputs]);

  const result = useMemo(
    () => calculateOsrsCombatLevel(parsedLevels),
    [parsedLevels]
  );

  const handleSkillChange = (key: OsrsCombatSkillKey, value: string) => {
    setRawInputs((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (levels: OsrsCombatLevels) => {
    setRawInputs({
      attack: String(levels.attack),
      strength: String(levels.strength),
      defence: String(levels.defence),
      hitpoints: String(levels.hitpoints),
      ranged: String(levels.ranged),
      magic: String(levels.magic),
      prayer: String(levels.prayer)
    });
  };

  const fractionalProgressPct = Math.min(
    100,
    Math.max(0, (result.rawCombat - result.combatLevel) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Combat Level &amp; Next-Level Path Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Enter your 7 combat skill levels (1–99) to compute exact Combat Level (3–126),
            dominating style, and cheapest single-skill XP path to the next level.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => applyPreset(MAXED_LEVELS)}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--primary-light)] whitespace-nowrap cursor-pointer transition-colors"
          >
            All 99 (126)
          </button>
          <button
            type="button"
            onClick={() => applyPreset(DEFAULT_STARTER_LEVELS)}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset (Lv 3)</span>
          </button>
        </div>
      </div>

      {/* 7 Skill Inputs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-soft)]">
            Combat Skill Levels (1–99)
          </span>
          <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
            Base: Defence + Hitpoints + floor(Prayer/2) · Styles: Melee / Ranged / Magic
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {OSRS_COMBAT_SKILL_META.map(({ key, label, role }) => (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <label
                  htmlFor={`osrs-combat-${key}`}
                  className="text-xs font-semibold text-[var(--text-soft)]"
                >
                  {label}
                </label>
                <span className="text-[10px] font-mono text-[var(--muted)]">
                  {role}
                </span>
              </div>
              <input
                id={`osrs-combat-${key}`}
                type="number"
                min={OSRS_MIN_LEVEL}
                max={OSRS_MAX_LEVEL}
                step={1}
                value={rawInputs[key]}
                onChange={(e) => handleSkillChange(key, e.target.value)}
                className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
              />
            </div>
          ))}
        </div>

        {hasOutOfRange && (
          <p className="text-[11px] text-amber-400">
            Out-of-range or blank values are clamped to valid OSRS skill levels (1–99).
          </p>
        )}
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Combat Level */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Combat Level
          </span>
          <div className="text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.combatLevel}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact: {result.rawCombat.toFixed(3)} = {result.base.toFixed(2)} base +{' '}
            {result.maxStyleValue.toFixed(3)} style
          </div>
          {result.combatLevel < 126 && (
            <div className="pt-1.5 space-y-1">
              <div className="w-full h-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"
                  style={{ width: `${fractionalProgressPct}%` }}
                />
              </div>
              <div className="text-[10px] font-mono tabular-nums text-[var(--muted)]">
                {(1 - (result.rawCombat - result.combatLevel)).toFixed(3)} combat points to Lv{' '}
                {result.combatLevel + 1}
              </div>
            </div>
          )}
        </div>

        {/* Dominating Combat Style */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Dominating Combat Style
          </span>
          <div className="text-2xl font-bold text-[var(--accent)]">
            {result.dominatingLabel}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)] space-y-0.5">
            <div>
              Melee: {result.melee.toFixed(3)} · Ranged: {result.ranged.toFixed(3)} · Magic:{' '}
              {result.magic.toFixed(3)}
            </div>
            <div>Base contribution: {result.base.toFixed(2)}</div>
          </div>
        </div>

        {/* Cheapest Single-Skill Path to Next Combat Level */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            {result.nextCombatLevel !== null
              ? `Cheapest Path to Combat ${result.nextCombatLevel}`
              : 'Combat Level Cap Reached'}
          </span>
          {result.nextCombatLevel === null ? (
            <>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                Max (126)
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                Combat Level 126 is the maximum combat level in Old School RuneScape.
              </p>
            </>
          ) : result.cheapestSingleSkillPath ? (
            <>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
                {result.cheapestSingleSkillPath.xpNeeded?.toLocaleString()} XP
              </div>
              <div className="text-xs font-semibold text-[var(--primary-light)]">
                +{result.cheapestSingleSkillPath.levelsNeeded}{' '}
                {result.cheapestSingleSkillPath.skillLabel} (Lv{' '}
                {result.cheapestSingleSkillPath.currentLevel} →{' '}
                {result.cheapestSingleSkillPath.targetLevel})
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                {result.oneLevelUpPaths.length > 0
                  ? `Single +1 level raises combat next: ${result.oneLevelUpPaths
                      .map((p) => p.skillLabel)
                      .join(', ')}.`
                  : `Smallest single-skill upgrade requires +${result.cheapestSingleSkillPath.levelsNeeded} ${result.cheapestSingleSkillPath.skillLabel}.`}
              </p>
            </>
          ) : (
            <>
              <div className="text-xl font-bold text-[var(--text)]">
                Multi-Skill Upgrade Needed
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                No single skill up to Level 99 reaches Combat {result.nextCombatLevel} alone;
                combine levels across contributing skills (e.g. +1 Attack and +1 Strength).
              </p>
            </>
          )}
        </div>
      </div>

      {/* Style Breakdown Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-[var(--muted)] block font-sans">
            Base Component
          </span>
          <div className="text-lg font-bold text-[var(--text)]">{result.base.toFixed(3)}</div>
          <div className="text-[10px] text-[var(--muted)]">
            0.25 × ({result.levels.defence} + {result.levels.hitpoints} +{' '}
            {Math.floor(result.levels.prayer / 2)})
          </div>
        </div>

        <div
          className={`bg-[var(--bg)] border rounded-xl p-3.5 space-y-1 ${
            result.dominatingStyles.includes('Melee')
              ? 'border-[var(--primary)]'
              : 'border-[var(--border)]'
          }`}
        >
          <span className="text-[11px] text-[var(--muted)] block font-sans">
            Melee {result.dominatingStyles.includes('Melee') ? '· Dominant' : ''}
          </span>
          <div className="text-lg font-bold text-[var(--text)]">{result.melee.toFixed(3)}</div>
          <div className="text-[10px] text-[var(--muted)]">
            0.325 × ({result.levels.attack} + {result.levels.strength})
          </div>
        </div>

        <div
          className={`bg-[var(--bg)] border rounded-xl p-3.5 space-y-1 ${
            result.dominatingStyles.includes('Ranged')
              ? 'border-[var(--primary)]'
              : 'border-[var(--border)]'
          }`}
        >
          <span className="text-[11px] text-[var(--muted)] block font-sans">
            Ranged {result.dominatingStyles.includes('Ranged') ? '· Dominant' : ''}
          </span>
          <div className="text-lg font-bold text-[var(--text)]">{result.ranged.toFixed(3)}</div>
          <div className="text-[10px] text-[var(--muted)]">
            0.325 × ({Math.floor(result.levels.ranged / 2)} + {result.levels.ranged})
          </div>
        </div>

        <div
          className={`bg-[var(--bg)] border rounded-xl p-3.5 space-y-1 ${
            result.dominatingStyles.includes('Magic')
              ? 'border-[var(--primary)]'
              : 'border-[var(--border)]'
          }`}
        >
          <span className="text-[11px] text-[var(--muted)] block font-sans">
            Magic {result.dominatingStyles.includes('Magic') ? '· Dominant' : ''}
          </span>
          <div className="text-lg font-bold text-[var(--text)]">{result.magic.toFixed(3)}</div>
          <div className="text-[10px] text-[var(--muted)]">
            0.325 × ({Math.floor(result.levels.magic / 2)} + {result.levels.magic})
          </div>
        </div>
      </div>

      {/* Single-Skill Next Combat Level XP Breakdown Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Single-Skill Upgrade Paths to Next Combat Level
              {result.nextCombatLevel !== null ? ` (${result.nextCombatLevel})` : ''}
            </h3>
            <p className="text-xs text-[var(--muted)]">
              XP calculated directly from the shared Prompt 1 OSRS 1–99 cumulative XP table.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto border border-[var(--border)] rounded-xl">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[var(--surface)] text-[var(--muted)]">
              <tr>
                <th className="text-left px-3 py-2.5 border-b border-[var(--border)] font-sans">
                  Skill
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)]">
                  Current Lv
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)]">
                  Target Lv
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)]">
                  Levels Needed
                </th>
                <th className="text-right px-3 py-2.5 border-b border-[var(--border)]">
                  XP Needed
                </th>
              </tr>
            </thead>
            <tbody>
              {result.skillUpgradeHints.map((hint) => {
                const isCheapest =
                  result.cheapestSingleSkillPath?.skillKey === hint.skillKey &&
                  hint.xpNeeded !== null;
                return (
                  <tr
                    key={hint.skillKey}
                    className={`border-b border-[var(--border)]/60 last:border-b-0 ${
                      isCheapest
                        ? 'bg-[rgba(139,92,246,0.14)] text-[var(--text)]'
                        : 'text-[var(--text-soft)]'
                    }`}
                  >
                    <td className="px-3 py-2 font-sans font-semibold">
                      {hint.skillLabel}
                      {isCheapest ? (
                        <span className="ml-2 text-[10px] font-mono text-[var(--accent)]">
                          Cheapest XP
                        </span>
                      ) : hint.levelsNeeded === 1 ? (
                        <span className="ml-2 text-[10px] font-mono text-[var(--primary-light)]">
                          +1 raises combat
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-right">{hint.currentLevel}</td>
                    <td className="px-3 py-2 text-right">
                      {hint.targetLevel !== null ? hint.targetLevel : '—'}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {hint.levelsNeeded !== null ? `+${hint.levelsNeeded}` : '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-bold">
                      {hint.xpNeeded !== null ? hint.xpNeeded.toLocaleString() : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Official OSRS Combat Formula:</strong>{' '}
          <code className="text-[var(--primary-light)]">
            base = 0.25 × (Defence + Hitpoints + floor(Prayer/2))
          </code>
          ,{' '}
          <code className="text-[var(--primary-light)]">
            melee = 0.325 × (Attack + Strength)
          </code>
          ,{' '}
          <code className="text-[var(--primary-light)]">
            ranged = 0.325 × (floor(Ranged/2) + Ranged)
          </code>
          ,{' '}
          <code className="text-[var(--primary-light)]">
            magic = 0.325 × (floor(Magic/2) + Magic)
          </code>
          ,{' '}
          <code className="text-[var(--accent)]">
            combat = floor(base + max(melee, ranged, magic))
          </code>
          .
        </p>
      </div>
    </div>
  );
}
