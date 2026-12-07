/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type EafcCardType = 'Regular' | 'ICON' | 'Hero' | 'Hall of FUT';

export interface EafcSquadPlayerInput {
  slot: number;
  positionLabel: string;
  cardType: EafcCardType;
  club: string;
  league: string;
  nation: string;
  inPosition: boolean;
}

export interface EafcManagerInput {
  league: string;
  nation: string;
}

export interface EafcPlayerChemistryResult {
  slot: number;
  positionLabel: string;
  cardType: EafcCardType;
  inPosition: boolean;
  club: string;
  league: string;
  nation: string;
  clubCount: number;
  nationCount: number;
  leagueCount: number;
  clubPoints: number;
  nationPoints: number;
  leaguePoints: number;
  totalPoints: number;
  countsNote: string;
}

export interface EafcSquadChemistryResult {
  totalChemistry: number;
  maxChemistry: 33;
  inPositionCount: number;
  outOfPositionCount: number;
  players: EafcPlayerChemistryResult[];
  clubCounts: Record<string, { label: string; count: number; points: number }>;
  nationCounts: Record<string, { label: string; count: number; points: number }>;
  leagueCounts: Record<string, { label: string; count: number; points: number }>;
}

export const EAFC_STARTING_SLOTS: string[] = [
  'GK',
  'RB',
  'CB 1',
  'CB 2',
  'LB',
  'CDM',
  'CM 1',
  'CM 2',
  'RW',
  'ST',
  'LW',
];

export const CLUB_THRESHOLDS = [
  { count: 2, points: 1 },
  { count: 4, points: 2 },
  { count: 7, points: 3 },
] as const;

export const NATION_THRESHOLDS = [
  { count: 2, points: 1 },
  { count: 5, points: 2 },
  { count: 8, points: 3 },
] as const;

export const LEAGUE_THRESHOLDS = [
  { count: 3, points: 1 },
  { count: 5, points: 2 },
  { count: 8, points: 3 },
] as const;

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

export function getClubPointsFromCount(count: number): number {
  if (count >= 7) return 3;
  if (count >= 4) return 2;
  if (count >= 2) return 1;
  return 0;
}

export function getNationPointsFromCount(count: number): number {
  if (count >= 8) return 3;
  if (count >= 5) return 2;
  if (count >= 2) return 1;
  return 0;
}

export function getLeaguePointsFromCount(count: number): number {
  if (count >= 8) return 3;
  if (count >= 5) return 2;
  if (count >= 3) return 1;
  return 0;
}

/**
 * Computes EA FC 27 Ultimate Team starting-XI chemistry (0–33).
 *
 * Verified rules (EA FC 27 — verified Dec 2026):
 * - Maximum team chemistry = 33 (0–3 points per starting-XI player).
 * - Out-of-position players receive 0 chemistry points, yet still contribute
 *   normally toward teammates' club, nation, and league totals.
 * - Thresholds (including the player):
 *     Club:   2 / 4 / 7 -> +1 / +2 / +3
 *     Nation: 2 / 5 / 8 -> +1 / +2 / +3
 *     League: 3 / 5 / 8 -> +1 / +2 / +3
 *   Club + Nation + League points add together, capped at 3 per player.
 * - Manager: +1 to the LEAGUE count of every player sharing the manager's league,
 *   and +1 to the NATION count of every player sharing the manager's nation.
 * - ICON: Always 3 points when in position (0 if out of position); has NO club
 *   (never contributes to or receives club counts); adds +1 to EVERY league
 *   count in the squad and +1 to its nation's count.
 * - Hero & Hall of FUT: Identical rules — always 3 points when in position
 *   (0 if out of position); count normally for club and nation; add +1 to
 *   their own league count (normal single count).
 */
