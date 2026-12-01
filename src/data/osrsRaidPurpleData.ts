/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// 5a. TOMBS OF AMASCUT (ToA)
// ============================================================================

export const TOA_CONSTANTS = {
  baseSubtractionPerPlayer: 5000,
  roomPointsCap: 20000,
  playerTotalCap: 64000,
  mvpBonusPerTeammate: 300,
  minPointsForNormalLoot: 1500,
  maxPurpleChancePct: 55
} as const;

export const TOA_NPC_MULTIPLIERS: ReadonlyArray<{ npc: string; multiplier: string }> = [
  { npc: "Warden's Core", multiplier: '0×' },
  { npc: 'Apmeken baboons', multiplier: '1.2×' },
  { npc: 'Ba-Ba', multiplier: '2×' },
  { npc: 'Zebak', multiplier: '1.5×' },
  { npc: 'Kephri scarabs', multiplier: '0.5×' },
  { npc: "Het's Seal", multiplier: '2.5×' },
  { npc: 'Obelisk', multiplier: '1.5×' },
  { npc: 'Wardens P2', multiplier: '2×' },
  { npc: 'Wardens P3', multiplier: '2.5×' }
];

export type ToaUniqueKey =
  | 'fang'
  | 'lightbearer'
  | 'elidinis_ward'
  | 'masori_mask'
  | 'masori_body'
  | 'masori_chaps'
  | 'tumekens_shadow';

export const TOA_UNIQUE_NAMES: Record<ToaUniqueKey, string> = {
  fang: "Osmumten's fang",
  lightbearer: 'Lightbearer',
  elidinis_ward: "Elidinis' ward",
  masori_mask: 'Masori mask',
  masori_body: 'Masori body',
  masori_chaps: 'Masori chaps',
  tumekens_shadow: "Tumeken's shadow"
};

interface ToaAnchor {
  rl: number;
  shares: Record<ToaUniqueKey, number>;
}

/**
 * Verified ToA unique split anchors (sum of shares = 1 at each anchor).
 */
export const TOA_ANCHORS: ReadonlyArray<ToaAnchor> = [
  {
    rl: 300, // Represents 150–300 band
    shares: {
      fang: 7 / 24,
      lightbearer: 7 / 24,
      elidinis_ward: 3 / 24,
      masori_mask: 2 / 24,
      masori_body: 2 / 24,
      masori_chaps: 2 / 24,
      tumekens_shadow: 1 / 24
    }
  },
  {
    rl: 350,
    shares: {
      fang: 6 / 22, // 1/3.67
      lightbearer: 6 / 22, // 1/3.67
      elidinis_ward: 3 / 22, // 1/7.33
      masori_mask: 2 / 22, // 1/11
      masori_body: 2 / 22, // 1/11
      masori_chaps: 2 / 22, // 1/11
      tumekens_shadow: 1 / 22 // 1/22
    }
  },
  {
    rl: 400,
    shares: {
      fang: 4 / 19, // 1/4.75
      lightbearer: 5 / 19, // 1/3.8
      elidinis_ward: 3 / 19, // 1/6.33
      masori_mask: 2 / 19, // 1/9.5
      masori_body: 2 / 19, // 1/9.5
      masori_chaps: 2 / 19, // 1/9.5
      tumekens_shadow: 1 / 19 // 1/19
    }
  },
  {
    rl: 450,
    shares: {
      fang: 4 / 18, // 1/4.5
      lightbearer: 4 / 18, // 1/4.5
      elidinis_ward: 3 / 18, // 1/6
      masori_mask: 2 / 18, // 1/9
      masori_body: 2 / 18, // 1/9
      masori_chaps: 2 / 18, // 1/9
      tumekens_shadow: 1 / 18 // 1/18
    }
  },
  {
    rl: 500,
    shares: {
      fang: 3 / 16.5, // 1/5.5
      lightbearer: 3.5 / 16.5, // 1/4.71
      elidinis_ward: 3 / 16.5, // 1/5.5
      masori_mask: 2 / 16.5, // 1/8.25
      masori_body: 2 / 16.5, // 1/8.25
      masori_chaps: 2 / 16.5, // 1/8.25
      tumekens_shadow: 1 / 16.5 // 1/16.5
    }
  }
];

export function getToaScaledRaidLevel(raidLevel: number): number {
  const rl = Math.max(0, Math.min(600, raidLevel));
  if (rl <= 310) return rl;
  if (rl <= 430) return 310 + (rl - 310) / 3;
  return 350 + (rl - 430) / 6;
}

