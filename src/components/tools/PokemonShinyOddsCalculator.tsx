/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  BASE_SHINY_DENOMINATOR,
  SHINY_METHODS,
  ShinyMethod,
  calculateShinyOdds
} from '../../data/pokemonShinyData';

function formatOddsForm(denominator: number): string {
  if (Math.abs(denominator - Math.round(denominator)) < 1e-6) {
    return `1 in ${Math.round(denominator).toLocaleString()}`;
  }
  return `1 in ${denominator.toLocaleString(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2
  })}`;
}

export default function PokemonShinyOddsCalculator() {
  const [method, setMethod] = useState<ShinyMethod>('wild');
  const [hasShinyCharm, setHasShinyCharm] = useState<boolean>(false);

  const result = useMemo(
    () => calculateShinyOdds(method, hasShinyCharm),
    [method, hasShinyCharm]
  );

  const comparisonRows = useMemo(
    () => [
      calculateShinyOdds('wild', false),
      calculateShinyOdds('wild', true),
      calculateShinyOdds('masuda', false),
      calculateShinyOdds('masuda', true)
    ],
    []
  );

  const handleReset = () => {
    setMethod('wild');
    setHasShinyCharm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Gen 6+ Shiny Odds &amp; Confidence Calculator
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Base 1/{BASE_SHINY_DENOMINATOR.toLocaleString()} rate using exact roll probability{' '}
            <span className="font-mono">1 − (4095 / 4096)^rolls</span> and encounter targets for 50% and 90% confidence.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Hunting Method */}
          <div className="md:col-span-7 space-y-2">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Hunting Method
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SHINY_METHODS.map((option) => {
                const active = method === option.id;
                const rolls = hasShinyCharm ? option.withCharmRolls : option.noCharmRolls;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMethod(option.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--text)]'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{option.label}</span>
                      <span className="text-xs font-mono tabular-nums text-[var(--primary-light)]">
                        {rolls} {rolls === 1 ? 'roll' : 'rolls'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] mt-1 leading-relaxed">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shiny Charm Toggle */}
          <div className="md:col-span-5 space-y-2">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Key Item Modifier
            </span>
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] cursor-pointer hover:border-[var(--primary)]/50 transition-colors">
              <input
                type="checkbox"
                checked={hasShinyCharm}
                onChange={(e) => setHasShinyCharm(e.target.checked)}
                className="mt-0.5 accent-violet-500 cursor-pointer"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--text)]">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                  <span>Shiny Charm</span>
                </div>
                <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                  Adds +2 shiny rolls per encounter (+2 for Wild to 3 total; +2 for Masuda breeding to 8 total).
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Primary Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--primary)]/40 rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Per-Encounter Chance
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {result.perEncounterPercent.toFixed(4)}%
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)] block">
            {result.rolls} {result.rolls === 1 ? 'roll' : 'rolls'} per check
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Odds Form
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {formatOddsForm(result.oddsDenominator)}
          </div>
          <span className="text-xs text-[var(--muted)] block">
            {result.methodLabel} · {result.hasShinyCharm ? 'With Charm' : 'No Charm'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Encounters for 50%
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {result.encounters50.toLocaleString()}
          </div>
          <span className="text-xs text-[var(--muted)] block">
            50% chance of ≥ 1 shiny
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-1">
          <span className="text-xs font-medium text-[var(--muted)] block">
            Encounters for 90%
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-300">
            {result.encounters90.toLocaleString()}
          </div>
          <span className="text-xs text-[var(--muted)] block">
            90% chance of ≥ 1 shiny
          </span>
        </div>
      </div>

      {/* All 4 Configurations Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Gen 6+ Method &amp; Shiny Charm Odds Reference
          </h3>
          <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
            Base: 1 / {BASE_SHINY_DENOMINATOR.toLocaleString()}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-separate border-spacing-y-1.5 min-w-[540px]">
            <thead>
              <tr className="text-[11px] text-[var(--muted)] text-left">
                <th className="py-1.5 pr-3 font-semibold">Method &amp; Charm</th>
                <th className="py-1.5 px-2 text-right font-semibold">Rolls</th>
                <th className="py-1.5 px-2 text-right font-semibold">Odds Form</th>
                <th className="py-1.5 px-2 text-right font-semibold">Per-Check %</th>
                <th className="py-1.5 px-2 text-right font-semibold">50% Target</th>
                <th className="py-1.5 pl-2 text-right font-semibold">90% Target</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => {
                const isSelected =
                  row.method === result.method && row.hasShinyCharm === result.hasShinyCharm;
                return (
                  <tr
                    key={`${row.method}-${row.hasShinyCharm ? 'charm' : 'base'}`}
                    onClick={() => {
                      setMethod(row.method);
                      setHasShinyCharm(row.hasShinyCharm);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--primary)]/15 text-[var(--text)]'
                        : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)]'
                    }`}
                  >
                    <td className="py-2.5 pl-3 pr-3 rounded-l-lg font-semibold">
                      {row.methodLabel} · {row.hasShinyCharm ? 'Shiny Charm' : 'No Charm'}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {row.rolls}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {formatOddsForm(row.oddsDenominator)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {row.perEncounterPercent.toFixed(4)}%
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums text-emerald-400">
                      {row.encounters50.toLocaleString()}
                    </td>
                    <td className="py-2.5 pl-2 pr-3 rounded-r-lg text-right font-mono font-bold tabular-nums text-amber-300">
                      {row.encounters90.toLocaleString()}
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
