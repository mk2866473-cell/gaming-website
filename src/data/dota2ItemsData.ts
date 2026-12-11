/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DotaAttribute } from './dota2HeroesData';

export type DotaItemCategory = 'Starting' | 'Boots' | 'Damage' | 'Defense' | 'Caster';
export type DotaBuildPhase = 'Early Game' | 'Mid Game' | 'Late Game';

export interface DotaItemStats {
  str?: number;
  agi?: number;
  int?: number;
  allStats?: number;
  damage?: number;
  attackSpeed?: number;
  armor?: number;
  magicResPct?: number;
  health?: number;
  mana?: number;
  hpRegen?: number;
  manaRegen?: number;
  moveSpeed?: number;
  moveSpeedPct?: number;
  evasionPct?: number;
  lifestealPct?: number;
  spellAmpPct?: number;
}

export interface DotaItem {
  id: string;
  name: string;
  cost: number;
  category: DotaItemCategory;
  defaultPhase: DotaBuildPhase;
  stats: DotaItemStats;
  effectSummary: string;
}

export const DOTA2_ITEMS: DotaItem[] = [
  // --- STARTING & EARLY ---
  {
    id: 'quelling-blade',
    name: 'Quelling Blade',
    cost: 100,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: {},
    effectSummary: '+8 melee / +4 ranged bonus creep damage; Chop Tree active',
  },
  {
    id: 'magic-stick',
    name: 'Magic Stick',
    cost: 200,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: {},
    effectSummary: 'Stores up to 10 charges (15 HP & MP per charge on burst restore)',
  },
  {
    id: 'magic-wand',
    name: 'Magic Wand',
    cost: 450,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { allStats: 3 },
    effectSummary: 'Stores up to 20 charges (15 HP & MP per charge)',
  },
  {
    id: 'bracer',
    name: 'Bracer',
    cost: 505,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { str: 5, agi: 2, int: 2, damage: 3, hpRegen: 0.75 },
    effectSummary: 'Stats double at 25:00 match time for efficient durability',
  },
  {
    id: 'wraith-band',
    name: 'Wraith Band',
    cost: 505,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { str: 2, agi: 5, int: 2, armor: 1.5, attackSpeed: 5 },
    effectSummary: 'Stats double at 25:00 match time for lane trades & armor',
  },
  {
    id: 'null-talisman',
    name: 'Null Talisman',
    cost: 505,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { str: 2, agi: 2, int: 5, manaRegen: 0.75, mana: 30 },
    effectSummary: 'Stats double at 25:00 match time for lane mana sustain',
  },
  {
    id: 'soul-ring',
    name: 'Soul Ring',
    cost: 805,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { str: 6, armor: 2 },
    effectSummary: 'Sacrifice 170 HP to gain 150 temporary mana for 10s',
  },
  {
    id: 'falcon-blade',
    name: 'Falcon Blade',
    cost: 1125,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { health: 200, damage: 14, manaRegen: 1.8 },
    effectSummary: 'Tempo early-game stats for mana-hungry cores',
  },
  {
    id: 'hand-of-midas',
    name: 'Hand of Midas',
    cost: 2200,
    category: 'Starting',
    defaultPhase: 'Early Game',
    stats: { attackSpeed: 35 },
    effectSummary: 'Transmute creep for +160 reliable gold and 2.1x XP',
  },

  // --- BOOTS & MOBILITY ---
  {
    id: 'boots-of-speed',
    name: 'Boots of Speed',
    cost: 500,
    category: 'Boots',
    defaultPhase: 'Early Game',
    stats: { moveSpeed: 45 },
    effectSummary: 'Flat +45 movement speed base component',
  },
  {
    id: 'power-treads',
    name: 'Power Treads',
    cost: 1400,
    category: 'Boots',
    defaultPhase: 'Early Game',
    stats: { allStats: 4, str: 6, attackSpeed: 25, moveSpeed: 45 },
    effectSummary: 'Switch attribute (+10 STR, AGI, or INT) for tread-switching efficiency',
  },
  {
    id: 'phase-boots',
    name: 'Phase Boots',
    cost: 1500,
    category: 'Boots',
    defaultPhase: 'Early Game',
    stats: { damage: 18, armor: 4, moveSpeed: 45 },
    effectSummary: 'Phase active grants +20% melee / +10% ranged move speed & unit walk',
  },
  {
    id: 'arcane-boots',
    name: 'Arcane Boots',
    cost: 1300,
    category: 'Boots',
    defaultPhase: 'Early Game',
    stats: { armor: 2, manaRegen: 0.75, moveSpeed: 45 },
    effectSummary: 'Replenish Mana restores 175 mana to nearby allies (55s CD)',
  },
  {
    id: 'tranquil-boots',
    name: 'Tranquil Boots',
    cost: 925,
    category: 'Boots',
    defaultPhase: 'Early Game',
    stats: { hpRegen: 14, moveSpeed: 65 },
    effectSummary: 'High out-of-combat movement speed & HP regeneration',
  },
  {
    id: 'boots-of-travel',
    name: 'Boots of Travel',
    cost: 2500,
    category: 'Boots',
    defaultPhase: 'Late Game',
    stats: { moveSpeed: 90 },
    effectSummary: 'Upgrades Town Portal Scroll to target allied units & reduces CD to 40s',
  },
  {
    id: 'guardian-greaves',
    name: 'Guardian Greaves',
    cost: 4950,
    category: 'Boots',
    defaultPhase: 'Mid Game',
    stats: { armor: 3, manaRegen: 1.5, hpRegen: 2.5, moveSpeed: 50 },
    effectSummary: 'Mend restores 350 HP & 200 mana + basic dispel on user',
  },
  {
    id: 'blink-dagger',
    name: 'Blink Dagger',
    cost: 2250,
    category: 'Boots',
    defaultPhase: 'Mid Game',
    stats: {},
    effectSummary: 'Instant 1200 range teleport initiation (3s damage cooldown)',
  },
  {
    id: 'force-staff',
    name: 'Force Staff',
    cost: 2200,
    category: 'Boots',
    defaultPhase: 'Mid Game',
    stats: { int: 10, health: 175 },
    effectSummary: 'Pushes target unit 600 units forward for escapes or catch',
  },
  {
    id: 'hurricane-pike',
    name: 'Hurricane Pike',
    cost: 4450,
    category: 'Boots',
    defaultPhase: 'Late Game',
    stats: { str: 15, agi: 20, int: 15, health: 200 },
    effectSummary: '+150 ranged attack range + Thrust pushes hero & enemy apart with 5 fast hits',
  },

  // --- CORE & DAMAGE ---
  {
    id: 'battle-fury',
    name: 'Battle Fury',
    cost: 4100,
    category: 'Damage',
    defaultPhase: 'Early Game',
    stats: { damage: 60, hpRegen: 7.5, manaRegen: 2.75 },
    effectSummary: '70% melee cleave + Quell bonus damage for rapid farming',
  },
  {
    id: 'maelstrom',
    name: 'Maelstrom',
    cost: 2950,
    category: 'Damage',
    defaultPhase: 'Early Game',
    stats: { damage: 25 },
    effectSummary: '30% chance to fire Chain Lightning (135 magic dmg to 4 targets)',
  },
  {
    id: 'mjollnir',
    name: 'Mjollnir',
    cost: 5500,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { damage: 25, attackSpeed: 90 },
    effectSummary: 'Upgraded Chain Lightning (165 dmg to 8 targets) + Static Charge shield',
  },
  {
    id: 'desolator',
    name: 'Desolator',
    cost: 3500,
    category: 'Damage',
    defaultPhase: 'Mid Game',
    stats: { damage: 50 },
    effectSummary: '-6 Armor corruption on hit + Soul Stealer stacks up to +20 bonus damage',
  },
  {
    id: 'diffusal-blade',
    name: 'Diffusal Blade',
    cost: 2500,
    category: 'Damage',
    defaultPhase: 'Early Game',
    stats: { agi: 15, int: 10 },
    effectSummary: 'Burns 40 mana per attack (80% as physical damage) + 4s Inhibit slow',
  },
  {
    id: 'disperser',
    name: 'Disperser',
    cost: 6100,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { agi: 40, int: 10 },
    effectSummary: 'AoE Suppress basic dispel + unslowable haste + 40 mana burn per hit',
  },
  {
    id: 'manta-style',
    name: 'Manta Style',
    cost: 4650,
    category: 'Damage',
    defaultPhase: 'Mid Game',
    stats: { str: 10, agi: 26, int: 10, attackSpeed: 12, moveSpeedPct: 8 },
    effectSummary: 'Creates 2 illusions & applies a basic dispel on cast',
  },
  {
    id: 'sange-and-yasha',
    name: 'Sange and Yasha',
    cost: 4100,
    category: 'Damage',
    defaultPhase: 'Mid Game',
    stats: { str: 16, agi: 16, attackSpeed: 20, moveSpeedPct: 12 },
    effectSummary: '+20% Slow Resistance, +22% Heal & Lifesteal Amplification',
  },
  {
    id: 'radiance',
    name: 'Radiance',
    cost: 4700,
    category: 'Damage',
    defaultPhase: 'Mid Game',
    stats: { damage: 55, evasionPct: 20 },
    effectSummary: '60 magic DPS burn aura in 700 radius + 15% enemy miss chance',
  },
  {
    id: 'orchid-malevolence',
    name: 'Orchid Malevolence',
    cost: 3275,
    category: 'Damage',
    defaultPhase: 'Early Game',
    stats: { attackSpeed: 35, manaRegen: 3.0, hpRegen: 2.0 },
    effectSummary: '5s single-target Silence; bursts for 30% of damage taken at end',
  },
  {
    id: 'bloodthorn',
    name: 'Bloodthorn',
    cost: 6625,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { int: 10, attackSpeed: 100, manaRegen: 3.5, magicResPct: 20 },
    effectSummary: 'Soul Rend silences + grants True Strike & +50 bonus magic damage per hit',
  },
  {
    id: 'silver-edge',
    name: 'Silver Edge',
    cost: 5450,
    category: 'Damage',
    defaultPhase: 'Mid Game',
    stats: { damage: 52, attackSpeed: 35 },
    effectSummary: 'Shadow Walk attack applies Break (disables enemy passives for 4s) & bonus dmg',
  },
  {
    id: 'monkey-king-bar',
    name: 'Monkey King Bar',
    cost: 4700,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { damage: 40, attackSpeed: 45 },
    effectSummary: '80% True Strike vs evasion + 70 bonus magic damage procs',
  },
  {
    id: 'daedalus',
    name: 'Daedalus',
    cost: 5150,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { damage: 88 },
    effectSummary: '30% chance to Critical Strike for 225% physical damage',
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    cost: 5450,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { agi: 35, damage: 25, attackSpeed: 30, evasionPct: 35 },
    effectSummary: '+20% Base Attack Speed bonus & 35% evasion for late-game carries',
  },
  {
    id: 'eye-of-skadi',
    name: 'Eye of Skadi',
    cost: 5300,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { allStats: 22, health: 220, mana: 220 },
    effectSummary: 'BKB-piercing Cold Attack slow + 40% enemy healing & regen reduction',
  },
  {
    id: 'witch-blade',
    name: 'Witch Blade',
    cost: 2775,
    category: 'Damage',
    defaultPhase: 'Early Game',
    stats: { int: 12, attackSpeed: 35, armor: 6, manaRegen: 1.5 },
    effectSummary: 'Projectile poison applies INT-scaled damage-over-time & 25% slow',
  },
  {
    id: 'divine-rapier',
    name: 'Divine Rapier',
    cost: 5600,
    category: 'Damage',
    defaultPhase: 'Late Game',
    stats: { damage: 350, spellAmpPct: 25 },
    effectSummary: 'Toggle between +350 Attack Damage or +25% Spell Amp; drops on death',
  },

  // --- DEFENSE & UTILITY ---
  {
    id: 'black-king-bar',
    name: 'Black King Bar',
    cost: 4050,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: { str: 10, damage: 24 },
    effectSummary: 'Avatar grants Debuff Immunity & +60% Magic Resistance (9s down to 6s)',
  },
  {
    id: 'aghanims-scepter',
    name: "Aghanim's Scepter",
    cost: 4200,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: { allStats: 10, health: 175, mana: 175 },
    effectSummary: 'Upgrades hero ultimate or unlocks a signature 5th ability',
  },
  {
    id: 'aghanims-shard',
    name: "Aghanim's Shard",
    cost: 1400,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: {},
    effectSummary: 'Consumed permanent upgrade unlocking or enhancing a hero skill (0 slots)',
  },
  {
    id: 'blade-mail',
    name: 'Blade Mail',
    cost: 2100,
    category: 'Defense',
    defaultPhase: 'Early Game',
    stats: { damage: 18, armor: 7 },
    effectSummary: 'Passively reflects 20+20% melee attacks; Active reflects 85% of all damage',
  },
  {
    id: 'pipe-of-insight',
    name: 'Pipe of Insight',
    cost: 3725,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: { hpRegen: 8, magicResPct: 25 },
    effectSummary: 'Barrier shields nearby allies for 450 magic damage + aura magic res',
  },
  {
    id: 'crimson-guard',
    name: 'Crimson Guard',
    cost: 3725,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: { health: 250, armor: 8, hpRegen: 12 },
    effectSummary: 'Guard active grants nearby allies 75 + 2.2% Max HP physical damage block',
  },
  {
    id: 'eternal-shroud',
    name: 'Eternal Shroud',
    cost: 3600,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: { str: 14, health: 300, hpRegen: 8, magicResPct: 25 },
    effectSummary: 'Converts 20% of magic damage taken to mana + stacking magic resistance',
  },
  {
    id: 'linkens-sphere',
    name: "Linken's Sphere",
    cost: 4600,
    category: 'Defense',
    defaultPhase: 'Late Game',
    stats: { allStats: 16, hpRegen: 6.5, manaRegen: 4.5 },
    effectSummary: 'Spellblock automatically blocks 1 targeted single-target spell every 14s',
  },
  {
    id: 'lotus-orb',
    name: 'Lotus Orb',
    cost: 3850,
    category: 'Defense',
    defaultPhase: 'Mid Game',
    stats: { armor: 10, hpRegen: 6.5, manaRegen: 4.0, mana: 250 },
    effectSummary: 'Echo Shell applies basic dispel + reflects targeted spells back for 6s',
  },
  {
    id: 'assault-cuirass',
    name: 'Assault Cuirass',
    cost: 5125,
    category: 'Defense',
    defaultPhase: 'Late Game',
    stats: { armor: 15, attackSpeed: 60 },
    effectSummary: 'Aura grants +5 armor/+30 AS to allies/towers & reduces enemy armor by 5',
  },
  {
    id: 'shivas-guard',
    name: "Shiva's Guard",
    cost: 5175,
    category: 'Defense',
    defaultPhase: 'Late Game',
    stats: { allStats: 6, armor: 15, hpRegen: 5 },
    effectSummary: 'Arctic Blast increases spell damage taken by 15% + reduces enemy healing by 25%',
  },
  {
    id: 'heart-of-tarrasque',
    name: 'Heart of Tarrasque',
    cost: 5200,
    category: 'Defense',
    defaultPhase: 'Late Game',
    stats: { str: 40, health: 250, hpRegen: 1.4 },
    effectSummary: 'Restores +1.4% of Max HP per second continuously for siege sustain',
  },
  {
    id: 'satanic',
    name: 'Satanic',
    cost: 5050,
    category: 'Defense',
    defaultPhase: 'Late Game',
    stats: { str: 25, damage: 25, lifestealPct: 25 },
    effectSummary: 'Basic dispel on cast + boosts lifesteal to 200% for 6s',
  },
  {
    id: 'aeon-disk',
    name: 'Aeon Disk',
    cost: 3000,
    category: 'Defense',
    defaultPhase: 'Late Game',
    stats: { health: 250, mana: 300 },
    effectSummary: 'Combo Breaker triggers strong dispel & 2.5s damage immunity below 70% HP',
  },

  // --- CASTER & SUPPORT ---
  {
    id: 'glimmer-cape',
    name: 'Glimmer Cape',
    cost: 2150,
    category: 'Caster',
    defaultPhase: 'Early Game',
    stats: { magicResPct: 25 },
    effectSummary: 'Grants invisibility, +40 move speed & 300 magic barrier to an ally',
  },
  {
    id: 'euls-scepter',
    name: "Eul's Scepter of Divinity",
    cost: 2625,
    category: 'Caster',
    defaultPhase: 'Mid Game',
    stats: { int: 10, manaRegen: 2.5, moveSpeed: 20 },
    effectSummary: 'Cyclones target for 2.5s; applies basic dispel when cast on self',
  },
  {
    id: 'aether-lens',
    name: 'Aether Lens',
    cost: 2275,
    category: 'Caster',
    defaultPhase: 'Early Game',
    stats: { mana: 300, manaRegen: 2.5 },
    effectSummary: 'Increases targeted spell and item cast range by +225 units',
  },
  {
    id: 'spirit-vessel',
    name: 'Spirit Vessel',
    cost: 2780,
    category: 'Caster',
    defaultPhase: 'Early Game',
    stats: { allStats: 12, armor: 2, manaRegen: 1.5, health: 250 },
    effectSummary: 'Soul Release heals allies or deals %HP DoT + reduces enemy healing by 45%',
  },
  {
    id: 'solar-crest',
    name: 'Solar Crest',
    cost: 2600,
    category: 'Caster',
    defaultPhase: 'Early Game',
    stats: { allStats: 6, armor: 6, health: 200, moveSpeed: 20 },
    effectSummary: 'Shine grants ally +400 physical shield, +7 armor & +70 attack speed',
  },
  {
    id: 'scythe-of-vyse',
    name: 'Scythe of Vyse',
    cost: 5200,
    category: 'Caster',
    defaultPhase: 'Late Game',
    stats: { allStats: 10, int: 25, manaRegen: 8.5 },
    effectSummary: 'Instant 3.2s Hex disabling enemy items, passives, and spells',
  },
  {
    id: 'octarine-core',
    name: 'Octarine Core',
    cost: 4800,
    category: 'Caster',
    defaultPhase: 'Late Game',
    stats: { health: 625, mana: 725, manaRegen: 3.0 },
    effectSummary: 'Reduces all ability & item cooldowns by 25%',
  },
  {
    id: 'refresher-orb',
    name: 'Refresher Orb',
    cost: 5000,
    category: 'Caster',
    defaultPhase: 'Late Game',
    stats: { hpRegen: 12, manaRegen: 6.0, damage: 20 },
    effectSummary: 'Instantly resets cooldowns on all hero abilities and items',
  },
  {
    id: 'wind-waker',
    name: 'Wind Waker',
    cost: 6825,
    category: 'Caster',
    defaultPhase: 'Late Game',
    stats: { int: 35, manaRegen: 6.0, moveSpeed: 30 },
    effectSummary: 'Upgraded Cyclone targets allies and lets user steer invulnerably',
  },
];

