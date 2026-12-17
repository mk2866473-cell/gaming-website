/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §2 Ranked Structure & §3 Rank Decay Rules (League of Legends)
 *
 * Strictly zero invented MMR predictors or unverified numbers.
 * Apex floors (Grandmaster 400 LP, Challenger 800 LP) are labeled Season 3 2026.
 */

export type LolTierId =
  | 'iron'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'emerald'
  | 'diamond'
  | 'master'
  | 'grandmaster'
  | 'challenger';

export type LolDivisionId = 'IV' | 'III' | 'II' | 'I';

export interface LolTierMeta {
  id: LolTierId;
  name: string;
  order: number;
  hasDivisions: boolean;
  isApex: boolean;
  neverDecays: boolean;
}

export const LOL_RANKED_TIERS: ReadonlyArray<LolTierMeta> = [
  { id: 'iron', name: 'Iron', order: 0, hasDivisions: true, isApex: false, neverDecays: true },
  { id: 'bronze', name: 'Bronze', order: 1, hasDivisions: true, isApex: false, neverDecays: true },
  { id: 'silver', name: 'Silver', order: 2, hasDivisions: true, isApex: false, neverDecays: true },
  { id: 'gold', name: 'Gold', order: 3, hasDivisions: true, isApex: false, neverDecays: true },
  { id: 'platinum', name: 'Platinum', order: 4, hasDivisions: true, isApex: false, neverDecays: true },
  { id: 'emerald', name: 'Emerald', order: 5, hasDivisions: true, isApex: false, neverDecays: true },
  { id: 'diamond', name: 'Diamond', order: 6, hasDivisions: true, isApex: false, neverDecays: false },
  { id: 'master', name: 'Master', order: 7, hasDivisions: false, isApex: true, neverDecays: false },
  { id: 'grandmaster', name: 'Grandmaster', order: 8, hasDivisions: false, isApex: true, neverDecays: false },
  { id: 'challenger', name: 'Challenger', order: 9, hasDivisions: false, isApex: true, neverDecays: false },
];

export const LOL_DIVISIONS: ReadonlyArray<LolDivisionId> = ['IV', 'III', 'II', 'I'];

export const LOL_LP_PER_DIVISION = 100;
export const IRON_TO_DIAMOND_TIERS = LOL_RANKED_TIERS.filter((t) => t.hasDivisions);
export const MASTER_BASE_ABSOLUTE_LP = IRON_TO_DIAMOND_TIERS.length * LOL_DIVISIONS.length * LOL_LP_PER_DIVISION; // 2800

export interface LolApexFloorInfo {
  tier: 'Master' | 'Grandmaster' | 'Challenger';
  floorLp: number;
  resetRegionFloorLp: number;
  otherRegionFloorLp: number;
  seasonLabel: string;
  requirementNote: string;
}

export const LOL_APEX_FLOORS_S3_2026: ReadonlyArray<LolApexFloorInfo> = [
  {
    tier: 'Master',
    floorLp: 0,
    resetRegionFloorLp: 0,
    otherRegionFloorLp: 0,
    seasonLabel: 'Season 3 2026',
    requirementNote:
      'Enter at 100 LP in Diamond I; first 3 games demotion-protected; falling below 0 LP drops to Diamond I at 25 / 50 / 75 LP (based on games played / MMR).',
  },
  {
    tier: 'Grandmaster',
    floorLp: 400,
    resetRegionFloorLp: 400,
    otherRegionFloorLp: 200,
    seasonLabel: 'Season 3 2026',
    requirementNote:
      'Reset regions (NA/EUW/KR/SEA/VN): 400 LP floor; Other regions (BR/EUNE/TR/LATAM/TW/JP/RU/OCE/ME): 200 LP floor AND more LP than the region’s lowest Grandmaster.',
  },
  {
    tier: 'Challenger',
    floorLp: 800,
    resetRegionFloorLp: 800,
    otherRegionFloorLp: 500,
    seasonLabel: 'Season 3 2026',
    requirementNote:
      'Reset regions (NA/EUW/KR/SEA/VN): 800 LP floor; Other regions (BR/EUNE/TR/LATAM/TW/JP/RU/OCE/ME): 500 LP floor AND more LP than the region’s lowest Challenger.',
  },
];

