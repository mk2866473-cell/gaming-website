/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DotaAttribute } from './dota2HeroesData';

export const HP_PER_STR = 22;
export const HP_REGEN_PER_STR = 0.1;
export const ARMOR_PER_AGI = 1 / 6; // ~0.16667 per Agility
export const ATTACK_SPEED_PER_AGI = 1;
export const MANA_PER_INT = 12;
export const MANA_REGEN_PER_INT = 0.05;
export const MAGIC_RES_PER_INT = 0.001; // +0.1% base magic res per INT
export const UNIVERSAL_DAMAGE_PER_STAT = 0.7;
export const PRIMARY_DAMAGE_PER_STAT = 1.0;

export const BASE_HERO_HP = 120;
export const BASE_HERO_MANA = 120;
export const BASE_HERO_MAGIC_RES = 0.25; // 25% base
export const BASE_HERO_ATTACK_SPEED = 100;
export const DEFAULT_BAT = 1.7;

export interface HeroAttributePreset {
  id: string;
  name: string;
  attr: DotaAttribute;
  roles: string[];
  baseStr: number;
  strGain: number;
  baseAgi: number;
  agiGain: number;
  baseInt: number;
  intGain: number;
  baseDamage: number;
  baseArmor: number;
  baseHpRegen: number;
  baseManaRegen: number;
  bat: number;
}

