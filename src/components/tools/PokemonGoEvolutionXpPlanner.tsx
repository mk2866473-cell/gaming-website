/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { RotateCcw, Clock, Sparkles, ArrowRightLeft } from 'lucide-react';

export interface EvolutionPlanResult {
  evolutions: number;
  candyLeft: number;
  pokemonLeft: number;
  netCandyCost: number;
  baseXpPerEvolution: number;
  totalXp: number;
  perEggSession: number;
  luckyEggsNeeded: number;
  minutesNeeded: number;
}

export function calculateEvolutionXpPlan(params: {
  unevolvedPokemon: number;
  candyOnHand: number;
  candyCostPerEvolution: number;
  luckyEggActive: boolean;
  eventXpMultiplier: number;
  transferOptimisation: boolean;
  secondsPerEvolution: number;
}): EvolutionPlanResult {
  let unevolved = Math.max(0, Math.floor(Number.isFinite(params.unevolvedPokemon) ? params.unevolvedPokemon : 0));
  let candy = Math.max(0, Math.floor(Number.isFinite(params.candyOnHand) ? params.candyOnHand : 0));
  const cost = Math.max(1, Math.floor(Number.isFinite(params.candyCostPerEvolution) ? params.candyCostPerEvolution : 12));
  const multiplier = Math.max(0, Number.isFinite(params.eventXpMultiplier) ? params.eventXpMultiplier : 1);
  const secondsPerEvo = Math.max(1, Number.isFinite(params.secondsPerEvolution) ? params.secondsPerEvolution : 30);

  let evolutions = 0;

  while (unevolved >= 1 && candy >= cost) {
    candy -= cost;
    candy += 1; // the evolution itself returns 1 candy
    unevolved -= 1;
    evolutions += 1;
    if (params.transferOptimisation) {
      candy += 1; // transferring the evolved Pokémon returns 1 more candy
    }
  }

  const baseXpPerEvolution = 500;
  const eggMultiplier = params.luckyEggActive ? 2 : 1;
  const totalXp = Math.round(evolutions * baseXpPerEvolution * eggMultiplier * multiplier);
  const perEggSession = Math.floor(1800 / secondsPerEvo);
  const luckyEggsNeeded = evolutions === 0 ? 0 : Math.ceil(evolutions / Math.max(1, perEggSession));
  const minutesNeeded = (evolutions * secondsPerEvo) / 60;
  const netCandyCost = params.transferOptimisation ? cost - 2 : cost - 1;

  return {
    evolutions,
    candyLeft: candy,
    pokemonLeft: unevolved,
    netCandyCost,
    baseXpPerEvolution,
    totalXp,
    perEggSession,
    luckyEggsNeeded,
    minutesNeeded
  };
}

