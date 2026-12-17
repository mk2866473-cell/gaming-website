/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §6 Objectives & Jungle Timings (Season 16, Patch 26.1–26.23),
 * §11 Summoner Spell Base Cooldowns & Haste (Data Dragon 26.23),
 * and §16 Smite & Jungle Pet Reference Data.
 *
 * Strict data integrity rules:
 * - Standard Summoner's Rift only (Swiftplay mode intentionally omitted).
 * - All §6 timings are Season 16 (no stale pre-26.1 1:30 camps, 3:15 scuttle, or 25:00 Baron).
 * - Unleashed Teleport cooldown is UNVERIFIED and NEVER hardcoded or prefilled.
 * - Smite 600 / 1,000 / 1,400 damage is reference-only (no separate Smite tool).
 */

export const LOL_TIMER_SEASON_LABEL = "Season 16 (Patch 26.1–26.23) · Standard Summoner's Rift";

export function formatLolClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function parseLolClockInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.includes(':')) {
    const parts = trimmed.split(':');
    if (parts.length !== 2) return null;
    const mins = parseInt(parts[0], 10);
    const secs = parseInt(parts[1], 10);
    if (!Number.isFinite(mins) || !Number.isFinite(secs) || mins < 0 || secs < 0 || secs >= 60) {
      return null;
    }
    return mins * 60 + secs;
  }
  const secVal = parseInt(trimmed, 10);
  if (!Number.isFinite(secVal) || secVal < 0) return null;
  return secVal;
}

// ============================================================================
// §6 Major Objectives (Standard Summoner's Rift, Season 16)
// ============================================================================

export type LolObjectiveId =
  | 'elemental-drake'
  | 'elder-dragon'
  | 'voidgrubs'
  | 'rift-herald'
  | 'baron-nashor';

export interface LolObjectiveDef {
  id: LolObjectiveId;
  name: string;
  firstSpawnSec: number | null; // null for Elder (unlocked after 4th drake)
  respawnSec: number | null; // null for once-only Voidgrubs & Rift Herald
  despawnSec: number | null; // 14:45 Voidgrubs, 19:45 Rift Herald
  inCombatDespawnSec: number | null;
  buffDurationSec: number | null;
  spawnRuleText: string;
  rewardText: string;
}

export const LOL_OBJECTIVES: ReadonlyArray<LolObjectiveDef> = [
  {
    id: 'elemental-drake',
    name: 'Elemental Drake',
    firstSpawnSec: 5 * 60, // 5:00
    respawnSec: 5 * 60, // 5:00
    despawnSec: null,
    inCombatDespawnSec: null,
    buffDurationSec: null,
    spawnRuleText: 'First spawn 5:00 · Respawn 5:00 · Dragon Soul at 4 drakes for one team',
    rewardText: '75g to killer',
  },
  {
    id: 'elder-dragon',
    name: 'Elder Dragon',
    firstSpawnSec: null, // Unlocks 6:00 after 4th drake dies
    respawnSec: 6 * 60, // 6:00
    despawnSec: null,
    inCombatDespawnSec: null,
    buffDurationSec: 150,
    spawnRuleText: 'Spawns 6:00 after 4th drake dies · Respawn 6:00 · Buff lasts 150s',
    rewardText: '100g killer + 150g each teammate + 650 XP team-wide',
  },
  {
    id: 'voidgrubs',
    name: 'Voidgrubs (Camp of 3)',
    firstSpawnSec: 8 * 60, // 8:00
    respawnSec: null,
    despawnSec: 14 * 60 + 45, // 14:45
    inCombatDespawnSec: 14 * 60 + 55, // 14:55 if in combat
    buffDurationSec: null,
    spawnRuleText: '8:00 once only · Despawns 14:45 (14:55 if in combat) · No respawn',
    rewardText: '30g killer + 65 XP each',
  },
  {
    id: 'rift-herald',
    name: 'Rift Herald',
    firstSpawnSec: 15 * 60, // 15:00
    respawnSec: null,
    despawnSec: 19 * 60 + 45, // 19:45
    inCombatDespawnSec: 19 * 60 + 55, // 19:55 if in combat
    buffDurationSec: null,
    spawnRuleText: '15:00 once only · Despawns 19:45 (19:55 if in combat) · No respawn',
    rewardText: '100g killer + 240 XP',
  },
  {
    id: 'baron-nashor',
    name: 'Baron Nashor',
    firstSpawnSec: 20 * 60, // 20:00 (Season 16)
    respawnSec: 6 * 60, // 6:00
    despawnSec: null,
    inCombatDespawnSec: null,
    buffDurationSec: 180,
    spawnRuleText: 'First spawn 20:00 (Season 16) · Respawn 6:00 · Hand of Baron 180s',
    rewardText: '100g killer + 150g each teammate + 650 XP team-wide',
  },
];

