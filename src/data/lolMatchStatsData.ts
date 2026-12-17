/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Verified §7 Minions, Waves & In-Game XP (patch 26.1–26.23),
 * §17 Kill Gold, First Blood & Turret Plates,
 * §12 Role Quests (Season 16, patch 26.1),
 * and Pure Arithmetic Win Rate / KDA Utilities.
 *
 * Strict data integrity rules:
 * - §7 wave schedule labelled "Season 16"; theoretical max CS strictly labelled "spawned".
 * - Ambient gold rate for 2026 is UNVERIFIED -> optional user input only (default OFF / 0).
 * - Kill gold covers base level scaling + First Blood + assists only.
 * - Turret plates cover outer, inner, and inhibitor turrets only.
 * - §7 champion XP curve ships strictly as a labelled reference table (no level-timing mode).
 * - §12 Role Quests stored in ONE editable config object labelled "Season 16".
 */

// ============================================================================
// §7 & §17 CS, Wave Schedule, Gold Breakdown & XP Curve Reference
// ============================================================================

export const LOL_CS_WAVE_CONSTANTS = {
  seasonLabel: 'Season 16 (Patch 26.1–26.23)',
  firstWaveSec: 30, // 0:30 (was 1:05 pre-26.1)
  ambientGoldStartSec: 65, // 1:05 (rate unverified)
  earlyIntervalSec: 30,
  midIntervalStartSec: 14 * 60, // 14:00
  midIntervalSec: 25,
  lateIntervalStartSec: 30 * 60, // 30:00
  lateIntervalSec: 20,
  cannonEveryWaveStartSec: 25 * 60, // 25:00
  meleePerWave: 3,
  casterPerWave: 3,
  meleeGold: 20,
  meleeXp: 62,
  casterGold: 14,
  casterXp: 31,
  cannonBaseGold: 50,
  cannonScalingIntervalSec: 90, // +1g per 90s
  cannonXp: 75,
  laneSwapNote:
    'Top/Mid/Bot earn 25% less minion gold and XP outside their assigned lane until level 3 (2026 lane-swap rule).',
} as const;

export const LOL_COMBAT_GOLD_CONSTANTS = {
  killGoldLv1To6: 300,
  killGoldPerLevelAbove6: 10,
  killGoldMaxLv18: 420,
  assistShareFraction: 0.5, // 50% of kill gold shared among assisters
  firstBloodBonus: 100, // restored to +100 in 26.1
  plateBaseGold: 120, // 5 plates on outer, inner, and inhibitor turrets
  plateDecayStartMin: 11, // decays -10g/min from 11:00
  plateDecayPerMin: 10,
  plateFloorGold: 80, // 80g from 15:00
  firstTurretBonusPool: 300, // shared by nearby players
  turretHp: {
    outer: 9000,
    inner: 5000,
    inhibitor: 4750,
  },
  plateThresholdsPct: [10, 25, 45, 70, 100],
} as const;

export interface LolXpCurveRow {
  level: number;
  xpForLevel: number;
  cumulativeXp: number;
}

export const LOL_CHAMPION_XP_CURVE: ReadonlyArray<LolXpCurveRow> = (() => {
  const rows: LolXpCurveRow[] = [];
  let cumulative = 0;
  for (let level = 2; level <= 18; level++) {
    const xpForLevel = 280 + (level - 2) * 100;
    cumulative += xpForLevel;
    rows.push({ level, xpForLevel, cumulativeXp: cumulative });
  }
  return rows;
})();

export interface LolWaveSpawnSummary {
  gameMinutes: number;
  gameSeconds: number;
  wavesSpawned: number;
  meleeSpawned: number;
  casterSpawned: number;
  cannonsSpawned: number;
  totalMinionsSpawned: number;
  currentCadenceLabel: string;
  currentCannonGoldAtTime: number;
  outerPlateGoldAtTime: number;
}