export default function PokemonGoEvolutionXpPlanner() {
  const [unevolvedPokemon, setUnevolvedPokemon] = useState<number>(80);
  const [candyOnHand, setCandyOnHand] = useState<number>(500);
  const [candyCost, setCandyCost] = useState<number>(12);
  const [luckyEggActive, setLuckyEggActive] = useState<boolean>(true);
  const [eventMultiplier, setEventMultiplier] = useState<number>(1);
  const [transferOptimisation, setTransferOptimisation] = useState<boolean>(false);
  const [secondsPerEvolution, setSecondsPerEvolution] = useState<number>(30);

  const result = useMemo(
    () =>
      calculateEvolutionXpPlan({
        unevolvedPokemon,
        candyOnHand,
        candyCostPerEvolution: candyCost,
        luckyEggActive,
        eventXpMultiplier: eventMultiplier,
        transferOptimisation,
        secondsPerEvolution
      }),
    [
      unevolvedPokemon,
      candyOnHand,
      candyCost,
      luckyEggActive,
      eventMultiplier,
      transferOptimisation,
      secondsPerEvolution
    ]
  );

  const handleReset = () => {
    setUnevolvedPokemon(80);
    setCandyOnHand(500);
    setCandyCost(12);
    setLuckyEggActive(true);
    setEventMultiplier(1);
    setTransferOptimisation(false);
    setSecondsPerEvolution(30);
  };

  return (
    <div className="space-y-6">
      {/* Constants summary line & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-[var(--text-soft)]">
          <span>Base evolution XP: <strong className="text-[var(--text)] font-mono">500 XP</strong></span>
          <span aria-hidden="true" className="text-[var(--muted)]">·</span>
          <span>Lucky Egg: <strong className="text-[var(--text)] font-mono">2× XP for 30 min (1,800s)</strong></span>
          <span aria-hidden="true" className="text-[var(--muted)]">·</span>
          <span>Net candy / evo: <strong className="text-[var(--primary-light)] font-mono">{result.netCandyCost}</strong></span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] hover:text-[var(--text)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Primary Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="pogo-unevolved-count"
            className="text-xs font-semibold text-[var(--text-soft)] block"
          >
            Unevolved Pokémon Count
          </label>
          <input
            id="pogo-unevolved-count"
            aria-label="Number of unevolved Pokémon"
            type="number"
            min="0"
            step="1"
            value={unevolvedPokemon}
            onChange={(e) => setUnevolvedPokemon(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Total Pokémon tagged for mass evolution
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="pogo-candy-on-hand"
            className="text-xs font-semibold text-[var(--text-soft)] block"
          >
            Candy on Hand
          </label>
          <input
            id="pogo-candy-on-hand"
            aria-label="Candy on hand"
            type="number"
            min="0"
            step="1"
            value={candyOnHand}
            onChange={(e) => setCandyOnHand(Math.max(0, parseInt(e.target.value, 10) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Available species candy before evolving
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="pogo-candy-cost"
            className="text-xs font-semibold text-[var(--text-soft)] block"
          >
            Candy Cost per Evolution
          </label>
          <input
            id="pogo-candy-cost"
            aria-label="Candy cost per evolution"
            type="number"
            min="1"
            step="1"
            value={candyCost}
            onChange={(e) => setCandyCost(Math.max(1, parseInt(e.target.value, 10) || 12))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {[12, 25, 50, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCandyCost(preset)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-mono border transition-colors cursor-pointer ${
                  candyCost === preset
                    ? 'bg-[rgba(139,92,246,0.2)] border-[var(--primary)] text-[var(--text)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="pogo-event-multiplier"
            className="text-xs font-semibold text-[var(--text-soft)] block"
          >
            Event XP Multiplier
          </label>
          <input
            id="pogo-event-multiplier"
            aria-label="Event XP multiplier"
            type="number"
            min="0.5"
            step="0.5"
            value={eventMultiplier}
            onChange={(e) => setEventMultiplier(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {[1, 1.5, 2, 3].map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => setEventMultiplier(mult)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-mono border transition-colors cursor-pointer ${
                  eventMultiplier === mult
                    ? 'bg-[rgba(139,92,246,0.2)] border-[var(--primary)] text-[var(--text)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {mult}×
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="pogo-seconds-per-evo"
            className="text-xs font-semibold text-[var(--text-soft)] block"
          >
            Seconds per Evolution
          </label>
          <input
            id="pogo-seconds-per-evo"
            aria-label="Seconds per evolution"
            type="number"
            min="5"
            step="1"
            value={secondsPerEvolution}
            onChange={(e) => setSecondsPerEvolution(Math.max(1, parseFloat(e.target.value) || 30))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-lg font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Default 30s (60 evolutions per 30-min Lucky Egg)
          </span>
        </div>

        {/* Toggles */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-between gap-3">
          <label
            htmlFor="pogo-lucky-egg-toggle"
            className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${
              luckyEggActive
                ? 'bg-[rgba(139,92,246,0.14)] border-[var(--primary)] text-[var(--text)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
            }`}
          >
            <span className="text-xs font-semibold">Lucky Egg Active (2× XP)</span>
            <input
              id="pogo-lucky-egg-toggle"
              aria-label="Lucky Egg Active"
              type="checkbox"
              checked={luckyEggActive}
              onChange={(e) => setLuckyEggActive(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)] shrink-0 cursor-pointer"
            />
          </label>

          <label
            htmlFor="pogo-transfer-toggle"
            className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${
              transferOptimisation
                ? 'bg-[rgba(34,211,238,0.12)] border-[var(--accent)] text-[var(--text)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
            }`}
          >
            <span className="text-xs font-semibold">Transfer Evolved (+1 Candy each)</span>
            <input
              id="pogo-transfer-toggle"
              aria-label="Transfer optimisation toggle"
              type="checkbox"
              checked={transferOptimisation}
              onChange={(e) => setTransferOptimisation(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)] shrink-0 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Primary Total XP Highlight & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[rgba(139,92,246,0.12)] border border-[var(--primary)] rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--primary-light)]">
            <Sparkles className="w-4 h-4" />
            <span>Total Evolution XP</span>
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--text)] tabular-nums">
            {result.totalXp.toLocaleString()} XP
          </div>
          <p className="text-xs text-[var(--text-soft)] tabular-nums">
            {result.evolutions.toLocaleString()} evolutions × 500 XP
            {luckyEggActive ? ' × 2 (Lucky Egg)' : ' × 1 (No Egg)'}
            {eventMultiplier !== 1 ? ` × ${eventMultiplier} (Event)` : ''}
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">Evolutions Possible</span>
            <div className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">
              {result.evolutions.toLocaleString()}
            </div>
            <span className="text-[11px] text-[var(--muted)] block tabular-nums">
              {result.pokemonLeft} unevolved left
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">Candy Left</span>
            <div className="text-2xl font-extrabold font-mono text-cyan-400 tabular-nums">
              {result.candyLeft.toLocaleString()}
            </div>
            <span className="text-[11px] text-[var(--muted)] block tabular-nums">
              Net {result.netCandyCost} candy / evo
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">Per 30m Egg</span>
            <div className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums">
              {result.perEggSession.toLocaleString()}
            </div>
            <span className="text-[11px] text-[var(--muted)] block tabular-nums">
              At {secondsPerEvolution}s each
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
            <span className="text-[11px] font-medium text-[var(--muted)] block">Lucky Eggs Needed</span>
            <div className="text-2xl font-extrabold font-mono text-[var(--primary-light)] tabular-nums">
              {result.luckyEggsNeeded.toLocaleString()}
            </div>
            <span className="text-[11px] text-[var(--muted)] block tabular-nums">
              {result.minutesNeeded.toFixed(1)} min total
            </span>
          </div>
        </div>
      </div>

      {/* Iterative Candy Return Summary */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-soft)]">
        <div className="flex items-start gap-2.5">
          <ArrowRightLeft className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            Each evolution spends <strong className="text-[var(--text)] font-mono">{candyCost}</strong> candy and immediately returns{' '}
            <strong className="text-[var(--text)] font-mono">1</strong> candy
            {transferOptimisation
              ? ' plus 1 extra candy from transferring the evolved Pokémon (net cost: '
              : ' (net cost: '}
            <strong className="text-[var(--primary-light)] font-mono">{result.netCandyCost}</strong>
            {transferOptimisation ? ' candy).' : ' candy).'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)] shrink-0 tabular-nums">
          <Clock className="w-3.5 h-3.5" />
          <span>30 min = 1,800s window</span>
        </div>
      </div>
    </div>
  );
}
