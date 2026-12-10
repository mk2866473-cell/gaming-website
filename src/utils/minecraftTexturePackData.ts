/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import JSZip from 'jszip';

export interface TextureItemDef {
  id: string;
  name: string;
  category: 'weapons' | 'tools' | 'armor' | 'items' | 'blocks' | 'gui';
  relPath: string; // e.g. "item/diamond_sword.png"
  width: number;
  height: number;
  tags: string[];
  primaryColor: string;
  secondaryColor: string;
}

export interface MinecraftVersionTarget {
  id: string;
  label: string;
  packFormat: number;
  useLegacyPaths: boolean; // 1.12.2 and older use "items" & "blocks" plural
}

export const MINECRAFT_VERSIONS: MinecraftVersionTarget[] = [
  { id: '1.21.4', label: '1.21.4 (Latest)', packFormat: 46, useLegacyPaths: false },
  { id: '1.21.2-1.21.3', label: '1.21.2 – 1.21.3', packFormat: 42, useLegacyPaths: false },
  { id: '1.21-1.21.1', label: '1.21 – 1.21.1', packFormat: 34, useLegacyPaths: false },
  { id: '1.20.5-1.20.6', label: '1.20.5 – 1.20.6', packFormat: 32, useLegacyPaths: false },
  { id: '1.20.3-1.20.4', label: '1.20.3 – 1.20.4', packFormat: 22, useLegacyPaths: false },
  { id: '1.20-1.20.2', label: '1.20 – 1.20.2', packFormat: 18, useLegacyPaths: false },
  { id: '1.19.4', label: '1.19.4', packFormat: 13, useLegacyPaths: false },
  { id: '1.19-1.19.3', label: '1.19 – 1.19.3', packFormat: 12, useLegacyPaths: false },
  { id: '1.18', label: '1.18 – 1.18.2', packFormat: 8, useLegacyPaths: false },
  { id: '1.17', label: '1.17 – 1.17.1', packFormat: 7, useLegacyPaths: false },
  { id: '1.16', label: '1.16.2 – 1.16.5', packFormat: 6, useLegacyPaths: false },
  { id: '1.14-1.15', label: '1.14 – 1.15.2', packFormat: 4, useLegacyPaths: false },
  { id: '1.12.2', label: '1.11 – 1.12.2 (Legacy)', packFormat: 3, useLegacyPaths: true },
  { id: '1.8.9', label: '1.6.1 – 1.8.9 (PvP Classic)', packFormat: 1, useLegacyPaths: true },
];

/**
 * Curated basics library of ~100 of the most frequently customized textures
 * in Minecraft PvP, aesthetic, and survival resource packs.
 */
