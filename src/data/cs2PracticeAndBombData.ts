/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §9 - PRACTICE CONFIG COMMANDS ===
// All need a local/practice server; cheat-flagged commands need sv_cheats 1 first.
// Save as .cfg in game/csgo/cfg, load with exec <name>.
// DEAD — NEVER EMIT: sv_grenade_trajectory, sv_grenade_trajectory_prediction.

export type Cs2InfiniteAmmoMode = 0 | 1 | 2;

export const CS2_MAX_ROUNDTIME_MINUTES = 60;

export interface Cs2PracticeConfigState {
  // Grenade practice
  grenadePractice: boolean;
  trailTime: number; // max 8
  rethrowKey: string; // default "n"
  // Infinite ammo
  infiniteAmmoMode: Cs2InfiniteAmmoMode;
  // Buy & Money
  buyAnywhereAndMoney: boolean;
  // Bots
  botsOff: boolean;
  // Endless round
  endlessRound: boolean;
  roundTimeMinutes?: number; // capped at 60 (CS2 max)
  // Respawn
  respawnOnDeath: boolean;
  // Aim feedback
  impactMarkers: boolean;
  impactsTime: number; // default 10
  // Optional fun toggles
  noclipBindEnabled: boolean;
  noclipKey: string; // default "v"
  godMode: boolean; // emits toggle-safe bind rather than bare `god` (re-exec turns bare `god` off)
  godKey?: string; // default "p"
  // Apply immediately
  restartGameAtEnd: boolean;
}

export const DEFAULT_CS2_PRACTICE_CONFIG: Cs2PracticeConfigState = {
  grenadePractice: true,
  trailTime: 8,
  rethrowKey: 'n',
  infiniteAmmoMode: 1,
  buyAnywhereAndMoney: true,
  botsOff: true,
  endlessRound: true,
  roundTimeMinutes: CS2_MAX_ROUNDTIME_MINUTES,
  respawnOnDeath: true,
  impactMarkers: true,
  impactsTime: 10,
  noclipBindEnabled: true,
  noclipKey: 'v',
  godMode: false,
  godKey: 'p',
  restartGameAtEnd: true,
};

export interface Cs2DeadPracticeCommand {
  command: string;
  reason: string;
}

export const CS2_DEAD_PRACTICE_COMMANDS: ReadonlyArray<Cs2DeadPracticeCommand> = [
  {
    command: 'sv_grenade_trajectory',
    reason: 'Unknown command in CS2. Replaced by sv_grenade_trajectory_prac_pipreview 1 and sv_grenade_trajectory_prac_trailtime 8.',
  },
  {
    command: 'sv_grenade_trajectory_prediction',
    reason: 'Unknown command in CS2. Replaced by cl_grenadepreview 1 for live throw arc previews.',
  },
];