export interface LolApexRegionSeats {
  regionGroup: string;
  regionType: 'Reset Region' | 'Other Region';
  grandmasterSeats: number;
  challengerSeats: number;
  gmFloorLp: number;
  challengerFloorLp: number;
}

export const LOL_APEX_REGIONAL_SEATS: ReadonlyArray<LolApexRegionSeats> = [
  {
    regionGroup: 'NA / EUW / KR / SEA',
    regionType: 'Reset Region',
    grandmasterSeats: 700,
    challengerSeats: 300,
    gmFloorLp: 400,
    challengerFloorLp: 800,
  },
  {
    regionGroup: 'VN (Vietnam)',
    regionType: 'Reset Region',
    grandmasterSeats: 700,
    challengerSeats: 300,
    gmFloorLp: 400,
    challengerFloorLp: 800,
  },
  {
    regionGroup: 'BR / EUNE / TR / LATAM',
    regionType: 'Other Region',
    grandmasterSeats: 500,
    challengerSeats: 200,
    gmFloorLp: 200,
    challengerFloorLp: 500,
  },
  {
    regionGroup: 'TW (Taiwan)',
    regionType: 'Other Region',
    grandmasterSeats: 500,
    challengerSeats: 200,
    gmFloorLp: 200,
    challengerFloorLp: 500,
  },
  {
    regionGroup: 'JP / RU / OCE',
    regionType: 'Other Region',
    grandmasterSeats: 100,
    challengerSeats: 50,
    gmFloorLp: 200,
    challengerFloorLp: 500,
  },
  {
    regionGroup: 'ME (Middle East)',
    regionType: 'Other Region',
    grandmasterSeats: 100,
    challengerSeats: 50,
    gmFloorLp: 200,
    challengerFloorLp: 500,
  },
];

export const LOL_RANKED_SYSTEM_FACTS = {
  divisionProgression:
    'Iron–Diamond have 4 divisions (IV lowest → I), 100 LP per division; LP overflow carries into the next division with no promotion series.',
  seasonCadence:
    'Ranked year = 3 seasons; rank carries between seasons of the same year, with a full reset at the new year.',
  placements:
    'Placements: 5 games per queue; no LP loss during placements; maximum placement cap is Diamond III.',
  apexRefresh: 'Apex standings (Grandmaster & Challenger) refresh every 24 hours.',
  mmrDisclaimer:
    'LP gains and losses depend on hidden MMR — there is no formula to predict them, so enter your own average LP per win and loss.',
} as const;

export interface RankPosition {
  tier: LolTierId;
  division: LolDivisionId; // Used for Iron..Diamond
  lp: number; // 0..99 (or 0..100) for Iron..Diamond; >= 0 for Master+
}

export function getTierMeta(tier: LolTierId): LolTierMeta {
  return LOL_RANKED_TIERS.find((t) => t.id === tier) ?? LOL_RANKED_TIERS[0];
}

export function positionToAbsoluteLp(pos: RankPosition): number {
  const meta = getTierMeta(pos.tier);
  const sanitizedLp = Math.max(0, Math.round(Number(pos.lp) || 0));
  if (!meta.hasDivisions) {
    return MASTER_BASE_ABSOLUTE_LP + sanitizedLp;
  }
  const tierIdx = IRON_TO_DIAMOND_TIERS.findIndex((t) => t.id === pos.tier);
  const divIdx = LOL_DIVISIONS.indexOf(pos.division);
  const stepIndex = Math.max(0, tierIdx) * 4 + Math.max(0, divIdx);
  return stepIndex * LOL_LP_PER_DIVISION + sanitizedLp;
}

