/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §9 - LOADOUT CATEGORIES (Tool A) ===
// Primary categories: Assault Rifle, SMG, LMG, Marksman Rifle, Sniper Rifle, Shotgun, Battle Rifle.
// Secondary categories: Handgun, Launcher, Melee, Special.
// Lethal archetypes: Frag grenade, Sticky grenade, Thermite, Molotov, Claymore, Breach charge.
// Tactical archetypes: Flash, Stun, Smoke, Stim, Pulse/snapshot, Decoy.
// Wildcard concepts (generic descriptions only): "Two primaries", "Extra perk tier", "Extra equipment", "Second lethal + tactical".
// Mode presets only change pool membership (e.g. Zombies drops the Wildcard slot and adds a "starting weapon category" framing;
// Warzone adds the ground-loot challenge line). NO named game items anywhere.
// === END VERIFIED DATA §9 ===

export type LoadoutMode = 'multiplayer' | 'warzone' | 'zombies';

export const PRIMARY_CATEGORIES = [
  'Assault Rifle',
  'SMG',
  'LMG',
  'Marksman Rifle',
  'Sniper Rifle',
  'Shotgun',
  'Battle Rifle',
] as const;

export const SECONDARY_CATEGORIES = [
  'Handgun',
  'Launcher',
  'Melee',
  'Special',
] as const;

export const LETHAL_ARCHETYPES = [
  'Frag grenade',
  'Sticky grenade',
  'Thermite',
  'Molotov',
  'Claymore',
  'Breach charge',
] as const;

export const TACTICAL_ARCHETYPES = [
  'Flash',
  'Stun',
  'Smoke',
  'Stim',
  'Pulse/snapshot',
  'Decoy',
] as const;

export const WILDCARD_CONCEPTS = [
  'Two primaries',
  'Extra perk tier',
  'Extra equipment',
  'Second lethal + tactical',
] as const;

export type PrimaryCategory = (typeof PRIMARY_CATEGORIES)[number];
export type SecondaryCategory = (typeof SECONDARY_CATEGORIES)[number];
export type LethalArchetype = (typeof LETHAL_ARCHETYPES)[number];
export type TacticalArchetype = (typeof TACTICAL_ARCHETYPES)[number];
export type WildcardConcept = (typeof WILDCARD_CONCEPTS)[number];

export interface LoadoutPoolConfig {
  mode: LoadoutMode;
  label: string;
  primarySlotLabel: string;
  secondarySlotLabel: string;
  hasWildcard: boolean;
  challengeRule: string;
  primaryPool: ReadonlyArray<PrimaryCategory>;
  secondaryPool: ReadonlyArray<SecondaryCategory>;
  lethalPool: ReadonlyArray<LethalArchetype>;
  tacticalPool: ReadonlyArray<TacticalArchetype>;
  wildcardPool: ReadonlyArray<WildcardConcept>;
}

export const LOADOUT_MODE_CONFIGS: Record<LoadoutMode, LoadoutPoolConfig> = {
  multiplayer: {
    mode: 'multiplayer',
    label: 'Multiplayer',
    primarySlotLabel: 'Primary Weapon Category',
    secondarySlotLabel: 'Secondary Weapon Category',
    hasWildcard: true,
    challengeRule:
      'Multiplayer Challenge: Stay strictly within your rolled Primary and Secondary categories for the full match — weapon attachments are free to customize.',
    primaryPool: PRIMARY_CATEGORIES,
    secondaryPool: SECONDARY_CATEGORIES,
    lethalPool: LETHAL_ARCHETYPES,
    tacticalPool: TACTICAL_ARCHETYPES,
    wildcardPool: WILDCARD_CONCEPTS,
  },
  warzone: {
    mode: 'warzone',
    label: 'Warzone',
    primarySlotLabel: 'Primary Weapon Category',
    secondarySlotLabel: 'Secondary Weapon Category',
    hasWildcard: true,
    challengeRule:
      'Warzone Challenge: Use the first ground-loot weapon of the rolled Primary category you find on drop until you acquire your custom loadout.',
    primaryPool: PRIMARY_CATEGORIES,
    secondaryPool: SECONDARY_CATEGORIES,
    lethalPool: LETHAL_ARCHETYPES,
    tacticalPool: TACTICAL_ARCHETYPES,
    wildcardPool: WILDCARD_CONCEPTS,
  },
  zombies: {
    mode: 'zombies',
    label: 'Zombies',
    primarySlotLabel: 'Starting Weapon Category',
    secondarySlotLabel: 'Backup Secondary Category',
    hasWildcard: false,
    challengeRule:
      'Zombies Challenge: Spawn with your rolled Starting Weapon category and only swap or buy Mystery Box / Wall-Buy weapons matching your rolled Backup Secondary category.',
    primaryPool: PRIMARY_CATEGORIES,
    secondaryPool: SECONDARY_CATEGORIES,
    lethalPool: LETHAL_ARCHETYPES,
    tacticalPool: TACTICAL_ARCHETYPES,
    wildcardPool: [],
  },
};

