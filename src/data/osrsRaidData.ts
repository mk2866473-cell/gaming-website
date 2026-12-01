/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OsrsRaidId = 'toa' | 'cox' | 'tob';

// ============================================================================
// 5a. TOMBS OF AMASCUT (ToA) — VERIFIED
// ============================================================================

export const TOA_MAX_RAID_LEVEL = 600;
export const TOA_MAX_PURPLE_CHANCE_PCT = 55;
export const TOA_SUBTRACTION_PER_PLAYER = 5000;
export const TOA_ROOM_POINT_CAP = 20000;
export const TOA_PLAYER_POINT_CAP = 64000;
export const TOA_MIN_NORMAL_LOOT_POINTS = 1500;

export const TOA_NPC_MULTIPLIERS: ReadonlyArray<{ label: string; mult: string }> = [
  { label: "Warden's Core", mult: '0×' },
  { label: 'Kephri scarabs', mult: '0.5×' },
  { label: 'Most room damage', mult: '1×' },
  { label: 'Apmeken baboons', mult: '1.2×' },
  { label: 'Zebak / Obelisk', mult: '1.5×' },
  { label: 'Ba-Ba / Wardens P2', mult: '2×' },
  { label: "Het's Seal / Wardens P3", mult: '2.5×' }
];

export type ToaUniqueKey =
  | 'fang'
  | 'lightbearer'
  | 'ward'
  | 'masori_mask'
  | 'masori_body'
  | 'masori_chaps'
  | 'shadow';

export const TOA_UNIQUE_NAMES: Record<ToaUniqueKey, string> = {
  fang: "Osmumten's fang",
  lightbearer: 'Lightbearer',
  ward: "Elidinis' ward",
  masori_mask: 'Masori mask',
  masori_body: 'Masori body',
  masori_chaps: 'Masori chaps',
  shadow: "Tumeken's shadow"
};

/**
 * Verified ToA conditional unique share anchors (expressed as fractions/shares summing to 1).
 * Note: At RL 350/400/450/500, underlying integer-like ratios match Wiki/ironman.guide anchors:
 * 150-300: [7,7,3,2,2,2,1]/24
 * 350: [6,6,3,2,2,2,1]/22 -> 1/3.67, 1/3.67, 1/7.33, 1/11, 1/11, 1/11, 1/22
 * 400: [4,5,3,2,2,2,1]/19 -> 1/4.75, 1/3.8, 1/6.33, 1/9.5, 1/9.5, 1/9.5, 1/19
 * 450: [4,4,3,2,2,2,1]/18 -> 1/4.5, 1/4.5, 1/6, 1/9, 1/9, 1/9, 1/18
 * 500: [3,3.5,3,2,2,2,1]/16.5 -> 1/5.5, 1/4.71, 1/5.5, 1/8.25, 1/8.25, 1/8.25, 1/16.5
 */
export const TOA_UNIQUE_ANCHORS: ReadonlyArray<{
  raidLevel: number;
  label: string;
  denominators: Record<ToaUniqueKey, number>;
  shares: Record<ToaUniqueKey, number>;
}> = [
  {
    raidLevel: 300,
    label: '150–300',
    denominators: {
      fang: 24 / 7,
      lightbearer: 24 / 7,
      ward: 24 / 3,
      masori_mask: 24 / 2,
      masori_body: 24 / 2,
      masori_chaps: 24 / 2,
      shadow: 24
    },
    shares: {
      fang: 7 / 24,
      lightbearer: 7 / 24,
      ward: 3 / 24,
      masori_mask: 2 / 24,
      masori_body: 2 / 24,
      masori_chaps: 2 / 24,
      shadow: 1 / 24
    }
  },
  {
    raidLevel: 350,
    label: '350',
    denominators: {
      fang: 3.67,
      lightbearer: 3.67,
      ward: 7.33,
      masori_mask: 11,
      masori_body: 11,
      masori_chaps: 11,
      shadow: 22
    },
    shares: {
      fang: 6 / 22,
      lightbearer: 6 / 22,
      ward: 3 / 22,
      masori_mask: 2 / 22,
      masori_body: 2 / 22,
      masori_chaps: 2 / 22,
      shadow: 1 / 22
    }
  },
  {
    raidLevel: 400,
    label: '400',
    denominators: {
      fang: 4.75,
      lightbearer: 3.8,
      ward: 6.33,
      masori_mask: 9.5,
      masori_body: 9.5,
      masori_chaps: 9.5,
      shadow: 19
    },
    shares: {
      fang: 4 / 19,
      lightbearer: 5 / 19,
      ward: 3 / 19,
      masori_mask: 2 / 19,
      masori_body: 2 / 19,
      masori_chaps: 2 / 19,
      shadow: 1 / 19
    }
  },
  {
    raidLevel: 450,
    label: '450',
    denominators: {
      fang: 4.5,
      lightbearer: 4.5,
      ward: 6,
      masori_mask: 9,
      masori_body: 9,
      masori_chaps: 9,
      shadow: 18
    },
    shares: {
      fang: 4 / 18,
      lightbearer: 4 / 18,
      ward: 3 / 18,
      masori_mask: 2 / 18,
      masori_body: 2 / 18,
      masori_chaps: 2 / 18,
      shadow: 1 / 18
    }
  },
  {
    raidLevel: 500,
    label: '500',
    denominators: {
      fang: 5.5,
      lightbearer: 4.71,
      ward: 5.5,
      masori_mask: 8.25,
      masori_body: 8.25,
      masori_chaps: 8.25,
      shadow: 16.5
    },
    shares: {
      fang: 3 / 16.5,
      lightbearer: 3.5 / 16.5,
      ward: 3 / 16.5,
      masori_mask: 2 / 16.5,
      masori_body: 2 / 16.5,
      masori_chaps: 2 / 16.5,
      shadow: 1 / 16.5
    }
  }
];