export interface HeroBaseProfile {
  baseStr: number;
  strGain: number;
  baseAgi: number;
  agiGain: number;
  baseInt: number;
  intGain: number;
  baseDamage: number;
  baseArmor: number;
  baseMoveSpeed: number;
}

const ARCHETYPE_DEFAULTS: Record<DotaAttribute, HeroBaseProfile> = {
  strength: {
    baseStr: 25,
    strGain: 3.3,
    baseAgi: 16,
    agiGain: 1.6,
    baseInt: 16,
    intGain: 1.8,
    baseDamage: 32,
    baseArmor: 2,
    baseMoveSpeed: 300,
  },
  agility: {
    baseStr: 20,
    strGain: 2.2,
    baseAgi: 24,
    agiGain: 3.2,
    baseInt: 18,
    intGain: 1.9,
    baseDamage: 29,
    baseArmor: 1,
    baseMoveSpeed: 305,
  },
  intelligence: {
    baseStr: 18,
    strGain: 2.1,
    baseAgi: 16,
    agiGain: 1.7,
    baseInt: 25,
    intGain: 3.4,
    baseDamage: 27,
    baseArmor: 1,
    baseMoveSpeed: 295,
  },
  universal: {
    baseStr: 21,
    strGain: 2.5,
    baseAgi: 20,
    agiGain: 2.5,
    baseInt: 21,
    intGain: 2.5,
    baseDamage: 26,
    baseArmor: 2,
    baseMoveSpeed: 300,
  },
};