export const HERO_ATTRIBUTE_PRESETS: HeroAttributePreset[] = [
  // --- STRENGTH HEROES ---
  {
    id: 'axe',
    name: 'Axe',
    attr: 'strength',
    roles: ['Initiator', 'Durable', 'Disabler'],
    baseStr: 25,
    strGain: 2.8,
    baseAgi: 20,
    agiGain: 2.0,
    baseInt: 18,
    intGain: 1.6,
    baseDamage: 30,
    baseArmor: -1,
    baseHpRegen: 2.5,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'pudge',
    name: 'Pudge',
    attr: 'strength',
    roles: ['Disabler', 'Initiator', 'Durable'],
    baseStr: 25,
    strGain: 3.0,
    baseAgi: 14,
    agiGain: 1.4,
    baseInt: 16,
    intGain: 1.8,
    baseDamage: 45,
    baseArmor: -0.5,
    baseHpRegen: 1.75,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'sven',
    name: 'Sven',
    attr: 'strength',
    roles: ['Carry', 'Disabler', 'Initiator'],
    baseStr: 22,
    strGain: 3.2,
    baseAgi: 21,
    agiGain: 2.2,
    baseInt: 16,
    intGain: 1.3,
    baseDamage: 41,
    baseArmor: 2.0,
    baseHpRegen: 0.75,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'centaur-warrunner',
    name: 'Centaur Warrunner',
    attr: 'strength',
    roles: ['Durable', 'Initiator', 'Disabler'],
    baseStr: 27,
    strGain: 4.0,
    baseAgi: 15,
    agiGain: 1.0,
    baseInt: 15,
    intGain: 1.6,
    baseDamage: 36,
    baseArmor: -1.0,
    baseHpRegen: 4.0,
    baseManaRegen: 0.0,
    bat: 1.7,
  },

  // --- AGILITY HEROES ---
  {
    id: 'juggernaut',
    name: 'Juggernaut',
    attr: 'agility',
    roles: ['Carry', 'Pusher', 'Escape'],
    baseStr: 20,
    strGain: 2.2,
    baseAgi: 34,
    agiGain: 2.8,
    baseInt: 14,
    intGain: 1.4,
    baseDamage: 16,
    baseArmor: 0.5,
    baseHpRegen: 0.5,
    baseManaRegen: 0.0,
    bat: 1.4,
  },
  {
    id: 'anti-mage',
    name: 'Anti-Mage',
    attr: 'agility',
    roles: ['Carry', 'Escape', 'Nuker'],
    baseStr: 19,
    strGain: 1.6,
    baseAgi: 24,
    agiGain: 2.8,
    baseInt: 12,
    intGain: 1.8,
    baseDamage: 29,
    baseArmor: -1.0,
    baseHpRegen: 0.25,
    baseManaRegen: 0.0,
    bat: 1.4,
  },
  {
    id: 'phantom-assassin',
    name: 'Phantom Assassin',
    attr: 'agility',
    roles: ['Carry', 'Escape'],
    baseStr: 19,
    strGain: 2.0,
    baseAgi: 23,
    agiGain: 3.2,
    baseInt: 15,
    intGain: 1.4,
    baseDamage: 30,
    baseArmor: 1.0,
    baseHpRegen: 0.75,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'drow-ranger',
    name: 'Drow Ranger',
    attr: 'agility',
    roles: ['Carry', 'Disabler', 'Pusher'],
    baseStr: 16,
    strGain: 1.9,
    baseAgi: 20,
    agiGain: 2.9,
    baseInt: 15,
    intGain: 1.4,
    baseDamage: 29,
    baseArmor: -1.0,
    baseHpRegen: 0.25,
    baseManaRegen: 0.0,
    bat: 1.7,
  },

  // --- INTELLIGENCE HEROES ---
  {
    id: 'invoker',
    name: 'Invoker',
    attr: 'intelligence',
    roles: ['Carry', 'Nuker', 'Disabler', 'Escape'],
    baseStr: 19,
    strGain: 2.4,
    baseAgi: 14,
    agiGain: 1.9,
    baseInt: 19,
    intGain: 4.0,
    baseDamage: 24,
    baseArmor: -1.0,
    baseHpRegen: 0.25,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'crystal-maiden',
    name: 'Crystal Maiden',
    attr: 'intelligence',
    roles: ['Support', 'Disabler', 'Nuker'],
    baseStr: 17,
    strGain: 2.0,
    baseAgi: 16,
    agiGain: 1.6,
    baseInt: 16,
    intGain: 3.3,
    baseDamage: 28,
    baseArmor: -1.0,
    baseHpRegen: 0.25,
    baseManaRegen: 0.5,
    bat: 1.7,
  },
  {
    id: 'storm-spirit',
    name: 'Storm Spirit',
    attr: 'intelligence',
    roles: ['Carry', 'Escape', 'Nuker', 'Initiator'],
    baseStr: 21,
    strGain: 2.0,
    baseAgi: 22,
    agiGain: 1.7,
    baseInt: 23,
    intGain: 3.7,
    baseDamage: 26,
    baseArmor: 2.0,
    baseHpRegen: 0.5,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'rubick',
    name: 'Rubick',
    attr: 'intelligence',
    roles: ['Support', 'Disabler', 'Nuker'],
    baseStr: 21,
    strGain: 2.0,
    baseAgi: 23,
    agiGain: 2.5,
    baseInt: 25,
    intGain: 3.1,
    baseDamage: 24,
    baseArmor: 0.0,
    baseHpRegen: 0.5,
    baseManaRegen: 0.0,
    bat: 1.7,
  },

  // --- UNIVERSAL HEROES ---
  {
    id: 'abaddon',
    name: 'Abaddon',
    attr: 'universal',
    roles: ['Support', 'Carry', 'Durable'],
    baseStr: 22,
    strGain: 2.2,
    baseAgi: 23,
    agiGain: 1.5,
    baseInt: 19,
    intGain: 1.6,
    baseDamage: 23,
    baseArmor: 0.0,
    baseHpRegen: 0.75,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'vengeful-spirit',
    name: 'Vengeful Spirit',
    attr: 'universal',
    roles: ['Support', 'Carry', 'Disabler', 'Initiator'],
    baseStr: 20,
    strGain: 2.0,
    baseAgi: 21,
    agiGain: 2.1,
    baseInt: 19,
    intGain: 1.5,
    baseDamage: 21,
    baseArmor: 0.5,
    baseHpRegen: 0.5,
    baseManaRegen: 0.0,
    bat: 1.7,
  },
  {
    id: 'windranger',
    name: 'Windranger',
    attr: 'universal',
    roles: ['Carry', 'Disabler', 'Escape', 'Nuker'],
    baseStr: 18,
    strGain: 2.4,
    baseAgi: 17,
    agiGain: 1.4,
    baseInt: 18,
    intGain: 2.4,
    baseDamage: 23,
    baseArmor: -1.0,
    baseHpRegen: 0.25,
    baseManaRegen: 0.0,
    bat: 1.5,
  },
  {
    id: 'magnus',
    name: 'Magnus',
    attr: 'universal',
    roles: ['Initiator', 'Disabler', 'Nuker'],
    baseStr: 25,
    strGain: 3.1,
    baseAgi: 15,
    agiGain: 2.0,
    baseInt: 19,
    intGain: 2.1,
    baseDamage: 24,
    baseArmor: 1.0,
    baseHpRegen: 0.5,
    baseManaRegen: 0.0,
    bat: 1.8,
  },
];