export const CURATED_TEXTURES: TextureItemDef[] = [
  // --- WEAPONS (12) ---
  { id: 'diamond_sword', name: 'Diamond Sword', category: 'weapons', relPath: 'item/diamond_sword.png', width: 16, height: 16, tags: ['pvp', 'weapon', 'sword', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#78350f' },
  { id: 'netherite_sword', name: 'Netherite Sword', category: 'weapons', relPath: 'item/netherite_sword.png', width: 16, height: 16, tags: ['weapon', 'sword', 'netherite'], primaryColor: '#312e81', secondaryColor: '#18181b' },
  { id: 'iron_sword', name: 'Iron Sword', category: 'weapons', relPath: 'item/iron_sword.png', width: 16, height: 16, tags: ['weapon', 'sword', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#78350f' },
  { id: 'golden_sword', name: 'Golden Sword', category: 'weapons', relPath: 'item/golden_sword.png', width: 16, height: 16, tags: ['weapon', 'sword', 'gold'], primaryColor: '#facc15', secondaryColor: '#78350f' },
  { id: 'stone_sword', name: 'Stone Sword', category: 'weapons', relPath: 'item/stone_sword.png', width: 16, height: 16, tags: ['weapon', 'sword', 'stone'], primaryColor: '#94a3b8', secondaryColor: '#78350f' },
  { id: 'wooden_sword', name: 'Wooden Sword', category: 'weapons', relPath: 'item/wooden_sword.png', width: 16, height: 16, tags: ['weapon', 'sword', 'wood'], primaryColor: '#b45309', secondaryColor: '#451a03' },
  { id: 'bow', name: 'Bow (Standby)', category: 'weapons', relPath: 'item/bow.png', width: 16, height: 16, tags: ['pvp', 'bow', 'ranged'], primaryColor: '#b45309', secondaryColor: '#f8fafc' },
  { id: 'crossbow', name: 'Crossbow', category: 'weapons', relPath: 'item/crossbow_standby.png', width: 16, height: 16, tags: ['ranged', 'crossbow'], primaryColor: '#9a3412', secondaryColor: '#cbd5e1' },
  { id: 'trident', name: 'Trident', category: 'weapons', relPath: 'item/trident.png', width: 16, height: 16, tags: ['weapon', 'water', 'trident'], primaryColor: '#06b6d4', secondaryColor: '#0e7490' },
  { id: 'arrow', name: 'Arrow', category: 'weapons', relPath: 'item/arrow.png', width: 16, height: 16, tags: ['pvp', 'arrow', 'ammo'], primaryColor: '#64748b', secondaryColor: '#f1f5f9' },
  { id: 'spectral_arrow', name: 'Spectral Arrow', category: 'weapons', relPath: 'item/spectral_arrow.png', width: 16, height: 16, tags: ['arrow', 'glowing'], primaryColor: '#eab308', secondaryColor: '#fef08a' },
  { id: 'mace', name: 'Mace', category: 'weapons', relPath: 'item/mace.png', width: 16, height: 16, tags: ['weapon', 'smash', 'heavy'], primaryColor: '#71717a', secondaryColor: '#d97706' },

  // --- TOOLS (16) ---
  { id: 'diamond_pickaxe', name: 'Diamond Pickaxe', category: 'tools', relPath: 'item/diamond_pickaxe.png', width: 16, height: 16, tags: ['mining', 'diamond', 'pickaxe'], primaryColor: '#22d3ee', secondaryColor: '#78350f' },
  { id: 'netherite_pickaxe', name: 'Netherite Pickaxe', category: 'tools', relPath: 'item/netherite_pickaxe.png', width: 16, height: 16, tags: ['mining', 'netherite', 'pickaxe'], primaryColor: '#27272a', secondaryColor: '#18181b' },
  { id: 'iron_pickaxe', name: 'Iron Pickaxe', category: 'tools', relPath: 'item/iron_pickaxe.png', width: 16, height: 16, tags: ['mining', 'iron', 'pickaxe'], primaryColor: '#e2e8f0', secondaryColor: '#78350f' },
  { id: 'golden_pickaxe', name: 'Golden Pickaxe', category: 'tools', relPath: 'item/golden_pickaxe.png', width: 16, height: 16, tags: ['mining', 'gold', 'pickaxe'], primaryColor: '#facc15', secondaryColor: '#78350f' },
  { id: 'diamond_axe', name: 'Diamond Axe', category: 'tools', relPath: 'item/diamond_axe.png', width: 16, height: 16, tags: ['pvp', 'wood', 'axe', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#78350f' },
  { id: 'netherite_axe', name: 'Netherite Axe', category: 'tools', relPath: 'item/netherite_axe.png', width: 16, height: 16, tags: ['wood', 'axe', 'netherite'], primaryColor: '#27272a', secondaryColor: '#18181b' },
  { id: 'iron_axe', name: 'Iron Axe', category: 'tools', relPath: 'item/iron_axe.png', width: 16, height: 16, tags: ['wood', 'axe', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#78350f' },
  { id: 'diamond_shovel', name: 'Diamond Shovel', category: 'tools', relPath: 'item/diamond_shovel.png', width: 16, height: 16, tags: ['digging', 'shovel', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#78350f' },
  { id: 'netherite_shovel', name: 'Netherite Shovel', category: 'tools', relPath: 'item/netherite_shovel.png', width: 16, height: 16, tags: ['digging', 'shovel', 'netherite'], primaryColor: '#27272a', secondaryColor: '#18181b' },
  { id: 'iron_shovel', name: 'Iron Shovel', category: 'tools', relPath: 'item/iron_shovel.png', width: 16, height: 16, tags: ['digging', 'shovel', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#78350f' },
  { id: 'diamond_hoe', name: 'Diamond Hoe', category: 'tools', relPath: 'item/diamond_hoe.png', width: 16, height: 16, tags: ['farming', 'hoe', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#78350f' },
  { id: 'netherite_hoe', name: 'Netherite Hoe', category: 'tools', relPath: 'item/netherite_hoe.png', width: 16, height: 16, tags: ['farming', 'hoe', 'netherite'], primaryColor: '#27272a', secondaryColor: '#18181b' },
  { id: 'shears', name: 'Shears', category: 'tools', relPath: 'item/shears.png', width: 16, height: 16, tags: ['wool', 'shears', 'tool'], primaryColor: '#94a3b8', secondaryColor: '#cbd5e1' },
  { id: 'flint_and_steel', name: 'Flint and Steel', category: 'tools', relPath: 'item/flint_and_steel.png', width: 16, height: 16, tags: ['fire', 'flint', 'steel'], primaryColor: '#64748b', secondaryColor: '#f97316' },
  { id: 'fishing_rod', name: 'Fishing Rod', category: 'tools', relPath: 'item/fishing_rod.png', width: 16, height: 16, tags: ['pvp', 'rod', 'fishing'], primaryColor: '#b45309', secondaryColor: '#f8fafc' },
  { id: 'shield', name: 'Shield Item', category: 'tools', relPath: 'item/shield.png', width: 16, height: 16, tags: ['pvp', 'defense', 'shield'], primaryColor: '#94a3b8', secondaryColor: '#78350f' },

  // --- ARMOR ITEMS (12) ---
  { id: 'diamond_helmet', name: 'Diamond Helmet', category: 'armor', relPath: 'item/diamond_helmet.png', width: 16, height: 16, tags: ['armor', 'helmet', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#0891b2' },
  { id: 'diamond_chestplate', name: 'Diamond Chestplate', category: 'armor', relPath: 'item/diamond_chestplate.png', width: 16, height: 16, tags: ['armor', 'chestplate', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#0891b2' },
  { id: 'diamond_leggings', name: 'Diamond Leggings', category: 'armor', relPath: 'item/diamond_leggings.png', width: 16, height: 16, tags: ['armor', 'leggings', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#0891b2' },
  { id: 'diamond_boots', name: 'Diamond Boots', category: 'armor', relPath: 'item/diamond_boots.png', width: 16, height: 16, tags: ['armor', 'boots', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#0891b2' },
  { id: 'netherite_helmet', name: 'Netherite Helmet', category: 'armor', relPath: 'item/netherite_helmet.png', width: 16, height: 16, tags: ['armor', 'helmet', 'netherite'], primaryColor: '#3f3f46', secondaryColor: '#18181b' },
  { id: 'netherite_chestplate', name: 'Netherite Chestplate', category: 'armor', relPath: 'item/netherite_chestplate.png', width: 16, height: 16, tags: ['armor', 'chestplate', 'netherite'], primaryColor: '#3f3f46', secondaryColor: '#18181b' },
  { id: 'netherite_leggings', name: 'Netherite Leggings', category: 'armor', relPath: 'item/netherite_leggings.png', width: 16, height: 16, tags: ['armor', 'leggings', 'netherite'], primaryColor: '#3f3f46', secondaryColor: '#18181b' },
  { id: 'netherite_boots', name: 'Netherite Boots', category: 'armor', relPath: 'item/netherite_boots.png', width: 16, height: 16, tags: ['armor', 'boots', 'netherite'], primaryColor: '#3f3f46', secondaryColor: '#18181b' },
  { id: 'iron_helmet', name: 'Iron Helmet', category: 'armor', relPath: 'item/iron_helmet.png', width: 16, height: 16, tags: ['armor', 'helmet', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#94a3b8' },
  { id: 'iron_chestplate', name: 'Iron Chestplate', category: 'armor', relPath: 'item/iron_chestplate.png', width: 16, height: 16, tags: ['armor', 'chestplate', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#94a3b8' },
  { id: 'iron_leggings', name: 'Iron Leggings', category: 'armor', relPath: 'item/iron_leggings.png', width: 16, height: 16, tags: ['armor', 'leggings', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#94a3b8' },
  { id: 'iron_boots', name: 'Iron Boots', category: 'armor', relPath: 'item/iron_boots.png', width: 16, height: 16, tags: ['armor', 'boots', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#94a3b8' },

  // --- POPULAR ITEMS & CONSUMABLES (20) ---
  { id: 'golden_apple', name: 'Golden Apple', category: 'items', relPath: 'item/golden_apple.png', width: 16, height: 16, tags: ['pvp', 'gapple', 'food'], primaryColor: '#eab308', secondaryColor: '#facc15' },
  { id: 'enchanted_golden_apple', name: 'Enchanted Golden Apple', category: 'items', relPath: 'item/enchanted_golden_apple.png', width: 16, height: 16, tags: ['pvp', 'notch', 'god apple'], primaryColor: '#a855f7', secondaryColor: '#fbbf24' },
  { id: 'apple', name: 'Apple', category: 'items', relPath: 'item/apple.png', width: 16, height: 16, tags: ['food', 'red', 'fruit'], primaryColor: '#dc2626', secondaryColor: '#ef4444' },
  { id: 'golden_carrot', name: 'Golden Carrot', category: 'items', relPath: 'item/golden_carrot.png', width: 16, height: 16, tags: ['food', 'gold', 'pvp'], primaryColor: '#eab308', secondaryColor: '#16a34a' },
  { id: 'bread', name: 'Bread', category: 'items', relPath: 'item/bread.png', width: 16, height: 16, tags: ['food', 'wheat'], primaryColor: '#b45309', secondaryColor: '#d97706' },
  { id: 'cooked_beef', name: 'Steak (Cooked Beef)', category: 'items', relPath: 'item/cooked_beef.png', width: 16, height: 16, tags: ['food', 'meat'], primaryColor: '#78350f', secondaryColor: '#b91c1c' },
  { id: 'ender_pearl', name: 'Ender Pearl', category: 'items', relPath: 'item/ender_pearl.png', width: 16, height: 16, tags: ['pvp', 'teleport', 'pearl'], primaryColor: '#0d9488', secondaryColor: '#042f2e' },
  { id: 'eye_of_ender', name: 'Eye of Ender', category: 'items', relPath: 'item/eye_of_ender.png', width: 16, height: 16, tags: ['stronghold', 'end portal'], primaryColor: '#059669', secondaryColor: '#ef4444' },
  { id: 'totem_of_undying', name: 'Totem of Undying', category: 'items', relPath: 'item/totem_of_undying.png', width: 16, height: 16, tags: ['pvp', 'totem', 'immortal'], primaryColor: '#facc15', secondaryColor: '#10b981' },
  { id: 'experience_bottle', name: 'Bottle o\' Enchanting', category: 'items', relPath: 'item/experience_bottle.png', width: 16, height: 16, tags: ['xp', 'bottle', 'magic'], primaryColor: '#a855f7', secondaryColor: '#22d3ee' },
  { id: 'diamond', name: 'Diamond', category: 'items', relPath: 'item/diamond.png', width: 16, height: 16, tags: ['mineral', 'gem', 'diamond'], primaryColor: '#22d3ee', secondaryColor: '#67e8f9' },
  { id: 'netherite_ingot', name: 'Netherite Ingot', category: 'items', relPath: 'item/netherite_ingot.png', width: 16, height: 16, tags: ['mineral', 'netherite', 'ingot'], primaryColor: '#3f3f46', secondaryColor: '#27272a' },
  { id: 'emerald', name: 'Emerald', category: 'items', relPath: 'item/emerald.png', width: 16, height: 16, tags: ['mineral', 'trade', 'emerald'], primaryColor: '#10b981', secondaryColor: '#059669' },
  { id: 'gold_ingot', name: 'Gold Ingot', category: 'items', relPath: 'item/gold_ingot.png', width: 16, height: 16, tags: ['mineral', 'gold', 'ingot'], primaryColor: '#facc15', secondaryColor: '#ca8a04' },
  { id: 'iron_ingot', name: 'Iron Ingot', category: 'items', relPath: 'item/iron_ingot.png', width: 16, height: 16, tags: ['mineral', 'iron', 'ingot'], primaryColor: '#e2e8f0', secondaryColor: '#94a3b8' },
  { id: 'redstone', name: 'Redstone Dust', category: 'items', relPath: 'item/redstone.png', width: 16, height: 16, tags: ['dust', 'redstone', 'logic'], primaryColor: '#dc2626', secondaryColor: '#991b1b' },
  { id: 'lapis_lazuli', name: 'Lapis Lazuli', category: 'items', relPath: 'item/lapis_lazuli.png', width: 16, height: 16, tags: ['blue', 'enchanting', 'lapis'], primaryColor: '#2563eb', secondaryColor: '#1e3a8a' },
  { id: 'amethyst_shard', name: 'Amethyst Shard', category: 'items', relPath: 'item/amethyst_shard.png', width: 16, height: 16, tags: ['crystal', 'purple'], primaryColor: '#c084fc', secondaryColor: '#9333ea' },
  { id: 'nether_star', name: 'Nether Star', category: 'items', relPath: 'item/nether_star.png', width: 16, height: 16, tags: ['beacon', 'wither', 'star'], primaryColor: '#f8fafc', secondaryColor: '#e2e8f0' },
  { id: 'elytra_item', name: 'Elytra Item', category: 'items', relPath: 'item/elytra.png', width: 16, height: 16, tags: ['flight', 'glider', 'wings'], primaryColor: '#64748b', secondaryColor: '#334155' },

  // --- POPULAR BLOCKS (28) ---
  { id: 'diamond_block', name: 'Block of Diamond', category: 'blocks', relPath: 'block/diamond_block.png', width: 16, height: 16, tags: ['block', 'diamond', 'rich'], primaryColor: '#22d3ee', secondaryColor: '#0891b2' },
  { id: 'netherite_block', name: 'Block of Netherite', category: 'blocks', relPath: 'block/netherite_block.png', width: 16, height: 16, tags: ['block', 'netherite'], primaryColor: '#3f3f46', secondaryColor: '#18181b' },
  { id: 'gold_block', name: 'Block of Gold', category: 'blocks', relPath: 'block/gold_block.png', width: 16, height: 16, tags: ['block', 'gold'], primaryColor: '#facc15', secondaryColor: '#eab308' },
  { id: 'iron_block', name: 'Block of Iron', category: 'blocks', relPath: 'block/iron_block.png', width: 16, height: 16, tags: ['block', 'iron'], primaryColor: '#e2e8f0', secondaryColor: '#94a3b8' },
  { id: 'emerald_block', name: 'Block of Emerald', category: 'blocks', relPath: 'block/emerald_block.png', width: 16, height: 16, tags: ['block', 'emerald'], primaryColor: '#10b981', secondaryColor: '#047857' },
  { id: 'obsidian', name: 'Obsidian', category: 'blocks', relPath: 'block/obsidian.png', width: 16, height: 16, tags: ['portal', 'blast', 'obsidian'], primaryColor: '#0f172a', secondaryColor: '#581c87' },
  { id: 'crying_obsidian', name: 'Crying Obsidian', category: 'blocks', relPath: 'block/crying_obsidian.png', width: 16, height: 16, tags: ['respawn', 'purple'], primaryColor: '#3b0764', secondaryColor: '#a855f7' },
  { id: 'bedrock', name: 'Bedrock', category: 'blocks', relPath: 'block/bedrock.png', width: 16, height: 16, tags: ['unbreakable', 'dark'], primaryColor: '#18181b', secondaryColor: '#52525b' },
  { id: 'ancient_debris', name: 'Ancient Debris (Top)', category: 'blocks', relPath: 'block/ancient_debris_top.png', width: 16, height: 16, tags: ['netherite', 'mining'], primaryColor: '#57534e', secondaryColor: '#292524' },
  { id: 'grass_block_top', name: 'Grass Block (Top)', category: 'blocks', relPath: 'block/grass_block_top.png', width: 16, height: 16, tags: ['grass', 'nature', 'green'], primaryColor: '#65a30d', secondaryColor: '#4d7c0f' },
  { id: 'grass_block_side', name: 'Grass Block (Side)', category: 'blocks', relPath: 'block/grass_block_side.png', width: 16, height: 16, tags: ['grass', 'dirt', 'terrain'], primaryColor: '#65a30d', secondaryColor: '#78350f' },
  { id: 'dirt', name: 'Dirt', category: 'blocks', relPath: 'block/dirt.png', width: 16, height: 16, tags: ['terrain', 'brown'], primaryColor: '#78350f', secondaryColor: '#451a03' },
  { id: 'stone', name: 'Stone', category: 'blocks', relPath: 'block/stone.png', width: 16, height: 16, tags: ['stone', 'gray'], primaryColor: '#71717a', secondaryColor: '#52525b' },
  { id: 'cobblestone', name: 'Cobblestone', category: 'blocks', relPath: 'block/cobblestone.png', width: 16, height: 16, tags: ['stone', 'rough'], primaryColor: '#71717a', secondaryColor: '#3f3f46' },
  { id: 'smooth_stone', name: 'Smooth Stone', category: 'blocks', relPath: 'block/smooth_stone.png', width: 16, height: 16, tags: ['clean', 'slab'], primaryColor: '#a1a1aa', secondaryColor: '#71717a' },
  { id: 'deepslate', name: 'Deepslate', category: 'blocks', relPath: 'block/deepslate.png', width: 16, height: 16, tags: ['dark', 'cave'], primaryColor: '#3f3f46', secondaryColor: '#18181b' },
  { id: 'oak_planks', name: 'Oak Planks', category: 'blocks', relPath: 'block/oak_planks.png', width: 16, height: 16, tags: ['wood', 'building'], primaryColor: '#b45309', secondaryColor: '#78350f' },
  { id: 'spruce_planks', name: 'Spruce Planks', category: 'blocks', relPath: 'block/spruce_planks.png', width: 16, height: 16, tags: ['wood', 'dark wood'], primaryColor: '#78350f', secondaryColor: '#451a03' },
  { id: 'birch_planks', name: 'Birch Planks', category: 'blocks', relPath: 'block/birch_planks.png', width: 16, height: 16, tags: ['wood', 'light wood'], primaryColor: '#fef3c7', secondaryColor: '#d97706' },
  { id: 'cherry_planks', name: 'Cherry Planks', category: 'blocks', relPath: 'block/cherry_planks.png', width: 16, height: 16, tags: ['wood', 'pink'], primaryColor: '#f472b6', secondaryColor: '#fb7185' },
  { id: 'glass', name: 'Glass', category: 'blocks', relPath: 'block/glass.png', width: 16, height: 16, tags: ['pvp', 'clear', 'window'], primaryColor: '#e2e8f0', secondaryColor: '#cbd5e1' },
  { id: 'white_wool', name: 'White Wool', category: 'blocks', relPath: 'block/white_wool.png', width: 16, height: 16, tags: ['wool', 'soft', 'bed'], primaryColor: '#f8fafc', secondaryColor: '#e2e8f0' },
  { id: 'black_concrete', name: 'Black Concrete', category: 'blocks', relPath: 'block/black_concrete.png', width: 16, height: 16, tags: ['concrete', 'solid dark'], primaryColor: '#09090b', secondaryColor: '#18181b' },
  { id: 'white_concrete', name: 'White Concrete', category: 'blocks', relPath: 'block/white_concrete.png', width: 16, height: 16, tags: ['concrete', 'clean white'], primaryColor: '#ffffff', secondaryColor: '#f1f5f9' },
  { id: 'tnt_side', name: 'TNT (Side)', category: 'blocks', relPath: 'block/tnt_side.png', width: 16, height: 16, tags: ['explosive', 'red'], primaryColor: '#dc2626', secondaryColor: '#f8fafc' },
  { id: 'crafting_table_top', name: 'Crafting Table (Top)', category: 'blocks', relPath: 'block/crafting_table_top.png', width: 16, height: 16, tags: ['crafting', 'table'], primaryColor: '#b45309', secondaryColor: '#451a03' },
  { id: 'bookshelf', name: 'Bookshelf', category: 'blocks', relPath: 'block/bookshelf.png', width: 16, height: 16, tags: ['enchanting', 'library'], primaryColor: '#b45309', secondaryColor: '#dc2626' },
  { id: 'glowstone', name: 'Glowstone', category: 'blocks', relPath: 'block/glowstone.png', width: 16, height: 16, tags: ['light', 'yellow', 'glow'], primaryColor: '#facc15', secondaryColor: '#ca8a04' },

  // --- GUI & HUD ELEMENTS (8) ---
  { id: 'crosshair', name: 'PvP Crosshair', category: 'gui', relPath: 'gui/sprites/hud/crosshair.png', width: 16, height: 16, tags: ['pvp', 'crosshair', 'aim'], primaryColor: '#ffffff', secondaryColor: '#000000' },
  { id: 'heart_full', name: 'Full Heart (Health)', category: 'gui', relPath: 'gui/sprites/hud/heart/full.png', width: 9, height: 9, tags: ['pvp', 'health', 'heart'], primaryColor: '#ef4444', secondaryColor: '#7f1d1d' },
  { id: 'heart_hardcore', name: 'Hardcore Heart', category: 'gui', relPath: 'gui/sprites/hud/heart/hardcore_full.png', width: 9, height: 9, tags: ['hardcore', 'health'], primaryColor: '#dc2626', secondaryColor: '#3b0764' },
  { id: 'armor_full', name: 'Armor Shield Icon', category: 'gui', relPath: 'gui/sprites/hud/armor_full.png', width: 9, height: 9, tags: ['pvp', 'defense', 'armor icon'], primaryColor: '#94a3b8', secondaryColor: '#475569' },
  { id: 'food_full', name: 'Hunger Shank', category: 'gui', relPath: 'gui/sprites/hud/food_full.png', width: 9, height: 9, tags: ['food', 'hunger'], primaryColor: '#b45309', secondaryColor: '#78350f' },
  { id: 'air', name: 'Underwater Air Bubble', category: 'gui', relPath: 'gui/sprites/hud/air.png', width: 9, height: 9, tags: ['water', 'bubble'], primaryColor: '#38bdf8', secondaryColor: '#0284c7' },
  { id: 'hotbar_selection', name: 'Hotbar Selection Box', category: 'gui', relPath: 'gui/sprites/hud/hotbar_selection.png', width: 24, height: 24, tags: ['pvp', 'hotbar', 'select'], primaryColor: '#ffffff', secondaryColor: '#38bdf8' },
  { id: 'pack_icon', name: 'Pack Icon (pack.png)', category: 'gui', relPath: 'pack.png', width: 64, height: 64, tags: ['pack', 'icon', 'menu'], primaryColor: '#8b5cf6', secondaryColor: '#4c1d95' },
];

/**
 * Creates default RGBA pixel data for a given texture definition
 */
export function createDefaultTextureBuffer(tex: TextureItemDef): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(tex.width * tex.height * 4);
  const pRgb = hexToRgba(tex.primaryColor);
  const sRgb = hexToRgba(tex.secondaryColor);

  if (tex.id === 'crosshair') {
    // Sharp crosshair icon
    const cx = Math.floor(tex.width / 2);
    const cy = Math.floor(tex.height / 2);
    for (let i = -4; i <= 4; i++) {
      if (i !== 0) {
        setPixelRgba(buf, tex.width, cx + i, cy, [255, 255, 255, 255]);
        setPixelRgba(buf, tex.width, cx, cy + i, [255, 255, 255, 255]);
      }
    }
    // Center dot
    setPixelRgba(buf, tex.width, cx, cy, [255, 255, 255, 255]);
    return buf;
  }

  if (tex.category === 'gui' && (tex.width === 9 && tex.height === 9)) {
    // 9x9 heart / icon
    for (let y = 1; y < 8; y++) {
      for (let x = 1; x < 8; x++) {
        if ((y === 1 && (x === 1 || x === 4 || x === 7)) || (y === 6 && (x < 2 || x > 6)) || (y === 7 && (x < 3 || x > 5))) {
          continue;
        }
        setPixelRgba(buf, tex.width, x, y, pRgb);
      }
    }
    // Highlight
    setPixelRgba(buf, tex.width, 2, 2, [255, 255, 255, 220]);
    return buf;
  }

  if (tex.category === 'blocks') {
    // Block surface with subtle beveled border
    for (let y = 0; y < tex.height; y++) {
      for (let x = 0; x < tex.width; x++) {
        const isBorder = x === 0 || y === 0 || x === tex.width - 1 || y === tex.height - 1;
        const color = isBorder ? sRgb : pRgb;
        // Subtle noise
        const noise = ((x * 7 + y * 13) % 9) - 4;
        setPixelRgba(buf, tex.width, x, y, [
          Math.max(0, Math.min(255, color[0] + noise)),
          Math.max(0, Math.min(255, color[1] + noise)),
          Math.max(0, Math.min(255, color[2] + noise)),
          255,
        ]);
      }
    }
    return buf;
  }

  // Weapons, Tools, and Items (diagonal sprite pattern on transparent background)
  for (let y = 0; y < tex.height; y++) {
    for (let x = 0; x < tex.width; x++) {
      const diag = x + (tex.height - 1 - y);
      const distFromCenter = Math.abs(x - (tex.height - 1 - y));

      if (distFromCenter <= 1 && diag >= 4 && diag <= 26) {
        // Main blade / tool head
        const isHilt = diag <= 8;
        const color = isHilt ? sRgb : pRgb;
        setPixelRgba(buf, tex.width, x, y, color);
      } else if (distFromCenter === 2 && diag >= 6 && diag <= 24) {
        // Highlight edge
        setPixelRgba(buf, tex.width, x, y, [
          Math.min(255, pRgb[0] + 40),
          Math.min(255, pRgb[1] + 40),
          Math.min(255, pRgb[2] + 40),
          255,
        ]);
      }
    }
  }

  return buf;
}

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
    255,
  ];
}

export function rgbaToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function setPixelRgba(
  buf: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  rgba: [number, number, number, number]
) {
  const idx = (y * width + x) * 4;
  buf[idx] = rgba[0];
  buf[idx + 1] = rgba[1];
  buf[idx + 2] = rgba[2];
  buf[idx + 3] = rgba[3];
}

export function getPixelRgba(
  buf: Uint8ClampedArray,
  width: number,
  x: number,
  y: number
): [number, number, number, number] {
  const idx = (y * width + x) * 4;
  return [buf[idx], buf[idx + 1], buf[idx + 2], buf[idx + 3]];
}

export function exportTextureBufferToPngBlob(
  buf: Uint8ClampedArray,
  width: number,
  height: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('2D canvas context unavailable'));
      return;
    }
    const imgData = new ImageData(new Uint8ClampedArray(buf), width, height);
    ctx.putImageData(imgData, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode texture PNG'));
    }, 'image/png');
  });
}

/**
 * Builds a valid Java Resource Pack .zip containing pack.mcmeta,
 * pack.png, and only the textures the user customized.
 */
export async function createJavaResourcePackZip(
  editedTextures: Map<string, Uint8ClampedArray>,
  versionTarget: MinecraftVersionTarget,
  packDescription = 'Custom Resource Pack created with GamingToolsHub'
): Promise<{ blob: Blob; fileList: string[] }> {
  const zip = new JSZip();
  const fileList: string[] = [];

  // pack.mcmeta
  const mcmeta = {
    pack: {
      pack_format: versionTarget.packFormat,
      description: packDescription,
    },
  };
  zip.file('pack.mcmeta', JSON.stringify(mcmeta, null, 2));
  fileList.push('pack.mcmeta');

  // pack.png
  const packIconData = editedTextures.get('pack_icon');
  if (packIconData) {
    const iconBlob = await exportTextureBufferToPngBlob(packIconData, 64, 64);
    const ab = await iconBlob.arrayBuffer();
    zip.file('pack.png', ab);
    fileList.push('pack.png');
  } else {
    // Generate a default 64x64 pack.png
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 64;
    iconCanvas.height = 64;
    const ictx = iconCanvas.getContext('2d');
    if (ictx) {
      const grad = ictx.createLinearGradient(0, 0, 64, 64);
      grad.addColorStop(0, '#6366f1');
      grad.addColorStop(1, '#1e1b4b');
      ictx.fillStyle = grad;
      ictx.fillRect(0, 0, 64, 64);
      ictx.fillStyle = '#facc15';
      ictx.fillRect(16, 16, 32, 32);
      ictx.fillStyle = '#22d3ee';
      ictx.fillRect(22, 22, 20, 20);
    }
    const iconBlob: Blob = await new Promise((res) => iconCanvas.toBlob((b) => res(b!), 'image/png'));
    const ab = await iconBlob.arrayBuffer();
    zip.file('pack.png', ab);
    fileList.push('pack.png');
  }

  // Iterate over edited textures
  for (const [texId, buf] of editedTextures.entries()) {
    if (texId === 'pack_icon') continue;
    const def = CURATED_TEXTURES.find((t) => t.id === texId);
    if (!def) continue;

    // Adjust path for legacy Minecraft (1.12.2 and older use "items" & "blocks")
    let finalPath = def.relPath;
    if (versionTarget.useLegacyPaths) {
      if (finalPath.startsWith('item/')) {
        finalPath = finalPath.replace('item/', 'items/');
      } else if (finalPath.startsWith('block/')) {
        finalPath = finalPath.replace('block/', 'blocks/');
      }
    }

    const fullZipPath = `assets/minecraft/textures/${finalPath}`;
    const pngBlob = await exportTextureBufferToPngBlob(buf, def.width, def.height);
    const ab = await pngBlob.arrayBuffer();
    zip.file(fullZipPath, ab);
    fileList.push(fullZipPath);
  }

  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
  return { blob, fileList };
}