const HERO_BASE_OVERRIDES: Record<string, Partial<HeroBaseProfile>> = {
  'anti-mage': { baseStr: 19, strGain: 1.6, baseAgi: 24, agiGain: 2.8, baseMoveSpeed: 310 },
  axe: { baseStr: 25, strGain: 2.8, baseArmor: 1, baseMoveSpeed: 315 },
  'crystal-maiden': { baseStr: 17, baseInt: 18, intGain: 3.3, baseMoveSpeed: 280 },
  'drow-ranger': { baseAgi: 20, agiGain: 2.9, baseMoveSpeed: 300 },
  earthshaker: { baseStr: 22, strGain: 3.7, baseMoveSpeed: 310 },
  'faceless-void': { baseAgi: 19, agiGain: 3.0, baseMoveSpeed: 300 },
  invoker: { baseStr: 19, agiGain: 1.8, intGain: 4.0, baseMoveSpeed: 285 },
  juggernaut: { baseAgi: 34, agiGain: 2.8, baseMoveSpeed: 305 },
  'legion-commander': { baseStr: 25, strGain: 3.3, baseMoveSpeed: 330 },
  lifestealer: { baseStr: 25, strGain: 2.4, baseAgi: 19, agiGain: 2.6, baseMoveSpeed: 325 },
  lina: { baseInt: 30, intGain: 3.8, baseMoveSpeed: 290 },
  lion: { baseInt: 19, intGain: 3.5, baseMoveSpeed: 290 },
  medusa: { baseStr: 14, baseAgi: 22, agiGain: 3.4, baseInt: 27, intGain: 3.7, baseMoveSpeed: 275 },
  morphling: { baseStr: 23, baseAgi: 24, agiGain: 3.9, baseMoveSpeed: 285 },
  pudge: { baseStr: 25, strGain: 3.0, baseArmor: -1, baseMoveSpeed: 280 },
  'phantom-assassin': { baseAgi: 23, agiGain: 3.2, baseMoveSpeed: 305 },
  'phantom-lancer': { baseAgi: 26, agiGain: 2.8, baseMoveSpeed: 290 },
  slark: { baseAgi: 21, agiGain: 1.7, baseMoveSpeed: 300 },
  sniper: { baseAgi: 27, agiGain: 3.2, baseMoveSpeed: 285 },
  spectre: { baseStr: 21, strGain: 2.5, baseAgi: 25, agiGain: 2.1, baseMoveSpeed: 290 },
  'storm-spirit': { baseInt: 23, intGain: 3.9, baseMoveSpeed: 285 },
  sven: { baseStr: 22, strGain: 3.2, baseMoveSpeed: 325 },
  'templar-assassin': { baseAgi: 23, agiGain: 3.2, baseMoveSpeed: 305 },
  terrorblade: { baseAgi: 22, agiGain: 4.0, baseArmor: 5, baseMoveSpeed: 315 },
  ursa: { baseStr: 25, strGain: 2.6, baseAgi: 18, agiGain: 2.8, baseMoveSpeed: 310 },
  viper: { baseAgi: 21, agiGain: 2.7, baseMoveSpeed: 275 },
  windranger: { baseStr: 18, strGain: 2.6, agiGain: 1.4, intGain: 3.6, baseMoveSpeed: 290 },
  'wraith-king': { baseStr: 22, strGain: 3.0, baseMoveSpeed: 315 },
  zeus: { baseInt: 22, intGain: 3.3, baseMoveSpeed: 315 },
};

