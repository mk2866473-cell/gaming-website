/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CodHealthPreset {
  id: string;
  label: string;
  shortLabel: string;
  category: 'multiplayer' | 'warzone' | 'custom';
  hp: number;
  plates: number;
  description: string;
}

// === VERIFIED DATA §3 - HEALTH MODEL & TTK MATH ===
// Core Multiplayer preset: 100 health.
// Warzone preset (labelled on the page "Warzone — MW4 era, Dec 2026"):
// base health 150; each Armor Plate adds 50; spawn = 2 plates (250 effective); maximum 3 plates (300).
// Plate steps offered: 150 (no plates) · 200 (1 plate) · 250 (2 plates) · 300 (3 plates).
// Custom health: any user-entered value.
export const COD_HEALTH_PRESETS: ReadonlyArray<CodHealthPreset> = [
  {
    id: 'mp-100',
    label: 'Core Multiplayer (100 HP)',
    shortLabel: 'Core MP (100 HP)',
    category: 'multiplayer',
    hp: 100,
    plates: 0,
    description: 'Standard Core Multiplayer health pool across modern Call of Duty titles.',
  },
  {
    id: 'wz-150',
    label: 'Warzone — No Plates (150 HP)',
    shortLabel: 'WZ 0 Plates (150 HP)',
    category: 'warzone',
    hp: 150,
    plates: 0,
    description: 'Warzone base player health with zero armor plates active (MW4 era, Dec 2026).',
  },
  {
    id: 'wz-200',
    label: 'Warzone — 1 Plate (200 HP)',
    shortLabel: 'WZ 1 Plate (200 HP)',
    category: 'warzone',
    hp: 200,
    plates: 1,
    description: 'Warzone base 150 HP + 1 Armor Plate (+50 HP).',
  },
  {
    id: 'wz-250',
    label: 'Warzone — 2 Plates / Spawn (250 HP)',
    shortLabel: 'WZ 2 Plates (250 HP)',
    category: 'warzone',
    hp: 250,
    plates: 2,
    description: 'Warzone standard respawn and gulag drop health (150 base HP + 2 Armor Plates).',
  },
  {
    id: 'wz-300',
    label: 'Warzone — 3 Plates / Max (300 HP)',
    shortLabel: 'WZ 3 Plates (300 HP)',
    category: 'warzone',
    hp: 300,
    plates: 3,
    description: 'Warzone maximum 3-plate heavy armored vest health (150 base HP + 3 plates × 50).',
  },
];

export interface CodTtkShotStep {
  shotNumber: number;
  isHeadshot: boolean;
  damageDealt: number;
  hpBefore: number;
  hpAfter: number;
  overkillDamage: number;
  elapsedTimeMs: number;
  elapsedTimeSec: number;
  isBurstDelayAfter: boolean;
}

export interface CodTtkInput {
  damage: number; // user-entered damage per shot (or per pellet if shotgun mode)
  rpm: number; // user-entered cyclic rate of fire
  targetHp: number; // user-entered or preset target health
  // Optional Shotgun Mode
  isShotgunMode?: boolean;
  pelletsPerShot?: number;
  pelletsHit?: number;
  // Optional Headshot Mode
  isHeadshotMode?: boolean;
  headshotMultiplier?: number;
  headshotCount?: number;
  // Optional Burst Mode
  isBurstMode?: boolean;
  burstSize?: number;
  burstDelayMs?: number;
}

export interface CodTtkResult {
  damagePerShot: number;
  rpm: number;
  targetHp: number;
  effectiveDamagePerShot: number;
  pelletsPerShotApplied: number;
  pelletsHitApplied: number;
  pelletsClamped: boolean;
  shotsToKill: number;
  ttkMs: number;
  ttkSec: number;
  cyclicDelayMs: number;
  burstDelaysCrossed: number;
  totalBurstDelayAddedMs: number;
  headshotsCountApplied: number;
  allBodyShotsToKill: number;
  allBodyTtkMs: number;
  allHeadshotsToKill: number;
  allHeadshotsTtkMs: number;
  shotHistory: CodTtkShotStep[];
  isDead: boolean;
  notes: string[];
}