export function calculateSpawnedWaves(gameMinutesInput: number): LolWaveSpawnSummary {
  const gameMinutes = Math.max(0, Math.min(180, Number(gameMinutesInput) || 0));
  const gameSeconds = Math.round(gameMinutes * 60);

  let wavesSpawned = 0;
  let cannonsSpawned = 0;
  let meleeSpawned = 0;
  let casterSpawned = 0;

  if (gameSeconds > LOL_CS_WAVE_CONSTANTS.firstWaveSec) {
    let t = LOL_CS_WAVE_CONSTANTS.firstWaveSec;
    let midPhaseWaveIdx = 0;

    // Simulate wave timestamps strictly before T (e.g. by 10:00 -> 0:30 to 9:30 = 19 waves)
    while (t < gameSeconds && wavesSpawned < 1000) {
      wavesSpawned += 1;
      let isCannonWave = false;

      if (t >= LOL_CS_WAVE_CONSTANTS.cannonEveryWaveStartSec) {
        cannonsSpawned += 1;
        isCannonWave = true;
      } else if (t >= LOL_CS_WAVE_CONSTANTS.midIntervalStartSec) {
        midPhaseWaveIdx += 1;
        // Wave 27 at 13:30 was a cannon wave; from 14:00 cannons spawn every 2nd wave
        if (midPhaseWaveIdx % 2 === 0) {
          cannonsSpawned += 1;
          isCannonWave = true;
        }
      } else {
        // Early phase: cannon every 3rd wave starting on wave 3 (3, 6, 9, 12, 15, 18...)
        if (wavesSpawned % 3 === 0) {
          cannonsSpawned += 1;
          isCannonWave = true;
        }
      }

      // Wave composition:
      // From 14:00 (midIntervalStartSec), cannon waves have 2 melee minions instead of 3.
      // From 30:00 (lateIntervalStartSec), cannon waves have 2 caster minions instead of 3.
      const meleeInThisWave =
        isCannonWave && t >= LOL_CS_WAVE_CONSTANTS.midIntervalStartSec ? 2 : 3;
      const casterInThisWave =
        isCannonWave && t >= LOL_CS_WAVE_CONSTANTS.lateIntervalStartSec ? 2 : 3;

      meleeSpawned += meleeInThisWave;
      casterSpawned += casterInThisWave;

      if (t < LOL_CS_WAVE_CONSTANTS.midIntervalStartSec) {
        t += LOL_CS_WAVE_CONSTANTS.earlyIntervalSec;
      } else if (t < LOL_CS_WAVE_CONSTANTS.lateIntervalStartSec) {
        t += LOL_CS_WAVE_CONSTANTS.midIntervalSec;
      } else {
        t += LOL_CS_WAVE_CONSTANTS.lateIntervalSec;
      }
    }
  }

  const totalMinionsSpawned = meleeSpawned + casterSpawned + cannonsSpawned;

  let currentCadenceLabel = 'Pre-spawn (first wave 0:30)';
  if (gameSeconds >= LOL_CS_WAVE_CONSTANTS.lateIntervalStartSec) {
    currentCadenceLabel = '20s waves · Cannon every wave (2 melee / 2 casters)';
  } else if (gameSeconds >= LOL_CS_WAVE_CONSTANTS.cannonEveryWaveStartSec) {
    currentCadenceLabel = '25s waves · Cannon every wave (25:00+ · 2 melee on cannons)';
  } else if (gameSeconds >= LOL_CS_WAVE_CONSTANTS.midIntervalStartSec) {
    currentCadenceLabel = '25s waves · Cannon every 2nd wave (14:00+ · 2 melee on cannons)';
  } else if (gameSeconds >= LOL_CS_WAVE_CONSTANTS.firstWaveSec) {
    currentCadenceLabel = '30s waves · Cannon every 3rd wave (3 melee / 3 casters)';
  }

  const currentCannonGoldAtTime =
    LOL_CS_WAVE_CONSTANTS.cannonBaseGold +
    Math.floor(gameSeconds / LOL_CS_WAVE_CONSTANTS.cannonScalingIntervalSec);

  const outerPlateGoldAtTime = getOuterPlateGoldAtMinute(gameMinutes);

  return {
    gameMinutes,
    gameSeconds,
    wavesSpawned,
    meleeSpawned,
    casterSpawned,
    cannonsSpawned,
    totalMinionsSpawned,
    currentCadenceLabel,
    currentCannonGoldAtTime,
    outerPlateGoldAtTime,
  };
}

export function getKillGoldByVictimLevel(levelInput: number): number {
  const lvl = Math.max(1, Math.min(18, Math.round(Number(levelInput) || 1)));
  if (lvl <= 6) return LOL_COMBAT_GOLD_CONSTANTS.killGoldLv1To6;
  return Math.min(
    LOL_COMBAT_GOLD_CONSTANTS.killGoldMaxLv18,
    LOL_COMBAT_GOLD_CONSTANTS.killGoldLv1To6 +
      (lvl - 6) * LOL_COMBAT_GOLD_CONSTANTS.killGoldPerLevelAbove6
  );
}

export function getOuterPlateGoldAtMinute(minutesInput: number): number {
  const minutes = Math.max(0, Number(minutesInput) || 0);
  if (minutes < LOL_COMBAT_GOLD_CONSTANTS.plateDecayStartMin) {
    return LOL_COMBAT_GOLD_CONSTANTS.plateBaseGold;
  }
  const decayedSteps = Math.floor(minutes - LOL_COMBAT_GOLD_CONSTANTS.plateDecayStartMin);
  return Math.max(
    LOL_COMBAT_GOLD_CONSTANTS.plateFloorGold,
    LOL_COMBAT_GOLD_CONSTANTS.plateBaseGold - decayedSteps * LOL_COMBAT_GOLD_CONSTANTS.plateDecayPerMin
  );
}