export function getHeroBaseProfile(heroId: string, attr: DotaAttribute): HeroBaseProfile {
  return {
    ...ARCHETYPE_DEFAULTS[attr],
    ...(HERO_BASE_OVERRIDES[heroId] || {}),
  };
}

export interface BuildTimelineEntry {
  uid: string;
  item: DotaItem;
  phase: DotaBuildPhase;
  includedInStats: boolean;
}

export interface CalculatedBuildStats {
  totalGoldCost: number;
  activeItemsCost: number;
  str: number;
  agi: number;
  int: number;
  maxHp: number;
  maxMana: number;
  attackDamage: number;
  attackSpeed: number;
  armor: number;
  physicalEhp: number;
  magicResistancePct: number;
  moveSpeed: number;
  hpRegen: number;
  manaRegen: number;
  evasionPct: number;
  lifestealPct: number;
  spellAmpPct: number;
}

export function calculateHeroBuildStats(
  heroId: string,
  heroAttr: DotaAttribute,
  level: number,
  entries: BuildTimelineEntry[]
): CalculatedBuildStats {
  const profile = getHeroBaseProfile(heroId, heroAttr);
  const lvlDelta = Math.max(0, level - 1);

  let str = profile.baseStr + profile.strGain * lvlDelta;
  let agi = profile.baseAgi + profile.agiGain * lvlDelta;
  let int = profile.baseInt + profile.intGain * lvlDelta;

  let bonusDamage = 0;
  let bonusAs = 0;
  let bonusArmor = 0;
  let bonusHp = 0;
  let bonusMana = 0;
  let bonusHpRegen = 0.25;
  let bonusManaRegen = 0.5;
  let flatMs = 0;
  let pctMs = 0;
  let maxBootsMs = 0;
  let evasionKeep = 1; // 1 - evasion stack multiplicatively
  let magicResKeep = 1 - 0.25; // Base 25% magic resistance
  let lifestealPct = 0;
  let spellAmpPct = 0;

  let totalGoldCost = 0;
  let activeItemsCost = 0;
  let heartPercentRegen = 0;

  for (const entry of entries) {
    const it = entry.item;
    totalGoldCost += it.cost;
    if (!entry.includedInStats) continue;
    activeItemsCost += it.cost;

    const s = it.stats;
    if (s.allStats) {
      str += s.allStats;
      agi += s.allStats;
      int += s.allStats;
    }
    if (s.str) str += s.str;
    if (s.agi) agi += s.agi;
    if (s.int) int += s.int;
    if (s.damage) bonusDamage += s.damage;
    if (s.attackSpeed) bonusAs += s.attackSpeed;
    if (s.armor) bonusArmor += s.armor;
    if (s.health) bonusHp += s.health;
    if (s.mana) bonusMana += s.mana;
    if (s.hpRegen) {
      if (it.id === 'heart-of-tarrasque') {
        heartPercentRegen += s.hpRegen;
      } else {
        bonusHpRegen += s.hpRegen;
      }
    }
    if (s.manaRegen) bonusManaRegen += s.manaRegen;
    if (s.moveSpeed) {
      if (it.category === 'Boots') {
        maxBootsMs = Math.max(maxBootsMs, s.moveSpeed);
      } else {
        flatMs += s.moveSpeed;
      }
    }
    if (s.moveSpeedPct) pctMs += s.moveSpeedPct;
    if (s.evasionPct) evasionKeep *= 1 - s.evasionPct / 100;
    if (s.magicResPct) magicResKeep *= 1 - s.magicResPct / 100;
    if (s.lifestealPct) lifestealPct += s.lifestealPct;
    if (s.spellAmpPct) spellAmpPct += s.spellAmpPct;
  }

  // Dota 2 7.3x stat conversions
  const roundedStr = Math.floor(str);
  const roundedAgi = Math.floor(agi);
  const roundedInt = Math.floor(int);

  // Max HP: 120 base + 22 per STR + item bonus HP
  const maxHp = Math.round(120 + roundedStr * 22 + bonusHp);
  // Max Mana: 75 base + 12 per INT + item bonus Mana
  const maxMana = Math.round(75 + roundedInt * 12 + bonusMana);

  // Primary attribute attack damage bonus (Universal gets 0.7 per total attribute)
  let primaryDmg = 0;
  if (heroAttr === 'strength') primaryDmg = roundedStr;
  else if (heroAttr === 'agility') primaryDmg = roundedAgi;
  else if (heroAttr === 'intelligence') primaryDmg = roundedInt;
  else primaryDmg = Math.round((roundedStr + roundedAgi + roundedInt) * 0.7);

  const attackDamage = Math.round(profile.baseDamage + primaryDmg + bonusDamage);
  const attackSpeed = Math.round(100 + roundedAgi + bonusAs);
  const armor = Number((profile.baseArmor + roundedAgi * 0.167 + bonusArmor).toFixed(1));

  // Physical EHP formula: HP / (1 - (0.06 * Armor) / (1 + 0.06 * |Armor|))
  const dmgMultiplier = 1 - (0.06 * armor) / (1 + 0.06 * Math.abs(armor));
  const physicalEhp = Math.round(maxHp / Math.max(0.05, dmgMultiplier));

  // Magic Resistance: base 25% + 0.1% per INT, stacked multiplicatively with items
  const intMagicRes = Math.min(0.3, roundedInt * 0.001);
  const totalMagicResKeep = magicResKeep * (1 - intMagicRes);
  const magicResistancePct = Number(((1 - totalMagicResKeep) * 100).toFixed(1));

  // Move Speed
  const basePlusBoots = profile.baseMoveSpeed + maxBootsMs + flatMs;
  const moveSpeed = Math.min(550, Math.round(basePlusBoots * (1 + pctMs / 100)));

  // Regens
  const hpRegen = Number(
    (roundedStr * 0.1 + bonusHpRegen + (maxHp * heartPercentRegen) / 100).toFixed(1)
  );
  const manaRegen = Number((roundedInt * 0.05 + bonusManaRegen).toFixed(1));
  const evasionPct = Number(((1 - evasionKeep) * 100).toFixed(1));

  return {
    totalGoldCost,
    activeItemsCost,
    str: roundedStr,
    agi: roundedAgi,
    int: roundedInt,
    maxHp,
    maxMana,
    attackDamage,
    attackSpeed,
    armor,
    physicalEhp,
    magicResistancePct,
    moveSpeed,
    hpRegen,
    manaRegen,
    evasionPct,
    lifestealPct,
    spellAmpPct,
  };
}
