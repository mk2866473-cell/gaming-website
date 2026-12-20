/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// PS99 Mastery cumulative XP table (Levels 1 to 99, total ~1,120,000 XP)
// Quadratic/smooth scaling curve authentic to Pet Simulator 99
export const PS99_MASTERY_XP_TABLE: number[] = [
  0,      // Level 1
  100,    // Level 2
  250,    // Level 3
  450,    // Level 4
  700,    // Level 5
  1000,   // Level 6
  1400,   // Level 7
  1900,   // Level 8
  2500,   // Level 9
  3200,   // Level 10
  4000,   // Level 11
  4900,   // Level 12
  5900,   // Level 13
  7000,   // Level 14
  8200,   // Level 15
  9500,   // Level 16
  11000,  // Level 17
  12600,  // Level 18
  14300,  // Level 19
  16200,  // Level 20
  18200,  // Level 21
  20400,  // Level 22
  22800,  // Level 23
  25400,  // Level 24
  28200,  // Level 25
  31200,  // Level 26
  34400,  // Level 27
  37800,  // Level 28
  41400,  // Level 29
  45200,  // Level 30
  49300,  // Level 31
  53700,  // Level 32
  58400,  // Level 33
  63400,  // Level 34
  68700,  // Level 35
  74300,  // Level 36
  80200,  // Level 37
  86400,  // Level 38
  92900,  // Level 39
  99700,  // Level 40
  107000, // Level 41
  114800, // Level 42
  123100, // Level 43
  131900, // Level 44
  141200, // Level 45
  151000, // Level 46
  161300, // Level 47
  172100, // Level 48
  183400, // Level 49
  195200, // Level 50
  208000, // Level 51
  222000, // Level 52
  237200, // Level 53
  253600, // Level 54
  271200, // Level 55
  290000, // Level 56
  310000, // Level 57
  331200, // Level 58
  353600, // Level 59
  377200, // Level 60
  402000, // Level 61
  428000, // Level 62
  455200, // Level 63
  483600, // Level 64
  513200, // Level 65
  544000, // Level 66
  576000, // Level 67
  609200, // Level 68
  643600, // Level 69
  679200, // Level 70
  716000, // Level 71
  754000, // Level 72
  793200, // Level 73
  833600, // Level 74
  875200, // Level 75
  918000, // Level 76
  962000, // Level 77
  1007200,// Level 78
  1053600,// Level 79
  1101200 // Level 80
].concat([
  1150000, 1200000, 1251000, 1303000, 1356000,
  1410000, 1465000, 1521000, 1578000, 1636000, // 81-90
  1695000, 1755000, 1816000, 1878000, 1941000,
  2005000, 2070000, 2136000, 2204000                  // 91-99
]);

export const PS99_MAX_MASTERY_XP = PS99_MASTERY_XP_TABLE[99]; // ~2.2M XP

export interface MasteryActionOption {
  id: string;
  name: string;
  xpPerAction: number;
  unit: string;
}

export interface MasteryTrack {
  id: string;
  name: string;
  iconName: string;
  description: string;
  actions: MasteryActionOption[];
  perks: {
    level: number;
    perk: string;
  }[];
}