export function formatRankLabel(pos: RankPosition): string {
  const meta = getTierMeta(pos.tier);
  const lp = Math.max(0, Math.round(Number(pos.lp) || 0));
  if (!meta.hasDivisions) {
    return `${meta.name} (${lp.toLocaleString()} LP)`;
  }
  return `${meta.name} ${pos.division} (${lp} LP)`;
}

export interface DivisionStepBreakdown {
  fromLabel: string;
  toLabel: string;
  lpNeeded: number;
  cumulativeLp: number;
  gamesAtPace: number | null;
}

export interface LolLpClimbInput {
  current: RankPosition;
  target: RankPosition;
  avgGainPerWin: number;
  avgLossPerDefeat: number;
  winRatePct: number;
  avgGameLengthMin: number;
}

export interface LolLpClimbResult {
  currentLabel: string;
  targetLabel: string;
  currentAbsoluteLp: number;
  targetAbsoluteLp: number;
  netLpNeeded: number;
  netLpPerGame: number;
  breakEvenWinRatePct: number;
  isReachable: boolean;
  alreadyReached: boolean;
  gamesNeeded: number | null;
  estimatedMinutes: number | null;
  estimatedHours: number | null;
  divisionSteps: DivisionStepBreakdown[];
}

function getStepBoundaryLabel(stepIndex: number): string {
  if (stepIndex >= 28) {
    return 'Master (0 LP)';
  }
  const tier = IRON_TO_DIAMOND_TIERS[Math.floor(stepIndex / 4)];
  const div = LOL_DIVISIONS[stepIndex % 4];
  return `${tier.name} ${div}`;
}

export function calculateLolLpClimb(input: LolLpClimbInput): LolLpClimbResult {
  const gain = Math.max(1, Math.min(100, Number(input.avgGainPerWin) || 0));
  const loss = Math.max(1, Math.min(100, Number(input.avgLossPerDefeat) || 0));
  const winRatePct = Math.max(0, Math.min(100, Number(input.winRatePct) || 0));
  const gameLengthMin = Math.max(5, Math.min(120, Number(input.avgGameLengthMin) || 30));

  const currentAbs = positionToAbsoluteLp(input.current);
  const targetAbs = positionToAbsoluteLp(input.target);
  const netLpNeeded = Math.max(0, targetAbs - currentAbs);
  const alreadyReached = targetAbs <= currentAbs;

  // Use clean precision rounding so exact 0.55*20 - 0.45*20 = 2.0 and 0.5*20 - 0.5*20 = 0
  const rawNetPerGame = (winRatePct / 100) * gain - (1 - winRatePct / 100) * loss;
  const netLpPerGame = Math.round(rawNetPerGame * 1e9) / 1e9;
  const breakEvenWinRatePct = Number(((loss / (gain + loss)) * 100).toFixed(2));
  const isReachable = netLpPerGame > 1e-9;

  let gamesNeeded: number | null = null;
  let estimatedMinutes: number | null = null;
  let estimatedHours: number | null = null;

  if (alreadyReached) {
    gamesNeeded = 0;
    estimatedMinutes = 0;
    estimatedHours = 0;
  } else if (isReachable) {
    const ratio = Math.round((netLpNeeded / netLpPerGame) * 1e9) / 1e9;
    gamesNeeded = Math.ceil(ratio);
    estimatedMinutes = gamesNeeded * gameLengthMin;
    estimatedHours = Number((estimatedMinutes / 60).toFixed(2));
  }

  // Build per-division step breakdown from currentAbs to targetAbs
  const divisionSteps: DivisionStepBreakdown[] = [];
  if (netLpNeeded > 0) {
    let cursorAbs = currentAbs;
    let cumulative = 0;

    // Step across Iron..Diamond I (0..2800)
    while (cursorAbs < targetAbs && cursorAbs < MASTER_BASE_ABSOLUTE_LP) {
      const currentDivIdx = Math.floor(cursorAbs / LOL_LP_PER_DIVISION);
      const nextBoundaryAbs = Math.min(targetAbs, (currentDivIdx + 1) * LOL_LP_PER_DIVISION);
      const stepLp = nextBoundaryAbs - cursorAbs;
      if (stepLp <= 0) break;

      cumulative += stepLp;
      const fromLabel =
        cursorAbs === currentAbs
          ? formatRankLabel(input.current)
          : getStepBoundaryLabel(currentDivIdx);
      const toLabel =
        nextBoundaryAbs === targetAbs && targetAbs < MASTER_BASE_ABSOLUTE_LP
          ? formatRankLabel(input.target)
          : getStepBoundaryLabel(currentDivIdx + 1);

      divisionSteps.push({
        fromLabel,
        toLabel,
        lpNeeded: stepLp,
        cumulativeLp: cumulative,
        gamesAtPace: isReachable
          ? Math.ceil(Math.round((stepLp / netLpPerGame) * 1e9) / 1e9)
          : null,
      });
      cursorAbs = nextBoundaryAbs;
    }

    // If target extends into Master / GM / Challenger above 0 LP (2800+)
    if (cursorAbs < targetAbs) {
      const stepLp = targetAbs - cursorAbs;
      cumulative += stepLp;
      const fromLabel =
        cursorAbs === currentAbs ? formatRankLabel(input.current) : 'Master (0 LP)';
      const toLabel = formatRankLabel(input.target);
      divisionSteps.push({
        fromLabel,
        toLabel,
        lpNeeded: stepLp,
        cumulativeLp: cumulative,
        gamesAtPace: isReachable
          ? Math.ceil(Math.round((stepLp / netLpPerGame) * 1e9) / 1e9)
          : null,
      });
    }
  }

  return {
    currentLabel: formatRankLabel(input.current),
    targetLabel: formatRankLabel(input.target),
    currentAbsoluteLp: currentAbs,
    targetAbsoluteLp: targetAbs,
    netLpNeeded,
    netLpPerGame: Number(netLpPerGame.toFixed(2)),
    breakEvenWinRatePct,
    isReachable,
    alreadyReached,
    gamesNeeded,
    estimatedMinutes,
    estimatedHours,
    divisionSteps,
  };
}

