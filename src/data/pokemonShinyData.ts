/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const BASE_SHINY_DENOMINATOR = 4096;

export type ShinyMethod = 'wild' | 'masuda';

export interface ShinyMethodOption {
  id: ShinyMethod;
  label: string;
  description: string;
  noCharmRolls: number;
  withCharmRolls: number;
}

export const SHINY_METHODS: ShinyMethodOption[] = [
  {
    id: 'wild',
    label: 'Wild Encounter',
    description: 'Standard Gen 6–9 full-odds encounter (1 roll base, 3 rolls with Shiny Charm)',
    noCharmRolls: 1,
    withCharmRolls: 3
  },
  {
    id: 'masuda',
    label: 'Masuda Method',
    description: 'Cross-language breeding eggs (6 rolls base, 8 rolls with Shiny Charm)',
    noCharmRolls: 6,
    withCharmRolls: 8
  }
];

export interface ShinyOddsResult {
  method: ShinyMethod;
  methodLabel: string;
  hasShinyCharm: boolean;
  rolls: number;
  perEncounterProbability: number;
  perEncounterPercent: number;
  oddsDenominator: number;
  encounters50: number;
  encounters90: number;
  atMeanOddsPercent: number;
}

export function getShinyRolls(method: ShinyMethod, hasShinyCharm: boolean): number {
  if (method === 'masuda') {
    return hasShinyCharm ? 8 : 6;
  }
  return hasShinyCharm ? 3 : 1;
}

export function getPerEncounterShinyProbability(rolls: number): number {
  const safeRolls = Math.max(1, Math.floor(rolls));
  return 1 - Math.pow((BASE_SHINY_DENOMINATOR - 1) / BASE_SHINY_DENOMINATOR, safeRolls);
}

export function getEncountersForConfidence(
  perEncounterProbability: number,
  confidence: number
): number {
  if (perEncounterProbability <= 0) return Infinity;
  if (perEncounterProbability >= 1) return 1;
  return Math.ceil(Math.log(1 - confidence) / Math.log(1 - perEncounterProbability));
}

export function getCumulativeShinyProbability(
  perEncounterProbability: number,
  encounters: number
): number {
  const n = Math.max(0, Math.floor(encounters));
  if (n === 0) return 0;
  return 1 - Math.pow(1 - perEncounterProbability, n);
}

export function calculateShinyOdds(
  method: ShinyMethod,
  hasShinyCharm: boolean
): ShinyOddsResult {
  const rolls = getShinyRolls(method, hasShinyCharm);
  const p = getPerEncounterShinyProbability(rolls);
  const oddsDenominator = 1 / p;
  const meanEncounters = Math.round(oddsDenominator);

  return {
    method,
    methodLabel: method === 'masuda' ? 'Masuda Method' : 'Wild Encounter',
    hasShinyCharm,
    rolls,
    perEncounterProbability: p,
    perEncounterPercent: p * 100,
    oddsDenominator,
    encounters50: getEncountersForConfidence(p, 0.5),
    encounters90: getEncountersForConfidence(p, 0.9),
    atMeanOddsPercent: getCumulativeShinyProbability(p, meanEncounters) * 100
  };
}
