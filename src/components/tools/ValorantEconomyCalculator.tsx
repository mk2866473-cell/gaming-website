/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Info,
  RotateCcw,
  Shield,
  Target,
  TrendingDown,
  Users,
  XCircle,
} from 'lucide-react';

export type LossStreakTier = 0 | 1 | 2 | 3;
export type RoundScenario = 'win' | 'lose';
export type BuyRecommendationTier = 'Full Buy' | 'Half Buy' | 'Force' | 'Eco';

export const VALORANT_MAX_CREDITS = 9000;
export const VALORANT_WIN_REWARD = 3000;
export const VALORANT_KILL_REWARD = 200;
export const VALORANT_PLANT_REWARD = 300;
export const VALORANT_FULL_BUY_GUIDELINE = 3900;
export const VALORANT_HALF_BUY_GUIDELINE = 2600;
export const VALORANT_FORCE_GUIDELINE = 1900;

export const LOSS_BONUS_BY_STREAK: Record<LossStreakTier, number> = {
  0: 1900, // 1st loss
  1: 2400, // 2nd consecutive loss
  2: 2900, // 3rd consecutive loss
  3: 2900, // 3rd+ consecutive loss (capped at 2,900)
};

export interface BuyRecommendationDetails {
  tier: BuyRecommendationTier;
  summary: string;
  exampleLoadout: string;
  badgeClass: string;
}

export interface ValorantEconomyInput {
  currentCredits: number;
  lossStreak: LossStreakTier;
  expectedKills: number;
  plantedSpike: boolean;
  scenario: RoundScenario;
}

export interface ValorantEconomyResult {
  currentCreditsUsed: number;
  lossStreakUsed: LossStreakTier;
  expectedKillsUsed: number;
  plantedSpike: boolean;
  scenario: RoundScenario;
  killBonus: number;
  plantBonus: number;
  winBaseReward: number;
  lossBonusReward: number;
  nextCreditsIfWin: number;
  nextCreditsIfLose: number;
  winCappedAtMax: boolean;
  loseCappedAtMax: boolean;
  selectedNextCredits: number;
  currentBuyRecommendation: BuyRecommendationDetails;
  nextBuyIfWin: BuyRecommendationDetails;
  nextBuyIfLose: BuyRecommendationDetails;
  canFullBuyAfterEcoOnWin: boolean;
  canFullBuyAfterEcoOnLose: boolean;
  shortfallOnEcoLose: number;
  shortfallOnEcoWin: number;
  maxSafeEcoSpendToFullBuyOnLoss: number;
}

export interface TeamEconomySummary {
  creditsUsed: number[];
  totalCredits: number;
  averageCredits: number;
  fullBuyCount: number;
  playerRecommendations: BuyRecommendationDetails[];
  nextRoundWinAverage: number;
  nextRoundLoseAverage: number;
  nextRoundFullBuyCountWin: number;
  nextRoundFullBuyCountLose: number;
}

export interface LossProjectionRound {
  roundOffset: 1 | 2 | 3;
  startingCredits: number;
  streakTierUsed: LossStreakTier;
  lossNumberLabel: string;
  lossBonus: number;
  extraBonus: number;
  rawCredits: number;
  endingCredits: number;
  cappedAtMax: boolean;
  buyRecommendation: BuyRecommendationDetails;
  canFullBuy: boolean;
}

function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function getLossBonusForStreak(lossStreak: LossStreakTier): number {
  return LOSS_BONUS_BY_STREAK[lossStreak];
}