export interface LolCsGoldInput {
  gameMinutes: number;
  totalCs: number;
  meleeCs: number;
  casterCs: number;
  cannonCs: number;
  useTimeScaledCannonGold: boolean;
  kills: number;
  victimLevel: number; // 1-18 for kill gold lookup
  assists: number;
  assistSplitCount: number; // 1 = full 50% solo assist pool, 2+ = split
  firstBlood: boolean;
  outerPlatesBroken: number;
  innerInhibPlatesBroken: number;
  plateNearbyAllies?: number; // 1 = solo, 2-5 = split
  firstTurret: boolean;
  firstTurretNearbyAllies: number;
  includeAmbientGold: boolean;
  ambientGoldUserAmount: number;
}

export interface LolCsGoldResult {
  waveSummary: LolWaveSpawnSummary;
  csPerMin: number;
  efficiencyPct: number;
  missedSpawnedCs: number;
  cannonGoldEach: number;
  meleeGold: number;
  casterGold: number;
  cannonGold: number;
  csGoldTotal: number;
  killGoldEach: number;
  killsGold: number;
  firstBloodGold: number;
  assistGoldEach: number;
  assistsGold: number;
  plateNearbyAllies: number;
  outerPlateGoldEach: number;
  outerPlatesGold: number;
  innerInhibPlateGoldEach: number;
  innerInhibPlatesGold: number;
  firstTurretGold: number;
  ambientGold: number;
  totalGoldEarned: number;
}

export function calculateLolCsAndGold(input: LolCsGoldInput): LolCsGoldResult {
  const waveSummary = calculateSpawnedWaves(input.gameMinutes);
  const totalCs = Math.max(0, Math.round(Number(input.totalCs) || 0));

  const csPerMin =
    waveSummary.gameMinutes > 0
      ? Number((totalCs / waveSummary.gameMinutes).toFixed(2))
      : 0;
  const efficiencyPct =
    waveSummary.totalMinionsSpawned > 0
      ? Number(((totalCs / waveSummary.totalMinionsSpawned) * 100).toFixed(1))
      : 0;
  const missedSpawnedCs = Math.max(0, waveSummary.totalMinionsSpawned - totalCs);

  const meleeCs = Math.max(0, Math.round(Number(input.meleeCs) || 0));
  const casterCs = Math.max(0, Math.round(Number(input.casterCs) || 0));
  const cannonCs = Math.max(0, Math.round(Number(input.cannonCs) || 0));

  const cannonGoldEach = input.useTimeScaledCannonGold
    ? waveSummary.currentCannonGoldAtTime
    : LOL_CS_WAVE_CONSTANTS.cannonBaseGold;

  const meleeGold = meleeCs * LOL_CS_WAVE_CONSTANTS.meleeGold;
  const casterGold = casterCs * LOL_CS_WAVE_CONSTANTS.casterGold;
  const cannonGold = cannonCs * cannonGoldEach;
  const csGoldTotal = meleeGold + casterGold + cannonGold;

  const kills = Math.max(0, Math.round(Number(input.kills) || 0));
  const killGoldEach = getKillGoldByVictimLevel(input.victimLevel);
  const killsGold = kills * killGoldEach;
  const firstBloodGold = input.firstBlood && kills > 0 ? LOL_COMBAT_GOLD_CONSTANTS.firstBloodBonus : 0;

  const assists = Math.max(0, Math.round(Number(input.assists) || 0));
  const assistSplitCount = Math.max(1, Math.min(4, Math.round(Number(input.assistSplitCount) || 1)));
  const assistGoldEach = Number(
    ((killGoldEach * LOL_COMBAT_GOLD_CONSTANTS.assistShareFraction) / assistSplitCount).toFixed(1)
  );
  const assistsGold = Math.round(assists * assistGoldEach);

  const plateNearbyAllies = Math.max(
    1,
    Math.min(5, Math.round(Number(input.plateNearbyAllies) || 1))
  );
  const outerPlatesBroken = Math.max(0, Math.round(Number(input.outerPlatesBroken) || 0));
  const innerInhibPlatesBroken = Math.max(0, Math.round(Number(input.innerInhibPlatesBroken) || 0));
  const outerPlateGoldEach = Math.round(waveSummary.outerPlateGoldAtTime / plateNearbyAllies);
  const outerPlatesGold = outerPlatesBroken * outerPlateGoldEach;
  const innerInhibPlateGoldEach = Math.round(LOL_COMBAT_GOLD_CONSTANTS.plateBaseGold / plateNearbyAllies);
  const innerInhibPlatesGold = innerInhibPlatesBroken * innerInhibPlateGoldEach;

  const firstTurretAllies = Math.max(
    1,
    Math.min(5, Math.round(Number(input.firstTurretNearbyAllies) || 1))
  );
  const firstTurretGold = input.firstTurret
    ? Math.round(LOL_COMBAT_GOLD_CONSTANTS.firstTurretBonusPool / firstTurretAllies)
    : 0;

  const ambientGold = input.includeAmbientGold
    ? Math.max(0, Math.round(Number(input.ambientGoldUserAmount) || 0))
    : 0;

  const totalGoldEarned =
    csGoldTotal +
    killsGold +
    firstBloodGold +
    assistsGold +
    outerPlatesGold +
    innerInhibPlatesGold +
    firstTurretGold +
    ambientGold;

  return {
    waveSummary,
    csPerMin,
    efficiencyPct,
    missedSpawnedCs,
    cannonGoldEach,
    meleeGold,
    casterGold,
    cannonGold,
    csGoldTotal,
    killGoldEach,
    killsGold,
    firstBloodGold,
    assistGoldEach,
    assistsGold,
    plateNearbyAllies,
    outerPlateGoldEach,
    outerPlatesGold,
    innerInhibPlateGoldEach,
    innerInhibPlatesGold,
    firstTurretGold,
    ambientGold,
    totalGoldEarned,
  };
}