export function getToaRaidBand(raidLevel: number): 'Entry' | 'Normal' | 'Expert' {
  if (raidLevel < 150) return 'Entry';
  if (raidLevel < 300) return 'Normal';
  return 'Expert';
}

export function getToaUniqueSplitsAtLevel(
  raidLevel: number
): { shares: Record<ToaUniqueKey, number>; gatingNote: string | null } {
  const rl = Math.max(0, Math.min(600, raidLevel));
  const stepped = Math.floor(rl / 5) * 5;

  let gatingNote: string | null = null;
  if (rl < 50) {
    gatingNote =
      'RL 0–49: Osmumten\'s fang & Lightbearer are reduced, and other uniques are drastically reduced (outside raid-level band requires an extra 1/50 roll or is replaced by a tertiary item).';
  } else if (rl < 150) {
    gatingNote =
      'RL 50–149: Uniques outside the 150+ raid-level band are drastically reduced (require an extra 1/50 roll or are replaced by a tertiary item).';
  } else if (rl > 500) {
    gatingNote =
      'Above RL 500: Displaying verified RL 500 unique anchor split (purple chance still uses full Scaled RL).';
  }

  if (stepped <= 300) {
    return { shares: { ...TOA_ANCHORS[0].shares }, gatingNote };
  }
  if (stepped >= 500) {
    return { shares: { ...TOA_ANCHORS[TOA_ANCHORS.length - 1].shares }, gatingNote };
  }

  for (let i = 0; i < TOA_ANCHORS.length - 1; i++) {
    const a = TOA_ANCHORS[i];
    const b = TOA_ANCHORS[i + 1];
    if (stepped >= a.rl && stepped <= b.rl) {
      const t = (stepped - a.rl) / (b.rl - a.rl);
      const out = {} as Record<ToaUniqueKey, number>;
      (Object.keys(a.shares) as ToaUniqueKey[]).forEach((k) => {
        out[k] = a.shares[k] + t * (b.shares[k] - a.shares[k]);
      });
      return { shares: out, gatingNote };
    }
  }

  return { shares: { ...TOA_ANCHORS[0].shares }, gatingNote };
}

export function calculateToaPurple(params: {
  raidLevel: number;
  teamPointsInput: number;
  pointsMode: 'post_subtraction' | 'pre_subtraction';
  teamSize: number;
  personalPointsInput: number;
}) {
  const rl = Math.max(0, Math.min(600, params.raidLevel));
  const teamSize = Math.max(1, Math.min(8, Math.floor(params.teamSize)));
  const scaledRl = getToaScaledRaidLevel(rl);
  const pointsPerOnePercent = 10500 - 20 * scaledRl;

  const rawTeam = Math.max(0, params.teamPointsInput);
  const effectiveTeamPoints =
    params.pointsMode === 'pre_subtraction'
      ? Math.max(0, rawTeam - TOA_CONSTANTS.baseSubtractionPerPlayer * teamSize)
      : rawTeam;

  const rawChancePct =
    pointsPerOnePercent > 0 ? effectiveTeamPoints / pointsPerOnePercent : 0;
  const teamPurpleChancePct = Math.min(
    TOA_CONSTANTS.maxPurpleChancePct,
    Math.max(0, rawChancePct)
  );
  const isCapped = rawChancePct >= TOA_CONSTANTS.maxPurpleChancePct;

  const rawPersonal = Math.max(0, params.personalPointsInput);
  const effectivePersonalPoints =
    params.pointsMode === 'pre_subtraction'
      ? Math.max(0, rawPersonal - TOA_CONSTANTS.baseSubtractionPerPlayer)
      : rawPersonal;

  const personalShare =
    effectiveTeamPoints > 0
      ? Math.min(1, effectivePersonalPoints / effectiveTeamPoints)
      : 0;
  const personalPurpleChancePct = teamPurpleChancePct * personalShare;

  const { shares, gatingNote } = getToaUniqueSplitsAtLevel(rl);

  return {
    rl,
    band: getToaRaidBand(rl),
    scaledRl,
    pointsPerOnePercent,
    effectiveTeamPoints,
    effectivePersonalPoints,
    rawChancePct,
    teamPurpleChancePct,
    isCapped,
    personalShare,
    personalPurpleChancePct,
    belowNormalLootThreshold:
      effectivePersonalPoints > 0 &&
      effectivePersonalPoints < TOA_CONSTANTS.minPointsForNormalLoot,
    uniqueShares: shares,
    gatingNote
  };
}

// ============================================================================
// 5b. CHAMBERS OF XERIC (CoX)
// ============================================================================

