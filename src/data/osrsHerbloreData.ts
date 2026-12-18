/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OsrsSkillMethodOption } from './osrsSkillMethodEngine';

export type OsrsHerbloreCategory = 'Finished Potions' | 'Cleaning Herbs';

export interface OsrsHerbloreMethod extends OsrsSkillMethodOption {
  category: OsrsHerbloreCategory;
  herbBase: string;
  secondary: string;
}

/**
 * Verified OSRS Finished Potions (XP awarded ONLY when secondary is added;
 * unfinished potion [clean herb + vial of water] = 0 XP).
 *
 * Excluded from simple per-action model:
 * - Stamina potion (77): 102 XP total = 4 × 25.5 per dose-step
 * - Sanfew serum: partial XP per secondary
 */
export const OSRS_HERBLORE_POTIONS: ReadonlyArray<OsrsHerbloreMethod> = [
  {
    id: 'attack_potion',
    name: 'Attack potion',
    category: 'Finished Potions',
    requiredLevel: 3,
    xpPerAction: 25,
    herbBase: 'Guam',
    secondary: 'Eye of newt',
    materialsSummary: 'Guam potion (unf) + Eye of newt'
  },
  {
    id: 'antipoison',
    name: 'Antipoison',
    category: 'Finished Potions',
    requiredLevel: 5,
    xpPerAction: 37.5,
    herbBase: 'Marrentill',
    secondary: 'Unicorn horn dust',
    materialsSummary: 'Marrentill potion (unf) + Unicorn horn dust'
  },
  {
    id: 'strength_potion',
    name: 'Strength potion',
    category: 'Finished Potions',
    requiredLevel: 12,
    xpPerAction: 50,
    herbBase: 'Tarromin',
    secondary: 'Limpwurt root',
    materialsSummary: 'Tarromin potion (unf) + Limpwurt root'
  },
  {
    id: 'restore_potion',
    name: 'Restore potion',
    category: 'Finished Potions',
    requiredLevel: 22,
    xpPerAction: 62.5,
    herbBase: 'Harralander',
    secondary: "Red spiders' eggs",
    materialsSummary: "Harralander potion (unf) + Red spiders' eggs"
  },
  {
    id: 'energy_potion',
    name: 'Energy potion',
    category: 'Finished Potions',
    requiredLevel: 26,
    xpPerAction: 67.5,
    herbBase: 'Harralander',
    secondary: 'Chocolate dust',
    materialsSummary: 'Harralander potion (unf) + Chocolate dust'
  },
  {
    id: 'defence_potion',
    name: 'Defence potion',
    category: 'Finished Potions',
    requiredLevel: 30,
    xpPerAction: 75,
    herbBase: 'Ranarr weed',
    secondary: 'White berries',
    materialsSummary: 'Ranarr potion (unf) + White berries'
  },
  {
    id: 'agility_potion',
    name: 'Agility potion',
    category: 'Finished Potions',
    requiredLevel: 34,
    xpPerAction: 80,
    herbBase: 'Toadflax',
    secondary: "Toad's legs",
    materialsSummary: "Toadflax potion (unf) + Toad's legs"
  },
  {
    id: 'combat_potion',
    name: 'Combat potion',
    category: 'Finished Potions',
    requiredLevel: 36,
    xpPerAction: 84,
    herbBase: 'Harralander',
    secondary: 'Goat horn dust',
    materialsSummary: 'Harralander potion (unf) + Goat horn dust'
  },
  {
    id: 'prayer_potion',
    name: 'Prayer potion',
    category: 'Finished Potions',
    requiredLevel: 38,
    xpPerAction: 87.5,
    herbBase: 'Ranarr weed',
    secondary: 'Snape grass',
    materialsSummary: 'Ranarr potion (unf) + Snape grass'
  },
  {
    id: 'super_attack',
    name: 'Super attack',
    category: 'Finished Potions',
    requiredLevel: 45,
    xpPerAction: 100,
    herbBase: 'Irit leaf',
    secondary: 'Eye of newt',
    materialsSummary: 'Irit potion (unf) + Eye of newt'
  },
  {
    id: 'superantipoison',
    name: 'Superantipoison',
    category: 'Finished Potions',
    requiredLevel: 48,
    xpPerAction: 106.3,
    herbBase: 'Irit leaf',
    secondary: 'Unicorn horn dust',
    materialsSummary: 'Irit potion (unf) + Unicorn horn dust'
  },
  {
    id: 'fishing_potion',
    name: 'Fishing potion',
    category: 'Finished Potions',
    requiredLevel: 50,
    xpPerAction: 112.5,
    herbBase: 'Avantoe',
    secondary: 'Snape grass',
    materialsSummary: 'Avantoe potion (unf) + Snape grass'
  },
  {
    id: 'super_energy',
    name: 'Super energy',
    category: 'Finished Potions',
    requiredLevel: 52,
    xpPerAction: 117.5,
    herbBase: 'Avantoe',
    secondary: 'Mort myre fungus',
    materialsSummary: 'Avantoe potion (unf) + Mort myre fungus'
  },
  {
    id: 'hunter_potion',
    name: 'Hunter potion',
    category: 'Finished Potions',
    requiredLevel: 53,
    xpPerAction: 120,
    herbBase: 'Avantoe',
    secondary: 'Kebbit teeth dust',
    materialsSummary: 'Avantoe potion (unf) + Kebbit teeth dust'
  },
  {
    id: 'super_strength',
    name: 'Super strength',
    category: 'Finished Potions',
    requiredLevel: 55,
    xpPerAction: 125,
    herbBase: 'Kwuarm',
    secondary: 'Limpwurt root',
    materialsSummary: 'Kwuarm potion (unf) + Limpwurt root'
  },
  {
    id: 'weapon_poison',
    name: 'Weapon poison',
    category: 'Finished Potions',
    requiredLevel: 60,
    xpPerAction: 137.5,
    herbBase: 'Kwuarm',
    secondary: 'Dragon scale dust',
    materialsSummary: 'Kwuarm potion (unf) + Dragon scale dust'
  },
  {
    id: 'super_restore',
    name: 'Super restore',
    category: 'Finished Potions',
    requiredLevel: 63,
    xpPerAction: 142.5,
    herbBase: 'Snapdragon',
    secondary: "Red spiders' eggs",
    materialsSummary: "Snapdragon potion (unf) + Red spiders' eggs"
  },
  {
    id: 'super_defence',
    name: 'Super defence',
    category: 'Finished Potions',
    requiredLevel: 66,
    xpPerAction: 150,
    herbBase: 'Cadantine',
    secondary: 'White berries',
    materialsSummary: 'Cadantine potion (unf) + White berries'
  },
  {
    id: 'antidote_plus',
    name: 'Antidote+',
    category: 'Finished Potions',
    requiredLevel: 68,
    xpPerAction: 155,
    herbBase: 'Toadflax (in coconut milk)',
    secondary: 'Yew roots',
    materialsSummary: 'Toadflax (coconut milk) + Yew roots'
  },
  {
    id: 'antifire_potion',
    name: 'Antifire potion',
    category: 'Finished Potions',
    requiredLevel: 69,
    xpPerAction: 157.5,
    herbBase: 'Lantadyme',
    secondary: 'Dragon scale dust',
    materialsSummary: 'Lantadyme potion (unf) + Dragon scale dust'
  },
  {
    id: 'divine_super_attack',
    name: 'Divine super attack potion',
    category: 'Finished Potions',
    requiredLevel: 70,
    xpPerAction: 2,
    herbBase: 'Super attack(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Super attack(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'divine_super_strength',
    name: 'Divine super strength potion',
    category: 'Finished Potions',
    requiredLevel: 70,
    xpPerAction: 2,
    herbBase: 'Super strength(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Super strength(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'divine_super_defence',
    name: 'Divine super defence potion',
    category: 'Finished Potions',
    requiredLevel: 70,
    xpPerAction: 2,
    herbBase: 'Super defence(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Super defence(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'ranging_potion',
    name: 'Ranging potion',
    category: 'Finished Potions',
    requiredLevel: 72,
    xpPerAction: 162.5,
    herbBase: 'Dwarf weed',
    secondary: 'Wine of Zamorak',
    materialsSummary: 'Dwarf weed potion (unf) + Wine of Zamorak'
  },
  {
    id: 'divine_ranging',
    name: 'Divine ranging potion',
    category: 'Finished Potions',
    requiredLevel: 74,
    xpPerAction: 2,
    herbBase: 'Ranging potion(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Ranging potion(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'magic_potion',
    name: 'Magic potion',
    category: 'Finished Potions',
    requiredLevel: 76,
    xpPerAction: 172.5,
    herbBase: 'Lantadyme',
    secondary: 'Potato cactus',
    materialsSummary: 'Lantadyme potion (unf) + Potato cactus'
  },
  {
    id: 'divine_magic',
    name: 'Divine magic potion',
    category: 'Finished Potions',
    requiredLevel: 78,
    xpPerAction: 2,
    herbBase: 'Magic potion(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Magic potion(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'zamorak_brew',
    name: 'Zamorak brew',
    category: 'Finished Potions',
    requiredLevel: 78,
    xpPerAction: 175,
    herbBase: 'Torstol',
    secondary: 'Jangerberries',
    materialsSummary: 'Torstol potion (unf) + Jangerberries'
  },
  {
    id: 'antidote_plus_plus',
    name: 'Antidote++',
    category: 'Finished Potions',
    requiredLevel: 79,
    xpPerAction: 177.5,
    herbBase: 'Irit leaf (in coconut milk)',
    secondary: 'Magic roots',
    materialsSummary: 'Irit leaf (coconut milk) + Magic roots'
  },
  {
    id: 'bastion_potion',
    name: 'Bastion potion',
    category: 'Finished Potions',
    requiredLevel: 80,
    xpPerAction: 155,
    herbBase: 'Cadantine (in vial of blood)',
    secondary: 'Wine of Zamorak',
    materialsSummary: 'Cadantine blood potion (unf) + Wine of Zamorak'
  },
  {
    id: 'battlemage_potion',
    name: 'Battlemage potion',
    category: 'Finished Potions',
    requiredLevel: 80,
    xpPerAction: 155,
    herbBase: 'Cadantine (in vial of blood)',
    secondary: 'Potato cactus',
    materialsSummary: 'Cadantine blood potion (unf) + Potato cactus'
  },
  {
    id: 'saradomin_brew',
    name: 'Saradomin brew',
    category: 'Finished Potions',
    requiredLevel: 81,
    xpPerAction: 180,
    herbBase: 'Toadflax',
    secondary: 'Crushed nest',
    materialsSummary: 'Toadflax potion (unf) + Crushed nest'
  },
  {
    id: 'weapon_poison_plus_plus',
    name: 'Weapon poison++',
    category: 'Finished Potions',
    requiredLevel: 82,
    xpPerAction: 190,
    herbBase: 'Nightshade (in coconut milk)',
    secondary: 'Poison ivy berries',
    materialsSummary: 'Nightshade (coconut milk) + Poison ivy berries'
  },
  {
    id: 'extended_antifire',
    name: 'Extended antifire',
    category: 'Finished Potions',
    requiredLevel: 84,
    xpPerAction: 110,
    herbBase: 'Antifire potion(4)',
    secondary: 'Lava scale shard ×4',
    materialsSummary: 'Antifire potion(4) + Lava scale shard ×4'
  },
  {
    id: 'ancient_brew',
    name: 'Ancient brew',
    category: 'Finished Potions',
    requiredLevel: 85,
    xpPerAction: 190,
    herbBase: 'Dwarf weed',
    secondary: 'Nihil dust',
    materialsSummary: 'Dwarf weed potion (unf) + Nihil dust'
  },
  {
    id: 'divine_bastion',
    name: 'Divine bastion potion',
    category: 'Finished Potions',
    requiredLevel: 86,
    xpPerAction: 2,
    herbBase: 'Bastion potion(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Bastion potion(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'divine_battlemage',
    name: 'Divine battlemage potion',
    category: 'Finished Potions',
    requiredLevel: 86,
    xpPerAction: 2,
    herbBase: 'Battlemage potion(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Battlemage potion(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'anti_venom',
    name: 'Anti-venom',
    category: 'Finished Potions',
    requiredLevel: 87,
    xpPerAction: 120,
    herbBase: 'Antidote++(4)',
    secondary: "Zulrah's scales ×20",
    materialsSummary: "Antidote++(4) + Zulrah's scales ×20"
  },
  {
    id: 'menaphite_remedy',
    name: 'Menaphite remedy',
    category: 'Finished Potions',
    requiredLevel: 88,
    xpPerAction: 200,
    herbBase: 'Dwarf weed',
    secondary: 'Lily of the sands',
    materialsSummary: 'Dwarf weed potion (unf) + Lily of the sands'
  },
  {
    id: 'super_combat_potion',
    name: 'Super combat potion',
    category: 'Finished Potions',
    requiredLevel: 90,
    xpPerAction: 150,
    herbBase: 'Super attack(4) + Super strength(4) + Super defence(4)',
    secondary: 'Torstol',
    materialsSummary: 'Super atk/str/def(4) + Torstol'
  },
  {
    id: 'forgotten_brew',
    name: 'Forgotten brew',
    category: 'Finished Potions',
    requiredLevel: 91,
    xpPerAction: 145,
    herbBase: 'Ancient brew(4)',
    secondary: 'Ancient essence ×80',
    materialsSummary: 'Ancient brew(4) + Ancient essence ×80'
  },
  {
    id: 'super_antifire',
    name: 'Super antifire',
    category: 'Finished Potions',
    requiredLevel: 92,
    xpPerAction: 130,
    herbBase: 'Antifire potion(4)',
    secondary: 'Crushed superior dragon bones',
    materialsSummary: 'Antifire potion(4) + Crushed superior dragon bones'
  },
  {
    id: 'anti_venom_plus',
    name: 'Anti-venom+',
    category: 'Finished Potions',
    requiredLevel: 94,
    xpPerAction: 125,
    herbBase: 'Anti-venom(4)',
    secondary: 'Torstol',
    materialsSummary: 'Anti-venom(4) + Torstol'
  },
  {
    id: 'divine_super_combat',
    name: 'Divine super combat potion',
    category: 'Finished Potions',
    requiredLevel: 97,
    xpPerAction: 2,
    herbBase: 'Super combat potion(4)',
    secondary: 'Crystal dust ×4',
    materialsSummary: 'Super combat potion(4) + Crystal dust ×4 (0.5 XP/dose)'
  },
  {
    id: 'extended_super_antifire',
    name: 'Extended super antifire',
    category: 'Finished Potions',
    requiredLevel: 98,
    xpPerAction: 160,
    herbBase: 'Super antifire potion(4)',
    secondary: 'Lava scale shard ×4',
    materialsSummary: 'Super antifire potion(4) + Lava scale shard ×4'
  }
];