// ============================================================================
// Pure Arithmetic: Win Rate & KDA Calculator
// ============================================================================

export interface LolWinRateKdaInput {
  wins: number;
  losses: number;
  targetWinRatePct: number;
  dropTargetWinRatePct: number;
  kills: number;
  deaths: number;
  assists: number;
  teamKills: number;
}

export interface LolWinRateKdaResult {
  wins: number;
  losses: number;
  totalGames: number;
  currentWinRatePct: number;
  targetWinRatePct: number;
  winsInRowNeeded: number | null; // null if impossible (e.g. target 100% with losses > 0)
  winStreakImpossibleReason: string | null;
  projectedWinsAfterStreak: number | null;
  projectedTotalAfterStreak: number | null;
  projectedWinRateAfterStreak: number | null;
  dropTargetWinRatePct: number;
  lossesInRowToDrop: number | null; // null if impossible (e.g. 0% with wins > 0)
  dropImpossibleReason: string | null;
  kills: number;
  deaths: number;
  assists: number;
  takedowns: number;
  isPerfectKda: boolean;
  kdaValue: number;
  kdaFormatted: string;
  teamKills: number;
  killParticipationPct: number | null; // null if teamKills === 0
  kpWarning: string | null;
}

export function calculateLolWinRateAndKda(input: LolWinRateKdaInput): LolWinRateKdaResult {
  const wins = Math.max(0, Math.round(Number(input.wins) || 0));
  const losses = Math.max(0, Math.round(Number(input.losses) || 0));
  const totalGames = wins + losses;

  const currentWinRatePct =
    totalGames > 0 ? Number(((wins / totalGames) * 100).toFixed(1)) : 0;

  const targetWinRatePct = Math.max(0, Math.min(100, Number(input.targetWinRatePct) || 0));
  const targetFrac = targetWinRatePct / 100;

  let winsInRowNeeded: number | null = null;
  let winStreakImpossibleReason: string | null = null;

  if (totalGames === 0) {
    if (targetFrac === 0) {
      winsInRowNeeded = 0;
    } else {
      winsInRowNeeded = 1;
    }
  } else if (wins / totalGames >= targetFrac - 1e-12) {
    winsInRowNeeded = 0;
  } else if (targetFrac >= 1) {
    if (losses > 0) {
      winStreakImpossibleReason = 'Cannot reach 100.0% win rate when you already have losses.';
    } else {
      winsInRowNeeded = wins === 0 ? 1 : 0;
    }
  } else {
    // Solve (wins + x) / (total + x) >= target -> x >= (target * total - wins) / (1 - target)
    const raw = (targetFrac * totalGames - wins) / (1 - targetFrac);
    let x = Math.max(0, Math.ceil(raw - 1e-12));
    while ((wins + x) / (totalGames + x) < targetFrac - 1e-12) {
      x += 1;
    }
    winsInRowNeeded = x;
  }

  const projectedWinsAfterStreak =
    winsInRowNeeded !== null ? wins + winsInRowNeeded : null;
  const projectedTotalAfterStreak =
    winsInRowNeeded !== null ? totalGames + winsInRowNeeded : null;
  const projectedWinRateAfterStreak =
    projectedWinsAfterStreak !== null &&
    projectedTotalAfterStreak !== null &&
    projectedTotalAfterStreak > 0
      ? Number(((projectedWinsAfterStreak / projectedTotalAfterStreak) * 100).toFixed(1))
      : null;

  const dropTargetWinRatePct = Math.max(
    0,
    Math.min(100, Number(input.dropTargetWinRatePct) || 0)
  );
  const dropFrac = dropTargetWinRatePct / 100;

  let lossesInRowToDrop: number | null = null;
  let dropImpossibleReason: string | null = null;

  if (totalGames === 0) {
    lossesInRowToDrop = 0;
  } else if (wins / totalGames <= dropFrac + 1e-12) {
    lossesInRowToDrop = 0;
  } else if (dropFrac <= 0) {
    if (wins > 0) {
      dropImpossibleReason = 'Cannot drop to 0.0% win rate when you already have wins.';
    } else {
      lossesInRowToDrop = 0;
    }
  } else {
    // Solve wins / (total + y) <= dropTarget -> y >= (wins - dropTarget * total) / dropTarget
    const rawDrop = (wins - dropFrac * totalGames) / dropFrac;
    let y = Math.max(0, Math.ceil(rawDrop - 1e-12));
    while (wins / (totalGames + y) > dropFrac + 1e-12) {
      y += 1;
    }
    lossesInRowToDrop = y;
  }

  const kills = Math.max(0, Math.round(Number(input.kills) || 0));
  const deaths = Math.max(0, Math.round(Number(input.deaths) || 0));
  const assists = Math.max(0, Math.round(Number(input.assists) || 0));
  const takedowns = kills + assists;

  const isPerfectKda = deaths === 0;
  const kdaValue = isPerfectKda ? takedowns : Number((takedowns / deaths).toFixed(2));
  const kdaFormatted = isPerfectKda ? String(takedowns) : kdaValue.toFixed(2);

  const teamKills = Math.max(0, Math.round(Number(input.teamKills) || 0));
  let killParticipationPct: number | null = null;
  let kpWarning: string | null = null;

  if (teamKills === 0) {
    killParticipationPct = takedowns === 0 ? 0 : null;
    if (takedowns > 0) {
      kpWarning = 'Enter Total Team Kills (must be > 0) to calculate Kill Participation %.';
    }
  } else {
    killParticipationPct = Number(((takedowns / teamKills) * 100).toFixed(1));
    if (takedowns > teamKills) {
      kpWarning = 'Kills + Assists exceeds Total Team Kills; check your team kills input.';
    }
  }

  return {
    wins,
    losses,
    totalGames,
    currentWinRatePct,
    targetWinRatePct,
    winsInRowNeeded,
    winStreakImpossibleReason,
    projectedWinsAfterStreak,
    projectedTotalAfterStreak,
    projectedWinRateAfterStreak,
    dropTargetWinRatePct,
    lossesInRowToDrop,
    dropImpossibleReason,
    kills,
    deaths,
    assists,
    takedowns,
    isPerfectKda,
    kdaValue,
    kdaFormatted,
    teamKills,
    killParticipationPct,
    kpWarning,
  };
}