export function getToaBandLabel(raidLevel: number): 'Entry' | 'Normal' | 'Expert' {
  if (raidLevel < 150) return 'Entry';
  if (raidLevel < 300) return 'Normal';
  return 'Expert';
}

export function getToaScaledRaidLevel(raidLevel: number): number {
  const rl = Math.max(0, Math.min(TOA_MAX_RAID_LEVEL, raidLevel));
  if (rl <= 310) return rl;
  if (rl <= 430) return 310 + (rl - 310) / 3;
  return 350 + (rl - 430) / 6;
}

export function getToaInterpolatedUniqueShares(
  raidLevel: number
): Record<ToaUniqueKey, number> {
  const rlStep = Math.floor(Math.max(0, Math.min(TOA_MAX_RAID_LEVEL, raidLevel)) / 5) * 5;
  if (rlStep <= 300) {
    return { ...TOA_UNIQUE_ANCHORS[0].shares };
  }
  if (rlStep >= 500) {
    return { ...TOA_UNIQUE_ANCHORS[TOA_UNIQUE_ANCHORS.length - 1].shares };
  }

  for (let i = 0; i < TOA_UNIQUE_ANCHORS.length - 1; i++) {
    const lo = TOA_UNIQUE_ANCHORS[i];
    const hi = TOA_UNIQUE_ANCHORS[i + 1];
    if (rlStep >= lo.raidLevel && rlStep <= hi.raidLevel) {
      const t = (rlStep - lo.raidLevel) / (hi.raidLevel - lo.raidLevel);
      const keys = Object.keys(lo.shares) as ToaUniqueKey[];
      const out = {} as Record<ToaUniqueKey, number>;
      let sum = 0;
      for (const k of keys) {
        const val = lo.shares[k] + t * (hi.shares[k] - lo.shares[k]);
        out[k] = val;
        sum += val;
      }
      if (sum > 0) {
        for (const k of keys) out[k] = out[k] / sum;
      }
      return out;
    }
  }
  return { ...TOA_UNIQUE_ANCHORS[0].shares };
}

export function calculateToaPurpleChance(params: {
  raidLevel: number;
  pointsInput: number;
  pointsArePostSubtraction: boolean;
  teamSize: number;
  personalPointsInput?: number;
}) {
  const rl = Math.max(0, Math.min(TOA_MAX_RAID_LEVEL, params.raidLevel));
  const teamSize = Math.max(1, Math.min(8, Math.floor(params.teamSize)));
  const subtractionTotal = TOA_SUBTRACTION_PER_PLAYER * teamSize;
  const rawTeamPts = Math.max(0, params.pointsInput);
  const effectiveTeamPoints = params.pointsArePostSubtraction
    ? rawTeamPts
    : Math.max(0, rawTeamPts - subtractionTotal);

  const scaledRL = getToaScaledRaidLevel(rl);
  const pointsPer1Pct = 10500 - 20 * scaledRL;
  const teamPurpleChancePct = Math.min(
    TOA_MAX_PURPLE_CHANCE_PCT,
    effectiveTeamPoints / pointsPer1Pct
  );
  const teamPurpleChance = teamPurpleChancePct / 100;

  let personalShare = 1 / teamSize;
  if (
    params.personalPointsInput !== undefined &&
    Number.isFinite(params.personalPointsInput) &&
    effectiveTeamPoints > 0
  ) {
    const rawPersonal = Math.max(0, params.personalPointsInput);
    const effectivePersonal = params.pointsArePostSubtraction
      ? rawPersonal
      : Math.max(0, rawPersonal - TOA_SUBTRACTION_PER_PLAYER);
    personalShare = Math.min(1, effectivePersonal / effectiveTeamPoints);
  }

  return {
    raidLevel: rl,
    band: getToaBandLabel(rl),
    scaledRL,
    pointsPer1Pct,
    subtractionTotal,
    effectiveTeamPoints,
    teamPurpleChancePct,
    teamPurpleChance,
    personalShare,
    personalPurpleChance: teamPurpleChance * personalShare,
    uniqueShares: getToaInterpolatedUniqueShares(rl)
  };
}