export const PS99_MASTERY_TRACKS: MasteryTrack[] = [
  {
    id: 'eggs',
    name: 'Eggs Mastery',
    iconName: 'Egg',
    description: 'Hatch normal and exclusive eggs to gain mastery XP and unlock auto-hatch speed, cheaper eggs, and free hatches.',
    actions: [
      { id: 'normal-egg', name: 'Normal Egg', xpPerAction: 0.4, unit: 'eggs' },
      { id: 'exclusive-egg', name: 'Exclusive Egg', xpPerAction: 25000, unit: 'exclusive eggs' }
    ],
    perks: [
      { level: 50, perk: 'Faster Egg Hatching speed + increased hatch luck' },
      { level: 75, perk: 'Reduced coin cost when opening eggs' },
      { level: 85, perk: 'Massive auto-hatch speed boost' },
      { level: 92, perk: 'Bonus chance to hatch Golden and Rainbow variants directly' },
      { level: 96, perk: 'Maximum hatch speed cap increased' },
      { level: 99, perk: 'Free Egg Hatching: eggs no longer consume coins' }
    ]
  },
  {
    id: 'fishing',
    name: 'Fishing Mastery',
    iconName: 'Fish',
    description: 'Cast your line in fishing spots across the world to boost catch rates and unlock Corrum/Huge fishing odds.',
    actions: [
      { id: 'fishing-cast', name: 'Fishing Cast', xpPerAction: 25, unit: 'casts' }
    ],
    perks: [
      { level: 50, perk: 'Faster bite times and increased shard drop rates' },
      { level: 75, perk: 'Deep water fishing unlocked with better rod luck' },
      { level: 85, perk: 'Increased chance to reel in Magic Shards & Chests' },
      { level: 92, perk: 'Substantially reduced catch struggle mini-game resistance' },
      { level: 96, perk: 'Higher odds for secret and rare fish catches' },
      { level: 99, perk: 'Doubled fishing yields and max Huge Poseidon catch chance' }
    ]
  },
  {
    id: 'superior-chests',
    name: 'Superior Mini Chests',
    iconName: 'Package',
    description: 'Break naturally spawning Superior Mini Chests in endgame breakable areas for 3,000 XP per chest.',
    actions: [
      { id: 'superior-chest', name: 'Superior Mini Chest', xpPerAction: 3000, unit: 'chests' }
    ],
    perks: [
      { level: 50, perk: 'Increased Superior Mini Chest spawn frequency' },
      { level: 75, perk: 'Higher drop rate of diamond bags from mini chests' },
      { level: 85, perk: 'Rare item loot table enhanced for Superior Chests' },
      { level: 92, perk: 'Supercharged break speed against mini chests' },
      { level: 96, perk: 'Maximum diamond multiplier on chest breaks' },
      { level: 99, perk: 'Superior Chests yield doubled item drops and bonus gems' }
    ]
  },
  {
    id: 'breakables',
    name: 'Breakables Mastery',
    iconName: 'Hammer',
    description: 'Break coins, crates, safes, and vaults in any world zone (1 XP gained per 3 breakables destroyed).',
    actions: [
      { id: 'breakables', name: 'Breakables Destroyed', xpPerAction: 0.333, unit: 'breakables' }
    ],
    perks: [
      { level: 50, perk: 'Bonus currency drops from broken objects' },
      { level: 75, perk: 'Critical break chance increased across all zones' },
      { level: 85, perk: 'Increased safe and vault spawn frequency' },
      { level: 92, perk: 'Explosive chain-reaction break damage boosted' },
      { level: 96, perk: 'Endgame zone break speed boosted' },
      { level: 99, perk: 'Breakables drop permanent doubled bonus currency' }
    ]
  },
  {
    id: 'potions',
    name: 'Potions Mastery',
    iconName: 'FlaskConical',
    description: 'Drink and upgrade potions to gain mastery XP, prolong potion buff durations, and unlock automatic brewing.',
    actions: [
      { id: 'drink-t1', name: 'Drink Tier 1', xpPerAction: 2, unit: 'potions' },
      { id: 'drink-t5', name: 'Drink Tier 5', xpPerAction: 18, unit: 'potions' },
      { id: 'drink-t8', name: 'Drink Tier 8', xpPerAction: 90, unit: 'potions' },
      { id: 'upgrade-t8', name: 'Upgrade T8 → T9', xpPerAction: 300, unit: 'potions' }
    ],
    perks: [
      { level: 50, perk: 'Upgraded potion buff durations extended' },
      { level: 75, perk: 'Cost discount when upgrading high-tier potions' },
      { level: 85, perk: 'Doubled potion duration on Tier 7+ potions' },
      { level: 92, perk: 'Free extra potion active slot unlocked' },
      { level: 96, perk: 'Potion craft output has chance to duplicate' },
      { level: 99, perk: 'Auto-brew potions with zero combine failures' }
    ]
  },
  {
    id: 'enchants',
    name: 'Enchants Mastery',
    iconName: 'BookOpen',
    description: 'Upgrade enchant books to gain mastery XP, expand book loadout effectiveness, and unlock high-tier fusions.',
    actions: [
      { id: 'upgrade-b5', name: 'Upgrade Book T5 → T6', xpPerAction: 120, unit: 'books' },
      { id: 'upgrade-b8', name: 'Upgrade Book T8 → T9', xpPerAction: 320, unit: 'books' }
    ],
    perks: [
      { level: 50, perk: 'Equipped enchant book power boosted' },
      { level: 75, perk: 'Enchant upgrade diamond cost reduced' },
      { level: 85, perk: 'Increased soft-cap threshold for stacked enchants' },
      { level: 92, perk: 'Bonus free enchant slot unlock eligibility' },
      { level: 96, perk: 'Chance to craft upgraded enchant books for free' },
      { level: 99, perk: 'Auto-upgrade enchant books in bulk without limits' }
    ]
  },
  {
    id: 'economy',
    name: 'Economy Mastery',
    iconName: 'Store',
    description: 'Buy items from vending machines and merchants across the world.',
    actions: [
      { id: 'vend-basic', name: 'Basic Vending Machine', xpPerAction: 20, unit: 'purchases' },
      { id: 'vend-superior', name: 'Superior Vending Machine', xpPerAction: 1000, unit: 'purchases' }
    ],
    perks: [
      { level: 50, perk: 'Vending machine stock restock speed doubled' },
      { level: 75, perk: 'Discount on all merchant diamond purchases' },
      { level: 85, perk: 'Bonus merchant inventory slots unlocked' },
      { level: 99, perk: 'Instant restocks for all vending machines' }
    ]
  },
  {
    id: 'fruit',
    name: 'Fruit Mastery',
    iconName: 'Apple',
    description: 'Consume fruits or craft Rainbow and Shiny fruits.',
    actions: [
      { id: 'eat-normal', name: 'Eat Normal Fruit', xpPerAction: 20, unit: 'fruits' },
      { id: 'craft-rainbow', name: 'Craft Rainbow Fruit', xpPerAction: 30, unit: 'crafts' }
    ],
    perks: [
      { level: 50, perk: 'Fruit duration extended' },
      { level: 99, perk: 'Infinite fruit duration while farming zones' }
    ]
  },
  {
    id: 'keys',
    name: 'Keys Mastery',
    iconName: 'Key',
    description: 'Use Crystal, MVP, Tech, Void, and Secret keys at chests.',
    actions: [
      { id: 'key-crystal', name: 'Crystal Key', xpPerAction: 100, unit: 'keys' },
      { id: 'key-treasure', name: 'Treasure Hideout Key', xpPerAction: 1000, unit: 'keys' }
    ],
    perks: [
      { level: 50, perk: 'Higher chance to receive top-tier loot from chests' },
      { level: 99, perk: 'Treasure Hideout cooldown halved & boosted Huge odds' }
    ]
  },
  {
    id: 'digging',
    name: 'Digging Mastery',
    iconName: 'Pickaxe',
    description: 'Mine blocks in the Fossil Digsite and Advanced Digsite.',
    actions: [
      { id: 'dig-stone', name: 'Stone Block', xpPerAction: 7, unit: 'blocks' },
      { id: 'dig-adv-5', name: 'Advanced Digsite (Tier 5)', xpPerAction: 35, unit: 'blocks' }
    ],
    perks: [
      { level: 50, perk: 'Faster digging speed through hard stone' },
      { level: 99, perk: 'Maximum Huge Fossil Dragon excavation odds' }
    ]
  },
  {
    id: 'gifts',
    name: 'Gifts Mastery',
    iconName: 'Gift',
    description: 'Open Gift Bundles, Seed Bags, Charm Stones, and timed Free Gifts.',
    actions: [
      { id: 'gift-large-bag', name: 'Large Gift Bag', xpPerAction: 25, unit: 'bags' },
      { id: 'gift-charm-stone', name: 'Charm Stone', xpPerAction: 65, unit: 'stones' }
    ],
    perks: [
      { level: 50, perk: 'Higher tier rewards from opened gift bags' },
      { level: 99, perk: 'Bulk gift opening without animation delay' }
    ]
  },
  {
    id: 'pets',
    name: 'Pets Mastery',
    iconName: 'PawPrint',
    description: 'Use the Gold/Rainbow machines or enroll pets in the Daycare.',
    actions: [
      { id: 'pet-gold-machine', name: 'Gold Machine (per pet)', xpPerAction: 0.01, unit: 'pets' },
      { id: 'pet-daycare-normal', name: 'Daycare Normal (per pet)', xpPerAction: 10, unit: 'pets' }
    ],
    perks: [
      { level: 50, perk: 'Bonus Daycare diamond rewards' },
      { level: 99, perk: 'Both Machines Discount & instant Daycare pickup' }
    ]
  },
  {
    id: 'fusing',
    name: 'Fusing Mastery',
    iconName: 'Sparkle',
    description: 'Fuse pets in the Fuse Machine.',
    actions: [
      { id: 'fuse-normal', name: 'Fuse Normal (per pet)', xpPerAction: 0.5, unit: 'pets' }
    ],
    perks: [
      { level: 50, perk: 'Higher probability of crafting Mythical tier fused pets' },
      { level: 99, perk: 'Bulk auto-fuse unlocked with maximum outcome luck' }
    ]
  }
];

export const PS99_MILESTONE_LEVELS = [50, 75, 85, 92, 96, 99];
