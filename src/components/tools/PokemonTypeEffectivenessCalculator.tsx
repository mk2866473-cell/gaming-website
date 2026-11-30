/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, RotateCcw, Shield } from 'lucide-react';
import {
  MULTIPLIER_BUCKETS,
  POKEMON_TYPES,
  PokemonType,
  TYPE_BADGE_COLORS,
  TypeMultiplier,
  groupAttackingTypesForDefender
} from '../../data/pokemonTypeChartData';

const BUCKET_META: Record<
  TypeMultiplier,
  { title: string; subtitle: string; cardBorder: string; headingColor: string }
> = {
  4: {
    title: '4× Super Weak',
    subtitle: 'Both defending types take 2× damage',
    cardBorder: 'border-rose-500/40',
    headingColor: 'text-rose-400'
  },
  2: {
    title: '2× Weak',
    subtitle: 'Super effective against defender',
    cardBorder: 'border-amber-500/40',
    headingColor: 'text-amber-300'
  },
  1: {
    title: '1× Neutral',
    subtitle: 'Standard unresisted damage',
    cardBorder: 'border-[var(--border)]',
    headingColor: 'text-[var(--text-soft)]'
  },
  0.5: {
    title: '0.5× Resistant',
    subtitle: 'Not very effective against defender',
    cardBorder: 'border-emerald-500/35',
    headingColor: 'text-emerald-400'
  },
  0.25: {
    title: '0.25× Double Resistant',
    subtitle: 'Both defending types resist',
    cardBorder: 'border-cyan-500/40',
    headingColor: 'text-cyan-300'
  },
  0: {
    title: '0× Immune',
    subtitle: 'Zero damage taken',
    cardBorder: 'border-[var(--primary)]/40',
    headingColor: 'text-[var(--primary-light)]'
  }
};

export default function PokemonTypeEffectivenessCalculator() {
  const [type1, setType1] = useState<PokemonType>('Steel');
  const [type2, setType2] = useState<PokemonType | null>('Fairy');

  const grouped = useMemo(
    () => groupAttackingTypesForDefender(type1, type2),
    [type1, type2]
  );

  const weaknessCount = grouped[4].length + grouped[2].length;
  const resistanceCount = grouped[0.5].length + grouped[0.25].length;
  const immunityCount = grouped[0].length;

  const handleSelectType1 = (next: PokemonType) => {
    setType1(next);
    if (type2 === next) {
      setType2(null);
    }
  };

  const handleSelectType2 = (next: PokemonType | null) => {
    if (next === type1) return;
    setType2(next);
  };

  const handleSwap = () => {
    if (!type2) return;
    const prev1 = type1;
    setType1(type2);
    setType2(prev1);
  };

  const handleReset = () => {
    setType1('Steel');
    setType2('Fairy');
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Gen 6–9 Single &amp; Dual-Type Defender Matchups
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Select one or two distinct defending types to view all 18 attacking types grouped across ×4, ×2, ×1, ×0.5, ×0.25, and ×0.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!type2}
            onClick={handleSwap}
            className="px-3 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] disabled:opacity-40 border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Swap</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Active Combination Summary */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--muted)] block">
              Selected Defender Typing
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-lg border text-xs font-bold ${TYPE_BADGE_COLORS[type1]}`}>
                {type1}
              </span>
              {type2 && (
                <>
                  <span className="text-xs text-[var(--muted)] font-mono">/</span>
                  <span className={`px-3 py-1 rounded-lg border text-xs font-bold ${TYPE_BADGE_COLORS[type2]}`}>
                    {type2}
                  </span>
                </>
              )}
              {!type2 && (
                <span className="text-xs text-[var(--muted)]">(Single Type)</span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2">
            <div className="text-lg font-bold font-mono tabular-nums text-rose-400">{weaknessCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Weak (×2/×4)</div>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2">
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-400">{resistanceCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Resist</div>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2">
            <div className="text-lg font-bold font-mono tabular-nums text-[var(--primary-light)]">{immunityCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Immune (×0)</div>
          </div>
        </div>
      </div>

      {/* Type 1 & Type 2 Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="defender-type-1" className="text-sm font-bold text-[var(--text)]">
              Primary Type
            </label>
            <span className="text-xs font-mono text-[var(--primary-light)]">{type1}</span>
          </div>

          <select
            id="defender-type-1"
            value={type1}
            onChange={(e) => handleSelectType1(e.target.value as PokemonType)}
            className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
          >
            {POKEMON_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {POKEMON_TYPES.map((t) => {
              const selected = type1 === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectType1(t)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="defender-type-2" className="text-sm font-bold text-[var(--text)]">
              Secondary Type (Optional)
            </label>
            <span className="text-xs font-mono text-[var(--accent)]">
              {type2 ?? 'None'}
            </span>
          </div>

          <select
            id="defender-type-2"
            value={type2 ?? ''}
            onChange={(e) =>
              handleSelectType2(e.target.value ? (e.target.value as PokemonType) : null)
            }
            className="field w-full px-3 py-2 text-sm font-semibold text-[var(--text)]"
          >
            <option value="">None (Single Type)</option>
            {POKEMON_TYPES.map((t) => (
              <option key={t} value={t} disabled={t === type1}>
                {t} {t === type1 ? '(Same as Primary)' : ''}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectType2(null)}
              className={`col-span-3 sm:col-span-6 py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                type2 === null
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              None (Single Type)
            </button>
            {POKEMON_TYPES.map((t) => {
              const selected = type2 === t;
              const disabled = t === type1;
              return (
                <button
                  key={t}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectType2(t)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                    disabled
                      ? 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] opacity-35 cursor-not-allowed'
                      : selected
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white cursor-pointer'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* All 6 Multiplier Buckets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MULTIPLIER_BUCKETS.map((mult) => {
          const typesInBucket = grouped[mult];
          const meta = BUCKET_META[mult];
          return (
            <div
              key={mult}
              className={`bg-[var(--bg)] border ${meta.cardBorder} rounded-2xl p-4 space-y-3`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-bold ${meta.headingColor}`}>{meta.title}</h3>
                  <p className="text-[11px] text-[var(--muted)]">{meta.subtitle}</p>
                </div>
                <span className="text-xs font-mono font-bold tabular-nums px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                  {typesInBucket.length} {typesInBucket.length === 1 ? 'type' : 'types'}
                </span>
              </div>

              {typesInBucket.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {typesInBucket.map((attackingType) => (
                    <span
                      key={attackingType}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${TYPE_BADGE_COLORS[attackingType]}`}
                    >
                      {attackingType}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--muted)] font-mono">None</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