export function calculateEafcSquadChemistry(
  players: EafcSquadPlayerInput[],
  manager: EafcManagerInput = { league: '', nation: '' }
): EafcSquadChemistryResult {
  const clubMap = new Map<string, { label: string; count: number }>();
  const nationMap = new Map<string, { label: string; count: number }>();
  const leagueBaseMap = new Map<string, { label: string; count: number }>();

  let iconCount = 0;

  for (const p of players) {
    const isIcon = p.cardType === 'ICON';

    // Club count: ICONs have NO club; all other starting-XI players count even if out of position
    if (!isIcon) {
      const clubKey = normalizeKey(p.club);
      if (clubKey) {
        const existing = clubMap.get(clubKey);
        clubMap.set(clubKey, {
          label: existing?.label || p.club.trim(),
          count: (existing?.count || 0) + 1,
        });
      }
    }

    // Nation count: all card types count (+1 to nation) even if out of position
    const nationKey = normalizeKey(p.nation);
    if (nationKey) {
      const existing = nationMap.get(nationKey);
      nationMap.set(nationKey, {
        label: existing?.label || p.nation.trim(),
        count: (existing?.count || 0) + 1,
      });
    }

    // League count: ICON adds +1 globally to EVERY league; non-ICON adds +1 to its own league
    if (isIcon) {
      iconCount += 1;
    } else {
      const leagueKey = normalizeKey(p.league);
      if (leagueKey) {
        const existing = leagueBaseMap.get(leagueKey);
        leagueBaseMap.set(leagueKey, {
          label: existing?.label || p.league.trim(),
          count: (existing?.count || 0) + 1,
        });
      }
    }
  }

  // Manager bonuses (+1 to matching nation count, +1 to matching league count)
  const mgrNationKey = normalizeKey(manager.nation);
  if (mgrNationKey) {
    const existing = nationMap.get(mgrNationKey);
    nationMap.set(mgrNationKey, {
      label: existing?.label || manager.nation.trim(),
      count: (existing?.count || 0) + 1,
    });
  }

  const mgrLeagueKey = normalizeKey(manager.league);
  if (mgrLeagueKey && !leagueBaseMap.has(mgrLeagueKey) && iconCount > 0) {
    leagueBaseMap.set(mgrLeagueKey, {
      label: manager.league.trim(),
      count: 0,
    });
  }

  // Build final effective league counts (base player league counts + ICON global +1 each + Manager +1 if matches)
  const effectiveLeagueMap = new Map<string, { label: string; count: number }>();
  for (const [key, entry] of leagueBaseMap.entries()) {
    const mgrBonus = mgrLeagueKey && key === mgrLeagueKey ? 1 : 0;
    effectiveLeagueMap.set(key, {
      label: entry.label,
      count: entry.count + iconCount + mgrBonus,
    });
  }
  if (mgrLeagueKey && !effectiveLeagueMap.has(mgrLeagueKey)) {
    effectiveLeagueMap.set(mgrLeagueKey, {
      label: manager.league.trim(),
      count: 1 + iconCount,
    });
  }

  const results: EafcPlayerChemistryResult[] = players.map((p) => {
    const isIcon = p.cardType === 'ICON';
    const isSpecialFullChem =
      p.cardType === 'ICON' || p.cardType === 'Hero' || p.cardType === 'Hall of FUT';

    const clubKey = isIcon ? '' : normalizeKey(p.club);
    const nationKey = normalizeKey(p.nation);
    const leagueKey = isIcon ? '' : normalizeKey(p.league);

    const clubCount = clubKey ? clubMap.get(clubKey)?.count || 0 : 0;
    const nationCount = nationKey ? nationMap.get(nationKey)?.count || 0 : 0;
    const leagueCount = leagueKey ? effectiveLeagueMap.get(leagueKey)?.count || 0 : 0;

    if (!p.inPosition) {
      return {
        slot: p.slot,
        positionLabel: p.positionLabel,
        cardType: p.cardType,
        inPosition: false,
        club: isIcon ? '—' : p.club.trim(),
        league: isIcon ? 'All Leagues (+1)' : p.league.trim(),
        nation: p.nation.trim(),
        clubCount,
        nationCount,
        leagueCount,
        clubPoints: 0,
        nationPoints: 0,
        leaguePoints: 0,
        totalPoints: 0,
        countsNote: 'Out of position (0 chem; still counts toward teammates)',
      };
    }

    if (isSpecialFullChem) {
      return {
        slot: p.slot,
        positionLabel: p.positionLabel,
        cardType: p.cardType,
        inPosition: true,
        club: isIcon ? 'No Club' : p.club.trim(),
        league: isIcon ? 'All Leagues (+1)' : p.league.trim(),
        nation: p.nation.trim(),
        clubCount,
        nationCount,
        leagueCount,
        clubPoints: getClubPointsFromCount(clubCount),
        nationPoints: getNationPointsFromCount(nationCount),
        leaguePoints: getLeaguePointsFromCount(leagueCount),
        totalPoints: 3,
        countsNote: isIcon
          ? 'ICON: 3/3 in position · +1 all leagues · +1 nation · no club'
          : `${p.cardType}: 3/3 in position · normal club & nation · +1 league`,
      };
    }

    const clubPoints = getClubPointsFromCount(clubCount);
    const nationPoints = getNationPointsFromCount(nationCount);
    const leaguePoints = getLeaguePointsFromCount(leagueCount);
    const totalPoints = Math.min(3, clubPoints + nationPoints + leaguePoints);

    return {
      slot: p.slot,
      positionLabel: p.positionLabel,
      cardType: p.cardType,
      inPosition: true,
      club: p.club.trim(),
      league: p.league.trim(),
      nation: p.nation.trim(),
      clubCount,
      nationCount,
      leagueCount,
      clubPoints,
      nationPoints,
      leaguePoints,
      totalPoints,
      countsNote: `Club +${clubPoints} · Nation +${nationPoints} · League +${leaguePoints}`,
    };
  });

  const clubCounts: Record<string, { label: string; count: number; points: number }> = {};
  for (const [k, v] of clubMap.entries()) {
    clubCounts[k] = { ...v, points: getClubPointsFromCount(v.count) };
  }

  const nationCounts: Record<string, { label: string; count: number; points: number }> = {};
  for (const [k, v] of nationMap.entries()) {
    nationCounts[k] = { ...v, points: getNationPointsFromCount(v.count) };
  }

  const leagueCounts: Record<string, { label: string; count: number; points: number }> = {};
  for (const [k, v] of effectiveLeagueMap.entries()) {
    leagueCounts[k] = { ...v, points: getLeaguePointsFromCount(v.count) };
  }

  const totalChemistry = results.reduce((sum, r) => sum + r.totalPoints, 0);
  const inPositionCount = results.filter((r) => r.inPosition).length;

  return {
    totalChemistry,
    maxChemistry: 33,
    inPositionCount,
    outOfPositionCount: players.length - inPositionCount,
    players: results,
    clubCounts,
    nationCounts,
    leagueCounts,
  };
}