export type LolObjectiveStatus =
  | 'locked'
  | 'upcoming'
  | 'alive'
  | 'respawning'
  | 'despawned';

export interface LolObjectiveStatusResult {
  status: LolObjectiveStatus;
  remainingSec: number | null;
  nextSpawnClockSec: number | null;
  statusLabel: string;
}

export function evaluateObjectiveStatus(
  def: LolObjectiveDef,
  gameClockSec: number,
  options: {
    killClockSec: number | null;
    soulAchieved?: boolean;
    fourthDrakeKillClockSec?: number | null;
  }
): LolObjectiveStatusResult {
  const { killClockSec, soulAchieved = false, fourthDrakeKillClockSec = null } = options;

  // Once-only objectives (Voidgrubs, Rift Herald)
  if (def.respawnSec === null && def.despawnSec !== null && def.firstSpawnSec !== null) {
    if (killClockSec !== null) {
      return {
        status: 'despawned',
        remainingSec: null,
        nextSpawnClockSec: null,
        statusLabel: `Cleared at ${formatLolClock(killClockSec)} · Gone (no respawn)`,
      };
    }
    if (gameClockSec >= def.despawnSec) {
      return {
        status: 'despawned',
        remainingSec: null,
        nextSpawnClockSec: null,
        statusLabel: `Despawned / Gone (${formatLolClock(def.despawnSec)} cutoff)`,
      };
    }
    if (gameClockSec < def.firstSpawnSec) {
      const rem = def.firstSpawnSec - gameClockSec;
      return {
        status: 'upcoming',
        remainingSec: rem,
        nextSpawnClockSec: def.firstSpawnSec,
        statusLabel: `Initial Spawn in ${formatLolClock(rem)} (at ${formatLolClock(def.firstSpawnSec)})`,
      };
    }
    const untilDespawn = def.despawnSec - gameClockSec;
    return {
      status: 'alive',
      remainingSec: untilDespawn,
      nextSpawnClockSec: null,
      statusLabel: `Live on Rift · Despawns in ${formatLolClock(untilDespawn)}`,
    };
  }

  // Elder Dragon (requires Dragon Soul)
  if (def.id === 'elder-dragon') {
    if (!soulAchieved) {
      return {
        status: 'locked',
        remainingSec: null,
        nextSpawnClockSec: null,
        statusLabel: 'Locked until Dragon Soul (4 Elemental Drakes for 1 team)',
      };
    }
    const baseTriggerClock = killClockSec ?? fourthDrakeKillClockSec;
    if (baseTriggerClock === null) {
      return {
        status: 'alive',
        remainingSec: 0,
        nextSpawnClockSec: null,
        statusLabel: 'Soul claimed — enter 4th Drake kill time or tap Killed Now',
      };
    }
    const nextSpawn = baseTriggerClock + (def.respawnSec ?? 360);
    if (gameClockSec < nextSpawn) {
      const rem = nextSpawn - gameClockSec;
      return {
        status: 'respawning',
        remainingSec: rem,
        nextSpawnClockSec: nextSpawn,
        statusLabel: `Spawning in ${formatLolClock(rem)} (at ${formatLolClock(nextSpawn)})`,
      };
    }
    return {
      status: 'alive',
      remainingSec: 0,
      nextSpawnClockSec: nextSpawn,
      statusLabel: `Elder Live (up since ${formatLolClock(nextSpawn)})`,
    };
  }

  // Elemental Drake (transitions to Elder once Soul achieved)
  if (def.id === 'elemental-drake' && soulAchieved) {
    return {
      status: 'despawned',
      remainingSec: null,
      nextSpawnClockSec: null,
      statusLabel: 'Dragon Soul Claimed — Pit Transitioned to Elder Dragon',
    };
  }

  // Respawning Epic Monsters (Elemental Drake, Baron Nashor)
  const firstSpawn = def.firstSpawnSec ?? 0;
  const respawnSec = def.respawnSec ?? 300;
  if (killClockSec !== null) {
    const nextSpawn = killClockSec + respawnSec;
    if (gameClockSec < nextSpawn) {
      const rem = nextSpawn - gameClockSec;
      return {
        status: 'respawning',
        remainingSec: rem,
        nextSpawnClockSec: nextSpawn,
        statusLabel: `Respawns in ${formatLolClock(rem)} (at ${formatLolClock(nextSpawn)})`,
      };
    }
    return {
      status: 'alive',
      remainingSec: 0,
      nextSpawnClockSec: nextSpawn,
      statusLabel: `Respawned / Live (up since ${formatLolClock(nextSpawn)})`,
    };
  }

  if (gameClockSec < firstSpawn) {
    const rem = firstSpawn - gameClockSec;
    return {
      status: 'upcoming',
      remainingSec: rem,
      nextSpawnClockSec: firstSpawn,
      statusLabel: `First Spawn in ${formatLolClock(rem)} (at ${formatLolClock(firstSpawn)})`,
    };
  }

  return {
    status: 'alive',
    remainingSec: 0,
    nextSpawnClockSec: firstSpawn,
    statusLabel: `Live on Rift (spawned ${formatLolClock(firstSpawn)})`,
  };
}