// ============================================================================
// §12 Role Quests (Season 16, Patch 26.1) — Single Editable Config Object
// ============================================================================

export type LolQuestRoleId = 'top' | 'mid' | 'bot' | 'support' | 'jungle';
export type LolMidRangeType = 'ranged' | 'melee';

export interface Season16RoleQuestConfig {
  seasonLabel: string;
  patchIntroduced: string;
  highRiskNote: string;
  thresholds: {
    top: number;
    mid: number;
    bot: number;
    support: number;
    junglePetStacks: number;
  };
  pointSources: {
    laneMinionBase: number;
    botMinionBase: number;
    ownLaneMultiplier: number;
    turretPlateBase: number;
    turretBase: number;
    epicMonsterTakedown: number;
    championTakedown: number;
    midChampionTakedown: number;
    midDamageRateRanged: number;
    midDamageRateMelee: number;
    passiveOwnLanePerSec: number;
    passiveOutsideLanePerSec: number;
    passiveStartSeconds: number;
    otherLaneMinScale: number;
    otherLaneMaxScale: number;
    supportAtlasGoldPerPoint: number;
  };
}

/**
 * Single editable Season 16 config object as mandated by §12 (highest season-change risk).
 */
export const SEASON_16_ROLE_QUEST_CONFIG: Season16RoleQuestConfig = {
  seasonLabel: 'Season 16',
  patchIntroduced: 'Patch 26.1',
  highRiskNote:
    'Highest season-change risk in the League of Legends suite (introduced in Patch 26.1). All point weights and completion thresholds live in one Season 16 config object for instant patching.',
  thresholds: {
    top: 1200,
    mid: 1350,
    bot: 1350,
    support: 800,
    junglePetStacks: 35, // was 40 pre-26.1
  },
  pointSources: {
    laneMinionBase: 1, // x2 in own lane = 2
    botMinionBase: 1.5, // x2 in own lane = 3
    ownLaneMultiplier: 2,
    turretPlateBase: 20, // x2 in own lane = 40
    turretBase: 25, // x2 in own lane = 50
    epicMonsterTakedown: 30,
    championTakedown: 15,
    midChampionTakedown: 25,
    midDamageRateRanged: 0.015, // 1.5%
    midDamageRateMelee: 0.03, // 3%
    passiveOwnLanePerSec: 1.5, // 1.5 pts/sec in own lane starting from 1:05
    passiveOutsideLanePerSec: 1 / 3, // 1 pt / 3 sec outside own lane starting from 1:05
    passiveStartSeconds: 65, // 1:05 game time
    otherLaneMinScale: 0.25, // 25% of own-lane value at 0% quest progress
    otherLaneMaxScale: 1.0, // 100% of own-lane value at 100% quest completion
    supportAtlasGoldPerPoint: 1, // 1 pt per World Atlas quest gold
  },
};