export function getBuyRecommendation(credits: number): BuyRecommendationDetails {
  const safeCredits = clampNumber(Math.round(credits), 0, VALORANT_MAX_CREDITS, 0);

  if (safeCredits >= VALORANT_FULL_BUY_GUIDELINE) {
    return {
      tier: 'Full Buy',
      summary: 'Enough for a main rifle + heavy shields (guideline ≥ 3,900).',
      exampleLoadout: 'Vandal / Phantom (2,900) + Heavy Shields (1,000) + leftover abilities',
      badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    };
  }

  if (safeCredits >= VALORANT_HALF_BUY_GUIDELINE) {
    return {
      tier: 'Half Buy',
      summary: 'Mid-tier weapons while keeping bank toward next round (guideline 2,600–3,899).',
      exampleLoadout: 'Spectre / Bulldog / Sheriff + Light Shields while protecting next round',
      badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    };
  }

  if (safeCredits >= VALORANT_FORCE_GUIDELINE) {
    return {
      tier: 'Force',
      summary: 'Tight aggressive buy if round momentum matters (guideline 1,900–2,599).',
      exampleLoadout: 'Sheriff / Stinger / Marshal + Light Shields or partial utility',
      badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    };
  }

  return {
    tier: 'Eco',
    summary: 'Low bank — saving helps secure a Full Buy next round (guideline < 1,900).',
    exampleLoadout: 'Classic / Frenzy or minimal abilities to preserve credits',
    badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  };
}

export function calculateValorantEconomy(input: ValorantEconomyInput): ValorantEconomyResult {
  const currentCreditsUsed = Math.round(
    clampNumber(input.currentCredits, 0, VALORANT_MAX_CREDITS, 0)
  );
  const lossStreakUsed: LossStreakTier =
    input.lossStreak <= 0 ? 0 : input.lossStreak === 1 ? 1 : input.lossStreak === 2 ? 2 : 3;
  const expectedKillsUsed = Math.round(clampNumber(input.expectedKills, 0, 5, 0));
  const plantedSpike = Boolean(input.plantedSpike);
  const scenario: RoundScenario = input.scenario === 'lose' ? 'lose' : 'win';

  const killBonus = expectedKillsUsed * VALORANT_KILL_REWARD;
  const plantBonus = plantedSpike ? VALORANT_PLANT_REWARD : 0;
  const winBaseReward = VALORANT_WIN_REWARD;
  const lossBonusReward = getLossBonusForStreak(lossStreakUsed);

  const rawWin = currentCreditsUsed + winBaseReward + killBonus + plantBonus;
  const rawLose = currentCreditsUsed + lossBonusReward + killBonus + plantBonus;

  const nextCreditsIfWin = Math.min(VALORANT_MAX_CREDITS, rawWin);
  const nextCreditsIfLose = Math.min(VALORANT_MAX_CREDITS, rawLose);

  const winCappedAtMax = rawWin > VALORANT_MAX_CREDITS;
  const loseCappedAtMax = rawLose > VALORANT_MAX_CREDITS;

  const selectedNextCredits = scenario === 'win' ? nextCreditsIfWin : nextCreditsIfLose;

  const canFullBuyAfterEcoOnWin = nextCreditsIfWin >= VALORANT_FULL_BUY_GUIDELINE;
  const canFullBuyAfterEcoOnLose = nextCreditsIfLose >= VALORANT_FULL_BUY_GUIDELINE;

  const shortfallOnEcoWin = Math.max(0, VALORANT_FULL_BUY_GUIDELINE - nextCreditsIfWin);
  const shortfallOnEcoLose = Math.max(0, VALORANT_FULL_BUY_GUIDELINE - nextCreditsIfLose);

  const maxSafeEcoSpendToFullBuyOnLoss = Math.max(
    0,
    Math.min(currentCreditsUsed, rawLose - VALORANT_FULL_BUY_GUIDELINE)
  );

  return {
    currentCreditsUsed,
    lossStreakUsed,
    expectedKillsUsed,
    plantedSpike,
    scenario,
    killBonus,
    plantBonus,
    winBaseReward,
    lossBonusReward,
    nextCreditsIfWin,
    nextCreditsIfLose,
    winCappedAtMax,
    loseCappedAtMax,
    selectedNextCredits,
    currentBuyRecommendation: getBuyRecommendation(currentCreditsUsed),
    nextBuyIfWin: getBuyRecommendation(nextCreditsIfWin),
    nextBuyIfLose: getBuyRecommendation(nextCreditsIfLose),
    canFullBuyAfterEcoOnWin,
    canFullBuyAfterEcoOnLose,
    shortfallOnEcoLose,
    shortfallOnEcoWin,
    maxSafeEcoSpendToFullBuyOnLoss,
  };
}