export interface RolledLoadout {
  mode: LoadoutMode;
  primary: PrimaryCategory;
  secondary: SecondaryCategory;
  lethal: LethalArchetype;
  tactical: TacticalArchetype;
  wildcard: WildcardConcept | null;
}

export type LoadoutSlotKey = 'primary' | 'secondary' | 'lethal' | 'tactical' | 'wildcard';

function pickRandom<T>(pool: ReadonlyArray<T>, exclude?: T | null): T {
  if (pool.length === 0) {
    throw new Error('Cannot pick from an empty loadout pool.');
  }
  if (pool.length === 1) {
    return pool[0];
  }
  const candidates = exclude !== undefined && exclude !== null ? pool.filter((item) => item !== exclude) : pool;
  const activePool = candidates.length > 0 ? candidates : pool;
  const idx = Math.floor(Math.random() * activePool.length);
  return activePool[idx];
}

export function rollFullLoadout(mode: LoadoutMode): RolledLoadout {
  const cfg = LOADOUT_MODE_CONFIGS[mode];
  return {
    mode,
    primary: pickRandom(cfg.primaryPool),
    secondary: pickRandom(cfg.secondaryPool),
    lethal: pickRandom(cfg.lethalPool),
    tactical: pickRandom(cfg.tacticalPool),
    wildcard: cfg.hasWildcard ? pickRandom(cfg.wildcardPool) : null,
  };
}

export function rerollLoadoutSlot(current: RolledLoadout, slot: LoadoutSlotKey): RolledLoadout {
  const cfg = LOADOUT_MODE_CONFIGS[current.mode];
  switch (slot) {
    case 'primary':
      return { ...current, primary: pickRandom(cfg.primaryPool, current.primary) };
    case 'secondary':
      return { ...current, secondary: pickRandom(cfg.secondaryPool, current.secondary) };
    case 'lethal':
      return { ...current, lethal: pickRandom(cfg.lethalPool, current.lethal) };
    case 'tactical':
      return { ...current, tactical: pickRandom(cfg.tacticalPool, current.tactical) };
    case 'wildcard':
      return {
        ...current,
        wildcard: cfg.hasWildcard ? pickRandom(cfg.wildcardPool, current.wildcard) : null,
      };
  }
}

// === VERIFIED DATA §8 - WIN RATE, KD & SPM MATH (Tool B) ===
// Win rate = wins ÷ games × 100.
// Wins in a row to target = ceil( (target × total − wins) ÷ (1 − target) ), target as a fraction; 0 if already at/above.
// KD = kills ÷ deaths (deaths = 0 → show kills with a "perfect — no deaths" note).
// KDA = (kills + assists) ÷ deaths.
// Kills to reach a target KD (assuming no further deaths) = ceil(target KD × deaths − kills); 0 if already at/above.
// SPM = total score ÷ minutes played.
// === END VERIFIED DATA §8 ===

export interface CodStatsInput {
  wins: number;
  games: number;
  kills: number;
  deaths: number;
  assists: number;
  totalScore: number;
  minutesPlayed: number;
  targetWinRatePercent: number;
  targetKd: number;
}