export interface AttributeBonusItem {
  id: string;
  name: string;
  str: number;
  agi: number;
  int: number;
  allStats: number;
  bonusHp?: number;
  bonusMana?: number;
  bonusArmor?: number;
  bonusAttackSpeed?: number;
  bonusDamage?: number;
  bonusHpRegen?: number;
  bonusManaRegen?: number;
  bonusMagicResPct?: number; // e.g. 0.20 for 20%
  description: string;
}

export const ATTRIBUTE_ITEMS_LIST: AttributeBonusItem[] = [
  {
    id: 'iron-branch',
    name: 'Iron Branch',
    str: 0,
    agi: 0,
    int: 0,
    allStats: 1,
    description: '+1 to all attributes (+22 HP, +12 Mana, +1 AS, +0.17 Armor)',
  },
  {
    id: 'bracer',
    name: 'Bracer',
    str: 5,
    agi: 2,
    int: 2,
    allStats: 0,
    bonusDamage: 3,
    bonusHpRegen: 0.75,
    description: '+5 STR, +2 AGI, +2 INT, +3 Damage, +0.75 HP Regen',
  },
  {
    id: 'wraith-band',
    name: 'Wraith Band',
    str: 2,
    agi: 5,
    int: 2,
    allStats: 0,
    bonusArmor: 2,
    bonusAttackSpeed: 6,
    description: '+2 STR, +5 AGI, +2 INT, +2 Armor, +6 Attack Speed',
  },
  {
    id: 'null-talisman',
    name: 'Null Talisman',
    str: 2,
    agi: 2,
    int: 5,
    allStats: 0,
    bonusManaRegen: 0.75,
    description: '+2 STR, +2 AGI, +5 INT, +0.75 Mana Regen, +3% Max Mana',
  },
  {
    id: 'power-treads',
    name: 'Power Treads (Selected Stat)',
    str: 10,
    agi: 0,
    int: 0,
    allStats: 0,
    bonusAttackSpeed: 25,
    description: '+10 Selected Attribute (+220 HP or +10 AS/Armor or +120 MP), +25 Attack Speed',
  },
  {
    id: 'ultimate-orb',
    name: 'Ultimate Orb',
    str: 0,
    agi: 0,
    int: 0,
    allStats: 15,
    description: '+15 to all attributes (+330 HP, +180 Mana, +2.5 Armor, +15 AS)',
  },
  {
    id: 'eye-of-skadi',
    name: 'Eye of Skadi',
    str: 0,
    agi: 0,
    int: 0,
    allStats: 22,
    bonusHp: 220,
    bonusMana: 220,
    description: '+22 all attributes, +220 bonus HP, +220 bonus Mana (Cold Attack slow)',
  },
  {
    id: 'heart-of-tarrasque',
    name: 'Heart of Tarrasque',
    str: 40,
    agi: 0,
    int: 0,
    allStats: 0,
    bonusHp: 250,
    description: '+40 Strength (+880 HP, +4 HP/s regen) + 250 flat HP + 1.6% max HP regen',
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    str: 0,
    agi: 35,
    int: 0,
    allStats: 0,
    bonusAttackSpeed: 30,
    bonusDamage: 20,
    description: '+35 Agility (+5.83 Armor, +35 AS) + 30 AS + 20 Damage + 35% Evasion',
  },
  {
    id: 'scythe-of-vyse',
    name: 'Scythe of Vyse',
    str: 10,
    agi: 10,
    int: 35,
    allStats: 0,
    bonusManaRegen: 8.5,
    description: '+35 INT, +10 STR, +10 AGI, +8.5 Mana Regen, Hex Active',
  },
  {
    id: 'shivas-guard',
    name: "Shiva's Guard",
    str: 0,
    agi: 0,
    int: 0,
    allStats: 8,
    bonusArmor: 15,
    bonusMana: 300,
    description: '+8 all attributes, +15 Armor, +300 Mana, Arctic Blast & Veil aura',
  },
  {
    id: 'apex',
    name: 'Apex (Tier 5 Neutral)',
    str: 75,
    agi: 0,
    int: 0,
    allStats: 0,
    description: '+75 Primary Attribute (or +25 to all stats for Universal heroes)',
  },
];