export function calculateTeamSummary(
  teamCredits: number[],
  lossStreak: LossStreakTier,
  plantedSpike: boolean
): TeamEconomySummary {
  const normalized = Array.from({ length: 5 }, (_, idx) =>
    Math.round(clampNumber(teamCredits[idx] ?? 0, 0, VALORANT_MAX_CREDITS, 0))
  );

  const totalCredits = normalized.reduce((sum, c) => sum + c, 0);
  const averageCredits = totalCredits / 5;
  const fullBuyCount = normalized.filter((c) => c >= VALORANT_FULL_BUY_GUIDELINE).length;
  const playerRecommendations = normalized.map((c) => getBuyRecommendation(c));

  const plantBonus = plantedSpike ? VALORANT_PLANT_REWARD : 0;
  const lossBonus = getLossBonusForStreak(lossStreak);

  const nextWinList = normalized.map((c) =>
    Math.min(VALORANT_MAX_CREDITS, c + VALORANT_WIN_REWARD + plantBonus)
  );
  const nextLoseList = normalized.map((c) =>
    Math.min(VALORANT_MAX_CREDITS, c + lossBonus + plantBonus)
  );

  return {
    creditsUsed: normalized,
    totalCredits,
    averageCredits,
    fullBuyCount,
    playerRecommendations,
    nextRoundWinAverage: nextWinList.reduce((sum, c) => sum + c, 0) / 5,
    nextRoundLoseAverage: nextLoseList.reduce((sum, c) => sum + c, 0) / 5,
    nextRoundFullBuyCountWin: nextWinList.filter((c) => c >= VALORANT_FULL_BUY_GUIDELINE).length,
    nextRoundFullBuyCountLose: nextLoseList.filter((c) => c >= VALORANT_FULL_BUY_GUIDELINE).length,
  };
}

export function projectNextThreeLosses(input: {
  currentCredits: number;
  lossStreak: LossStreakTier;
  expectedKills: number;
  plantedSpike: boolean;
}): LossProjectionRound[] {
  const startCredits = Math.round(
    clampNumber(input.currentCredits, 0, VALORANT_MAX_CREDITS, 0)
  );
  const baseStreak: LossStreakTier =
    input.lossStreak <= 0 ? 0 : input.lossStreak === 1 ? 1 : input.lossStreak === 2 ? 2 : 3;
  const killsUsed = Math.round(clampNumber(input.expectedKills, 0, 5, 0));
  const round1ExtraBonus =
    killsUsed * VALORANT_KILL_REWARD + (input.plantedSpike ? VALORANT_PLANT_REWARD : 0);

  const rounds: LossProjectionRound[] = [];
  let runningCredits = startCredits;

  ([1, 2, 3] as const).forEach((roundOffset) => {
    const streakTierUsed = Math.min(3, baseStreak + (roundOffset - 1)) as LossStreakTier;
    const lossBonus = getLossBonusForStreak(streakTierUsed);
    const lossNumberLabel =
      streakTierUsed === 0 ? '1st loss' : streakTierUsed === 1 ? '2nd loss' : '3rd+ loss';
    const extraBonus = roundOffset === 1 ? round1ExtraBonus : 0;
    const rawCredits = runningCredits + lossBonus + extraBonus;
    const endingCredits = Math.min(VALORANT_MAX_CREDITS, rawCredits);

    rounds.push({
      roundOffset,
      startingCredits: runningCredits,
      streakTierUsed,
      lossNumberLabel,
      lossBonus,
      extraBonus,
      rawCredits,
      endingCredits,
      cappedAtMax: rawCredits > VALORANT_MAX_CREDITS,
      buyRecommendation: getBuyRecommendation(endingCredits),
      canFullBuy: endingCredits >= VALORANT_FULL_BUY_GUIDELINE,
    });

    runningCredits = endingCredits;
  });

  return rounds;
}