/**
 * Standard Squad A (11 Regular, all in position, no manager) -> 26 / 33.
 * Uses strictly club/league/nation identifiers with zero real player names.
 */
export function createSquadAPreset(): EafcSquadPlayerInput[] {
  const rows: Array<{ club: string; league: string; nation: string }> = [
    { club: 'Arsenal', league: 'Premier League', nation: 'England' },
    { club: 'Arsenal', league: 'Premier League', nation: 'France' },
    { club: 'Liverpool', league: 'Premier League', nation: 'France' },
    { club: 'Real Madrid', league: 'LaLiga', nation: 'France' },
    { club: 'Arsenal', league: 'Premier League', nation: 'Spain' },
    { club: 'Man City', league: 'Premier League', nation: 'England' },
    { club: 'Bayern', league: 'Bundesliga', nation: 'Germany' },
    { club: 'Bayern', league: 'Bundesliga', nation: 'France' },
    { club: 'Barcelona', league: 'LaLiga', nation: 'Spain' },
    { club: 'Liverpool', league: 'Premier League', nation: 'Brazil' },
    { club: 'Chelsea', league: 'Premier League', nation: 'Brazil' },
  ];

  return rows.map((row, idx) => ({
    slot: idx + 1,
    positionLabel: EAFC_STARTING_SLOTS[idx],
    cardType: 'Regular',
    club: row.club,
    league: row.league,
    nation: row.nation,
    inPosition: true,
  }));
}

/**
 * Squad A with Slot 9 replaced by a French ICON -> 31 / 33.
 */
export function createSquadAWithFrenchIconPreset(): EafcSquadPlayerInput[] {
  const base = createSquadAPreset();
  base[8] = {
    ...base[8],
    cardType: 'ICON',
    club: '',
    league: '',
    nation: 'France',
    inPosition: true,
  };
  return base;
}

/**
 * Squad A with Slot 4 out of position + Premier League / England manager -> 25 / 33.
 */
export function createSquadAOutOfPosPreset(): {
  players: EafcSquadPlayerInput[];
  manager: EafcManagerInput;
} {
  const players = createSquadAPreset();
  players[3] = { ...players[3], inPosition: false };
  return {
    players,
    manager: { league: 'Premier League', nation: 'England' },
  };
}

/**
 * Squad B (Squad A with Slot 6 = Man City · Premier League · Scotland) -> 25 / 33 without manager, 26 / 33 with PL manager.
 */
export function createSquadBPreset(): EafcSquadPlayerInput[] {
  const players = createSquadAPreset();
  players[5] = {
    ...players[5],
    club: 'Man City',
    league: 'Premier League',
    nation: 'Scotland',
    inPosition: true,
  };
  return players;
}

export function createEmptySquadPreset(): EafcSquadPlayerInput[] {
  return EAFC_STARTING_SLOTS.map((positionLabel, idx) => ({
    slot: idx + 1,
    positionLabel,
    cardType: 'Regular',
    club: '',
    league: '',
    nation: '',
    inPosition: true,
  }));
}

export const EAFC_COMMON_LEAGUES = [
  'Premier League',
  'LaLiga',
  'Bundesliga',
  'Serie A',
  'Ligue 1',
  'ROSHN Saudi League',
  'MLS',
  'Eredivisie',
  'Liga Portugal',
  'WSL',
  'NWSL',
] as const;

export const EAFC_COMMON_NATIONS = [
  'England',
  'France',
  'Spain',
  'Brazil',
  'Germany',
  'Argentina',
  'Portugal',
  'Netherlands',
  'Italy',
  'Scotland',
  'Belgium',
] as const;