export interface LolRoleQuestMeta {
  id: LolQuestRoleId;
  label: string;
  modelType: 'points' | 'pet_stacks';
  rewardHeadline: string;
  rewardDetails: string[];
}

export const LOL_ROLE_QUEST_ROLES: ReadonlyArray<LolRoleQuestMeta> = [
  {
    id: 'top',
    label: 'Top Lane',
    modelType: 'points',
    rewardHeadline: 'Level Cap 20 + Bonus XP (+11% & +80 XP/Takedown) + Unleashed TP / 35% Shield',
    rewardDetails: [
      'Level cap raised to 20.',
      '+600 XP granted immediately on completion.',
      '+11% XP from all sources afterwards and +80 XP per champion takedown.',
      'Free Unleashed Teleport if Teleport not taken — or a 35% max-HP shield on Teleport arrival if taken.',
    ],
  },
  {
    id: 'mid',
    label: 'Mid Lane',
    modelType: 'points',
    rewardHeadline: '+8% AD/AP + Free Tier-3 Boots Upgrade',
    rewardDetails: [
      '+8% Attack Damage (AD) and Ability Power (AP) on completion.',
      'Tier-2 boots auto-upgrade to Tier-3 for free.',
    ],
  },
  {
    id: 'bot',
    label: 'Bot / ADC',
    modelType: 'points',
    rewardHeadline: '+300g + Scaling Farm/Kill Gold (+40g/Takedown) + 7th Item Slot',
    rewardDetails: [
      '+300g lump-sum bonus on completion.',
      '+2g per minion kill and +40g per champion takedown for the rest of the game.',
      'Boots move into the quest slot (opening a 7th item slot).',
    ],
  },
  {
    id: 'support',
    label: 'Support',
    modelType: 'points',
    rewardHeadline: '800 Quest Points — Bounty of Worlds + 40g Control Wards',
    rewardDetails: [
      'Support Role Quest completes at 800 points (passive lane presence, World Atlas gold, takedowns, and objectives).',
      'Completion reduces Control Ward cost to 40g.',
      'Up to 2 Control Wards stored directly inside the quest slot.',
    ],
  },
  {
    id: 'jungle',
    label: 'Jungle',
    modelType: 'pet_stacks',
    rewardHeadline: '35 Pet Stacks — Jungle/River MS + Large Monster Bonus',
    rewardDetails: [
      '+4% movement speed in jungle and river (+8% out of combat).',
      '+10g and +10 XP per large monster.',
      'Full Smite upgrade (1,400 true damage at 35 stacks; was 40 pre-26.1).',
    ],
  },
];

export interface LolRoleQuestInput {
  role: LolQuestRoleId;
  ownLaneMinions: number;
  otherLaneMinions: number;
  ownLanePlates: number;
  otherLanePlates: number;
  ownLaneTurrets: number;
  otherLaneTurrets: number;
  epicMonsterTakedowns: number;
  championTakedowns: number;
  passiveOwnLaneSeconds: number;
  passiveOutsideLaneSeconds: number;
  midRangeType: LolMidRangeType;
  championDamageDealt: number;
  supportAtlasGold?: number;
  petStacks: number;
}

export interface LolRoleQuestSourceRow {
  id: string;
  label: string;
  countDisplay: string;
  rateDisplay: string;
  points: number;
}

export interface LolRoleQuestResult {
  roleMeta: LolRoleQuestMeta;
  modelType: 'points' | 'pet_stacks';
  breakdown: LolRoleQuestSourceRow[];
  totalEarned: number; // points or pet stacks
  threshold: number;
  progressPct: number;
  remaining: number;
  isComplete: boolean;
  otherLaneScalePct: number;
}