// ============================================================================
// 5b. CHAMBERS OF XERIC (CoX) — VERIFIED formula; unique table CHANGED Aug 2026
// ============================================================================

export const COX_POINTS_PER_1_PCT = 8676; // Wiki Ancient chest page (NOT 8675 typo)
export const COX_MAX_POINTS_PER_ROLL = 570000; // 570,000 / 8,676 = 65.698% ≈ 65.7%
export const COX_MAX_CHANCE_PER_ROLL = 0.657;
export const COX_MAX_ROLLS_PER_RAID = 6;
export const COX_OLMLET_DENOMINATOR = 53;

export interface CoxUniqueItem {
  id: string;
  name: string;
  normalWeight: number;
  cmWeight: number;
}

/**
 * Current Normal Mode table (total /60, triple-sourced 12 Aug 2026 change).
 * Challenge Mode table (total /56, partially verified/single-sourced: scrolls 12 each, others as Normal).
 */
export const COX_UNIQUES: ReadonlyArray<CoxUniqueItem> = [
  { id: 'dex', name: 'Dexterous prayer scroll', normalWeight: 14, cmWeight: 12 },
  { id: 'arcane', name: 'Arcane prayer scroll', normalWeight: 14, cmWeight: 12 },
  { id: 'buckler', name: 'Twisted buckler', normalWeight: 4, cmWeight: 4 },
  { id: 'dhcb', name: 'Dragon hunter crossbow', normalWeight: 4, cmWeight: 4 },
  { id: 'anc_hat', name: 'Ancestral hat', normalWeight: 4, cmWeight: 4 },
  { id: 'anc_top', name: 'Ancestral robe top', normalWeight: 4, cmWeight: 4 },
  { id: 'anc_bottom', name: 'Ancestral robe bottom', normalWeight: 4, cmWeight: 4 },
  { id: 'bulwark', name: "Dinh's bulwark", normalWeight: 3, cmWeight: 3 },
  { id: 'claws', name: 'Dragon claws', normalWeight: 3, cmWeight: 3 },
  { id: 'maul', name: 'Elder maul', normalWeight: 2, cmWeight: 2 },
  { id: 'kodai', name: 'Kodai insignia', normalWeight: 2, cmWeight: 2 },
  { id: 'tbow', name: 'Twisted bow', normalWeight: 2, cmWeight: 2 }
];

export const COX_NORMAL_TOTAL_WEIGHT = 60;
export const COX_CM_TOTAL_WEIGHT = 56;

export function calculateCoxPurpleChance(params: {
  teamTotalPoints: number;
  personalPoints: number;
}) {
  const teamTotal = Math.max(0, params.teamTotalPoints);
  const personal = Math.max(0, Math.min(teamTotal, params.personalPoints));
  const personalShare = teamTotal > 0 ? personal / teamTotal : 0;

  const rolls: Array<{
    rollNumber: number;
    pointsInRoll: number;
    teamRollChance: number;
    personalRollChance: number;
  }> = [];

  let remaining = teamTotal;
  for (let i = 1; i <= COX_MAX_ROLLS_PER_RAID && remaining > 0; i++) {
    const chunk = Math.min(COX_MAX_POINTS_PER_ROLL, remaining);
    const teamRollChance = Math.min(
      COX_MAX_CHANCE_PER_ROLL,
      chunk / (COX_POINTS_PER_1_PCT * 100)
    );
    const personalRollChance = teamRollChance * personalShare;
    rolls.push({
      rollNumber: i,
      pointsInRoll: chunk,
      teamRollChance,
      personalRollChance
    });
    remaining -= chunk;
  }

  let pNoTeamUnique = 1;
  let pNoPersonalUnique = 1;
  let expectedTeamUniques = 0;
  let expectedPersonalUniques = 0;

  for (const r of rolls) {
    pNoTeamUnique *= 1 - r.teamRollChance;
    pNoPersonalUnique *= 1 - r.personalRollChance;
    expectedTeamUniques += r.teamRollChance;
    expectedPersonalUniques += r.personalRollChance;
  }

  const teamAtLeastOnePct = (1 - pNoTeamUnique) * 100;
  const personalAtLeastOnePct = (1 - pNoPersonalUnique) * 100;
  const olmletChancePerRaidPct =
    ((1 - pNoPersonalUnique) / COX_OLMLET_DENOMINATOR) * 100;

  return {
    teamTotal,
    personal,
    personalShare,
    rolls,
    teamAtLeastOnePct,
    personalAtLeastOnePct,
    expectedTeamUniques,
    expectedPersonalUniques,
    olmletChancePerRaidPct
  };
}