// ============================================================================
// §3 Rank Decay Data & Calculator
// ============================================================================

export type LolDecayTierId = 'diamond' | 'master' | 'grandmaster' | 'challenger';

export interface LolDecayTierRule {
  id: LolDecayTierId;
  name: string;
  bankedDaysPerGame: number;
  maxBankDays: number;
  startingBankDays: number;
  lpLostPerDecayDay: number;
  demotionSummary: string;
}

export const LOL_DECAY_TIERS: ReadonlyArray<LolDecayTierRule> = [
  {
    id: 'diamond',
    name: 'Diamond',
    bankedDaysPerGame: 7,
    maxBankDays: 28,
    startingBankDays: 28,
    lpLostPerDecayDay: 50,
    demotionSummary:
      'Diamond IV drops to Emerald I when demoting from decay, where decay stops (Iron–Emerald never decay).',
  },
  {
    id: 'master',
    name: 'Master',
    bankedDaysPerGame: 1,
    maxBankDays: 14,
    startingBankDays: 14,
    lpLostPerDecayDay: 75,
    demotionSummary:
      'Dropping out of Master+ through decay or demotion places you at Diamond II.',
  },
  {
    id: 'grandmaster',
    name: 'Grandmaster',
    bankedDaysPerGame: 1,
    maxBankDays: 14,
    startingBankDays: 14,
    lpLostPerDecayDay: 75,
    demotionSummary:
      'Dropping out of Master+ through decay or demotion places you at Diamond II.',
  },
  {
    id: 'challenger',
    name: 'Challenger',
    bankedDaysPerGame: 1,
    maxBankDays: 14,
    startingBankDays: 14,
    lpLostPerDecayDay: 75,
    demotionSummary:
      'Dropping out of Master+ through decay or demotion places you at Diamond II.',
  },
];