export function calculateLolRoleQuest(
  input: LolRoleQuestInput,
  config: Season16RoleQuestConfig = SEASON_16_ROLE_QUEST_CONFIG
): LolRoleQuestResult {
  const roleMeta =
    LOL_ROLE_QUEST_ROLES.find((r) => r.id === input.role) ?? LOL_ROLE_QUEST_ROLES[0];

  if (roleMeta.id === 'jungle') {
    const petStacks = Math.max(0, Math.round(Number(input.petStacks) || 0));
    const threshold = Math.max(1, config.thresholds.junglePetStacks);
    const remaining = Math.max(0, threshold - petStacks);
    const progressPct = Number((Math.min(100, (petStacks / threshold) * 100)).toFixed(1));
    return {
      roleMeta,
      modelType: 'pet_stacks',
      breakdown: [
        {
          id: 'pet_stacks',
          label: 'Jungle Pet Stacks Treated',
          countDisplay: `${petStacks} stacks`,
          rateDisplay: '1 stack per treat',
          points: petStacks,
        },
      ],
      totalEarned: petStacks,
      threshold,
      progressPct,
      remaining,
      isComplete: petStacks >= threshold,
      otherLaneScalePct: 100,
    };
  }

  const ps = config.pointSources;
  const mult = ps.ownLaneMultiplier;
  const minionBase = roleMeta.id === 'bot' ? ps.botMinionBase : ps.laneMinionBase;

  const threshold = Math.max(
    1,
    roleMeta.id === 'top'
      ? config.thresholds.top
      : roleMeta.id === 'mid'
      ? config.thresholds.mid
      : roleMeta.id === 'support'
      ? config.thresholds.support
      : config.thresholds.bot
  );

  const ownMinions = Math.max(0, Math.round(Number(input.ownLaneMinions) || 0));
  const otherMinions = Math.max(0, Math.round(Number(input.otherLaneMinions) || 0));
  const ownPlates = Math.max(0, Math.round(Number(input.ownLanePlates) || 0));
  const otherPlates = Math.max(0, Math.round(Number(input.otherLanePlates) || 0));
  const ownTurrets = Math.max(0, Math.round(Number(input.ownLaneTurrets) || 0));
  const otherTurrets = Math.max(0, Math.round(Number(input.otherLaneTurrets) || 0));
  const epicTakedowns = Math.max(0, Math.round(Number(input.epicMonsterTakedowns) || 0));
  const champTakedowns = Math.max(0, Math.round(Number(input.championTakedowns) || 0));
  const passiveOwnSec = Math.max(0, Math.round(Number(input.passiveOwnLaneSeconds) || 0));
  const passiveOutsideSec = Math.max(0, Math.round(Number(input.passiveOutsideLaneSeconds) || 0));

  const ownMinionPts = ownMinions * minionBase * mult;
  const ownPlatePts = ownPlates * ps.turretPlateBase * mult;
  const ownTurretPts = ownTurrets * ps.turretBase * mult;
  const epicPts = epicTakedowns * ps.epicMonsterTakedown;
  const champRate = roleMeta.id === 'mid' ? ps.midChampionTakedown : ps.championTakedown;
  const champPts = champTakedowns * champRate;
  const passiveOwnPts = Number((passiveOwnSec * ps.passiveOwnLanePerSec).toFixed(1));
  const passiveOutsidePts = Number((passiveOutsideSec * ps.passiveOutsideLanePerSec).toFixed(1));

  let damagePts = 0;
  const dmg = Math.max(0, Math.round(Number(input.championDamageDealt) || 0));
  const midRate =
    input.midRangeType === 'melee' ? ps.midDamageRateMelee : ps.midDamageRateRanged;
  if (roleMeta.id === 'mid') {
    damagePts = Number((dmg * midRate).toFixed(1));
  }

  let supportAtlasPts = 0;
  const supportAtlasGold = Math.max(0, Math.round(Number(input.supportAtlasGold) || 0));
  if (roleMeta.id === 'support') {
    supportAtlasPts = Number((supportAtlasGold * ps.supportAtlasGoldPerPoint).toFixed(1));
  }

  const nonOtherLanePoints =
    ownMinionPts +
    ownPlatePts +
    ownTurretPts +
    epicPts +
    champPts +
    passiveOwnPts +
    passiveOutsidePts +
    damagePts +
    supportAtlasPts;

  const fillFraction = Math.min(1, Math.max(0, nonOtherLanePoints / threshold));
  const otherLaneScale =
    ps.otherLaneMinScale + (ps.otherLaneMaxScale - ps.otherLaneMinScale) * fillFraction;
  const otherLaneScalePct = Number((otherLaneScale * 100).toFixed(1));

  const otherMinionRate = Number((minionBase * mult * otherLaneScale).toFixed(2));
  const otherPlateRate = Number((ps.turretPlateBase * mult * otherLaneScale).toFixed(1));
  const otherTurretRate = Number((ps.turretBase * mult * otherLaneScale).toFixed(1));

  const otherMinionPts = Number((otherMinions * minionBase * mult * otherLaneScale).toFixed(1));
  const otherPlatePts = Number((otherPlates * ps.turretPlateBase * mult * otherLaneScale).toFixed(1));
  const otherTurretPts = Number((otherTurrets * ps.turretBase * mult * otherLaneScale).toFixed(1));

  const breakdown: LolRoleQuestSourceRow[] = [
    {
      id: 'passive_own_lane',
      label: 'Passive Points in Own Lane (from 1:05)',
      countDisplay: `${passiveOwnSec}s`,
      rateDisplay: `+${ps.passiveOwnLanePerSec} pts/sec`,
      points: passiveOwnPts,
    },
    {
      id: 'passive_outside_lane',
      label: 'Passive Points Outside Own Lane (from 1:05)',
      countDisplay: `${passiveOutsideSec}s`,
      rateDisplay: '+1 pt / 3 sec (0.33/s)',
      points: passiveOutsidePts,
    },
    {
      id: 'own_minions',
      label: 'Own-Lane Minion Kills',
      countDisplay: String(ownMinions),
      rateDisplay: `+${minionBase * mult} pts (×${mult} own lane)`,
      points: ownMinionPts,
    },
    {
      id: 'other_minions',
      label: 'Other-Lane Minion Kills',
      countDisplay: String(otherMinions),
      rateDisplay: `+${otherMinionRate} pts (${otherLaneScalePct}% of own lane)`,
      points: otherMinionPts,
    },
    {
      id: 'own_plates',
      label: 'Own-Lane Turret Plates',
      countDisplay: String(ownPlates),
      rateDisplay: `+${ps.turretPlateBase * mult} pts (×${mult} own lane)`,
      points: ownPlatePts,
    },
    {
      id: 'other_plates',
      label: 'Other-Lane Turret Plates',
      countDisplay: String(otherPlates),
      rateDisplay: `+${otherPlateRate} pts (${otherLaneScalePct}% of own lane)`,
      points: otherPlatePts,
    },
    {
      id: 'own_turrets',
      label: 'Own-Lane Turrets',
      countDisplay: String(ownTurrets),
      rateDisplay: `+${ps.turretBase * mult} pts (×${mult} own lane)`,
      points: ownTurretPts,
    },
    {
      id: 'other_turrets',
      label: 'Other-Lane Turrets',
      countDisplay: String(otherTurrets),
      rateDisplay: `+${otherTurretRate} pts (${otherLaneScalePct}% of own lane)`,
      points: otherTurretPts,
    },
    {
      id: 'epic_monsters',
      label: 'Epic-Monster Takedowns',
      countDisplay: String(epicTakedowns),
      rateDisplay: `+${ps.epicMonsterTakedown} pts`,
      points: epicPts,
    },
    {
      id: 'champion_takedowns',
      label: 'Champion Takedowns',
      countDisplay: String(champTakedowns),
      rateDisplay: `+${champRate} pts${roleMeta.id === 'mid' ? ' (Mid bonus)' : ''}`,
      points: champPts,
    },
  ];

  if (roleMeta.id === 'mid') {
    breakdown.push({
      id: 'mid_damage',
      label: `Champion Damage (${input.midRangeType === 'melee' ? 'Melee' : 'Ranged'})`,
      countDisplay: dmg.toLocaleString(),
      rateDisplay: `${(midRate * 100).toFixed(1)}% of damage`,
      points: damagePts,
    });
  }

  if (roleMeta.id === 'support') {
    breakdown.push({
      id: 'support_atlas_gold',
      label: 'World Atlas Quest Gold',
      countDisplay: `${supportAtlasGold.toLocaleString()}g`,
      rateDisplay: `+${ps.supportAtlasGoldPerPoint} pt per 1g`,
      points: supportAtlasPts,
    });
  }

  const totalEarned = Number(breakdown.reduce((s, r) => s + r.points, 0).toFixed(1));
  const remaining = Number(Math.max(0, threshold - totalEarned).toFixed(1));
  const progressPct = Number(((totalEarned / threshold) * 100).toFixed(1));

  return {
    roleMeta,
    modelType: 'points',
    breakdown,
    totalEarned,
    threshold,
    progressPct,
    remaining,
    isComplete: totalEarned >= threshold,
    otherLaneScalePct,
  };
}