// ============================================================================
// 5c. THEATRE OF BLOOD (ToB) — VERIFIED
// ============================================================================

export type TobMode = 'normal' | 'hard' | 'entry';

export const TOB_BASE_DENOMINATOR = {
  normal: 9.1,
  hard: 7.7
} as const;

export const TOB_MVP_ROOM_POINTS = [
  { room: 'The Maiden of Sugadinti', mvpPoints: 2 },
  { room: 'Pestilent Bloat', mvpPoints: 2 },
  { room: 'The Nylocas (Boss)', mvpPoints: 1 },
  { room: 'Sotetseg', mvpPoints: 1 },
  { room: 'Xarpus', mvpPoints: 2 },
  { room: 'Verzik Vitur P1', mvpPoints: 2 },
  { room: 'Verzik Vitur P2', mvpPoints: 2 },
  { room: 'Verzik Vitur P3', mvpPoints: 2 }
] as const;

export const TOB_TOTAL_MVP_POINTS = 14;
export const TOB_BASE_POINTS_PER_PLAYER = 18; // 3 pts × 6 rooms
export const TOB_DEATH_PENALTY = 4;
export const TOB_SKIP_ROOM_PENALTY = 3;

export const TOB_LIL_ZIK_DENOMINATOR = {
  normal: 650,
  hard: 500
} as const;

export interface TobUniqueItem {
  id: string;
  name: string;
  normalWeight: number;
  hardWeight: number;
}

export const TOB_UNIQUES: ReadonlyArray<TobUniqueItem> = [
  { id: 'avernic', name: 'Avernic defender hilt', normalWeight: 8, hardWeight: 7 },
  { id: 'rapier', name: 'Ghrazi rapier', normalWeight: 2, hardWeight: 2 },
  { id: 'sang', name: 'Sanguinesti staff', normalWeight: 2, hardWeight: 2 },
  { id: 'faceguard', name: 'Justiciar faceguard', normalWeight: 2, hardWeight: 2 },
  { id: 'chestguard', name: 'Justiciar chestguard', normalWeight: 2, hardWeight: 2 },
  { id: 'legguards', name: 'Justiciar legguards', normalWeight: 2, hardWeight: 2 },
  { id: 'scythe', name: 'Scythe of vitur', normalWeight: 1, hardWeight: 1 }
];

export const TOB_NORMAL_TOTAL_WEIGHT = 19;
export const TOB_HARD_TOTAL_WEIGHT = 18;

export function calculateTobPurpleChance(params: {
  mode: TobMode;
  teamSize: number;
  teamDeaths: number;
  skippedPlayerRooms: number;
  personalScore: number;
}) {
  const teamSize = Math.max(1, Math.min(5, Math.floor(params.teamSize)));
  const maxTeamScore =
    TOB_BASE_POINTS_PER_PLAYER * teamSize + TOB_TOTAL_MVP_POINTS;
  const deaths = Math.max(0, Math.floor(params.teamDeaths));
  const skips = Math.max(0, Math.floor(params.skippedPlayerRooms));

  const teamScore = Math.max(
    0,
    maxTeamScore - deaths * TOB_DEATH_PENALTY - skips * TOB_SKIP_ROOM_PENALTY
  );
  const clampedPersonalScore = Math.max(
    0,
    Math.min(teamScore, Math.floor(params.personalScore))
  );

  if (params.mode === 'entry') {
    return {
      maxTeamScore,
      teamScore,
      clampedPersonalScore,
      baseTeamChance: 0,
      teamPurpleChance: 0,
      personalShare: 0,
      personalPurpleChance: 0,
      cabbageWarning: clampedPersonalScore === 0,
      petDenominator: null as number | null
    };
  }

  const baseTeamChance =
    1 /
    (params.mode === 'hard'
      ? TOB_BASE_DENOMINATOR.hard
      : TOB_BASE_DENOMINATOR.normal);

  const scoreRatio = maxTeamScore > 0 ? teamScore / maxTeamScore : 0;
  const teamPurpleChance = baseTeamChance * scoreRatio;
  const personalShare =
    teamScore > 0 ? clampedPersonalScore / teamScore : 0;
  const personalPurpleChance = teamPurpleChance * personalShare;

  return {
    maxTeamScore,
    teamScore,
    clampedPersonalScore,
    baseTeamChance,
    teamPurpleChance,
    personalShare,
    personalPurpleChance,
    cabbageWarning: clampedPersonalScore === 0,
    petDenominator:
      params.mode === 'hard'
        ? TOB_LIL_ZIK_DENOMINATOR.hard
        : TOB_LIL_ZIK_DENOMINATOR.normal
  };
}