export function sanitizePracticeKey(raw: string, fallback: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/["\s;]+/g, '');
  return cleaned || fallback;
}

export function buildCs2PracticeConfig(state: Cs2PracticeConfigState): string {
  const anyEnabled =
    state.grenadePractice ||
    state.infiniteAmmoMode !== 0 ||
    state.buyAnywhereAndMoney ||
    state.botsOff ||
    state.endlessRound ||
    state.respawnOnDeath ||
    state.impactMarkers ||
    state.noclipBindEnabled ||
    state.godMode;

  if (!anyEnabled) {
    return '// Toggle at least one practice module above to generate your .cfg file.';
  }

  const lines: string[] = [];

  // sv_cheats 1 MUST always come first
  lines.push('// CS2 Practice Config (save in game/csgo/cfg/ and run: exec <name>)');
  lines.push('sv_cheats 1');

  if (state.botsOff) {
    lines.push('');
    lines.push('// Bots off & team limits');
    lines.push('bot_kick');
    lines.push('bot_quota 0');
    lines.push('mp_limitteams 0');
    lines.push('mp_autoteambalance 0');
  }

  if (state.endlessRound) {
    const safeRoundTime = Math.max(
      1,
      Math.min(CS2_MAX_ROUNDTIME_MINUTES, Math.round(state.roundTimeMinutes ?? CS2_MAX_ROUNDTIME_MINUTES))
    );
    lines.push('');
    lines.push(`// Endless round (CS2 caps mp_roundtime / mp_roundtime_defuse at ${CS2_MAX_ROUNDTIME_MINUTES} min max)`);
    lines.push('mp_warmup_end');
    lines.push('mp_freezetime 0');
    lines.push(`mp_roundtime ${safeRoundTime}`);
    lines.push(`mp_roundtime_defuse ${safeRoundTime}`);
    lines.push('mp_ignore_round_win_conditions 1');
  }

  if (state.buyAnywhereAndMoney) {
    lines.push('');
    lines.push('// Buy anywhere & max money');
    lines.push('mp_buy_anywhere 1');
    lines.push('mp_buytime 9999');
    lines.push('mp_startmoney 60000');
    lines.push('mp_maxmoney 60000');
  }

  if (state.infiniteAmmoMode !== 0) {
    lines.push('');
    lines.push(
      state.infiniteAmmoMode === 1
        ? '// Infinite ammo (no reload, grenades never deplete)'
        : '// Infinite ammo (infinite reserve, still reloads)'
    );
    lines.push(`sv_infinite_ammo ${state.infiniteAmmoMode}`);
  }

  if (state.grenadePractice) {
    const safeTrail = Math.max(1, Math.min(8, Math.round(state.trailTime || 8)));
    const safeRethrowKey = sanitizePracticeKey(state.rethrowKey, 'n');
    lines.push('');
    lines.push('// Grenade practice (verified CS2 Source 2 commands)');
    lines.push('ammo_grenade_limit_total 5');
    lines.push('sv_grenade_trajectory_prac_pipreview 1');
    lines.push(`sv_grenade_trajectory_prac_trailtime ${safeTrail}`);
    lines.push('cl_grenadepreview 1');
    lines.push(`bind "${safeRethrowKey}" "sv_rethrow_last_grenade"`);
  }

  if (state.respawnOnDeath) {
    lines.push('');
    lines.push('// Instant respawn on death');
    lines.push('mp_respawn_on_death_ct 1');
    lines.push('mp_respawn_on_death_t 1');
  }

  if (state.impactMarkers) {
    const safeImpactTime = Math.max(1, Math.min(30, Math.round(state.impactsTime || 10)));
    lines.push('');
    lines.push('// Aim & bullet impact feedback');
    lines.push('sv_showimpacts 1');
    lines.push(`sv_showimpacts_time ${safeImpactTime}`);
  }

  if (state.noclipBindEnabled || state.godMode) {
    lines.push('');
    lines.push('// Optional practice utilities (cheat-flagged)');
    if (state.noclipBindEnabled) {
      const safeNoclipKey = sanitizePracticeKey(state.noclipKey, 'v');
      lines.push(`bind "${safeNoclipKey}" "noclip"`);
    }
    if (state.godMode) {
      const safeGodKey = sanitizePracticeKey(state.godKey ?? 'p', 'p');
      lines.push('// Note: "god" is a toggle in CS2 (bare "god" turns it off on re-exec) — bind to a key instead');
      lines.push(`bind "${safeGodKey}" "god"`);
    }
  }

  if (state.restartGameAtEnd && (state.botsOff || state.endlessRound || state.buyAnywhereAndMoney || state.respawnOnDeath)) {
    lines.push('');
    lines.push('// Apply round settings immediately');
    lines.push('mp_restartgame 1');
  }

  return lines.join('\n');
}

// === VERIFIED DATA §11 - BOMB & ROUND TIMINGS ===
// Plant time: 3.2 s. Detonation: 40 s after plant completes (mp_c4timer 40).
// Defuse: 10 s without a kit, 5 s with a defuse kit.
// Defuse progress does NOT bank: an interrupted defuse restarts from zero.
// Last safe defuse start (elapsed since plant): with kit 35.0 s; without kit 30.0 s.
// Regulation round length before the plant: 1:55 (115 s).

export const CS2_BOMB_TIMINGS = {
  plantDurationSeconds: 3.2,
  detonationSeconds: 40.0,
  defuseNoKitSeconds: 10.0,
  defuseWithKitSeconds: 5.0,
  lastSafeStartNoKitSeconds: 30.0,
  lastSafeStartWithKitSeconds: 35.0,
  regulationRoundSeconds: 115.0, // 1:55
} as const;

export type Cs2BombWindowStatus =
  | 'defuse_possible'
  | 'only_kit_possible'
  | 'too_late'
  | 'defused'
  | 'detonated';

export interface Cs2DefuseSimulationInput {
  elapsedPostPlantSec: number; // 0..40+
  hasKit: boolean;
  isDefusing: boolean;
  defuseProgressSec: number; // 0..defuseDuration (resets to 0 on stop/interrupt)
}

export interface Cs2DefuseSimulationResult {
  elapsedPostPlantSec: number;
  remainingToDetonationSec: number;
  defuseDurationSec: number;
  lastSafeStartSec: number; // 35.0 with kit, 30.0 without kit
  defuseProgressSec: number;
  defuseProgressPct: number;
  defuseTimeLeftSec: number;
  projectedFinishElapsedSec: number;
  spareSecondsIfCompleted: number;
  status: Cs2BombWindowStatus;
  canStickWithCurrentKit: boolean;
  statusHeadline: string;
  statusDetail: string;
}

export function formatSecondsTenth(sec: number): string {
  return Math.max(0, sec).toFixed(1);
}

export function formatSpareSecondsLabel(sec: number): string {
  const clamped = Math.max(0, sec);
  const rounded = Math.round(clamped);
  if (Math.abs(clamped - rounded) < 0.05) {
    return `${rounded} s`;
  }
  return `${clamped.toFixed(1)} s`;
}

export function evaluateCs2BombState(
  input: Cs2DefuseSimulationInput
): Cs2DefuseSimulationResult {
  const elapsed = Math.max(0, input.elapsedPostPlantSec);
  const remaining = Math.max(0, CS2_BOMB_TIMINGS.detonationSeconds - elapsed);
  const defuseDuration = input.hasKit
    ? CS2_BOMB_TIMINGS.defuseWithKitSeconds
    : CS2_BOMB_TIMINGS.defuseNoKitSeconds;
  const lastSafeStart = input.hasKit
    ? CS2_BOMB_TIMINGS.lastSafeStartWithKitSeconds
    : CS2_BOMB_TIMINGS.lastSafeStartNoKitSeconds;

  const progress = input.isDefusing
    ? Math.max(0, Math.min(defuseDuration, input.defuseProgressSec))
    : 0;
  const defuseTimeLeft = Math.max(0, defuseDuration - progress);
  const defuseProgressPct = Math.min(100, (progress / defuseDuration) * 100);
  const projectedFinish = elapsed + defuseTimeLeft;
  const spare = CS2_BOMB_TIMINGS.detonationSeconds - projectedFinish;

  // 1. Check completed defuse before detonation
  if (input.isDefusing && progress >= defuseDuration - 1e-6 && elapsed <= CS2_BOMB_TIMINGS.detonationSeconds + 1e-6) {
    const spareAtFinish = Math.max(0, CS2_BOMB_TIMINGS.detonationSeconds - elapsed);
    const spareText = formatSpareSecondsLabel(spareAtFinish);
    return {
      elapsedPostPlantSec: elapsed,
      remainingToDetonationSec: remaining,
      defuseDurationSec: defuseDuration,
      lastSafeStartSec: lastSafeStart,
      defuseProgressSec: defuseDuration,
      defuseProgressPct: 100,
      defuseTimeLeftSec: 0,
      projectedFinishElapsedSec: elapsed,
      spareSecondsIfCompleted: spareAtFinish,
      status: 'defused',
      canStickWithCurrentKit: true,
      statusHeadline: `Defused — ${spareText} to spare`,
      statusDetail: `Completed ${defuseDuration.toFixed(0)} s defuse at T+${elapsed.toFixed(1)} s with ${spareText} remaining on the 40.0 s fuse.`,
    };
  }

  // 2. Check detonation
  if (elapsed >= CS2_BOMB_TIMINGS.detonationSeconds - 1e-6) {
    return {
      elapsedPostPlantSec: CS2_BOMB_TIMINGS.detonationSeconds,
      remainingToDetonationSec: 0,
      defuseDurationSec: defuseDuration,
      lastSafeStartSec: lastSafeStart,
      defuseProgressSec: progress,
      defuseProgressPct,
      defuseTimeLeftSec: defuseTimeLeft,
      projectedFinishElapsedSec: projectedFinish,
      spareSecondsIfCompleted: spare,
      status: 'detonated',
      canStickWithCurrentKit: false,
      statusHeadline: 'C4 Detonated (40.0 s)',
      statusDetail: 'The 40.0 s detonation fuse expired before a defuse could finish.',
    };
  }

  // 3. Actively defusing check
  if (input.isDefusing) {
    if (projectedFinish > CS2_BOMB_TIMINGS.detonationSeconds + 1e-6) {
      return {
        elapsedPostPlantSec: elapsed,
        remainingToDetonationSec: remaining,
        defuseDurationSec: defuseDuration,
        lastSafeStartSec: lastSafeStart,
        defuseProgressSec: progress,
        defuseProgressPct,
        defuseTimeLeftSec: defuseTimeLeft,
        projectedFinishElapsedSec: projectedFinish,
        spareSecondsIfCompleted: spare,
        status: 'too_late',
        canStickWithCurrentKit: false,
        statusHeadline: 'Too Late — Will Not Finish in Time',
        statusDetail: `Started too late: current defuse would finish at T+${projectedFinish.toFixed(1)} s (> T+40.0 s detonation).`,
      };
    }

    const canKitOnlyGlobally = elapsed > CS2_BOMB_TIMINGS.lastSafeStartNoKitSeconds && progress === 0;
    const spareText = formatSpareSecondsLabel(spare);
    return {
      elapsedPostPlantSec: elapsed,
      remainingToDetonationSec: remaining,
      defuseDurationSec: defuseDuration,
      lastSafeStartSec: lastSafeStart,
      defuseProgressSec: progress,
      defuseProgressPct,
      defuseTimeLeftSec: defuseTimeLeft,
      projectedFinishElapsedSec: projectedFinish,
      spareSecondsIfCompleted: spare,
      status: canKitOnlyGlobally && input.hasKit ? 'only_kit_possible' : 'defuse_possible',
      canStickWithCurrentKit: true,
      statusHeadline: `Defusing (${defuseDuration} s) — Completes at T+${projectedFinish.toFixed(1)} s (${spareText} margin)`,
      statusDetail: 'Do not release — interrupting resets CS2 defuse progress to zero.',
    };
  }

  // 4. Not yet defusing: three core states (defuse possible / only-kit-possible / too late)
  if (elapsed > CS2_BOMB_TIMINGS.lastSafeStartWithKitSeconds + 1e-6) {
    return {
      elapsedPostPlantSec: elapsed,
      remainingToDetonationSec: remaining,
      defuseDurationSec: defuseDuration,
      lastSafeStartSec: lastSafeStart,
      defuseProgressSec: 0,
      defuseProgressPct: 0,
      defuseTimeLeftSec: defuseDuration,
      projectedFinishElapsedSec: projectedFinish,
      spareSecondsIfCompleted: spare,
      status: 'too_late',
      canStickWithCurrentKit: false,
      statusHeadline: 'Too Late — Past 35.0 s Cutoff',
      statusDetail: `Even with a 5 s defuse kit (last safe start 35.0 s), a defuse starting at T+${elapsed.toFixed(1)} s would finish at T+${projectedFinish.toFixed(1)} s > 40.0 s.`,
    };
  }

  if (elapsed > CS2_BOMB_TIMINGS.lastSafeStartNoKitSeconds + 1e-6) {
    return {
      elapsedPostPlantSec: elapsed,
      remainingToDetonationSec: remaining,
      defuseDurationSec: defuseDuration,
      lastSafeStartSec: lastSafeStart,
      defuseProgressSec: 0,
      defuseProgressPct: 0,
      defuseTimeLeftSec: defuseDuration,
      projectedFinishElapsedSec: projectedFinish,
      spareSecondsIfCompleted: spare,
      status: input.hasKit ? 'only_kit_possible' : 'too_late',
      canStickWithCurrentKit: input.hasKit,
      statusHeadline: input.hasKit
        ? 'Only-Kit-Possible Window (30.0 s – 35.0 s)'
        : 'Too Late Without Kit (Only Kit Possible ≤ 35.0 s)',
      statusDetail: input.hasKit
        ? `Past the 30.0 s no-kit cutoff — your 5 s kit can still stick before 35.0 s (${(35.0 - elapsed).toFixed(1)} s buffer left).`
        : `Past the 30.0 s no-kit cutoff (would finish T+${projectedFinish.toFixed(1)} s > T+40.0 s). Only a 5 s defuse kit works up to 35.0 s elapsed.`,
    };
  }

  return {
    elapsedPostPlantSec: elapsed,
    remainingToDetonationSec: remaining,
    defuseDurationSec: defuseDuration,
    lastSafeStartSec: lastSafeStart,
    defuseProgressSec: 0,
    defuseProgressPct: 0,
    defuseTimeLeftSec: defuseDuration,
    projectedFinishElapsedSec: projectedFinish,
    spareSecondsIfCompleted: spare,
    status: 'defuse_possible',
    canStickWithCurrentKit: true,
    statusHeadline: 'Defuse Still Possible',
    statusDetail: `Both 10 s (no kit, cutoff 30.0 s) and 5 s (kit, cutoff 35.0 s) defuses can still complete before 40.0 s.`,
  };
}
