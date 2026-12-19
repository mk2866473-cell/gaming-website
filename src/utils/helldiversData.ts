/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HelldiversWeapon {
  id: string;
  name: string;
  shortName: string;
  damage: number; // Single shot or full pellet burst
  pelletCount?: number;
  rpm: number;
  magSize: number;
  reloadTime: number; // seconds
  verticalRecoil: number;
  horizontalRecoil: number;
  spread: number;
  ergonomics: number;
  apLevel: number; // 1: Light, 2: Medium, 3: Heavy, 4: Anti-Tank
  apLabel: 'Light AP' | 'Medium AP' | 'Heavy AP' | 'Anti-Tank';
  damageType: 'Kinetic Ballistic' | 'Energy Laser' | 'Plasma Explosive' | 'Heavy Shell' | 'Flame';
  tier: 'S-Tier' | 'A-Tier' | 'B-Tier';
  isMeta?: boolean;
  description: string;
  soundType: 'rifle' | 'shotgun' | 'laser' | 'explosive' | 'plasma' | 'flame';
}

export interface HelldiversEnemy {
  id: string;
  name: string;
  faction: 'Terminids' | 'Automatons' | 'Illuminate';
  armorLevel: number; // 0 to 5
  baseHp: number;
  weakspotHp: number;
  weakspotMultiplier: number;
  description: string;
  weakspotHint: string;
  tacticalNote: string;
}

export const HELLDIVERS_WEAPONS: HelldiversWeapon[] = [
  {
    id: 'sg-225-breaker',
    name: 'SG-225 Breaker',
    shortName: 'Breaker',
    damage: 320, // 40 x 8 pellets
    pelletCount: 8,
    rpm: 300,
    magSize: 13,
    reloadTime: 2.7,
    verticalRecoil: 50,
    horizontalRecoil: 40,
    spread: 45,
    ergonomics: 60,
    apLevel: 1,
    apLabel: 'Light AP',
    damageType: 'Kinetic Ballistic',
    tier: 'S-Tier',
    isMeta: true,
    description: 'High-burst automatic shotgun with 13-round magazine. Shreds unarmored flesh and bug sacs rapidly.',
    soundType: 'shotgun'
  },
  {
    id: 'las-16-sickle',
    name: 'LAS-16 Sickle',
    shortName: 'Sickle',
    damage: 55,
    rpm: 750,
    magSize: 100,
    reloadTime: 2.0,
    verticalRecoil: 15,
    horizontalRecoil: 10,
    spread: 5,
    ergonomics: 85,
    apLevel: 1,
    apLabel: 'Light AP',
    damageType: 'Energy Laser',
    tier: 'S-Tier',
    isMeta: true,
    description: '750 RPM laser rifle with pinpoint accuracy, near-zero recoil, and infinite battery heat sink mechanics.',
    soundType: 'laser'
  },
  {
    id: 'plas-1-scorcher',
    name: 'PLAS-1 Scorcher',
    shortName: 'Scorcher',
    damage: 200,
    rpm: 250,
    magSize: 15,
    reloadTime: 2.8,
    verticalRecoil: 45,
    horizontalRecoil: 25,
    spread: 8,
    ergonomics: 60,
    apLevel: 2,
    apLabel: 'Medium AP',
    damageType: 'Plasma Explosive',
    tier: 'S-Tier',
    isMeta: true,
    description: 'Explosive plasma rifle dealing ~200 damage per bolt. Bypasses Scout Strider front shields and damages weak joints.',
    soundType: 'plasma'
  },
  {
    id: 'flam-40-flamethrower',
    name: 'FLAM-40 Flamethrower',
    shortName: 'Flamethrower',
    damage: 350,
    rpm: 300,
    magSize: 75,
    reloadTime: 3.5,
    verticalRecoil: 20,
    horizontalRecoil: 15,
    spread: 25,
    ergonomics: 55,
    apLevel: 3,
    apLabel: 'Heavy AP',
    damageType: 'Flame',
    tier: 'S-Tier',
    isMeta: true,
    description: 'FLAM-40 chemical sprayer that melts Charger leg armor and Terminid swarms with continuous napalm streams.',
    soundType: 'flame'
  },
  {
    id: 'las-5-scythe',
    name: 'LAS-5 Scythe',
    shortName: 'Scythe',
    damage: 350, // Per second continuous DPS representation
    rpm: 100,
    magSize: 100,
    reloadTime: 2.0,
    verticalRecoil: 5,
    horizontalRecoil: 3,
    spread: 2,
    ergonomics: 90,
    apLevel: 1,
    apLabel: 'Light AP',
    damageType: 'Energy Laser',
    tier: 'B-Tier',
    description: 'Continuous energy beam delivering 350 DPS sustained beam damage with zero recoil.',
    soundType: 'laser'
  },
  {
    id: 'ar-61-tenderizer',
    name: 'AR-61 Tenderizer',
    shortName: 'Tenderizer',
    damage: 95,
    rpm: 600,
    magSize: 35,
    reloadTime: 2.5,
    verticalRecoil: 35,
    horizontalRecoil: 18,
    spread: 6,
    ergonomics: 75,
    apLevel: 1,
    apLabel: 'Light AP',
    damageType: 'Kinetic Ballistic',
    tier: 'A-Tier',
    description: 'High-caliber assault rifle firing 95-damage rounds with exceptional stability and precision grouping.',
    soundType: 'rifle'
  },
  {
    id: 'jar-5-dominator',
    name: 'JAR-5 Dominator',
    shortName: 'Dominator',
    damage: 275,
    rpm: 250,
    magSize: 15,
    reloadTime: 3.0,
    verticalRecoil: 65,
    horizontalRecoil: 35,
    spread: 12,
    ergonomics: 35,
    apLevel: 2,
    apLabel: 'Medium AP',
    damageType: 'Heavy Shell',
    tier: 'S-Tier',
    isMeta: true,
    description: 'Heavy explosive penetrator rounds staggering medium targets and Devastators with 275 high-impact damage.',
    soundType: 'rifle'
  },
  {
    id: 'ar-23-liberator',
    name: 'AR-23 Liberator',
    shortName: 'Liberator',
    damage: 65,
    rpm: 640,
    magSize: 45,
    reloadTime: 2.1,
    verticalRecoil: 30,
    horizontalRecoil: 15,
    spread: 10,
    ergonomics: 70,
    apLevel: 1,
    apLabel: 'Light AP',
    damageType: 'Kinetic Ballistic',
    tier: 'A-Tier',
    description: 'Standard issue Super Earth rifle with 45-round magazines, balanced fire rate, and reliable handling.',
    soundType: 'rifle'
  },
  {
    id: 'sg-8s-slugger',
    name: 'SG-8S Slugger',
    shortName: 'Slugger',
    damage: 280,
    rpm: 80,
    magSize: 16,
    reloadTime: 3.2,
    verticalRecoil: 70,
    horizontalRecoil: 30,
    spread: 15,
    ergonomics: 45,
    apLevel: 2,
    apLabel: 'Medium AP',
    damageType: 'Heavy Shell',
    tier: 'A-Tier',
    description: 'Solid heavy slug delivering 280 armor-piercing kinetic impact and stagger.',
    soundType: 'shotgun'
  },
  {
    id: 'r-36-eruptor',
    name: 'R-36 Eruptor',
    shortName: 'Eruptor',
    damage: 580,
    rpm: 30,
    magSize: 5,
    reloadTime: 3.5,
    verticalRecoil: 90,
    horizontalRecoil: 40,
    spread: 5,
    ergonomics: 30,
    apLevel: 3,
    apLabel: 'Heavy AP',
    damageType: 'Heavy Shell',
    tier: 'S-Tier',
    description: 'Bolt-action shrapnel cannon. High explosive radius destroys fabricators and bug holes.',
    soundType: 'explosive'
  }
];