export function calculateCodTtk(input: CodTtkInput): CodTtkResult {
  const safeHp = Math.max(1, input.targetHp);
  const safeRpm = Math.max(1, input.rpm);
  const rawDamage = Math.max(0.01, input.damage);

  // Shotgun mode check: damage per shot = per-pellet damage × clamped pellets hit (<= pellets fired)
  let effectiveDamagePerShot = rawDamage;
  const safePelletsPerShot = Math.max(1, Math.round(input.pelletsPerShot ?? 8));
  const rawPelletsHit = Math.max(1, Math.round(input.pelletsHit ?? safePelletsPerShot));
  const safePelletsHit = Math.min(safePelletsPerShot, rawPelletsHit);
  const pelletsClamped = Boolean(input.isShotgunMode && rawPelletsHit > safePelletsPerShot);
  if (input.isShotgunMode) {
    effectiveDamagePerShot = rawDamage * safePelletsHit;
  }

  const cyclicDelayMs = 60000 / safeRpm;
  const isHeadshotActive = Boolean(input.isHeadshotMode && (input.headshotMultiplier ?? 1.0) > 1.0);
  const headMult = isHeadshotActive ? Math.max(1.0, input.headshotMultiplier ?? 1.4) : 1.0;
  const targetHeadshots = isHeadshotActive ? Math.max(0, input.headshotCount ?? 0) : 0;

  const isBurstActive = Boolean(input.isBurstMode && (input.burstSize ?? 0) > 0 && (input.burstDelayMs ?? 0) > 0);
  const burstSize = isBurstActive ? Math.max(1, input.burstSize ?? 3) : 0;
  const burstDelayMs = isBurstActive ? Math.max(0, input.burstDelayMs ?? 150) : 0;

  const shotHistory: CodTtkShotStep[] = [];
  let remainingHp = safeHp;
  let currentShot = 1;
  let currentTimeMs = 0;
  let burstDelaysCrossed = 0;
  let totalBurstDelayAddedMs = 0;
  let headshotsApplied = 0;

  // Maximum guard of 250 shots
  while (remainingHp > 0 && currentShot <= 250) {
    const isHead = isHeadshotActive && headshotsApplied < targetHeadshots;
    if (isHead) headshotsApplied++;

    const dmgThisShot = isHead ? effectiveDamagePerShot * headMult : effectiveDamagePerShot;
    const hpBefore = remainingHp;
    const hpAfter = Math.max(0, remainingHp - dmgThisShot);
    const overkill = dmgThisShot > hpBefore ? dmgThisShot - hpBefore : 0;

    const isBurstDelayAfter = isBurstActive && currentShot % burstSize === 0 && hpAfter > 0;

    shotHistory.push({
      shotNumber: currentShot,
      isHeadshot: isHead,
      damageDealt: dmgThisShot,
      hpBefore,
      hpAfter,
      overkillDamage: overkill,
      elapsedTimeMs: currentTimeMs,
      elapsedTimeSec: currentTimeMs / 1000,
      isBurstDelayAfter,
    });

    if (hpAfter <= 0) {
      remainingHp = 0;
      break;
    }

    // Advance time for the next shot
    currentTimeMs += cyclicDelayMs;
    if (isBurstDelayAfter) {
      currentTimeMs += burstDelayMs;
      burstDelaysCrossed++;
      totalBurstDelayAddedMs += burstDelayMs;
    }

    remainingHp = hpAfter;
    currentShot++;
  }

  const isDead = remainingHp <= 0;
  const shotsToKill = shotHistory.length;
  const finalShot = shotHistory[shotHistory.length - 1];
  const ttkMs = isDead && finalShot ? finalShot.elapsedTimeMs : 0;
  const ttkSec = ttkMs / 1000;

  // Standard pure body calculation for comparison
  const allBodyShotsToKill = Math.ceil(safeHp / effectiveDamagePerShot);
  const allBodyBursts = isBurstActive && burstSize > 0 ? Math.floor((allBodyShotsToKill - 1) / burstSize) : 0;
  const allBodyTtkMs = (allBodyShotsToKill - 1) * cyclicDelayMs + allBodyBursts * burstDelayMs;

  // Standard pure headshot calculation for comparison
  const headDmg = effectiveDamagePerShot * headMult;
  const allHeadshotsToKill = Math.ceil(safeHp / headDmg);
  const allHeadBursts = isBurstActive && burstSize > 0 ? Math.floor((allHeadshotsToKill - 1) / burstSize) : 0;
  const allHeadshotsTtkMs = (allHeadshotsToKill - 1) * cyclicDelayMs + allHeadBursts * burstDelayMs;

  const notes: string[] = [];
  if (input.isShotgunMode) {
    notes.push(
      `Shotgun Mode Active: ${safePelletsHit} of ${safePelletsPerShot} pellets hitting @ ${rawDamage} dmg = ${effectiveDamagePerShot.toFixed(
        1
      )} total damage per trigger pull.`
    );
    if (pelletsClamped) {
      notes.push(`Pellets hit (${rawPelletsHit}) clamped to pellets fired (${safePelletsPerShot}).`);
    }
  }
  if (isBurstActive) {
    notes.push(
      `Burst Mode Active: ${burstSize}-round burst with ${burstDelayMs} ms delay between bursts (${burstDelaysCrossed} burst delay${
        burstDelaysCrossed === 1 ? '' : 's'
      } crossed).`
    );
  }
  if (isHeadshotActive && targetHeadshots > 0) {
    notes.push(
      `Headshot Mode Active: ${headshotsApplied} headshot${
        headshotsApplied === 1 ? '' : 's'
      } @ ${headMult.toFixed(2)}× multiplier included in the elimination.`
    );
  }
  if (!isDead) {
    notes.push(
      `Target survived 250 shots (${remainingHp.toFixed(
        1
      )} HP remaining). Exact body-shot elimination requires ${allBodyShotsToKill.toLocaleString()} shots.`
    );
  }

  return {
    damagePerShot: rawDamage,
    rpm: safeRpm,
    targetHp: safeHp,
    effectiveDamagePerShot,
    pelletsPerShotApplied: safePelletsPerShot,
    pelletsHitApplied: safePelletsHit,
    pelletsClamped,
    shotsToKill,
    ttkMs,
    ttkSec,
    cyclicDelayMs,
    burstDelaysCrossed,
    totalBurstDelayAddedMs,
    headshotsCountApplied: headshotsApplied,
    allBodyShotsToKill,
    allBodyTtkMs,
    allHeadshotsToKill,
    allHeadshotsTtkMs,
    shotHistory,
    isDead,
    notes,
  };
}