export interface AttributeCalculatorInput {
  attr: DotaAttribute;
  level: number;
  baseStr: number;
  strGain: number;
  bonusStr: number;
  baseAgi: number;
  agiGain: number;
  bonusAgi: number;
  baseInt: number;
  intGain: number;
  bonusInt: number;
  baseDamage: number;
  bonusFlatDamage: number;
  baseArmor: number;
  bonusFlatArmor: number;
  bonusFlatHp: number;
  bonusFlatMana: number;
  bonusFlatAttackSpeed: number;
  bonusFlatHpRegen: number;
  bonusFlatManaRegen: number;
  bonusItemMagicResPct: number; // e.g. 0.20 for Cloak
  bat: number; // base attack time
}

export interface AttributeDerivedStats {
  totalStr: number;
  totalAgi: number;
  totalInt: number;
  totalAttributes: number;

  // Health & Sustain
  baseHp: number;
  strHp: number;
  bonusFlatHp: number;
  maxHp: number;
  baseHpRegen: number;
  strHpRegen: number;
  bonusFlatHpRegen: number;
  totalHpRegen: number;

  // Mana & Sustain
  baseMana: number;
  intMana: number;
  bonusFlatMana: number;
  maxMana: number;
  baseManaRegen: number;
  intManaRegen: number;
  bonusFlatManaRegen: number;
  totalManaRegen: number;

  // Armor & Physical Defense
  baseArmor: number;
  agiArmor: number;
  bonusFlatArmor: number;
  totalArmor: number;
  physicalDamageReductionPct: number;
  physicalDamageMultiplier: number;
  physicalEhp: number;

  // Magic Defense
  intMagicResPct: number;
  baseMagicResPct: number;
  totalMagicResPct: number;
  magicEhp: number;

  // Attack Speed & DPS
  baseAttackSpeed: number;
  agiAttackSpeed: number;
  bonusFlatAttackSpeed: number;
  totalAttackSpeed: number;
  bat: number;
  attacksPerSecond: number;
  secondsPerAttack: number;

  // Damage
  baseHeroDamage: number;
  attributeDamage: number;
  bonusFlatDamage: number;
  totalAttackDamage: number;
  physicalDps: number;

  // Attribute Breakdown details
  strSummary: string;
  agiSummary: string;
  intSummary: string;
}