export const HELLDIVERS_ENEMIES: HelldiversEnemy[] = [
  {
    id: 'bile-titan',
    name: 'Bile Titan',
    faction: 'Terminids',
    armorLevel: 5,
    baseHp: 3500,
    weakspotHp: 2500,
    weakspotMultiplier: 2.0,
    description: 'Massive towering arachnid spewing acidic bile. Forehead and underbelly sacs are vulnerable.',
    weakspotHint: 'Forehead headplate (Anti-Tank) or Underbelly Sac (Primary/Explosive)',
    tacticalNote: 'Fixed HP scaling. HP does not scale with mission difficulty multipliers.'
  },
  {
    id: 'charger',
    name: 'Charger',
    faction: 'Terminids',
    armorLevel: 4,
    baseHp: 1200,
    weakspotHp: 800,
    weakspotMultiplier: 1.5,
    description: 'Armored behemoth that rushes players. Butt and stripped front legs are vulnerable.',
    weakspotHint: 'Exposed Green Abdomen or Stripped Front Leg Armor',
    tacticalNote: 'Fixed HP scaling. HP does not scale with mission difficulty multipliers.'
  },
  {
    id: 'hulk',
    name: 'Hulk',
    faction: 'Automatons',
    armorLevel: 4,
    baseHp: 1500,
    weakspotHp: 750,
    weakspotMultiplier: 2.0,
    description: 'Heavy bipedal bot with flamethrower/buzzsaw and glowing red eye visor weakspot.',
    weakspotHint: 'Glowing Red Eye Visor (1-2 AC shots) or Heat Sinks on Back',
    tacticalNote: 'Fixed HP scaling. HP does not scale with mission difficulty multipliers.'
  },
  {
    id: 'devastator',
    name: 'Devastator',
    faction: 'Automatons',
    armorLevel: 2,
    baseHp: 500,
    weakspotHp: 150,
    weakspotMultiplier: 3.0,
    description: 'Medium combat bot with heavy chassis. Headshot is instant kill.',
    weakspotHint: 'Center Head (150 HP)',
    tacticalNote: 'Fixed HP scaling. HP does not scale with mission difficulty multipliers.'
  },
  {
    id: 'bile-spewer',
    name: 'Bile Spewer',
    faction: 'Terminids',
    armorLevel: 2,
    baseHp: 900,
    weakspotHp: 400,
    weakspotMultiplier: 2.0,
    description: 'Swollen artillery bug storing volatile acid in its glowing green abdomen.',
    weakspotHint: 'Glowing Green Head/Abdomen Sac',
    tacticalNote: 'Fixed HP scaling. HP does not scale with mission difficulty multipliers.'
  },
  {
    id: 'factory-strider',
    name: 'Factory Strider',
    faction: 'Automatons',
    armorLevel: 5,
    baseHp: 8000,
    weakspotHp: 4000,
    weakspotMultiplier: 1.5,
    description: 'Massive multi-fab walker deploying Devastators and firing top cannon turret.',
    weakspotHint: 'Top Turret Eye or Belly Bay Doors',
    tacticalNote: 'Fixed HP scaling. HP does not scale with mission difficulty multipliers.'
  }
];