export function getDecayTierRule(tier: LolDecayTierId): LolDecayTierRule {
  return LOL_DECAY_TIERS.find((t) => t.id === tier) ?? LOL_DECAY_TIERS[0];
}

export function addUtcCalendarDays(isoDate: string, daysToAdd: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((isoDate || '').trim());
  const now = new Date();
  const year = match ? parseInt(match[1], 10) : now.getUTCFullYear();
  const month = match ? parseInt(match[2], 10) - 1 : now.getUTCMonth();
  const day = match ? parseInt(match[3], 10) : now.getUTCDate();

  const dt = new Date(Date.UTC(year, month, day + daysToAdd));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface LolRankDecayInput {
  tier: LolDecayTierId;
  currentBankedDays: number;
  lastGameDate: string; // YYYY-MM-DD
  idleDaysToSimulate: number;
  currentLp?: number; // Optional LP context to inspect LP wipeout day
}

export interface LolRankDecayResult {
  rule: LolDecayTierRule;
  clampedBankedDays: number;
  daysUntilEmptyBank: number;
  decayStartDayNumber: number; // e.g. 29 when full 28-day bank stops on day 0
  decayStartDate: string;
  simulatedIdleDays: number;
  decayDaysInSimulation: number;
  totalLpLostInSimulation: number;
  gamesToRefillBank: number;
  bankAfterOneGame: number;
  daysUntilZeroLp: number | null;
  zeroLpDate: string | null;
  remainingLpAfterSim: number | null;
}

export function calculateLolRankDecay(input: LolRankDecayInput): LolRankDecayResult {
  const rule = getDecayTierRule(input.tier);
  const clampedBankedDays = Math.max(
    0,
    Math.min(rule.maxBankDays, Math.round(Number(input.currentBankedDays) || 0))
  );
  const simulatedIdleDays = Math.max(0, Math.min(365, Math.round(Number(input.idleDaysToSimulate) || 0)));

  const daysUntilEmptyBank = clampedBankedDays;
  const decayStartDayNumber = clampedBankedDays + 1;
  const decayStartDate = addUtcCalendarDays(input.lastGameDate, decayStartDayNumber);

  const decayDaysInSimulation = Math.max(0, simulatedIdleDays - clampedBankedDays);
  const totalLpLostInSimulation = decayDaysInSimulation * rule.lpLostPerDecayDay;

  const missingDays = Math.max(0, rule.maxBankDays - clampedBankedDays);
  const gamesToRefillBank = Math.ceil(missingDays / rule.bankedDaysPerGame);
  const bankAfterOneGame = Math.min(rule.maxBankDays, clampedBankedDays + rule.bankedDaysPerGame);

  let daysUntilZeroLp: number | null = null;
  let zeroLpDate: string | null = null;
  let remainingLpAfterSim: number | null = null;

  if (typeof input.currentLp === 'number' && Number.isFinite(input.currentLp) && input.currentLp >= 0) {
    const startLp = Math.round(input.currentLp);
    const decayTicksNeeded = Math.max(1, Math.ceil(startLp / rule.lpLostPerDecayDay));
    daysUntilZeroLp = clampedBankedDays + decayTicksNeeded;
    zeroLpDate = addUtcCalendarDays(input.lastGameDate, daysUntilZeroLp);
    remainingLpAfterSim = Math.max(0, startLp - totalLpLostInSimulation);
  }

  return {
    rule,
    clampedBankedDays,
    daysUntilEmptyBank,
    decayStartDayNumber,
    decayStartDate,
    simulatedIdleDays,
    decayDaysInSimulation,
    totalLpLostInSimulation,
    gamesToRefillBank,
    bankAfterOneGame,
    daysUntilZeroLp,
    zeroLpDate,
    remainingLpAfterSim,
  };
}