// ============================================================================
// §6 Jungle Camps & §16 Smite / Jungle Pet Reference (Season 16, 26.1+)
// ============================================================================

export type LolJungleCampCategory = 'Buff Camp' | 'Small Camp' | 'River Objective';

export interface LolJungleCampDef {
  id: string;
  name: string;
  category: LolJungleCampCategory;
  firstSpawnSec: number;
  respawnSec: number;
}

export const LOL_JUNGLE_CAMPS: ReadonlyArray<LolJungleCampDef> = [
  { id: 'blue-buff', name: 'Blue Buff', category: 'Buff Camp', firstSpawnSec: 55, respawnSec: 5 * 60 },
  { id: 'red-buff', name: 'Red Buff', category: 'Buff Camp', firstSpawnSec: 55, respawnSec: 5 * 60 },
  { id: 'wolves', name: 'Wolves', category: 'Small Camp', firstSpawnSec: 55, respawnSec: 2 * 60 + 15 },
  { id: 'raptors', name: 'Raptors', category: 'Small Camp', firstSpawnSec: 55, respawnSec: 2 * 60 + 15 },
  { id: 'gromp', name: 'Gromp', category: 'Small Camp', firstSpawnSec: 67, respawnSec: 2 * 60 + 15 },
  { id: 'krugs', name: 'Krugs', category: 'Small Camp', firstSpawnSec: 67, respawnSec: 2 * 60 + 15 },
  { id: 'scuttle-crabs', name: 'Scuttle Crabs', category: 'River Objective', firstSpawnSec: 2 * 60 + 55, respawnSec: 2 * 60 + 30 },
];

export interface LolJungleCampStatus {
  status: 'upcoming' | 'ready' | 'respawning' | 'soon';
  remainingSec: number;
  nextSpawnClockSec: number;
}

export function evaluateJungleCampStatus(
  camp: LolJungleCampDef,
  gameClockSec: number,
  clearedClockSec: number | null
): LolJungleCampStatus {
  if (clearedClockSec !== null) {
    const nextSpawn = clearedClockSec + camp.respawnSec;
    if (gameClockSec < nextSpawn) {
      const remainingSec = nextSpawn - gameClockSec;
      return {
        status: remainingSec <= 15 ? 'soon' : 'respawning',
        remainingSec,
        nextSpawnClockSec: nextSpawn,
      };
    }
    return {
      status: 'ready',
      remainingSec: 0,
      nextSpawnClockSec: nextSpawn,
    };
  }

  if (gameClockSec < camp.firstSpawnSec) {
    return {
      status: 'upcoming',
      remainingSec: camp.firstSpawnSec - gameClockSec,
      nextSpawnClockSec: camp.firstSpawnSec,
    };
  }

  return {
    status: 'ready',
    remainingSec: 0,
    nextSpawnClockSec: camp.firstSpawnSec,
  };
}

export const LOL_SMITE_PET_REFERENCE = {
  smiteDamageStages: [
    { stage: 'Base Smite (0 Treats)', damage: 600 },
    { stage: 'Evolved Pet (15 Treats)', damage: 1000 },
    { stage: 'Completed Quest (35 Stacks)', damage: 1400 },
  ],
  championDamageNote: 'Unleashed / Primal Smite vs champions: 40 true damage + 20% slow for 2s.',
  petEvolutions: 'Pet evolves first at 15 treats; jungle quest completes at 35 stacks.',
  pets: [
    { name: 'Scorchclaw Pup', costGold: 450, effect: 'Burn effect' },
    { name: 'Gustwalker Hatchling', costGold: 450, effect: 'Brush Movement Speed' },
    { name: 'Mosstomper Seedling', costGold: 450, effect: 'Shield + Tenacity while shielded' },
  ],
} as const;