export function calculateDota2DerivedStats(
  input: AttributeCalculatorInput,
  baseHpRegen = 0.5,
  baseManaRegen = 0.0
): AttributeDerivedStats {
  const levelBonus = Math.max(0, input.level - 1);

  // Total Attributes
  const totalStr = Math.max(0, Math.round((input.baseStr + input.strGain * levelBonus + input.bonusStr) * 10) / 10);
  const totalAgi = Math.max(0, Math.round((input.baseAgi + input.agiGain * levelBonus + input.bonusAgi) * 10) / 10);
  const totalInt = Math.max(0, Math.round((input.baseInt + input.intGain * levelBonus + input.bonusInt) * 10) / 10);
  const totalAttributes = Math.round((totalStr + totalAgi + totalInt) * 10) / 10;

  // Health
  const baseHp = BASE_HERO_HP;
  const strHp = Math.round(totalStr * HP_PER_STR);
  const bonusFlatHp = input.bonusFlatHp;
  const maxHp = Math.max(1, baseHp + strHp + bonusFlatHp);

  const strHpRegen = Math.round(totalStr * HP_REGEN_PER_STR * 100) / 100;
  const bonusFlatHpRegen = input.bonusFlatHpRegen;
  const totalHpRegen = Math.max(0, Math.round((baseHpRegen + strHpRegen + bonusFlatHpRegen) * 100) / 100);

  // Mana
  const baseMana = BASE_HERO_MANA;
  const intMana = Math.round(totalInt * MANA_PER_INT);
  const bonusFlatMana = input.bonusFlatMana;
  const maxMana = Math.max(0, baseMana + intMana + bonusFlatMana);

  const intManaRegen = Math.round(totalInt * MANA_REGEN_PER_INT * 100) / 100;
  const bonusFlatManaRegen = input.bonusFlatManaRegen;
  const totalManaRegen = Math.max(0, Math.round((baseManaRegen + intManaRegen + bonusFlatManaRegen) * 100) / 100);

  // Armor & Physical Defense
  const baseArmor = input.baseArmor;
  const agiArmor = Math.round((totalAgi * ARMOR_PER_AGI) * 100) / 100;
  const bonusFlatArmor = input.bonusFlatArmor;
  const totalArmor = Math.round((baseArmor + agiArmor + bonusFlatArmor) * 100) / 100;

  // Physical reduction formula: (0.06 * armor) / (1 + 0.06 * |armor|)
  const physicalDamageMultiplier =
    totalArmor >= 0
      ? 1 - (0.06 * totalArmor) / (1 + 0.06 * totalArmor)
      : 1 + (0.06 * Math.abs(totalArmor)) / (1 + 0.06 * Math.abs(totalArmor));

  const physicalDamageReductionPct = Math.round((1 - physicalDamageMultiplier) * 1000) / 10;
  const physicalEhp = Math.round(maxHp / Math.max(0.01, physicalDamageMultiplier));

  // Magic Defense
  // INT grants +0.1% base magic resistance per point
  const intMagicResPct = Math.round(totalInt * MAGIC_RES_PER_INT * 1000) / 10; // in percent
  const baseHeroMagicRes = BASE_HERO_MAGIC_RES + (totalInt * MAGIC_RES_PER_INT);
  // Stacks multiplicatively with item magic resistance: 1 - (1 - base) * (1 - bonus)
  const totalMagicResFactor = 1 - (1 - Math.min(0.99, baseHeroMagicRes)) * (1 - Math.min(0.99, input.bonusItemMagicResPct));
  const totalMagicResPct = Math.round(totalMagicResFactor * 1000) / 10;
  const magicEhp = Math.round(maxHp / Math.max(0.01, 1 - totalMagicResFactor));

  // Attack Speed & Attacks Per Second
  const baseAttackSpeed = BASE_HERO_ATTACK_SPEED;
  const agiAttackSpeed = Math.round(totalAgi);
  const bonusFlatAttackSpeed = input.bonusFlatAttackSpeed;
  // Attack Speed is clamped between 20 and 700 in Dota 2
  const rawAttackSpeed = baseAttackSpeed + agiAttackSpeed + bonusFlatAttackSpeed;
  const totalAttackSpeed = Math.min(700, Math.max(20, Math.round(rawAttackSpeed)));
  const bat = Math.max(0.5, input.bat);
  const attacksPerSecond = Math.round(((totalAttackSpeed / 100) / bat) * 100) / 100;
  const secondsPerAttack = Math.round((bat / (totalAttackSpeed / 100)) * 1000) / 1000;

  // Damage
  let attributeDamage = 0;
  if (input.attr === 'strength') {
    attributeDamage = Math.round(totalStr);
  } else if (input.attr === 'agility') {
    attributeDamage = Math.round(totalAgi);
  } else if (input.attr === 'intelligence') {
    attributeDamage = Math.round(totalInt);
  } else {
    // Universal
    attributeDamage = Math.round((totalStr + totalAgi + totalInt) * UNIVERSAL_DAMAGE_PER_STAT * 10) / 10;
  }

  const baseHeroDamage = input.baseDamage;
  const bonusFlatDamage = input.bonusFlatDamage;
  const totalAttackDamage = Math.round((baseHeroDamage + attributeDamage + bonusFlatDamage) * 10) / 10;
  const physicalDps = Math.round(totalAttackDamage * attacksPerSecond * 10) / 10;

  // Summary Strings
  const strSummary = `+${Math.round(totalStr * HP_PER_STR)} HP · +${(totalStr * HP_REGEN_PER_STR).toFixed(1)} HP/s regen${input.attr === 'strength' ? ' · +' + Math.round(totalStr) + ' Dmg (Primary)' : input.attr === 'universal' ? ' · +' + (totalStr * 0.7).toFixed(1) + ' Dmg (Univ)' : ''}`;
  const agiSummary = `+${(totalAgi / 6).toFixed(2)} Armor · +${Math.round(totalAgi)} Attack Speed${input.attr === 'agility' ? ' · +' + Math.round(totalAgi) + ' Dmg (Primary)' : input.attr === 'universal' ? ' · +' + (totalAgi * 0.7).toFixed(1) + ' Dmg (Univ)' : ''}`;
  const intSummary = `+${Math.round(totalInt * MANA_PER_INT)} Mana · +${(totalInt * MANA_REGEN_PER_INT).toFixed(2)} MP/s regen · +${(totalInt * 0.1).toFixed(1)}% Magic Res${input.attr === 'intelligence' ? ' · +' + Math.round(totalInt) + ' Dmg (Primary)' : input.attr === 'universal' ? ' · +' + (totalInt * 0.7).toFixed(1) + ' Dmg (Univ)' : ''}`;

  return {
    totalStr,
    totalAgi,
    totalInt,
    totalAttributes,
    baseHp,
    strHp,
    bonusFlatHp,
    maxHp,
    baseHpRegen,
    strHpRegen,
    bonusFlatHpRegen,
    totalHpRegen,
    baseMana,
    intMana,
    bonusFlatMana,
    maxMana,
    baseManaRegen,
    intManaRegen,
    bonusFlatManaRegen,
    totalManaRegen,
    baseArmor,
    agiArmor,
    bonusFlatArmor,
    totalArmor,
    physicalDamageReductionPct,
    physicalDamageMultiplier: Math.round(physicalDamageMultiplier * 1000) / 1000,
    physicalEhp,
    intMagicResPct,
    baseMagicResPct: Math.round(baseHeroMagicRes * 1000) / 10,
    totalMagicResPct,
    magicEhp,
    baseAttackSpeed,
    agiAttackSpeed,
    bonusFlatAttackSpeed,
    totalAttackSpeed,
    bat,
    attacksPerSecond,
    secondsPerAttack,
    baseHeroDamage,
    attributeDamage,
    bonusFlatDamage,
    totalAttackDamage,
    physicalDps,
    strSummary,
    agiSummary,
    intSummary,
  };
}
