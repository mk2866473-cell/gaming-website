/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PubgWeaponClass =
  | 'AR'
  | 'SMG'
  | 'DMR'
  | 'SR'
  | 'LMG'
  | 'Shotgun'
  | 'Crossbow';

export type PubgArmorLevel = 0 | 1 | 2 | 3;

export type PubgHitZone = 'chest' | 'head' | 'limbs';

export interface PubgArmorTier {
  level: PubgArmorLevel;
  label: string;
  vestLabel: string;
  helmetLabel: string;
  reduction: number;
}

export const PUBG_ARMOR_TIERS: ReadonlyArray<PubgArmorTier> = [
  {
    level: 0,
    label: 'No Armor (Lv0)',
    vestLabel: 'No Vest (Lv0)',
    helmetLabel: 'No Helmet (Lv0)',
    reduction: 0,
  },
  {
    level: 1,
    label: 'Level 1 (30%)',
    vestLabel: 'Lv1 Vest (-30%)',
    helmetLabel: 'Lv1 Helmet (-30%)',
    reduction: 0.3,
  },
  {
    level: 2,
    label: 'Level 2 (40%)',
    vestLabel: 'Lv2 Vest (-40%)',
    helmetLabel: 'Lv2 Helmet (-40%)',
    reduction: 0.4,
  },
  {
    level: 3,
    label: 'Level 3 (55%)',
    vestLabel: 'Lv3 Vest (-55%)',
    helmetLabel: 'Lv3 Helmet (-55%)',
    reduction: 0.55,
  },
];

export const PUBG_BALLISTICS_META = {
  patchLabel: 'v4.7 (matrix 3.8/3.9)',
  verifiedDate: '2026-12-01',
  targetHp: 100,
  officialTableDisclaimer:
    'Krafton does not publish an official PUBG Mobile / BGMI weapon damage table. Base damage and fire-rate values are cross-verified (2026-12-01, current to v4.7; ballistics matrix 3.8/3.9) and should be re-verified after major patches.',
  hitZoneDisclaimer:
    'Chest / body shots are the verified core (4+ sources on vest reductions). Head and limb multipliers below reflect 217G model assumptions (Head: 2.3× AR/SMG, 2.5× bolt-action SR; Limbs: 0.60× standard, 0.95× SMG) and are not specified for DMR, LMG, Shotgun, or Crossbow.',
} as const;

export interface PubgWeaponSpec {
  id: string;
  name: string;
  weaponClass: PubgWeaponClass;
  ammo: string;
  airdrop: boolean;
  /** Base damage per hit (or total max 9-pellet damage for shotguns). */
  baseDamage: number;
  /** Shotgun per-pellet damage when applicable. */
  pelletDamage?: number;
  pelletCount?: number;
  /** Exact RPM if verified or derived directly from interval; null when table states pump/single-shot without cycle time. */
  rpm: number | null;
  /** Exact fire interval in seconds (`60 / rpm` or verified fixed interval); null if unverified/single-shot. */
  fireIntervalSec: number | null;
  fireRateLabel: string;
  singleSourceRpm?: boolean;
  conflictNote?: string;
  /** Model assumption multipliers from 217G where explicitly published. */
  headMultiplierModel: number | null;
  limbMultiplierModel: number | null;
}

