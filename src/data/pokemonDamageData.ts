/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { POKEMON_TYPES, PokemonType } from './pokemonTypeChartData';
export { POKEMON_TYPES };
export type { PokemonType };
export type MoveCategory = 'physical' | 'special';
export type DamageWeather = 'none' | 'sun' | 'rain';
export type StabMultiplier = 1.0 | 1.5 | 2.0;
export type EffectivenessMultiplier = 0 | 0.25 | 0.5 | 1 | 2 | 4;

export interface DamageCalculatorInput {
  level: number;
  power: number;
  category: MoveCategory;
  moveType: PokemonType;
  attackerStat: number;
  defenderStat: number;
  defenderMaxHp: number;
  stabMultiplier: StabMultiplier;
  effectiveness: EffectivenessMultiplier;
  isCrit: boolean;
  weather: DamageWeather;
  isSpread: boolean;
  isBurned: boolean;
  hasGutsOrFacade: boolean;
}

export interface DamageRollResult {
  rollFactor: number;
  rollPercentLabel: string;
  damage: number;
  percentOfMaxHp: number;
  isOhko: boolean;
}

export interface DamageCalculatorResult {
  level: number;
  power: number;
  attackerStat: number;
  defenderStat: number;
  defenderMaxHp: number;
  baseDamage: number;
  spreadMultiplier: number;
  weatherMultiplier: number;
  critMultiplier: number;
  stabMultiplier: StabMultiplier;
  effectivenessMultiplier: EffectivenessMultiplier;
  burnMultiplier: number;
  rolls: DamageRollResult[];
  minDamage: number;
  maxDamage: number;
  minPercentHp: number;
  maxPercentHp: number;
  ohkoCount: number;
  ohkoChancePercent: number;
  minHitsToKo: number | null;
  maxHitsToKo: number | null;
  koSummary: string;
}

export const DEFAULT_DAMAGE_INPUT: DamageCalculatorInput = {
  level: 50,
  power: 80,
  category: 'physical',
  moveType: 'Fire',
  attackerStat: 150,
  defenderStat: 100,
  defenderMaxHp: 175,
  stabMultiplier: 1.5,
  effectiveness: 1,
  isCrit: false,
  weather: 'none',
  isSpread: false,
  isBurned: false,
  hasGutsOrFacade: false
};

export function clampDamageInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function getWeatherMultiplier(weather: DamageWeather, moveType: PokemonType): number {
  if (weather === 'sun') {
    if (moveType === 'Fire') return 1.5;
    if (moveType === 'Water') return 0.5;
  } else if (weather === 'rain') {
    if (moveType === 'Water') return 1.5;
    if (moveType === 'Fire') return 0.5;
  }
  return 1.0;
}

export function calculatePokemonDamage(input: DamageCalculatorInput): DamageCalculatorResult {
  const level = clampDamageInt(input.level, 1, 100);
  const power = Math.max(1, Math.round(Number.isFinite(input.power) ? input.power : 1));
  const attackerStat = Math.max(1, Math.round(Number.isFinite(input.attackerStat) ? input.attackerStat : 1));
  const defenderStat = Math.max(1, Math.round(Number.isFinite(input.defenderStat) ? input.defenderStat : 1));
  const defenderMaxHp = Math.max(1, Math.round(Number.isFinite(input.defenderMaxHp) ? input.defenderMaxHp : 1));

  // Gen 5–9 Base Damage:
  // base = floor( floor( floor(2 * Level / 5 + 2) * Power * Atk / Def ) / 50 ) + 2
  const levelFactor = Math.floor((2 * level) / 5 + 2);
  const numerator = Math.floor((levelFactor * power * attackerStat) / defenderStat);
  const baseDamage = Math.floor(numerator / 50) + 2;

  // Smogon modifier order:
  // 1. Spread -> 2. Weather -> 3. Critical -> 4. Random -> 5. STAB -> 6. Type -> 7. Burn -> 8. Final floor
  const spreadMultiplier = input.isSpread ? 0.75 : 1.0;
  const weatherMultiplier = getWeatherMultiplier(input.weather, input.moveType);
  const critMultiplier = input.isCrit ? 1.5 : 1.0;
  const stabMultiplier = input.stabMultiplier;
  const effectivenessMultiplier = input.effectiveness;
  const burnMultiplier =
    input.category === 'physical' && input.isBurned && !input.hasGutsOrFacade ? 0.5 : 1.0;

  const rolls: DamageRollResult[] = [];
  for (let i = 0; i < 16; i += 1) {
    const rollFactor = (85 + i) / 100;
    const raw =
      baseDamage *
      spreadMultiplier *
      weatherMultiplier *
      critMultiplier *
      rollFactor *
      stabMultiplier *
      effectivenessMultiplier *
      burnMultiplier;

    const damage =
      effectivenessMultiplier === 0
        ? 0
        : Math.max(1, Math.floor(Number(raw.toFixed(9))));

    rolls.push({
      rollFactor,
      rollPercentLabel: `${85 + i}%`,
      damage,
      percentOfMaxHp: (damage / defenderMaxHp) * 100,
      isOhko: damage >= defenderMaxHp
    });
  }

  const minDamage = rolls[0].damage;
  const maxDamage = rolls[15].damage;
  const minPercentHp = rolls[0].percentOfMaxHp;
  const maxPercentHp = rolls[15].percentOfMaxHp;

  const ohkoCount = rolls.filter((r) => r.isOhko).length;
  const ohkoChancePercent = (ohkoCount / 16) * 100;

  const minHitsToKo = maxDamage > 0 ? Math.ceil(defenderMaxHp / maxDamage) : null;
  const maxHitsToKo = minDamage > 0 ? Math.ceil(defenderMaxHp / minDamage) : null;

  let koSummary = 'No Effect (0× Immune)';
  if (effectivenessMultiplier > 0 && minHitsToKo !== null && maxHitsToKo !== null) {
    if (minDamage >= defenderMaxHp) {
      koSummary = 'Guaranteed OHKO (100% of rolls)';
    } else if (maxDamage >= defenderMaxHp) {
      koSummary = `Possible OHKO (${ohkoCount}/16 rolls · ${ohkoChancePercent.toFixed(1)}%) — Guaranteed ${maxHitsToKo}HKO`;
    } else if (minHitsToKo === maxHitsToKo) {
      koSummary = `Guaranteed ${minHitsToKo}HKO`;
    } else {
      koSummary = `Possible ${minHitsToKo}HKO – Guaranteed ${maxHitsToKo}HKO`;
    }
  }

  return {
    level,
    power,
    attackerStat,
    defenderStat,
    defenderMaxHp,
    baseDamage,
    spreadMultiplier,
    weatherMultiplier,
    critMultiplier,
    stabMultiplier,
    effectivenessMultiplier,
    burnMultiplier,
    rolls,
    minDamage,
    maxDamage,
    minPercentHp,
    maxPercentHp,
    ohkoCount,
    ohkoChancePercent,
    minHitsToKo,
    maxHitsToKo,
    koSummary
  };
}