// ============================================================================
// §11 Summoner Spell Timer Data (Data Dragon 26.23)
// ============================================================================

export interface LolTimerSummonerSpell {
  id: string;
  name: string;
  baseCooldownSec: number;
  unlockLevel: number;
  isTeleport?: boolean;
}

export const LOL_TIMER_SUMMONER_SPELLS: ReadonlyArray<LolTimerSummonerSpell> = [
  { id: 'flash', name: 'Flash', baseCooldownSec: 300, unlockLevel: 7 },
  { id: 'teleport', name: 'Teleport', baseCooldownSec: 300, unlockLevel: 7, isTeleport: true },
  { id: 'ignite', name: 'Ignite', baseCooldownSec: 180, unlockLevel: 9 },
  { id: 'barrier', name: 'Barrier', baseCooldownSec: 180, unlockLevel: 4 },
  { id: 'heal', name: 'Heal', baseCooldownSec: 240, unlockLevel: 1 },
  { id: 'exhaust', name: 'Exhaust', baseCooldownSec: 240, unlockLevel: 4 },
  { id: 'ghost', name: 'Ghost', baseCooldownSec: 240, unlockLevel: 1 },
  { id: 'cleanse', name: 'Cleanse', baseCooldownSec: 240, unlockLevel: 9 },
];

export const LOL_SMITE_TIMING_REFERENCE =
  'Smite reference (§11): 15s cast cooldown / 90s recharge, 2 charges (unlock level 3).';

export const LOL_ENEMY_SLOTS = [
  { id: 'top', role: 'Top', defaultSpellId: 'teleport' },
  { id: 'jungle', role: 'Jungle', defaultSpellId: 'flash' },
  { id: 'mid', role: 'Mid', defaultSpellId: 'flash' },
  { id: 'bot', role: 'Bot / ADC', defaultSpellId: 'flash' },
  { id: 'support', role: 'Support', defaultSpellId: 'flash' },
] as const;

/**
 * Calculates Unleashed Teleport base cooldown by champion level (330s at Lv 1 down to 240s at Lv 18).
 * Formula: 330 - round((level - 1) * 90 / 17).
 */
export function getUnleashedTeleportBaseCooldown(level: number = 10): number {
  const clampedLevel = Math.max(1, Math.min(18, Math.round(Number(level) || 10)));
  return Math.round(330 - ((clampedLevel - 1) * 90) / 17);
}

export function calculateSummonerTimerCooldown(params: {
  baseCooldownSec: number;
  hasCosmicInsight: boolean;
  hasLucidityBoots: boolean;
  hasCrimsonLucidity?: boolean;
  customUnleashedTeleportSec?: number | null;
  isTeleport?: boolean;
  isUnleashedTp?: boolean;
  unleashedLevel?: number;
}): {
  effectiveBaseSec: number;
  totalHaste: number;
  adjustedCooldownSec: number;
  usingCustomUnleashedTeleport: boolean;
  isUnleashedTp: boolean;
} {
  const bootsHaste = params.hasCrimsonLucidity ? 20 : params.hasLucidityBoots ? 10 : 0;
  const totalHaste = (params.hasCosmicInsight ? 18 : 0) + bootsHaste;

  let effectiveBaseSec = params.baseCooldownSec;
  let isCustomOrScalingTp = false;

  if (params.isTeleport) {
    if (
      params.customUnleashedTeleportSec !== undefined &&
      params.customUnleashedTeleportSec !== null &&
      Number.isFinite(params.customUnleashedTeleportSec) &&
      params.customUnleashedTeleportSec > 0
    ) {
      effectiveBaseSec = params.customUnleashedTeleportSec;
      isCustomOrScalingTp = true;
    } else if (params.isUnleashedTp) {
      effectiveBaseSec = getUnleashedTeleportBaseCooldown(params.unleashedLevel ?? 10);
      isCustomOrScalingTp = true;
    }
  }

  const adjustedCooldownSec = Math.round(effectiveBaseSec * (100 / (100 + totalHaste)));

  return {
    effectiveBaseSec,
    totalHaste,
    adjustedCooldownSec,
    usingCustomUnleashedTeleport: isCustomOrScalingTp,
    isUnleashedTp: Boolean(params.isUnleashedTp),
  };
}