export const PUBG_VERIFIED_WEAPONS: ReadonlyArray<PubgWeaponSpec> = [
  {
    id: 'm416',
    name: 'M416',
    weaponClass: 'AR',
    ammo: '5.56',
    airdrop: false,
    baseDamage: 41,
    rpm: 700,
    fireIntervalSec: 60 / 700,
    fireRateLabel: '700 RPM (0.086s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'akm',
    name: 'AKM',
    weaponClass: 'AR',
    ammo: '7.62',
    airdrop: false,
    baseDamage: 48,
    rpm: 600,
    fireIntervalSec: 0.1,
    fireRateLabel: '600 RPM (0.100s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'groza',
    name: 'Groza (airdrop)',
    weaponClass: 'AR',
    ammo: '7.62',
    airdrop: true,
    baseDamage: 48,
    rpm: 750,
    fireIntervalSec: 0.08,
    fireRateLabel: '750 RPM (0.080s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'beryl-m762',
    name: 'Beryl M762',
    weaponClass: 'AR',
    ammo: '7.62',
    airdrop: false,
    baseDamage: 44,
    rpm: 698,
    fireIntervalSec: 60 / 698,
    fireRateLabel: '698 RPM (0.086s)',
    conflictNote: 'ZG lists 46; shipped at 44 (2+ sources agree).',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'scar-l',
    name: 'SCAR-L',
    weaponClass: 'AR',
    ammo: '5.56',
    airdrop: false,
    baseDamage: 41,
    rpm: 625,
    fireIntervalSec: 60 / 625,
    fireRateLabel: '625 RPM (0.096s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'aug-a3',
    name: 'AUG A3 (airdrop)',
    weaponClass: 'AR',
    ammo: '5.56',
    airdrop: true,
    baseDamage: 41,
    rpm: 700,
    fireIntervalSec: 60 / 700,
    fireRateLabel: '~700 RPM (0.086s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'm16a4',
    name: 'M16A4',
    weaponClass: 'AR',
    ammo: '5.56',
    airdrop: false,
    baseDamage: 41,
    rpm: 800,
    fireIntervalSec: 0.075,
    fireRateLabel: 'burst (0.075s in burst)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'vector',
    name: 'Vector',
    weaponClass: 'SMG',
    ammo: '.45/9mm',
    airdrop: false,
    baseDamage: 31,
    rpm: 1200,
    fireIntervalSec: 60 / 1200,
    fireRateLabel: '1200 RPM† (0.050s)',
    singleSourceRpm: true,
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.95,
  },
  {
    id: 'ump45',
    name: 'UMP45',
    weaponClass: 'SMG',
    ammo: '.45',
    airdrop: false,
    baseDamage: 41,
    rpm: 650,
    fireIntervalSec: 60 / 650,
    fireRateLabel: '650 RPM† (0.092s)',
    singleSourceRpm: true,
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.95,
  },
  {
    id: 'micro-uzi',
    name: 'Micro UZI',
    weaponClass: 'SMG',
    ammo: '9mm',
    airdrop: false,
    baseDamage: 26,
    rpm: 1250,
    fireIntervalSec: 0.048,
    fireRateLabel: '1250 RPM (0.048s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.95,
  },
  {
    id: 'tommy-gun',
    name: 'Tommy Gun',
    weaponClass: 'SMG',
    ammo: '.45',
    airdrop: false,
    baseDamage: 40,
    rpm: 750,
    fireIntervalSec: 0.08,
    fireRateLabel: '750 RPM (0.080s)',
    headMultiplierModel: 2.3,
    limbMultiplierModel: 0.95,
  },
  {
    id: 'mini14',
    name: 'Mini14',
    weaponClass: 'DMR',
    ammo: '5.56',
    airdrop: false,
    baseDamage: 46,
    rpm: 600,
    fireIntervalSec: 0.1,
    fireRateLabel: 'semi (0.100s)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'sks',
    name: 'SKS',
    weaponClass: 'DMR',
    ammo: '7.62',
    airdrop: false,
    baseDamage: 53,
    rpm: 600,
    fireIntervalSec: 0.1,
    fireRateLabel: 'semi/auto (0.100s)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'mk14',
    name: 'Mk14 (airdrop)',
    weaponClass: 'DMR',
    ammo: '7.62',
    airdrop: true,
    baseDamage: 61,
    rpm: 60 / 0.09,
    fireIntervalSec: 0.09,
    fireRateLabel: '0.090s auto (~667 RPM)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'slr',
    name: 'SLR',
    weaponClass: 'DMR',
    ammo: '7.62',
    airdrop: false,
    baseDamage: 58,
    rpm: 600,
    fireIntervalSec: 0.1,
    fireRateLabel: 'semi (0.100s)',
    conflictNote: 'PC guide lists 56; shipped at 58 (2+ sources agree).',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'qbu',
    name: 'QBU',
    weaponClass: 'DMR',
    ammo: '5.56',
    airdrop: false,
    baseDamage: 48,
    rpm: 600,
    fireIntervalSec: 0.1,
    fireRateLabel: 'semi (0.100s)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'vss',
    name: 'VSS',
    weaponClass: 'DMR',
    ammo: '9mm',
    airdrop: false,
    baseDamage: 41,
    rpm: 60 / 0.086,
    fireIntervalSec: 0.086,
    fireRateLabel: '0.086s (~698 RPM)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'kar98k',
    name: 'Kar98k',
    weaponClass: 'SR',
    ammo: '7.62',
    airdrop: false,
    baseDamage: 79,
    rpm: 60 / 1.9,
    fireIntervalSec: 1.9,
    fireRateLabel: 'bolt (1.9s cycle)',
    headMultiplierModel: 2.5,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'awm',
    name: 'AWM (airdrop)',
    weaponClass: 'SR',
    ammo: '.300',
    airdrop: true,
    baseDamage: 105,
    rpm: 60 / 1.85,
    fireIntervalSec: 1.85,
    fireRateLabel: 'bolt (1.85s cycle)',
    headMultiplierModel: 2.5,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'win94',
    name: 'Win94',
    weaponClass: 'SR',
    ammo: '.45',
    airdrop: false,
    baseDamage: 66,
    rpm: 60 / 0.6,
    fireIntervalSec: 0.6,
    fireRateLabel: 'bolt/lever (0.6s)',
    headMultiplierModel: 2.5,
    limbMultiplierModel: 0.6,
  },
  {
    id: 'm249',
    name: 'M249',
    weaponClass: 'LMG',
    ammo: '5.56',
    airdrop: false,
    baseDamage: 45,
    rpm: 800,
    fireIntervalSec: 0.075,
    fireRateLabel: '800 RPM (0.075s)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 's686',
    name: 'S686',
    weaponClass: 'Shotgun',
    ammo: '12 ga',
    airdrop: false,
    baseDamage: 216,
    pelletDamage: 24,
    pelletCount: 9,
    rpm: null,
    fireIntervalSec: null,
    fireRateLabel: 'pump/double',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 's12k',
    name: 'S12K',
    weaponClass: 'Shotgun',
    ammo: '12 ga',
    airdrop: false,
    baseDamage: 198,
    pelletDamage: 22,
    pelletCount: 9,
    rpm: 240,
    fireIntervalSec: 0.25,
    fireRateLabel: 'semi (0.25s)',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
  {
    id: 'crossbow',
    name: 'Crossbow',
    weaponClass: 'Crossbow',
    ammo: 'bolt',
    airdrop: false,
    baseDamage: 105,
    rpm: null,
    fireIntervalSec: null,
    fireRateLabel: 'single shot',
    headMultiplierModel: null,
    limbMultiplierModel: null,
  },
];

export interface PubgDamageMetrics {
  weapon: PubgWeaponSpec;
  armorLevel: PubgArmorLevel;
  hitZone: PubgHitZone;
  usedFallbackChest: boolean;
  appliedMultiplier: number;
  armorReduction: number;
  pelletsCounted: number;
  rawDamagePerHit: number;
  damagePerHitDisplay: string;
  shotsToKill: number;
  fireIntervalMs: number | null;
  ttkMs: number | null;
  ttkFormatted: string;
  dps: number | null;
}

export function getWeaponById(id: string): PubgWeaponSpec {
  return (
    PUBG_VERIFIED_WEAPONS.find((w) => w.id === id) ?? PUBG_VERIFIED_WEAPONS[0]
  );
}

export function formatTtkMs(ttkMs: number | null): string {
  if (ttkMs === null) return 'N/A';
  if (ttkMs === 0) return '0 ms';
  if (ttkMs >= 1000) {
    const sec = ttkMs / 1000;
    return `${Number(sec.toFixed(2))}s`;
  }
  return `${Math.round(ttkMs)}ms`;
}

export function formatDamageValue(dmg: number): string {
  const rounded1 = Math.round(dmg * 10) / 10;
  return Number.isInteger(rounded1) ? String(rounded1) : rounded1.toFixed(1);
}

export function calculateWeaponBallistics(params: {
  weapon: PubgWeaponSpec;
  armorLevel: PubgArmorLevel;
  hitZone?: PubgHitZone;
  pelletsHit?: number;
}): PubgDamageMetrics {
  const { weapon, armorLevel } = params;
  const requestedZone: PubgHitZone = params.hitZone ?? 'chest';
  const armorTier =
    PUBG_ARMOR_TIERS.find((t) => t.level === armorLevel) ?? PUBG_ARMOR_TIERS[0];

  const isShotgun =
    weapon.weaponClass === 'Shotgun' &&
    weapon.pelletDamage !== undefined &&
    weapon.pelletCount !== undefined;

  const pelletsCounted = isShotgun
    ? Math.max(1, Math.min(weapon.pelletCount!, Math.round(params.pelletsHit ?? weapon.pelletCount!)))
    : 1;

  const baseRawDamage = isShotgun
    ? weapon.pelletDamage! * pelletsCounted
    : weapon.baseDamage;

  let effectiveZone: PubgHitZone = requestedZone;
  let appliedMultiplier = 1;
  let usedFallbackChest = false;
  let armorReduction = armorTier.reduction;

  if (requestedZone === 'head') {
    if (weapon.headMultiplierModel !== null) {
      appliedMultiplier = weapon.headMultiplierModel;
    } else {
      effectiveZone = 'chest';
      appliedMultiplier = 1;
      usedFallbackChest = true;
    }
  } else if (requestedZone === 'limbs') {
    if (weapon.limbMultiplierModel !== null) {
      appliedMultiplier = weapon.limbMultiplierModel;
      armorReduction = 0; // limbs do not take chest vest mitigation
    } else {
      effectiveZone = 'chest';
      appliedMultiplier = 1;
      usedFallbackChest = true;
    }
  }

  const rawDamagePerHit = baseRawDamage * appliedMultiplier * (1 - armorReduction);
  const shotsToKill =
    rawDamagePerHit > 0
      ? Math.ceil(PUBG_BALLISTICS_META.targetHp / rawDamagePerHit)
      : 999;

  const fireIntervalMs =
    weapon.fireIntervalSec !== null ? weapon.fireIntervalSec * 1000 : null;

  const ttkMs =
    shotsToKill === 1
      ? 0
      : fireIntervalMs !== null
        ? (shotsToKill - 1) * fireIntervalMs
        : null;

  const dps =
    weapon.rpm !== null ? (rawDamagePerHit * weapon.rpm) / 60 : null;

  return {
    weapon,
    armorLevel,
    hitZone: effectiveZone,
    usedFallbackChest,
    appliedMultiplier,
    armorReduction,
    pelletsCounted,
    rawDamagePerHit,
    damagePerHitDisplay: formatDamageValue(rawDamagePerHit),
    shotsToKill,
    fireIntervalMs,
    ttkMs,
    ttkFormatted: formatTtkMs(ttkMs),
    dps: dps !== null ? Math.round(dps * 10) / 10 : null,
  };
}

export interface PubgWeaponDuelResult {
  armorLevel: PubgArmorLevel;
  hitZone: PubgHitZone;
  left: PubgDamageMetrics;
  right: PubgDamageMetrics;
  winner: 'left' | 'right' | 'tie' | 'incomparable';
  ttkMarginMs: number | null;
  ttkMarginFormatted: string;
}

export function compareWeaponsDuel(params: {
  leftWeapon: PubgWeaponSpec;
  rightWeapon: PubgWeaponSpec;
  armorLevel: PubgArmorLevel;
  hitZone?: PubgHitZone;
  leftPelletsHit?: number;
  rightPelletsHit?: number;
}): PubgWeaponDuelResult {
  const hitZone = params.hitZone ?? 'chest';
  const left = calculateWeaponBallistics({
    weapon: params.leftWeapon,
    armorLevel: params.armorLevel,
    hitZone,
    pelletsHit: params.leftPelletsHit,
  });
  const right = calculateWeaponBallistics({
    weapon: params.rightWeapon,
    armorLevel: params.armorLevel,
    hitZone,
    pelletsHit: params.rightPelletsHit,
  });

  if (left.ttkMs === null || right.ttkMs === null) {
    return {
      armorLevel: params.armorLevel,
      hitZone,
      left,
      right,
      winner: 'incomparable',
      ttkMarginMs: null,
      ttkMarginFormatted: 'N/A',
    };
  }

  const leftRoundedMs = Math.round(left.ttkMs);
  const rightRoundedMs = Math.round(right.ttkMs);
  const diff = Math.abs(leftRoundedMs - rightRoundedMs);

  let winner: PubgWeaponDuelResult['winner'] = 'tie';
  if (diff >= 1) {
    winner = leftRoundedMs < rightRoundedMs ? 'left' : 'right';
  }

  return {
    armorLevel: params.armorLevel,
    hitZone,
    left,
    right,
    winner,
    ttkMarginMs: diff,
    ttkMarginFormatted: formatTtkMs(diff),
  };
}