const LOSS_STREAK_OPTIONS: Array<{
  value: LossStreakTier;
  shortLabel: string;
  lossNumberLabel: string;
  bonus: number;
}> = [
  { value: 0, shortLabel: '0', lossNumberLabel: '1st loss', bonus: 1900 },
  { value: 1, shortLabel: '1', lossNumberLabel: '2nd loss', bonus: 2400 },
  { value: 2, shortLabel: '2', lossNumberLabel: '3rd loss', bonus: 2900 },
  { value: 3, shortLabel: '3+', lossNumberLabel: '3rd+ loss', bonus: 2900 },
];

const QUICK_CREDIT_PRESETS = [800, 1900, 2400, 3900, 5200];

const DEFAULT_TEAM_CREDITS = [2400, 3100, 4150, 1850, 3900];

function formatCredits(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

export default function ValorantEconomyCalculator() {
  const [currentCredits, setCurrentCredits] = useState<number>(2100);
  const [lossStreak, setLossStreak] = useState<LossStreakTier>(0);
  const [expectedKills, setExpectedKills] = useState<number>(1);
  const [plantedSpike, setPlantedSpike] = useState<boolean>(false);
  const [scenario, setScenario] = useState<RoundScenario>('lose');
  const [teamCredits, setTeamCredits] = useState<number[]>(DEFAULT_TEAM_CREDITS);

  const result = useMemo(
    () =>
      calculateValorantEconomy({
        currentCredits,
        lossStreak,
        expectedKills,
        plantedSpike,
        scenario,
      }),
    [currentCredits, lossStreak, expectedKills, plantedSpike, scenario]
  );

  const teamSummary = useMemo(
    () => calculateTeamSummary(teamCredits, lossStreak, plantedSpike),
    [teamCredits, lossStreak, plantedSpike]
  );

  const threeRoundLossProjection = useMemo(
    () =>
      projectNextThreeLosses({
        currentCredits,
        lossStreak,
        expectedKills,
        plantedSpike,
      }),
    [currentCredits, lossStreak, expectedKills, plantedSpike]
  );

  const creditsOutOfRange =
    !Number.isFinite(currentCredits) || currentCredits < 0 || currentCredits > VALORANT_MAX_CREDITS;
  const killsOutOfRange =
    !Number.isFinite(expectedKills) || expectedKills < 0 || expectedKills > 5;

  const handleCreditsChange = (raw: string) => {
    if (raw.trim() === '') {
      setCurrentCredits(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      setCurrentCredits(0);
      return;
    }
    setCurrentCredits(parsed);
  };

  const handleCreditsBlur = () => {
    setCurrentCredits((prev) => Math.round(clampNumber(prev, 0, VALORANT_MAX_CREDITS, 0)));
  };

  const handleKillsChange = (raw: string) => {
    if (raw.trim() === '') {
      setExpectedKills(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      setExpectedKills(0);
      return;
    }
    setExpectedKills(parsed);
  };

  const handleKillsBlur = () => {
    setExpectedKills((prev) => Math.round(clampNumber(prev, 0, 5, 0)));
  };

  const handleTeamCreditChange = (index: number, raw: string) => {
    if (raw.trim() === '') {
      setTeamCredits((prev) => prev.map((val, idx) => (idx === index ? 0 : val)));
      return;
    }
    const parsed = Number(raw);
    setTeamCredits((prev) =>
      prev.map((val, idx) => (idx === index ? (Number.isFinite(parsed) ? parsed : 0) : val))
    );
  };

  const handleTeamCreditBlur = (index: number) => {
    setTeamCredits((prev) =>
      prev.map((val, idx) =>
        idx === index ? Math.round(clampNumber(val, 0, VALORANT_MAX_CREDITS, 0)) : val
      )
    );
  };

  const handleReset = () => {
    setCurrentCredits(2100);
    setLossStreak(0);
    setExpectedKills(1);
    setPlantedSpike(false);
    setScenario('lose');
    setTeamCredits(DEFAULT_TEAM_CREDITS);
  };

  return (
    <div className="space-y-6">
      {/* Input Panel + Next-Round Outcome Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Player Inputs */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Coins className="w-5 h-5 text-[var(--primary-light)]" />
                Round &amp; Bank Inputs
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Standard Valorant credit rules (9,000 cap).
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Current Credits */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="val-current-credits"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Current Credits (0 – 9,000)
              </label>
              <span className="text-xs text-[var(--muted)]">
                Max bank: {formatCredits(VALORANT_MAX_CREDITS)}
              </span>
            </div>
            <input
              id="val-current-credits"
              type="number"
              min={0}
              max={9000}
              step={50}
              value={currentCredits}
              onChange={(e) => handleCreditsChange(e.target.value)}
              onBlur={handleCreditsBlur}
              className="field w-full min-h-[42px]"
            />
            {creditsOutOfRange && (
              <p className="mt-1.5 text-xs text-amber-300 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Clamped to 0 – 9,000 credits in calculations ({formatCredits(result.currentCreditsUsed)} used).
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_CREDIT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCurrentCredits(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    currentCredits === preset
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary-light)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {formatCredits(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Loss Streak */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Prior Loss Streak (0 – 3+)
              </span>
              <span className="text-xs text-[var(--muted)]">
                Next loss pays +{formatCredits(result.lossBonusReward)}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LOSS_STREAK_OPTIONS.map((opt) => {
                const active = lossStreak === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLossStreak(opt.value)}
                    aria-pressed={active}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="text-sm font-semibold">Streak {opt.shortLabel}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {opt.lossNumberLabel}: +{formatCredits(opt.bonus)}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              Prior consecutive losses before this round: 0 pays 1,900 on loss, 1 pays 2,400, and 2 or 3+ pays 2,900.
            </p>
          </div>

          {/* Expected Kills + Spike Plant */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="val-expected-kills"
                className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
              >
                Expected Kills (+200 each)
              </label>
              <input
                id="val-expected-kills"
                type="number"
                min={0}
                max={5}
                step={1}
                value={expectedKills}
                onChange={(e) => handleKillsChange(e.target.value)}
                onBlur={handleKillsBlur}
                className="field w-full min-h-[42px]"
              />
              <div className="mt-2 flex gap-1.5">
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setExpectedKills(k)}
                    className={`flex-1 rounded-md border py-1 text-xs font-medium transition-colors ${
                      expectedKills === k
                        ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary-light)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
              {killsOutOfRange && (
                <p className="mt-1 text-xs text-amber-300">
                  Clamped to 0–5 kills per standard round ({result.expectedKillsUsed} used).
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-[var(--text-soft)] mb-1.5">
                Spike Plant Bonus (+300 team)
              </span>
              <button
                type="button"
                onClick={() => setPlantedSpike((prev) => !prev)}
                aria-pressed={plantedSpike}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  plantedSpike
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {plantedSpike ? 'Spike Planted (+300)' : 'No Spike Plant (+0)'}
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded border ${
                      plantedSpike
                        ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                    }`}
                  >
                    {plantedSpike ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Grants +300 credits to every player on the planting team.
                </p>
              </button>
            </div>
          </div>

          {/* Win / Lose Scenario Focus */}
          <div>
            <span className="block text-sm font-medium text-[var(--text-soft)] mb-1.5">
              Round Scenario Focus (Both shown on right)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setScenario('win')}
                aria-pressed={scenario === 'win'}
                className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  scenario === 'win'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                }`}
              >
                Round Win (+3,000)
              </button>
              <button
                type="button"
                onClick={() => setScenario('lose')}
                aria-pressed={scenario === 'lose'}
                className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  scenario === 'lose'
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                }`}
              >
                Round Loss (+{formatCredits(result.lossBonusReward)})
              </button>
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Target className="w-5 h-5 text-[var(--accent)]" />
                Next-Round Credits &amp; Buy Call
              </h2>
              <span className="text-[11px] font-medium text-[var(--muted)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md">
                Buy thresholds are guidelines, not official rules
              </span>
            </div>

            {/* Win vs Lose Side-by-Side Projection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* If Win */}
              <div
                className={`rounded-xl border p-4 transition-colors ${
                  scenario === 'win'
                    ? 'border-emerald-500/60 bg-emerald-500/10'
                    : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                    Next Round if Win
                  </span>
                  {scenario === 'win' && (
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      Selected
                    </span>
                  )}
                </div>
                <div className="mt-2 text-3xl font-bold text-[var(--text)] tabular-nums">
                  {formatCredits(result.nextCreditsIfWin)}
                  <span className="text-sm font-normal text-[var(--muted)] ml-1">cr</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${result.nextBuyIfWin.badgeClass}`}
                  >
                    {result.nextBuyIfWin.tier}
                  </span>
                  {result.winCappedAtMax && (
                    <span className="text-[11px] text-amber-300">Capped at 9,000</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-[var(--muted)] tabular-nums">
                  {formatCredits(result.currentCreditsUsed)} + 3,000 win
                  {result.killBonus > 0 ? ` + ${formatCredits(result.killBonus)} kills` : ''}
                  {result.plantBonus > 0 ? ' + 300 plant' : ''}
                </p>
              </div>

              {/* If Lose */}
              <div
                className={`rounded-xl border p-4 transition-colors ${
                  scenario === 'lose'
                    ? 'border-rose-500/60 bg-rose-500/10'
                    : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-rose-300">
                    Next Round if Lose
                  </span>
                  {scenario === 'lose' && (
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                      Selected
                    </span>
                  )}
                </div>
                <div className="mt-2 text-3xl font-bold text-[var(--text)] tabular-nums">
                  {formatCredits(result.nextCreditsIfLose)}
                  <span className="text-sm font-normal text-[var(--muted)] ml-1">cr</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${result.nextBuyIfLose.badgeClass}`}
                  >
                    {result.nextBuyIfLose.tier}
                  </span>
                  {result.loseCappedAtMax && (
                    <span className="text-[11px] text-amber-300">Capped at 9,000</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-[var(--muted)] tabular-nums">
                  {formatCredits(result.currentCreditsUsed)} + {formatCredits(result.lossBonusReward)} loss
                  {result.killBonus > 0 ? ` + ${formatCredits(result.killBonus)} kills` : ''}
                  {result.plantBonus > 0 ? ' + 300 plant' : ''}
                </p>
              </div>
            </div>

            {/* Recommended Buy for Current Credits */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[var(--primary-light)]" />
                  <span className="text-sm font-semibold text-[var(--text)]">
                    Recommended Buy Now ({formatCredits(result.currentCreditsUsed)} cr)
                  </span>
                </div>
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${result.currentBuyRecommendation.badgeClass}`}
                >
                  {result.currentBuyRecommendation.tier} (Guideline)
                </span>
              </div>
              <p className="text-xs text-[var(--text-soft)]">
                {result.currentBuyRecommendation.summary}
              </p>
              <p className="text-xs text-[var(--muted)]">
                Example loadout: {result.currentBuyRecommendation.exampleLoadout}
              </p>
            </div>

            {/* Full-Buy After Eco Check */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  Can You Full-Buy Next Round After an Eco?
                </h3>
                <span className="text-xs text-[var(--muted)]">
                  Target: ≥ 3,900 cr (guideline)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 flex items-start gap-2.5">
                  {result.canFullBuyAfterEcoOnWin ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[var(--text)]">
                      After Eco + Win:{' '}
                      {result.canFullBuyAfterEcoOnWin ? 'Yes, Full Buy' : 'No (Short)'}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {result.canFullBuyAfterEcoOnWin
                        ? `${formatCredits(result.nextCreditsIfWin)} cr reaches ≥ 3,900.`
                        : `At ${formatCredits(result.nextCreditsIfWin)} cr (${formatCredits(result.shortfallOnEcoWin)} short).`}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 flex items-start gap-2.5">
                  {result.canFullBuyAfterEcoOnLose ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[var(--text)]">
                      After Eco + Loss:{' '}
                      {result.canFullBuyAfterEcoOnLose ? 'Yes, Guaranteed' : 'No (Short)'}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {result.canFullBuyAfterEcoOnLose
                        ? `${formatCredits(result.nextCreditsIfLose)} cr guarantees ≥ 3,900.`
                        : `At ${formatCredits(result.nextCreditsIfLose)} cr (${formatCredits(result.shortfallOnEcoLose)} short).`}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[var(--text-soft)]">
                {result.maxSafeEcoSpendToFullBuyOnLoss > 0 ? (
                  <>
                    Max safe spend this round to still hit 3,900 on a loss:{' '}
                    <strong className="text-[var(--text)]">
                      {formatCredits(result.maxSafeEcoSpendToFullBuyOnLoss)} cr
                    </strong>{' '}
                    (leaves{' '}
                    {formatCredits(result.currentCreditsUsed - result.maxSafeEcoSpendToFullBuyOnLoss)}{' '}
                    cr banked).
                  </>
                ) : (
                  <>
                    Saving all {formatCredits(result.currentCreditsUsed)} cr gives your best chance at
                    reaching 3,900+ next round.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 3-Round Loss Projection */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-300" />
              Next 3 Rounds Projection (Assuming Consecutive Losses)
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Assumes 0 spend (full save) across all 3 rounds and the 9,000 credit cap. Round +1 includes your selected kills &amp; plant; Rounds +2 and +3 add base loss bonuses only.
            </p>
          </div>
          <span className="text-[11px] font-medium text-[var(--muted)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md">
            Full Buy guideline: ≥ 3,900 cr
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {threeRoundLossProjection.map((step) => (
            <div
              key={step.roundOffset}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                  Round +{step.roundOffset} ({step.lossNumberLabel})
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${step.buyRecommendation.badgeClass}`}
                >
                  {step.buyRecommendation.tier}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <div className="text-2xl font-bold text-[var(--text)] tabular-nums">
                  {formatCredits(step.endingCredits)}{' '}
                  <span className="text-xs font-normal text-[var(--muted)]">cr</span>
                </div>
                {step.cappedAtMax && (
                  <span className="text-[11px] font-medium text-amber-300">
                    Max 9,000 cap
                  </span>
                )}
              </div>

              <div className="text-xs text-[var(--muted)] tabular-nums">
                {formatCredits(step.startingCredits)} start + {formatCredits(step.lossBonus)} loss
                {step.extraBonus > 0 ? ` + ${formatCredits(step.extraBonus)} kills/plant` : ''}
              </div>

              <div className="pt-1 border-t border-[var(--border)] flex items-center gap-1.5 text-xs">
                {step.canFullBuy ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300 font-medium">
                      Full Buy ready (≥ 3,900)
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span className="text-[var(--muted)]">
                      {formatCredits(VALORANT_FULL_BUY_GUIDELINE - step.endingCredits)} cr short of 3,900
                    </span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Buy Guidelines Reference Strip */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
            <Info className="w-4 h-4 text-[var(--primary-light)]" />
            Buy Tier Thresholds (Practical Guidelines — Not Official Rules)
          </h3>
          <span className="text-xs text-[var(--muted)]">
            Adjust for agent abilities &amp; leftover weapons
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
            <div className="text-xs font-semibold text-emerald-300">Full Buy (≥ 3,900 cr)</div>
            <p className="text-xs text-[var(--muted)] mt-1">
              Guideline for Rifle (2,900) + Heavy Shields (1,000); ~4,300+ covers full agent utility.
            </p>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5">
            <div className="text-xs font-semibold text-sky-300">Half Buy (2,600 – 3,899 cr)</div>
            <p className="text-xs text-[var(--muted)] mt-1">
              SMG, Bulldog, or Sheriff + Light Shields while banking enough for a full buy next round.
            </p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
            <div className="text-xs font-semibold text-amber-300">Force (1,900 – 2,599 cr)</div>
            <p className="text-xs text-[var(--muted)] mt-1">
              Aggressive low-bank buy used to contest bonus rounds or deny enemy momentum.
            </p>
          </div>
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5">
            <div className="text-xs font-semibold text-rose-300">Eco (&lt; 1,900 cr)</div>
            <p className="text-xs text-[var(--muted)] mt-1">
              Save round with Classic or minimal spend so the team can full buy together next round.
            </p>
          </div>
        </div>
      </section>

      {/* 5-Player Team View */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--primary-light)]" />
              5-Player Team Economy View
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Enter all 5 players&apos; current credits to check team average and full-buy readiness (≥ 3,900 cr guideline).
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                setTeamCredits((prev) => [
                  clampNumber(Math.round(currentCredits), 0, 9000, 0),
                  ...prev.slice(1),
                ])
              }
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:border-[var(--primary)]/50"
            >
              Sync Player 1
            </button>
            <button
              type="button"
              onClick={() => setTeamCredits([800, 800, 800, 800, 800])}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:border-[var(--primary)]/50"
            >
              Pistol (800)
            </button>
            <button
              type="button"
              onClick={() => setTeamCredits([4200, 3950, 4500, 3400, 4100])}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:border-[var(--primary)]/50"
            >
              Full Buy Mix
            </button>
          </div>
        </div>

        {/* Team Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <div className="text-xs text-[var(--muted)]">Team Average Credits</div>
            <div className="text-xl sm:text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
              {formatCredits(teamSummary.averageCredits)}{' '}
              <span className="text-xs font-normal text-[var(--muted)]">cr</span>
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Total bank: {formatCredits(teamSummary.totalCredits)} cr
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <div className="text-xs text-[var(--muted)]">Can Full Buy Now (≥ 3,900)</div>
            <div className="text-xl sm:text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
              {teamSummary.fullBuyCount} / 5
              <span className="text-xs font-normal text-[var(--muted)] ml-1.5">players</span>
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Guideline threshold: 3,900+ cr each
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <div className="text-xs text-[var(--muted)]">If Team Ecos + Wins Next</div>
            <div className="text-xl sm:text-2xl font-bold text-emerald-300 mt-1 tabular-nums">
              {teamSummary.nextRoundFullBuyCountWin} / 5
              <span className="text-xs font-normal text-[var(--muted)] ml-1.5">full buy</span>
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Next-round avg: {formatCredits(teamSummary.nextRoundWinAverage)} cr
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
            <div className="text-xs text-[var(--muted)]">If Team Ecos + Loses Next</div>
            <div className="text-xl sm:text-2xl font-bold text-rose-300 mt-1 tabular-nums">
              {teamSummary.nextRoundFullBuyCountLose} / 5
              <span className="text-xs font-normal text-[var(--muted)] ml-1.5">full buy</span>
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Next-round avg: {formatCredits(teamSummary.nextRoundLoseAverage)} cr
            </div>
          </div>
        </div>

        {/* 5 Player Credit Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {teamSummary.creditsUsed.map((playerCreds, idx) => {
            const rawVal = teamCredits[idx] ?? 0;
            const playerOutOfRange =
              !Number.isFinite(rawVal) || rawVal < 0 || rawVal > VALORANT_MAX_CREDITS;
            const rec = teamSummary.playerRecommendations[idx];
            const canFullBuy = playerCreds >= VALORANT_FULL_BUY_GUIDELINE;

            return (
              <div
                key={idx}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`team-player-${idx + 1}`}
                    className="text-xs font-semibold text-[var(--text)]"
                  >
                    Player {idx + 1}
                  </label>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${rec.badgeClass}`}
                  >
                    {rec.tier}
                  </span>
                </div>

                <input
                  id={`team-player-${idx + 1}`}
                  type="number"
                  min={0}
                  max={9000}
                  step={50}
                  value={rawVal}
                  onChange={(e) => handleTeamCreditChange(idx, e.target.value)}
                  onBlur={() => handleTeamCreditBlur(idx)}
                  className="field w-full min-h-[42px] text-sm"
                />

                {playerOutOfRange && (
                  <p className="text-[11px] text-amber-300">
                    Clamped to 0–9,000 ({formatCredits(playerCreds)} used).
                  </p>
                )}

                <div className="text-[11px] text-[var(--muted)]">
                  {canFullBuy ? (
                    <span className="text-emerald-300">Ready for Full Buy</span>
                  ) : (
                    <span>
                      Needs {formatCredits(VALORANT_FULL_BUY_GUIDELINE - playerCreds)} more for 3,900
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