/**
 * Verified OSRS Herb Cleaning XP (exact fractions used in calculation).
 */
export const OSRS_HERBLORE_CLEANING: ReadonlyArray<OsrsHerbloreMethod> = [
  {
    id: 'clean_guam',
    name: 'Clean Guam leaf',
    category: 'Cleaning Herbs',
    requiredLevel: 3,
    xpPerAction: 2.5,
    herbBase: 'Grimy guam leaf',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy guam leaf → Clean guam leaf'
  },
  {
    id: 'clean_marrentill',
    name: 'Clean Marrentill',
    category: 'Cleaning Herbs',
    requiredLevel: 5,
    xpPerAction: 3.75,
    herbBase: 'Grimy marrentill',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy marrentill → Clean marrentill'
  },
  {
    id: 'clean_tarromin',
    name: 'Clean Tarromin',
    category: 'Cleaning Herbs',
    requiredLevel: 11,
    xpPerAction: 5,
    herbBase: 'Grimy tarromin',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy tarromin → Clean tarromin'
  },
  {
    id: 'clean_harralander',
    name: 'Clean Harralander',
    category: 'Cleaning Herbs',
    requiredLevel: 20,
    xpPerAction: 6.25,
    herbBase: 'Grimy harralander',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy harralander → Clean harralander'
  },
  {
    id: 'clean_ranarr',
    name: 'Clean Ranarr weed',
    category: 'Cleaning Herbs',
    requiredLevel: 25,
    xpPerAction: 7.5,
    herbBase: 'Grimy ranarr weed',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy ranarr weed → Clean ranarr weed'
  },
  {
    id: 'clean_toadflax',
    name: 'Clean Toadflax',
    category: 'Cleaning Herbs',
    requiredLevel: 30,
    xpPerAction: 8,
    herbBase: 'Grimy toadflax',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy toadflax → Clean toadflax'
  },
  {
    id: 'clean_irit',
    name: 'Clean Irit leaf',
    category: 'Cleaning Herbs',
    requiredLevel: 40,
    xpPerAction: 8.75,
    herbBase: 'Grimy irit leaf',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy irit leaf → Clean irit leaf'
  },
  {
    id: 'clean_avantoe',
    name: 'Clean Avantoe',
    category: 'Cleaning Herbs',
    requiredLevel: 48,
    xpPerAction: 10,
    herbBase: 'Grimy avantoe',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy avantoe → Clean avantoe'
  },
  {
    id: 'clean_kwuarm',
    name: 'Clean Kwuarm',
    category: 'Cleaning Herbs',
    requiredLevel: 54,
    xpPerAction: 11.25,
    herbBase: 'Grimy kwuarm',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy kwuarm → Clean kwuarm'
  },
  {
    id: 'clean_snapdragon',
    name: 'Clean Snapdragon',
    category: 'Cleaning Herbs',
    requiredLevel: 59,
    xpPerAction: 11.8,
    herbBase: 'Grimy snapdragon',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy snapdragon → Clean snapdragon'
  },
  {
    id: 'clean_cadantine',
    name: 'Clean Cadantine',
    category: 'Cleaning Herbs',
    requiredLevel: 65,
    xpPerAction: 12.5,
    herbBase: 'Grimy cadantine',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy cadantine → Clean cadantine'
  },
  {
    id: 'clean_lantadyme',
    name: 'Clean Lantadyme',
    category: 'Cleaning Herbs',
    requiredLevel: 67,
    xpPerAction: 13.1,
    herbBase: 'Grimy lantadyme',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy lantadyme → Clean lantadyme'
  },
  {
    id: 'clean_dwarf_weed',
    name: 'Clean Dwarf weed',
    category: 'Cleaning Herbs',
    requiredLevel: 70,
    xpPerAction: 13.75,
    herbBase: 'Grimy dwarf weed',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy dwarf weed → Clean dwarf weed'
  },
  {
    id: 'clean_torstol',
    name: 'Clean Torstol',
    category: 'Cleaning Herbs',
    requiredLevel: 75,
    xpPerAction: 15,
    herbBase: 'Grimy torstol',
    secondary: 'Clean by hand',
    materialsSummary: 'Grimy torstol → Clean torstol'
  }
];

export const OSRS_HERBLORE_ALL_METHODS: ReadonlyArray<OsrsHerbloreMethod> = [
  ...OSRS_HERBLORE_POTIONS,
  ...OSRS_HERBLORE_CLEANING
];