export const COX_CONSTANTS = {
  pointsPerOnePercent: 8676,
  maxPointsPerRoll: 570000,
  maxChancePctPerRoll: 65.7,
  maxRollsPerRaid: 6,
  olmletDenominatorOnUnique: 53
} as const;

export interface CoxUniqueRow {
  id: string;
  name: string;
  weightNormal: number; // Sum = 60
  weightCm: number; // Sum = 56 (partially verified / single-sourced)
}

/**
 * Current Normal Mode table (/60), triple-sourced (12 Aug 2026 table change).
 * Challenge Mode table (/56): prayer scrolls 12 each, others identical (single-sourced / partially verified).
 */
export const COX_UNIQUES: ReadonlyArray<CoxUniqueRow> = [
  { id: 'dex_scroll', name: 'Dexterous prayer scroll', weightNormal: 14, weightCm: 12 },
  { id: 'arcane_scroll', name: 'Arcane prayer scroll', weightNormal: 14, weightCm: 12 },
  { id: 'twisted_buckler', name: 'Twisted buckler', weightNormal: 4, weightCm: 4 },
  { id: 'dhcb', name: 'Dragon hunter crossbow', weightNormal: 4, weightCm: 4 },
  { id: 'ancestral_hat', name: 'Ancestral hat', weightNormal: 4, weightCm: 4 },
  { id: 'ancestral_top', name: 'Ancestral robe top', weightNormal: 4, weightCm: 4 },
  { id: 'ancestral_bottom', name: 'Ancestral robe bottom', weightNormal: 4, weightCm: 4 },
  { id: 'dinhs_bulwark', name: "Dinh's bulwark", weightNormal: 3, weightCm: 3 },
  { id: 'dragon_claws', name: 'Dragon claws', weightNormal: 3, weightCm: 3 },
  { id: 'elder_maul', name: 'Elder maul', weightNormal: 2, weightCm: 2 },
  { id: 'kodai_insignia', name: 'Kodai insignia', weightNormal: 2, weightCm: 2 },
  { id: 'twisted_bow', name: 'Twisted bow', weightNormal: 2, weightCm: 2 }
];

export function calculateCoxPurple(params: {
  mode: 'normal' | 'cm';
  teamTotalPoints: number;
  personalPoints: number;
}) {
  const teamPts = Math.max(0, params.teamTotalPoints);
  const personalPts = Math.min(teamPts, Math.max(0, params.personalPoints));
  const personalShare = teamPts > 0 ? personalPts / teamPts : 0;

  const rolls: Array<{ rollIndex: number; pointsInBlock: number; chancePct: number }> = [];
  let remaining = teamPts;
  for (let i = 1; i <= COX_CONSTANTS.maxRollsPerRaid && remaining > 0; i++) {
    const blockPts = Math.min(COX_CONSTANTS.maxPointsPerRoll, remaining);
    const chancePct = Math.min(
      COX_CONSTANTS.maxChancePctPerRoll,
      blockPts / COX_CONSTANTS.pointsPerOnePercent
    );
    rolls.push({ rollIndex: i, pointsInBlock: blockPts, chancePct });
    remaining -= COX_CONSTANTS.maxPointsPerRoll;
  }

  let probZeroPurples = 1;
  let expectedTeamPurples = 0;
  for (const r of rolls) {
    probZeroPurples *= 1 - r.chancePct / 100;
    expectedTeamPurples += r.chancePct / 100;
  }

  const atLeastOneTeamPurplePct = rolls.length > 0 ? (1 - probZeroPurples) * 100 : 0;
  const firstRollChancePct = rolls[0]?.chancePct ?? 0;
  const expectedPersonalPurples = expectedTeamPurples * personalShare;
  // Probability that player receives >= 1 unique across rolls (independent roll recipient weighted by share)
  let probZeroPersonal = 1;
  for (const r of rolls) {
    const pPersonalThisRoll = (r.chancePct / 100) * personalShare;
    probZeroPersonal *= 1 - pPersonalThisRoll;
  }
  const atLeastOnePersonalPurplePct =
    rolls.length > 0 ? (1 - probZeroPersonal) * 100 : 0;

  // Olmlet pet: 1/53 rolled only for a player who received a unique
  const olmletPersonalChancePct =
    atLeastOnePersonalPurplePct / COX_CONSTANTS.olmletDenominatorOnUnique;

  const totalWeight = params.mode === 'cm' ? 56 : 60;

  return {
    mode: params.mode,
    teamPts,
    personalPts,
    personalShare,
    rolls,
    firstRollChancePct,
    atLeastOneTeamPurplePct,
    expectedTeamPurples,
    expectedPersonalPurples,
    atLeastOnePersonalPurplePct,
    olmletPersonalChancePct,
    totalWeight
  };
}