export interface CodStatsResult {
  wins: number;
  games: number;
  losses: number;
  winRatePercent: number;
  winRate1dp: string;
  targetWinRatePercent: number;
  winsInARowNeeded: number | null; // null if target >= 100% and current < 100%
  isTargetWinRateReached: boolean;
  kills: number;
  deaths: number;
  assists: number;
  isPerfectNoDeaths: boolean;
  kd: number;
  kd2dp: string;
  kda: number;
  kda2dp: string;
  targetKd: number;
  killsToTargetKd: number;
  isTargetKdReached: boolean;
  totalScore: number;
  minutesPlayed: number;
  spm: number;
  spm1dp: string;
}

export function calculateCodStats(input: CodStatsInput): CodStatsResult {
  const safeGames = Math.max(0, Math.round(input.games));
  const safeWins = Math.max(0, Math.min(safeGames, Math.round(input.wins)));
  const losses = Math.max(0, safeGames - safeWins);

  const winRatePercent = safeGames > 0 ? (safeWins / safeGames) * 100 : 0;
  const winRate1dp = winRatePercent.toFixed(1);

  const safeTargetWinPct = Math.max(0, Math.min(100, input.targetWinRatePercent));
  const targetFraction = safeTargetWinPct / 100;

  let winsInARowNeeded: number | null = 0;
  const isTargetWinRateReached = safeGames > 0 && winRatePercent >= safeTargetWinPct;

  if (safeTargetWinPct >= 100) {
    if (safeGames > 0 && safeWins === safeGames) {
      winsInARowNeeded = 0;
    } else if (safeGames === 0) {
      winsInARowNeeded = 1;
    } else {
      winsInARowNeeded = null; // Reaching strictly 100% after a loss is mathematically impossible
    }
  } else if (safeGames === 0) {
    winsInARowNeeded = safeTargetWinPct > 0 ? 1 : 0;
  } else if (!isTargetWinRateReached) {
    const raw = (targetFraction * safeGames - safeWins) / (1 - targetFraction);
    winsInARowNeeded = Math.max(0, Math.ceil(raw - 1e-12));
  } else {
    winsInARowNeeded = 0;
  }

  const safeKills = Math.max(0, Math.round(input.kills));
  const safeDeaths = Math.max(0, Math.round(input.deaths));
  const safeAssists = Math.max(0, Math.round(input.assists));
  const isPerfectNoDeaths = safeDeaths === 0;

  const kd = safeDeaths === 0 ? safeKills : safeKills / safeDeaths;
  const kd2dp = kd.toFixed(2);

  const kda = safeDeaths === 0 ? safeKills + safeAssists : (safeKills + safeAssists) / safeDeaths;
  const kda2dp = kda.toFixed(2);

  const safeTargetKd = Math.max(0, input.targetKd);
  let killsToTargetKd = 0;
  let isTargetKdReached = false;

  if (safeDeaths === 0) {
    isTargetKdReached = safeKills >= safeTargetKd;
    killsToTargetKd = isTargetKdReached ? 0 : Math.max(0, Math.ceil(safeTargetKd - safeKills));
  } else {
    isTargetKdReached = kd >= safeTargetKd;
    if (!isTargetKdReached) {
      killsToTargetKd = Math.max(0, Math.ceil(safeTargetKd * safeDeaths - safeKills - 1e-12));
    }
  }

  const safeScore = Math.max(0, Math.round(input.totalScore));
  const safeMinutes = Math.max(0, input.minutesPlayed);
  const spm = safeMinutes > 0 ? safeScore / safeMinutes : 0;
  const spm1dp = spm.toFixed(1);

  return {
    wins: safeWins,
    games: safeGames,
    losses,
    winRatePercent,
    winRate1dp,
    targetWinRatePercent: safeTargetWinPct,
    winsInARowNeeded,
    isTargetWinRateReached,
    kills: safeKills,
    deaths: safeDeaths,
    assists: safeAssists,
    isPerfectNoDeaths,
    kd,
    kd2dp,
    kda,
    kda2dp,
    targetKd: safeTargetKd,
    killsToTargetKd,
    isTargetKdReached,
    totalScore: safeScore,
    minutesPlayed: safeMinutes,
    spm,
    spm1dp,
  };
}