// ============================================================================
// 5c. THEATRE OF BLOOD (ToB)
// ============================================================================

export type TobMode = 'normal' | 'hard' | 'entry';

export const TOB_CONSTANTS = {
  normalBaseDenominator: 9.1,
  hardBaseDenominator: 7.7,
  pointsPerPlayer: 18, // 3 pts * 6 rooms
  totalMvpPoints: 14, // Maiden 2, Bloat 2, Nylocas 1, Sotetseg 1, Xarpus 2, Verzik P1 2, P2 2, P3 2
  deathPenalty: 4,
  skippedRoomPenalty: 3,
  lilZikNormalDenominator: 650,
  lilZikHardDenominator: 500
} as const;

export const TOB_MVP_BREAKDOWN: ReadonlyArray<{ room: string; mvpPoints: number }> = [
  { room: 'Maiden', mvpPoints: 2 },
  { room: 'Bloat', mvpPoints: 2 },
  { room: 'Nylocas Boss', mvpPoints: 1 },
  { room: 'Sotetseg', mvpPoints: 1 },
  { room: 'Xarpus', mvpPoints: 2 },
  { room: 'Verzik P1', mvpPoints: 2 },
  { room: 'Verzik P2', mvpPoints: 2 },
  { room: 'Verzik P3', mvpPoints: 2 }
];

export interface TobUniqueRow {
  id: string;
  name: string;
  weightNormal: number; // Sum = 19
  weightHard: number; // Sum = 18
}

export const TOB_UNIQUES: ReadonlyArray<TobUniqueRow> = [
  { id: 'avernic_hilt', name: 'Avernic defender hilt', weightNormal: 8, weightHard: 7 },
  { id: 'ghrazi_rapier', name: 'Ghrazi rapier', weightNormal: 2, weightHard: 2 },
  { id: 'sanguinesti_staff', name: 'Sanguinesti staff', weightNormal: 2, weightHard: 2 },
  { id: 'justiciar_faceguard', name: 'Justiciar faceguard', weightNormal: 2, weightHard: 2 },
  { id: 'justiciar_chestguard', name: 'Justiciar chestguard', weightNormal: 2, weightHard: 2 },
  { id: 'justiciar_legguards', name: 'Justiciar legguards', weightNormal: 2, weightHard: 2 },
  { id: 'scythe_of_vitur', name: 'Scythe of vitur', weightNormal: 1, weightHard: 1 }
];

export function calculateTobPurple(params: {
  mode: TobMode;
  teamSize: number;
  deaths: number;
  skippedRooms: number;
  yourScore: number;
}) {
  const teamSize = Math.max(1, Math.min(5, Math.floor(params.teamSize)));
  const maxTeamScore =
    TOB_CONSTANTS.pointsPerPlayer * teamSize + TOB_CONSTANTS.totalMvpPoints;
  const penalty =
    Math.max(0, Math.floor(params.deaths)) * TOB_CONSTANTS.deathPenalty +
    Math.max(0, Math.floor(params.skippedRooms)) * TOB_CONSTANTS.skippedRoomPenalty;
  const teamScore = Math.max(0, maxTeamScore - penalty);

  const baseChancePct =
    params.mode === 'normal'
      ? (1 / TOB_CONSTANTS.normalBaseDenominator) * 100
      : params.mode === 'hard'
      ? (1 / TOB_CONSTANTS.hardBaseDenominator) * 100
      : 0;

  const scoreRatio = maxTeamScore > 0 ? teamScore / maxTeamScore : 0;
  const teamPurpleChancePct = baseChancePct * scoreRatio;

  const clampedYourScore = Math.max(0, Math.min(teamScore, params.yourScore));
  const yourShare = teamScore > 0 ? clampedYourScore / teamScore : 0;
  const personalPurpleChancePct = teamPurpleChancePct * yourShare;
  const getsCabbageInsteadOfLoot = params.yourScore <= 0;

  const lilZikChancePct =
    params.mode === 'normal'
      ? (1 / TOB_CONSTANTS.lilZikNormalDenominator) * 100
      : params.mode === 'hard'
      ? (1 / TOB_CONSTANTS.lilZikHardDenominator) * 100
      : 0;

  const totalWeight = params.mode === 'hard' ? 18 : 19;

  return {
    mode: params.mode,
    teamSize,
    maxTeamScore,
    teamScore,
    scoreRatio,
    baseChancePct,
    teamPurpleChancePct,
    clampedYourScore,
    yourShare,
    personalPurpleChancePct,
    getsCabbageInsteadOfLoot,
    lilZikChancePct,
    totalWeight
  };
}
