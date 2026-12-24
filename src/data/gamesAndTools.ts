import { GameInfo, CategoryInfo, ToolItem, ToolFAQ, ToolStep } from './types';
export type { GameInfo, CategoryInfo, ToolItem, ToolFAQ, ToolStep };

import { EXTRA_GAMES, EXTRA_TOOLS } from './extraToolsData';
import { EXTRA_TOOLS_PART_2 } from './extraToolsDataPart2';
import { EXTRA_TOOLS_PART_3 } from './extraToolsDataPart3';
import { COIN_MASTER_TOOLS } from './coinMasterData';
import { PUBG_MOBILE_GAME, PUBG_MOBILE_TOOLS } from './pubgMobileToolsData';
import { FREE_FIRE_GAME, FREE_FIRE_TOOLS } from './freeFireToolsData';
import { LOL_GAME, LOL_TOOLS } from './lolToolsData';
import { VALORANT_GAME, VALORANT_TOOLS } from './valorantToolsData';
import { CS2_GAME, CS2_TOOLS } from './cs2ToolsData';
import { COD_GAME, COD_TOOLS } from './codToolsData';
import { EAFC_GAME, EAFC_TOOLS } from './eafcToolsData';
import { DOTA2_GAME, DOTA2_TOOLS } from './dota2ToolsData';
import { APEX_GAME, APEX_TOOLS } from './apexToolsData';
import { ROCKET_LEAGUE_GAME, ROCKET_LEAGUE_TOOLS } from './rocketLeagueToolsData';
import { BRAWL_STARS_GAME, BRAWL_STARS_TOOLS } from './brawlStarsToolsData';
import { ALL_PC_AND_DEVICE_TOOLS } from './pcAndDeviceToolsData';

export const GAMES: GameInfo[] = [
  {
    id: 'minecraft',
    slug: 'minecraft',
    name: 'Minecraft',
    shortName: 'Minecraft',
    tagline: 'Voxel builders, nether math, redstone timings & XP mechanics',
    description: 'Accurate utilities for Minecraft survival builders, redstone engineers, technical speedrunners, and PvP fighters across Java and Bedrock editions.',
    color: 'from-emerald-900/50 to-zinc-950',
    borderColor: 'border-emerald-500/30',
    accentColor: 'text-emerald-400',
    icon: 'Box',
    badge: '42 Tools Available'
  },
  {
    id: 'roblox',
    slug: 'roblox',
    name: 'Roblox',
    shortName: 'Roblox',
    tagline: 'Robux tax, DevEx cashouts, Blox Fruits values & dev revenue',
    description: 'Accurate developer calculators, official 30% Robux tax models, Developer Exchange (DevEx) conversions, and verified Blox Fruits trade fairness & stat calculators.',
    color: 'from-rose-900/50 to-zinc-950',
    borderColor: 'border-rose-500/30',
    accentColor: 'text-rose-400',
    icon: 'Gamepad2',
    badge: '31 Tools Available'
  },
  {
    id: 'fortnite',
    slug: 'fortnite',
    name: 'Fortnite',
    shortName: 'Fortnite',
    tagline: 'Battle Pass XP pacing, sensitivity converter & combat math',
    description: 'Calculators and utilities for Fortnite Battle Royale, Zero Build, and Creative: 80k XP leveling curves, mouse sensitivity converters, eDPI calculators, weapon TTK simulators, and storm timers.',
    color: 'from-amber-900/50 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'Crosshair',
    badge: '15 Tools Available'
  },
  {
    id: 'pokemongo',
    slug: 'pokemongo',
    name: 'Pokémon GO',
    shortName: 'Pokémon GO',
    tagline: 'CP, IV, PvP stat products, raid damage & stardust planners',
    description: 'Accurate calculators for Pokémon GO trainers: official CPM CP formulas, appraisal IV calculators, Great/Ultra League PvP rank builders, raid boss TTW simulators, and Level 50 XL Candy power-up budgets.',
    color: 'from-rose-950/50 to-zinc-950',
    borderColor: 'border-rose-500/30',
    accentColor: 'text-rose-400',
    icon: 'Pokeball',
    badge: '16 Tools Available'
  },
  {
    id: 'palworld',
    slug: 'palworld',
    name: 'Palworld',
    shortName: 'Palworld',
    tagline: 'CombiRank breeding, IV appraisal, damage math & base automation',
    description: 'Verified calculators for Palworld trainers: official CombiRank breeding outcomes, reverse breeding lookup, multi-step trait pathing, 0-30% IV talent appraisal, combat damage math, and base production optimization.',
    color: 'from-cyan-950/50 to-zinc-950',
    borderColor: 'border-cyan-500/30',
    accentColor: 'text-cyan-400',
    icon: 'PalSphere',
    badge: '18 Tools Available'
  },
  {
    id: 'genshin',
    slug: 'genshin',
    name: 'Genshin Impact',
    shortName: 'Genshin Impact',
    tagline: 'Wish pity, resin timer, artifact CV & ascension planners',
    description: 'Verified theorycrafting calculators for Genshin Impact travelers: 90-hard / 74-soft wish pity odds, 200 resin cap timers, artifact Crit Value (CV) roll scoring, and talent mora budgets.',
    color: 'from-cyan-950/60 to-zinc-950',
    borderColor: 'border-cyan-500/30',
    accentColor: 'text-cyan-400',
    icon: 'Compass',
  },
  {
    id: 'helldivers2',
    slug: 'helldivers-2',
    name: 'Helldivers 2',
    shortName: 'Helldivers 2',
    tagline: 'Damage breakpoints, weapon TTK, weak spots & enemy armor math',
    description: 'Precision ballistics and breakpoint calculators for Helldivers 2 soldiers: exact shots-to-kill (STK), time-to-kill (TTK), weak spot multipliers, and difficulty scaling.',
    color: 'from-amber-950/60 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'Crosshair',
    badge: 'Trending Game'
  },
  {
    id: 'ps99',
    slug: 'ps99',
    name: 'Pet Simulator 99',
    shortName: 'PS99',
    tagline: 'Trade values, live RAP, WFL calculator & Titanic value guides',
    description: 'Verified Pet Simulator 99 trading calculators: RAP vs true market value evaluators, Huge pet & Titanic trade calculators, variant multipliers, and RAP manipulation trap detectors.',
    color: 'from-sky-950/60 to-zinc-950',
    borderColor: 'border-sky-500/30',
    accentColor: 'text-sky-400',
    icon: 'Sparkles',
    badge: '9 Tools Available'
  },
  {
    id: 'fps',
    slug: 'fps',
    name: 'FPS & Aim Esports',
    shortName: 'FPS & Aim',
    tagline: 'Universal mouse sensitivity, eDPI, FOV & reaction benchmarks',
    description: 'Esports tournament utilities: 1:1 mouse sensitivity conversion across 15+ titles, eDPI rankings, crosshair code generators, headshot percentage analytics, and millisecond reaction benchmarks.',
    color: 'from-violet-950/60 to-zinc-950',
    borderColor: 'border-violet-500/30',
    accentColor: 'text-violet-400',
    icon: 'Crosshair',
    badge: '15 Tools Available'
  },
  {
    id: 'esports',
    slug: 'esports',
    name: 'Esports & Competitive',
    shortName: 'Esports',
    tagline: 'Team generators, MMR balancers & scrim rosters',
    description: 'Tools for competitive FPS and MOBA games including Valorant, CS2, Overwatch 2, Apex Legends, and League of Legends.',
    color: 'from-indigo-900/50 to-zinc-950',
    borderColor: 'border-indigo-500/30',
    accentColor: 'text-indigo-400',
    icon: 'Crosshair',
    badge: '3 Tools Available'
  },
  {
    id: 'tfd',
    slug: 'the-first-descendant',
    name: 'The First Descendant',
    shortName: 'TFD',
    tagline: 'Weapon DPS, Module Capacity, Energy Activator & Crystallization Catalyst optimization',
    description: 'Verified theorycrafting tools for The First Descendant: True Raw & Sustained Weapon DPS, 10-slot module capacity optimizer, polarity halving calculator, and ultimate weapon database.',
    color: 'from-cyan-950/60 to-zinc-950',
    borderColor: 'border-cyan-500/30',
    accentColor: 'text-cyan-400',
    icon: 'Cpu',
    badge: '8 Tools Available'
  },
  {
    id: 'oncehuman',
    slug: 'once-human',
    name: 'Once Human',
    shortName: 'Once Human',
    tagline: 'Blueprint star upgrades, Acid farm automation, Cradle planner, calibrations & tactical map',
    description: 'Verified suite of 8 Once Human tools: Blueprint star upgrades (1★ to 5★), tactical Mystical Crate checklist, automated Acid farm calculator, Weapon Calibration tuning, Cradle Override planner, Deviance recovery, Memetics, and Boss loot matrix.',
    color: 'from-purple-950/60 to-zinc-950',
    borderColor: 'border-purple-500/30',
    accentColor: 'text-purple-400',
    icon: 'Coins',
    badge: '8 Tools Available'
  },
  {
    id: 'wuwa',
    slug: 'wuthering-waves',
    name: 'Wuthering Waves',
    shortName: 'WuWa',
    tagline: 'Echo tuning evaluator, 80 pity & Astrite planner, S0-S6 dupes, ascension mats, Shell Credit & Sonata builder',
    description: 'Comprehensive suite of 9 Wuthering Waves tools: Echo Tuning Sub-Stat Evaluator with God-Roll scores, 80 Hard Pity & Astrite Farming Planner, Resonance Chain S0-S6 DPS multipliers, Resonator Ascension & Forte Material Calculator, Shell Credit Spend Optimizer, Team Rotation & Sonata Effect Synergy Builder, Damage Calculator, Convene Simulator, and Reset Timers.',
    color: 'from-cyan-950/60 to-zinc-950',
    borderColor: 'border-cyan-500/30',
    accentColor: 'text-cyan-400',
    icon: 'Zap',
    badge: '9 Tools Available'
  },
  {
    id: 'zzz',
    slug: 'zenless-zone-zero',
    name: 'Zenless Zone Zero',
    shortName: 'ZZZ',
    tagline: 'Drive Disc sets, Anomaly Disorder, 90 pity Polychrome planner, Daze multipliers, Bangboos & W-Engines',
    description: 'Comprehensive suite of 6 Zenless Zone Zero tools: Drive Disc Set & Anomaly Build Optimizer with Disorder calculations, Polychrome & Master Tape Pity Planner, Daze & Stun Multiplier Calculator, Bangboo Synergy Selector, Inter-Knot Battery Planner, and W-Engine Side-by-Side Comparison Matrix.',
    color: 'from-purple-950/60 to-zinc-950',
    borderColor: 'border-purple-500/30',
    accentColor: 'text-purple-400',
    icon: 'Flame',
    badge: '8 Tools Available'
  },
  {
    id: 'hsr',
    slug: 'honkai-star-rail',
    name: 'Honkai: Star Rail',
    shortName: 'Star Rail',
    tagline: 'Character & Light Cone Warp simulator, soft pity curves & Stellar Jade budgets',
    description: 'Interactive utilities for Honkai: Star Rail players: Character Event Warp (50/50, 90 hard pity) and Light Cone Event Warp (75/25, 80 hard pity) simulators with exact soft pity curves and Stellar Jade tracking.',
    color: 'from-violet-950/60 to-zinc-950',
    borderColor: 'border-violet-500/30',
    accentColor: 'text-violet-400',
    icon: 'Sparkles'
  },
  {
    id: 'pokemon',
    slug: 'pokemon',
    name: 'Pokémon',
    shortName: 'Pokémon',
    tagline: 'Gen 5–9 catch rate odds, damage formulas, stats, type coverage, shiny odds, EVs & EXP',
    description: 'Comprehensive mainline Pokémon calculator suite covering Generation 5–9 catch probability, battle damage rolls, IV/EV stat formulas, 18-type effectiveness and team coverage, shiny hunting odds, EV training, and experience growth.',
    color: 'from-violet-950/60 to-zinc-950',
    borderColor: 'border-violet-500/30',
    accentColor: 'text-violet-400',
    icon: 'Calculator'
  },
  {
    id: 'osrs',
    slug: 'osrs',
    name: 'Old School RuneScape',
    shortName: 'OSRS',
    tagline: '23-skill 1–99 XP curve, level planners, combat & drop tools',
    description: 'Old School RuneScape calculator hub featuring 22 calculators across skill XP, Herblore, Construction, Runecrafting, Wintertodt, Raid purples, Quest capes, Farming, Combat, Max Hits, DPS comparison, GE tax, and drop simulations.',
    color: 'from-violet-950/60 to-zinc-950',
    borderColor: 'border-violet-500/30',
    accentColor: 'text-violet-400',
    icon: 'Swords',
    badge: '22 Tools Available'
  },
  {
    id: 'typesoul',
    slug: 'type-soul',
    name: 'Roblox Type Soul',
    shortName: 'Type Soul',
    tagline: 'Stat tree allocator, grade requirements, Bankai/Resurrección stages, raid drops, clans & combo gauge',
    description: 'Comprehensive suite of 6 Roblox Type Soul tools: Stat Skill Tree Allocator with hybrid lockout warnings, Grade Progression Requirement Calculator, Shikai/Bankai/Resurrección Evolution Stage Tracker, Raid Reward & True Hogyoku Drop Checker, Clan Rarity & Buff Simulator, and Abilities Combo & Guard Break Gauge.',
    color: 'from-red-950/60 to-zinc-950',
    borderColor: 'border-red-500/30',
    accentColor: 'text-red-400',
    icon: 'Swords',
    badge: '6 Tools Available'
  },
  {
    id: 'bg3',
    slug: 'baldurs-gate-3',
    name: "Baldur's Gate 3",
    shortName: 'BG3',
    tagline: 'Multiclass spell builder, dice odds, alchemy recipes, romance tracker, AC tank, weapon DPR & origin passives',
    description: "Comprehensive suite of 7 Baldur's Gate 3 tools: Multiclass Skill & Spell Slot Builder with ECL and Warlock Pact slots, Dice Roll Success Probability Calculator with Advantage and Guidance, Alchemy Crafting Recipe Finder with 3:1 extraction math, Companion Approval & Romance Tracker for all 10 companions, Armor Class (AC) & Saving Throw Optimizer, Weapon Action & Extra Attack Damage Counter, and Origin Character Passive Modifier Guide.",
    color: 'from-amber-950/60 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'Dices',
    badge: '8 Tools Available'
  },
  {
    id: 'lethalcompany',
    slug: 'lethal-company',
    name: 'Lethal Company',
    shortName: 'Lethal Co',
    tagline: 'Scrap value calculator, deadline buying rates, overtime bonuses & quota survival',
    description: 'Verified Lethal Company quota calculators: calculate exact scrap needed for 100% deadline buying rate, carried-over ship scrap retention, overtime cash bonuses, and ship item budgets.',
    color: 'from-amber-950/60 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'Boxes',
    badge: '7 Tools Available'
  },
  {
    id: 'starfield',
    slug: 'starfield',
    name: 'Starfield',
    shortName: 'Starfield',
    tagline: 'Shipbuilder CAD, cargo links, skill tree allocator, planet survey checklist, weapon mods & crew buffs',
    description: 'Comprehensive suite of 6 Starfield tools: Ship Modules Cost & Cargo Weight Calculator with Class A/B/C mobility, Outpost Resource Supply Line Planner with Helium-3 freight links, 82-Skill Tree Allocator with tier unlocks, Planet Scan Flora/Fauna Completeness Checklist, Weapon Modding Damage Multiplier, and Crew Assignment Buff Calculator.',
    color: 'from-cyan-950/60 to-zinc-950',
    borderColor: 'border-cyan-500/30',
    accentColor: 'text-cyan-400',
    icon: 'Compass',
    badge: '7 Tools Available'
  },
  {
    id: 'enshrouded',
    slug: 'enshrouded',
    name: 'Enshrouded',
    shortName: 'Enshrouded',
    tagline: 'Flame Altar upgrades, building blocks, Survivor recipes, Comfort rested buff, skill tree & gliders',
    description: 'Comprehensive suite of 6 Enshrouded tools: Flame Altar Upgrade Cost Calculator with Shroud Passage levels, Building Block & Material Requirements Tool, Survivor NPC Unlock & Recipe Finder, Comfort Level & Rested Buff Timer, Skill Tree Simulator & Attribute Points Planner, and Glider & Grappling Hook Tier Upgrader.',
    color: 'from-amber-950/60 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'Flame',
    badge: '8 Tools Available'
  },
  {
    id: 'nightingale',
    slug: 'nightingale',
    name: 'Nightingale',
    shortName: 'Nightingale',
    tagline: 'Realm Card crafting, Minor Card modifiers, Gear Score tiers, Resource Inherent Stats & Essence Trader planners',
    description: 'Comprehensive suite of 5 Nightingale gaslamp survival tools: Realm Card Crafting Matrix with Biome & Major cards, Minor Card Modifier Simulator with environmental weather buffs/debuffs, Gear Score Tier & Infusion Leveling Calculator, Resource Inherent Stats Optimizer with metal/wood/leather material properties, and Essence Trader Inventory & Currency Planner.',
    color: 'from-emerald-950/60 to-zinc-950',
    borderColor: 'border-emerald-500/30',
    accentColor: 'text-emerald-400',
    icon: 'Compass',
    badge: '5 Tools Available'
  },
  {
    id: 'crk',
    slug: 'cookie-run-kingdom',
    name: 'Cookie Run: Kingdom',
    shortName: 'Cookie Run',
    tagline: 'Team builder, topping optimizer, production chain planner, EXP skill upgrade planner & pity calculator',
    description: 'Comprehensive suite of 6 Cookie Run: Kingdom tools: Team Builder with position locks & treasures, Topping Optimizer with substats & CD thresholds, Production Chain Planner for Kingdom goods, Cookie & Skill Level Upgrade Planner, Gacha Pity & Gem Budget Planner, and Guild Battle & Event Timers.',
    color: 'from-amber-950/60 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'Sparkles',
    badge: '6 Tools Available'
  },
  {
    id: 'afkj',
    slug: 'afk-journey',
    name: 'AFK Journey',
    shortName: 'AFK Journey',
    tagline: 'Daily boss team planner, ascension planner, resource planner, summon planner, team builder & season tracker',
    description: 'Comprehensive suite of 6 AFK Journey tactical tools: Dream Realm & Primal Lord Daily Boss Team Planner, Hero Ascension & Faction Acorn Matrix, Hero Dust & Leveling Resource Calculator, Starlight & Wishlist Gacha Summon Planner, 5v5 Tactical Grid Team Builder, and Season Progression Tracker.',
    color: 'from-purple-950/60 to-zinc-950',
    borderColor: 'border-purple-500/30',
    accentColor: 'text-purple-400',
    icon: 'Swords',
    badge: '6 Tools Available'
  },
  {
    id: 'mogo',
    slug: 'monopoly-go',
    name: 'Monopoly GO!',
    shortName: 'Monopoly GO',
    tagline: 'Sticker tracker, trade matching, free dice links, event timers, shield finder & upgrade cost planner',
    description: 'Comprehensive suite of 6 Monopoly GO tools: Album Sticker & Duplicate Vault Tracker, Safe Exchange Trade Matching Calculator, Verified Daily Free Dice Links Claimer, High Roller & Flash Event Schedule Timers, Landmark Shield Protection Finder, and Net Worth Board Upgrade Cost Planner.',
    color: 'from-red-950/60 to-zinc-950',
    borderColor: 'border-red-500/30',
    accentColor: 'text-red-400',
    icon: 'Sparkles',
    badge: '7 Tools Available'
  },
  {
    id: 'sk',
    slug: 'seven-knights-rebirth',
    name: 'Seven Knights Re:BIRTH',
    shortName: 'Seven Knights',
    tagline: 'Damage calculator, gear sell/keep tool, team builder, ruby calculator, shop value calculator & gacha planner',
    description: 'Comprehensive suite of 6 Seven Knights Re:BIRTH tactical tools: Damage Output Calculator, Gear Sell/Keep Valuation Tool, 5v5 Team Builder, Ruby Efficiency Calculator, Shop Value Optimizer, and Gacha Summon Planner.',
    color: 'from-blue-950/60 to-zinc-950',
    borderColor: 'border-blue-500/30',
    accentColor: 'text-blue-400',
    icon: 'Swords',
    badge: '6 Tools Available'
  },
  {
    id: 'cm',
    slug: 'coin-master',
    name: 'Coin Master',
    shortName: 'Coin Master',
    tagline: 'Village costs, free spins, cards, and pet timers.',
    description: 'Helpful tools for Coin Master, including village cost calculators, spin link trackers, and more.',
    color: 'from-amber-950/60 to-zinc-950',
    borderColor: 'border-amber-500/30',
    accentColor: 'text-amber-400',
    icon: 'CmIcon',
    badge: '5 Tools Available'
  },
  {
    id: 'growagarden',
    slug: 'grow-a-garden',
    name: 'Grow a Garden',
    shortName: 'Grow Garden',
    tagline: 'Crop Sheckle value calculator, variant scaling & mutation stacking',
    description: 'Verified Roblox Grow a Garden calculators: calculate exact crop Sheckle sell values, weight scaling factors, variant multipliers, environmental mutation brackets, and friend boost bonuses.',
    color: 'from-emerald-950/60 to-zinc-950',
    borderColor: 'border-emerald-500/30',
    accentColor: 'text-emerald-400',
    icon: 'Sprout',
    badge: '6 Tools Available'
  },
  {
    id: 'gtaonline',
    slug: 'gta-online',
    name: 'GTA Online',
    shortName: 'GTA Online',
    tagline: 'Nightclub, Acid Lab, Cayo Perico, Heist Splits, ROI & Cooldowns (TU 1.73)',
    description: 'Verified GTA Online calculators and utilities for Title Update 1.73: Nightclub Warehouse, Acid Lab profit, Cayo Perico payouts, Heist Splits, Business ROI / Payback, and Cooldown Planner.',
    color: 'from-emerald-950/60 to-zinc-950',
    borderColor: 'border-emerald-500/30',
    accentColor: 'text-emerald-400',
    icon: 'Coins',
    badge: '11 Tools Available'
  },
  {
    id: 'gta6',
    slug: 'gta-6',
    name: 'Grand Theft Auto VI',
    shortName: 'GTA 6',
    tagline: 'All 61 cheat codes, unlock challenges & D-pad inputs (PS5 / Xbox Series X|S)',
    description: 'Verified Grand Theft Auto VI (GTA 6) cheat codes and utilities for PS5 and Xbox Series X|S: search all 61 cheats, filter by category, check unlock conditions, and copy verified D-pad inputs.',
    color: 'from-rose-950/60 to-zinc-950',
    borderColor: 'border-rose-500/30',
    accentColor: 'text-rose-400',
    icon: 'Gamepad2',
    badge: '1 Tool Available'
  },
  {
    id: 'general',
    slug: 'general',
    name: 'Gaming Utilities',
    shortName: 'Utilities',
    tagline: 'Decision wheels, randomizers & custom drop pickers',
    description: 'Random decision makers, challenge pickers, drop spot randomizers, and team draft wheels for streamers and gaming nights.',
    color: 'from-purple-900/50 to-zinc-950',
    borderColor: 'border-purple-500/30',
    accentColor: 'text-purple-400',
    icon: 'Shield',
    badge: '3 Tools Available'
  },
  PUBG_MOBILE_GAME,
  FREE_FIRE_GAME,
  LOL_GAME,
  VALORANT_GAME,
  CS2_GAME,
  COD_GAME,
  EAFC_GAME,
  DOTA2_GAME,
  APEX_GAME,
  ROCKET_LEAGUE_GAME,
  BRAWL_STARS_GAME
];

export const PRIMARY_GAME_IDS = [
  'minecraft',
  'roblox',
  'fortnite',
  'pokemongo',
  'palworld',
  'genshin',
  'ps99',
  'growagarden',
  'helldivers2',
  'tfd',
  'oncehuman',
  'wuwa',
  'zzz',
  'hsr',
  'pokemon',
  'osrs',
  'typesoul',
  'bg3',
  'lethalcompany',
  'starfield',
  'enshrouded',
  'nightingale',
  'crk',
  'afkj',
  'mogo',
  'sk',
  'cm',
  'gtaonline',
  'gta6',
  'pubg-mobile',
  'free-fire',
  'league-of-legends',
  'valorant',
  'cs2',
  'cod',
  'eafc',
  'dota2',
  'apex',
  'rocket-league',
  'brawl-stars'
] as const;

export function getPrimaryGames(): GameInfo[] {
  return PRIMARY_GAME_IDS.map(id => GAMES.find(g => g.id === id)).filter((g): g is GameInfo => Boolean(g));
}

const LEGACY_GAME_ID_OR_ALIAS_TO_CANONICAL_SLUG: Record<string, string> = {
  // Exact id -> canonical slug mappings & legacy aliases
  'helldivers2': 'helldivers-2',
  'helldivers-2': 'helldivers-2',
  'pet-simulator-99': 'ps99',
  'ps99': 'ps99',
  'pokemon-go': 'pokemongo',
  'pokemongo': 'pokemongo',
  'genshin-impact': 'genshin',
  'genshin': 'genshin',
  'growagarden': 'grow-a-garden',
  'grow-a-garden': 'grow-a-garden',
  'tfd': 'the-first-descendant',
  'the-first-descendant': 'the-first-descendant',
  'oncehuman': 'once-human',
  'once-human': 'once-human',
  'wuwa': 'wuthering-waves',
  'wuthering-waves': 'wuthering-waves',
  'zzz': 'zenless-zone-zero',
  'zenless-zone-zero': 'zenless-zone-zero',
  'typesoul': 'type-soul',
  'type-soul': 'type-soul',
  'roblox-type-soul': 'type-soul',
  'bg3': 'baldurs-gate-3',
  'baldurs-gate-3': 'baldurs-gate-3',
  'lethalcompany': 'lethal-company',
  'lethal-company': 'lethal-company',
  'content-warning': 'lethal-company',
  'contentwarning': 'lethal-company',
  'crk': 'cookie-run-kingdom',
  'cookie-run': 'cookie-run-kingdom',
  'cookie-run-kingdom': 'cookie-run-kingdom',
  'afkj': 'afk-journey',
  'afkjourney': 'afk-journey',
  'afk-journey': 'afk-journey',
  'mogo': 'monopoly-go',
  'monopolygo': 'monopoly-go',
  'monopoly-go': 'monopoly-go',
  'sk': 'seven-knights-rebirth',
  'seven-knights-rebirth': 'seven-knights-rebirth',
  'cm': 'coin-master',
  'coin-master': 'coin-master',
  'gtaonline': 'gta-online',
  'gta-online': 'gta-online',
  'gta6': 'gta-6',
  'gta-6': 'gta-6',
  'hsr': 'honkai-star-rail',
  'honkai-star-rail': 'honkai-star-rail',
  'old-school-runescape': 'osrs',
  'osrs': 'osrs',
  'pubgmobile': 'pubg-mobile',
  'pubg-mobile': 'pubg-mobile',
  'bgmi': 'pubg-mobile',
  'freefire': 'free-fire',
  'free-fire': 'free-fire',
  'free-fire-max': 'free-fire',
  'lol': 'league-of-legends',
  'league-of-legends': 'league-of-legends',
  'counter-strike-2': 'cs2',
  'counterstrike2': 'cs2',
  'cs2': 'cs2',
  'call-of-duty': 'cod',
  'warzone': 'cod',
  'cod': 'cod',
  'ea-fc': 'eafc',
  'ea-sports-fc': 'eafc',
  'eafc': 'eafc',
  'dota2': 'dota-2',
  'dota-2': 'dota-2',
  'apex': 'apex-legends',
  'apex-legends': 'apex-legends',
  'rl': 'rocket-league',
  'rocketleague': 'rocket-league',
  'rocket-league': 'rocket-league',
  'brawlstars': 'brawl-stars',
  'brawl-stars': 'brawl-stars',
};

export function resolveCanonicalGamePath(rawIdOrSlug: string): string | null {
  const key = rawIdOrSlug.trim().toLowerCase();
  if (!key) return null;

  if (key === 'pc-tools') return '/pc-tools';
  if (key === 'device-testers') return '/device-testers';
  if (key === 'creator-tools') return '/creator-tools';

  const direct = GAMES.find(g => g.id.toLowerCase() === key || g.slug.toLowerCase() === key);
  if (direct) return `/games/${direct.slug}`;

  const mappedSlug = LEGACY_GAME_ID_OR_ALIAS_TO_CANONICAL_SLUG[key];
  if (mappedSlug) {
    const matched = GAMES.find(g => g.slug === mappedSlug || g.id === mappedSlug);
    if (matched) return `/games/${matched.slug}`;
  }

  return null;
}

export function getGamePath(gameId: string): string {
  return resolveCanonicalGamePath(gameId) || '/games';
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'calculators',
    slug: 'calculators',
    name: 'Calculators',
    description: 'Game-specific calculations, stats, damage, XP, CP and more.',
    icon: 'Calculator'
  },
  {
    id: 'generators',
    slug: 'generators',
    name: 'Generators',
    description: 'Blueprints, circles, layouts, teams and other generators.',
    icon: 'Shapes'
  },
  {
    id: 'converters',
    slug: 'converters',
    name: 'Converters',
    description: 'Coordinates, sensitivity, DPI/eDPI and other conversions.',
    icon: 'ArrowLeftRight'
  },
  {
    id: 'planners',
    slug: 'planners',
    name: 'Planners',
    description: 'Breeding, builds, resources, progression and planning tools.',
    icon: 'Layers'
  },
  {
    id: 'trackers',
    slug: 'trackers',
    name: 'Trackers',
    description: 'Session, progression and game-related tracking utilities.',
    icon: 'Clock'
  },
  {
    id: 'gaming-utilities',
    slug: 'gaming-utilities',
    name: 'Gaming Utilities',
    description: "Useful tools that don't fit a single calculator category.",
    icon: 'Dices'
  },
  {
    id: 'randomizers',
    slug: 'randomizers',
    name: 'Gaming Utilities',
    description: "Useful tools that don't fit a single calculator category.",
    icon: 'Dices'
  },
  {
    id: 'general',
    slug: 'general',
    name: 'General',
    description: 'General creative makers and non-game utility generators.',
    icon: 'Palette'
  },
  {
    id: 'pc-tools',
    slug: 'pc-tools',
    name: 'PC Tools',
    description: 'Game compatibility, storage, download time & FOV converters.',
    icon: 'Cpu'
  },
  {
    id: 'device-testers',
    slug: 'device-testers',
    name: 'Device Testers',
    description: 'Mouse DPI, CPS, polling rate, keyboard, monitor & audio hardware testers.',
    icon: 'Mouse'
  }
];

export const TOOLS: ToolItem[] = [
  // 1. Circle Generator
  {
    id: 'minecraft-circle-generator',
    slug: 'minecraft-circle-generator',
    name: 'Minecraft Circle Generator',
    gameId: 'minecraft',
    categoryId: 'generators',
    icon: 'CircleDot',
    shortDescription: 'Generate pixel-perfect voxel circles, rings, and filled discs with custom diameter, thickness, and SVG export.',
    description: 'An interactive voxel circle builder for Minecraft. Visualize hollow rings or solid circles from 1 to 256 blocks with exact block counts, grid coordinates, slice zoom, and instant PNG/SVG vector blueprint download.',
    badge: 'Essential',
    rating: 4.96,
    reviewsCount: 3840,
    userCount: '120k+ builders',
    featured: true,
    tags: ['minecraft', 'circle', 'voxel', 'blueprint', 'building', 'pixel art', 'dome', 'tower'],
    seoTitle: 'Minecraft Circle Generator – Pixel-Perfect Voxel Circle Blueprints',
    metaDescription: 'Interactive Minecraft Circle Generator. Create accurate voxel circles, rings, and filled discs with exact block counts, SVG export, and coordinate guides.',
    h1: 'Minecraft Circle Generator & Voxel Ring Blueprint Builder',
    canonicalPath: '/tools/minecraft-circle-generator',
    howToGuide: {
      overview: 'Create perfect geometric circles in Minecraft without guessing block placements.',
      steps: [
        { title: 'Set Width / Diameter', description: 'Enter the target block diameter (odd numbers have an exact center block; even numbers have a 2×2 center).' },
        { title: 'Choose Mode', description: 'Select "Hollow (Outline Only)", "Thick Border", or "Filled Disc" based on your build needs.' },
        { title: 'Use Grid & Pan', description: 'Zoom into the canvas or hover over pixels to view individual X/Z placement coordinates.' },
        { title: 'Export Blueprint', description: 'Download an SVG blueprint or copy the block placement checklist directly to your clipboard.' }
      ]
    },
    formulaExplained: {
      title: 'Midpoint Circle & Discrete Voxel Rasterization',
      details: 'Rasterizing a circle onto a Minecraft voxel grid evaluates the Euclidean distance of each block coordinate relative to the circle center. For a circle of width W and height H, center coordinates are defined as cx = (W - 1) / 2 and cz = (H - 1) / 2, with radii rx = W / 2 and rz = H / 2. A block at grid position (x, z) is considered inside the circle if (x - cx)² / rx² + (z - cz)² / rz² ≤ 1. In thin outline mode, the generator keeps only filled blocks that border at least one empty orthogonal neighbor (north, south, east, or west). In thick border mode, diagonal neighbors are also evaluated to prevent single-corner diagonal gaps.',
      mathSnippet: '(x - cx)^2 / rx^2 + (z - cz)^2 / rz^2 <= 1'
    },
    faqs: [
      {
        question: 'Should I use an odd or even diameter for my Minecraft build?',
        answer: 'Use an odd diameter (such as 17, 21, or 33) when your structure needs an exact single center block, which is essential for central spiral staircases, beacon beams, or single-door entrances. Use an even diameter (such as 16, 20, or 32) when building two-block-wide double doors, dual minecart tracks, or four-way central corridors that meet at a 2×2 block center.'
      },
      {
        question: 'What is the difference between thin and thick circle outline modes?',
        answer: 'Thin outline mode includes only blocks that border an empty orthogonal space, creating a sleek 1-block perimeter with 56 blocks for a 21-block circle. Thick outline mode includes blocks bordering diagonal empty spaces as well, adding corner reinforcement blocks to ensure zero visual gaps when viewing the structure from steep diagonal angles.'
      },
      {
        question: 'How do I center my circle at specific coordinates in survival?',
        answer: 'For odd diameters, place a marker block at your intended center coordinate and measure out (Diameter - 1) / 2 blocks in each cardinal direction (North, South, East, West). For even diameters, place a 2×2 square of blocks as your center core and measure out (Diameter / 2) - 1 blocks outward from the outer edge of that 2×2 core.'
      },
      {
        question: 'Can I export blueprints from this circle generator?',
        answer: 'Yes. You can download an SVG vector blueprint for schematics, view coordinate tooltips for individual blocks on hover, or use the interactive grid zoom and pan controls to follow block placement row-by-row on a secondary screen while building in survival.'
      }
    ],
    proTips: [
      'For giant mega-bases (diameter > 50), build the 4 cardinal outer edges first, then connect the diagonal arcs.',
      'Even diameter circles have no exact 1-block center; build a 2×2 center core.'
    ],
    relatedToolIds: ['minecraft-sphere-generator', 'minecraft-dome-generator', 'minecraft-oval-generator']
  },

  // 2. Sphere Generator
  {
    id: 'minecraft-sphere-generator',
    slug: 'minecraft-sphere-generator',
    name: 'Minecraft Sphere Generator',
    gameId: 'minecraft',
    categoryId: 'generators',
    icon: 'CircleDot',
    shortDescription: 'Generate 3D voxel spheres with layer-by-layer slice viewer, hollow/filled modes, and exact block counts.',
    description: 'Plan 3D spherical mega-structures, death stars, hot air balloons, and planetary biospheres in Minecraft. Step through vertical Y-layers with intuitive slice controls, block counts per layer, and 3D preview.',
    badge: '3D Voxel',
    rating: 4.95,
    reviewsCount: 2910,
    userCount: '85k+ builders',
    featured: true,
    tags: ['minecraft', 'sphere', '3d', 'voxel', 'layer viewer', 'blueprint', 'mega build'],
    seoTitle: 'Minecraft Sphere Generator – 3D Voxel Sphere Layer-by-Layer Planner',
    metaDescription: '3D Minecraft Sphere Generator. View layer-by-layer voxel slices, toggle hollow/filled modes, get exact block counts, and build spheres easily in survival.',
    h1: 'Minecraft 3D Sphere Generator & Layer-by-Layer Blueprint',
    canonicalPath: '/tools/minecraft-sphere-generator',
    howToGuide: {
      overview: 'Construct spherical structures in Minecraft layer by layer from the bottom up.',
      steps: [
        { title: 'Choose Sphere Radius or Diameter', description: 'Enter the diameter of your sphere (e.g. 21 blocks for a medium dome, 51 for a mega base).' },
        { title: 'Select Hollow vs Solid', description: 'Hollow saves hundreds of blocks for survival bases; solid is great for terraforming.' },
        { title: 'Step Through Layers (Y-Axis)', description: 'Use the layer slider or stepper buttons to view the exact 2D circle footprint for every vertical level.' },
        { title: 'Build in Survival', description: 'Track block counts per layer and cross-reference cardinal endpoints to stay symmetrical.' }
      ]
    },
    formulaExplained: {
      title: '3D Euclidean Discrete Sphere Formula',
      details: 'A voxel at discrete coordinates (x, y, z) belongs to a sphere of diameter D (radius R = D / 2) if: dx² + dy² + dz² ≤ (R + 0.05)². Odd diameters center on an exact block; even diameters offset by 0.5 around a 2×2 core. Hollow mode retains every voxel with at least one empty 6-connected face neighbor. Worked Examples: 1. Diameter 11 (R = 5.5): 739 solid blocks / 278 hollow shell blocks (4.3 stacks). 2. Diameter 21 (R = 10.5): 4,945 solid blocks / 1,082 hollow blocks (16.9 stacks). 3. Diameter 25 (R = 12.5): 1,550 hollow shell blocks (24.2 stacks).',
      mathSnippet: 'dx^2 + dy^2 + dz^2 <= (radius + 0.05)^2'
    },
    faqs: [
      { question: 'How many blocks do I need for a hollow sphere of diameter 25?', answer: 'A 25-block hollow sphere uses exactly 1,550 blocks (about 24.2 stacks of 64) across 25 vertical Y-layers, with Layer 1 starting at 45 blocks and the middle equator using 68 blocks.' },
      { question: 'Does the sphere generator support both odd and even diameters?', answer: 'Yes. Odd diameters (such as 11, 21, or 25) have an exact single-block center axis, while even diameters (such as 20 or 32) align symmetrically around a 2×2 block core.' },
      { question: 'Why does Hollow mode eliminate interior blocks without leaving diagonal gaps?', answer: 'It checks all 6 orthogonal face neighbors (north, south, east, west, up, down) and only removes blocks completely enclosed on every face, keeping an airtight shell.' },
      { question: 'How should I build a survival sphere without losing track of layers?', answer: 'Set Current Layer to 1, place the bottom ring at your desired Y-level, and step upward one slice at a time using temporary scaffolding along the center axes.' }
    ],
    proTips: [
      'Start by placing temporary scaffolding at the central equator layer to establish your outer boundaries.',
      'Work from Layer 1 upward, and keep a chest of scaffolding blocks nearby.'
    ],
    relatedToolIds: ['minecraft-dome-generator', 'minecraft-circle-generator', 'minecraft-oval-generator']
  },

  // 3. Dome Generator
  {
    id: 'minecraft-dome-generator',
    slug: 'minecraft-dome-generator',
    name: 'Minecraft Dome Generator',
    gameId: 'minecraft',
    categoryId: 'generators',
    icon: 'CircleDot',
    shortDescription: 'Design glass domes, planetary observatories, and circular roofs with custom base radius, height, and layer stepper.',
    description: 'Build hemispherical, parabolic, and tall ellipsoidal domes for underwater bases, greenhouses, and circular tower roofs. Features layer-by-layer scaffolding guides and glass block requirements.',
    badge: '3D Architect',
    rating: 4.93,
    reviewsCount: 2150,
    userCount: '62k+ builders',
    featured: true,
    tags: ['minecraft', 'dome', 'greenhouse', 'underwater base', 'roof', 'architecture'],
    seoTitle: 'Minecraft Dome Generator – Hemispherical & Ellipsoid Roof Builder',
    metaDescription: 'Generate Minecraft domes, glass roofs, and underwater observatories. Step through vertical layers with custom radius and height controls.',
    h1: 'Minecraft Dome Generator & Curved Roof Layer Planner',
    canonicalPath: '/tools/minecraft-dome-generator',
    howToGuide: {
      overview: 'Create flawless glass domes and curved observatory roofs in Minecraft.',
      steps: [
        { title: 'Define Base Diameter & Height', description: 'Set your base floor diameter and choose whether you want a standard hemisphere (Height = Radius) or custom flat/tall dome.' },
        { title: 'Choose Wall Thickness', description: 'Select 1-block thin glass dome or 2-block fortified double wall.' },
        { title: 'Review Layer-by-Layer Schematics', description: 'Step through each layer from bottom ground ring to the apex pinnacle block.' }
      ]
    },
    formulaExplained: {
      title: '3D Semi-Ellipsoid Geometry',
      details: 'For each vertical level y (0 to Height − 1), normalized height ny = (y + 0.5) / Height scales the horizontal radius by sqrt(1 − ny²) so each slice checks dx²/r(y)² + dz²/r(y)² ≤ 1.05. Worked Examples: 1. Diameter 25, Height 13 (Hollow Hemisphere): 813 blocks (12.7 stacks), 72 at base Layer 1 tapering to 37 at Layer 13. 2. Diameter 25, Height 13 (Solid): 4,445 blocks (69.5 stacks). 3. Diameter 21, Height 11 (Hollow): 577 blocks (9.0 stacks).',
      mathSnippet: 'r(y) = R * sqrt(1 - ((y + 0.5) / H)^2)'
    },
    faqs: [
      { question: 'How many glass blocks does a 25-wide hollow hemisphere dome take?', answer: 'With Base Diameter 25 and Height 13 in Hollow mode, the dome takes 813 blocks (12.7 stacks of 64), starting with a 72-block ground ring and closing with 37 blocks on Layer 13.' },
      { question: 'What is the fastest way to drain an underwater glass dome?', answer: 'Build the entire hollow dome shell underwater first, place a roof cap at the top layer, then clear the water inside from top to bottom using Sponges or columns of Sand.' },
      { question: 'How do I make a shallow flat dome vs. a tall pointed spire?', answer: 'Lowering Dome Height below half the Base Diameter flattens the curve into a saucer roof, while setting Dome Height taller than the radius stretches it into a tall parabolic observatory dome.' },
      { question: 'Should I choose an odd or even Base Diameter for a dome?', answer: 'Odd diameters give your dome floor a single center block for beacons, fountains, or spiral staircases, whereas even diameters align cleanly with 2-wide hallways and double doors.' }
    ],
    proTips: [
      'When building an underwater glass dome, construct the outer shell first, then fill the interior with sand or sponges to clear the water quickly.'
    ],
    relatedToolIds: ['minecraft-sphere-generator', 'minecraft-circle-generator', 'minecraft-oval-generator']
  },

  // 4. Nether Portal Calculator
  {
    id: 'minecraft-nether-portal-calculator',
    slug: 'minecraft-nether-portal-calculator',
    name: 'Minecraft Nether Portal Calculator',
    gameId: 'minecraft',
    categoryId: 'converters',
    icon: 'DoorOpen',
    shortDescription: 'Calculate exact 8:1 Nether and Overworld coordinates, 128-block linking radius, and multi-portal networks.',
    description: 'Link portals without unexpected crossovers or lost players. Computes Overworld to Nether (divide by 8) and Nether to Overworld (multiply by 8) coordinate mappings, 3D linking spheres, and fast Nether highway blueprints.',
    badge: 'Essential',
    rating: 4.97,
    reviewsCount: 5210,
    userCount: '190k+ players',
    featured: true,
    tags: ['minecraft', 'nether', 'portal', 'coordinates', 'linking', 'highway', 'speedrun', 'java', 'bedrock'],
    seoTitle: 'Minecraft Nether Portal Calculator – Exact 3D Coordinate Linker',
    metaDescription: 'Accurate Minecraft Nether Portal Calculator. Calculate exact Nether coordinates (8:1 ratio), prevent linking collisions, and design fast transport networks.',
    h1: 'Minecraft Nether Portal Calculator & 3D Linking Guide',
    canonicalPath: '/tools/minecraft-nether-portal-calculator',
    howToGuide: {
      overview: 'Link your Nether and Overworld portals with 100% accuracy and zero linking collisions.',
      steps: [
        { title: 'Choose Starting Dimension', description: 'Select whether your portal is in the Overworld or Nether.' },
        { title: 'Enter Coordinates', description: 'Press F3 (Java) or enable Coordinates (Bedrock) and enter your X, Y, and Z positions.' },
        { title: 'Get Paired Coordinates', description: 'The calculator applies the 8:1 horizontal scale factor and highlights optimal Nether Y levels (Y=115 for safe bedrock ceilings).' },
        { title: 'Light Second Portal', description: 'Build your corresponding portal at the exact computed coordinates to establish a permanent 2-way link.' }
      ]
    },
    formulaExplained: {
      title: 'Minecraft Nether-Overworld 8:1 Coordinate Mapping & Search Radius',
      details: 'Minecraft scales horizontal coordinates between the Overworld and the Nether by an exact ratio of 8 to 1. To map an Overworld portal to the Nether, divide horizontal X and Z coordinates by 8 and round down using floor division: Nether_X = floor(Overworld_X / 8) and Nether_Z = floor(Overworld_Z / 8). To map from the Nether back to the Overworld, multiply Nether X and Z by 8: Overworld_X = Nether_X * 8 and Overworld_Z = Nether_Z * 8. The vertical Y coordinate is not scaled horizontally, remaining on a 1:1 scale. When a portal is activated, the game engine searches for existing active portals within a 128-block radius in the destination dimension (equivalent to 1,024 blocks in the Overworld). If two Overworld portals are closer than 1,024 blocks horizontally, they risk linking to the same Nether portal unless manually built at exact corresponding coordinates.',
      mathSnippet: 'Nether_X = floor(OW_X / 8), Nether_Z = floor(OW_Z / 8), Nether_Y = OW_Y'
    },
    faqs: [
      {
        question: 'Why did my Nether portal link to the wrong exit or create a new portal?',
        answer: 'When you step into a portal, Minecraft searches for an existing lit portal within a 128-block horizontal radius in the target dimension. If the auto-generated portal was placed in an open cave 60 blocks away because the ideal spot was solid rock or lava, a returning player may find the original Overworld portal is outside the return search radius. Building a portal manually at the exact calculated coordinates permanently fixes this linking bug.'
      },
      {
        question: 'Does the 8:1 Nether ratio apply to the vertical Y coordinate (height)?',
        answer: 'No. The 8:1 compression ratio applies strictly to horizontal X and Z coordinates. Vertical Y coordinates remain 1:1. However, because the portal search algorithm evaluates three-dimensional Euclidean distance, matching the Y coordinate closely helps guarantee that high-elevation portals (such as Nether roof hubs at Y=128+) link to high-elevation Overworld mob farms rather than lower caves.'
      },
      {
        question: 'How far apart must Overworld portals be to prevent cross-linking?',
        answer: 'To avoid accidental cross-linking with default auto-generated portals, Overworld portals must be placed at least 1,024 blocks apart horizontally (corresponding to 128 blocks in the Nether). If you build portals closer than 1,024 blocks apart in the Overworld, you must manually construct and light both corresponding Nether portals at their exact floor-divided coordinates.'
      },
      {
        question: 'Why must floor division be used for negative Minecraft coordinates?',
        answer: 'Simple integer truncation rounds negative numbers toward zero (e.g., -15 / 8 = -1.875 truncated to -1), whereas Minecraft coordinates use true floor division rounding toward negative infinity (floor(-1.875) = -2). Truncating negative coordinates places your portal 8 to 16 blocks away from its intended position, often resulting in linking errors.'
      }
    ],
    proTips: [
      'Place your Nether transport highways around Y = 115–120 in Java (just beneath the bedrock ceiling) or Y = 13 for lava-free tunnels.',
      'Always link portal pairs before placing another portal within 1024 Overworld blocks.'
    ],
    relatedToolIds: ['minecraft-coordinate-converter', 'minecraft-distance-calculator', 'minecraft-circle-generator']
  },

  // 5. Coordinate Converter
  {
    id: 'minecraft-coordinate-converter',
    slug: 'minecraft-coordinate-converter',
    name: 'Minecraft Coordinate & Chunk Converter',
    gameId: 'minecraft',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription: 'Convert XYZ coordinates to Chunk X/Z, in-chunk relative offset (0-15), Region files (.mca), and Nether distances.',
    description: 'Instant coordinate breakdown for technical Minecraft players, server admins, and map makers. Computes Chunk IDs, in-chunk sub-block offsets (0–15), MCA region file names (`r.X.Z.mca`), and distance to world spawn.',
    badge: 'Technical',
    rating: 4.92,
    reviewsCount: 1740,
    userCount: '45k+ admins',
    featured: false,
    tags: ['minecraft', 'chunk', 'region file', 'mca selector', 'coordinates', 'technical', 'slime chunk'],
    seoTitle: 'Minecraft Coordinate to Chunk & Region File Converter',
    metaDescription: 'Convert Minecraft XYZ coordinates into Chunk numbers, Sub-chunk offsets (0-15), and Region (.mca) files for MCA Selector and server backups.',
    h1: 'Minecraft Coordinate & Chunk Region (.mca) Converter',
    canonicalPath: '/tools/minecraft-coordinate-converter',
    howToGuide: {
      overview: 'Break down any Minecraft XYZ world coordinate into internal game engine structures.',
      steps: [
        { title: 'Input XYZ Coordinates', description: 'Enter your player or structure coordinates.' },
        { title: 'View Chunk ID', description: 'Get the exact Chunk X and Chunk Z (each chunk is 16×16 blocks).' },
        { title: 'Identify Region File', description: 'Locate the exact `r.X.Z.mca` file for world backups, MCA Selector pruning, or corrupted chunk resets.' }
      ]
    },
    formulaExplained: {
      title: 'Chunk & Region Mathematical Formulas',
      details: 'Chunk_X = floor(X / 16), Sub_Chunk_Offset = ((X % 16) + 16) % 16, Region_X = floor(X / 512), and Nether_X = floor(X / 8). Worked Examples: 1. Coord (1450, 72, -860): Chunk (90, -54), Offset [10, 4], Region r.2.-2.mca, Nether (181, -108). 2. Coord (-1, 64, -513): Chunk (-1, -33), Offset [15, 15], Region r.-1.-2.mca. 3. Coord (1234, 64, -567): Chunk (77, -36), Offset [2, 9], Region r.2.-2.mca.',
      mathSnippet: 'Chunk = floor(Coord / 16) | Offset = 0..15 | Region = r.floor(X/512).floor(Z/512).mca'
    },
    faqs: [
      { question: 'How do I find which .mca region file contains my base?', answer: 'Enter your X and Z coordinates from the F3 screen and read the Region File field (for example r.2.-2.mca), which matches the filename inside your world save’s region/ folder.' },
      { question: 'Why is block X = -1 inside Chunk -1 instead of Chunk 0?', answer: 'Minecraft indexes chunks with floor division, so Chunk 0 covers blocks 0 to 15 while blocks -16 to -1 form Chunk -1 (with block -1 sitting at relative offset 15).' },
      { question: 'How many chunks are inside one .mca region file?', answer: 'Each .mca Anvil region file stores a 32×32 grid of chunks, which equals 1,024 total chunks or a 512×512 block area horizontally.' },
      { question: 'How do the 0–15 in-chunk offsets help when building farms?', answer: 'Many chunk-aligned redstone farms, mob switches, and slime-chunk platforms work best when built flush against offsets 0 and 15 along chunk boundaries.' }
    ],
    proTips: [
      'Slime chunks are determined by a pseudo-random seed algorithm based on Chunk X and Chunk Z.',
      'Keep world backups before deleting `.mca` region files in server directories.'
    ],
    relatedToolIds: ['minecraft-distance-calculator', 'minecraft-nether-portal-calculator', 'minecraft-circle-generator']
  },

  // 6. Distance Calculator
  {
    id: 'minecraft-distance-calculator',
    slug: 'minecraft-distance-calculator',
    name: 'Minecraft Distance & Travel Time Calculator',
    gameId: 'minecraft',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription: 'Calculate 3D Euclidean & Manhattan distance between coordinates, with Nether shortcuts and 12 travel time estimates.',
    description: 'Compute precise 3D distance ($X, Y, Z$) and 2D horizontal distance between two locations in Minecraft. Compare travel times across Walking, Sprinting, Soul Speed III, Blue Ice Boat, Elytra Rockets, and Nether Highway shortcuts.',
    badge: 'Travel Hub',
    rating: 4.94,
    reviewsCount: 1980,
    userCount: '58k+ players',
    featured: true,
    tags: ['minecraft', 'distance', 'travel time', 'elytra', 'blue ice', 'speed', 'nether shortcut', 'navigation'],
    seoTitle: 'Minecraft Distance Calculator – 3D Coordinate Travel Time & Nether Shortcut',
    metaDescription: 'Calculate exact 3D distance between Minecraft coordinates. Compare travel times for Elytra rockets, Blue Ice boats, sprinting, and Nether highway shortcuts.',
    h1: 'Minecraft 3D Distance & Travel Time Calculator',
    canonicalPath: '/tools/minecraft-distance-calculator',
    howToGuide: {
      overview: 'Find the quickest route and travel duration between any two points in your Minecraft world.',
      steps: [
        { title: 'Enter Point A & Point B Coordinates', description: 'Input (X1, Y1, Z1) for your starting base and (X2, Y2, Z2) for your target destination.' },
        { title: 'Compare 3D vs 2D Distance', description: 'See the true 3D Euclidean distance (for renders and render distance) and horizontal distance.' },
        { title: 'Analyze Travel Times', description: 'Instantly view how many seconds/minutes the trip takes via Blue Ice boats (72.7 blocks/s), Elytra rockets (33.5 blocks/s), or sprinting.' },
        { title: 'Check Nether Shortcut Savings', description: 'View how an 8:1 Nether highway cuts your travel time by over 87%.' }
      ]
    },
    formulaExplained: {
      title: '3D Pythagorean Euclidean & Manhattan Distance',
      details: '3D Euclidean Distance = sqrt((X2 − X1)² + (Y2 − Y1)² + (Z2 − Z1)²), 2D Horizontal = sqrt(dX² + dZ²), and Manhattan = |dX| + |dY| + |dZ|. Nether distances use floor(X/8), floor(Z/8) endpoints. Worked Examples: 1. (0, 64, 0) to (1000, 70, 1000): 1,414.2 blocks (2,006 Manhattan); 42.2s via Elytra Rockets (33.5 b/s) or 2.4s via Nether Blue Ice boat (72.73 b/s). 2. (0, 64, 0) to (1200, 30, 900): 1,500.4 blocks 3D (2,134 Manhattan).',
      mathSnippet: 'Distance_3D = sqrt(dX^2 + dY^2 + dZ^2) | Manhattan = |dX| + |dY| + |dZ|'
    },
    faqs: [
      { question: 'What is the fastest long-distance travel method in vanilla Minecraft?', answer: 'A Boat on Blue Ice reaches 72.73 blocks per second—and when built as an 8:1 Nether highway, it covers roughly 582 Overworld blocks per second, beating Elytra rocket flight (33.5 b/s).' },
      { question: 'When should I use Euclidean 3D vs. Manhattan distance?', answer: 'Use Euclidean 3D (straight-line diagonal) for Elytra flight, beacons, and chunk render checks; use Manhattan (|dX| + |dY| + |dZ|) when counting blocks, rails, or Blue Ice needed for an X/Z tunnel.' },
      { question: 'Does altitude Y scale by 8 between the Overworld and Nether?', answer: 'No. Only horizontal X and Z coordinates scale 8:1. Vertical Y distance stays 1:1 across dimensions and only enters the 3D straight-line calculation.' },
      { question: 'How much faster is a Nether tunnel than walking in the Overworld?', answer: 'Horizontal distance shrinks by 8× (an 87.5% distance reduction), turning a 1,414-block Overworld trip into 176.8 Nether blocks—taking about 2.4 seconds by Blue Ice boat.' }
    ],
    proTips: [
      'On multiplayer servers, build your primary Nether hub at Y = 115 to avoid lava lakes and ghasts.',
      'Pack plenty of firework rockets (Flight Duration 3) for long-distance exploration.'
    ],
    relatedToolIds: ['minecraft-nether-portal-calculator', 'minecraft-coordinate-converter', 'minecraft-circle-generator']
  },

  // 7. XP Calculator
  {
    id: 'minecraft-xp-calculator',
    slug: 'minecraft-xp-calculator',
    name: 'Minecraft XP & Leveling Calculator',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate exact XP points, mob kills (Endermen, Blazes, Guardians), Bottles o\' Enchanting, and smelting counts.',
    description: 'Accurately calculate experience points between any two Minecraft levels. Features vanilla XP formulas (Levels 0–16, 17–31, 32+), mob farm equivalents, ore mining requirements, and enchanting bottle estimates.',
    badge: 'Popular',
    rating: 4.94,
    reviewsCount: 3120,
    userCount: '95k+ players',
    featured: true,
    tags: ['minecraft', 'xp', 'experience', 'levels', 'mob farm', 'enderman farm', 'enchanting', 'smelting'],
    seoTitle: 'Minecraft XP Calculator – Exact Level Requirements & Farm Mob Kills',
    metaDescription: 'Calculate exact Minecraft XP points needed between any levels. See required mob kills (Endermen, Blazes), Bottles o\' Enchanting, and ore smelting counts.',
    h1: 'Minecraft Experience (XP) & Level Progression Calculator',
    canonicalPath: '/tools/minecraft-xp-calculator',
    howToGuide: {
      overview: 'Estimate the exact experience points and time required to reach your target enchanting levels.',
      steps: [
        { title: 'Enter Current Level & Progress', description: 'Input your current Minecraft level and optional progress percentage.' },
        { title: 'Enter Target Level', description: 'Set your goal (e.g., Level 30 for max enchanting, Level 50 for anvil repairs).' },
        { title: 'View Mob Farm Breakdown', description: 'Instantly view required Enderman kills (5 XP each), Blaze kills (10 XP each), or Bottles of Enchanting needed.' }
      ]
    },
    formulaExplained: {
      title: 'Vanilla Minecraft Experience & Leveling Polynomial Formulas',
      details: 'Minecraft determines experience requirements between levels using a three-tier piecewise quadratic equation. For Levels 0 to 16, total experience required from Level 0 is Level² + 6 × Level, with experience to next level equal to 2 × Level + 7. For Levels 17 to 31, total experience is floor(2.5 × Level² - 40.5 × Level + 360), with experience to next level equal to 5 × Level - 38. For Levels 32 and above, total experience is floor(4.5 × Level² - 162.5 × Level + 2220), with experience to next level equal to 9 × Level - 158. Reaching Level 30 requires exactly 1,395 experience points. To compute mob farm requirements, the calculator divides remaining experience by average orb yield: Endermen drop 5 XP, Blazes drop 10 XP, and Bottles o Enchanting yield an average of 7 XP (ranging from 3 to 11 points per bottle).',
      mathSnippet: 'XP(L) = L <= 16 ? L^2 + 6L : L <= 31 ? 2.5L^2 - 40.5L + 360 : 4.5L^2 - 162.5L + 2220'
    },
    faqs: [
      {
        question: 'Why should I enchant gear immediately upon hitting Level 30?',
        answer: 'Because Minecraft experience formulas scale quadratically, higher levels cost significantly more raw experience points. Going from Level 0 to Level 30 takes 1,395 XP, whereas going from Level 30 to Level 40 takes an additional 1,515 XP. If you die or spend 3 levels at Level 50, you consume far more raw XP than spending 3 levels at Level 30.'
      },
      {
        question: 'How many mob kills are needed to reach Level 30 from Level 0?',
        answer: 'Starting from Level 0 with zero progress, reaching Level 30 requires 1,395 raw experience points. In terms of farm kills, this equals exactly 279 Endermen (5 XP each), 140 Blazes (10 XP each), or approximately 200 Bottles o Enchanting (averaging 7 XP each).'
      },
      {
        question: 'How does current level progress percentage affect the XP calculation?',
        answer: 'The experience bar below your level represents fractional progress toward the next level. The calculator multiplies your progress percentage by the specific XP cost of your current level (e.g., 5 × Level - 38 for levels between 16 and 30) and subtracts that value from the total target requirement, giving an exact count of remaining XP points.'
      },
      {
        question: 'Which mobs give the most experience in vanilla Minecraft?',
        answer: 'The Ender Dragon gives 12,000 XP on the first kill and 500 XP on subsequent respawn kills. The Wither awards 50 XP, Piglin Brutes and Ravagers grant 20 XP, Blazes and Guardians yield 10 XP, and common hostiles like Endermen, Zombies, Creepers, and Skeletons drop 5 XP.'
      }
    ],
    proTips: [
      'Always enchant as soon as you hit Level 30 rather than saving up to Level 50+, because higher levels require significantly more XP per level.',
      'An Enderman farm in the End dimension takes under 60 seconds to take a player from Level 0 to 30.'
    ],
    relatedToolIds: ['minecraft-enchantment-calculator', 'minecraft-anvil-cost-calculator', 'minecraft-furnace-fuel-calculator']
  },

  // 8. Enchantment Calculator
  {
    id: 'minecraft-enchantment-calculator',
    slug: 'minecraft-enchantment-calculator',
    name: 'Minecraft Enchantment Optimizer',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'BookOpen',
    shortDescription: 'Calculate optimal binary tree anvil combining sequence to build god gear while avoiding the "Too Expensive!" limit.',
    description: 'Build god armor, swords, bows, and pickaxes with minimum XP cost. Our binary tree merging algorithm balances Prior Work Penalty ($2^N - 1$) to prevent the dreaded 40-level "Too Expensive!" anvil cap.',
    badge: 'God Gear',
    rating: 4.96,
    reviewsCount: 4120,
    userCount: '135k+ players',
    featured: true,
    tags: ['minecraft', 'enchanting', 'anvil', 'prior work penalty', 'god sword', 'god armor', 'mending', 'efficiency'],
    seoTitle: 'Minecraft Enchantment Calculator – Optimal Anvil Combining Order',
    metaDescription: 'Find the lowest XP cost order to combine enchanted books and tools in an anvil. Avoid the Too Expensive limit with optimal binary tree merging.',
    h1: 'Minecraft Enchantment Combiner & Anvil Optimizer',
    canonicalPath: '/tools/minecraft-enchantment-calculator',
    howToGuide: {
      overview: 'Combine 5–7 enchanted books onto your armor and weapons without hitting the 39-level anvil limit.',
      steps: [
        { title: 'Select Your Gear Type', description: 'Pick Sword, Helmet, Chestplate, Boots, Pickaxe, Bow, Crossbow, or Mace.' },
        { title: 'Choose Target Enchantments', description: 'Toggle all desired enchantments (Protection IV, Unbreaking III, Mending, Sharpness V, etc.).' },
        { title: 'Generate Optimal Tree', description: 'The calculator computes the lowest-cost binary tree combination order.' },
        { title: 'Follow Anvil Steps in Game', description: 'Combine pairs of books first (Book + Book), then apply the resulting combined books to your item.' }
      ]
    },
    formulaExplained: {
      title: 'Prior Work Penalty & Tree Balancing',
      details: 'Every anvil modification increments an item’s work count N, adding a Prior Work Penalty PWP = 2^N − 1 levels (0, 1, 3, 7, 15, 31) on future steps; Survival blocks any single step reaching ≥ 40 levels. The optimizer sorts chosen books by multiplier cost and merges them pairwise before applying the master book onto the base tool. Worked Examples: 1. Fortune Pickaxe (Efficiency V, Fortune III, Unbreaking III, Mending I): Pair books into 2+2 (5 lvl + 4 lvl), merge combos (12 lvl), then apply to Pickaxe (30 lvl) = 51 total levels, max step 30. 2. Elytra (Unbreaking III + Mending): Book combo (4 lvl) + Elytra (11 lvl) = 15 total levels.',
      mathSnippet: 'Penalty(N) = 2^N - 1 -> Survival Max Step <= 39 Levels'
    },
    faqs: [
      { question: 'Why does the anvil show "Too Expensive!" when I add books one by one?', answer: 'Adding books sequentially pushes your weapon’s work count up 1 every time (1, 3, 7, 15, 31 PWP), so the 5th or 6th step hits ≥ 40 levels and gets blocked in Survival.' },
      { question: 'Why does pairing books first in a binary tree save XP levels?', answer: 'Pairing books (PWP 0 + 0 = 1, then 1 + 1 = 3) splits the work-count growth across branches instead of compounding on one item, keeping peak step costs below the 39-level cap.' },
      { question: 'Which enchantments cannot be combined in this optimizer?', answer: 'Sharpness, Smite, and Bane of Arthropods conflict with each other; Fortune conflicts with Silk Touch; Protection conflicts with Fire/Blast/Projectile Protection; Mending conflicts with Infinity; Depth Strider conflicts with Frost Walker.' },
      { question: 'What if I want 6+ enchantments on a Sword without exceeding 39 levels?', answer: 'If combining all 6 books into one master book hits ≥ 40 on the final merge, start with 1–2 enchantments already rolled from an Enchanting Table (PWP 0) so fewer books go through the anvil.' }
    ],
    proTips: [
      'Always pair books together first: (Book 1 + Book 2) and (Book 3 + Book 4), then merge those two books before applying to your sword.',
      'Place the item with higher Prior Work Penalty in the left anvil slot to minimize level cost.'
    ],
    relatedToolIds: ['minecraft-anvil-cost-calculator', 'minecraft-xp-calculator', 'minecraft-damage-calculator']
  },

  // 9. Anvil Cost Calculator
  {
    id: 'minecraft-anvil-cost-calculator',
    slug: 'minecraft-anvil-cost-calculator',
    name: 'Minecraft Anvil Cost Calculator',
    gameId: 'minecraft',
    categoryId: 'planners',
    icon: 'Wrench',
    shortDescription: 'Calculate Prior Work Penalties, repair costs with raw materials vs sacrificial tools, and avoid "Too Expensive!".',
    description: 'Accurately simulate anvil repair and combination mechanics. Calculate Prior Work Penalties ($2^N - 1$), raw material repairs (e.g. diamonds/iron ingots restoring 25% durability each), item renaming costs, and identify the exact survival cap.',
    badge: 'Mechanics',
    rating: 4.91,
    reviewsCount: 1620,
    userCount: '41k+ players',
    featured: false,
    tags: ['minecraft', 'anvil', 'repair cost', 'prior work penalty', 'too expensive', 'durability', 'java', 'bedrock'],
    seoTitle: 'Minecraft Anvil Cost Calculator – Prior Work Penalty & Repair Math',
    metaDescription: 'Calculate exact Minecraft anvil XP costs. Understand Prior Work Penalty (2^N - 1), raw material repairs, tool sacrificing, and survival limits.',
    h1: 'Minecraft Anvil Cost & Prior Work Penalty Calculator',
    canonicalPath: '/tools/minecraft-anvil-cost-calculator',
    howToGuide: {
      overview: 'Predict exact anvil XP costs before spending valuable diamonds or enchanted books.',
      steps: [
        { title: 'Set Target Item PWP', description: 'Enter how many times the primary item has been worked in an anvil (0 to 5 times).' },
        { title: 'Choose Secondary Input', description: 'Select whether you are repairing with raw materials (diamonds/iron) or combining with another enchanted item/book.' },
        { title: 'Toggle Renaming & Enchantments', description: 'Add optional item renaming (+1 level) and enchantment transfer levels.' },
        { title: 'Check Result & Warnings', description: 'See the exact total XP level requirement and verify it stays below the 39-level limit.' }
      ]
    },
    formulaExplained: {
      title: 'Complete Anvil Cost Formula',
      details: 'Total Cost = (2^N1 − 1) + (2^N2 − 1) + RepairUnits + EnchantmentTransfer + Rename (1 if checked), and resulting work count becomes max(N1, N2) + 1. Worked Examples: 1. Default PWP 0 + PWP 0 + 4 transfer = 4 levels (result PWP 1). 2. 4 uses (PWP 15) + 2 Diamonds (+2) + 8 transfer + Rename (+1) = 26 levels (result 5 uses / PWP 31). 3. 5 uses (PWP 31) + 3 uses (PWP 7) + 2 transfer + Rename (+1) = 41 levels ("Too Expensive!").',
      mathSnippet: 'Total_Cost = (2^N1 - 1) + (2^N2 - 1) + Repair + Transfer + Rename'
    },
    faqs: [
      { question: 'How much durability does 1 raw material unit repair in an anvil?', answer: 'Each raw unit (1 Diamond, 1 Iron Ingot, 1 Netherite Ingot, or 1 Phantom Membrane for Elytra) restores 25% of the item’s maximum durability and adds +1 XP level before penalties.' },
      { question: 'How many times can an item be worked in an anvil in Survival?', answer: 'An item can usually be edited up to 5 times (ending at 5 uses / PWP 31). Once it reaches 6 prior uses (PWP 63), even a 0-cost rename triggers "Too Expensive!" (≥ 40).' },
      { question: 'How does renaming an item affect Prior Work Penalty?', answer: 'Renaming adds +1 XP level in the same anvil step; in modern Java and Bedrock editions, renaming by itself still increases the item’s work count if combined, so rename while adding an enchantment or repair.' },
      { question: 'Can a Grindstone reset an item that is "Too Expensive!"?', answer: 'Yes—running an item through a Grindstone resets its Prior Work Penalty back to 0, though it strips all non-curse enchantments from the item in the process.' }
    ],
    proTips: [
      'Applying Mending allows you to repair items infinitely using XP orbs without ever increasing your anvil penalty.',
      'Always place the item with higher PWP in the left slot of the anvil.'
    ],
    relatedToolIds: ['minecraft-enchantment-calculator', 'minecraft-xp-calculator', 'minecraft-damage-calculator']
  },

  // 10. Stack Calculator
  {
    id: 'minecraft-stack-calculator',
    slug: 'minecraft-stack-calculator',
    name: 'Minecraft Stack & Storage Calculator',
    gameId: 'minecraft',
    categoryId: 'trackers',
    icon: 'Layers',
    shortDescription: 'Convert items between Double Chests, Single Chests, Shulker Boxes, 64-stacks, 16-stacks, and hopper transfer times.',
    description: 'Calculate bulk item storage requirements in Minecraft. Convert total item quantities into Double Chests (54 slots), Single Chests (27 slots), Shulker Boxes (27 slots), and remainder stacks for 64-stackable, 16-stackable, and unstackable items.',
    badge: 'Storage',
    rating: 4.93,
    reviewsCount: 2450,
    userCount: '70k+ redstoners',
    featured: true,
    tags: ['minecraft', 'stack', 'shulker box', 'double chest', 'storage', 'inventory', 'hopper speed', 'redstone'],
    seoTitle: 'Minecraft Stack Calculator – Double Chests & Shulker Box Converter',
    metaDescription: 'Convert total items into Minecraft Double Chests, Shulker Boxes, 64-stacks, and 16-stacks. Estimate hopper unloading times for storage systems.',
    h1: 'Minecraft Stack & Chest Storage Calculator',
    canonicalPath: '/tools/minecraft-stack-calculator',
    howToGuide: {
      overview: 'Plan storage systems, bulk warehouse chests, and shulker box unloading stations.',
      steps: [
        { title: 'Enter Item Quantity or Container Count', description: 'Type the total number of blocks/items, or enter how many shulker boxes/chests you have.' },
        { title: 'Select Stack Size', description: 'Choose 64 (standard blocks), 16 (ender pearls, eggs, snowballs, signs), or 1 (potions, armor).' },
        { title: 'View Storage Breakdown', description: 'See exact double chests, single chests, shulker boxes, stacks, and loose item remainders.' },
        { title: 'Check Hopper Unloading Time', description: 'View how long hoppers take to transfer the entire quantity (2.5 items per second).' }
      ]
    },
    formulaExplained: {
      title: 'Container Capacities in Minecraft',
      details: 'Shulker Box = 27 × StackSize (1,728 for 64; 432 for 16; 27 for 1), Double Chest = 54 × StackSize (3,456 for 64; 864 for 16; 54 for 1), and Hopper time = TotalItems ÷ 2.5 seconds. Worked Examples: 1. 3,456 items (stack 64) = 54 stacks = 2 Shulkers = 1 Double Chest = 1,382.4s hopper. 2. 10,000 items (stack 64) = 156 stacks + 16 = 5 Shulkers + 1,360 = 2 Double Chests + 3,088 = 66m 40s hopper. 3. 320 Ender Pearls (stack 16) = 20 stacks = 128s hopper.',
      mathSnippet: 'Double Chest = 54 * StackSize | Shulker = 27 * StackSize | Hopper = Items / 2.5s'
    },
    faqs: [
      { question: 'How many 64-stackable items fit inside a Double Chest and a Shulker Box?', answer: 'A Double Chest (54 slots) holds 3,456 items, and a Shulker Box or Single Chest (27 slots) holds 1,728 items—meaning 2 full Shulker Boxes equal 1 Double Chest.' },
      { question: 'How long does a single hopper take to unload a full Shulker Box?', answer: 'Because a hopper moves 1 item every 8 game ticks (2.5 items per second), unloading 1,728 items takes 691.2 seconds (11 minutes and 31 seconds).' },
      { question: 'Which common Minecraft items cap at 16 per stack instead of 64?', answer: 'Ender Pearls, Snowballs, Eggs, Signs, Hanging Signs, Empty Buckets, and Honey Bottles all cap at 16 per stack (432 items per Shulker Box; 864 per Double Chest).' },
      { question: 'How many items fit in a Double Chest filled entirely with Shulker Boxes?', answer: 'Placing 54 full Shulker Boxes (1,728 items each) into one Double Chest stores 93,312 stackable items in a single two-block chest.' }
    ],
    proTips: [
      'Label storage chests in terms of Shulker Boxes (SB) to easily manage large concrete, cobblestone, or wood deliveries.',
      'For fast item sorting, use water streams over hopper lines rather than long hopper chains.'
    ],
    relatedToolIds: ['minecraft-redstone-tick-calculator', 'minecraft-furnace-fuel-calculator', 'minecraft-beacon-calculator']
  },

  // 11. Beacon Calculator
  {
    id: 'minecraft-beacon-calculator',
    slug: 'minecraft-beacon-calculator',
    name: 'Minecraft Beacon Calculator',
    gameId: 'minecraft',
    categoryId: 'trackers',
    icon: 'Flame',
    shortDescription: 'Calculate mineral block requirements (Iron, Gold, Emerald, Diamond, Netherite) for Tier 1–4 and Quad beacon pyramids.',
    description: 'Plan your survival beacon pyramids. Computes total mineral block counts (9, 34, 83, 164), total ingots/gems, pyramid layer dimensions ($9\\times9, 7\\times7, 5\\times5, 3\\times3$), beacon range (up to 50 blocks), duration, and Quad-Beacon efficiency savings.',
    badge: 'Pyramid',
    rating: 4.95,
    reviewsCount: 2280,
    userCount: '65k+ players',
    featured: true,
    tags: ['minecraft', 'beacon', 'pyramid', 'iron', 'gold', 'emerald', 'diamond', 'netherite', 'haste 2', 'quad beacon'],
    seoTitle: 'Minecraft Beacon Calculator – Pyramid Materials & Range Planner',
    metaDescription: 'Calculate blocks and ingots needed for Tier 1 to 4 Minecraft beacons and Quad Beacons. See layer dimensions, mineral counts, and effect ranges.',
    h1: 'Minecraft Beacon Pyramid & Mineral Calculator',
    canonicalPath: '/tools/minecraft-beacon-calculator',
    howToGuide: {
      overview: 'Gather the exact materials required to power full Haste II, Speed II, and Regeneration beacons.',
      steps: [
        { title: 'Select Beacon Tier (1 to 4)', description: 'Choose Tier 1 (1 layer, 9 blocks) up to full Tier 4 (4 layers, 164 blocks).' },
        { title: 'Choose Mineral Block Type', description: 'Select Iron, Gold, Emerald, Diamond, Netherite, or mixed blocks.' },
        { title: 'Select Beacon Array', description: 'Compare Single Beacon vs Quad Beacon (6×6 base saving 41% of blocks per beacon beam).' },
        { title: 'Review Buffs & Range', description: 'Check effect duration (17 seconds for Tier 4) and radial range (50 blocks).' }
      ]
    },
    formulaExplained: {
      title: 'Beacon Pyramid Layer Geometry',
      details: 'Single Pyramid cumulative blocks: Tier 1 (3×3) = 9; Tier 2 (+5×5) = 34; Tier 3 (+7×7) = 83; Tier 4 (+9×9) = 164. Quad 2×2 Pyramid: 16, 52, 116, 244 blocks. Six 2×3 Pyramid: 20, 62, 134, 244 blocks. Ingots = Blocks × 9; Range = Tier × 10 + 10 blocks; Duration = 9 + Tier × 2 seconds. Worked Examples: 1. Single Tier 4 = 164 blocks = 1,476 ingots (23 stacks + 4), 50-block range, 17s. 2. Quad Tier 4 = 244 blocks = 2,196 ingots (34 stacks + 20), saving 412 blocks vs 4 standalone pyramids.',
      mathSnippet: 'Single Tier 4 = 164 Blocks (1,476 Ingots) | Quad Tier 4 = 244 Blocks (2,196 Ingots)'
    },
    faqs: [
      { question: 'How many ingots are required for a full Single Tier 4 vs. Quad Tier 4 beacon?', answer: 'A Single Tier 4 pyramid requires 164 mineral blocks (1,476 ingots, or 23 stacks + 4 ingots). A shared Quad Tier 4 array requires 244 blocks (2,196 ingots, or 34 stacks + 20 ingots).' },
      { question: 'Can I mix Iron, Gold, Emerald, Diamond, and Netherite blocks in one pyramid?', answer: 'Yes. Any combination of those five mineral blocks activates the full beacon tier, range, and duration without penalty.' },
      { question: 'Why does a Six-Beam Tier 4 beacon use 244 blocks just like a Quad array?', answer: 'Notice the calculator adds 20 + 42 + 72 + 110 = 244 blocks for a 2×3 footprint (4×5 top up to 10×11 base), though note that sharing one center-adjacent grid lets 6 beams fire simultaneously.' },
      { question: 'What is required to insta-mine Stone and Deepslate with Haste II?', answer: 'Haste II unlocks only at Tier 4 (164 blocks). Paired with an Efficiency V Diamond or Netherite Pickaxe, Haste II insta-mines Stone, Netherrack, and most soft blocks (Deepslate itself cannot be insta-mined in vanilla).' }
    ],
    proTips: [
      'A Quad Beacon (4 beacon beams) covers all primary powers (Haste II, Speed II, Resistance II, Strength II + Regen) with only 244 total blocks.',
      'Place stained glass directly above the beacon block to customize your beacon beam color.'
    ],
    relatedToolIds: ['minecraft-stack-calculator', 'minecraft-damage-calculator', 'minecraft-xp-calculator']
  },

  // 12. Damage Calculator
  {
    id: 'minecraft-damage-calculator',
    slug: 'minecraft-damage-calculator',
    name: 'Minecraft Damage & Armor Calculator',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Simulate melee & ranged damage against armor points, Armor Toughness, Protection EPF, critical hits, and Java/Bedrock combat.',
    description: 'Complete Minecraft combat and PvP damage calculator. Computes weapon base damage, Sharpness I–V, Strength potions, critical hits, Armor Defense points (0–20), Diamond/Netherite Armor Toughness, Protection enchantment reductions (up to 80%), and hits-to-kill.',
    badge: 'PvP Combat',
    rating: 4.96,
    reviewsCount: 3410,
    userCount: '98k+ fighters',
    featured: true,
    tags: ['minecraft', 'damage', 'armor toughness', 'pvp', 'sharpness', 'protection', 'critical hit', 'combat', 'java', 'bedrock'],
    seoTitle: 'Minecraft Damage Calculator – Armor Defense & Toughness Simulator',
    metaDescription: 'Simulate exact Minecraft combat damage. Calculate weapon attack damage, Sharpness, Armor Toughness reduction, Protection EPF, and hits-to-kill.',
    h1: 'Minecraft Damage, Armor Defense & PvP Combat Calculator',
    canonicalPath: '/tools/minecraft-damage-calculator',
    howToGuide: {
      overview: 'Calculate how much true damage any weapon deals through enemy armor, enchantments, and potion effects.',
      steps: [
        { title: 'Select Weapon & Enchantments', description: 'Choose Sword, Axe, Bow, Crossbow, Trident, or Mace with Sharpness, Power, or Smite.' },
        { title: 'Configure Attacker Buffs', description: 'Toggle Critical Hit (1.5× multiplier in Java) and Strength I/II potions.' },
        { title: 'Set Target Armor & Toughness', description: 'Select armor tiers (Full Netherite, Diamond, Iron, or custom armor points 0–20 and Toughness 0–12).' },
        { title: 'Review Final Damage & Hits to Kill', description: 'See post-armor damage, Protection EPF reduction, and hits required to defeat standard players (20 HP), Zombies, Withers, or Wardens.' }
      ]
    },
    formulaExplained: {
      title: 'Official Minecraft Armor Defense & Toughness Formula',
      details: 'Armor Reduction = clamp(Armor − RawDamage / (2 + Toughness / 4), Armor / 5, 20) / 25, then Protection EPF removes min(20, EPF) × 4% of remaining damage, and Resistance removes 20% per level. Worked Examples: 1. Java Sharpness V Netherite Sword Crit (16.5 raw) vs God Netherite (20 Armor, 12 Toughness, 16 EPF): Armor blocks 66.8% (5.5 left) and Prot IV blocks 64%, dealing 2.0 damage (1.0 heart). 2. Sharpness V Diamond Sword non-crit (10.0 raw) vs Full Iron (15 Armor, 0 Toughness, 0 EPF): Armor blocks 40.0%, dealing 6.0 damage (3.0 hearts).',
      mathSnippet: 'Reduction = min(20, max(Armor / 5, Armor - D / (2 + Toughness / 4))) / 25'
    },
    faqs: [
      { question: 'Why does Armor Toughness matter so much against Axes and Critical Hits?', answer: 'In Java and modern combat, high single-hit damage pierces armor points whenever Toughness is 0. Diamond (+8 Toughness) and Netherite (+12 Toughness) shrink that penalty so heavy hits lose far more damage to armor.' },
      { question: 'What is the maximum Protection reduction across 4 armor pieces?', answer: 'Enchantment Protection Factor (EPF) caps at 20 points = 80% reduction of post-armor damage. Four pieces of Protection IV already provide 16 EPF (64%), so swapping one piece to Blast or Projectile Protection IV reaches the full 20 EPF (80%) against explosions or arrows.' },
      { question: 'How do Sharpness and Strength differ between Java and Bedrock?', answer: 'Java Sharpness V adds +3.0 damage (0.5 × 5 + 0.5) and Strength II adds +6 flat, whereas Bedrock Sharpness V adds +6.25 (1.25 × 5) and Strength II adds +260% multiplicatively.' },
      { question: 'Does a Critical Hit boost Protection-piercing weapon damage cleanly by 1.5×?', answer: 'Critical Hits multiply raw pre-armor weapon damage by 1.5× before armor calculation, which simultaneously raises raw damage AND slightly lowers un-toughnessed armor absorption.' }
    ],
    proTips: [
      'In Java Edition, Axes deal massive single-hit burst damage and disable shields for 5 seconds on critical hits.',
      'Full Protection IV Netherite armor absorbs up to ~93% of incoming physical damage.'
    ],
    relatedToolIds: ['minecraft-enchantment-calculator', 'minecraft-anvil-cost-calculator', 'minecraft-beacon-calculator']
  },

  // 13. Redstone Tick Calculator
  {
    id: 'minecraft-redstone-tick-calculator',
    slug: 'minecraft-redstone-tick-calculator',
    name: 'Minecraft Redstone Tick & Clock Calculator',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'SlidersHorizontal',
    shortDescription: 'Convert Redstone Ticks (10 Hz) ↔ Game Ticks (20 Hz) ↔ Seconds, calculate repeater delays, hopper speeds, and piston clocks.',
    description: 'Precision timing tool for redstone engineers. Convert between Game Ticks (0.05s / 20 Hz), Redstone Ticks (0.1s / 10 Hz), Milliseconds, Repeater delays (1–4 ticks), Hopper transfer rates (8 game ticks / 2.5 items/s), and Observer clock frequencies.',
    badge: 'Redstone Pro',
    rating: 4.92,
    reviewsCount: 1890,
    userCount: '52k+ engineers',
    featured: false,
    tags: ['minecraft', 'redstone', 'ticks', 'game ticks', 'repeater', 'hopper speed', 'clock', 'comparator', 'piston'],
    seoTitle: 'Minecraft Redstone Tick Calculator – Game Ticks & Clock Timings',
    metaDescription: 'Convert between Minecraft Redstone Ticks (10 Hz), Game Ticks (20 Hz), and seconds. Calculate repeater delays, hopper speeds, and observer clocks.',
    h1: 'Minecraft Redstone Tick & Component Clock Calculator',
    canonicalPath: '/tools/minecraft-redstone-tick-calculator',
    howToGuide: {
      overview: 'Synchronize redstone circuits, item sorters, flying machines, and pulse extenders.',
      steps: [
        { title: 'Enter Time or Tick Value', description: 'Type in Redstone Ticks, Game Ticks, Seconds, or Milliseconds.' },
        { title: 'Configure Repeater Delay', description: 'Calculate how many 1-tick, 2-tick, 3-tick, or 4-tick repeaters are needed for your desired delay.' },
        { title: 'Inspect Component Timings', description: 'View standardized timings for Hoppers (8 gt), Pistons (3 gt push, 0 gt instant pull in Bedrock/Java), and Observers (2 gt pulse).' }
      ]
    },
    formulaExplained: {
      title: 'Minecraft Tick Timing Standards',
      details: '1 Redstone Tick (RT) = 2 Game Ticks (GT) = 0.10 seconds = 100 ms; Hoppers transfer 1 item every 8 GT (0.4s); Etho hopper clocks take 0.8s per item. Worked Examples: 1. 10 RT (1.00s) = 20 GT = 1,000 ms = 2× 4-tick + 1× 2-tick repeaters (3 total) and transfers 2.5 hopper items. 2. 600 RT (60.00s) = 1,200 GT = 150× 4-tick repeaters, or 75 items in a two-hopper Etho clock.',
      mathSnippet: '1 Redstone Tick = 2 Game Ticks = 0.10 Seconds = 100 ms'
    },
    faqs: [
      { question: 'What is the difference between a Game Tick and a Redstone Tick?', answer: 'Minecraft steps its main engine 20 times per second (1 Game Tick = 50 ms), while standard redstone repeaters and comparators update every 2 game ticks (1 Redstone Tick = 100 ms / 10 Hz).' },
      { question: 'How many items do I put in an Etho hopper clock for an exact 60-second timer?', answer: 'Because each item completes a full back-and-forth hop in 0.8 seconds (16 GT), placing 75 items inside a 2-hopper Etho clock produces a 60.0-second cycle.' },
      { question: 'Why is an Observer pulse 1 redstone tick (2 game ticks) long?', answer: 'When an Observer detects a block state change, it emits a 2-game-tick (0.10s) pulse—fast enough in Java Edition to make Sticky Pistons spit out and leave blocks behind.' },
      { question: 'Do server TPS drops change how many Redstone Ticks a contraption takes?', answer: 'Tick counts remain identical in-game (a 4-tick repeater always waits 4 RT), though real-world seconds stretch proportionally whenever server TPS drops below 20.' }
    ],
    proTips: [
      'To build a 1-minute timer, use a comparator hopper clock with 75 items (75 × 0.8s = 60s).',
      'Avoid 1-tick repeater loops on busy multiplayer servers to prevent tick lag (TPS drops).'
    ],
    relatedToolIds: ['minecraft-stack-calculator', 'minecraft-furnace-fuel-calculator', 'minecraft-coordinate-converter']
  },

  // 14. Furnace Fuel Calculator
  {
    id: 'minecraft-furnace-fuel-calculator',
    slug: 'minecraft-furnace-fuel-calculator',
    name: 'Minecraft Furnace Fuel Calculator',
    gameId: 'minecraft',
    categoryId: 'trackers',
    icon: 'Flame',
    shortDescription: 'Calculate exact fuel units for Furnaces, Blast Furnaces, and Smokers. Compare Coal, Lava, Dried Kelp, and Blaze Rods.',
    description: 'Never waste fuel again while smelting ores or cooking food in Minecraft. Calculate exact fuel quantities for Coal, Charcoal, Lava Buckets (100 items), Coal Blocks (80 items), Dried Kelp Blocks (20 items), Blaze Rods (12 items), and wooden items, with burn times and waste timers.',
    badge: 'Efficiency',
    rating: 4.94,
    reviewsCount: 2040,
    userCount: '57k+ players',
    featured: false,
    tags: ['minecraft', 'furnace', 'fuel', 'smelting', 'blast furnace', 'smoker', 'lava bucket', 'dried kelp', 'coal'],
    seoTitle: 'Minecraft Furnace Fuel Calculator – Exact Fuel & Smelting Counts',
    metaDescription: 'Calculate exact fuel required to smelt any quantity of items in Minecraft. Compare Lava buckets, Coal blocks, Dried kelp, and Blaze rods with zero waste.',
    h1: 'Minecraft Furnace, Blast Furnace & Fuel Efficiency Calculator',
    canonicalPath: '/tools/minecraft-furnace-fuel-calculator',
    howToGuide: {
      overview: 'Smelt large batches of iron, copper, cobblestone, or food with zero wasted fuel burn time.',
      steps: [
        { title: 'Enter Number of Items to Smelt', description: 'Type your batch size (e.g., 64 items, 500 iron ore, or 3 full shulker boxes).' },
        { title: 'Select Smelter Type', description: 'Choose Standard Furnace (10s/item), Blast Furnace (5s/item for ores), or Smoker (5s/item for food).' },
        { title: 'Choose Your Preferred Fuel', description: 'Compare 14 different fuel types including Lava Buckets, Coal Blocks, Dried Kelp, and Bamboo.' },
        { title: 'Check Optimal Fuel Combination', description: 'See exact fuel units needed, residual burn time waste, and total smelting duration in minutes.' }
      ]
    },
    formulaExplained: {
      title: 'Furnace Smelting Duration & Fuel Burn Rates',
      details: 'Regular Furnaces take 200 ticks (10s) per item while Blast Furnaces and Smokers take 100 ticks (5s) per item with identical fuel capacity per unit. Worked Examples: 1. 500 Raw Iron in Blast Furnace with Dried Kelp Blocks (20 items): 25 blocks, 41m 40s, 0 waste. 2. 172 Cobblestone in Regular Furnace with Coal (8 items): 22 Coal (28m 40s), 4 items (2.3%) residual waste.',
      mathSnippet: 'FuelNeeded = ceil(Items / ItemsPerFuel) | Time = Items × (10s Regular or 5s Fast)'
    },
    faqs: [
      { question: 'Does a Blast Furnace or Smoker use less coal than a regular Furnace?', answer: 'No. Both machines smelt twice as fast (5s per item instead of 10s), but they also burn fuel twice as fast, so 1 Coal still smelts 8 items and 1 Lava Bucket still smelts 100 items.' },
      { question: 'Which renewable fuel is easiest to automate without nether farms?', answer: 'Dried Kelp Blocks smelt 20 items each and can be farmed automatically with kelp, crafters, and dried kelp smokers. Bamboo (0.25 items) and Scaffolding (2 items) are also fully automatic in the Overworld.' },
      { question: 'Why is a Block of Coal better than 9 loose Coal pieces?', answer: '9 individual Coal pieces smelt 9 × 8 = 72 items, whereas crafting those 9 Coal into 1 Block of Coal smelts 80 items—giving you 1 extra Coal worth of burn time for free.' },
      { question: 'How do I avoid wasting leftover burn time on a Lava Bucket?', answer: 'A Lava Bucket burns for 20,000 ticks (100 items). Feed furnaces through a chest and hopper with at least 100 items (1 stack + 36) so the remaining 36-item cycle is not lost after a single stack finishes.' }
    ],
    proTips: [
      '1 Lava Bucket smelts 100 items (1 full stack of 64 + 36 extra); keep extra hoppers loaded so the residual 36 items aren\'t wasted.',
      'Smelting a 9-stack batch with 1 Coal Block (80 items) is cheaper than using 10 individual coal pieces (9 coal vs 10 coal).'
    ],
    relatedToolIds: ['minecraft-stack-calculator', 'minecraft-xp-calculator', 'minecraft-redstone-tick-calculator']
  },

  // 15. Oval Generator
  {
    id: 'minecraft-oval-generator',
    slug: 'minecraft-oval-generator',
    name: 'Minecraft Oval & Ellipse Generator',
    gameId: 'minecraft',
    categoryId: 'generators',
    icon: 'CircleDot',
    shortDescription: 'Generate voxel ellipses and oval footprints with independent X-axis and Z-axis radii, hollow/filled modes, and SVG export.',
    description: 'Design oval arenas, colosseums, airship hulls, race tracks, and curved garden boundaries in Minecraft. Supports independent horizontal X and vertical Z diameter settings, thickness sliders, grid coordinates, and SVG blueprint downloads.',
    badge: 'Voxel Shape',
    rating: 4.93,
    reviewsCount: 1910,
    userCount: '54k+ builders',
    featured: false,
    tags: ['minecraft', 'oval', 'ellipse', 'voxel', 'arena', 'colosseum', 'blueprint', 'building'],
    seoTitle: 'Minecraft Oval & Ellipse Generator – Voxel Arena Blueprint Builder',
    metaDescription: 'Interactive Minecraft Oval and Ellipse Generator. Create custom voxel ellipses with independent X and Z diameters, hollow/filled modes, and SVG downloads.',
    h1: 'Minecraft Oval & Ellipse Voxel Blueprint Generator',
    canonicalPath: '/tools/minecraft-oval-generator',
    howToGuide: {
      overview: 'Create smooth elliptical shapes and oval colosseum foundations in Minecraft.',
      steps: [
        { title: 'Set X-Diameter and Z-Diameter', description: 'Enter width (X) and length (Z) independently (e.g., Width 35 blocks, Length 65 blocks).' },
        { title: 'Select Hollow or Filled', description: 'Choose outline-only for perimeter walls or filled for solid arena floors.' },
        { title: 'Adjust Thickness', description: 'Increase wall thickness for reinforced castle ramparts and outer stadium seating.' },
        { title: 'Export Blueprint', description: 'Download SVG or copy block counts to build with zero guesswork in survival.' }
      ]
    },
    formulaExplained: {
      title: 'Normalized Voxel Ellipse Equation',
      details: 'Uses independent horizontal radii Rx = Width / 2 and Rz = Length / 2 to test dx²/Rx² + dz²/Rz² ≤ 1.05. Worked Examples: 1. Default 31×19 Oval: 100 blocks hollow (~1.6 stacks) or 489 blocks filled (~7.6 stacks). 2. 45×65 Colosseum Footprint: 256 blocks per hollow wall layer (4.0 stacks) or 2,389 blocks for a filled floor (~37.3 stacks).',
      mathSnippet: '(dx)^2 / Rx^2 + (dz)^2 / Rz^2 <= 1.05'
    },
    faqs: [
      { question: 'How many blocks are in a 31×19 or 45×65 Minecraft oval?', answer: 'A 31×19 oval needs 100 blocks for a 1-block hollow outline (~1.6 stacks) or 489 blocks filled (~7.6 stacks). A 45×65 arena uses 256 blocks per hollow ring (4.0 stacks) or 2,389 blocks for a solid floor.' },
      { question: 'Why should both X-Width and Z-Length be odd numbers?', answer: 'Odd diameters like 31×19 give every side a single exact center block aligned cleanly with the North, South, East, and West axes, simplifying gates and beacon beams.' },
      { question: 'What is the easiest way to build a large oval in Survival?', answer: 'Copy the relative coordinates or hover the grid to mark the center and 4 cardinal extremes first, build the long straight sections along the sides, and then fill the symmetrical corner curves.' },
      { question: 'Does Hollow mode prevent diagonal corner gaps?', answer: 'Yes. The generator checks an inner ellipse shrunk by thickness (Rx − 1, Rz − 1) against the outer boundary so neighboring blocks stay connected without open diagonal pinholes.' }
    ],
    proTips: [
      'For large stadium builds, use odd numbers for both X and Z diameters so your stadium has an unambiguous center block for beacon rays.'
    ],
    relatedToolIds: ['minecraft-circle-generator', 'minecraft-dome-generator', 'minecraft-sphere-generator']
  },

  // 16. Team Generator (Non-Minecraft)
  {
    id: 'team-generator',
    slug: 'team-generator',
    name: 'Esports Team Generator & MMR Balancer',
    gameId: 'esports',
    categoryId: 'gaming-utilities',
    icon: 'Users',
    shortDescription: 'Generate balanced teams for Valorant, CS2, Overwatch, and custom gaming tournaments with MMR and role sorting.',
    description: 'Fair team generator and MMR balancer for gaming squads and tournament organizers. Supports custom player ratings (1–10), role locks (Duelist/Controller/Tank/Support), bench reserves, and fair roster exports.',
    badge: 'Esports',
    rating: 4.91,
    reviewsCount: 1890,
    userCount: '53k+ squads',
    featured: false,
    tags: ['team generator', 'mmr balancer', 'valorant', 'cs2', 'overwatch', 'esports', 'tournament', 'scrims'],
    seoTitle: 'Esports Team Generator & MMR Balancer – Fair Custom Match Rosters',
    metaDescription: 'Free gaming team generator & MMR balancer. Build fair custom lobby rosters for Valorant, CS2, Overwatch, and esports scrims with role assignment.',
    h1: 'Esports Team Generator & MMR Skill Balancer',
    canonicalPath: '/tools/team-generator',
    howToGuide: {
      overview: 'Create balanced competitive teams for 5v5 scrims, 2v2 tournaments, and party matches.',
      steps: [
        { title: 'Add Players & Ratings', description: 'Enter player names, optional skill ratings (1-10), and preferred roles.' },
        { title: 'Select Number of Teams', description: 'Choose 2, 3, 4, or custom team counts.' },
        { title: 'Select Balancing Algorithm', description: 'Choose "MMR Balanced" for fair competition or "Pure Random" for casual game nights.' },
        { title: 'Export Roster', description: 'Copy the formatted team rosters directly to Discord or tournament chats.' }
      ]
    },
    formulaExplained: {
      title: 'Greedy Snake-Draft Heuristic & MMR Partition Balancing',
      details: 'The team balancer distributes players across N squads by minimizing the variance between total team skill ratings. In skill-balanced mode, players are sorted in descending order by their individual skill rating (1 to 10). The algorithm iterates through the sorted pool and assigns each successive player to whichever team currently holds the lowest cumulative skill sum. This heuristic mirrors an optimized snake draft (such as Seed 1 to Team A, Seed 2 to Team B, Seed 3 to Team B, Seed 4 to Team A) and dynamically adjusts when roster sizes or rating tiers are uneven. The fairness score is computed as 100 minus the percentage deviation: Fairness = max(0, min(100, round(100 - ((MaxTeamSkill - MinTeamSkill) / TotalPoolSkill) * 100))). A difference of 0 MMR produces a 100% fairness score.',
      mathSnippet: 'Fairness = 100 - round(((MaxSkill - MinSkill) / TotalSkill) * 100)'
    },
    faqs: [
      {
        question: 'How does the MMR balancing algorithm create fair squads?',
        answer: 'The generator sorts all players from highest to lowest skill rating and places each successive player onto the team with the lowest current cumulative skill rating. This greedy partition ensures high-rated aces and lower-rated novices are evenly distributed across both sides rather than stacked onto one roster.'
      },
      {
        question: 'What does the Matchup Fairness Score percentage indicate?',
        answer: 'The fairness score measures the MMR balance between the strongest and weakest generated squads relative to total player skill. A 100% score indicates identical cumulative MMR across all teams, while scores above 90% represent highly competitive scrim lobbies with minimal skill discrepancy.'
      },
      {
        question: 'How should I assign skill ratings (1 to 10) to players?',
        answer: 'For competitive games like Valorant or CS2, map official competitive ranks to the 1-10 scale: Iron/Bronze = 2-3, Silver/Gold = 4-5, Platinum/Diamond = 6-7, Ascendant/Immortal = 8-9, and Radiant/Faceit 10 = 10. Consistent rank mapping gives the most balanced matchup results.'
      },
      {
        question: 'Can I quickly import player names from Discord or tournament chats?',
        answer: 'Yes. Click the Bulk Add button and paste a comma- or line-separated list of player handles directly into the text box. The generator imports the names immediately with default ratings that you can fine-tune before generating rosters.'
      }
    ],
    proTips: [
      'Assign realistic skill numbers (e.g. Bronze = 2, Gold = 5, Diamond = 8, Radiant = 10) for the most balanced matchups.'
    ],
    relatedToolIds: ['gaming-decision-wheel', 'minecraft-xp-calculator']
  },

  // 17. Decision Wheel (Non-Minecraft)
  {
    id: 'gaming-decision-wheel',
    slug: 'gaming-decision-wheel',
    name: 'Gaming Decision Wheel & Drop Picker',
    gameId: 'general',
    categoryId: 'gaming-utilities',
    icon: 'Disc3',
    shortDescription: 'Spin the customizable gaming wheel for battle royale drop spots, what game to play next, and streamer challenges.',
    description: 'Customizable spinning decision wheel for gamers and livestreamers. Includes built-in presets for Warzone & Fortnite drop spots, Valorant agent roulette, Minecraft hardcore challenges, sound effects, and elimination mode.',
    badge: 'Fun/Stream',
    rating: 4.95,
    reviewsCount: 3740,
    userCount: '110k+ spins',
    featured: false,
    tags: ['wheel', 'randomizer', 'drop spot', 'fortnite', 'warzone', 'streamer', 'challenge', 'roulette'],
    seoTitle: 'Gaming Decision Wheel – Custom Drop Spot & Challenge Spinner',
    metaDescription: 'Customizable gaming decision wheel. Pick battle royale drop spots, what game to play next, random hero picks, and streamer challenges.',
    h1: 'Gaming Decision Wheel & Random Drop Spot Picker',
    canonicalPath: '/tools/gaming-decision-wheel',
    howToGuide: {
      overview: 'Let the wheel make unbiased decisions for drop locations, hero selections, or party games.',
      steps: [
        { title: 'Select a Preset or Add Custom Options', description: 'Choose from Minecraft Challenges, Battle Royale Drop Spots, or type your own choices.' },
        { title: 'Enable Elimination Mode (Optional)', description: 'Automatically remove winners from subsequent spins for tournament brackets.' },
        { title: 'Spin the Wheel', description: 'Click Spin or press Spacebar to trigger physics-based wheel rotation and sound effects.' }
      ]
    },
    formulaExplained: {
      title: 'Rotational Physics Simulation & Deterministic Angular Rest',
      details: 'The decision wheel simulates realistic mechanical rotation using initial angular velocity and exponential friction deceleration. When spun, an initial impulse sets rotational velocity between 25 and 45 radians per second. During each animation frame, friction slows the wheel: Velocity(t + dt) = Velocity(t) * FrictionMultiplier, where the friction factor typically ranges from 0.985 to 0.992. The angular position advances by Velocity * dt until velocity falls below a minimum threshold (0.001 rad/s). The winning slice is determined by normalizing the pointer position (at 270 degrees or 3π/2 radians) against the resting wheel angle modulo 360 degrees. Each slice’s angular share is proportional to its weight: SliceAngle = (Weight / TotalWeight) * 360°, ensuring that higher-weighted options occupy a correspondingly larger arc.',
      mathSnippet: 'SliceAngle = (Weight / TotalWeight) * 360, Winner = floor(RestAngle / SliceAngle)'
    },
    faqs: [
      {
        question: 'How does slice weighting influence the odds of winning?',
        answer: 'Each option’s probability equals its assigned weight divided by the sum of all slice weights. By default, all slices have a weight of 1.0 (equal odds, such as 12.5% on an 8-option wheel). If you assign one slice a weight of 3.0 while others remain 1.0, that slice receives 3 times the angular width and a 3-fold higher probability of landing.'
      },
      {
        question: 'What happens when Elimination Mode is activated?',
        answer: 'In elimination mode, the winning slice is automatically removed from the wheel after each spin. The wheel dynamically redistributes the remaining options across the full 360-degree circle, allowing tournament brackets, game rosters, or challenge lists to cycle through choices without duplicate selections.'
      },
      {
        question: 'Is the decision wheel spin mathematically fair and unbiased?',
        answer: 'Yes. The spin velocity and duration are generated using high-entropy random numbers combined with timestamp offsets, ensuring that every rotation is unpredictable. Because slice angles map directly to proportional arcs on the canvas, the physical stopping angle accurately reflects configured probabilities.'
      },
      {
        question: 'Can I save or load custom presets for different multiplayer games?',
        answer: 'Yes. The tool includes built-in presets for Battle Royale hot drops, game night selections, squad roles, and streamer forfeit challenges. You can also add, edit, recolor, or delete custom options to tailor the wheel to your squad’s specific game night rules.'
      }
    ],
    proTips: [
      'Use Elimination Mode when doing sub-challenges on stream to cycle through every option without duplicates.'
    ],
    relatedToolIds: ['team-generator', 'minecraft-circle-generator']
  },

  // 18. Robux Tax Calculator
  {
    id: 'robux-tax-calculator',
    slug: 'robux-tax-calculator',
    name: 'Robux Tax Calculator (30% Marketplace Cut)',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'Percent',
    shortDescription: 'Calculate net Robux after Roblox\'s 30% fee, or find the exact listing price required to receive a target Robux amount.',
    description: 'Accurate Roblox 30% marketplace tax calculator for creators, clothing designers, and game developers. Converts gross listing price to net creator proceeds using official mathematical floor rules ($Receive = \\lfloor Price \\times 0.70 \\rfloor$), and includes DevEx USD equivalents.',
    badge: 'Popular',
    rating: 4.97,
    reviewsCount: 4890,
    userCount: '160k+ creators',
    featured: true,
    tags: ['roblox', 'robux', 'tax', 'marketplace fee', 'gamepass price', 'clothing', 'devex'],
    seoTitle: 'Robux Tax Calculator – 30% Roblox Fee & Listing Price Math',
    metaDescription: 'Calculate exact net Robux after Roblox\'s 30% marketplace tax. Reverse calculate gamepass listing prices to receive your target Robux amount.',
    h1: 'Robux Tax Calculator & 30% Roblox Marketplace Fee Planner',
    canonicalPath: '/tools/robux-tax-calculator',
    howToGuide: {
      overview: 'Calculate how much Robux you will actually receive into your account balance after Roblox deducts its 30% cut.',
      steps: [
        { title: 'Select Calculation Mode', description: 'Choose "I am Setting an Item Price" to see net proceeds, or "I Want to Receive Exact Net Robux" to find the listing price.' },
        { title: 'Enter Robux Amount', description: 'Input your gamepass, clothing, or avatar asset price in Robux.' },
        { title: 'View Net Proceeds & Tax Cut', description: 'See the exact 70% net amount credited to your pending sales, the 30% Roblox fee, and USD DevEx value.' }
      ]
    },
    formulaExplained: {
      title: 'Official Roblox Floor Rounding & Reverse Price Formula',
      details: 'In selling mode, Roblox calculates creator payouts by multiplying the gross listing price by 70% and rounding down with a mathematical floor so fractional Robux go to the 30% platform tax. In target-net mode, the calculator divides your desired net Robux by 0.70, rounds up with ceiling, and increments by 1 Robux if the floored 70% payout falls short, while also showing the $0.0038/R$ DevEx USD equivalent of your net proceeds.',
      mathSnippet: 'Net = floor(Price × 0.70) | TargetPrice = ceil(Target × 100 / 70)'
    },
    faqs: [
      { question: 'Why does Roblox take 30% of gamepass and catalog sales?', answer: 'Roblox deducts a 30% marketplace fee on gamepasses, developer products, clothing, and avatar items to cover server hosting, moderation, payment processing, and platform infrastructure, leaving creators with 70% floored to a whole Robux.' },
      { question: 'Why must I list an item at 1,429 Robux instead of 1,428 to clear 1,000 R$?', answer: 'Because Roblox always floors fractional payouts: 1,428 × 0.70 equals 999.6, which floors to 999 R$. Raising the listing price by 1 to 1,429 R$ gives 1,000.3, which floors to an exact 1,000 R$ net payout.' },
      { question: 'What happens if I price an item at 1 or 2 Robux after the 30% cut?', answer: 'Because 70% payouts are always floored to a whole Robux, a 2 R$ listing pays floor(1.4) = 1 R$ (an effective 50% cut), and low odd prices lose extra fractional Robux to rounding, so avoid 1–2 R$ pricing if you want full 70% yield.' },
      { question: 'How long do Robux stay in Pending Sales after a buyer purchases?', answer: 'Net creator Robux enter Pending Sales immediately upon purchase and typically clear into your spendable personal or group balance after 3 to 7 business days of anti-fraud verification.' }
    ],
    proTips: [
      'If you want to receive an even 1,000 Robux, set your price to 1,429 R$ (1,429 × 0.70 = 1,000.3 → 1,000 R$).',
      'For group games, pending funds automatically land in group funds once the 3–7 day escrow period ends.'
    ],
    relatedToolIds: ['robux-to-usd-calculator', 'roblox-devex-calculator', 'roblox-gamepass-revenue-calculator']
  },

  // 20. Roblox DevEx Calculator
  {
    id: 'roblox-devex-calculator',
    slug: 'roblox-devex-calculator',
    name: 'Roblox DevEx Calculator (Developer Exchange)',
    gameId: 'roblox',
    categoryId: 'converters',
    icon: 'TrendingUp',
    shortDescription: 'Calculate USD cashouts from Earned Robux using the official $0.0038 DevEx rate, minimum thresholds, and tax estimates.',
    description: 'Official Roblox Developer Exchange (DevEx) calculator. Converts Earned Robux to US Dollars at the verified rate of $0.0038/Robux ($380 per 100,000 R$). Checks 30,000 Robux minimum eligibility thresholds and estimates W-9 / W-8BEN tax withholdings.',
    badge: 'Developer',
    rating: 4.96,
    reviewsCount: 3150,
    userCount: '85k+ developers',
    featured: true,
    tags: ['roblox', 'devex', 'developer exchange', 'cashout', 'usd', 'studio', 'earnings', 'tipalti'],
    seoTitle: 'Roblox DevEx Calculator – Official $0.0038 Cashout & Tax Estimator',
    metaDescription: 'Calculate your Roblox DevEx cashout in USD. Features official $0.0038/R$ rate, 30,000 Robux minimum eligibility checks, and tax withholding estimations.',
    h1: 'Roblox DevEx (Developer Exchange) USD Cashout Calculator',
    canonicalPath: '/tools/roblox-devex-calculator',
    howToGuide: {
      overview: 'Estimate the real USD payout you will receive when submitting a Developer Exchange (DevEx) request.',
      steps: [
        { title: 'Enter Earned Robux Balance', description: 'Input your clean Earned Robux acquired from game passes, developer products, avatar items, or premium payouts.' },
        { title: 'Check Minimum Eligibility', description: 'Ensure your balance meets or exceeds the 30,000 Robux minimum requirement.' },
        { title: 'Review Estimated Tax & Net Payout', description: 'See gross USD value, Tipalti transaction fees, and net take-home payment.' }
      ]
    },
    formulaExplained: {
      title: 'Official DevEx Rate ($0.0038/R$) & Net Take-Home Method',
      details: 'The calculator checks whether your Earned Robux balance meets the 30,000 R$ minimum eligibility gate and computes gross USD payout by multiplying Earned Robux by Roblox’s verified $0.0038 rate ($380.00 per 100,000 R$). It then deducts your entered W-9 or W-8BEN tax withholding percentage from the gross USD total plus the $2.50 Tipalti processing fee (floored at $0) to estimate net bank or PayPal take-home.',
      mathSnippet: 'GrossUSD = EarnedRobux × 0.0038 | NetUSD = GrossUSD × (1 - Tax%) - TipaltiFee'
    },
    faqs: [
      { question: 'What is the minimum Earned Robux balance and gross USD payout for DevEx?', answer: 'You need at least 30,000 Earned Robux in your account to submit a DevEx request, which equals $114.00 USD gross at the $0.0038/R$ official exchange rate before any tax withholding or Tipalti transfer fee.' },
      { question: 'What counts as Earned Robux versus ineligible Robux?', answer: 'Only clean revenue generated through gamepasses, developer products, paid access, engagement payouts, or avatar catalog sales qualifies as Earned Robux—Robux bought with gift cards, Stipends, or Limited item trading cannot be cashed out.' },
      { question: 'How do tax withholding percentage and Tipalti fees affect my final payout?', answer: 'The calculator applies your estimated W-9 or W-8BEN tax withholding percentage directly to your Gross USD value and subtracts a $2.50 Tipalti wire/transfer fee, showing both total deductions and final estimated take-home.' },
      { question: 'What account requirements must be completed before submitting DevEx?', answer: 'Creators must be at least 13 years old, hold an active verified email with 2-Factor Authentication enabled, have at least 30,000 Earned Robux, and maintain an approved Tipalti portal account with valid W-9 or W-8BEN tax forms.' }
    ],
    proTips: [
      'Complete your Tipalti account registration and tax forms (W-9 for US, W-8BEN for international) before submitting your first cashout request.',
      'DevEx requests are processed once per calendar month per Roblox account.'
    ],
    relatedToolIds: ['roblox-group-payout-calculator', 'roblox-gamepass-revenue-calculator', 'robux-tax-calculator']
  },

  // 22. Blox Fruits Level & XP Calculator
  {
    id: 'blox-fruits-xp-calculator',
    slug: 'blox-fruits-xp-calculator',
    name: 'Blox Fruits Level & XP Grinding Calculator',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate required XP from Level 1 to Max (Level 2600), Sea transitions (First, Second, Third Sea), and 2x XP boost grinding times.',
    description: 'Track your Blox Fruits leveling journey to the max level cap (2600). Computes exact quest experience, stat points unlocked, Sea boundaries (First Sea 1–700, Second Sea 700–1500, Third Sea 1500–2600), and grinding time with 2x EXP boosts and Buddha fruit.',
    badge: 'Level 2600',
    rating: 4.95,
    reviewsCount: 3940,
    userCount: '130k+ pirates',
    featured: true,
    tags: ['blox fruits', 'level calculator', 'xp calculator', 'max level 2600', 'second sea', 'third sea', 'buddha grinding'],
    seoTitle: 'Blox Fruits Level & XP Calculator – Max Level 2600 Grind Planner',
    metaDescription: 'Calculate XP and time to reach Max Level 2600 in Blox Fruits. Plan Sea transitions (First, Second, Third Sea) with 2x EXP code boosts and Buddha fruit.',
    h1: 'Blox Fruits Level, Quest XP & Sea Progression Calculator',
    canonicalPath: '/tools/blox-fruits-xp-calculator',
    howToGuide: {
      overview: 'Calculate how much experience and grinding playtime you need to hit your target Blox Fruits level.',
      steps: [
        { title: 'Set Current Level', description: 'Enter your character\'s existing level (1 to 2600).' },
        { title: 'Set Target Goal Level', description: 'Choose your milestone (Level 700 for Second Sea, Level 1500 for Third Sea, or 2600 for Max).' },
        { title: 'Toggle EXP Buffs', description: 'Enable 2× EXP Codes or Awakened Buddha fruit for accurate grinding speed estimates.' },
        { title: 'Check Stat Points Gained', description: 'View total stat points unlocked (+3 points per level).' }
      ]
    },
    formulaExplained: {
      title: 'Per-Level Polynomial EXP, Stat Points & Pace Estimate',
      details: 'For every integer level between your Current Level and Target Goal Level up to the 2,800 EXP cap, the calculator sums round(2 × L^2.3 + 84) to return total experience required (~143.84B cumulative EXP from Level 1 to 2,800). It multiplies gained levels by 3 for unlocked Stat Points and divides levels needed by a 20 levels/hour baseline—doubled by 2x EXP boosts and multiplied by 1.4x when Awakened Buddha is enabled—to give a rough playtime pace.',
      mathSnippet: 'TotalEXP = Σ round(2 × L^2.3 + 84) | StatPoints = (Target - Current) × 3'
    },
    faqs: [
      { question: 'What is the standard EXP cap in Blox Fruits and how many Stat Points does it grant?', answer: 'The standard EXP cap tracked by the calculator is Level 2,800, granting 3 Stat Points per level for 8,400 total Stat Points (~143.84 billion cumulative EXP from Level 1). Secret levels 2,801–3,000 do not use standard EXP.' },
      { question: 'At which levels do Second Sea and Third Sea unlock?', answer: 'Reaching Level 700 unlocks travel to the Second Sea (Cafe, raids, and fruit trading), and reaching Level 1,500 unlocks the Third Sea (Mansion, Race V4 trials, and Leviathan sea events).' },
      { question: 'How do 2x EXP boosts and Awakened Buddha affect estimated grinding hours?', answer: 'The pace estimator starts at a 20 levels/hour baseline, doubles to 40 levels/hour with 2x EXP codes or the gamepass active, and scales by an extra 1.4x to 56 levels/hour when Awakened Buddha is checked.' },
      { question: 'Why is the playtime card labeled as a rough pace estimate only?', answer: 'Actual leveling speed depends heavily on quest routing, server competition for bosses, fruit mobility, and whether your 20-minute 2x EXP codes stay active without downtime, whereas exact EXP and Stat Points follow fixed formulas.' }
    ],
    proTips: [
      'Redeem active 2x EXP Twitter/Discord codes in 20-minute intervals while farming bosses for maximum leveling efficiency.'
    ],
    relatedToolIds: ['blox-fruits-stat-calculator', 'blox-fruits-damage-calculator', 'blox-fruits-trading-calculator']
  },

  // 23. Blox Fruits Stat Calculator
  {
    id: 'blox-fruits-stat-calculator',
    slug: 'blox-fruits-stat-calculator',
    name: 'Blox Fruits Stat Calculator',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription: 'Plan 7,800 max stat points across Melee, Defense, Sword, Gun, and Blox Fruit. Includes Fruit/Sword/Gun/Hybrid presets, HP & Energy pools, and Stat Reset costs.',
    description: 'Complete Blox Fruits stat point allocator and PvP build calculator up to Level 2600 (7,800 total stat points, 2,600 cap per attribute). Distribute points across Melee, Defense, Sword, Gun, and Blox Fruit with Fruit Main, Sword Main, Gun Main, and Hybrid presets, calculate HP and Energy pools, and check Stat Reset refund options (2,500 Fragments at Plokster NPC, 75 Robux Shop refund, or free codes).',
    badge: 'Stat Builder',
    rating: 4.96,
    reviewsCount: 3490,
    userCount: '114k+ players',
    featured: true,
    tags: ['blox fruits', 'stat calculator', 'stat reset', 'build planner', 'fruit main', 'sword main', 'hybrid build', 'hp pool', 'energy pool', 'pvp build'],
    seoTitle: 'Blox Fruits Stat Calculator – 7,800 Stat Points, Build & Reset Planner',
    metaDescription: 'Distribute 7,800 stat points in Blox Fruits across Melee, Defense, Sword, Gun, and Fruit. Calculate HP (13,100 Max) and Energy pools plus Stat Reset costs.',
    h1: 'Blox Fruits Stat Calculator & Build Allocator',
    canonicalPath: '/tools/blox-fruits-stat-calculator',
    howToGuide: {
      overview: 'Allocate your character\'s stat points to maximize PvP combo damage and survivability, and review in-game Stat Reset refund costs before rebuilding.',
      steps: [
        { title: 'Set Player Level', description: 'Enter your level (1 to 2,600) to compute total available stat points (Level × 3, up to 7,800 max).' },
        { title: 'Select a Build Preset', description: 'Pick Fruit Main, Sword Main, Gun Main, or Hybrid Split to auto-fill optimal stat ratios.' },
        { title: 'Fine-Tune Attribute Sliders', description: 'Adjust Melee, Defense, Sword, Gun, and Blox Fruit points up to the 2,600 cap per stat attribute.' },
        { title: 'Review Health, Energy & Reset Costs', description: 'Check your resulting HP pool (up to 13,100 HP), Energy capacity, and whether to reset stats with 2,500 Fragments at Plokster or 75 Robux.' }
      ]
    },
    formulaExplained: {
      title: 'Blox Fruits Stat Mechanics, Pools & Reset Costs',
      details: '• Total Stat Points = Player Level × 3 (7,800 total at Level 2,600; max 2,600 per stat)\n• Total Health Pool (HP) = 100 + (Defense Points × 5) → Max 13,100 HP at 2,600 Defense\n• Total Energy Stamina Pool = 100 + (Melee Points × 5) → Max 13,100 Energy at 2,600 Melee\n• Stat Reset Cost: 2,500 Fragments at Plokster NPC (Second Sea Cafe / Third Sea Floating Turtle), 75 Robux in the Shop, or 0 cost via active Stat Reset codes.',
      mathSnippet: 'Max_HP = 100 + (2600 × 5) = 13,100 | Reset = 2,500 Fragments or 75 Robux'
    },
    faqs: [
      { question: 'Why shouldn\'t I put points into both Sword and Blox Fruit at the same time?', answer: 'Because stat points are limited to 3 max stats at Level 2600 (2,600 × 3 = 7,800 total). Since Melee and Defense are mandatory for Energy and HP, specializing in either Sword, Gun, OR Blox Fruit delivers full primary damage.' },
      { question: 'How much does a Stat Reset cost in Blox Fruits?', answer: 'You can reset all stat points with Plokster NPC in the Cafe (Second Sea) or Floating Turtle (Third Sea) for 2,500 Fragments, buy a Stat Refund in the Shop for 75 Robux, or redeem official free stat reset codes.' },
      { question: 'Which stats should I max first while leveling up?', answer: 'Always prioritize Defense (HP) and Melee (Energy) alongside your chosen main weapon or fruit so you have enough health to survive combos and enough energy for dashes, sky jumps, and skills.' }
    ],
    proTips: [
      'Always max Defense and Melee (2,600 at max level) alongside your primary damage attribute so you reach the full 13,100 HP and 13,100 Energy pools.',
      'Save 2,500 Fragments from Sea Events or Raids before switching builds so you can refund stats at Plokster without spending 75 Robux.'
    ],
    relatedToolIds: ['blox-fruits-damage-calculator', 'blox-fruits-xp-calculator', 'blox-fruits-trading-calculator']
  },

  // 24. Blox Fruits Damage Calculator
  {
    id: 'blox-fruits-damage-calculator',
    slug: 'blox-fruits-damage-calculator',
    name: 'Blox Fruits Damage & Combo Calculator',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Simulate single-hit and combo damage using Stat points, Item Mastery (1–600), Accessories (Pale Scarf, Leviathan Crown), and Race V4.',
    description: 'Accurate Blox Fruits combat damage calculator. Computes attack damage across Blox Fruits, Swords, Melee fighting styles, and Guns with 2600 stat scaling, weapon mastery (up to 600), accessory percentage buffs, Race V3/V4 skills, and Full Body Armament Haki (Aura).',
    badge: 'PvP Damage',
    rating: 4.95,
    reviewsCount: 2840,
    userCount: '80k+ fighters',
    featured: false,
    tags: ['blox fruits', 'damage calculator', 'combo damage', 'mastery 600', 'pale scarf', 'leviathan crown', 'race v4', 'pvp'],
    seoTitle: 'Blox Fruits Damage Calculator – Mastery, Accessories & Race V4 Multipliers',
    metaDescription: 'Simulate Blox Fruits damage across Fruits, Swords, Melee, and Guns. Calculate weapon mastery (1-600), Pale Scarf / Leviathan Crown buffs, and Race V4.',
    h1: 'Blox Fruits Attack Damage, Mastery & Combo Multiplier Calculator',
    canonicalPath: '/tools/blox-fruits-damage-calculator',
    howToGuide: {
      overview: 'Calculate how much true damage your attacks deal with various accessories, mastery levels, and Race V4 awakenings.',
      steps: [
        { title: 'Choose Attack Category', description: 'Select Blox Fruit Move, Sword Skill, Melee Style, or Gun Blast.' },
        { title: 'Set Stat Points & Mastery', description: 'Enter your invested stat points (0–2600) and weapon mastery level (1–600).' },
        { title: 'Equip Accessory & Race', description: 'Select Pale Scarf, Leviathan Crown, Valkyrie Helm, or Dark Coat, and pick your Race V3/V4 tier.' },
        { title: 'Review Total Damage & Hits to Kill', description: 'See final calculated damage per hit and hits needed to defeat a 13,100 HP max player or Sea Beast.' }
      ]
    },
    formulaExplained: {
      title: 'Compound Blox Fruits Damage Scaling Formula (Comparative Estimate)',
      details: 'Estimated Hit = round(3,200 × (1 + StatPoints / 1,400) × (1 + Mastery × 0.0015) × (1 + AccessoryBuff + RaceBuff + AuraBuff)).\n\n• 2,800 Stat Points yields 3.00×; 600 Mastery yields 1.90× (+90%).\n• Full Body Armament Aura adds +10% for Melee, Sword, and Gun only (excluded from Blox Fruit attacks).\n• Target benchmarks: 14,100 HP max-Defense player (100 + 2,800 × 5) and 175,000 HP Sea Beast.',
      mathSnippet: 'EstimatedDamage = round(3200 * (1 + Stat / 1400) * (1 + Mastery * 0.0015) * (1 + Acc + Race + Aura))'
    },
    faqs: [
      { question: 'Why does Armament Aura not apply to Blox Fruit attacks?', answer: 'In Blox Fruits, Armament Haki (Aura) provides its +10% physical damage bonus only to Melee fighting styles, Swords, and Guns—Blox Fruit abilities do not gain Aura damage.' },
      { question: 'Which accessories boost Blox Fruit vs Sword or Melee damage?', answer: 'Pale Scarf (+15%) and Swan Glasses (+8%) boost Blox Fruit and Sword; Dark Coat (+15%) boosts Blox Fruit only; Valkyrie Helm (+15%) boosts Sword; Leviathan Crown (+12%) and Hunter Cape (+10%) apply to Melee, Sword, and Gun.' },
      { question: 'How much do 2,800 Stat Points and 600 Mastery increase damage?', answer: 'In the comparative scaling model, 2,800 Stat Points applies a 3.00× multiplier (1 + 2,800 / 1,400) and 600 Mastery adds +90% (1.90×) before accessory and Race V3/V4 buffs.' },
      { question: 'Why are the damage and KO hit numbers marked as approximate estimates?', answer: 'Every Blox Fruits move, weapon, and fruit has its own hidden base damage, multi-hit ticks, and PvP resistance scaling, so the 3,200-base model is designed for comparing loadouts rather than replacing in-game dummy tests.' }
    ],
    proTips: [
      'Human Race V4 in Psycho Mode combined with Pale Scarf yields one of the highest burst one-shot combo damage multipliers in the entire game.'
    ],
    relatedToolIds: ['blox-fruits-stat-calculator', 'blox-fruits-xp-calculator', 'blox-fruits-trading-calculator']
  },

  // 25. Roblox Gamepass Revenue Calculator
  {
    id: 'roblox-gamepass-revenue-calculator',
    slug: 'roblox-gamepass-revenue-calculator',
    name: 'Roblox Gamepass Revenue & Conversion Calculator',
    gameId: 'roblox',
    categoryId: 'trackers',
    icon: 'ShoppingCart',
    shortDescription: 'Model gamepass sales, 30% Roblox fees, 70% net creator proceeds, conversion rates, and monthly/annual DevEx USD revenue.',
    description: 'Financial forecasting tool for Roblox studio developers. Calculate monthly gross Robux, 30% platform tax, 70% net revenue, conversion rates based on daily game visits, and annual DevEx USD income projections.',
    badge: 'Monetization',
    rating: 4.93,
    reviewsCount: 1980,
    userCount: '48k+ developers',
    featured: false,
    tags: ['roblox', 'gamepass revenue', 'conversion rate', 'developer', 'monetization', 'devex', 'studio'],
    seoTitle: 'Roblox Gamepass Revenue Calculator – Conversion Rates & DevEx Projections',
    metaDescription: 'Model your Roblox gamepass revenue. Calculate 70% net Robux, player purchase conversion rates, and annual DevEx USD cashout projections.',
    h1: 'Roblox Gamepass Revenue, Conversion Rate & Income Calculator',
    canonicalPath: '/tools/roblox-gamepass-revenue-calculator',
    howToGuide: {
      overview: 'Forecast the revenue potential of pricing your gamepasses across different player visit volumes.',
      steps: [
        { title: 'Set Gamepass Robux Price', description: 'Enter the planned listing price (e.g., 250 R$ for VIP, 450 R$ for 2x Money, 750 R$ for Op Pass).' },
        { title: 'Enter Estimated Monthly Sales', description: 'Type the number of units expected to sell each month.' },
        { title: 'Input Daily Game Visits', description: 'Enter your game\'s average daily visits to calculate visitor purchase conversion rates.' },
        { title: 'Review Monthly & Annual DevEx USD', description: 'See your projected net take-home cashout value.' }
      ]
    },
    formulaExplained: {
      title: 'Gamepass Unit Floor, Monthly/Annual DevEx & Conversion Method',
      details: 'Rather than taking 70% of gross sales in bulk, Roblox applies its 30% fee per unit sold, so the calculator first floors each single sale (floor(Price × 0.70)) and multiplies by Estimated Monthly Sales for Monthly Net Creator Robux and ×12 for Annual Net Robux. Both net figures convert to USD at $0.0038/R$, while Conversion Rate divides Monthly Sales by (Daily Game Visits × 30) expressed as a percentage.',
      mathSnippet: 'MonthlyNetR$ = Sales × floor(Price × 0.70) | Conv% = (Sales / (Visits × 30)) × 100'
    },
    faqs: [
      { question: 'Why does the calculator floor the 30% cut per gamepass sale instead of on monthly gross?', answer: 'Roblox deducts its 30% marketplace fee individually on every buyer transaction, so a 149 R$ pass nets floor(104.3) = 104 R$ per sale rather than 104.3 R$ averaged over thousands of buyers.' },
      { question: 'How is visitor-to-buyer conversion rate calculated from Daily Game Visits?', answer: 'The model multiplies your Daily Game Visits by 30 to get Monthly Visits, then divides Estimated Monthly Sales by Monthly Visits—for instance, 1,000 sales across 1,500,000 monthly visits (50,000/day) yields a 0.067% conversion rate.' },
      { question: 'What counts as a healthy gamepass conversion rate on Roblox?', answer: 'Successful front-page or genre experiences typically convert between 0.05% and 0.50% of monthly visits on core passes, depending on onboarding, value visibility, and price tier.' },
      { question: 'How does the Annual Projected DevEx card translate gamepass sales into USD?', answer: 'It multiplies Monthly Net Creator Robux by 12 to get annual net Robux and multiplies that yearly total by the $0.0038/R$ DevEx rate, assuming Earned Robux come cleanly from eligible experience sales.' }
    ],
    proTips: [
      'Offer tiered gamepass pricing (Entry level 99 R$, Mid-tier 399 R$, Premium 999 R$) to capture all player spending brackets.'
    ],
    relatedToolIds: ['roblox-group-payout-calculator', 'roblox-devex-calculator', 'robux-tax-calculator']
  },

  // 27. Roblox Premium Payout Calculator
  {
    id: 'roblox-premium-payout-calculator',
    slug: 'roblox-premium-payout-calculator',
    name: 'Roblox Premium Payout (EBP) Calculator',
    gameId: 'roblox',
    categoryId: 'trackers',
    icon: 'Award',
    shortDescription: 'Estimate Engagement-Based Premium Payouts (EBP) based on subscriber playtime hours, visits, and DevEx cashouts.',
    description: 'Calculate Roblox Engagement-Based Premium Payouts (EBP). Estimate how many Robux and real USD your game earns purely from Roblox Premium subscriber playtime, without requiring players to purchase any gamepasses or products.',
    badge: 'Playtime Pay',
    rating: 4.92,
    reviewsCount: 1420,
    userCount: '32k+ developers',
    featured: false,
    tags: ['roblox', 'premium payouts', 'ebp', 'engagement', 'premium playtime', 'devex', 'passive income'],
    seoTitle: 'Roblox Premium Payout Calculator – Engagement Playtime (EBP) Math',
    metaDescription: 'Calculate Roblox Premium Payouts (EBP). Estimate passive Robux and DevEx USD earned from Roblox Premium subscriber playtime in your experience.',
    h1: 'Roblox Engagement-Based Premium Payouts (EBP) Calculator',
    canonicalPath: '/tools/roblox-premium-payout-calculator',
    howToGuide: {
      overview: 'Forecast passive monetization earned when Roblox Premium subscribers play your experience.',
      steps: [
        { title: 'Enter Monthly Premium Player Visits', description: 'Input how many visits come from Roblox Premium subscribers.' },
        { title: 'Set Average Playtime Session (Minutes)', description: 'Enter average session duration per premium player (e.g. 15–30 minutes).' },
        { title: 'Adjust Payout Rate Benchmark', description: 'Set standard payout rate (typically 0.18–0.25 R$ per premium player hour).' },
        { title: 'Review Projected Monthly & Annual Payouts', description: 'View estimated Robux and DevEx USD cashout values.' }
      ]
    },
    formulaExplained: {
      title: 'Engagement-Based Premium Payout (EBP) Algorithm',
      details: 'Total Premium Hours = (Monthly Premium Visits × Avg Session Minutes) / 60\nProjected Monthly Robux = floor(Total Premium Hours × Est. Robux per Premium Hour)\nDevEx Cashout (USD) = Projected Robux × $0.0038 (and Annual = Monthly × 12).',
      mathSnippet: 'EBP_Robux = floor(((Visits * Session_Mins) / 60) * Rate_Per_Hour) | DevEx_USD = EBP_Robux * 0.0038'
    },
    faqs: [
      { question: 'Do Premium players need to spend Robux for my game to earn EBP?', answer: 'No. Engagement-Based Premium Payouts are 100% passive and depend solely on how much playtime Roblox Premium subscribers spend inside your experience.' },
      { question: 'What Robux-per-hour rate should I enter in the calculator?', answer: 'Most experiences average roughly 0.18 to 0.25 Robux per Premium player hour, though actual daily payouts fluctuate based on your game’s share of total platform Premium playtime.' },
      { question: 'Can I DevEx Robux earned from Premium Payouts?', answer: 'Yes. Premium Payouts count as Earned Robux eligible for Developer Exchange at $0.0038 per Robux once your account reaches the 30,000 Robux minimum and meets DevEx terms.' },
      { question: 'When does Roblox credit Premium Payouts to Creator Dashboard?', answer: 'Roblox calculates Premium Payouts on a rolling daily basis with an analytics processing lag before adding earned Robux to your pending personal or group balance.' }
    ],
    proTips: [
      'Design engaging gameplay loops, daily streaks, or AFK reward chambers to increase premium player session duration.'
    ],
    relatedToolIds: ['roblox-group-payout-calculator', 'roblox-gamepass-revenue-calculator', 'roblox-devex-calculator']
  },

  // 28. Fortnite XP Calculator
  {
    id: 'fortnite-xp-calculator',
    slug: 'fortnite-xp-calculator',
    name: 'Fortnite XP & Season Grind Calculator',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate match XP, daily quest limits, Creative mode XP caps (400k/day), and estimated days to reach any target level.',
    description: 'Accurate Fortnite XP calculator. Features the official 80,000 XP per level curve, Creative playtime daily caps (400,000 XP max), Daily Match Quests (60,000 XP), Battle Stars earnings, and playtime estimates.',
    badge: 'Popular',
    rating: 4.96,
    reviewsCount: 4210,
    userCount: '150k+ players',
    featured: true,
    tags: ['fortnite', 'xp calculator', 'battle pass', 'creative xp', 'daily quests', 'battle stars', 'grind'],
    seoTitle: 'Fortnite XP Calculator – Battle Pass & Creative XP Grind Planner',
    metaDescription: 'Calculate XP needed for any Fortnite level. Factor in 80k XP/level, Creative 400k daily caps, Daily Match Quests, and Battle Stars.',
    h1: 'Fortnite Experience (XP) & Level Grind Calculator',
    canonicalPath: '/tools/fortnite-xp-calculator',
    howToGuide: {
      overview: 'Plan your daily quest and creative routine to reach Level 100 or 200 without buying tiers.',
      steps: [
        { title: 'Set Current & Target Level', description: 'Enter where you currently stand and choose your goal (Level 100 or Level 200).' },
        { title: 'Configure Daily Habits', description: 'Select how many Daily Match Quests (up to 3) and Creative hours you play daily.' },
        { title: 'Review Estimated Days to Goal', description: 'See the exact days required and Battle Stars you will unlock.' }
      ]
    },
    formulaExplained: {
      title: 'Standardized 80,000 XP per Level Formula',
      details: 'Since Chapter 3/4/5, Fortnite uses a fixed 80,000 XP per level progression curve from Level 1 to 1000:\nTotal XP Required = (Target Level - Current Level) * 80,000\nBattle Stars = (Target Level - Current Level) * 5',
      mathSnippet: 'XP_Required = (Target_Level - Current_Level) * 80,000'
    },
    faqs: [
      { question: 'How much XP is needed for one level in Fortnite?', answer: 'Each level from Level 1 to Level 1,000 requires exactly 80,000 XP, so every level span multiplies directly by 80,000.' },
      { question: 'How does the calculator score Daily Match Quests and Weekly Quests?', answer: 'Completing 1 to 3 Daily Match Quests counts 1,000 XP per quest plus a 20,000 XP first-daily bonus (23,000 XP total for all 3), while each Weekly Quest subtracts 10,000 XP from your net remaining grind.' },
      { question: 'How does Creative XP cap in the daily XP routine?', answer: 'Creative playtime adds 200,000 XP per hour up to a capped 400,000 XP daily limit (roughly 5 levels per day) before diminishing returns apply.' },
      { question: 'How many Battle Royale matches equal one level?', answer: 'Using the calculator\'s 15,000 XP average per Battle Royale match, one 80,000 XP level equals about 6 matches if earned strictly from match XP without quest bonuses.' }
    ],
    proTips: [
      'Complete your 3 Daily Match Quests first every day for a guaranteed 60,000 XP in under 20 minutes.'
    ],
    relatedToolIds: ['fortnite-battle-pass-calculator', 'fortnite-xp-required-calculator', 'fortnite-level-calculator']
  },

  // 29. Fortnite Battle Pass XP Calculator
  {
    id: 'fortnite-battle-pass-calculator',
    slug: 'fortnite-battle-pass-calculator',
    name: 'Fortnite Battle Pass Pacing Calculator',
    gameId: 'fortnite',
    categoryId: 'planners',
    icon: 'Trophy',
    shortDescription: 'Track your daily level pacing, days remaining in season, and on-track status for Level 100, 150, and 200 rewards.',
    description: 'Track your seasonal Battle Pass trajectory. Computes required daily level pace, ideal progress level for today, and whether you are ahead of or behind schedule to unlock all Tier 100 and Level 200 Super Styles before the season ends.',
    badge: 'Pacing',
    rating: 4.97,
    reviewsCount: 5120,
    userCount: '190k+ players',
    featured: true,
    tags: ['fortnite', 'battle pass', 'pacing', 'super styles', 'season countdown', 'level 200', 'on track'],
    seoTitle: 'Fortnite Battle Pass Calculator – Daily Level Pacing & Season Tracker',
    metaDescription: 'Calculate daily level requirements to complete the Fortnite Battle Pass. Track your on-track status for Level 100 and Level 200 Super Styles.',
    h1: 'Fortnite Battle Pass Level Pacing & Season Progress Calculator',
    canonicalPath: '/tools/fortnite-battle-pass-calculator',
    howToGuide: {
      overview: 'Determine if you are on schedule to finish your Battle Pass before the season concludes.',
      steps: [
        { title: 'Select Target Goal', description: 'Choose Level 100 (Base Pass), Level 150 (Super Styles), or Level 200 (Max Bonus Rewards).' },
        { title: 'Enter Current Level & Days Left', description: 'Input your level and the days remaining in the current Fortnite season.' },
        { title: 'Check Pacing Status', description: 'See your required daily level rate and whether you are ahead or behind today\'s target.' }
      ]
    },
    formulaExplained: {
      title: 'Linear Season Progression Algorithm',
      details: '• Required Levels / Day = (Target Level - Current Level) / Days Remaining\n• Expected Level Today = (Days Passed / Total Season Days) * Target Level\n• Pacing Status: On-Track if Current Level ≥ Expected Level Today.',
      mathSnippet: 'Daily_Pace = (Target - Current) / Days_Left'
    },
    faqs: [
      { question: 'What level completes all Battle Pass and Bonus Rewards?', answer: 'Level 100 completes the main Battle Pass pages, Level 150 unlocks the early bonus tiers, and Level 200 completes all Bonus Rewards and Super Level Styles.' },
      { question: 'How is Expected Level Today calculated?', answer: 'The tracker starts at Level 1 on Day 0 and scales linearly across elapsed season days: 1 + (Days Passed ÷ Total Season Days) × (Target Level − 1), rounded to the nearest level.' },
      { question: 'How many levels per day are needed for Level 200 in a 75-day season?', answer: 'Starting from Level 1 across 75 days requires (200 − 1) ÷ 75 = 2.65 levels per day, or roughly 212,267 XP daily.' },
      { question: 'What should I do when the banner shows I am Behind Pace?', answer: 'Focus on completing stacked Weekly Quests (10,000 XP each), hitting daily 23,000 XP Daily Bonus Quests, and capping daily Creative XP until your level catches up to Expected Level Today.' }
    ],
    proTips: [
      'Take advantage of Supercharged XP weekends to quickly catch up if you fall behind schedule.'
    ],
    relatedToolIds: ['fortnite-xp-calculator', 'fortnite-xp-required-calculator', 'fortnite-level-calculator']
  },

  // 30. Fortnite Level Calculator
  {
    id: 'fortnite-level-calculator',
    slug: 'fortnite-level-calculator',
    name: 'Fortnite Level from Total XP Calculator',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Convert total season XP points into exact Fortnite Level, level completion percentage, and remaining XP to rank up.',
    description: 'Convert raw XP points into your exact Fortnite season level. Calculates in-level percentage progress, XP needed to hit the next level tier, and cumulative Battle Stars earned.',
    badge: 'Converter',
    rating: 4.93,
    reviewsCount: 2310,
    userCount: '65k+ players',
    featured: false,
    tags: ['fortnite', 'level calculator', 'xp to level', 'battle stars', 'season level', 'progress'],
    seoTitle: 'Fortnite Level Calculator – Convert Total XP to Season Level',
    metaDescription: 'Convert raw XP points to exact Fortnite season level. Calculate progress percentage, XP to next rank, and total Battle Stars.',
    h1: 'Fortnite Level from Total Experience (XP) Calculator',
    canonicalPath: '/tools/fortnite-level-calculator',
    howToGuide: {
      overview: 'Translate your total account or seasonal experience points into current level and battle stars.',
      steps: [
        { title: 'Enter Total Season XP', description: 'Type in your cumulative XP points.' },
        { title: 'View Level Breakdown', description: 'See your exact current level and progress bar towards the next level.' },
        { title: 'Check Battle Stars', description: 'View total unlocked Battle Stars available to spend.' }
      ]
    },
    formulaExplained: {
      title: 'Discrete Level Floor Calculation',
      details: 'Current Level = floor(Total XP / 80,000) + 1\nIn-Level Remainder = Total XP mod 80,000\nXP to Next Level = 80,000 - In-Level Remainder',
      mathSnippet: 'Level = floor(Total_XP / 80,000) + 1'
    },
    faqs: [
      { question: 'Does Level 1 start at 0 XP in this Fortnite converter?', answer: 'Yes. Because players begin every season at Level 1 with 0 XP, Exact Season Level equals floor(Total XP ÷ 80,000) + 1.' },
      { question: 'Why does 7,920,000 XP put you at Level 100 instead of 8,000,000 XP?', answer: 'Reaching Level 100 requires clearing 99 level-ups from Level 1 (99 × 80,000 = 7,920,000 XP); hitting 8,000,000 XP clears 100 intervals and advances you to Level 101.' },
      { question: 'How are in-level percentage and XP to next level computed?', answer: 'The remainder of Total XP divided by 80,000 gives your current bar progress percentage, while 80,000 minus that remainder shows the exact XP needed for the next rank-up.' }
    ],
    proTips: [
      'Every 80,000 XP gives you 5 Battle Stars to claim cosmetic rewards.'
    ],
    relatedToolIds: ['fortnite-xp-required-calculator', 'fortnite-xp-calculator', 'fortnite-battle-pass-calculator']
  },

  // 31. Fortnite XP Required Calculator
  {
    id: 'fortnite-xp-required-calculator',
    slug: 'fortnite-xp-required-calculator',
    name: 'Fortnite XP Required Between Levels Calculator',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate the exact XP points between any two Fortnite levels, with match counts, creative hours, and quest equivalents.',
    description: 'Calculate the exact XP requirement between starting and ending levels in Fortnite. Breaks down the total XP into Battle Royale matches needed (~15k XP/match), Creative mode hours, and weekly quest equivalents.',
    badge: 'Milestone',
    rating: 4.94,
    reviewsCount: 2890,
    userCount: '78k+ players',
    featured: false,
    tags: ['fortnite', 'xp required', 'level span', 'matches needed', 'creative hours', 'milestone'],
    seoTitle: 'Fortnite XP Required Calculator – Level-to-Level Experience Planner',
    metaDescription: 'Calculate exact XP required between any two Fortnite levels. See equivalent Battle Royale matches, creative hours, and quest counts needed.',
    h1: 'Fortnite XP Required & Match Breakdown Calculator',
    canonicalPath: '/tools/fortnite-xp-required-calculator',
    howToGuide: {
      overview: 'Find out exactly how many XP points separate your current level from your next cosmetic reward.',
      steps: [
        { title: 'Enter Start Level', description: 'Input your current level.' },
        { title: 'Enter End Level', description: 'Input the level required for your target skin or reward.' },
        { title: 'View Activity Breakdown', description: 'See how many BR matches or Creative hours are needed to bridge the gap.' }
      ]
    },
    formulaExplained: {
      title: 'Fixed Delta XP Formula',
      details: 'Delta XP = (End Level - Start Level) * 80,000 XP\nBR Matches = ceil(Delta XP / 15,000)\nCreative Hours = Delta XP / 240,000',
      mathSnippet: 'XP = (End_Level - Start_Level) * 80,000'
    },
    faqs: [
      { question: 'How much XP is needed from Level 50 to Level 100?', answer: 'Spanning 50 levels at 80,000 XP per level requires 50 × 80,000 = 4,000,000 XP (roughly 267 BR matches at ~15k XP each or 16.7 Creative hours at 240k XP/hr).' },
      { question: 'How are the Battle Royale match and Creative hour estimates calculated?', answer: 'Total XP divides by 15,000 XP per Battle Royale match (rounded up) and by 240,000 XP per hour of Creative play, rounded to one decimal place.' },
      { question: 'What daily and weekly quest benchmarks does the breakdown use?', answer: 'Daily quest days divide Total XP by 23,000 XP (3 Daily Match Quests at 1,000 XP plus the 20,000 XP daily bonus), and Weekly Quests count at 10,000 XP per quest.' },
      { question: 'How much XP separates Level 100 from Level 200?', answer: 'Moving from Level 100 to Level 200 spans 100 levels, totaling exactly 8,000,000 XP—about 534 BR matches or 33.3 Creative hours without quests.' }
    ],
    proTips: [
      'Focus on completing Story and Weekly quests which award 25,000 to 40,000 XP each.'
    ],
    relatedToolIds: ['fortnite-xp-calculator', 'fortnite-battle-pass-calculator', 'fortnite-level-calculator']
  },

  // 32. Fortnite Sensitivity Converter
  {
    id: 'fortnite-sensitivity-converter',
    slug: 'fortnite-sensitivity-converter',
    name: 'Fortnite Sensitivity Converter (Valorant, CS2, OW2, Apex)',
    gameId: 'fortnite',
    categoryId: 'converters',
    icon: 'MousePointer',
    shortDescription: 'Convert mouse sensitivity from Valorant, CS2, Overwatch 2, Apex Legends, and R6 Siege to Fortnite with 1:1 muscle memory.',
    description: 'Cross-game mouse sensitivity converter for Fortnite. Preserves 1:1 physical 360° turn distance in centimeters and inches from Valorant, CS2, Overwatch 2, Apex Legends, and Rainbow Six Siege with hardware DPI compensation.',
    badge: 'Pro Aim',
    rating: 4.97,
    reviewsCount: 5840,
    userCount: '230k+ aimers',
    featured: true,
    tags: ['fortnite', 'sensitivity converter', 'valorant to fortnite', 'cs2 to fortnite', 'cm 360', 'edpi', 'aim'],
    seoTitle: 'Fortnite Sensitivity Converter – 1:1 Valorant, CS2 & Apex Aim Matching',
    metaDescription: 'Convert mouse sensitivity to and from Fortnite with 1:1 cm/360 accuracy. Supports Valorant, CS2, Overwatch 2, Apex Legends, and R6 Siege.',
    h1: 'Fortnite Cross-Game Mouse Sensitivity Converter',
    canonicalPath: '/tools/fortnite-sensitivity-converter',
    howToGuide: {
      overview: 'Port your exact mouse aim and muscle memory from other competitive shooters into Fortnite.',
      steps: [
        { title: 'Select Source Game & Sensitivity', description: 'Choose Valorant, CS2, Overwatch 2, Apex Legends, or R6 and enter your sensitivity.' },
        { title: 'Input Mouse DPI', description: 'Enter your mouse hardware DPI (e.g. 400, 800, 1600).' },
        { title: 'Get Fortnite In-Game %', description: 'Copy the calculated percentage sensitivity (e.g. 6.25%) directly into Fortnite settings.' }
      ]
    },
    formulaExplained: {
      title: 'Yaw-Based 360° Angular Sensitivity Mapping',
      details: '• Fortnite Yaw = 0.00555555° per count\n• Valorant Yaw = 0.07° per count\n• CS2 / Source Yaw = 0.022° per count\n• Conversion: Fortnite % = (Source Sens * Source Yaw / Fortnite Yaw) * 10',
      mathSnippet: 'Fortnite_Sens% = (Val_Sens * 0.07 / 0.005555) * 10'
    },
    faqs: [
      { question: 'How does the converter match Valorant or CS2 sensitivity into Fortnite?', answer: 'It converts your source sensitivity into physical inches and centimeters per 360° turn using each game\'s angular yaw (0.07° for Valorant, 0.022° for CS2/Apex/Roblox, 0.0066° for OW2/CoD, 0.02133° for R6), then solves the equivalent Fortnite percentage at 0.005555° per count.' },
      { question: 'Which source and target games are supported?', answer: 'You can convert in either direction between Fortnite, Valorant, CS2 / CS:GO / Apex Legends / Source, Overwatch 2 / CoD Warzone, Rainbow Six Siege, and Roblox.' },
      { question: 'Can I change my mouse DPI between games while keeping the same cm/360?', answer: 'Yes. Enter your Source DPI and Target DPI independently—for example moving from 800 DPI in Valorant to 1600 DPI in Fortnite halves the output percentage so physical mousepad distance stays identical.' },
      { question: 'What is cm/360?', answer: 'cm/360 is the horizontal distance in centimeters your mouse must travel across your mousepad to execute a complete 360-degree turn in-game.' }
    ],
    proTips: [
      'Match your Targeting (ADS) and Scope sensitivity to 100% if you prefer a 1:1 hipfire ratio.'
    ],
    relatedToolIds: ['fortnite-edpi-calculator', 'fortnite-damage-calculator', 'fortnite-distance-calculator']
  },

  // 33. Fortnite eDPI Calculator
  {
    id: 'fortnite-edpi-calculator',
    slug: 'fortnite-edpi-calculator',
    name: 'Fortnite eDPI & Pro Sensitivity Calculator',
    gameId: 'fortnite',
    categoryId: 'converters',
    icon: 'Crosshair',
    shortDescription: 'Calculate your effective DPI (eDPI), 360° turn distance, and compare your aim with pro players like Bugha, Clix, and Mongraal.',
    description: 'Calculate your true effective sensitivity in Fortnite ($eDPI = DPI \\times Sens\\%$). Categorizes your aim style (Low Arm Aim vs Medium Meta vs High Wrist Aim) and benchmarks your settings against World Champions like Bugha, Clix, and Mongraal.',
    badge: 'Pro Meta',
    rating: 4.96,
    reviewsCount: 3910,
    userCount: '115k+ aimers',
    featured: true,
    tags: ['fortnite', 'edpi calculator', 'bugha sens', 'clix sens', 'mongraal sens', 'pro settings', 'aim style'],
    seoTitle: 'Fortnite eDPI Calculator – Pro Player Sensitivity & 360° Distance',
    metaDescription: 'Calculate your Fortnite eDPI and 360° cm distance. Compare your sensitivity with pro settings from Bugha, Clix, Mongraal, and TaySon.',
    h1: 'Fortnite eDPI (Effective DPI) & Pro Aim Benchmarking Calculator',
    canonicalPath: '/tools/fortnite-edpi-calculator',
    howToGuide: {
      overview: 'Find your true effective sensitivity and balance speed for building with control for shotgun aim.',
      steps: [
        { title: 'Enter Mouse Hardware DPI', description: 'Select 400, 800, 1200, 1600, or custom DPI.' },
        { title: 'Enter In-Game Sensitivity %', description: 'Type your X/Y mouse sensitivity percentage from Fortnite settings.' },
        { title: 'View eDPI & Pro Comparison', description: 'See where your eDPI falls relative to the 45–75 eDPI pro player meta range.' }
      ]
    },
    formulaExplained: {
      title: 'Fortnite eDPI Formula',
      details: 'Fortnite eDPI = DPI * (Sensitivity Percentage / 100) * 10\n• Pro Meta Range: 45 to 75 eDPI\n• World Champion Bugha: 48 eDPI (6.0% @ 800 DPI)\n• Clix: 68 eDPI (8.5% @ 800 DPI)',
      mathSnippet: 'eDPI = DPI * (Sens% / 100) * 10'
    },
    faqs: [
      { question: 'How is Fortnite eDPI calculated?', answer: 'Fortnite eDPI equals your hardware Mouse DPI multiplied by your In-Game Sensitivity percentage divided by 100 (for example, 800 DPI × 6.5% ÷ 100 = 52.0 eDPI).' },
      { question: 'What is the pro meta eDPI range in Fortnite?', answer: 'The tool classifies 45 to 75 eDPI as Medium (Pro Meta), below 45 as Low (Arm Aim) for steady shotgun flicks, and above 75 as High (Wrist Aim) for fast building and 360° edits.' },
      { question: 'How does the calculator compute 360° turn distance?', answer: 'Using Fortnite\'s 0.005555° per count per 1% sensitivity yaw rate, 360 ÷ (Sens% × 0.005555 × DPI) × 2.54 outputs your physical mousepad distance in cm and inches.' },
      { question: 'Which pro benchmarks can I inspect inside the tool?', answer: 'Quick benchmark presets include World Cup and FNCS pros such as Bugha (48 eDPI), Clix (68 eDPI), Mongraal (57.6 eDPI), MrSavage (116 eDPI), TaySon (49.6 eDPI), and Mero (56 eDPI).' }
    ],
    proTips: [
      '800 DPI with 6.0%–8.0% sensitivity is the most popular setting across Tier 1 FNCS pros.'
    ],
    relatedToolIds: ['fortnite-sensitivity-converter', 'fortnite-damage-calculator', 'fortnite-fall-damage-calculator']
  },

  // 34. Fortnite Damage Calculator
  {
    id: 'fortnite-damage-calculator',
    slug: 'fortnite-damage-calculator',
    name: 'Fortnite Weapon Damage & TTK Calculator',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Simulate weapon DPS, headshot multipliers, pellet spread, and hits-to-kill against 200 HP and Zero Build 250 EHP.',
    description: 'Combat damage simulator for Fortnite Battle Royale and Zero Build. Computes single-hit damage, headshot criticals, shotgun pellet distribution, weapon DPS, Time to Kill (TTK), and shots required to eliminate enemies with varying shield levels.',
    badge: 'Combat TTK',
    rating: 4.95,
    reviewsCount: 3120,
    userCount: '90k+ fighters',
    featured: false,
    tags: ['fortnite', 'damage calculator', 'ttk', 'shotgun damage', 'pump headshot', 'zero build', 'weapon dps'],
    seoTitle: 'Fortnite Damage Calculator – Weapon TTK, Headshots & Zero Build EHP',
    metaDescription: 'Calculate Fortnite weapon damage and Time to Kill (TTK). Simulate Shotguns, ARs, SMGs, and Snipers against 200 HP and 250 Zero Build Overshield.',
    h1: 'Fortnite Weapon Damage, DPS & Time to Kill (TTK) Calculator',
    canonicalPath: '/tools/fortnite-damage-calculator',
    howToGuide: {
      overview: 'Simulate combat encounters to evaluate weapon loadouts and shotgun one-pump potential.',
      steps: [
        { title: 'Select Weapon & Rarity', description: 'Choose Pump Shotgun, Gatekeeper, Striker AR, Reaper Sniper, or SMGs.' },
        { title: 'Set Shot Placement', description: 'Toggle Body Shot, Headshot, or custom Shotgun pellet percentage.' },
        { title: 'Configure Enemy Shields & Zero Build', description: 'Set enemy shield amount and toggle Zero Build 50 Overshield.' },
        { title: 'Review TTK & Hits to Eliminate', description: 'See exact damage dealt, weapon DPS, and elimination speed in seconds.' }
      ]
    },
    formulaExplained: {
      title: 'Combat Damage & Time-to-Kill (TTK) Math',
      details: '• Headshot Damage = Base Damage * Headshot Multiplier\n• Total Target EHP = 100 HP + Shield + (Zero Build ? 50 : 0)\n• Hits to Kill = ceil(Total EHP / Hit Damage)\n• TTK (seconds) = (Hits to Kill - 1) / Fire Rate',
      mathSnippet: 'TTK = (ceil(EHP / Damage) - 1) / FireRate'
    },
    faqs: [
      { question: 'What is the maximum effective health in Build mode versus Zero Build?', answer: 'Standard Build targets reach up to 200 EHP (100 Health + up to 100 Shield), whereas toggling Zero Build adds +50 Recharging Overshield for 250 maximum EHP.' },
      { question: 'How does the calculator compute Time to Kill (TTK) and reload penalties?', answer: 'TTK uses ((Hits to Kill − 1) ÷ Fire Rate) because the first shot fires at t = 0, and automatically adds reloadTime whenever required hits exceed magazine capacity.' },
      { question: 'How does custom Shotgun pellet hit percentage affect damage?', answer: 'Switching shot placement to Custom Pellet Spread multiplies the selected shotgun\'s base damage by your chosen pellet percentage (rounded to the nearest whole number) before computing hits to kill and DPS.' },
      { question: 'Does displayed weapon DPS change when I toggle Headshot?', answer: 'Yes. Displayed DPS multiplies the active hit damage—whether body, rounded headshot critical, or partial pellet spread—by the weapon\'s fire rate.' }
    ],
    proTips: [
      'Legendary Pump and Gatekeeper shotguns can deal over 170+ damage on clean headshots.'
    ],
    relatedToolIds: ['fortnite-fall-damage-calculator', 'fortnite-edpi-calculator', 'fortnite-sensitivity-converter']
  },

  // 35. Fortnite Fall Damage Calculator
  {
    id: 'fortnite-fall-damage-calculator',
    slug: 'fortnite-fall-damage-calculator',
    name: 'Fortnite Fall Damage & Tile Height Calculator',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'ShieldAlert',
    shortDescription: 'Calculate fall damage based on building structure tile height (1 tile = 5.12m), safe thresholds, and Flowberry immunity buffs.',
    description: 'Physics and fall damage calculator for Fortnite. Computes damage taken when falling from building heights in structure tiles (5.12m/tile) and meters, identifies the safe 3-tile threshold, lethal 4.5-tile heights, and checks Flowberry, Nitro, and water landing damage negations.',
    badge: 'Physics',
    rating: 4.93,
    reviewsCount: 1870,
    userCount: '52k+ builders',
    featured: false,
    tags: ['fortnite', 'fall damage', 'tile height', 'meters', 'flowberry', 'nitro', 'safe drop', 'physics'],
    seoTitle: 'Fortnite Fall Damage Calculator – Building Tile Height & Safe Drop Math',
    metaDescription: 'Calculate Fortnite fall damage by structure tile height (5.12m/tile). Check safe 3-tile limits, lethal drop heights, and Flowberry gravity buffs.',
    h1: 'Fortnite Fall Damage, Tile Height & Safe Drop Calculator',
    canonicalPath: '/tools/fortnite-fall-damage-calculator',
    howToGuide: {
      overview: 'Prevent accidental fall eliminations during high-ground build battles and rotations.',
      steps: [
        { title: 'Set Building Height (Tiles)', description: 'Enter how many structure wall tiles high you are (1 to 10 tiles).' },
        { title: 'Toggle Immunity Buffs', description: 'Enable Flowberry / Fizz, Nitro effect, or water landing if applicable.' },
        { title: 'Check Damage & Survival Status', description: 'See health points lost (falls bypass shields) and lethal knockout warnings.' }
      ]
    },
    formulaExplained: {
      title: 'Fortnite Discrete Fall Physics Formula',
      details: '• 1 Building Wall Tile = 5.12 Meters\n• Safe Height: ≤ 3.0 Tiles (15.36m) -> 0 Damage\n• Lethal Knockout Height: ≥ 4.5 Tiles (23.04m) -> 100+ Damage\n• Fall damage directly damages green Health (HP) and ignores blue Shields.',
      mathSnippet: 'Damage = 0 (if <= 3.0 tiles) | Fatal = 100 HP (if >= 4.5 tiles)'
    },
    faqs: [
      { question: 'Does fall damage affect shields or Zero Build Overshield?', answer: 'No. Fall damage bypasses all blue Shields and Overshield, subtracting health directly from your 100 green HP pool.' },
      { question: 'How high can you fall safely before taking fall damage?', answer: 'At 5.12 meters per building wall tile, any fall under 15.0 meters (just under 3.0 wall tiles) deals 0 damage; drops from 15.0m to 30.0m scale from 10 HP up to 100 fatal HP.' },
      { question: 'How does Ranked fall damage differ from Unranked pubs since v40.40?', answer: 'In Ranked Battle Royale, falls at or above 30.0 meters deal 100+ lethal damage; in Unranked mode, lethal fall damage caps at 99 damage so you survive at 1 HP.' },
      { question: 'Which mechanics completely negate fall damage in the calculator?', answer: 'Toggling Glider Redeploy, Low Gravity buffs (such as Flowberry Fizz), or landing in water sets fall damage to 0 regardless of build tile height.' }
    ],
    proTips: [
      'Sliding off slopes or landing in bushes, water, or ziplines completely negates fall damage.'
    ],
    relatedToolIds: ['fortnite-damage-calculator', 'fortnite-distance-calculator', 'fortnite-session-timer']
  },

  // 36. Fortnite Distance/Travel Calculator
  {
    id: 'fortnite-distance-calculator',
    slug: 'fortnite-distance-calculator',
    name: 'Fortnite Distance & Rotation Speed Calculator',
    gameId: 'fortnite',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription: 'Calculate map rotation travel times across Sprinting, Nitro, Sports Cars, Dirt Bikes, and Gliders to outrun the closing storm.',
    description: 'Map rotation and travel calculator for Fortnite Battle Royale. Computes travel durations in seconds across 9 movement modes (Jogging 4.8 m/s, Tactical Sprint 7.2 m/s, Whiplash Sports Car 24.5 m/s, Dirt Bike 18 m/s, Gliders 15 m/s) and verifies if you can outrun the closing storm circle.',
    badge: 'Rotation',
    rating: 4.94,
    reviewsCount: 1980,
    userCount: '58k+ players',
    featured: false,
    tags: ['fortnite', 'distance calculator', 'rotation', 'sprint speed', 'sports car', 'storm circle', 'travel time'],
    seoTitle: 'Fortnite Distance Calculator – Map Rotation Travel Times & Vehicle Speeds',
    metaDescription: 'Calculate Fortnite rotation travel times across Tactical Sprinting, Nitro, Sports Cars, Dirt Bikes, and Gliders. Outrun closing storm circles.',
    h1: 'Fortnite Map Distance, Travel Speed & Storm Rotation Calculator',
    canonicalPath: '/tools/fortnite-distance-calculator',
    howToGuide: {
      overview: 'Estimate the exact travel time required to rotate across the island map before the storm closes.',
      steps: [
        { title: 'Set Rotation Distance in Meters', description: 'Enter distance to target safe zone or POI (e.g. 250m, 750m, 1,200m).' },
        { title: 'Compare Movement Modes', description: 'Review travel times for sprinting, vehicles, and launch pads.' },
        { title: 'Check Storm Survival', description: 'Verify which modes outrun the closing storm wall speed.' }
      ]
    },
    formulaExplained: {
      title: 'Kinematic Rotation Speed Formula',
      details: 'Travel Time (Seconds) = Distance (Meters) / Speed (m/s)\n• Tactical Sprint: 7.2 m/s\n• Whiplash Sports Car (Boost): 24.5 m/s\n• Glider Redeploy: 15.0 m/s',
      mathSnippet: 'Time_Sec = Distance_Meters / Speed_mps'
    },
    faqs: [
      { question: 'What is the fastest rotation method tracked in the Fortnite distance calculator?', answer: 'The Whiplash Sports Car with boost is the fastest at 24.5 m/s, followed by Launch Pad / Glider Redeploy (18.5 m/s), Dirt Bike (18.0 m/s), SUV / Truck (16.0 m/s), Zipline (12.0 m/s), and downhill sliding (11.5 m/s).' },
      { question: 'How does Tactical Sprint compare against standard jogging over long rotations?', answer: 'Tactical Sprint moves at 7.39 m/s while stamina lasts, standard weapon-out jogging runs at 5.48 m/s, and continuous sprint-jog stamina management averages 6.47 m/s.' },
      { question: 'How are rotation travel times and build-tile counts computed?', answer: 'Each mode divides your chosen distance in meters (50m–3,000m) by its speed in m/s and converts distance to approximate build tiles using 5.12 meters per tile.' }
    ],
    proTips: [
      'Carry Shockwave grenades or Flowberry Fizz for instant vertical elevation and rapid zone rotations.'
    ],
    relatedToolIds: ['fortnite-session-timer', 'fortnite-fall-damage-calculator', 'fortnite-damage-calculator']
  },

  // 37. Fortnite Match/Session Timer
  {
    id: 'fortnite-session-timer',
    slug: 'fortnite-session-timer',
    name: 'Fortnite Match, Storm Surge & Reboot Card Timer',
    gameId: 'fortnite',
    categoryId: 'trackers',
    icon: 'Timer',
    shortDescription: 'Interactive tournament match timer tracking Storm Circle phases 1–9, storm surge thresholds, and 250s reboot card countdowns.',
    description: 'Competitive tournament and scrim stopwatch for Fortnite players. Tracks elapsed match duration, storm circle wait and shrink timers across all 9 phases, storm DPS ticks, and a 250-second teammate reboot card expiration countdown.',
    badge: 'Tournament',
    rating: 4.96,
    reviewsCount: 2450,
    userCount: '72k+ competitors',
    featured: false,
    tags: ['fortnite', 'match timer', 'storm timer', 'storm surge', 'reboot card', 'tournament', 'scrims'],
    seoTitle: 'Fortnite Match & Storm Surge Timer – Reboot Card Countdown',
    metaDescription: 'Live tournament match and storm circle timer for Fortnite. Track storm phases 1 to 9, DPS ticks, storm surge warnings, and 250s reboot card expirations.',
    h1: 'Fortnite Tournament Match, Storm Phase & Reboot Card Timer',
    canonicalPath: '/tools/fortnite-session-timer',
    howToGuide: {
      overview: 'Synchronize competitive scrims and monitor storm zone timings and reboot card expirations.',
      steps: [
        { title: 'Select Match or Reboot Timer', description: 'Choose Live Match Stopwatch or Teammate Reboot Card countdown.' },
        { title: 'Start Match Stopwatch', description: 'Click Start when the Battle Bus launches to track live storm phases 1 through 9.' },
        { title: 'Monitor Phase Transitions', description: 'See upcoming circle shrink timers and storm DPS damage.' }
      ]
    },
    formulaExplained: {
      title: 'Storm Phase State Progression Table',
      details: 'Fortnite Battle Royale matches progress through 9 storm phases:\n• Phase 1: 180s Wait + 180s Shrink (1 DPS)\n• Phase 5: 75s Wait + 60s Shrink (5 DPS)\n• Phase 8/9: 30s Wait + 30s Shrink (10 DPS)\n• Reboot Card Expiration: Exactly 250 Seconds.',
      mathSnippet: 'Match_Duration ~ 22-25 Minutes | Reboot_Card = 250s'
    },
    faqs: [
      { question: 'How long does the teammate Reboot Card countdown run in the timer?', answer: 'The dedicated Reboot Card tab runs a 270-second (4 minutes and 30 seconds) expiration countdown alongside the live Battle Royale match stopwatch.' },
      { question: 'How many storm phases does the live match stopwatch track?', answer: 'It tracks 12 sequential Battle Royale storm phases with each circle\'s wait duration, shrink duration, tick DPS (1 to 10 DPS), and zone radius down to 0 meters.' },
      { question: 'When does Storm DPS jump sharply in late-game circles?', answer: 'Phases 1–5 tick at 1 DPS, Phase 6 rises to 2 DPS, Phase 7 ticks at 5 DPS, Phase 8 deals 8 DPS, and Phases 9–12 inflict 10 DPS.' },
      { question: 'Does the stopwatch reset back to Phase 1 after the final circle finishes?', answer: 'No—once total elapsed match time exceeds Phase 12, the timer stays locked on the final storm phase rather than looping back to Phase 1.' }
    ],
    proTips: [
      'In stacked tournament lobbies, maintain above-surge damage threshold before Phase 3 and Phase 5 closures.'
    ],
    relatedToolIds: ['fortnite-distance-calculator', 'fortnite-damage-calculator', 'fortnite-battle-pass-calculator']
  },

  // ==========================================
  // POKÉMON GO TOOLS (10 TOOLS)
  // ==========================================

  // 38. Pokémon GO CP Calculator
  {
    id: 'pokemon-go-cp-calculator',
    slug: 'pokemon-go-cp-calculator',
    name: 'Pokémon GO CP Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate exact Combat Power (CP) for any Pokémon from Base Stats, IV appraisal (0–15), and Level (1–51).',
    description: 'Accurate Combat Power (CP) calculator using official Niantic CPM (CP Multiplier) curves. Simulates precise CP, HP, appraisal star ratings, and max Level 50/51 CP for any Pokémon species.',
    badge: 'Core Tool',
    rating: 4.98,
    reviewsCount: 4210,
    userCount: '150k+ trainers',
    featured: true,
    tags: ['pokemon go', 'cp calculator', 'combat power', 'iv', 'level', 'cpm', 'base stats'],
    seoTitle: 'Pokémon GO CP Calculator – Exact Combat Power Formula',
    metaDescription: 'Calculate exact Pokémon GO CP from Level 1 to 51 with IV appraisals, official CPM multipliers, base stats, and HP calculations.',
    h1: 'Pokémon GO CP Calculator (Official Niantic CPM Formula)',
    canonicalPath: '/tools/pokemon-go-cp-calculator',
    howToGuide: {
      overview: 'Predict exact CP for any Pokémon based on IVs and level.',
      steps: [
        { title: 'Select Pokémon', description: 'Search and choose any species from the database.' },
        { title: 'Set Level & IVs', description: 'Adjust the Level slider (1–50) and your Appraisal Attack, Defense, and Stamina IVs (0–15).' },
        { title: 'View Exact CP & Stats', description: 'See calculated CP, actual HP pool, and 0★ to 4★ Hundo ratings.' }
      ]
    },
    formulaExplained: {
      title: 'Official Pokémon GO CP Equation',
      details: 'Combat Power is computed using total stats scaled by the level\'s CPM (CP Multiplier):\nCP = Floor( (BaseAtk + IvAtk) × Sqrt(BaseDef + IvDef) × Sqrt(BaseSta + IvSta) × CPM² / 10 )',
      mathSnippet: 'CP = Floor( (Atk × √Def × √Sta × CPM²) / 10 )'
    },
    faqs: [
      { question: 'What is the highest possible CP in Pokémon GO?', answer: 'Slaking and Mega Rayquaza / Primal Groudon / Kyogre possess the highest theoretical CP values, exceeding 5,000+ CP at Level 50.' },
      { question: 'How is Combat Power (CP) calculated from base stats and IVs?', answer: 'CP = Math.max(10, Math.floor(((BaseAtk + IvAtk) * Math.sqrt(BaseDef + IvDef) * Math.sqrt(BaseSta + IvSta) * CPM^2) / 10)). Attack is weighted linearly while Defense and Stamina are square-rooted.' },
      { question: 'What is the CP Multiplier (CPM) in Pokémon GO?', answer: 'CPM is Niantic\'s official level-scaling constant ranging from 0.094 at Level 1 up to 0.84029999 at Level 50 (and 0.84570000 at Level 51 Best Buddy boost).' },
      { question: 'How is a Pokémon\'s in-battle HP pool derived from Stamina?', answer: 'HP is calculated as Math.max(10, Math.floor((BaseSta + IvSta) * CPM)). Unlike CP, HP does not involve Attack or Defense.' }
    ],
    proTips: [
      'Level 50 requires Trainer Level 40+ and 296 Candy XL. Level 51 is achieved via Best Buddy boost.'
    ],
    relatedToolIds: ['pokemon-go-iv-calculator', 'pokemon-go-evolution-cp-calculator', 'pokemon-go-level-calculator']
  },

  // 39. Pokémon GO IV Calculator
  {
    id: 'pokemon-go-iv-calculator',
    slug: 'pokemon-go-iv-calculator',
    name: 'Pokémon GO IV Calculator & Appraisal Evaluator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Appraise Pokémon IV percentages (0% to 100% Hundo), star ratings, and stat breakdown.',
    description: 'Determine exact Individual Value (IV) percentages from the in-game appraisal 3-bar system (Attack, Defense, Stamina). Evaluate whether your Pokémon is a 4★ Hundo, 3★ Raid Counter, or PvP Rank 1.',
    badge: 'Popular',
    rating: 4.97,
    reviewsCount: 3890,
    userCount: '135k+ trainers',
    featured: true,
    tags: ['pokemon go', 'iv calculator', 'hundo', 'appraisal', 'star rating', 'individual values'],
    seoTitle: 'Pokémon GO IV Calculator – Appraisal & 100% Hundo Evaluator',
    metaDescription: 'Calculate Pokémon GO IV percentage from the appraisal bar. Verify 100% IV Hundos, 0% Nundos, and 3-star raid counters.',
    h1: 'Pokémon GO IV Calculator & In-Game Appraisal Evaluator',
    canonicalPath: '/tools/pokemon-go-iv-calculator',
    howToGuide: {
      overview: 'Map the in-game 3-bar appraisal to exact IV percentages and star tiers.',
      steps: [
        { title: 'Check In-Game Appraisal', description: 'Tap Appraise in Pokémon GO to view the 3 colored stat bars.' },
        { title: 'Match Sliders', description: 'Each bar has 3 segments (0–5, 6–10, 11–15). Match the Attack, Defense, and HP bars.' },
        { title: 'Get Rating', description: 'See your IV score out of 45, IV percentage, and competitive rating.' }
      ]
    },
    formulaExplained: {
      title: 'IV Percentage Calculation',
      details: 'IV Percentage = ( (Atk_IV + Def_IV + Sta_IV) / 45 ) × 100%\n• 45/45 = 100% (4★ Hundo)\n• 37-44/45 = 82.2% - 97.8% (3★)\n• 30-36/45 = 66.7% - 80.0% (2★)',
      mathSnippet: 'IV% = (IV_Sum / 45) × 100'
    },
    faqs: [
      { question: 'What is a Hundo and a Nundo?', answer: 'A "Hundo" is a 100% IV Pokémon with 15/15/15 stats (4★). A "Nundo" is an ultra-rare 0/0/0 IV Pokémon (0★) that can only be obtained through non-boosted, non-traded wild spawns.' },
      { question: 'How do the in-game appraisal bars translate to exact numbers?', answer: 'Each stat bar has 3 segmented sections. The first section is 1–5, the second is 6–10, and the third is 11–15. When a bar turns orange-red, that stat is maxed at exactly 15.' },
      { question: 'What are the star rating thresholds for Pokémon appraisal?', answer: '4★ requires all 45 IV points (100%). 3★ requires 37–44 IV points (82.2%–97.8%). 2★ requires 30–36 IV points (66.7%–80.0%), 1★ requires 23–29 points (51.1%–64.4%), and 0★ is 0–22 points.' },
      { question: 'Do IVs affect performance more than base stats?', answer: 'No. Base stats are the primary driver of performance. A 0% Mewtwo with 300 base attack still deals vastly more damage than a 100% Alakazam with 271 base attack.' }
    ],
    proTips: [
      'Lucky Pokémon have an IV floor of 12/12/12 (minimum 80% IV), making them prime candidates for cheap maxing.'
    ],
    relatedToolIds: ['pokemon-go-cp-calculator', 'pokemon-go-pvp-calculator', 'pokemon-go-evolution-cp-calculator']
  },

  // 40. Pokémon GO Evolution CP Calculator
  {
    id: 'pokemon-go-evolution-cp-calculator',
    slug: 'pokemon-go-evolution-cp-calculator',
    name: 'Pokémon GO Evolution CP Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Predict exact post-evolution CP and candy costs before evolving any base Pokémon.',
    description: 'Accurate evolution CP forecast tool. Calculates exact resulting Combat Power for 2-stage and 3-stage evolution families (e.g. Charmander → Charmeleon → Charizard, Magikarp → Gyarados), evolution multipliers, and PvP league eligibility check.',
    badge: 'Essential',
    rating: 4.95,
    reviewsCount: 3120,
    userCount: '110k+ trainers',
    featured: false,
    tags: ['pokemon go', 'evolution cp calculator', 'evolve', 'candy cost', 'gyarados', 'charizard'],
    seoTitle: 'Pokémon GO Evolution CP Calculator – Predict Evolved CP',
    metaDescription: 'Predict exact post-evolution CP in Pokémon GO before evolving. Check 2-stage and 3-stage evolution chains and Great/Ultra League eligibility.',
    h1: 'Pokémon GO Evolution CP Calculator & Multiplier Predictor',
    canonicalPath: '/tools/pokemon-go-evolution-cp-calculator',
    howToGuide: {
      overview: 'Forecast the final CP of any evolved Pokémon before spending evolution Candies.',
      steps: [
        { title: 'Choose Base Pokémon', description: 'Select any evolvable species from Charmander to Magikarp.' },
        { title: 'Set Current Level & IVs', description: 'Input your Pokémon\'s current level and appraisal IVs.' },
        { title: 'Check Results', description: 'View the exact resulting CP for Stage 1 and Stage 2 evolutions and PvP league limits.' }
      ]
    },
    formulaExplained: {
      title: 'Evolution CP Formula',
      details: 'Since IVs and Level are strictly preserved through evolution, the evolved CP is calculated by substituting the evolved species\' higher base stats into the standard CP formula at the same level.',
      mathSnippet: 'CP_Evolved = Floor( (BaseAtk_Evolved + IvAtk) × √(BaseDef_Evolved + IvDef) × √(BaseSta_Evolved + IvSta) × CPM² / 10 )'
    },
    faqs: [
      { question: 'Do IVs change when evolving a Pokémon?', answer: 'No! Individual Values (IVs) and the Pokémon\'s level remain 100% identical upon evolution. Only the base stats change to match the evolved form.' },
      { question: 'How can I predict whether an evolved Pokémon will stay under Great League 1500 CP?', answer: 'Input your base Pokémon\'s current level and IV appraisal into this calculator. It computes the exact post-evolution CP so you can verify it stays at or below 1,500 CP before spending candy.' },
      { question: 'Why do different evolution stages have different CP multiplier ranges?', answer: 'CP multipliers reflect the ratio of the evolved species\' base stats to the pre-evolved base stats. High base stat jumps (like Magikarp to Gyarados ~10x) produce much larger CP multipliers than single-stage evolutions.' },
      { question: 'Does powering up before or after evolution change the total stardust or candy cost?', answer: 'No. The stardust and candy costs to reach any given level are completely identical whether you power up before or after evolving.' }
    ],
    proTips: [
      'Check if your evolved Pokémon will stay under 1,500 CP before evolving for Great League PvP!'
    ],
    relatedToolIds: ['pokemon-go-cp-calculator', 'pokemon-go-pvp-calculator', 'pokemon-go-candy-calculator']
  },

  // 41. Pokémon GO Level Calculator
  {
    id: 'pokemon-go-level-calculator',
    slug: 'pokemon-go-level-calculator',
    name: 'Pokémon GO Level & Arc Step Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Layers',
    shortDescription: 'Determine exact Pokémon level from arc stardust cost and compute power-up milestones to Level 50.',
    description: 'Find your Pokémon\'s exact half-level (Level 1.0 to 50.0) by matching its power-up stardust cost. Calculates total button taps, CPM multiplier increases, and effective combat stat growth.',
    badge: 'Utility',
    rating: 4.93,
    reviewsCount: 2670,
    userCount: '95k+ trainers',
    featured: false,
    tags: ['pokemon go', 'level calculator', 'arc position', 'power up steps', 'cpm', 'stardust cost'],
    seoTitle: 'Pokémon GO Level Calculator – Arc Stardust & Level Finder',
    metaDescription: 'Find Pokémon GO level from power-up stardust costs and calculate required half-level power-up steps to reach Level 40 and Level 50.',
    h1: 'Pokémon GO Level Finder & Power-Up Step Calculator',
    canonicalPath: '/tools/pokemon-go-level-calculator',
    howToGuide: {
      overview: 'Identify exact Pokémon level from its power-up button stardust cost and plan leveling steps.',
      steps: [
        { title: 'Choose Variant', description: 'Select Regular, Lucky, Shadow, or Purified.' },
        { title: 'Input Current Level or Stardust Cost', description: 'Use the arc check dropdown to find your level bracket.' },
        { title: 'Set Target Level', description: 'Choose Level 30, 40, or 50 to see exact steps, candies, and stardust.' }
      ]
    },
    formulaExplained: {
      title: 'Level & CPM Relationship',
      details: 'Each power-up advances the Pokémon by 0.5 levels. Between Level 1 and 30, CPM grows rapidly (~0.01 per level). Beyond Level 30, diminishing returns reduce CPM growth to ~0.004 per level.',
      mathSnippet: 'Level_Target = Level_Start + (PowerUp_Taps × 0.5)'
    },
    faqs: [
      { question: 'Why is Level 30 considered the soft cap?', answer: 'Power-ups past Level 30 grant half the stat bonus per power-up (CPM increments slow from ~0.01 to ~0.004) while stardust costs double, making Level 30 the most cost-effective raid threshold.' },
      { question: 'How can I tell what level my Pokémon is without third-party screen overlays?', answer: 'Look at the power-up button\'s Stardust requirement. Stardust costs strictly map to 2-level bands (e.g. 2,500 dust = Level 19.0 to 20.5; 5,000 dust = Level 29.0 to 30.5).' },
      { question: 'How many power-up taps are required between levels?', answer: 'Each power-up button tap adds exactly 0.5 levels. Upgrading a raid catch from Level 20 to Level 40 requires exactly 40 individual power-up taps.' },
      { question: 'What is Level 51 and how is it unlocked?', answer: 'Level 51 is unlocked by earning Best Buddy status (300 buddy hearts) with your Pokémon and keeping it assigned as your active walking buddy, which temporarily grants a +1.0 level CP boost.' }
    ],
    proTips: [
      'Powering up Pokémon from Level 30 to 40 costs 150k dust for only ~10% more damage output.'
    ],
    relatedToolIds: ['pokemon-go-stardust-calculator', 'pokemon-go-power-up-cost-calculator', 'pokemon-go-candy-calculator']
  },

  // 42. Pokémon GO Stardust Calculator
  {
    id: 'pokemon-go-stardust-calculator',
    slug: 'pokemon-go-stardust-calculator',
    name: 'Pokémon GO Stardust & Raid Team Budget Planner',
    gameId: 'pokemongo',
    categoryId: 'planners',
    icon: 'Sparkles',
    shortDescription: 'Plan total stardust and second-move budgets across multiple Pokémon with Lucky & Shadow modifiers.',
    description: 'Comprehensive stardust budgeting tool. Build a queue of multiple Pokémon across Lucky (50% off), Shadow (+20% cost), and Purified statuses with 2nd charged attack costs and catch grinding estimators with Star Piece active.',
    badge: 'Planner',
    rating: 4.96,
    reviewsCount: 3410,
    userCount: '120k+ trainers',
    featured: true,
    tags: ['pokemon go', 'stardust calculator', 'stardust planner', 'lucky pokemon', 'shadow pokemon', 'second move'],
    seoTitle: 'Pokémon GO Stardust Calculator – Team Budget & Farming Planner',
    metaDescription: 'Calculate total Stardust required for multiple Pokémon power-ups, second charged attacks, Lucky 50% discounts, and Star Piece farming requirements.',
    h1: 'Pokémon GO Stardust Budget Planner & Multi-Pokémon Calculator',
    canonicalPath: '/tools/pokemon-go-stardust-calculator',
    howToGuide: {
      overview: 'Manage your stardust budget for an entire raid party or 3-man Great League team.',
      steps: [
        { title: 'Add Pokémon to Queue', description: 'Enter Pokémon name, starting level, target level, and variant.' },
        { title: 'Toggle 2nd Charged Move', description: 'Include 10k, 50k, 75k, or 100k stardust second attack unlocks.' },
        { title: 'Check Farming Requirements', description: 'See how many wild catches with or without Star Piece are needed to fund your team.' }
      ]
    },
    formulaExplained: {
      title: 'Stardust Investment Formulas',
      details: '• Standard: Sum of step costs from POWER_UP_COSTS table\n• Lucky: Total_Dust × 0.50 (50% Discount)\n• Shadow: Total_Dust × 1.20 (+20% Premium)\n• Purified: Total_Dust × 0.90 (10% Discount)',
      mathSnippet: 'Grand_Total = Σ(PowerUp_Dust) + Σ(SecondMove_Dust)'
    },
    faqs: [
      { question: 'How much stardust does it take to max a Pokémon from Level 1 to 50?', answer: 'A regular Pokémon requires exactly 475,000 Stardust and 296 XL Candy. A Lucky Pokémon costs only 237,500 Stardust.' },
      { question: 'How do Shadow and Purified variants affect total power-up costs?', answer: 'Shadow Pokémon carry a 20% surcharge on all stardust and candy costs (1.20x multiplier), while Purified Pokémon receive a 10% discount on stardust and candy (0.90x multiplier).' },
      { question: 'What are the Stardust costs for unlocking a second charged attack?', answer: 'Second charged moves cost 10,000 dust (1km buddy starters/commons), 50,000 dust (3km/5km standard species), 75,000 dust (rare/pseudo-legendaries), or 100,000 dust (Legendary and Mythical Pokémon).' },
      { question: 'How many wild catches are needed to earn 500,000 Stardust?', answer: 'At the base non-boosted rate of 100 dust per first-stage catch, 500,000 dust requires 5,000 catches. With an active Star Piece (+50% bonus), that requirement drops to ~3,334 catches.' }
    ],
    proTips: [
      'Save high-stardust evolutions and catches for 3x Catch Stardust Community Days with an active Star Piece!'
    ],
    relatedToolIds: ['pokemon-go-power-up-cost-calculator', 'pokemon-go-level-calculator', 'pokemon-go-candy-calculator']
  },

  // 43. Pokémon GO Candy Calculator
  {
    id: 'pokemon-go-candy-calculator',
    slug: 'pokemon-go-candy-calculator',
    name: 'Pokémon GO Candy & XL Walking Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Box',
    shortDescription: 'Convert Regular Candy to XL (100:1), calculate transfer gains, and compute Buddy walking distance.',
    description: 'Calculate total Regular Candy to XL Candy conversions, transfer spotlight hour gains, and buddy walking distances (with Poffin half-distance modifiers) to reach the 296 XL Candy threshold for Level 50.',
    badge: 'Optimizer',
    rating: 4.94,
    reviewsCount: 2850,
    userCount: '98k+ trainers',
    featured: false,
    tags: ['pokemon go', 'candy calculator', 'xl candy', 'candy conversion', 'buddy distance', 'poffin'],
    seoTitle: 'Pokémon GO Candy & XL Calculator – Conversion & Buddy Distance',
    metaDescription: 'Convert 100 Regular Candies to 1 XL Candy, optimize 2x transfer events, and calculate exact Buddy walking distance for Level 50 maxing.',
    h1: 'Pokémon GO Candy & Candy XL Conversion & Walking Calculator',
    canonicalPath: '/tools/pokemon-go-candy-calculator',
    howToGuide: {
      overview: 'Plan candy acquisition through inventory transfers, 100:1 XL conversions, and buddy walking.',
      steps: [
        { title: 'Input Current Candies', description: 'Enter current Regular Candy and XL Candy inventory.' },
        { title: 'Add Transfer Storage', description: 'Enter extra Pokémon to transfer with optional 2x spotlight hour event bonus.' },
        { title: 'Calculate Walking Plan', description: 'Select 1km, 3km, 5km, or 20km buddy distance with Poffin excited mood.' }
      ]
    },
    formulaExplained: {
      title: 'Candy Conversion & Walking Formula',
      details: '• 100 Regular Candies = 1 Candy XL\n• At Level 31+ Buddy Pokémon, the drop rate for XL Candy per completed walk cycle is ~75%.\n• Total Km = (XL_Needed / 0.75) × Effective_Km_Per_Cycle',
      mathSnippet: 'XL_Total = Current_XL + Floor(Total_Candy / 100)'
    },
    faqs: [
      { question: 'When should I convert Regular Candy to XL Candy?', answer: 'Only convert when you have excess thousands of candies for non-legendary Pokémon, as the 100:1 ratio is expensive.' },
      { question: 'How many XL Candies are required to max a Pokémon from Level 40 to 50?', answer: 'Standard and Lucky Pokémon require exactly 296 Candy XL to reach Level 50. Shadow Pokémon require 360 Candy XL, while Purified Pokémon require 272 Candy XL.' },
      { question: 'What buddy level yields the highest XL Candy drop rate?', answer: 'Walking a buddy Pokémon powered up to Level 31 or higher maximizes the Candy XL drop chance to approximately 75% per completed distance cycle.' },
      { question: 'How does a Poffin affect walking for XL Candy?', answer: 'Feeding your buddy a Poffin halves the required walking distance per candy cycle (e.g., 5km drops to 2.5km, 20km drops to 10km) and doubles total daily hearts.' }
    ],
    proTips: [
      'Level up your Mega Pokémon to Mega Level 3 to gain +2 bonus Regular Candies and a high chance of Candy XL on every matching catch!'
    ],
    relatedToolIds: ['pokemon-go-stardust-calculator', 'pokemon-go-power-up-cost-calculator', 'pokemon-go-level-calculator']
  },

  // 44. Pokémon GO Power-Up Cost Calculator
  {
    id: 'pokemon-go-power-up-cost-calculator',
    slug: 'pokemon-go-power-up-cost-calculator',
    name: 'Pokémon GO Power-Up Cost & Step Matrix',
    gameId: 'pokemongo',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription: 'Detailed step-by-step cost table from any level to target level with Lucky, Shadow, and Purified rates.',
    description: 'View the complete power-up ledger from Level 1.0 to Level 50.0. Break down exact Stardust, Regular Candy, and XL Candy per half-level step with quick preset shortcuts for Raid catches (Level 20/25) to Level 40/50.',
    badge: 'Matrix',
    rating: 4.97,
    reviewsCount: 3620,
    userCount: '130k+ trainers',
    featured: false,
    tags: ['pokemon go', 'power up cost calculator', 'power up table', 'stardust matrix', 'xl candy cost'],
    seoTitle: 'Pokémon GO Power-Up Cost Calculator – Step-by-Step Ledger',
    metaDescription: 'Complete step-by-step Pokémon GO power-up cost matrix for Levels 1 to 50 with Lucky, Shadow, and Purified multipliers.',
    h1: 'Pokémon GO Power-Up Cost & Level Step Matrix Calculator',
    canonicalPath: '/tools/pokemon-go-power-up-cost-calculator',
    howToGuide: {
      overview: 'Inspect the full ledger of stardust and candy per half-level step.',
      steps: [
        { title: 'Select Variant', description: 'Choose Regular, Lucky, Shadow, or Purified.' },
        { title: 'Use Quick Presets or Sliders', description: 'Pick Raid Level 20 → 40, Boosted 25 → 50, or custom sliders.' },
        { title: 'Review Ledger Table', description: 'Inspect the detailed scrollable table showing every half-level cost.' }
      ]
    },
    formulaExplained: {
      title: 'Power-Up Step Cost Mechanics',
      details: 'Power-up costs increase in tiers every 2 full levels. Tiers range from 200 dust / 1 candy (Lvl 1-2.5) up to 15,000 dust / 20 XL candy (Lvl 49.5-50.0).',
      mathSnippet: 'Total_Cost = Σ Step_Costs(Level_Start ... Level_End)'
    },
    faqs: [
      { question: 'How much cheaper are Lucky Pokémon to power up?', answer: 'Lucky Pokémon require exactly 50% less Stardust across all levels 1 through 50 (Candy and XL Candy requirements remain normal).' },
      { question: 'What are the standard costs to power up a Raid catch from Level 20 to 40?', answer: 'Powering a normal Pokémon from Level 20 to Level 40 costs 225,000 Stardust and 248 Regular Candies across 40 power-up taps.' },
      { question: 'What are the costs to power up from Level 40 to Level 50?', answer: 'Pushing from Level 40 to 50 costs 250,000 Stardust and 296 Candy XL for regular Pokémon (or 300,000 Stardust and 360 XL Candies for Shadow Pokémon).' },
      { question: 'Why do stardust costs stay flat for 4 power-ups then increase?', answer: 'Niantic groups power-up costs into two-level brackets (4 half-level taps per bracket). For example, Levels 25.0, 25.5, 26.0, and 26.5 all cost 4,000 dust and 3 candies each.' }
    ],
    proTips: [
      'Trading with a Lucky Friend guarantees both traded Pokémon become Lucky with 12/12/12 minimum IVs and half stardust costs.'
    ],
    relatedToolIds: ['pokemon-go-stardust-calculator', 'pokemon-go-candy-calculator', 'pokemon-go-level-calculator']
  },

  // 45. Pokémon GO Raid Damage Calculator
  {
    id: 'pokemon-go-raid-damage-calculator',
    slug: 'pokemon-go-raid-damage-calculator',
    name: 'Pokémon GO Raid Boss Damage & TTW Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Simulate Raid Boss TTW (Time-To-Win), lobby DPS, Weather Boost, Best Friend buffs, and party size.',
    description: 'Realistic raid battle simulator across Tier 1, Tier 3, Tier 5 Legendary, Mega, and Elite Raids. Computes total team DPS output, Time-To-Win (TTW), solo viability, and minimum required trainer count.',
    badge: 'Raids',
    rating: 4.96,
    reviewsCount: 3940,
    userCount: '142k+ trainers',
    featured: true,
    tags: ['pokemon go', 'raid calculator', 'raid damage', 'time to win', 'solo raid', 'legendary raid'],
    seoTitle: 'Pokémon GO Raid Damage Calculator – TTW & Solo Difficulty',
    metaDescription: 'Simulate Pokémon GO raid boss damage, Time-To-Win (TTW), weather boosts, Best Friend attack bonuses, and minimum party size.',
    h1: 'Pokémon GO Raid Boss Damage & Time-To-Win Simulator',
    canonicalPath: '/tools/pokemon-go-raid-damage-calculator',
    howToGuide: {
      overview: 'Simulate whether your lobby has enough firepower to defeat a Tier 5 Legendary or Mega Boss before the timer expires.',
      steps: [
        { title: 'Select Raid Boss Tier', description: 'Choose Tier 1, Tier 3, Tier 5 (15k HP), Mega (22.5k HP), or Elite Raid.' },
        { title: 'Set Party Size & DPS', description: 'Input number of trainers and their average counter DPS.' },
        { title: 'Enable Combat Buffs', description: 'Toggle Weather Boost (+20%), Mega boost (+10%), and Best Friend (+10%) damage.' }
      ]
    },
    formulaExplained: {
      title: 'Time-To-Win Equation',
      details: '• Team_DPS = Single_Trainer_DPS × Multipliers × Trainer_Count\n• TTW = Boss_HP / Team_DPS\n• If TTW ≤ Boss_Time_Limit (180s or 300s), the raid is victorious.',
      mathSnippet: 'TTW = Boss_HP / (DPS × Boosts × Trainers)'
    },
    faqs: [
      { question: 'Can Tier 5 Legendary Raids be soloed?', answer: 'Certain Tier 5 bosses with double weaknesses (e.g. Rayquaza vs Ice, Kartana vs Fire, Guzzlord vs Fairy) can be soloed with maxed Level 50 shadow/mega counters and weather boost.' },
      { question: 'How much does Weather Boost increase raid move damage?', answer: 'Matching in-game weather provides a 1.20x (20%) damage increase to all fast and charged moves corresponding to the boosted type.' },
      { question: 'How do Mega Evolution buffs work in raid lobbies?', answer: 'Having an active Mega Pokémon on the field grants a 10% attack bonus to all other trainers in the lobby, or a 30% attack bonus to attacks matching the Mega Pokémon\'s typing.' },
      { question: 'What is Time-To-Win (TTW) and how does it determine victory?', answer: 'Time-To-Win equals the boss\'s HP pool divided by total team DPS. If TTW is less than or equal to the raid timer (300s for T5/Mega, 180s for T1/T3), the party wins.' }
    ],
    proTips: [
      'Always coordinate with Best Friends for an automatic +10% passive attack multiplier in raid lobbies.'
    ],
    relatedToolIds: ['pokemon-go-catch-cp-calculator', 'pokemon-go-cp-calculator', 'pokemon-go-power-up-cost-calculator']
  },

  // 46. Pokémon GO PvP Calculator
  {
    id: 'pokemon-go-pvp-calculator',
    slug: 'pokemon-go-pvp-calculator',
    name: 'Pokémon GO PvP IV & Stat Product Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Trophy',
    shortDescription: 'Find #1 Rank PvP IV spreads and stat products for Great League (1500) and Ultra League (2500).',
    description: 'Optimize your GO Battle League roster. Calculates stat products, max CP under the 1,500 CP and 2,500 CP caps, and evaluates your specific IV spread (e.g. 0/14/13) against the theoretical Rank #1 max bulk spread.',
    badge: 'PvP Meta',
    rating: 4.98,
    reviewsCount: 4520,
    userCount: '160k+ trainers',
    featured: true,
    tags: ['pokemon go', 'pvp calculator', 'great league', 'ultra league', 'stat product', 'pvp ivs', 'go battle league'],
    seoTitle: 'Pokémon GO PvP Calculator – Great & Ultra League Stat Product',
    metaDescription: 'Find optimal PvP IVs (0/15/15) and stat products for Pokémon GO Great League (1500 CP) and Ultra League (2500 CP).',
    h1: 'Pokémon GO PvP IV & Stat Product Optimizer (GBL)',
    canonicalPath: '/tools/pokemon-go-pvp-calculator',
    howToGuide: {
      overview: 'Discover why low Attack IVs make Pokémon significantly stronger in CP-capped leagues.',
      steps: [
        { title: 'Select League', description: 'Choose Great League (1,500 CP), Ultra League (2,500 CP), or Master League.' },
        { title: 'Pick Pokémon Species', description: 'Search and select meta species like Swampert, Lucario, or Umbreon.' },
        { title: 'Compare Stat Product', description: 'Input your appraisal IVs and see how close you are to the #1 Rank build.' }
      ]
    },
    formulaExplained: {
      title: 'PvP Stat Product Formula',
      details: '• Stat_Product = Attack × Defense × HP\n• Because Attack is weighted twice as heavily in the CP formula, a lower Attack IV allows the Pokémon to reach a higher level under the CP cap, resulting in vastly higher bulk (Defense × HP).',
      mathSnippet: 'Stat_Product = (BaseAtk+IvAtk) × (BaseDef+IvDef) × (BaseSta+IvSta) × CPM³'
    },
    faqs: [
      { question: 'Why is 0/15/15 better than 15/15/15 in Great League?', answer: 'Attack raises CP much faster than Defense or HP. Having 0 Attack lets you power up 2 to 4 extra times, gaining massive HP and Defense bulk while staying under 1500 CP.' },
      { question: 'What is Stat Product in Pokémon GO PvP?', answer: 'Stat Product is the multiplication of effective Attack, Defense, and HP (Base + IV multiplied by CPM). Higher stat product directly correlates with higher win rates across competitive matchups.' },
      { question: 'Are low-attack IVs also best in Master League?', answer: 'No. Master League has no CP cap, so maximum stats (15/15/15 100% IVs at Level 50) are strictly optimal for every species.' },
      { question: 'What are Breakpoints and Bulkpoints in GO Battle League?', answer: 'A Breakpoint is the minimum Attack stat needed for a fast move to deal +1 damage per turn against a specific meta opponent. A Bulkpoint is the Defense needed to reduce incoming damage by 1 per turn.' }
    ],
    proTips: [
      'In Master League (no CP cap), the best IV is always 15/15/15 (100% Hundo) at Level 50.'
    ],
    relatedToolIds: ['pokemon-go-cp-calculator', 'pokemon-go-iv-calculator', 'pokemon-go-evolution-cp-calculator']
  },

  // 47. Pokémon GO Catch CP Calculator
  {
    id: 'pokemon-go-catch-cp-calculator',
    slug: 'pokemon-go-catch-cp-calculator',
    name: 'Pokémon GO Catch CP & Catch Rate Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription: 'Check 100% IV Hundo CP ranges for Raid catches (Level 20/25) and calculate single-throw catch probabilities.',
    description: 'Verify 100% IV catch CP values for Raid bosses (Level 20 normal, Level 25 weather boosted), Research breakthroughs (Level 15), and simulate single-throw catch chances with Golden Razz berries, Ultra/Premier balls, and Excellent curveballs.',
    badge: 'Hundo Radar',
    rating: 4.97,
    reviewsCount: 3740,
    userCount: '138k+ trainers',
    featured: true,
    tags: ['pokemon go', 'catch cp calculator', 'hundo cp', 'raid catch cp', 'catch probability', 'golden razz', 'curveball'],
    seoTitle: 'Pokémon GO Catch CP Calculator – Raid Hundo CP & Catch Rates',
    metaDescription: 'Check exact 100% IV Hundo CP ranges for Level 20 & 25 Raid Bosses and calculate single-throw catch probabilities with berries and curveballs.',
    h1: 'Pokémon GO Catch CP Ranges & Catch Probability Simulator',
    canonicalPath: '/tools/pokemon-go-catch-cp-calculator',
    howToGuide: {
      overview: 'Know if your raid boss is a 100% IV Hundo before throwing your first Premier Ball.',
      steps: [
        { title: 'Search Encounter Pokémon', description: 'Choose legendary raid bosses or wild species.' },
        { title: 'Check Encounter CP Table', description: 'Compare the CP on your screen to the Level 20, Level 25 Boosted, and Level 15 ranges.' },
        { title: 'Optimize Catch Rate', description: 'Configure Golden Razz, Ultra/Premier ball, and Excellent curveball to see your percentage.' }
      ]
    },
    formulaExplained: {
      title: 'Niantic Catch Probability Equation',
      details: '• Base Modified Rate: r = 1 - (1 - BaseCapture / (2 × CPM))^Multiplier\n• Multiplier = Ball × Berry × Curve (1.7) × Throw (1.85) × Platinum Medal (1.4)',
      mathSnippet: 'Catch_Rate = 1 - (1 - BCR / 2×CPM)^(Ball × Berry × Curve × Throw × Medal)'
    },
    faqs: [
      { question: 'What does Weather Boost do to raid boss CP?', answer: 'Weather boost increases the raid encounter from Level 20 to Level 25, granting ~500+ higher CP and saving you 31,000 Stardust and 28 Candies.' },
      { question: 'What is the IV floor for Raid and Research encounters?', answer: 'Raid and Research breakthrough encounters enforce a strict 10/10/10 IV floor (minimum 66.7%), meaning only 216 possible IV combinations exist compared to 4,096 in the wild.' },
      { question: 'How can you tell if a raid boss is a 100% IV Hundo on the catch screen?', answer: 'Compare the encounter CP on your screen against the max CP for Level 20 (or Level 25 if weather boosted). If the number matches the maximum value, the boss is guaranteed 15/15/15.' },
      { question: 'How does the "Circle Lock" technique guarantee Excellent throws?', answer: 'Hold the Pokéball until the target circle shrinks to Excellent size, then release without throwing. Wait for the boss to perform its attack animation, and throw during the final third of the animation so the ball connects immediately as the circle locks.' }
    ],
    proTips: [
      'Use the "Circle Lock" trick to consistently land Excellent Curveball throws on legendary raid bosses.'
    ],
    relatedToolIds: ['pokemon-go-raid-damage-calculator', 'pokemon-go-cp-calculator', 'pokemon-go-iv-calculator']
  },

  // ==========================================
  // PALWORLD TOOLS (12 TOOLS)
  // ==========================================

  // 48. Palworld Breeding Calculator
  {
    id: 'palworld-breeding-calculator',
    slug: 'palworld-breeding-calculator',
    name: 'Palworld Breeding Calculator (Parent A + B → Child)',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Heart',
    shortDescription: 'Calculate egg offspring from any two parent Pals using official CombiRank breeding power and unique special combos.',
    description: 'Accurate Palworld breeding calculator supporting standard CombiRank power averaging, 100% verified special unique pairs (e.g., Suzaku + Relaxaurus = Astegon, Penking + Bushi = Anubis), and base stat / work suitability previews.',
    badge: 'Core Tool',
    rating: 4.99,
    reviewsCount: 5120,
    userCount: '185k+ trainers',
    featured: true,
    tags: ['palworld', 'breeding calculator', 'combirank', 'pal breeding', 'special combos', 'anubis breeding', 'egg incubator'],
    seoTitle: 'Palworld Breeding Calculator – Official CombiRank & Special Combos',
    metaDescription: 'Calculate exact Palworld breeding egg offspring from Parent A and B. Includes all verified CombiRanks and special unique breeding recipes.',
    h1: 'Palworld Breeding Calculator (Parent A + B → Child Outcome)',
    canonicalPath: '/tools/palworld-breeding-calculator',
    howToGuide: {
      overview: 'Combine any two Pals in the Breeding Farm with Cake to hatch your desired Pal.',
      steps: [
        { title: 'Select Parent A & Parent B', description: 'Search and pick any male and female Pals in your collection.' },
        { title: 'Check Egg Outcome', description: 'View the resulting Pal offspring, element types, and base work suitabilities.' },
        { title: 'Review Special Combos', description: 'See if your pair triggers a unique fixed recipe override.' }
      ]
    },
    formulaExplained: {
      title: 'Official Palworld CombiRank Formula',
      details: 'Child Breeding Power = Floor((BreedingPower_A + BreedingPower_B + 1) / 2)\nThe resulting egg hatches the Pal with the closest CombiRank to this average, unless a fixed special recipe exists.',
      mathSnippet: 'Child_Power = Floor((Power_A + Power_B + 1) / 2)'
    },
    faqs: [
      { question: 'How does Palworld CombiRank determine the egg offspring?', answer: 'Standard breeding averages both parents\' hidden Breeding Power with Floor((Power_A + Power_B + 1) / 2) and picks the Pal whose CombiRank sits closest to that result.' },
      { question: 'Which pairs bypass the normal CombiRank formula?', answer: 'Hardcoded special recipes override CombiRank math regardless of average power—for example, Suzaku + Relaxaurus always produces Astegon, and Vanwyrm + Anubis always produces Faleris.' },
      { question: 'Do parent genders affect which species hatches from the egg?', answer: 'No. Swapping which Pal is male or female gives the exact same offspring species in every CombiRank and special-combo pairing.' },
      { question: 'What do you need in-game to start breeding two Pals?', answer: 'Assign one male and one female Pal to a Breeding Farm (unlocked at Technology Level 19) with at least one Cake stored inside the farm\'s chest.' }
    ],
    proTips: [
      'Bake Cakes in advance using a Kindling Lv. 4 Pal like Jormuntide Ignis to continuously produce eggs without downtime.'
    ],
    relatedToolIds: ['palworld-reverse-breeding-calculator', 'palworld-breeding-path-finder', 'palworld-iv-calculator']
  },

  // 49. Palworld Reverse Breeding Calculator
  {
    id: 'palworld-reverse-breeding-calculator',
    slug: 'palworld-reverse-breeding-calculator',
    name: 'Palworld Reverse Breeding Calculator (Target Pal → Parents)',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Find all possible parent breeding combinations and special recipes that hatch your target Pal.',
    description: 'Reverse look up every valid parent pair in Palworld that produces your desired Pal. Filter by special unique combinations or standard CombiRank averages to find combinations from Pals you already own.',
    badge: 'Popular',
    rating: 4.98,
    reviewsCount: 4620,
    userCount: '165k+ trainers',
    featured: true,
    tags: ['palworld', 'reverse breeding', 'target pal', 'parent combos', 'breeding recipes', 'anubis parents'],
    seoTitle: 'Palworld Reverse Breeding Calculator – Target Pal to Parent Pairs',
    metaDescription: 'Find all parent combinations that produce any target Pal in Palworld. Includes special unique recipes and CombiRank reverse lookup.',
    h1: 'Palworld Reverse Breeding Calculator (Find Parent Pairs)',
    canonicalPath: '/tools/palworld-reverse-breeding-calculator',
    howToGuide: {
      overview: 'Search for any target Pal to see which parents in your Palbox can breed it.',
      steps: [
        { title: 'Choose Target Goal Pal', description: 'Select Anubis, Jetragon, Shadowbeak, Lyleen, or any target Pal.' },
        { title: 'Inspect Parent Combos', description: 'Browse all valid parent pairs sorted by breeding power.' },
        { title: 'Toggle Special Combos', description: 'Filter exclusively for unique fixed recipes.' }
      ]
    },
    formulaExplained: {
      title: 'Reverse CombiRank Matching',
      details: 'Evaluates all permutations where Floor((Power_A + Power_B + 1)/2) maps closest to the target Pal\'s breeding power, plus all hardcoded special pairs.',
      mathSnippet: 'Find (A, B) such that Closest(Floor((Power_A + Power_B + 1)/2)) = Target'
    },
    faqs: [
      { question: 'Can Legendary Pals like Jetragon or Frostallion be bred from non-legendary parents?', answer: 'No. True Legendaries (Jetragon, Frostallion, Paladius, and Necromus) can only be bred by pairing two of the exact same Legendary species.' },
      { question: 'Why does the reverse breeding list show Elizabee + Paladius for Anubis?', answer: 'Because Elizabee (Power 850) + Paladius (Power 80) averages to Floor((850 + 80 + 1) / 2) = 465, which resolves closest to Anubis (Power 480) among formula-eligible Pals.' },
      { question: 'How does the "Filter: Show Special Pairs" button help?', answer: 'It hides standard CombiRank pairings and displays only fixed special recipes—such as Vanwyrm + Anubis for Faleris or Mossanda + Rayhound for Grizzbolt—so you can spot unique routes immediately.' },
      { question: 'Can variants like Frostallion Noct or Relaxaurus Lux be bred from non-variants?', answer: 'Yes. Element variants use hardcoded special combinations (such as Frostallion + Helzephyr for Frostallion Noct, or Relaxaurus + Sparkit for Relaxaurus Lux) shown directly in reverse lookup.' }
    ],
    proTips: [
      'Catch high-level wild Boss Pals to unlock easier breeding combinations for rare high-tier Pals.'
    ],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-breeding-path-finder', 'palworld-work-speed-calculator']
  },

  // 50. Palworld Breeding Path Finder
  {
    id: 'palworld-breeding-path-finder',
    slug: 'palworld-breeding-path-finder',
    name: 'Palworld Breeding Path & Trait Chain Finder',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'GitMerge',
    shortDescription: 'Find the shortest 1-step and 2-step breeding chains to transfer god passives from early Pals to end-game Pals.',
    description: 'Multi-generational breeding tree finder. Discover the fastest route to bridge passive skills (like Artisan, Swift, Musclehead, or Runner) from early starter Pals (Lamball, Chikipi, Cattiva) all the way to late-game meta Pals.',
    badge: 'Genetic Tree',
    rating: 4.97,
    reviewsCount: 3950,
    userCount: '140k+ trainers',
    featured: true,
    tags: ['palworld', 'breeding path finder', 'trait passing', 'breeding tree', 'god traits', 'breeding chain'],
    seoTitle: 'Palworld Breeding Path Finder – Shortest Breeding Chains & Trees',
    metaDescription: 'Find multi-step breeding paths to transfer passive traits from starter Pals to end-game meta Pals in Palworld.',
    h1: 'Palworld Breeding Path & Trait Tree Finder',
    canonicalPath: '/tools/palworld-breeding-path-finder',
    howToGuide: {
      overview: 'Route genetic passives across multiple generations to breed perfect endgame Pals.',
      steps: [
        { title: 'Select Starting Pal', description: 'Choose your starter Pal that holds good passive traits.' },
        { title: 'Select Target Goal Pal', description: 'Choose the final Pal you want to hatch with those traits.' },
        { title: 'Follow the Breeding Chain', description: 'View step-by-step intermediate pairings to reach the goal.' }
      ]
    },
    formulaExplained: {
      title: 'Multi-Step Breeding Graph',
      details: 'Traverses the Palworld breeding graph using breadth-first search (BFS) to find optimal 1-step and 2-step CombiRank transitions.',
      mathSnippet: 'Path = StartPal → [IntermediatePal] → GoalPal'
    },
    faqs: [
      { question: 'How many steps does the Palworld Breeding Path Finder search?', answer: 'It evaluates both direct 1-step pairings (Start Pal + Mate = Goal Pal) and 2-step breeding chains (Start Pal + Mate 1 → Intermediate Pal + Mate 2 → Goal Pal), deduplicating symmetric pairs.' },
      { question: 'Why do some starter-to-boss pairings have no 1-step route?', answer: 'Low-power endgame Pals (like Anubis at Power 480) are too far from high-power starters (like Lamball at Power 3,050) for a single average to land nearby, requiring a mid-power intermediate species first.' },
      { question: 'Can I still transfer passive skills across a 2-step breeding chain?', answer: 'Yes. Keep only the desired passives on your starting Pal and mates at each step; offspring inherit up to 4 passive skills from both parents\' combined pool.' },
      { question: 'Does the path finder include Special Unique Combinations?', answer: 'Yes. Both steps call the same breeding resolver, so special recipes like Rayhound + Mossanda → Grizzbolt automatically appear as valid final or intermediate steps.' }
    ],
    proTips: [
      'Breed parents that only possess the exact 4 desired passives (and zero unwanted passives) for the highest chance of a 4-passive clean roll.'
    ],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-reverse-breeding-calculator', 'palworld-iv-calculator']
  },

  // 51. Palworld IV / Stats Calculator
  {
    id: 'palworld-iv-calculator',
    slug: 'palworld-iv-calculator',
    name: 'Palworld IV & Genetic Talent Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Calculate hidden 0% to 30% IV talent bonuses for HP, Attack, and Defense after subtracting passive buffs.',
    description: 'Calculate your Pal\'s hidden Individual Values (IVs / Talents) ranging from +0% to +30% across HP, Attack, and Defense. Accurately isolates passive skills (Musclehead, Ferocious, Burly Body, Legend) and Statue of Power soul upgrades.',
    badge: 'Genetics',
    rating: 4.96,
    reviewsCount: 3820,
    userCount: '135k+ trainers',
    featured: false,
    tags: ['palworld', 'iv calculator', 'talents', 'stat calculator', 'musclehead', 'ferocious', 'pal souls'],
    seoTitle: 'Palworld IV Calculator – 0% to 30% Genetic Talent Evaluator',
    metaDescription: 'Calculate exact Palworld IV talent percentages (+0% to +30%) for HP, Attack, and Defense after passive skill and statue soul deductions.',
    h1: 'Palworld IV & Genetic Talent Calculator',
    canonicalPath: '/tools/palworld-iv-calculator',
    howToGuide: {
      overview: 'Evaluate whether your hatched or captured Pal has god-tier 30/30/30 IVs.',
      steps: [
        { title: 'Select Pal & Level', description: 'Choose your Pal species and input its current level.' },
        { title: 'Input In-Game Stats', description: 'Enter HP, Attack, and Defense shown on your summary screen.' },
        { title: 'Select Passives & Souls', description: 'Select any active passive skills and Statue of Power soul upgrades to isolate raw IV talents.' }
      ]
    },
    formulaExplained: {
      title: 'Palworld Stat Scaling & IV Formula',
      details: 'Stat = (Base_Stat × Level_Scaling × (1 + IV_Talent / 100)) × Passive_Multipliers × Soul_Multiplier × Condensation_Multiplier',
      mathSnippet: 'IV% = (Raw_Stat / (Base × Scaling) - 1) × 100'
    },
    faqs: [
      { question: 'What is the maximum IV roll in Palworld?', answer: 'Palworld IVs score from 0 to 100 on the Ability Glasses (corresponding to +0% to +30% bonus HP, Attack, and Defense), making 100/100/100 (+30%/+30%/+30%) a perfect God Roll.' },
      { question: 'How do Passives and Statue of Power Souls interact in the IV formula?', answer: 'Passives and Statue of Power Soul ranks (0–20, +3% per rank up to +60%) are summed into a single multiplier bucket per stat, while Condensation (0–4 stars, +5% per star) multiplies separately.' },
      { question: 'Why does the calculator warn about an out-of-range IV?', answer: 'Valid Palworld IVs always fall between 0 and 100 (0%–30%). An out-of-range score means your entered Level, Condensation stars, Passive traits, or Soul ranks do not match your Pal in-game.' },
      { question: 'At what level is the IV calculation most precise?', answer: 'Higher levels (Lv. 30–80) give much clearer IV precision because small in-game stat rounding differences shrink relative to the larger level-scaled numbers.' }
    ],
    proTips: [
      'Breeding two parents with 30% IVs gives the highest probability of hatching 30% IV offspring.'
    ],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-damage-calculator', 'palworld-condensation-calculator']
  },

  // 52. Palworld Damage Calculator
  {
    id: 'palworld-damage-calculator',
    slug: 'palworld-damage-calculator',
    name: 'Palworld Combat & Active Skill Damage Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Simulate combat damage incorporating STAB, 2x elemental weaknesses, mounted buffs, and headshots.',
    description: 'Realistic Palworld combat and raid damage simulator. Computes damage output for player weapons and Pal active skills factoring in elemental advantages (2.0x super effective / 0.5x resisted), STAB same-type bonuses (+20%), mount elemental infusions (+50%), and critical headshots.',
    badge: 'Combat Math',
    rating: 4.95,
    reviewsCount: 3410,
    userCount: '125k+ trainers',
    featured: false,
    tags: ['palworld', 'damage calculator', 'combat damage', 'active skill power', 'elemental weakness', 'headshot damage'],
    seoTitle: 'Palworld Damage Calculator – Active Skills, Elements & Headshots',
    metaDescription: 'Calculate Palworld combat damage for weapons and Pal active skills with STAB, elemental weaknesses, mounted infusions, and critical hits.',
    h1: 'Palworld Combat & Active Skill Damage Simulator',
    canonicalPath: '/tools/palworld-damage-calculator',
    howToGuide: {
      overview: 'Calculate how much damage your team deals to Alpha Bosses and Tower Leaders.',
      steps: [
        { title: 'Input Attack & Skill Power', description: 'Enter your Pal or Player total Attack and the Active Skill Power (e.g., 140).' },
        { title: 'Set Target Defense', description: 'Input target boss defense.' },
        { title: 'Toggle Combat Buffs', description: 'Enable 2x elemental advantage, STAB (+20%), Mount Infusion (+50%), and Headshot multipliers.' }
      ]
    },
    formulaExplained: {
      title: 'Palworld Damage Calculation',
      details: 'Damage = (Attacker_Atk × Skill_Power / Target_Def) × 0.5 × Element_Multiplier × STAB × Mount_Bonus × Crit × Headshot',
      mathSnippet: 'DMG = (Atk × Power / Def) × 0.5 × Multipliers'
    },
    faqs: [
      { question: 'What elements counter what in Palworld?', answer: 'Fire counters Grass and Ice; Grass counters Ground; Ground counters Electric; Electric counters Water; Water counters Fire; Dragon counters Dark; and Dark counters Neutral.' },
      { question: 'How much bonus does STAB add to Pal active skills?', answer: 'Same-Type Attack Bonus (STAB) adds a 1.2x (+20%) multiplier whenever the attacking Pal uses an active skill matching one of its own elements.' },
      { question: 'Why is this Palworld Damage Calculator marked as an estimate?', answer: 'Actual hits vary with level difference scaling, world damage difficulty settings, multi-tick active skill hits, and partner skills, so this formula models a single-hit baseline estimate.' },
      { question: 'How much does a Critical Hit multiply active skill damage?', answer: 'Toggling Critical Hit applies a 2.0x multiplier on top of elemental effectiveness (2.0x / 1.0x / 0.5x) and STAB (1.2x).' }
    ],
    proTips: [
      'Riding an elemental mount Pal converts your player weapon damage into elemental damage and boosts it by +50%.'
    ],
    relatedToolIds: ['palworld-iv-calculator', 'palworld-capture-calculator', 'palworld-work-speed-calculator']
  },

  // 53. Palworld Capture Chance Calculator
  {
    id: 'palworld-capture-calculator',
    slug: 'palworld-capture-calculator',
    name: 'Palworld Capture Chance & Sphere Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription: 'Calculate exact capture odds with Pal Sphere tiers, low HP scaling, status ailments, and Lifmunk Effigies.',
    description: 'Accurate Pal Sphere capture probability simulator. Calculates single-throw capture rates and cumulative throw requirements based on target remaining HP %, Pal Sphere power (Pal, Mega, Giga, Hyper, Ultra, Legendary, Ultimate), Lifmunk Effigy statue levels (0–10), status conditions (Frozen, Shocked, Asleep), and Back Attacks.',
    badge: 'Capture',
    rating: 4.97,
    reviewsCount: 4210,
    userCount: '150k+ trainers',
    featured: true,
    tags: ['palworld', 'capture calculator', 'catch rate', 'pal spheres', 'legendary sphere', 'lifmunk effigy', 'back attack'],
    seoTitle: 'Palworld Capture Chance Calculator – Pal Sphere & Catch Rate Math',
    metaDescription: 'Calculate exact Palworld capture probability for Pal Spheres with target HP %, Lifmunk statue bonuses, status effects, and back attacks.',
    h1: 'Palworld Capture Probability & Sphere Calculator',
    canonicalPath: '/tools/palworld-capture-calculator',
    howToGuide: {
      overview: 'Maximize your capture odds before wasting high-tier Legendary Spheres.',
      steps: [
        { title: 'Select Pal Sphere Tier', description: 'Choose Pal, Mega, Giga, Hyper, Ultra, Legendary, or Ultimate Sphere.' },
        { title: 'Set Target HP & Boss Tier', description: 'Adjust remaining target HP slider and boss difficulty.' },
        { title: 'Enable Catch Modifiers', description: 'Set your Lifmunk Effigy level (0–10), status effect, and Back Attack bonus.' }
      ]
    },
    formulaExplained: {
      title: 'Palworld Capture Formula',
      details: 'Catch_Rate = Base_Rate × Sphere_Power × (1 + (Max_HP - Current_HP)/Max_HP × 2.5) × Effigy_Buff × Status_Buff × Back_Bonus',
      mathSnippet: 'Rate = Base × Sphere × HP_Factor × Effigy × Status × Back'
    },
    faqs: [
      { question: 'Do Lifmunk Effigies increase capture chance?', answer: 'Yes. Upgrading Capture Power at the Statue of Power adds +0.5 Capture Power per rank up to Rank 15 (+7.5 bonus Capture Power added to your Pal Sphere).' },
      { question: 'How many Pal Sphere tiers does the calculator support?', answer: 'All 10 tiers from Pal Sphere (Power 7, Lv. 2) through Mega (14), Giga (20), Hyper (27), Ultra (33), Legendary (38), Ultimate (44), Exotic (50), Prismatic (58), and Sovereign Sphere (64, Lv. 68).' },
      { question: 'Which status ailment gives the highest capture boost?', answer: 'Sleep provides the highest status multiplier (1.35x), followed closely by Frozen and Shocked (1.30x each), and Burn or Poison (1.15x).' },
      { question: 'How is "Spheres for ~95% catch" calculated?', answer: 'From single-throw probability p, cumulative fail chance after n throws is (1 − p)^n, so the calculator solves Ceil(ln(0.05) / ln(1 − p)) spheres.' }
    ],
    proTips: [
      'Sneaking behind an Alpha Boss or legendary Pal grants an automatic +25% Back Attack capture bonus.'
    ],
    relatedToolIds: ['palworld-damage-calculator', 'palworld-crafting-calculator', 'palworld-tech-point-calculator']
  },

  // 54. Palworld Work Speed Calculator
  {
    id: 'palworld-work-speed-calculator',
    slug: 'palworld-work-speed-calculator',
    name: 'Palworld Work Speed & Crafting Duration Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Wrench',
    shortDescription: 'Calculate max work speed with Artisan (+50%), Work Slave (+30%), Serious (+20%), and Statue Souls.',
    description: 'Work speed optimization tool. Calculate total character work speed and task completion seconds across Handiwork, Mining, Kindling, and Crafting with the "God Worker" passive trait combination (Artisan + Work Slave + Serious + Conceited = +110%) and Statue of Power soul upgrades.',
    badge: 'God Worker',
    rating: 4.96,
    reviewsCount: 3780,
    userCount: '130k+ trainers',
    featured: false,
    tags: ['palworld', 'work speed calculator', 'artisan', 'work slave', 'serious', 'handiwork', 'anubis work speed'],
    seoTitle: 'Palworld Work Speed Calculator – Artisan & Crafting Speed Math',
    metaDescription: 'Calculate maximum Palworld Work Speed with Artisan, Work Slave, Serious, Conceited passives, and Statue of Power souls.',
    h1: 'Palworld Work Speed & Crafting Time Calculator',
    canonicalPath: '/tools/palworld-work-speed-calculator',
    howToGuide: {
      overview: 'Build the ultimate crafting Pal and calculate real-time production durations.',
      steps: [
        { title: 'Set Work Suitability Level', description: 'Choose Handiwork or Mining Lv. 1 to Lv. 5.' },
        { title: 'Select Work Passives', description: 'Toggle Artisan (+50%), Work Slave (+30%), Serious (+20%), and Conceited (+10%).' },
        { title: 'View Crafting Time', description: 'See effective units/sec and exact seconds to complete crafting jobs.' }
      ]
    },
    formulaExplained: {
      title: 'Work Speed & Suitability Scaling',
      details: '• Work Speed = Base × (1 + Passive_Bonuses + Soul_Bonuses)\n• Suitability Speed Multiplier = 3^(Suitability_Level - 1)\n• Completion Time = Task_Work_Units / Effective_Rate_Per_Second',
      mathSnippet: 'Rate = (WorkSpeed / 100) × 3^(Level - 1) × 2.5'
    },
    faqs: [
      { question: 'What is the highest possible Handiwork level in Palworld?', answer: 'Anubis starts with Base Handiwork Lv. 4 (240 base work speed) and reaches Lv. 5 (400 base work speed) at 4-star Pal Essence Condensation, or higher with Applied Technique manuals up to cap Lv. 10 (2,000).' },
      { question: 'What is the strongest 4-passive Work Speed combination?', answer: 'Combining Demon\'s Hand (+90%), Remarkable Craftsmanship (+75%), Artisan (+50%), and Serious (+20%) yields +235% passive speed (3.35x multiplier).' },
      { question: 'Do Passives and Statue of Power Souls stack additively or multiplicatively?', answer: 'Passives sum into one bucket (e.g., +235% = 3.35x) and Statue of Power Souls (0–20 ranks, up to +60% = 1.60x) form a separate multiplier bucket, giving up to 3.35 × 1.60 = 5.36x total.' },
      { question: 'How do Base Work Speed numbers convert into crafting duration?', answer: 'Effective output rate equals Final Work Speed ÷ 100 units per second, so dividing a recipe\'s total Work Units by that rate gives the exact completion time.' }
    ],
    proTips: [
      'Feed your base workers Salads (+30% Work Speed for 10 minutes) for a huge passive production boost.'
    ],
    relatedToolIds: ['palworld-base-team-calculator', 'palworld-crafting-calculator', 'palworld-material-calculator']
  },

  // 55. Palworld Base Team Calculator
  {
    id: 'palworld-base-team-calculator',
    slug: 'palworld-base-team-calculator',
    name: 'Palworld Base Team & Worker Suitability Calculator',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'Users',
    shortDescription: 'Optimize your 15 to 20 Pal base roster to ensure max-tier coverage across all base work skills.',
    description: 'Base roster planner for Palworld. Build and balance your automated working team across 15–20 Pal base slots to ensure maximum tier coverage for Mining Lv. 4 (Astegon), Handiwork Lv. 4 (Anubis), Kindling Lv. 4 (Jormuntide Ignis), and Watering Lv. 4 (Jormuntide).',
    badge: 'Base Meta',
    rating: 4.97,
    reviewsCount: 4120,
    userCount: '145k+ trainers',
    featured: true,
    tags: ['palworld', 'base team calculator', 'base optimizer', 'anubis base', 'jormuntide ignis', 'mining base', 'automated base'],
    seoTitle: 'Palworld Base Team Calculator – 15-20 Worker Roster Optimizer',
    metaDescription: 'Optimize your 15 to 20 Pal base working roster in Palworld to ensure max coverage across Mining, Kindling, Watering, and Handiwork.',
    h1: 'Palworld Base Team & Worker Suitability Optimizer',
    canonicalPath: '/tools/palworld-base-team-calculator',
    howToGuide: {
      overview: 'Create a fully automated base that never runs out of ingots, cakes, or electricity.',
      steps: [
        { title: 'Set Base Capacity', description: 'Choose 15 Pals (Base Lv. 15) or 20 Pals (Base Lv. 20).' },
        { title: 'Assign Worker Pals', description: 'Add S-tier pals like Anubis, Jormuntide Ignis, Astegon, and Lyleen.' },
        { title: 'Check Skill Coverage', description: 'Ensure all 10 work suitabilities have high-tier active worker coverage.' }
      ]
    },
    formulaExplained: {
      title: 'Base Coverage Matrix',
      details: 'Aggregates all 10 work suitabilities across your assigned roster, highlighting peak skill levels and missing production capabilities.',
      mathSnippet: 'Max_Coverage = Max(Suitabilities across Assigned Pals)'
    },
    faqs: [
      { question: 'Which Pals are best for a dedicated mining base?', answer: 'Astegon and Blazamut both carry Mining Lv. 4, and Astegon also works through the night thanks to its Dark-element nocturnal schedule.' },
      { question: 'How many work suitabilities does the Base Team Calculator track?', answer: 'It tracks all 12 Palworld base work suitabilities: Kindling, Watering, Planting, Electricity, Handiwork, Gathering, Lumbering, Mining, Medicine, Cooling, Transporting, and Farming.' },
      { question: 'Why can Base Capacity go up to 25 or 30 Pals instead of just 15 or 20?', answer: 'While default worlds cap bases at 15–20 Pals depending on base level, world settings and dedicated servers allow expanding worker capacity up to 25 or 30 slots.' },
      { question: 'Why does the default 15-Pal roster show Farming as Missing (Lv 0)?', answer: 'Because the default mining/crafting team focuses on Anubis, Astegon, Jormuntide, Jormuntide Ignis, Lyleen, Grizzbolt, Frostallion, and Helzephyr—clicking "+ Mozzarina (Farming 1)" fills that gap immediately.' }
    ],
    proTips: [
      'Use Pals with nocturnal work habits (like Helzephyr or Astegon) so your base continues transporting and mining through the night.'
    ],
    relatedToolIds: ['palworld-work-speed-calculator', 'palworld-crafting-calculator', 'palworld-material-calculator']
  },

  // 56. Palworld Crafting Calculator
  {
    id: 'palworld-crafting-calculator',
    slug: 'palworld-crafting-calculator',
    name: 'Palworld Crafting & Batch Production Calculator',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'Hammer',
    shortDescription: 'Calculate total raw materials and production time for crafting Spheres, Ammo, Armor, and Cakes.',
    description: 'Production queue and crafting timer calculator. Compute exact raw material requirements and completion time for batch crafting Legendary Spheres, Pal Metal Armor, Rocket Ammo, and Breeding Cakes with multiple Handiwork workers.',
    badge: 'Crafting',
    rating: 4.94,
    reviewsCount: 2950,
    userCount: '105k+ trainers',
    featured: false,
    tags: ['palworld', 'crafting calculator', 'batch crafting', 'legendary sphere crafting', 'cake crafting', 'ammo crafting'],
    seoTitle: 'Palworld Crafting Calculator – Batch Production & Craft Times',
    metaDescription: 'Calculate raw materials and crafting time for batch production in Palworld: Spheres, Pal Metal Armor, Ammo, and Breeding Cakes.',
    h1: 'Palworld Crafting & Batch Production Calculator',
    canonicalPath: '/tools/palworld-crafting-calculator',
    howToGuide: {
      overview: 'Plan batch crafting queues and determine how many Handiwork pals are needed to finish quickly.',
      steps: [
        { title: 'Select Blueprint', description: 'Choose Legendary Spheres, Pal Metal Armor, Rocket Ammo, or Cakes.' },
        { title: 'Set Batch Quantity', description: 'Enter how many items you want to produce.' },
        { title: 'Assign Handiwork Workforce', description: 'Set Handiwork level and number of helping Pals to calculate completion time.' }
      ]
    },
    formulaExplained: {
      title: 'Batch Production Equation',
      details: '• Total_Work_Units = Blueprint_Units × Quantity\n• Total_Team_Speed = Worker_Speed × Worker_Count\n• Craft_Time_Seconds = Total_Work_Units / Total_Team_Speed',
      mathSnippet: 'Time = (Units × Qty) / (Worker_Speed × Count)'
    },
    faqs: [
      { question: 'Why does Cake take so long to craft?', answer: 'Cake requires 2,000 Work Units per craft. Moving from a Kindling Lv. 2 Pal (80 base speed) to a Kindling Lv. 4 Pal like Jormuntide Ignis (240 base speed) cuts solo baking time from 41m 40s down to 13m 53s.' },
      { question: 'How do multiple helping Handiwork Pals affect crafting duration?', answer: 'Each assigned helper adds its base rate (Base Speed ÷ 100 units/sec) to the total team speed, so 3 Lv. 4 Pals reach 7.2 units/sec and finish jobs three times faster than 1 worker.' },
      { question: 'How does batch yield work for Cement and Assault Rifle Ammo?', answer: 'Cement and Assault Rifle Ammo produce 10 items per craft (80 Work Units per batch), so the calculator uses Ceil(Quantity ÷ 10) batches to compute exact Work Units and materials.' },
      { question: 'Which recipes are built into the Palworld Crafting Calculator?', answer: 'Presets cover Legendary Sphere, Ultra Sphere, Cement (x10), Pal Metal Armor, Rocket Ammo, Assault Rifle Ammo (x10), and Breeding Cake.' }
    ],
    proTips: [
      'Keep your crafting benches directly next to material storage chests to minimize Pal walking and transport delays.'
    ],
    relatedToolIds: ['palworld-material-calculator', 'palworld-work-speed-calculator', 'palworld-base-team-calculator']
  },

  // 57. Palworld Material Calculator
  {
    id: 'palworld-material-calculator',
    slug: 'palworld-material-calculator',
    name: 'Palworld Material & Resource Decomposition Calculator',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'Box',
    shortDescription: 'Deconstruct Pal Metal, Refined Ingot, Polymer, Cement, and Plasteel into raw Ore, Coal, and Paldium.',
    description: 'Resource decomposition tree calculator. Input any number of advanced end-game materials (Pal Metal Ingot, Refined Ingot, Cement, Carbon Fiber, Polymer, Circuit Boards, Plasteel) to get an exact raw mining shopping list for Ore, Coal, Paldium, Wood, and Stone.',
    badge: 'Mining Tree',
    rating: 4.96,
    reviewsCount: 3620,
    userCount: '128k+ trainers',
    featured: false,
    tags: ['palworld', 'material calculator', 'pal metal ingot', 'refined ingot', 'ore calculator', 'coal calculator', 'paldium'],
    seoTitle: 'Palworld Material Calculator – Raw Ore, Coal & Paldium Breakdown',
    metaDescription: 'Deconstruct Pal Metal Ingots, Plasteel, Polymers, and Cement into exact raw mining counts for Ore, Coal, Paldium, and Stone.',
    h1: 'Palworld Material & Resource Decomposition Calculator',
    canonicalPath: '/tools/palworld-material-calculator',
    howToGuide: {
      overview: 'Convert high-tier construction plans into an exact raw mining checklist.',
      steps: [
        { title: 'Input Advanced Items', description: 'Enter quantities for Pal Metal, Refined Ingots, Cement, Polymers, or Plasteel.' },
        { title: 'View Raw Material Shopping List', description: 'See total Ore, Coal, Paldium Fragments, Bone, and Oil needed.' },
        { title: 'Plan Mining Expeditions', description: 'Gather exact material amounts without running short.' }
      ]
    },
    formulaExplained: {
      title: 'Resource Conversion Ratios',
      details: '• 1 Pal Metal Ingot = 4 Ore + 2 Paldium Fragments\n• 1 Refined Ingot = 2 Ore + 2 Coal\n• 1 Cement = 50 Stone + 1 Bone + 1 Pal Fluids\n• 1 Plasteel = 10 Ore + 5 Paldium + 5 Crude Oil',
      mathSnippet: 'Total_Ore = Σ (Ingot_Qty × Ore_Ratio)'
    },
    faqs: [
      { question: 'Where is the best place to farm High Quality Pal Oil?', answer: 'Defeat or capture Dumud, Woolipop, or Mammorest, assign Dumud to a Ranch for passive oil drops, or buy High Quality Pal Oil directly from Wandering Merchants at Duneshelter.' },
      { question: 'How many raw materials go into 1 Pal Metal Ingot and 1 Plasteel?', answer: 'Each Pal Metal Ingot consumes 4 Ore + 2 Paldium Fragments + 1 Pure Quartz, while each Plasteel consumes 5 Ore + 2 Crude Oil.' },
      { question: 'How does Cement\'s 10-per-craft batch yield affect the shopping list?', answer: 'One Cement craft uses 20 Stone + 1 Bone + 1 Pal Fluids and outputs 10 Cement, so the calculator takes Ceil(Quantity ÷ 10) crafts before multiplying raw ingredients.' },
      { question: 'Does the shopping list combine overlapping materials across items?', answer: 'Yes. Selecting Legendary Spheres, Pal Metal Ingots, Refined Ingots, Cement, and Plasteel at the same time sums Ore, Stone, and Paldium Fragments into one combined mining checklist.' }
    ],
    proTips: [
      'Convert excess Wood into Charcoal in the furnace to craft cheap Carbon Fiber without wasting mined Coal.'
    ],
    relatedToolIds: ['palworld-crafting-calculator', 'palworld-base-team-calculator', 'palworld-work-speed-calculator']
  },

  // 58. Palworld Condensation Cost Calculator
  {
    id: 'palworld-condensation-calculator',
    slug: 'palworld-condensation-calculator',
    name: 'Palworld Condensation & Star Rank Calculator',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'Star',
    shortDescription: 'Track Pal Essence Condenser sacrifices (4 → 16 → 32 → 64 = 116 total), +20% stats, and +1 work levels.',
    description: 'Pal Essence Condenser progression tracker. Calculate remaining Pal duplicates (4 for 1★, 16 for 2★, 32 for 3★, 64 for 4★ = 116 total Pals), +20% HP/Atk/Def stat gains, partner skill enhancements, and breeding egg/cake requirements.',
    badge: '116-Pal Matrix',
    rating: 4.97,
    reviewsCount: 4310,
    userCount: '152k+ trainers',
    featured: true,
    tags: ['palworld', 'condensation calculator', 'pal essence condenser', 'star rank', '4 star pal', 'pal duplicates', 'cake requirements'],
    seoTitle: 'Palworld Condensation Calculator – 116 Pal Essence Matrix',
    metaDescription: 'Track Pal Essence Condenser requirements (4, 16, 32, 64 = 116 total Pals) for 4-star maxing, +20% stats, and +1 work suitability levels.',
    h1: 'Palworld Condensation & Star Rank Matrix Calculator',
    canonicalPath: '/tools/palworld-condensation-calculator',
    howToGuide: {
      overview: 'Plan the exact breeding roadmap to upgrade your Pal to maximum 4-star rank.',
      steps: [
        { title: 'Select Target Pal', description: 'Choose which Pal you are condensing in the Pal Essence Condenser.' },
        { title: 'Set Current & Target Star Rank', description: 'Select 0 to 4 stars.' },
        { title: 'View Breeding Budget', description: 'See how many duplicate Pals, eggs, and cakes are required to reach the goal.' }
      ]
    },
    formulaExplained: {
      title: 'Condensation Progression Tiers',
      details: '• Rank 1 (★): 4 Pals (+5% Stats, Partner Skill Lv. 2)\n• Rank 2 (★★): 16 Pals (+10% Stats, Partner Skill Lv. 3)\n• Rank 3 (★★★): 32 Pals (+15% Stats, Partner Skill Lv. 4)\n• Rank 4 (★★★★): 64 Pals (+20% Stats, Partner Skill Lv. 5 & +1 to ALL Work Suitability Levels)',
      mathSnippet: 'Total_Pals = 4 + 16 + 32 + 64 = 116 Pals'
    },
    faqs: [
      { question: 'How many duplicate Pals does 4-star condensation require in the calculator?', answer: 'Using the updated 48-Pal condensation schedule, tiers cost 4 Pals (1★), 8 Pals (2★), 12 Pals (3★), and 24 Pals (4★)—48 duplicate sacrifices total across all four ranks.' },
      { question: 'What bonuses do you unlock at 1★ through 4★ condensation?', answer: 'Stats gain +5%, +10%, +15%, and +20% HP/Attack/Defense per rank while Partner Skill rises to Lv. 2–5; Work Suitabilities gain +1 to the highest/next tier per rank and +1 to ALL suitabilities at 4★.' },
      { question: 'How are breeding Eggs, Cakes, and hours estimated?', answer: 'Each remaining Pal deficit after subtracting your owned duplicates equals 1 Breeding Egg and 1 Cake, divided by your Cakes-per-hour breeding farm rate to estimate total hatching hours.' },
      { question: 'Can I start calculating from 1★, 2★, or 3★ instead of 0★?', answer: 'Yes. Set Current Star Rank to your Pal\'s existing tier so the calculator sums only the remaining ranks up to your Target Star Goal.' }
    ],
    proTips: [
      'Use multiple breeding pens simultaneously to hatch 116 duplicate eggs in just a few play sessions.'
    ],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-iv-calculator', 'palworld-work-speed-calculator']
  },

  // 59. Palworld Technology Point Calculator
  {
    id: 'palworld-tech-point-calculator',
    slug: 'palworld-tech-point-calculator',
    name: 'Palworld Technology & Ancient Tech Point Calculator',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'Cpu',
    shortDescription: 'Plan Tech Point unlocks from level 1–55, Fast Travel Statues, and Ancient Tech Points from Alpha Bosses.',
    description: 'Technology tree and Ancient Tech Points budget planner. Calculate regular Technology Points gained from leveling (1–55) and Great Eagle Fast Travel Statues, plus Ancient Tech Points earned from first-time Alpha Field Bosses, Sealed Realm Dungeons, and Syndicate Towers.',
    badge: 'Tech Tree',
    rating: 4.95,
    reviewsCount: 3120,
    userCount: '110k+ trainers',
    featured: false,
    tags: ['palworld', 'technology calculator', 'ancient tech points', 'tech tree', 'alpha boss points', 'fast travel points'],
    seoTitle: 'Palworld Technology Point Calculator – Regular & Ancient Tech Planner',
    metaDescription: 'Calculate regular Technology Points from level 1 to 55 and Ancient Tech Points from Alpha Bosses and Dungeons in Palworld.',
    h1: 'Palworld Technology & Ancient Tech Point Calculator',
    canonicalPath: '/tools/palworld-tech-point-calculator',
    howToGuide: {
      overview: 'Plan your tech tree unlocks and track where to find missing Ancient Tech Points.',
      steps: [
        { title: 'Input Level & Statues', description: 'Enter current character level and unlocked Fast Travel statues.' },
        { title: 'Input Defeated Alpha Bosses', description: 'Enter first-time clears for field bosses and dungeons.' },
        { title: 'Toggle Blueprint Checklist', description: 'Select desired blueprints to see remaining points balance.' }
      ]
    },
    formulaExplained: {
      title: 'Technology Point Acquisition',
      details: '• Regular Tech Points = (Level × ~3.6) + Fast_Travel_Statues\n• Ancient Tech Points = Alpha_Boss_First_Clears + Dungeon_First_Clears + Syndicate_Towers (25 pts)',
      mathSnippet: 'Ancient_Points = Alpha_Bosses + Dungeons + Towers'
    },
    faqs: [
      { question: 'How many regular Technology Points come from leveling and Fast Travel statues?', answer: 'You earn 6 Technology Points per level-up above Level 1—up to (80 − 1) × 6 = 474 points at Level 80—plus 1 extra Technology Point for every Fast Travel Statue you unlock.' },
      { question: 'How does the planner count Ancient Technology Points?', answer: 'Ancient Tech Points equal 5 points per cleared Syndicate Tower (up to 9 towers = 45 points max) plus 1 point for each Ancient Technical Manual consumed.' },
      { question: 'What happens when selected blueprint costs exceed my earned points?', answer: 'The remaining balance turns negative so you can see the exact deficit and either farm more Fast Travel Statues/Manuals or uncheck lower-priority blueprints.' },
      { question: 'Which essential breeding and endgame unlocks are included in the checklist?', answer: 'The planner tracks key normal milestones from Pal Sphere through Rocket Launcher alongside Ancient essentials such as Egg Incubator (1 pt), Pal Essence Condenser (1 pt), and Breeding Farm (2 pts).' }
    ],
    proTips: [
      'Dungeon end chests frequently drop High Grade Technical Manuals, which grant bonus permanent Tech Points upon consumption.'
    ],
    relatedToolIds: ['palworld-crafting-calculator', 'palworld-capture-calculator', 'palworld-base-team-calculator']
  },

  // 59b. Palworld Passive Inheritance Odds Calculator
  {
    id: 'palworld-passive-inheritance-calculator',
    slug: 'palworld-passive-inheritance-calculator',
    name: 'Palworld Passive Inheritance Odds Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Calculate exact per-egg passive inheritance probabilities using the datamined Palworld 1.0 pool model and Special Cake rules.',
    description: 'Calculates exact per-egg breeding probabilities, expected eggs, and 90%-confidence egg counts using the datamined Palworld 1.0 inheritance model. Supports up to 4 passives per parent, unique pool deduplication (P = 1–8), Extras Allowed vs Exact Set Only matching, and Special Cake.',
    badge: '1.0 Breeding',
    rating: 4.97,
    reviewsCount: 340,
    userCount: '24.5K',
    featured: false,
    tags: ['palworld', 'passive inheritance', 'breeding odds', 'special cake', 'passives', 'egg probability'],
    seoTitle: 'Palworld Passive Inheritance Odds Calculator – Datamined 1.0 Breeding Math',
    metaDescription: 'Calculate exact per-egg Palworld passive skill inheritance odds, expected eggs, and 90% egg targets using the datamined 1.0 model and Special Cake.',
    h1: 'Palworld Passive Inheritance Odds Calculator',
    canonicalPath: '/tools/palworld-passive-inheritance-calculator',
    howToGuide: {
      overview: 'Pick the passives carried by Parent A and Parent B, tick 1 to 4 passives the child must inherit from the combined unique pool, and choose Extras Allowed or Exact Set Only (plus Special Cake if used).',
      steps: [
        {
          title: 'Pick Parent A & Parent B Passives',
          description: 'Select up to 4 passives for each parent. Duplicates across both parents merge into the combined unique pool P (1–8) and count once — which parent or gender holds a passive makes no difference (2+2, 3+1, and 4+0 splits have identical odds).'
        },
        {
          title: 'Tick Desired Child Passives',
          description: 'Check 1 to 4 passives from the combined unique pool that your bred child must carry (D ≤ P, D ≤ 4).'
        },
        {
          title: 'Choose Matching Mode & Special Cake',
          description: 'Pick "Extras allowed" (child carries all desired passives, extra traits are fine) or "Exact set only" (child carries only the desired passives). Toggle Special Cake ON to force exactly 4 inherited passives from the pool (or the whole pool if P ≤ 4).'
        }
      ]
    },
    formulaExplained: {
      title: 'Datamined Palworld 1.0 Inheritance & Combinatorics Model',
      details: 'Under the datamined Palworld 1.0 model, both parents combine into a unique pool of size P (duplicates count once). The child first rolls how many passives k to inherit without replacement from the pool: k = 1 (40%), 2 (30%), 3 (20%), or 4 (10%), with 0 impossible. When k ≥ P, the child inherits the entire pool (m = min(k, P)). Afterward, a random roll adds r = 0 (40%), 1 (30%), 2 (20%), or 3 (10%) brand-new random passives, capped at 4 passives total.\n\nWith Special Cake enabled, the inherit-count roll is skipped and the child always inherits m = min(4, P) passives from the pool. Avoid outdated pre-1.0 guides claiming "24% from the male parent, 20% from the female, 34% inherit nothing" — that old table is wrong under the 1.0 model.\n\nReference odds (% per egg, Extras allowed, no Special Cake — columns: Want 1 / Want 2 / Want 3 / Want 4):\n• Pool 1: 100.00%\n• Pool 2: 80.00% / 60.00%\n• Pool 3: 63.33% / 40.00% / 30.00%\n• Pool 4: 50.00% / 25.00% / 15.00% / 10.00%\n• Pool 5: 40.00% / 15.00% / 6.00% / 2.00%\n• Pool 6: 33.33% / 10.00% / 3.00% / 0.67%\n• Pool 7: 28.57% / 7.14% / 1.71% / 0.29%\n• Pool 8: 25.00% / 5.36% / 1.07% / 0.14%',
      mathSnippet: 'Extras Allowed (No Cake): P(success) = Σ[k=1..4] W(k) × C(P−D, min(k,P)−D) / C(P, min(k,P)), W = {1: 0.40, 2: 0.30, 3: 0.20, 4: 0.10}'
    },
    faqs: [
      {
        question: 'Does having the same passive on both parents increase inheritance odds in Palworld?',
        answer: 'No. Duplicates are removed when forming the breeding pool — a passive carried by both parents counts once and is no more likely to pass than a passive carried by one parent.'
      },
      {
        question: 'Do parent genders or how passives are split (2+2 vs 3+1 vs 4+0) affect the odds?',
        answer: 'No. Which parent holds which passive and the parents\' genders make zero difference under the Palworld 1.0 model. A 2+2 split, a 3+1 split, and a 4+0 split with the same 4 unique passives all have identical odds (10.00% per egg without Special Cake).'
      },
      {
        question: 'Why do some guides mention 24% male, 20% female, and 34% nothing?',
        answer: 'That table comes from an outdated pre-1.0 estimate and is wrong under the datamined Palworld 1.0 model. In 1.0, the inherit-count roll is 40% / 30% / 20% / 10% for 1 / 2 / 3 / 4 passives (inheriting 0 is impossible), followed by a 40% / 30% / 20% / 10% roll for 0 / 1 / 2 / 3 extra random passives up to 4 total.'
      },
      {
        question: 'How does Special Cake work and what is the recipe?',
        answer: 'Special Cake forces the child to inherit 4 passives from the parent pool (or the whole pool if P ≤ 4) plus all active skills. With a clean pool of exactly the 4 wanted passives, Special Cake makes getting all 4 certain (100.00%). Recipe: Flour ×20, Caramel Cotton Candy ×8, Milk ×15, Egg ×15, Mammorest Meat ×2, crafted at the Ancient Kitchen (Tech 74).'
      },
      {
        question: 'Do other cakes like Vegetable Cake or Mushroom Cake change passive odds?',
        answer: 'No. Only Special Cake changes passive inheritance odds. Vegetable Cake gives 2 eggs per breeding cycle, while Mushroom Cake and Extravagant Vegetable Cake affect IVs instead of passive inheritance.'
      }
    ],
    proTips: [
      'Keep your combined unique pool clean: going from Pool 4 to Pool 5 drops 4-passive Extras-Allowed odds from 10.00% (10 eggs) to 2.00% (50 eggs), and Pool 8 drops to 0.14% (700 eggs).',
      'Duplicate passives across parents are stripped into the unique pool, so a 2+2, 3+1, and 4+0 split with the same 4 unique passives all give the exact same 10.00% per-egg rate.',
      'With a clean Pool 4 of only your 4 target passives, Special Cake raises the chance from 10.00% to 100.00% (1 egg). Even at Pool 5, Special Cake doubles 4-passive odds from 2.00% to 20.00% (5 eggs).',
      'In Exact Set Only mode with fewer than 4 desired passives, the random-add roll must also hit 0 extra traits (40% chance), so e.g. Pool 3 / Want 3 drops from 30.00% (Extras Allowed) to 12.00% (Exact Set Only).'
    ],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-breeding-path-finder', 'palworld-passive-skills-stacker']
  },

  // 59c. Palworld Egg Incubation Time Calculator
  {
    id: 'palworld-egg-incubation-calculator',
    slug: 'palworld-egg-incubation-calculator',
    name: 'Palworld Egg Incubation Time Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Egg',
    shortDescription: 'Calculate exact egg hatch times from egg size or Pal rarity (1–20), your world setting, and incubator speed bonus.',
    description: 'Calculates exact Palworld Egg Incubator hatch times from Regular, Large, or Huge egg size (or Pal rarity 1–20), your world\'s PalEggDefaultHatchingTime hours setting, and incubator temperature hatching-speed bonus.',
    badge: '1.0 World Settings',
    rating: 4.96,
    reviewsCount: 285,
    userCount: '19.8K',
    featured: false,
    tags: ['palworld', 'egg incubation', 'hatch time', 'egg incubator', 'PalEggDefaultHatchingTime', 'world settings'],
    seoTitle: 'Palworld Egg Incubation Time Calculator – Exact Hatch Timers by Size & World Setting',
    metaDescription: 'Calculate exact Palworld egg incubation times for Regular, Large, and Huge eggs using Casual, Normal, Hard, Hardcore, Dedicated Server (72 h), or custom world settings.',
    h1: 'Palworld Egg Incubation Time Calculator',
    canonicalPath: '/tools/palworld-egg-incubation-calculator',
    howToGuide: {
      overview: 'Pick your egg size (Regular, Large, or Huge) or enter the Pal\'s rarity (1–20), choose your world difficulty preset or custom hours, and add any incubator speed bonus.',
      steps: [
        {
          title: 'Choose Egg Size or Enter Pal Rarity (1–20)',
          description: 'Select Regular (÷12, rarity 1–4), Large (÷2, rarity 5–7), or Huge (÷1, rarity 8–20). Egg element/type (Scorching, Damp, Verdant, Dragon…) does not change hatch time — only size does.'
        },
        {
          title: 'Select World Setting or Custom Hours',
          description: 'Pick Casual/Easy (0.5 h), Normal (1 h), Hard (2 h), Hardcore (2 h), or classic Dedicated server default (72 h), or type any custom PalEggDefaultHatchingTime hours value (0 hatches every egg instantly).'
        },
        {
          title: 'Add Incubator Temperature Speed Bonus',
          description: 'Enter the incubator\'s hatching-speed bonus percentage earned by keeping the egg at a comfortable temperature (at +100%, hatch time halves) to read the exact time and compare all three egg sizes side by side.'
        }
      ]
    },
    formulaExplained: {
      title: 'Palworld Egg Incubation Formula & Base Hatch Times',
      details: 'In Palworld\'s world settings (world options / PalWorldSettings.ini), "Egg incubation time" (PalEggDefaultHatchingTime) sets the number of hours a Huge egg takes to hatch at 0% speed bonus. Regular eggs divide that base time by 12, Large eggs divide it by 2, and Huge eggs divide it by 1. Setting the option to 0 makes every egg hatch instantly.\n\nPalworld 1.0 halved incubation times in newly created Normal and Hard worlds — that is why a fresh world uses 1 h (Normal) or 2 h (Hard / Hardcore), while older dedicated servers still run the classic 72 h default (Casual / Easy uses 0.5 h).\n\nBase hatch times at 0% speed bonus:\n• Setting 0.5 (Casual): Regular 2m 30s · Large 15m · Huge 30m\n• Setting 1 (Normal world): Regular 5m · Large 30m · Huge 1h\n• Setting 2 (Hard / Hardcore): Regular 10m · Large 1h · Huge 2h\n• Setting 72 (Classic server default): Regular 6h · Large 36h (1d 12h) · Huge 72h (3d 0h)',
      mathSnippet: 'Hatch Time (s) = PalEggDefaultHatchingTime (h) × 3,600 ÷ Size Divisor (12 | 2 | 1) ÷ (1 + Speed Bonus % ÷ 100)'
    },
    faqs: [
      {
        question: 'Does egg element (Scorching, Damp, Verdant, Dragon) change incubation time in Palworld?',
        answer: 'No. An egg\'s element/type does not change its base incubation time — only the egg\'s size (Regular ÷12, Large ÷2, Huge ÷1) determines the hatch duration. Element only determines what temperature keeps the incubator comfortable for the speed bonus.'
      },
      {
        question: 'How do I tell if an egg is Regular, Large, or Huge from Pal rarity?',
        answer: 'Egg size maps directly from the Pal\'s rarity (1–20): rarity 1–4 produces a Regular egg (÷12), rarity 5–7 produces a Large egg (÷2), and rarity 8–20 produces a Huge egg (÷1).'
      },
      {
        question: 'Why do some Palworld servers take 72 hours for a Huge egg while single-player takes 1 hour?',
        answer: 'Palworld 1.0 halved incubation times in newly created Normal (1 h) and Hard (2 h) worlds, while older dedicated servers still run the classic 72 h default (PalEggDefaultHatchingTime=72). Casual/Easy defaults to 0.5 h, and setting it to 0 hatches every egg instantly.'
      },
      {
        question: 'How does the incubator temperature speed bonus work?',
        answer: 'Keeping the Egg Incubator at a comfortable temperature for the egg\'s element grants a hatching-speed bonus percentage. The formula divides hatch time by (1 + speedBonusPercent ÷ 100), so a +100% speed bonus cuts the remaining hatch time in half (e.g. a 72 h Huge egg becomes 36h 0m / 1d 12h).'
      },
      {
        question: 'Where do I change the Palworld egg incubation time setting?',
        answer: 'You can change "Egg incubation time" in your world options menu or edit PalEggDefaultHatchingTime directly in PalWorldSettings.ini. Setting it to 0 makes every egg hatch instantly.'
      }
    ],
    proTips: [
      'Palworld 1.0 halved new-world defaults to 1 h on Normal (Regular 5m / Large 30m / Huge 1h) and 2 h on Hard (10m / 1h / 2h), while Casual/Easy uses 0.5 h (2m 30s / 15m / 30m).',
      'On a classic 72 h dedicated server (6h / 36h / 72h at 0% bonus), keeping a Huge egg comfortable at +100% speed bonus cuts the 72 h wait in half to 36h 0m (1d 12h).',
      'Setting PalEggDefaultHatchingTime to 0 in world options or PalWorldSettings.ini hatches every egg instantly regardless of size.',
      'Egg element never changes the base timer — focus temperature heaters or coolers solely on hitting a comfortable environment to earn the hatching-speed bonus.'
    ],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-passive-inheritance-calculator', 'palworld-condensation-calculator']
  },
  {
    id: 'crk-team-builder',
    slug: 'crk-team-builder',
    name: 'Cookie Run: Kingdom Team Builder & Meta Comp Simulator',
    gameId: 'crk',
    categoryId: 'generators',
    icon: 'Users',
    shortDescription: 'Build and simulate Arena & World Exploration comps with position locks, treasure synergies, and meta team presets.',
    description: 'Interactive team builder for Cookie Run: Kingdom. Select Front, Middle, and Rear cookies, pair them with 3 Treasures (Old Pilgrim Scroll, Jelly Watch, Whistle), calculate overall team power and skill synergy, and test against meta comps.',
    badge: 'Arena & PvE',
    rating: 4.96,
    reviewsCount: 3840,
    userCount: '150k+ players',
    featured: true,
    tags: ['cookie run kingdom', 'team builder', 'arena comps', 'meta cookies', 'treasures', 'synergy'],
    seoTitle: 'Cookie Run: Kingdom Team Builder – Arena & PvE Comp Simulator',
    metaDescription: 'Optimize your Cookie Run: Kingdom team compositions for Arena, World Exploration, and Guild Battles with treasure bonuses and skill synergies.',
    h1: 'Cookie Run: Kingdom Team Builder & Synergy Calculator',
    canonicalPath: '/tools/crk-team-builder',
    howToGuide: {
      overview: 'Assign 5 cookies by position (Front, Middle, Rear) and select 3 Treasures to calculate total combat power and skill synergies.',
      steps: [
        { title: 'Select Cookies', description: 'Choose Front tanks/chargers, Middle DPS/support, and Rear healers/buffers.' },
        { title: 'Equip Treasures', description: 'Select 3 Treasures (e.g. Old Pilgrim\'s Scroll, Squishy Jelly Watch, Feather).' },
        { title: 'Review Synergies', description: 'Check Cooldown reduction, ATK% boosts, shield overlays, and meta preset recommendations.' }
      ]
    },
    formulaExplained: {
      title: 'Combat Power & Treasure Multiplier Formula',
      details: 'The team builder sums the individual Base Power, Base ATK, and Base HP across all five selected Cookie slots, then adds the percentage ATK bonuses from up to three equipped Treasures (such as Sleepy Jelly Watch +9%, Old Pilgrim\'s Scroll +59.7%, and Dreamy Conductor\'s Whistle +15%). Both Raw Team Power and Total ATK are multiplied by (1 + Total Treasure ATK% / 100), while Cooldown Reduction bonuses like Jelly Watch (-25.4%) are summed separately alongside a Frontline/DPS/Healer balance check.',
      mathSnippet: 'Team_Power = Round(Sum(Cookie_Base_Power) × (1 + Sum(Treasure_ATK%) / 100))'
    },
    faqs: [
      { question: 'How does the CRK Team Builder calculate adjusted Team Combat Power?', answer: 'It adds the base power of your five deployed Cookies and multiplies that sum by 1 plus the combined ATK percentage bonus from your three equipped Treasures. For example, +83.7% combined Scroll, Watch, and Whistle ATK multiplies base squad power by 1.837.' },
      { question: 'Which Treasure combination is best for most Arena and PvE teams?', answer: 'Sleepy Jelly Watch (up to 25.4% Cooldown Reduction and +9% ATK), Old Pilgrim\'s Scroll (+59.7% team ATK), and Dreamy Conductor\'s Whistle (+15% team ATK plus CRIT% and highest-ATK buffs) form the standard core, swapping Whistle for Shining Feather or Bookseller\'s Monocle when survival or cleanse is needed.' },
      { question: 'Why does the squad balance monitor flag missing Frontline or Healer roles?', answer: 'Even high-power squads wipe quickly in Kingdom Arena or late Crispia chapters if they lack at least one Charge/Defense Cookie to absorb frontline burst or a Healing/Support unit like Mystic Flour or Snapdragon to sustain cooldown cycles.' },
      { question: 'Do Invulnerable Rear Supports like Snapdragon or Icicle Yeti change role counts?', answer: 'Yes. Safeguarded Special Cookies cannot be targeted by enemy damage, so they safely satisfy the Healing/Support balance check while buffing Front and Middle carries.' }
    ],
    proTips: [
      'Always equip Squishy Jelly Watch (Common or Epic version) to cycle skills faster in Arena before enemy burst damage.'
    ],
    relatedToolIds: ['crk-topping-optimizer', 'crk-upgrade-planner', 'crk-pity-planner']
  },
  {
    id: 'crk-topping-optimizer',
    slug: 'crk-topping-optimizer',
    name: 'Cookie Run: Kingdom Topping Set & Sub-stat Optimizer',
    gameId: 'crk',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Optimize Topping sets (Swift Chocolate, Searing Raspberry, Solid Almond) and target exact Arena CD thresholds.',
    description: 'Calculate topping set bonuses (2-set & 5-set), target crucial Cooldown % start thresholds (e.g., 24.1% CD for 3s skill start), and evaluate DMG Resist sub-stats for high-tier PvP.',
    badge: 'Topping Builds',
    rating: 4.94,
    reviewsCount: 3210,
    userCount: '130k+ players',
    featured: true,
    tags: ['cookie run kingdom', 'topping optimizer', 'swift chocolate', 'solid almond', 'searing raspberry', 'cooldown threshold'],
    seoTitle: 'Cookie Run: Kingdom Topping Optimizer – Set Bonuses & CD Thresholds',
    metaDescription: 'Optimize your Cookie Run: Kingdom topping builds. Calculate 2-set & 5-set bonuses, Cooldown start thresholds, and DMG Resist sub-stat targets.',
    h1: 'Cookie Run: Kingdom Topping Set & Sub-stat Optimizer',
    canonicalPath: '/tools/crk-topping-optimizer',
    howToGuide: {
      overview: 'Configure 5 topping slots with main stats and sub-stat rolls to hit optimal cooldown or damage resistance breakpoints.',
      steps: [
        { title: 'Choose Cookie & Target', description: 'Select your Cookie class and primary goal (Full CD, Full DMG Resist, Full ATK).' },
        { title: 'Input Topping Stats', description: 'Enter main stat bonuses and sub-stat roll percentages.' },
        { title: 'Check Breakpoints', description: 'Verify if your total Cooldown % reaches early skill activation thresholds.' }
      ]
    },
    formulaExplained: {
      title: 'Topping Set Bonus, Cooldown & DEF Mitigation Math',
      details: 'Each 5-piece Resonance M Topping setup adds five main-stat rolls plus its 5-set bonus (Swift Chocolate +20% main plus +3% set CD, Solid Almond +20.5% main plus +5% set DMG Resist, Searing Raspberry +45% main plus +10% set ATK), plus your substat rolls and optional Jelly Watch Cooldown. Incoming damage mitigation converts Cookie DEF into a defense factor equal to 3000 / (DEF + 3000), multiplies it by (1 - min(0.85, DMG_Resist% / 100)), and divides Base HP by that combined factor to show Effective HP.',
      mathSnippet: 'Effective_HP = Base_HP / ((1 - min(0.85, DMG_Resist)) × (3000 / (DEF + 3000)))'
    },
    faqs: [
      { question: 'How much total Cooldown is required for a 3-second Arena start?', answer: 'With a maxed 25.4% Jelly Watch equipped, 15s base cooldown cookies (Pure Vanilla, Frost Queen) need 24.1% total Cooldown, 14s skills (Mystic Flour, Golden Cheese) need 22.3%, and 12s skills (Snapdragon, Icicle Yeti) need 17.5% to cast at 3 seconds.' },
      { question: 'What does a 2-second Arena start require on 13-second skills?', answer: 'Hitting the 2-second fast start breakpoint on 13-second cooldown cookies demands 45.5% combined Cooldown, which typically requires five Swift Chocolate toppings (+23% base and set bonus) plus high Cooldown substat rolls and a maxed Jelly Watch.' },
      { question: 'Why is DMG Resist stronger than Hard Walnut DEF in Arena?', answer: 'DEF follows diminishing returns via DEF / (DEF + 3000), whereas DMG Resist acts as a direct multiplicative shield after DEF. Stacking Solid Almond or high DMG Resist substats lowers the combined damage factor far more efficiently and avoids DEF-shred penalties.' },
      { question: 'How does the optimizer calculate Effective HP (EHP)?', answer: 'It caps your total DMG Resist at 85%, multiplies the remaining damage fraction by 3000 / (DEF + 3000), and divides your Cookie Base HP by that combined damage factor to show how much raw unmitigated damage your cookie can survive.' }
    ],
    proTips: [
      'Prioritize DMG Resist sub-stats (up to 48.5% total cap) on all Arena cookies to survive burst damage comps.'
    ],
    relatedToolIds: ['crk-team-builder', 'crk-upgrade-planner']
  },
  {
    id: 'crk-production-chain-planner',
    slug: 'crk-production-chain-planner',
    name: 'Cookie Run: Kingdom Production Chain & Trade Planner',
    gameId: 'crk',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription: 'Plan kingdom production buildings, calculate raw resource to goods time, and fulfill Tree of Wishes & Train queues.',
    description: 'Calculate crafting chains across Woodshop, Quarry, Bakery, Jam House, and Jellies. Estimate total crafting duration, raw material throughput, and Gold profit for Tree of Wishes and Bear Jelly Trains.',
    badge: 'Kingdom Economy',
    rating: 4.92,
    reviewsCount: 2890,
    userCount: '95k+ players',
    featured: false,
    tags: ['cookie run kingdom', 'production planner', 'tree of wishes', 'bear jelly train', 'woodshop', 'bakery', 'crafting chain'],
    seoTitle: 'Cookie Run: Kingdom Production Chain Planner – Kingdom Goods & Crafting',
    metaDescription: 'Optimize Cookie Run: Kingdom craft queues, raw material requirements, and production time for Tree of Wishes and Bear Jelly Train trade.',
    h1: 'Cookie Run: Kingdom Production Chain & Trade Planner',
    canonicalPath: '/tools/crk-production-chain-planner',
    howToGuide: {
      overview: 'Select target manufactured goods to compute required raw materials, total craft duration, and gold rewards.',
      steps: [
        { title: 'Select Target Goods', description: 'Choose items needed for Tree of Wishes or Bear Jelly Train.' },
        { title: 'Configure Kingdom Buffs', description: 'Adjust Sugar Gnome Research Lab speed upgrades.' },
        { title: 'View Crafting Queue', description: 'See complete breakdown of base resources (Roll Cake Wood, Sugar Cubes, Jelly Jam).' }
      ]
    },
    formulaExplained: {
      title: 'Crafting Queue Time & Recursive Raw Material Formula',
      details: 'For every queued item, the planner adjusts base craft duration by (1 - Sugar Gnome Research Speed% / 100), multiplies by order quantity, and sums total time and Gold trade value. Each higher-tier item recursively unfolds into base Roll Cake Wood, Sugar Cube, and Jelly Bean totals—for example, one Spooky Muffin expands through Sweet Bread and Jelly Jam to require 7 Sugar Cubes and 10 Jelly Beans in raw materials.',
      mathSnippet: 'Total_Time = Sum(Qty × Base_Craft_Seconds × (1 - Research_Speed% / 100))'
    },
    faqs: [
      { question: 'How does Sugar Gnome Research Lab speed reduce queue times?', answer: 'Each percentage point on the Research Speed slider reduces individual item crafting seconds multiplicatively by (1 - Bonus / 100), so a +10% lab bonus turns a 5,400-second queue into 4,860 seconds (1h 21m).' },
      { question: 'Why do Sweet Bread and Spooky Muffin consume so many base goods?', answer: 'Upper-tier Bakery recipes use intermediate products that themselves need raw ingredients. Counting intermediate steps, one Sweet Bread consumes 7 Sugar Cubes and 4 Jelly Beans, while one Spooky Muffin needs 7 Sugar Cubes and 10 Jelly Beans.' },
      { question: 'Should I fulfill high-tier goods on Tree of Wishes or Bear Jelly Trains?', answer: 'Save high-margin crafts like Sweet Bread (720 Gold) and Spooky Muffin (1,450 Gold) for daily Burning Time Tree of Wishes rewards or full Train crates while keeping 30+ Roll Cake Wood, Sugar Cubes, and Jelly Beans banked overnight.' },
      { question: 'Does building upgrade level change raw ingredient recipes?', answer: 'No. Upgrading your Woodshop, Sugar Quarry, or Bakery unlocks higher-tier items and extra queue slots, while ingredient ratios per recipe remain fixed.' }
    ],
    proTips: [
      'Keep a stockpile of 30+ basic items (Roll Cake Wood, Sugar Cubes, Jelly Beans) so advanced recipes never freeze production.'
    ],
    relatedToolIds: ['crk-event-timers', 'crk-upgrade-planner']
  },
  {
    id: 'crk-upgrade-planner',
    slug: 'crk-upgrade-planner',
    name: 'Cookie Run: Kingdom Cookie EXP & Skill Upgrade Planner',
    gameId: 'crk',
    categoryId: 'calculators',
    icon: 'ArrowLeftRight',
    shortDescription: 'Calculate EXP Jellies needed for Cookie Level 1–80, Skill Powders by class, and Promotion soulstone costs.',
    description: 'Complete EXP Jelly and Skill Powder upgrade calculator. Compute exact Lv 1–10 EXP Jellies required from level 1 to 80, Skill Powder counts (Refined & Pristine), and Soulstone/Soulcore promotion matrices.',
    badge: 'Level & Skill',
    rating: 4.95,
    reviewsCount: 3500,
    userCount: '140k+ players',
    featured: true,
    tags: ['cookie run kingdom', 'upgrade planner', 'exp jellies', 'skill powders', 'soulstones', 'level 80'],
    seoTitle: 'Cookie Run: Kingdom EXP Jelly & Skill Powder Upgrade Planner',
    metaDescription: 'Calculate exact EXP Jellies, Skill Powders, and Soulstones required to upgrade cookies to Level 80 and Skill Level 80 in CRK.',
    h1: 'Cookie Run: Kingdom EXP Jelly & Skill Powder Upgrade Planner',
    canonicalPath: '/tools/crk-upgrade-planner',
    howToGuide: {
      overview: 'Input current cookie level, skill level, and target level to view detailed EXP Jelly and Skill Powder requirements.',
      steps: [
        { title: 'Enter Current & Target Level', description: 'Specify starting level and desired target level (up to Level 100).' },
        { title: 'Select Cookie Class', description: 'Choose Charge, Defense, Magic, Ambush, Ranged, Bomber, Support, or Healing for Skill Powders.' },
        { title: 'View Resource Breakdown', description: 'See exact counts for Level 1–10 EXP Jellies and Refined/Pristine Skill Powders.' }
      ]
    },
    formulaExplained: {
      title: 'EXP Jelly, Skill Powder Tier & Star Promotion Math',
      details: 'Cookie leveling sums an exponential per-level curve of floor(1200 × 1.075^Level) across every step from your Current Level up to Target Level (capped at Level 100), converts that EXP into equivalent Lv 4 EXP Star Jellies (3,200 EXP each), and prices Level Gold at 0.75× total EXP. Skill upgrades count Regular Powder for levels 1–20, Refined Powder for levels 21–40, and Pristine Powder for levels 41–100 plus 18,000 Gold per skill level, while 0★ to 5★ promotions sum the 20/30/50/70/100 Soulstone milestones.',
      mathSnippet: 'Total_Gold = Round(Total_EXP × 0.75) + (Target_Skill - Current_Skill) × 18,000'
    },
    faqs: [
      { question: 'How many Lv 4 EXP Star Jellies and Gold does Level 1 to 90 cost in this planner?', answer: 'Leveling one Cookie from 1 to 90 requires 10,719,717 EXP (3,350 Lv 4 EXP Jellies at 3,200 EXP each) and 8,039,788 Gold just for level-ups before counting Skill upgrade Gold.' },
      { question: 'At what Skill levels do Skill Powders switch from Regular to Refined and Pristine?', answer: 'Levels 1–20 consume Regular Class Powder (320 total from Lv 1), levels 21–40 consume Refined Powder (942 total), and levels 41–100 consume Pristine Powder (5,196 Pristine needed from Lv 41 up to Skill Lv 90).' },
      { question: 'How many Soulstones are needed to promote a Cookie from 0★ to 5★?', answer: 'Standard Star Promotion requires 20 Soulstones for 1★, 30 for 2★, 50 for 3★, 70 for 4★, and 100 for 5★, totaling 270 Soulstones before Ascension Soulcores begin.' },
      { question: 'How can I save EXP Jellies when leveling multiple new Cookies?', answer: 'Only level your core five Heroes with EXP Star Jellies to raise your Hall of Ancient Heroes Paragon floor, then place extra Arena or Guild Battle Cookies in Hall slots for free instant level matching.' }
    ],
    proTips: [
      'Use the Hall of Ancient Heroes to boost secondary cookies to your top 5 Paragon level without consuming EXP Jellies.'
    ],
    relatedToolIds: ['crk-team-builder', 'crk-topping-optimizer', 'crk-pity-planner']
  },
  {
    id: 'crk-pity-planner',
    slug: 'crk-pity-planner',
    name: 'Cookie Run: Kingdom Gacha Pity & Gem Budget Planner',
    gameId: 'crk',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: 'Calculate net pulls, pity progress (250 hard pity), probability odds, and days needed to save Crystals.',
    description: 'Calculate total gacha pulls from Crystals, Cookie Cutters (Special/Standard), and Fate Tickets. Track 250 Nether-Gacha & Featured Banner hard pity thresholds, projected Mileage Points, and Crystal income.',
    badge: 'Gacha & Crystals',
    rating: 4.93,
    reviewsCount: 3100,
    userCount: '120k+ players',
    featured: false,
    tags: ['cookie run kingdom', 'pity planner', 'gacha calculator', 'crystals', 'cookie cutters', 'mileage points'],
    seoTitle: 'Cookie Run: Kingdom Gacha Pity & Gem Budget Planner',
    metaDescription: 'Calculate gacha pulls, net pity progress, featured cookie probability, and Crystal saving timelines in Cookie Run: Kingdom.',
    h1: 'Cookie Run: Kingdom Gacha Pity & Gem Budget Planner',
    canonicalPath: '/tools/crk-pity-planner',
    howToGuide: {
      overview: 'Enter your stored Crystals and Cutters to calculate total pulls and probability of hitting 100 Featured Banner or 250 Nether-Gacha hard pity.',
      steps: [
        { title: 'Input Currency', description: 'Enter current Crystals, Special Cutters, and Standard Cutters.' },
        { title: 'Select Banner Type', description: 'Choose Featured Epic (100 hard pity) or Nether-Gacha (250 hard pity).' },
        { title: 'Analyze Odds', description: 'View probability curves, guaranteed pity milestone dates, and mileage returns.' }
      ]
    },
    formulaExplained: {
      title: 'Cookie Run: Kingdom Gacha Pity & Cumulative Probability Model',
      details: 'This tool converts gacha currency into total pull volume and models milestone progress. Total available pulls equal floor(CurrentCrystals / CrystalsPerPull) + OwnedCutters, where single pulls cost 300 Crystals (or 3,000 for a ten-pull). Featured Epic banners feature a hard pity milestone at 100 pulls, while Nether-Gacha and Beast banners require 250 pulls for a guaranteed copy. Deficit pulls equal max(0, HardPity - CurrentPity - TotalPullsAvailable), and crystal deficit equals DeficitPulls * 300. The cumulative binomial probability of obtaining at least one copy prior to hard pity is calculated as P = 1 - (1 - SinglePullRate)^TotalPulls, where the Featured Epic rate is 1.44% and Nether-Gacha Ancient rate is 0.3%. Weekly Crystal income sums Kingdom Arena rank rewards, daily quest completions (300/day * 7), and baseline fountain/guild rewards (2,000/week), computing days to pity as ceil((DeficitCrystals / WeeklyIncome) * 7). Each pull awards 20 Mileage Points.',
      mathSnippet: 'Pulls = floor(Crystals / 300) + Cutters, P(Success) = 1 - (1 - Rate)^Pulls'
    },
    faqs: [
      {
        question: 'What are the hard pity counts for Featured Epic versus Nether-Gacha banners?',
        answer: 'Standard Featured Epic Cookie banners guarantee a copy of the featured cookie at 100 pulls (equivalent to 30,000 Crystals or 100 Special Cookie Cutters). Special Nether-Gacha events for Ancient or Beast cookies require 250 pulls using event-specific currency or Fate Tickets to guarantee the character.'
      },
      {
        question: 'Does pulling the featured cookie early reset my hard pity progress?',
        answer: 'On Cookie Run: Kingdom milestone-based reward banners, pulling the featured cookie early does not subtract from your accumulated pull counter. You will still receive the milestone chest reward upon reaching 100 pulls on a Featured Epic banner or 250 pulls on a Nether-Gacha banner.'
      },
      {
        question: 'How do Mileage Points work and what is the best way to spend them?',
        answer: 'Every gacha pull grants exactly 20 Mileage Points. You can spend accumulated Mileage Points in the Mileage Shop. The highest-value investments are Treasure Tickets (to max out meta treasures like the Old Pilgrim Scroll and Squishy Jelly Watch) or Soulstones for essential Epic cookies that you need to promote.'
      },
      {
        question: 'How many Crystals can a free-to-play player earn per week?',
        answer: 'An active player reaching Master I in Kingdom Arena earns approximately 12,000 Crystals weekly from arena tallies, plus 2,100 Crystals from daily quests (300/day), alongside Guild Battle rank rewards and Fountain of Abundance collections, totaling 15,000 to 18,000 Crystals per week.'
      }
    ],
    proTips: [
      'Save Mileage Points for Treasure Tickets or Soulstones of top-tier Epic cookies instead of standard gacha pulls.'
    ],
    relatedToolIds: ['crk-upgrade-planner', 'crk-event-timers']
  },
  {
    id: 'crk-event-timers',
    slug: 'crk-event-timers',
    name: 'Cookie Run: Kingdom Guild Battle & Event Reset Timers',
    gameId: 'crk',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription: 'Live countdowns for Guild Battle boss rotations, Kingdom Pass resets, stamina jelly refill, and fountain alarms.',
    description: 'Stay on top of Cookie Run: Kingdom daily and weekly resets. Track Guild Battle bosses (Red Velvet Dragon, Avatar of Destiny, Living Abyss), Kingdom Pass deadlines, and set custom alarms for Stamina Jelly overflow.',
    badge: 'Timers & Resets',
    rating: 4.91,
    reviewsCount: 2650,
    userCount: '85k+ players',
    featured: false,
    tags: ['cookie run kingdom', 'event timers', 'guild battle reset', 'stamina jelly timer', 'fountain of abundance', 'daily reset'],
    seoTitle: 'Cookie Run: Kingdom Event Timers & Guild Battle Reset Clock',
    metaDescription: 'Track live Cookie Run: Kingdom daily resets, Guild Battle boss rotations, stamina jelly refill timers, and kingdom event countdowns.',
    h1: 'Cookie Run: Kingdom Event Timers & Guild Battle Reset Clock',
    canonicalPath: '/tools/crk-event-timers',
    howToGuide: {
      overview: 'Monitor server reset times and set alerts so your stamina jellies and production buildings never sit full.',
      steps: [
        { title: 'Select Server Region', description: 'Choose Pure Vanilla, Hollyberry, or Dark Cacao server time zone.' },
        { title: 'View Live Countdown', description: 'Track Guild Battle ticket resets, Daily Quests, and Kingdom Pass ending.' },
        { title: 'Set Stamina Alarm', description: 'Input your current Stamina Jellies to calculate exact full-cap timestamp.' }
      ]
    },
    formulaExplained: {
      title: 'Stamina Jelly Regeneration Pace & Daily Server Reset Timing',
      details: 'Cookie Run: Kingdom operates on a unified global daily reset at 00:00 KST (Korea Standard Time), corresponding to 15:00 UTC, 10:00 AM EST, or 07:00 AM PST. At reset, players receive 3 daily Guild Battle tickets, daily quest checklists reset, and bounty attempts refresh. Stamina Jellies regenerate passively at a baseline rate of 1 Jelly every 5 minutes (300 seconds), equivalent to 12 Jellies per hour. To calculate full refill duration, the tool takes the missing capacity (MaxCap - CurrentJellies) and multiplies by 5 minutes: TotalMinutes = (MaxCap - CurrentJellies) * 5. Full refill time is added to the current system timestamp to project the exact clock time of energy overflow. Research upgrades in the Gnome Laboratory can slightly shorten the per-jelly timer.',
      mathSnippet: 'MinutesToFull = (StaminaMax - StaminaCurrent) * 5, DailyReset = 00:00 KST (15:00 UTC)'
    },
    faqs: [
      {
        question: 'What time is the daily server reset in Cookie Run: Kingdom?',
        answer: 'The daily reset occurs at exactly 00:00 KST (Korea Standard Time) every day. This translates to 15:00 UTC, 10:00 AM EST, and 07:00 AM PST. Daily bounties, guild tickets, daily gifts, and event mission quotas reset at this specific moment.'
      },
      {
        question: 'How fast do Stamina Jellies regenerate in CRK?',
        answer: 'Stamina Jellies regenerate at a baseline pace of 1 Jelly every 5 minutes (12 Jellies per hour). Refilling an empty 180-Jelly stamina bar takes exactly 900 minutes, or 15 hours. Certain Gnome Laboratory technology nodes can reduce recharge times by small percentage increments.'
      },
      {
        question: 'How often do Guild Battle boss tickets refresh and when does weekly tallying occur?',
        answer: 'Guild members receive 3 Guild Battle tickets every day at the 00:00 KST reset. Tickets do not roll over past the 9-ticket limit, so you should spend all 3 daily attempts. Weekly guild season calculation occurs every Sunday at 00:00 KST, locking boss battles temporarily for tallying.'
      },
      {
        question: 'When does the Fountain of Abundance reach full capacity?',
        answer: 'The Fountain of Abundance stores accumulated coins, EXP Star Jellies, and kingdom materials. Depending on your Fountain and Cookie Castle upgrade tier, the storage reservoir fills to its maximum cap in 8 to 14 hours, after which rewards stop generating until collected.'
      }
    ],
    proTips: [
      'Use all 3 Guild Battle attempts daily before weekly tallying begins to maximize Guild Trophies and Heroic Medals.'
    ],
    relatedToolIds: ['crk-team-builder', 'crk-production-chain-planner']
  },
  {
    id: 'afkj-daily-boss-planner',
    slug: 'afkj-daily-boss-planner',
    name: 'AFK Journey Dream Realm & Daily Boss Team Planner',
    gameId: 'afkj',
    categoryId: 'generators',
    icon: 'Swords',
    shortDescription: 'Plan meta team comps for Snow Stalker, Necrodrakon, Skyclops, King Croaker, and Lone Wolf Dream Realm bosses.',
    description: 'Optimize Dream Realm and Primal Lord boss scores in AFK Journey. Select daily boss targets, configure artifact spells (Starshard, Evocation), view faction counters, and simulate high-rank damage comps.',
    badge: 'Dream Realm',
    rating: 4.97,
    reviewsCount: 4120,
    userCount: '160k+ players',
    featured: true,
    tags: ['afk journey', 'dream realm', 'boss planner', 'necrodrakon', 'snow stalker', 'skyclops', 'king croaker'],
    seoTitle: 'AFK Journey Daily Boss Team Planner – Dream Realm Meta Comps',
    metaDescription: 'Optimize AFK Journey Dream Realm boss damage. Best team comps, Artifact selection, and positioning for Snow Stalker, Necrodrakon, and King Croaker.',
    h1: 'AFK Journey Dream Realm & Daily Boss Team Planner',
    canonicalPath: '/tools/afkj-daily-boss-planner',
    howToGuide: {
      overview: 'Choose today’s Dream Realm boss to view meta team lineups, artifact pairings, and positioning advice.',
      steps: [
        { title: 'Select Dream Realm Boss', description: 'Choose Snow Stalker, Necrodrakon, Skyclops, King Croaker, or Lone Wolf.' },
        { title: 'Equip Spell Artifact', description: 'Pair with Starshard Spell, Evocation Spell, or Crescent Spell.' },
        { title: 'View Damage Benchmarks', description: 'Check target DPS thresholds for Top 1% and Top 5% leaderboard ranks.' }
      ]
    },
    formulaExplained: {
      title: 'Boss Progression Heuristic & Meta Pairing Logic',
      details: 'For each Dream Realm and Primal Lord boss, the planner surfaces Endless Meta and accessible standard five-hero teams alongside optimal Artifact Spells and boss-mechanic strategies. The Account Investment Check multiplies your Base Resonance Level by 1.6 and applies a 1.45× multiplier when key carries and supports hold Mythic+ (+10 EX or higher) weapons to classify your expected leaderboard bracket (380+ Endless Meta, 240–379 Hell/Master, under 240 Early-Mid).',
      mathSnippet: 'Investment_Index = Round(Resonance_Level × 1.6 × (EX_Weapons_Unlocked ? 1.45 : 1.0))'
    },
    faqs: [
      { question: 'Why does having +10 Exclusive Equipment matter so much for Dream Realm bosses?', answer: 'Key boss carries like Odie, Marilee, and Lily May unlock huge true-damage, execute, or boss-disrupt mechanics at Mythic+ (+10 EX), which is why enabling the EX toggle raises your progression index by 1.45× into the Endless bracket.' },
      { question: 'What is the difference between Endless Meta comps and Standard F2P comps?', answer: 'Endless Meta teams pair Celestial/Hypogean staples like Phraesto, Elijah & Lailah, and Reinier for top-leaderboard haste and damage links, while Standard comps substitute accessible heroes like Thoran, Kruger, Koko, Odie, and Marilee.' },
      { question: 'Which Artifact Spell should I equip for Necrodrakon, Snow Stomper, and King Croaker?', answer: 'Starshard Spell leads on Necrodrakon and Snow Stomper for consistent true-damage bursts, while Tidesurge Spell is frequently favored on King Croaker and Necrodrakon Endless runs to speed up ultimate cycles before bubble wipes.' },
      { question: 'When do Dream Realm bosses rotate and how do I beat Primal Lords?', answer: 'Dream Realm bosses rotate daily at 00:00 UTC across Necrodrakon, Snow Stomper, King Croaker, Crystal Beetle, and Skyclops, while Primal Lords appear during seasonal world events with server-wide HP and seasonal magic/physical modifiers.' }
    ],
    proTips: [
      'Upgrade Odie and Marilee to Mythic+ (+10 Exclusive Weapon) immediately for execute mechanic and true damage shred.'
    ],
    relatedToolIds: ['afkj-team-builder', 'afkj-ascension-planner', 'afkj-resource-planner']
  },
  {
    id: 'afkj-ascension-planner',
    slug: 'afkj-ascension-planner',
    name: 'AFK Journey Hero Ascension & Acorn Calculator',
    gameId: 'afkj',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate hero soul sigils, duplicate copies, and faction acorns (Lightbearer, Wilder, Mauler, Graveborn) to Supreme+.',
    description: 'Plan hero ascension paths from Elite to Supreme+ and Paragon tiers. Compute duplicate copy requirements, faction acorn costs (Mauler, Wilder, Lightbearer, Graveborn Acorns), and Omniacorn counts for Celestials/Hypogeans.',
    badge: 'Ascension & Acorns',
    rating: 4.95,
    reviewsCount: 3680,
    userCount: '145k+ players',
    featured: true,
    tags: ['afk journey', 'ascension planner', 'acorn calculator', 'supreme plus', 'mythic plus', 'soul sigils'],
    seoTitle: 'AFK Journey Ascension & Faction Acorn Calculator',
    metaDescription: 'Calculate hero duplicates, soul sigils, and faction acorns required to reach Mythic+ and Supreme+ in AFK Journey.',
    h1: 'AFK Journey Hero Ascension & Acorn Calculator',
    canonicalPath: '/tools/afkj-ascension-planner',
    howToGuide: {
      overview: 'Input starting hero tier and target tier to calculate required dupes, sigils, and faction acorns.',
      steps: [
        { title: 'Select Faction & Hero Tier', description: 'Choose S-Level or A-Level hero and current tier (Epic, Mythic, Supreme).' },
        { title: 'Set Target Tier', description: 'Select desired target tier (e.g. Supreme+ or Paragon 1).' },
        { title: 'View Material Breakdown', description: 'Check required S/A-level copies, Faction Acorns, and Omniacorns.' }
      ]
    },
    formulaExplained: {
      title: 'Soul Sigil Duplicate & Faction Acorn Gates',
      details: 'Every ascension tier stores exact cumulative Soul Sigils and Faction Acorns from base rarity. Subtracting your current tier from your target tier yields exact remaining copies and acorns: 4-faction S-Level heroes start at Epic (1 copy) and need 8 total copies + 350 Faction Acorns (50 at Legendary, 100 at Mythic, 200 at Supreme) for Supreme+; A-Level heroes start at Elite and need 64 total copies + 200 Acorns; Celestial/Hypogean heroes require 14 total copies for Supreme+ and 0 Acorns.',
      mathSnippet: 'Remaining_Cost = Cumulative(Target_Tier) - Cumulative(Current_Tier)'
    },
    faqs: [
      { question: 'How many copies and Acorns does a 4-faction S-Level hero need from Epic to Supreme+?', answer: 'Taking an S-Level hero from base Epic (1 copy) to Supreme+ requires 7 additional copies (8 total) plus 350 Faction Acorns: 50 at Legendary, 100 at Mythic, and 200 at Supreme.' },
      { question: 'Why do Celestial and Hypogean heroes show 0 Acorns required?', answer: 'Celestial and Hypogean heroes ascend purely with Soul Sigil duplicates from Stargaze Station and Guild Store—requiring 14 total copies (13 extra from Epic) to hit Supreme+ and 0 Faction Acorns.' },
      { question: 'How many copies and Acorns do A-Level heroes need compared to S-Level?', answer: 'A-Level heroes start at Elite and demand 64 cumulative copies to reach Supreme+ (44 for Mythic+) alongside a single 200-Acorn gate at Supreme, plus 45/45/68/68 copies across Paragon 1 through 4.' },
      { question: 'Which Ascension tiers unlock Hero Focus, Exclusive Weapons, and Paragon?', answer: 'Legendary+ unlocks the Hero Focus passive, Mythic+ unlocks Exclusive Equipment (+1 to +25), Supreme+ unlocks Enhance Force, and Paragon 1 unlocks once you raise 25 distinct heroes to Supreme+.' }
    ],
    proTips: [
      'Prioritize ascending S-tier supports (Smokey, Rowan) and core DPS (Eironn, Carolina) to Mythic+ to unlock their Exclusive Weapons.'
    ],
    relatedToolIds: ['afkj-daily-boss-planner', 'afkj-resource-planner', 'afkj-summon-planner']
  },
  {
    id: 'afkj-resource-planner',
    slug: 'afkj-resource-planner',
    name: 'AFK Journey Hero Essence (Dust) & Leveling Planner',
    gameId: 'afkj',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: 'Calculate Hero Dust, Gold, and EXP required to reach Resonance Level 240+ and Season Level 500+.',
    description: 'Calculate Hero Essence (Dust) bottlenecks, Gold, and EXP costs across Resonance Levels. Input your daily AFK rewards rate, Fast Rewards multiplier, and Noble Path gains to calculate days until your next Resonance Wall unlock.',
    badge: 'Dust & Leveling',
    rating: 4.94,
    reviewsCount: 3340,
    userCount: '135k+ players',
    featured: false,
    tags: ['afk journey', 'hero essence', 'dust planner', 'resonance level', 'fast rewards', 'gold exp'],
    seoTitle: 'AFK Journey Hero Essence (Dust) & Resonance Level Planner',
    metaDescription: 'Calculate Hero Essence (Dust), EXP, and Gold needed for Resonance Level upgrades in AFK Journey.',
    h1: 'AFK Journey Hero Essence & Leveling Resource Planner',
    canonicalPath: '/tools/afkj-resource-planner',
    howToGuide: {
      overview: 'Input current Resonance Level and daily AFK income to project days required to cross dust walls.',
      steps: [
        { title: 'Enter Current & Target Resonance', description: 'Specify starting Resonance Level and target level (e.g., 240 or Season 500).' },
        { title: 'Input Daily AFK Rate', description: 'Enter hourly Hero Essence income and Instant AFK attempts.' },
        { title: 'View Time to Level Up', description: 'Analyze exact dust wall timestamps and gold budget.' }
      ]
    },
    formulaExplained: {
      title: 'Prorated Dust Wall & Daily AFK Income Formula',
      details: 'Pre-240 levels prorate Hero Essence across every individual level step (from 60/level under Lv 60 up to 800/level for Lv 180–199 and 1,200/level for Lv 200–239) so partial pushes like 181 to 189 track real progress, while Lv 240+ Resonance Synergy scales from 3,000+ Essence per level. Daily Dust income totals (Hourly Rate × 24) + (Instant AFK Claims × Hourly Rate × 2) + 800 Emporium Gold Dust + 200 Daily Quests, and Days to Target divides total Dust needed by daily income rounded up.',
      mathSnippet: 'Daily_Dust = (Hourly × 24) + (Instant_Claims × Hourly × 2) + 1,000'
    },
    faqs: [
      { question: 'Why does the planner prorate Hero Essence on every level below Resonance 240?', answer: 'In-game Essence walls happen every 10th level per hero across your 5 Resonating Hands, so spreading that 10-level gate smoothly across each single step ensures short pushes like 181 to 189 show accurate progress instead of zero.' },
      { question: 'What sources make up the 1,000 fixed daily Dust added to AFK generation?', answer: 'The planner adds 800 Hero Essence from the daily Gold Emporium purchase plus 200 from Daily Quest completions on top of your 24-hour passive AFK timer and 2-hour Instant AFK claims.' },
      { question: 'How does Hero Essence scaling change once you hit Resonance Level 240?', answer: 'After Level 240 unlocks Resonance Synergy, every single level consumes Hero Essence directly (starting around 3,000 per level and rising steadily), and excess Training Manuals can be converted at 3,300:1.' },
      { question: 'When should I spend Diamonds on extra Instant AFK attempts?', answer: 'Wait until you have pushed as far as possible in AFK Stages for the day before claiming free or 50/100-Diamond Instant AFK bundles, because each Instant claim snapshots your highest hourly Dust rate.' }
    ],
    proTips: [
      'Save Instant AFK claims for after pushing high AFK Stage campaign levels to maximize dust yield per hour.'
    ],
    relatedToolIds: ['afkj-ascension-planner', 'afkj-season-tracker']
  },
  {
    id: 'afkj-summon-planner',
    slug: 'afkj-summon-planner',
    name: 'AFK Journey Starlight & Wishlist Gacha Summon Planner',
    gameId: 'afkj',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate net pulls, pity counters (40 rate-up pity), wishlist odds, and Stargaze banner budgets.',
    description: 'Calculate total gacha summons from Rate-Up Letters, Invite Letters, Starlight Letters, and Diamonds. Plan Wishlist rosters (5 heroes per faction), compute 40-pull hard pity guarantees, and track Celestial/Hypogean Stargaze odds.',
    badge: 'Gacha & Pity',
    rating: 4.93,
    reviewsCount: 2980,
    userCount: '110k+ players',
    featured: false,
    tags: ['afk journey', 'summon planner', 'wishlist gacha', 'stargaze banner', 'rate up invite letter', 'diamonds'],
    seoTitle: 'AFK Journey Gacha Summon & Wishlist Pity Planner',
    metaDescription: 'Calculate Rate-Up invite pulls, Wishlist odds, 40-pull hard pity, and Stargaze banner costs in AFK Journey.',
    h1: 'AFK Journey Gacha Summon & Wishlist Pity Planner',
    canonicalPath: '/tools/afkj-summon-planner',
    howToGuide: {
      overview: 'Enter stored Diamonds and Invite Letters to evaluate pity progress and wishlist pull distributions.',
      steps: [
        { title: 'Input Currency & Letters', description: 'Enter Diamonds, Rate-Up Letters, Epic Letters, and Stargaze Crystals.' },
        { title: 'Select Banner Type', description: 'Choose All-Hero Banner (40 Pity), Rate-Up Banner, or Stargaze Station.' },
        { title: 'Review Odds & Guaranteed Pulls', description: 'View total pull capacity and probability of hitting target ascension dupes.' }
      ]
    },
    formulaExplained: {
      title: 'Banner Hard Pity & Currency Conversion Rules',
      details: 'Each banner enforces its true currency and pity cap: All-Hero Recruitment uses Invite Letters or Diamonds (2,700 per 10-pull with the 10% discount or 300 single) with a 60-pull hard pity; Rate-Up uses Rate-Up Letters or Diamonds at a flat 3,000 per 10-pull with a 40-pull hard pity and no 50/50 loss; Epic Recruitment accepts Epic Invite Letters only (30 pity); and Stargaze Station accepts Stellar Crystals only (40 pity). Guaranteed S-Level copies equal floor((Total_Pulls + Current_Pity) / Hard_Pity).',
      mathSnippet: 'Guaranteed_S_Copies = Floor((Total_Pulls + Current_Pity) / Banner_Hard_Pity)'
    },
    faqs: [
      { question: 'Why is the All-Hero hard pity 60 pulls while Rate-Up and Stargaze are 40 pulls?', answer: 'All-Hero Recruitment guarantees an S-Level wishlist drop every 60 summons and offers a 10% Diamond discount (2,700 per 10-pull), whereas Rate-Up (100% featured hero) and Stargaze Station (Celestial/Hypogean) have 40-pull hard pity caps.' },
      { question: 'Can I spend Diamonds on Epic Recruitment or Stargaze Station?', answer: 'No. Epic Recruitment strictly requires Epic Invite Letters (30 pity, 5.22% consolidated rate) and Stargaze Station strictly uses Stellar Crystals (40 pity), so the planner disables Diamond input when those banners are active.' },
      { question: 'How does the Rate-Up banner treat 10-pulls compared to All-Hero Recruitment?', answer: 'Rate-Up charges the full 3,000 Diamonds per 10-pull with no 10% discount, though every S-Level pulled on Rate-Up is 100% guaranteed to be the featured hero with zero 50/50 coin toss.' },
      { question: 'What happens if I leave Wishlist slots blank on All-Hero Recruitment?', answer: 'You must fill every faction slot on your All-Hero Wishlist to unlock summoning or force S-Level drops strictly from your chosen priority pool.' }
    ],
    proTips: [
      'Never leave empty slots on your Wishlist, or non-wishlist S-Level heroes will randomly drop instead.'
    ],
    relatedToolIds: ['afkj-ascension-planner', 'afkj-team-builder']
  },
  {
    id: 'afkj-team-builder',
    slug: 'afkj-team-builder',
    name: 'AFK Journey 5v5 Tactical Grid Team Builder',
    gameId: 'afkj',
    categoryId: 'generators',
    icon: 'Users',
    shortDescription: 'Build and test 5v5 battle grid team comps with faction synergy buffs, role balance, and artifact spells.',
    description: 'Interactive tactical grid team builder for AFK Journey. Place heroes on Frontline, Midline, and Backline tiles, trigger faction synergies (3-hero, 4-hero, 5-hero +15%-22% ATK/HP buffs), pair Artifact spells, and evaluate team counters.',
    badge: 'Grid Comps',
    rating: 4.96,
    reviewsCount: 3950,
    userCount: '155k+ players',
    featured: true,
    tags: ['afk journey', 'team builder', 'tactical grid', 'faction synergy', 'eironn comp', 'pvp arena'],
    seoTitle: 'AFK Journey 5v5 Tactical Grid Team Builder & Faction Synergy',
    metaDescription: 'Build tactical 5v5 team lineups in AFK Journey. Calculate faction synergy buffs, position tiles, and artifact spell pairings.',
    h1: 'AFK Journey 5v5 Tactical Grid Team Builder',
    canonicalPath: '/tools/afkj-team-builder',
    howToGuide: {
      overview: 'Drag and place 5 heroes onto the 3x5 battlefield grid to optimize tile positioning and faction synergy.',
      steps: [
        { title: 'Select 5 Heroes', description: 'Choose Tanks (Thoran, Antandra), DPS (Eironn, Odie), and Supports (Smokey, Hewynn).' },
        { title: 'Position on Grid', description: 'Assign tiles (Frontline tanks, Backline mages/marksmans).' },
        { title: 'Verify Faction Buffs', description: 'Check +15% to +22% HP/ATK bonus from faction matches.' }
      ]
    },
    formulaExplained: {
      title: 'Faction Synergy, Wildcard & Team Power Formula',
      details: 'Main factions (Lightbearer, Mauler, Wilder, Graveborn) grant +10% ATK & HP for 3 matching heroes, +14% for a 3+2 split, +18% for 4 matching, and +22% for all 5 matching. Each deployed Celestial or Hypogean acts as a wildcard toward your largest main faction and adds +1% ATK & HP on top. Estimated Team Power computes round(12,000 × (Resonance / 100)^1.85 × Ascension_Multiplier) per hero across active slots and scales the total by (1 + Synergy% / 100).',
      mathSnippet: 'Team_Power = Round(Active_Heroes × Hero_Est × (1 + (Base_Synergy% + CeleHypo_Count) / 100))'
    },
    faqs: [
      { question: 'What are the exact faction synergy percentages in AFK Journey?', answer: 'Deploying 3 heroes of the same main faction gives +10% ATK and HP, 3+2 split gives +14%, 4 of the same faction gives +18%, and 5 of the same faction gives the maximum +22% base faction bonus.' },
      { question: 'How do Celestial and Hypogean wildcards boost faction synergy?', answer: 'Every Celestial or Hypogean unit counts toward the headcount of your largest represented main faction—turning 3 Wilders into a 4-Wilder (+18%) threshold—and grants an extra +1% ATK & HP per Celestial/Hypogean deployed.' },
      { question: 'Which Ascension multipliers scale the estimated Team Power slider?', answer: 'The per-hero estimate multiplies 12,000 × (Resonance / 100)^1.85 by 1.0× for Epic, 1.25× for Legendary, 1.6× for Mythic+ (+10 EX), 2.0× for Supreme+ (+15 EX), and 2.35× for Paragon 1–4.' },
      { question: 'Which Artifact Spell pairs best with the default Eironn & Lily May Wilder core?', answer: 'Starshard Spell delivers high true-damage procs in PvE and Dream Realm, while Confining Spell locks enemy backlines in Supreme Arena and Tidesurge Spell accelerates Eironn and Ulmus ultimates.' }
    ],
    proTips: [
      'Place Thoran in front of your primary DPS hero so his Soul Retaliation skill absorbs deadly initial damage.'
    ],
    relatedToolIds: ['afkj-daily-boss-planner', 'afkj-ascension-planner']
  },
  {
    id: 'afkj-season-tracker',
    slug: 'afkj-season-tracker',
    name: 'AFK Journey Season Progression & Quest Tracker',
    gameId: 'afkj',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription: 'Track season resonance level, season artifacts, talent trees, daily resets, and event countdowns.',
    description: 'Stay ahead in AFK Journey seasonal updates (Song of Strife, Waves of Intrigue). Track Season Resonance cap, Season Talent Tree points, Supreme Arena resets, District Quests, and World Boss schedules.',
    badge: 'Season Progress',
    rating: 4.92,
    reviewsCount: 2710,
    userCount: '90k+ players',
    featured: false,
    tags: ['afk journey', 'season tracker', 'song of strife', 'waves of intrigue', 'season resonance', 'supreme arena'],
    seoTitle: 'AFK Journey Season Progression & Daily Reset Tracker',
    metaDescription: 'Track AFK Journey seasonal events, Season Resonance level caps, talent tree points, and daily server resets.',
    h1: 'AFK Journey Season Progression & Event Tracker',
    canonicalPath: '/tools/afkj-season-tracker',
    howToGuide: {
      overview: 'Monitor seasonal quest deadlines, Supreme Arena tallying times, and season level milestones.',
      steps: [
        { title: 'Select Season Chapter', description: 'Choose Song of Strife or current active season event.' },
        { title: 'Track Season Level', description: 'Record current Season Resonance Level (1 to 500+).' },
        { title: 'View Event Countdown', description: 'Track live countdowns for World Bosses and Supreme Arena reset.' }
      ]
    },
    formulaExplained: {
      title: 'UTC Server Reset Clock & Season Resonance Mechanics',
      details: 'The tracker reads live UTC system time every second to calculate exact countdowns to the next Daily Server Reset at 00:00 UTC and the Weekly Server Reset every Monday at 00:00 UTC using Date.UTC calendar boundaries. Alongside active season chapter notes (such as Veil of Memories Season 8, Crown of Ashes Season 7, and Tower of Memory Season 6), the Season Resonance slider tracks seasonal level investment (Lv 1 to 1,000) stacked atop your base Lv 240 Resonating Hall.',
      mathSnippet: 'Daily_Countdown = Next_00:00_UTC - Current_UTC_ms | Weekly_Countdown = Next_Monday_00:00_UTC - Current_UTC_ms'
    },
    faqs: [
      { question: 'What exact UTC time do AFK Journey daily and weekly resets happen?', answer: 'AFK Journey daily quests, Dream Realm attempts, and shop refreshes reset every day at 00:00 UTC, while Weekly Quests, Guild Chest tallies, Honor Duel rotations, and Supreme Arena brackets reset every Monday at 00:00 UTC.' },
      { question: 'How does Season Resonance work on top of base Resonance Level 240?', answer: 'Once your base Resonating Hall reaches Level 240, seasonal chapters introduce Season Manuals and Season Essence that level your Season Resonance from 1 up toward 1,000 alongside Season Magic Charms and Talent Trees.' },
      { question: 'What happens to Season Resonance levels and Magic Charms when a season ends?', answer: 'Seasonal levels, seasonal artifacts, and seasonal Magic Charms reset when the next ~4-month chapter launches, converting leftover progress into permanent end-of-season rewards and cosmetics.' },
      { question: 'Why can season start or end dates differ slightly across servers?', answer: 'Newer server districts enter active seasons on staggered schedules tied to server launch age before catching up, so always check your in-game Season tab for your district\'s exact unlock day.' }
    ],
    proTips: [
      'Complete District Quests as soon as they unlock to maximize Season Essence drops and push Season Resonance.'
    ],
    relatedToolIds: ['afkj-resource-planner', 'afkj-daily-boss-planner']
  },
  {
    id: 'mogo-sticker-tracker',
    slug: 'mogo-sticker-tracker',
    name: 'Monopoly GO Album Sticker & Duplicate Vault Tracker',
    gameId: 'mogo',
    categoryId: 'trackers',
    icon: 'Sparkles',
    shortDescription: 'Track active album sets (1–21), missing 4★/5★ stickers, gold duplicates, and vault star value (800-Star Wild Vault).',
    description: 'Complete sticker album completion and duplicate vault tracker for Monopoly GO. Check off stickers across all 21 sets, calculate total star value for the 800-Star Wild Sticker Vault, and flag tradeable 4-star and 5-star duplicates.',
    badge: 'Sticker Album',
    rating: 4.98,
    reviewsCount: 5240,
    userCount: '210k+ players',
    featured: true,
    tags: ['monopoly go', 'sticker tracker', 'album tracker', 'gold stickers', 'wild sticker', 'duplicate vault'],
    seoTitle: 'Monopoly GO Sticker Tracker & Duplicate Vault Calculator',
    metaDescription: 'Track your Monopoly GO sticker album sets, missing 4★ and 5★ cards, gold duplicates, and 800-star vault exchange progress.',
    h1: 'Monopoly GO Album Sticker & Duplicate Vault Tracker',
    canonicalPath: '/tools/mogo-sticker-tracker',
    howToGuide: {
      overview: 'Enter duplicate sticker counts across star tiers and mark owned progress across your seasonal album sets (1–21).',
      steps: [
        { title: 'Choose Target Vault', description: 'Pick the 250★ Orange, 450★ Blue, or 700★ Gold Safe Vault tier.' },
        { title: 'Enter Duplicates', description: 'Input regular (1★–5★) and Gold duplicate counts (Gold = 2× vault stars).' },
        { title: 'Track Album Sets', description: 'Record cards collected per set (9 stickers per set) for seasonal progress.' }
      ]
    },
    formulaExplained: {
      title: 'Vault Star Value Math',
      details: 'Duplicate vault value sums every extra sticker’s count multiplied by its star rating, doubling the value of Gold duplicates (so a 4-star Gold adds 8 stars and a 5-star Gold adds 10 stars). That combined star total is measured against Monopoly GO’s three active vault chests—250★ Orange, 450★ Blue, and 700★ Gold Safe—while album completion percentages divide your owned stickers across 21 sets (189 total stickers) by 189.',
      mathSnippet: 'Total_Stars = Sum(Dupes × Star_Rating × (Gold ? 2 : 1))'
    },
    faqs: [
      { question: 'When is the best time to open the 700-Star Gold Safe Vault?', answer: 'Wait until a Sticker Boom flash event (+50% extra stickers per pack) so every pack inside the 700-star vault drops bonus cards.' },
      { question: 'Do Gold duplicate stickers count for double stars in the vault?', answer: 'Yes. Gold duplicates always double their star rating toward vault chests—each 4-star Gold duplicate counts as 8 vault stars and each 5-star Gold duplicate counts as 10 stars.' },
      { question: 'How many total stickers and sets does the tracker measure?', answer: 'The album tracker spans 21 seasonal sets at 9 stickers per set (189 stickers total) and reports both overall completion percentage and completed set count.' },
      { question: 'Should you burn 4-star and 5-star duplicates inside a vault exchange?', answer: 'No—keep tradeable 4-star and 5-star duplicates (and extra Golds for Golden Blitz windows) out of manual star selection by using lower-tier 1★–3★ duplicates first.' }
    ],
    proTips: [
      'Save your 5-star duplicates for Golden Blitz trading windows or 1:1 direct trades rather than turning them into vault stars.'
    ],
    relatedToolIds: ['mogo-trade-matching', 'mogo-event-timers', 'mogo-free-dice-links']
  },
  {
    id: 'mogo-trade-matching',
    slug: 'mogo-trade-matching',
    name: 'Monopoly GO Safe Exchange Trade Matcher & Value Calculator',
    gameId: 'mogo',
    categoryId: 'calculators',
    icon: 'ArrowLeftRight',
    shortDescription: 'Calculate fair trade ratios (5★ for 5★, 15★ for 5★), verify Golden Blitz values, and follow anti-scam safe exchange.',
    description: 'Verify fair sticker trade offers in Monopoly GO. Match your duplicate 4-star and 5-star stickers with missing cards, calculate star trading exchange rates, and follow official Safe Exchange in-game protocols.',
    badge: 'Safe Trading',
    rating: 4.96,
    reviewsCount: 4180,
    userCount: '175k+ players',
    featured: true,
    tags: ['monopoly go', 'trade matching', 'safe exchange', 'golden blitz', '5 star trade', 'sticker trade ratio'],
    seoTitle: 'Monopoly GO Sticker Trade Matcher & Fair Value Calculator',
    metaDescription: 'Find fair sticker trades in Monopoly GO. Calculate 4★/5★ trade values, Golden Blitz exchange ratios, and avoid sticker scams.',
    h1: 'Monopoly GO Safe Exchange Trade Matcher',
    canonicalPath: '/tools/mogo-trade-matching',
    howToGuide: {
      overview: 'Input offered stickers and requested stickers to evaluate trade fairness and star equivalency.',
      steps: [
        { title: 'Select Offered Stickers', description: 'Choose duplicates you are willing to send (e.g. 2x 4-star cards or 15 stars).' },
        { title: 'Select Requested Card', description: 'Choose the missing 5-star card or Golden Blitz card you need.' },
        { title: 'Check Fairness Index', description: 'Review market ratio rating and turn on in-game Safe Exchange toggle.' }
      ]
    },
    formulaExplained: {
      title: 'Community Trade Value Estimate',
      details: 'Each side’s total vault star value multiplies sticker star rating by card quantity and doubles Gold cards (`4★ Gold = 8★`, `5★ Gold = 10★`). Dividing offered vault stars by requested vault stars gives the exchange ratio: values between `0.80×` and `1.50×` indicate balanced parity, under `0.80×` flags an undervalued offer, and above `1.50×` flags a multi-card star premium.',
      mathSnippet: 'Vault_Star_Ratio = Offered_Vault_Stars / Requested_Vault_Stars'
    },
    faqs: [
      { question: 'How does Safe Exchange work in Monopoly GO?', answer: 'Toggle "Make an exchange!" before sending a sticker so both players approve the trade before either card transfers. Proposed exchanges still count toward your 5 daily sends.' },
      { question: 'What ratio does the Trade Matcher treat as balanced?', answer: 'Offered-to-requested vault star ratios from 0.80× to 1.50× read as Balanced Community Star Ratio (~1:1 value), below 0.80× signals Below Star Parity, and above 1.50× indicates a High Star Premium.' },
      { question: 'Can you trade Gold stickers anytime?', answer: 'No—Gold stickers stay trade-locked until a Golden Blitz event makes 2 featured Gold cards temporarily tradeable with 5 dedicated Blitz sends.' },
      { question: 'How many stickers can you send per day?', answer: 'Every account has 5 regular sticker sends per day, plus 5 separate Golden Blitz sends reserved strictly for the two active Blitz stickers.' }
    ],
    proTips: [
      'Always use in-game Safe Exchange when trading with players outside your trusted friends list.'
    ],
    relatedToolIds: ['mogo-sticker-tracker', 'mogo-free-dice-links']
  },
  {
    id: 'mogo-free-dice-links',
    slug: 'mogo-free-dice-links',
    name: 'Monopoly GO Verified Free Dice Links & Daily Claim Tracker',
    gameId: 'mogo',
    categoryId: 'trackers',
    icon: 'Gift',
    shortDescription: 'Active verified daily free dice rolls, partner event tokens, and interactive "Claimed" checklist.',
    description: 'Get verified daily free dice links for Monopoly GO. Updated multiple times daily with official Scopely reward links (25 Free Dice, 30 Free Dice + Pink Pack, Partner Tokens) and an interactive account claim tracker.',
    badge: 'Free Dice',
    rating: 4.99,
    reviewsCount: 8900,
    userCount: '350k+ players',
    featured: true,
    tags: ['monopoly go', 'free dice links', 'daily dice', 'free rolls', 'partner tokens', 'dice claimer'],
    seoTitle: 'Monopoly GO Free Dice Links (Today) – Verified Rolls Tracker',
    metaDescription: 'Claim active verified daily free dice links for Monopoly GO. Interactive checklist to track claimed 25 & 30 free dice rolls.',
    h1: 'Monopoly GO Verified Free Dice Links & Daily Claim Tracker',
    canonicalPath: '/tools/mogo-free-dice-links',
    howToGuide: {
      overview: 'Click active dice links to claim free rolls directly in your Monopoly GO app and mark them as claimed.',
      steps: [
        { title: 'Check Active Links', description: 'View today’s tested and verified free dice links.' },
        { title: 'Click Claim Link', description: 'Tap link to launch Monopoly GO and claim 25–30 free rolls.' },
        { title: 'Mark as Claimed', description: 'Toggle checkbox so you don\'t re-open claimed links.' }
      ]
    },
    formulaExplained: {
      title: 'Official Free Dice Source Checklist',
      details: 'Scopely issues verified `mply.io` reward links across official Facebook, Instagram (`@monopolygo`), X (`@MonopolyGO`), and Support FAQ pages alongside the in-game 8-hour Shop Gift and Daily Quick Wins. Because official links pay ~25–30 dice once per account and expire within roughly 48–72 hours once your account reaches Net Worth Level 15, this checklist tracks which of the five official channels you have already checked today.',
      mathSnippet: 'Checked_Channels = Count(Completed_Official_Sources / 5)'
    },
    faqs: [
      { question: 'Why do Monopoly GO dice links say "Already Claimed" or fail to open?', answer: 'Each official Scopely reward link can only be redeemed once per account, expires after roughly 48–72 hours, and requires Net Worth Level 15 unlocked to activate the Album and link redemptions.' },
      { question: 'Why does this tracker verify official channels instead of scraping live links?', answer: 'Official mply.io reward URLs rotate daily and expire quickly, so linking straight to Scopely’s official Facebook, Instagram, X, and Support channels prevents dead buttons and blocks third-party phishing scams.' },
      { question: 'How many free dice rolls do official social links usually pay?', answer: 'Most verified Scopely social drops award 25 to 30 free dice rolls each, occasionally paired with extra sticker packs or seasonal partner event tokens.' },
      { question: 'Can you get banned for claiming Scopely social dice links?', answer: 'No. Links published on Scopely’s official social handles and support portal are legitimate developer promotions—never enter your Monopoly GO login credentials on third-party dice generator websites.' }
    ],
    proTips: [
      'Bookmark this page and check back at 12 PM EST and 8 PM EST for newly published reward links.'
    ],
    relatedToolIds: ['mogo-event-timers', 'mogo-sticker-tracker']
  },
  {
    id: 'mogo-event-timers',
    slug: 'mogo-event-timers',
    name: 'Monopoly GO Flash Event Timers & Schedule Clock',
    gameId: 'mogo',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription: 'Live countdowns for High Roller, Wheel Boost, Golden Blitz, Mega Heist, Sticker Boom, and Solo Milestones.',
    description: 'Stay on top of Monopoly GO daily flash events and banner tournaments. Track High Roller (+500x multiplier), Wheel Boost (2x spins), Sticker Boom (+50% stickers), Landmark Rush, and Golden Blitz schedules.',
    badge: 'Event Schedule',
    rating: 4.95,
    reviewsCount: 3820,
    userCount: '160k+ players',
    featured: false,
    tags: ['monopoly go', 'event timers', 'high roller', 'wheel boost', 'sticker boom', 'golden blitz', 'flash events'],
    seoTitle: 'Monopoly GO Flash Event Timers & Today’s Schedule',
    metaDescription: 'Track live Monopoly GO daily flash events: High Roller, Wheel Boost, Sticker Boom, Mega Heist, and Golden Blitz countdowns.',
    h1: 'Monopoly GO Flash Event Timers & Schedule Clock',
    canonicalPath: '/tools/mogo-event-timers',
    howToGuide: {
      overview: 'Monitor active and upcoming flash event boost windows to stack Wheel Boost and High Roller.',
      steps: [
        { title: 'View Active Boosts', description: 'See currently active flash events and remaining duration.' },
        { title: 'Check Upcoming Schedule', description: 'Plan dice spending around Sticker Boom and Wheel Boost times.' },
        { title: 'Set Event Reminders', description: 'Prepare saved dice for High Roller 500x multiplier windows.' }
      ]
    },
    formulaExplained: {
      title: 'US Eastern DST & Quick Wins Reset Schedule',
      details: 'The schedule clock detects whether `America/New_York` is in Daylight Saving Time (`EDT`, UTC-4) or Standard Time (`EST`, UTC-5) and targets the next 9:00 AM Eastern reset (`13:00 UTC` during EDT and `14:00 UTC` during EST). It ticks second-by-second to both the daily Quick Wins reset and the Monday weekly reset, while documenting variable flash events whose exact spawn windows Scopely rotates dynamically.',
      mathSnippet: 'Daily_Reset_UTC = isEasternDST ? 13:00 UTC : 14:00 UTC'
    },
    faqs: [
      { question: 'What time do Monopoly GO Daily Quick Wins reset in UTC?', answer: 'Daily Quick Wins reset around 9:00 AM US Eastern Time, which translates to 13:00 UTC during Daylight Saving Time (EDT) and 14:00 UTC during Eastern Standard Time (EST).' },
      { question: 'When does the Weekly Quick Wins Purple Pack bar reset?', answer: 'The seven-day Quick Wins milestone bar resets each Monday alongside the 13:00–14:00 UTC daily reset boundary.' },
      { question: 'Why are High Roller, Sticker Boom, and Wheel Boost not on a fixed countdown?', answer: 'Scopely dynamically varies flash event timing across patches, regions, and milestone rewards, so no fixed global clock can accurately predict exact daily start times.' },
      { question: 'Which flash events pair best when hoarding dice or cash?', answer: 'Combine Wheel Boost (double Color Wheel spins) with Sticker Boom (+50% extra stickers per pack) while clearing full-hotel boards, and save big cash pools for Builder’s Bash discounts.' }
    ],
    proTips: [
      'Log into Monopoly GO during overlapping Wheel Boost and Sticker Boom windows for maximum sticker pack gains.'
    ],
    relatedToolIds: ['mogo-free-dice-links', 'mogo-upgrade-cost-planner']
  },
  {
    id: 'mogo-shield-finder',
    slug: 'mogo-shield-finder',
    name: 'Monopoly GO Landmark Shield Defense & Risk Calculator',
    gameId: 'mogo',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription: 'Calculate shield capacity (3-5 max), rebuild costs vs shield maintenance, and Bank Heist cash protection.',
    description: 'Protect your board cash and landmarks in Monopoly GO. Track shield capacity, calculate rebuilding costs after Shutdown attacks versus rolling for full shield replenishment, and optimize stored cash balance before Bank Heists.',
    badge: 'Shield Defense',
    rating: 4.91,
    reviewsCount: 2450,
    userCount: '80k+ players',
    featured: false,
    tags: ['monopoly go', 'shield finder', 'landmark defense', 'bank heist protection', 'shutdown rebuild', 'shields'],
    seoTitle: 'Monopoly GO Landmark Shield Defense & Risk Calculator',
    metaDescription: 'Calculate shield defense costs, landmark rebuild economics, and Bank Heist cash loss risk in Monopoly GO.',
    h1: 'Monopoly GO Landmark Shield Defense & Risk Calculator',
    canonicalPath: '/tools/mogo-shield-finder',
    howToGuide: {
      overview: 'Input current shields and board landmark stage to calculate repair costs versus dice needed to refill shields.',
      steps: [
        { title: 'Enter Shield Count', description: 'Input current active shields (0 to 5 max).' },
        { title: 'Enter Stored Cash', description: 'Input unspent cash balance to calculate Bank Heist loss exposure.' },
        { title: 'Evaluate Rebuild Strategy', description: 'Determine whether to leave board empty or maintain full shields.' }
      ]
    },
    formulaExplained: {
      title: 'Shutdown Defense vs Bank Heist Mechanics',
      details: 'Missing shields equal your maximum capacity (3, 4, or 5) minus current active shields. Because a standard 40-tile board carries 4 shield tiles, refilling each missing shield at 1× takes about 10 rolls on average. Meanwhile, repairing an unshielded landmark after a Shutdown attack costs 50% of that landmark’s upgrade price, whereas Bank Heists ignore shields completely and scale with stored cash, Net Worth, and attacker multiplier.',
      mathSnippet: 'Shutdown_Repair_Cost = Upgrade_Cost × 0.50 | Est_Rolls_1x = Missing_Shields × 10'
    },
    faqs: [
      { question: 'Is it better to leave landmarks unbuilt to avoid Shutdowns?', answer: 'Yes. If you cannot finish all 25 upgrades on a board in one sitting, leaving landmarks empty eliminates Shutdown damage completely while waiting for enough cash.' },
      { question: 'Why does the calculator estimate ~10 rolls per missing shield at 1×?', answer: 'A standard Monopoly GO board has 40 spaces with 4 active Shield tiles (10% chance per roll on average), so restoring 2 missing shields averages around 20 single-roll drops.' },
      { question: 'Do shields protect your unspent cash from Bank Heists?', answer: 'No—shields only block Landmark Shutdown attacks. Large unspent cash reserves remain exposed to Bank Heist raids regardless of how many shields you hold.' },
      { question: 'What happens if you land on a Shield tile while already at max capacity?', answer: 'Landing on a Shield tile at full capacity refunds the exact dice spent on that roll (counted toward net roll efficiency).' }
    ],
    proTips: [
      'Always roll on 1x multiplier until you land on Shield tiles to refill your shields efficiently without wasting dice.'
    ],
    relatedToolIds: ['mogo-upgrade-cost-planner', 'mogo-event-timers']
  },
  {
    id: 'mogo-upgrade-cost-planner',
    slug: 'mogo-upgrade-cost-planner',
    name: 'Monopoly GO Board Upgrade & Net Worth Cost Planner',
    gameId: 'mogo',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: 'Calculate total board completion cash (25 house upgrades), Builder\'s Bash discounts, and net worth milestone levels.',
    description: 'Calculate exact cash required to upgrade landmarks and complete boards in Monopoly GO. Compute board completion costs (Board 1 to 500+), calculate Builder\'s Bash discount savings (-30% / -50%), and plan Net Worth level milestone rewards.',
    badge: 'Board Upgrade',
    rating: 4.94,
    reviewsCount: 3150,
    userCount: '125k+ players',
    featured: true,
    tags: ['monopoly go', 'upgrade cost planner', 'board cost', 'builders bash', 'landmark cost', 'net worth level'],
    seoTitle: 'Monopoly GO Board Upgrade Cost & Builder’s Bash Calculator',
    metaDescription: 'Calculate cash required to complete Monopoly GO boards, landmark upgrade costs, and Builder\'s Bash discount savings.',
    h1: 'Monopoly GO Board Upgrade & Net Worth Cost Planner',
    canonicalPath: '/tools/mogo-upgrade-cost-planner',
    howToGuide: {
      overview: 'Enter your cheapest 1st landmark upgrade cost to estimate total cash required to finish all 25 upgrades on the board.',
      steps: [
        { title: 'Input 1st Upgrade Cost', description: 'Check the cheapest initial landmark upgrade on a fresh board.' },
        { title: 'Apply Builder\'s Bash', description: 'Select the active Builder\'s Bash discount tier (-10% to -50%).' },
        { title: 'Review 112×–115× Estimate', description: 'Use the 115× safe buffer to finish all 5 landmarks in one sitting.' }
      ]
    },
    formulaExplained: {
      title: 'Community 112× Board Cost Estimator',
      details: 'Every board contains 5 landmarks with 5 upgrade stages each (25 total upgrades). Rather than guessing a stale flat table per board number, multiplying your fresh board’s cheapest first landmark upgrade by `112×` estimates total full-board cash (with `115×` as a safe buffer against late-upgrade spikes). Toggling Builder’s Bash applies your active `-10%` to `-50%` discount multiplier across the board total and displays exact billions saved.',
      mathSnippet: 'Est_Board_Cost = First_Upgrade_Cost × 112 × (1 - Discount%)'
    },
    faqs: [
      { question: 'Why does the planner multiply your 1st landmark upgrade by 112× instead of using Board Number?', answer: 'Scopely scales board prices dynamically by account Net Worth and game updates, whereas the sum of all 25 upgrades consistently stays near 112× (or 115× safely) of the opening cheapest landmark cost.' },
      { question: 'How much does Builder’s Bash reduce board completion cost?', answer: 'Builder’s Bash applies tiered discounts ranging from 10% up to 50% off landmark upgrades—for example, a 30% discount cuts a $95.20B board down to $66.64B.' },
      { question: 'How many total upgrades are on each Monopoly GO board?', answer: 'Every board consists of 5 landmarks with 5 upgrade levels apiece, meaning 25 upgrades complete the board and award Net Worth, dice, and board-clear cash.' },
      { question: 'Why should you save up for the 115× safe buffer before building?', answer: 'Clearing all 25 upgrades in one sitting during Builder’s Bash or Landmark Rush avoids leaving partially built landmarks vulnerable to Shutdown attacks overnight.' }
    ],
    proTips: [
      'Save your cash and upgrade boards exclusively during Builder\'s Bash or Landmark Rush flash events for bonus dice rewards.'
    ],
    relatedToolIds: ['mogo-event-timers', 'mogo-shield-finder']
  },
  {
    id: 'sk-damage-calc',
    slug: 'sk-damage-calc',
    name: 'Seven Knights Re:BIRTH Damage Output Calculator',
    gameId: 'sk',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription: 'Calculate skill damage, crit multipliers, and resistance shred for PvE boss raids.',
    description: 'Calculate your hero damage output in Seven Knights Re:BIRTH. Analyze skill coefficients, critical damage multipliers, enemy defense shred, and damage resistance for optimal raid loadouts.',
    badge: 'Damage Calc',
    rating: 4.95,
    reviewsCount: 3500,
    userCount: '130k+ players',
    featured: true,
    tags: ['seven knights rebirth', 'damage calculator', 'pve raid', 'skill coefficients', 'dmg shred'],
    seoTitle: 'Seven Knights Re:BIRTH Damage Output Calculator',
    metaDescription: 'Calculate Seven Knights Re:BIRTH hero damage. Analyze skill coefficients, crit multipliers, and DEF shred for raid boss loadouts.',
    h1: 'Seven Knights Re:BIRTH Damage Output Calculator',
    canonicalPath: '/tools/sk-damage-calc',
    howToGuide: {
      overview: 'Configure hero stats and skill coefficients to simulate damage output against various boss resistance profiles.',
      steps: [
        { title: 'Input Hero Stats', description: 'Enter hero level, ATK, and crit damage.' },
        { title: 'Add Skill Multipliers', description: 'Input active skill coefficients.' },
        { title: 'Apply Resistance Shred', description: 'Enter enemy defense rating and defense shred percentage.' }
      ]
    },
    formulaExplained: {
      title: 'Seven Knights Damage Mitigation & Buff Formula',
      details: 'Effective Attack scales Hero Base ATK by both your Formation slot bonus (such as +100% Backline Solo DPS) and passive team ATK buffs, then multiplies by the active skill coefficient percentage. Unless Ignore Defense is active, Enemy Defense is reduced by your defense shred percentage and plugged into Seven Knights’ diminishing defense factor `1000 / (1000 + EffectiveDEF)` before multiplying by Critical Damage% (when critting) and `1.30×` for Lethal Attack.',
      mathSnippet: 'Final_Damage = Raw_Skill_DMG × (1000 / (1000 + EffectiveDEF)) × CritMult × LethalMult'
    },
    faqs: [
      { question: 'How does the 1000-Defense mitigation curve scale in Seven Knights Re:BIRTH?', answer: 'Incoming base skill damage is multiplied by 1000 / (1000 + EffectiveDEF), meaning 1,000 defense halves damage (50% mitigation) while 2,000 defense reduces it by 67%.' },
      { question: 'How much extra damage does Lethal Attack add in this calculator?', answer: 'Toggling Lethal Attack active applies a flat 1.30× (+30%) damage amplification after defense mitigation, stacking multiplicatively with Critical Damage.' },
      { question: 'Should backline solo carries stack ATK buffs or Defense Shred first?', answer: 'Combining backline formation (+100% ATK) with defense shred against high-DEF raid bosses outperforms raw ATK alone because lowering defense directly lifts the 1000 / (1000 + DEF) factor.' },
      { question: 'What changes when Ignore Defense (Penetration) is enabled?', answer: 'Enabling Ignore Defense sets Effective Defense to 0 so the defense mitigation factor becomes 1.00 (0% reduction), bypassing enemy armor completely.' }
    ],
    proTips: [
      'Prioritize defense shred for bosses with high innate damage reduction.'
    ],
    relatedToolIds: ['sk-team-builder', 'sk-gear-manager']
  },
  {
    id: 'sk-gear-manager',
    slug: 'sk-gear-manager',
    name: 'Seven Knights Re:BIRTH Gear Sell/Keep Valuation Tool',
    gameId: 'sk',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription: 'Evaluate gear stats (sub-stats, set bonuses) to decide whether to sell, craft, or keep for hero builds.',
    description: 'Determine the value of your gear. Input base stats, sub-stats, and set bonuses to evaluate if gear should be sold for materials or kept for end-game hero builds.',
    badge: 'Gear Valuation',
    rating: 4.92,
    reviewsCount: 2800,
    userCount: '100k+ players',
    featured: false,
    tags: ['seven knights rebirth', 'gear valuation', 'sell or keep', 'gear stats'],
    seoTitle: 'Seven Knights Re:BIRTH Gear Sell/Keep Valuation Tool',
    metaDescription: 'Evaluate your Seven Knights Re:BIRTH gear stats. Determine whether to sell, upgrade, or keep gear pieces based on sub-stats and sets.',
    h1: 'Seven Knights Re:BIRTH Gear Sell/Keep Valuation Tool',
    canonicalPath: '/tools/sk-gear-manager',
    howToGuide: {
      overview: 'Enter gear piece stats to receive a keep/sell recommendation based on current meta gear standards.',
      steps: [
        { title: 'Input Gear Details', description: 'Select slot (Weapon 1/2, Armor 1/2, Accessory), base stat, and sub-stat values.' },
        { title: 'Check Set Bonus', description: 'Select verified set (Dragon Slayer, Destruction, Swiftness, Guardian, Bloodthirst).' },
        { title: 'View Valuation', description: 'Receive recommendation: Keep, Sell, or Upgrade.' }
      ]
    },
    formulaExplained: {
      title: 'Gear Utility Scoring & Salvage Valuation Formula',
      details: 'Each of the four substat rolls is checked against slot synergy: Weapons favor Crit Rate, Lethal Attack, Attack %, and Speed, while Armor and Accessory slots favor Counter Rate, Block Rate, Max HP %, and Defense %. Matching substats score `25 × (Value / 6.0)` points while off-slot substats score 12 points; the subtotal multiplies by Grade (`1.2×` Mythic, `1.0×` Legendary, `0.75×` Epic, `0.5×` Rare), caps at 100, and calculates salvage gold from base grade value scaled by `+15%` per refinement level.',
      mathSnippet: 'Score = Min(100, Round(Sum(SubstatScores) × GradeMult)) | SellGold = Floor(BaseGold × (1 + 0.15 × Level))'
    },
    faqs: [
      { question: 'What equipment slots can each Seven Knights hero wear?', answer: 'Every hero equips five items total: Weapon Slot 1, Weapon Slot 2, Armor Slot 1, Armor Slot 2, and one Accessory.' },
      { question: 'Which substats score highest on Weapons vs Armors?', answer: 'Weapons award synergy points for Crit Rate %, Lethal %, Attack %, and Speed, whereas Armors and Accessories reward Counter Rate %, Block Rate %, Max HP %, and Defense %.' },
      { question: 'When does the valuation tool recommend Reroll vs Keep vs Sell?', answer: 'Rare items always flag Sell; scores ≥ 88 mark Keep God-Roll; scores ≥ 58 or 2+ matching stats mark Keep Solid; Mythic/Legendary items below those thresholds recommend Reroll.' },
      { question: 'Does refinement level raise salvage gold value?', answer: 'Yes—refinement adds +15% per level (+0 to +15) on top of the grade base gold (up to 95,000 base Gold for Mythic pieces).' }
    ],
    proTips: [
      'Sell gear with poor sub-stats early on; don\'t waste upgrade gold on non-meta pieces.'
    ],
    relatedToolIds: ['sk-damage-calc', 'sk-shop-optimizer']
  },
  {
    id: 'sk-team-builder',
    slug: 'sk-team-builder',
    name: 'Seven Knights Re:BIRTH 5v5 Team Builder',
    gameId: 'sk',
    categoryId: 'generators',
    icon: 'Users',
    shortDescription: 'Build 5v5 teams with optimized positioning, role balancing, and hero synergies.',
    description: 'Construct 5v5 teams for Arena and PvE. Balance front-line tanks with back-line support and DPS, optimizing for faction bonuses and skill synergies.',
    badge: 'Team Builder',
    rating: 4.96,
    reviewsCount: 4200,
    userCount: '170k+ players',
    featured: true,
    tags: ['seven knights rebirth', 'team builder', 'arena comps', 'synergy'],
    seoTitle: 'Seven Knights Re:BIRTH 5v5 Team Builder',
    metaDescription: 'Build optimized Seven Knights Re:BIRTH teams. Balance roles, calculate synergies, and optimize positioning for Arena and PvE.',
    h1: 'Seven Knights Re:BIRTH 5v5 Team Builder',
    canonicalPath: '/tools/sk-team-builder',
    howToGuide: {
      overview: 'Arrange 5 heroes on the 5v5 team slots to achieve maximum synergy and role balance.',
      steps: [
        { title: 'Select Heroes', description: 'Choose 5 heroes covering Tank, DPS, Support, and Utility roles.' },
        { title: 'Check Role Balance', description: 'Ensure you have adequate healing/shielding and front-line protection.' },
        { title: 'Review Synergies', description: 'Verify skill synergy and party-wide buffs.' }
      ]
    },
    formulaExplained: {
      title: '5-Position Formation & Role Balance Method',
      details: 'Your five-hero roster assigns units across slots `POS 1` through `POS 5` from core Defense, Universal, Support, and Offense archetypes across Light, Fire, Dark, Ice, and Water elements. Placing durable tanks and sustain units in frontline slots shields fragile Offense carries in backline damage slots while covering key Arena and Raid buff roles.',
      mathSnippet: 'Balanced_Squad = Frontline (Defense + Universal) + Support + Primary Offense Carries (5 Slots)'
    },
    faqs: [
      { question: 'What is a reliable 5-hero starter core for PvE Raids?', answer: 'Pairing at least one Defense tank (Rudy or Evan), one Support healer (Karin), and three Offense or Universal damage dealers/buffers (such as Dellons, Eileene, and Rachel) covers survival and burst.' },
      { question: 'Which Seven Knights heroes appear in the builder pool?', answer: 'The interactive selector includes Rudy, Evan, Karin, Eileene, Jave, Spike, Rachel, Dellons, Kris, and Lene with their Offense, Defense, Universal, and Support classifications.' },
      { question: 'Why does slot order across POS 1 to POS 5 matter in Seven Knights?', answer: 'Positioning determines which heroes absorb standard enemy targeting in the frontline versus receiving protective backline formation ATK scaling.' },
      { question: 'How do you edit or clear a single position without resetting the whole lineup?', answer: 'Click any occupied slot to swap its hero from the roster grid below, or click the corner × button on that card to empty only that position.' }
    ],
    proTips: [
      'Experiment with position order; some heroes have passive buffs tied to their position in the lineup.'
    ],
    relatedToolIds: ['sk-damage-calc', 'sk-gacha-planner']
  },
  {
    id: 'sk-ruby-calc',
    slug: 'sk-ruby-calc',
    name: 'Seven Knights Re:BIRTH Ruby Efficiency Calculator',
    gameId: 'sk',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription: 'Plan ruby farming, evaluate daily ruby income, and prioritize ruby spending.',
    description: 'Optimize your ruby economy. Track daily ruby income sources, calculate efficiency of ruby spending in shop vs summons, and plan for upcoming featured banner pulls.',
    badge: 'Ruby Planner',
    rating: 4.93,
    reviewsCount: 3100,
    userCount: '120k+ players',
    featured: false,
    tags: ['seven knights rebirth', 'ruby calculator', 'economy', 'spending optimization'],
    seoTitle: 'Seven Knights Re:BIRTH Ruby Efficiency Calculator',
    metaDescription: 'Plan your Seven Knights Re:BIRTH ruby economy. Calculate income, optimize spending, and plan banner pulls.',
    h1: 'Seven Knights Re:BIRTH Ruby Efficiency Calculator',
    canonicalPath: '/tools/sk-ruby-calc',
    howToGuide: {
      overview: 'Track ruby sources and set spending priorities to maximize progression efficiency.',
      steps: [
        { title: 'Input Ruby Income', description: 'Enter daily/weekly ruby sources (dailies, arena, login).' },
        { title: 'Set Spending Priorities', description: 'Define must-buy items vs optional summons.' },
        { title: 'View Efficiency', description: 'Receive spending recommendations based on your current goal.' }
      ]
    },
    formulaExplained: {
      title: 'Daily/Weekly Ruby Income & 100-Pity Timeline Formula',
      details: 'Net daily income combines 60 daily mission rubies, 2 rubies per fodder hero leveled to Lv 30, and an optional +100 Monthly Subscription bonus minus 50 rubies per daily key refill. Weekly income sums your selected Arena tier payout (`200` to `1,200`), Guild Raid reward, and `300` weekly mission rubies. Adding projected daily and `(Days / 7) × Weekly` income onto current rubies forecasts future pulls at 100 rubies each and divides any ruby deficit by average daily-equivalent income to estimate days to goal.',
      mathSnippet: 'ProjectedRubies = Current + (NetDaily × Days) + (TotalWeekly × Days / 7)'
    },
    faqs: [
      { question: 'How many rubies are needed for a 100-pull hard pity guarantee?', answer: 'Single pulls cost 100 rubies each (1,000 per 10-pull), so reaching a full 100-pull guarantee from zero pity requires 10,000 rubies.' },
      { question: 'How does daily Lv 30 fodder farming generate rubies?', answer: 'Leveling a fodder hero to Level 30 awards +2 rubies per unit; leveling 10 fodder heroes daily covers +20 rubies toward offsetting key refills.' },
      { question: 'What fixed daily and weekly income sources are built into the planner?', answer: 'The model automatically credits 60 rubies per day from daily missions and 300 rubies per week from weekly missions on top of your Arena tier, Guild Raid payout, fodder farming, and optional 100/day subscription.' },
      { question: 'Why can too many daily key refills shrink net summon savings?', answer: 'Each key refill deducts 50 rubies per day from net daily income, so buying more refills than your fodder leveling earns slows progress toward 10,000-ruby pity reserves.' }
    ],
    proTips: [
      'Save rubies for meta-defining hero banners.'
    ],
    relatedToolIds: ['sk-shop-optimizer', 'sk-gacha-planner']
  },
  {
    id: 'sk-shop-optimizer',
    slug: 'sk-shop-optimizer',
    name: 'Seven Knights Re:BIRTH Shop Value Optimizer',
    gameId: 'sk',
    categoryId: 'calculators',
    icon: 'ShoppingCart',
    shortDescription: 'Compare shop pack values, identify efficient bundles, and plan resource purchases.',
    description: 'Maximize your resources. Compare the value of different shop bundles, identify the most efficient purchase options for rubies, materials, and hero growth items.',
    badge: 'Shop Value',
    rating: 4.91,
    reviewsCount: 2600,
    userCount: '90k+ players',
    featured: false,
    tags: ['seven knights rebirth', 'shop optimizer', 'pack value', 'resource purchase'],
    seoTitle: 'Seven Knights Re:BIRTH Shop Value Optimizer',
    metaDescription: 'Maximize value in Seven Knights Re:BIRTH. Compare shop bundles and identify the most efficient resource purchases.',
    h1: 'Seven Knights Re:BIRTH Shop Value Optimizer',
    canonicalPath: '/tools/sk-shop-optimizer',
    howToGuide: {
      overview: 'Compare bundle contents and costs to find the best value for your real-money or ruby purchases.',
      steps: [
        { title: 'Input Shop Bundle', description: 'Enter bundle cost and contents (e.g. rubies, materials, summon tickets).' },
        { title: 'Compare Values', description: 'View cost per unit of resource.' },
        { title: 'Optimize Purchase', description: 'Prioritize bundles with lowest cost per unit.' }
      ]
    },
    formulaExplained: {
      title: 'Shop Pack Ruby-Equivalent & ROI Formula',
      details: 'Each shop pack converts every included resource into a common ruby benchmark (`1 Summon Ticket = 100 Rubies`, `1 Adventure Key = 0.5 Rubies`, `1M Gold = 120 Rubies`, `1 Reforge Stone = 25 Rubies`) added to direct rubies. Dividing `TotalRubyEquivalent / 100` yields the pack’s baseline USD value (at $1.00 per 100 rubies), dividing baseline USD by pack price yields Value Ratio % (300%+ God Tier, 200%+ Excellent, 130%+ Modest, under 130% Trap), and dividing price by effective summons calculates cost per pull.',
      mathSnippet: 'ValueRatio% = Round(((TotalRubyEquiv / 100) / PackPriceUSD) × 100)'
    },
    faqs: [
      { question: 'How does the optimizer convert bundle items into ruby equivalents?', answer: 'In its calculation engine, each Summon Ticket counts as 100 rubies, Adventure Keys count as 0.5 rubies each, 1M Gold adds 120 rubies, and Reforge Stones add 25 rubies each.' },
      { question: 'What Value Ratio qualifies a pack as God Tier vs Trap?', answer: 'Packs hitting 300%+ baseline value earn God Tier (Must Buy), 200%–299% earn Excellent Value, 130%–199% mark Modest Deal, and below 130% flag Trap / Poor Value.' },
      { question: 'How is Effective Cost Per Summon calculated?', answer: 'The tool divides the pack’s USD price by the sum of its Summon Tickets plus Direct Rubies divided by 100, benchmarking against the $1.00 per pull baseline.' },
      { question: 'Can you test custom in-game event packs beyond the four presets?', answer: 'Yes—select any preset tab and edit its price, rubies, tickets, keys, gold, and reforge stones live to check its true value percentage.' }
    ],
    proTips: [
      'Focus on packs that offer long-term progression materials rather than just immediate, temporary boosts.'
    ],
    relatedToolIds: ['sk-ruby-calc', 'sk-gear-manager']
  },
  {
    id: 'sk-gacha-planner',
    slug: 'sk-gacha-planner',
    name: 'Seven Knights Re:BIRTH Gacha Summon Planner',
    gameId: 'sk',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Plan summon budgets, track pity counts, and calculate pull probabilities for featured banners.',
    description: 'Plan your gacha pulls. Track your pity progress, calculate the number of summons needed for a featured hero, and estimate probabilities for successful pulls based on current ruby reserves.',
    badge: 'Gacha Planner',
    rating: 4.94,
    reviewsCount: 3200,
    userCount: '140k+ players',
    featured: true,
    tags: ['seven knights rebirth', 'gacha planner', 'pity tracker', 'summons'],
    seoTitle: 'Seven Knights Re:BIRTH Gacha Summon Planner',
    metaDescription: 'Plan Seven Knights Re:BIRTH pulls. Track pity, calculate summon needs, and estimate success probabilities.',
    h1: 'Seven Knights Re:BIRTH Gacha Summon Planner',
    canonicalPath: '/tools/sk-gacha-planner',
    howToGuide: {
      overview: 'Input ruby/ticket counts to track pity and determine probability of pulling featured heroes.',
      steps: [
        { title: 'Input Resources', description: 'Enter total rubies and summon tickets.' },
        { title: 'Track Pity', description: 'Enter current pull count toward pity.' },
        { title: 'Calculate Success', description: 'View probability of success and remaining summons to pity.' }
      ]
    },
    formulaExplained: {
      title: 'Binomial Pull Probability & 100-Pity Guarantee Formula',
      details: 'Available summons combine stored rubies divided by 100 (rounded down) plus Summon Tickets. Pulls remaining to hard pity equal `100 - CurrentPity`, and any shortfall beyond held tickets multiplies by 100 rubies. When available summons reach or exceed remaining pity, guaranteed success reads `100%`; otherwise natural hit odds follow `1 - (1 - BannerRate)^TotalPulls`, while logarithmic milestones solve pulls needed for 50%, 75%, and 90% unassisted odds.',
      mathSnippet: 'P(Natural) = 1 - (1 - Rate)^Pulls | Guarantee = Pulls >= (100 - CurrentPity)'
    },
    faqs: [
      { question: 'How many pulls trigger the hard pity guarantee on featured banners?', answer: 'Seven Knights enforces a 100-pull hard pity ceiling—if you do not pull the rate-up hero naturally first, summon #100 guarantees them and resets pity to zero.' },
      { question: 'How does the planner treat rubies vs Summon Tickets?', answer: 'Stored rubies convert at 100 rubies per summon (`floor(Rubies / 100)`) and add directly to your Summon Tickets to evaluate both natural odds and pity coverage.' },
      { question: 'Why can the Guaranteed Success Chance show 100% before 100 natural pulls?', answer: 'Whenever your inventory pulls equal or exceed `100 - CurrentPity`, the hard pity counter guarantees the featured hero on or before your final pull.' },
      { question: 'Does the 10x simulator share state with your inventory inputs?', answer: 'No—the interactive Pull 10x test engine maintains its own simulated pity counter so you can test banner luck repeatedly without altering your budget numbers.' }
    ],
    proTips: [
      'Always aim to have enough resources for hard pity before starting major pulls on a new banner.'
    ],
    relatedToolIds: ['sk-team-builder', 'sk-ruby-calc']
  },
  ...COIN_MASTER_TOOLS,
  ...EXTRA_TOOLS,
  ...EXTRA_TOOLS_PART_2,
  ...EXTRA_TOOLS_PART_3,
  {
    id: 'gta-online-nightclub-profit-calculator',
    slug: 'gta-online-nightclub-profit-calculator',
    name: 'GTA Online Nightclub Profit Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription: 'Calculate GTA Online Nightclub Warehouse crate production, gross value, Tony\'s capped cut, net payout, and fill times across 1–5 floors.',
    description: 'Verified Title Update 1.73 GTA Online Nightclub Warehouse calculator. Assign up to 5 technicians across 7 goods types, toggle Equipment Upgrade, choose 1–5 warehouse floors, and calculate units produced, gross stock value, Tony\'s 10% cut (capped at $100,000), and net payout.',
    badge: 'TU 1.73',
    rating: 4.95,
    reviewsCount: 410,
    userCount: '25k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'nightclub', 'warehouse', 'technician', 'tony cut', 'profit calculator', 'tu 1.73'],
    seoTitle: 'GTA Online Nightclub Profit Calculator – Warehouse Crate & Payout Math',
    metaDescription: 'Calculate GTA Online Nightclub Warehouse profit for Title Update 1.73. Compute technician accrual across 1–5 floors, Equipment Upgrade rates, and Tony\'s $100k capped cut.',
    h1: 'GTA Online Nightclub Profit Calculator',
    canonicalPath: '/tools/gta-online-nightclub-profit-calculator',
    howToGuide: {
      overview: 'Model your GTA Online Nightclub Warehouse production across active play sessions and plan sell missions before storage caps out.',
      steps: [
        { title: 'Set Warehouse Floors (1–5)', description: 'Choose how many warehouse storage floors you own (1 to 5). Each floor adds capacity per goods type.' },
        { title: 'Toggle Equipment Upgrade', description: 'Turn on the Equipment Upgrade if owned—it doubles production speed across all 7 goods types.' },
        { title: 'Enter Active Session Hours', description: 'Input your active session time in hours (decimals supported). Nightclub goods only produce while in an active session.' },
        { title: 'Assign Up to 5 Technicians', description: 'Check up to 5 goods types you own source businesses for (e.g. MC Cocaine Lockup, MC Meth Lab, MC Counterfeit Cash Factory, CEO Special Cargo / Hangar, Bunker).' }
      ]
    },
    formulaExplained: {
      title: 'Nightclub Warehouse Accrual & Tony\'s Cut Formula (Title Update 1.73)',
      details: 'For each assigned goods type: units = min(capacity_per_floor × floors, floor(active_minutes / minutes_per_unit)). Gross = sum(units × value_per_unit). Tony\'s cut = min(0.10 × gross, $100,000), and Net = Gross − Tony\'s cut. Max 5 technicians can be assigned across 7 goods types. With all 7 types full across 5 floors (360 crates), total stock is $1,931,500 gross ($1,831,500 net after Tony\'s $100,000 cap). Top 5 upgraded types (South American Imports, Pharmaceutical Research, Cash Creation, Cargo and Shipments, Sporting Goods) produce $50,496 of stock per active hour. Uses standard repeat-run values and does NOT include weekly event bonuses or discounts.',
      mathSnippet: 'units = min(capPerFloor * floors, floor(activeMinutes / minsPerUnit)); tonysCut = min(0.10 * gross, 100000); net = gross - tonysCut'
    },
    faqs: [
      { question: 'How does Tony\'s cut work in the GTA Online Nightclub?', answer: 'Tony takes 10% of the gross sale value, capped at $100,000. Any gross sale of $1,000,000 or more only pays the $100,000 maximum cut.' },
      { question: 'Does the Nightclub Warehouse produce goods while offline?', answer: 'No. Nightclub Warehouse goods only produce while you are in an active GTA Online session.' },
      { question: 'What does the Nightclub Equipment Upgrade do?', answer: 'The Equipment Upgrade doubles technician production speed, cutting minutes per unit in half for all 7 goods types (for example, South American Imports drops from 240 minutes to 120 minutes per unit).' },
      { question: 'Which 5 technicians earn the most per hour?', answer: 'Assigning your 5 technicians to South American Imports (MC Cocaine Lockup), Pharmaceutical Research (MC Meth Lab), Cash Creation (MC Counterfeit Cash Factory), Cargo and Shipments (CEO Special Cargo / Hangar), and Sporting Goods (Bunker) yields $50,496 of stock per active hour with the Equipment Upgrade.' },
      { question: 'What is the maximum Nightclub capacity across all 7 goods types?', answer: 'Filling all 7 goods types on 5 warehouse floors stores 360 crates worth $1,931,500 gross, or $1,831,500 net after Tony\'s $100,000 capped cut.' }
    ],
    proTips: [
      'A maximum of 5 technicians can work at once even though there are 7 goods types—prioritize the top 5 hourly earners (South American Imports, Pharmaceutical Research, Cash Creation, Cargo and Shipments, and Sporting Goods).',
      'You can only assign a technician to a goods type if you own its linked source business (MC Cocaine Lockup, MC Meth Lab, MC Counterfeit Cash Factory, CEO Special Cargo / Hangar, Bunker, MC Weed Farm, or MC Document Forgery Office).'
    ],
    relatedToolIds: ['gta-online-acid-lab-profit-calculator', 'gta-online-bunker-profit-calculator', 'gta-online-mc-business-profit-calculator', 'gta-online-special-cargo-crate-value-calculator', 'gta-online-hangar-cargo-calculator']
  },
  {
    id: 'gta-online-acid-lab-profit-calculator',
    slug: 'gta-online-acid-lab-profit-calculator',
    name: 'GTA Online Acid Lab Profit Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate GTA Online Acid Lab revenue, supply cost, production time, net profit, and net profit per hour up to 160 units.',
    description: 'Verified Title Update 1.73 GTA Online Acid Lab calculator. Toggle Equipment Upgrade, product naming (+5% value), units to produce (1–160), and bought ($600/unit) vs stolen ($0) supplies to compute revenue, supply units needed, production time, net profit, and hourly profit.',
    badge: 'TU 1.73',
    rating: 4.94,
    reviewsCount: 385,
    userCount: '22k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'acid lab', 'fooligan jobs', 'profit calculator', 'tu 1.73'],
    seoTitle: 'GTA Online Acid Lab Profit Calculator – Revenue, Supply Cost & Hourly Profit',
    metaDescription: 'Calculate GTA Online Acid Lab profit for Title Update 1.73. Compare standard vs Equipment Upgrade rates, named product +5% bonus, bought vs stolen supplies, and production time.',
    h1: 'GTA Online Acid Lab Profit Calculator',
    canonicalPath: '/tools/gta-online-acid-lab-profit-calculator',
    howToGuide: {
      overview: 'Estimate exact Acid Lab sale revenue, supply costs, production duration, and hourly profit in GTA Online.',
      steps: [
        { title: 'Toggle Equipment Upgrade', description: 'Select whether the $250,000 Equipment Upgrade (unlocked after 10 Fooligan Jobs) is installed.' },
        { title: 'Toggle Named Product (+5%)', description: 'Enable named product to apply the +5% unit value bonus ($1,559 standard or $2,199 upgraded).' },
        { title: 'Choose Units to Produce (1–160)', description: 'Enter how many Acid units to produce, up to the 160-unit Acid Lab capacity.' },
        { title: 'Select Bought or Stolen Supplies', description: 'Toggle bought supplies ($600 per supply unit) vs stolen supplies ($0 supply cost).' }
      ]
    },
    formulaExplained: {
      title: 'Acid Lab Revenue, Supply Usage & Production Time (Title Update 1.73)',
      details: 'Standard Acid Lab produces 1 unit every 135 seconds at $1,485/unit ($1,559 named) and consumes 2 supply units per product unit. With the Equipment Upgrade, production speeds up to 90 seconds per unit at $2,095/unit ($2,199 named) and consumes 1 supply unit per product unit. Bought supplies cost $600 per supply unit; stolen supplies cost $0. Production only ticks while online, and the daily production boost at the chemical table halves production time until 80 units are made. Uses standard repeat-run values and does NOT include weekly event bonuses or discounts.',
      mathSnippet: 'revenue = units * valuePerUnit; supplyCost = bought ? units * suppliesPerUnit * 600 : 0; netProfit = revenue - supplyCost'
    },
    faqs: [
      { question: 'How much does a full 160-unit upgraded and named Acid Lab sell for?', answer: 'With the Equipment Upgrade and named product ($2,199/unit), 160 units sell for $351,840 gross. Paying $96,000 for 160 bought supply units ($600 each) leaves $255,840 net profit over 240 minutes ($63,960/hour).' },
      { question: 'How do you unlock the Acid Lab Equipment Upgrade?', answer: 'First install the Acid Lab for $750,000 after completing the free First Dose missions. Then complete 10 Fooligan Jobs to unlock the $250,000 Equipment Upgrade.' },
      { question: 'How much does naming your Acid product increase value?', answer: 'Naming your product adds +5% per unit, raising standard value from $1,485 to $1,559 per unit and upgraded value from $2,095 to $2,199 per unit.' },
      { question: 'How does the daily production boost at the chemical table work?', answer: 'Activating the daily production boost at the chemical table halves production time until 80 units of Acid are made.' },
      { question: 'Does the Acid Lab produce while offline?', answer: 'No. Acid Lab capacity is 160 units, and production only ticks while you are online in GTA Online.' }
    ],
    proTips: [
      'Complete 10 Fooligan Jobs as early as possible to buy the $250,000 Equipment Upgrade—it increases sale price per unit, cuts production time from 135s to 90s per unit, and cuts supply usage from 2 supply units to 1 per product unit.',
      'Trigger the daily production boost at the chemical table to halve production time for up to 80 units.'
    ],
    relatedToolIds: ['gta-online-nightclub-profit-calculator']
  },
  {
    id: 'gta-online-cayo-perico-payout-calculator',
    slug: 'gta-online-cayo-perico-payout-calculator',
    name: 'GTA Online Cayo Perico Payout Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription: 'Calculate GTA Online Cayo Perico Heist gross take, secondary loot averages, bag space, fencing & Pavel fees, Elite bonus, and player splits.',
    description: 'Verified Title Update 1.73 GTA Online Cayo Perico Payout Calculator. Combines primary targets (Normal/Hard), secondary loot documented averages with repeat-run secondary bonuses, office safe cash, 10% fencing fee + 2% Pavel cut, Elite Challenge, and 1–4 player splits after the $100,000 host setup fee.',
    badge: 'TU 1.73',
    rating: 4.96,
    reviewsCount: 520,
    userCount: '35k+ players',
    featured: true,
    tags: ['gta online', 'cayo perico', 'heist', 'payout calculator', 'pavel', 'elite challenge', 'tu 1.73'],
    seoTitle: 'GTA Online Cayo Perico Payout Calculator – Cuts, Fees & Bag Space (TU 1.73)',
    metaDescription: 'Calculate GTA Online Cayo Perico Heist payouts for Title Update 1.73. Includes updated primary target values, repeat-run secondary bonuses, bag space %, fencing & Pavel fees, and Elite Challenge.',
    h1: 'GTA Online Cayo Perico Payout Calculator',
    canonicalPath: '/tools/gta-online-cayo-perico-payout-calculator',
    howToGuide: {
      overview: 'Model your Cayo Perico Heist payout across solo or 2–4 player runs, tracking bag capacity, fees, Elite Challenge bonuses, and the host setup deduction.',
      steps: [
        { title: 'Choose First Run or Repeat Run', description: 'Toggle "This is my first run" to lock Madrazo Files ($1,100,000) with no fees, no setup fee, and no secondary bonus, or select a repeat-run primary target in Normal or Hard mode.' },
        { title: 'Enter Secondary Loot Stacks & Safe Cash', description: 'Add stacks of Cash (25% bag), Weed (37.5%), Cocaine (50%), Artwork (50%), and Gold (66.7%), plus the office safe amount ($18,000–$99,000, default $50,000; uses no bag space).' },
        { title: 'Set Crew Size & Player Cuts', description: 'Pick 1–4 players. Solo runs are 100%; multi-player cuts must be multiples of 5, at least 15% each, and total 100%.' },
        { title: 'Toggle Elite Challenge', description: 'Enable Elite Challenge to add $50,000 (Normal) or $100,000 (Hard) to each player\'s payout after the split.' }
      ]
    },
    formulaExplained: {
      title: 'Cayo Perico Payout, Secondary Bonus & Fee Math (Title Update 1.73)',
      details: 'Secondary loot uses documented average values per full stack (Cash $72,900, Weed $119,475, Cocaine $180,225, Artwork $151,875, Gold $297,750). On repeat runs, secondary loot receives a primary-target bonus (Sinsimito Tequila +20%, Ruby Necklace +10%, Bearer Bonds +5%, Pink Diamond +0%, Panther Statue +0%). Gross = Primary + Secondary (with bonus) + Office Safe. Fees on repeat runs: Fencing Fee = floor(Gross × 10%) and Pavel\'s Cut = floor(Gross × 2%), both deducted from the same Gross to get Net. Each player receives floor(Net × Cut%), plus Elite ($50,000 Normal / $100,000 Hard), and the host pays the $100,000 setup fee from their final payout. Uses standard repeat-run values and does NOT include weekly event bonuses or discounts.',
      mathSnippet: 'net = gross - floor(gross * 0.10) - floor(gross * 0.02); playerPayout = floor(net * cut%) + elite - (isHost ? setupFee : 0)'
    },
    faqs: [
      { question: 'What are the current Cayo Perico primary target payouts in Title Update 1.73?', answer: 'Normal / Hard values are: Sinsimito Tequila $400,000 / $440,000; Ruby Necklace $560,000 / $616,000; Bearer Bonds $616,000 / $677,600; Pink Diamond $910,000 / $1,001,000; Panther Statue (events only) $1,900,000 / $2,090,000; and Madrazo Files $1,100,000 (first run only, no Hard).' },
      { question: 'How does the repeat-run secondary loot bonus work?', answer: 'On repeat runs, the secondary loot total is boosted based on your primary target: Sinsimito Tequila +20%, Ruby Necklace +10%, Bearer Bonds +5%, Pink Diamond +0%, and Panther Statue +0%. The office safe does not receive the bonus and uses no bag space.' },
      { question: 'How much bag space does each secondary loot stack take?', answer: 'Each player has a 100% bag: Cash uses 25%, Weed uses 37.5%, Cocaine uses 50%, Artwork uses 50%, and Gold uses 66.7%.' },
      { question: 'Are the fencing fee and Pavel\'s cut charged on first runs?', answer: 'No. On your first run (Madrazo Files at $1,100,000), there is no fencing fee, no Pavel cut, no $100,000 setup fee, and no secondary loot bonus.' },
      { question: 'Why does the calculator show average values for secondary loot?', answer: 'Each full secondary loot stack in Cayo Perico varies within a range in-game, so this calculator uses the documented average value per full stack: Cash $72,900, Weed $119,475, Cocaine $180,225, Artwork $151,875, and Gold $297,750.' }
    ],
    proTips: [
      'Lower-value primary targets like Sinsimito Tequila (+20%) and Ruby Necklace (+10%) boost your secondary loot total on repeat runs.',
      'Always collect the office safe ($18,000–$99,000) because it requires 0% bag space.'
    ],
    relatedToolIds: ['gta-online-heist-split-calculator', 'gta-online-nightclub-profit-calculator', 'gta-online-acid-lab-profit-calculator']
  },
  {
    id: 'gta-online-heist-split-calculator',
    slug: 'gta-online-heist-split-calculator',
    name: 'GTA Online Heist Split Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Users',
    shortDescription: 'Calculate GTA Online heist payouts and player splits across Original Heists, Doomsday Heist, Diamond Casino Heist, and Custom mode.',
    description: 'Verified GTA Online Heist Split Calculator covering Original Heists (Fleeca to Pacific Standard), Doomsday Heist Acts I–III, Diamond Casino Heist with Lester & support crew deductions, and Custom mode. Computes rounded-down deductions, exact player splits, unallocated rounding remainder, Elite bonuses, and host setup cost.',
    badge: 'TU 1.73',
    rating: 4.95,
    reviewsCount: 460,
    userCount: '31k+ players',
    featured: true,
    tags: ['gta online', 'heist split', 'diamond casino heist', 'doomsday heist', 'pacific standard', 'payout calculator'],
    seoTitle: 'GTA Online Heist Split Calculator – Original, Doomsday & Diamond Casino Cuts',
    metaDescription: 'Split GTA Online heist payouts across 2–4 players. Includes verified payouts for Original Heists, Doomsday Heist Acts I–III, Diamond Casino support crew cuts, Elite bonuses, and host setup costs.',
    h1: 'GTA Online Heist Split Calculator',
    canonicalPath: '/tools/gta-online-heist-split-calculator',
    howToGuide: {
      overview: 'Choose any GTA Online heist preset or Custom mode, configure crew deductions and difficulty, and compute exact take-home pay for every player.',
      steps: [
        { title: 'Select Heist Category & Preset', description: 'Pick Original Heists (Fleeca Job through Pacific Standard Job), Doomsday Heist (Acts I–III), Diamond Casino Heist (Cash, Artwork, Gold, Diamonds), or Custom mode.' },
        { title: 'Set Difficulty & Support Crew', description: 'Select Easy/Normal/Hard (where supported). For Diamond Casino Heist, pick your Gunman, Driver, and Hacker alongside Lester\'s 5% cut.' },
        { title: 'Configure Player Count & Cut %', description: 'Set 2–4 players (Original Heists lock to their required crew size). Cuts must be multiples of 5, minimum 15%, and sum to 100%.' },
        { title: 'Toggle Elite Challenge (Where Supported)', description: 'Enable Elite Challenge on Doomsday ($50,000/player) or Diamond Casino ($50,000 Normal / $100,000 Hard per player) to add post-split bonuses.' }
      ]
    },
    formulaExplained: {
      title: 'Heist Deductions, Cut Rounding & Host Setup Formula',
      details: 'Every percentage deduction (such as Lester\'s 5% and Diamond Casino Gunman/Driver/Hacker cuts, or Custom extra fee %) is calculated on the gross take and rounded DOWN to whole dollars. Net = Gross − All Deductions. Each player\'s share = floor(Net × Cut%), with any rounding remainder displayed separately. The heist setup cost is deducted from the Host\'s share only, while Elite Challenge bonuses (Doomsday $50,000/player; Casino $50,000 Normal / $100,000 Hard per player) are added to each player after the split. Uses standard repeat-run values and does NOT include weekly event bonuses or discounts.',
      mathSnippet: 'deduction = floor(gross * pct%); net = gross - sum(deductions); share = floor(net * cut%); hostFinal = hostShare - setupCost + elite'
    },
    faqs: [
      { question: 'How are Diamond Casino Heist crew cuts deducted?', answer: 'Lester takes 5% of gross, and your chosen Gunman (5–10%), Driver (5–10%), and Hacker (3–10%) each take their percentage of the same gross, each rounded down to whole dollars before players split the remaining net.' },
      { question: 'Which players pay the heist setup cost?', answer: 'Only the host pays the heist setup cost (for example $25,000 for Pacific Standard or Diamond Casino, $11,500 for Fleeca, or $65,000–$120,000 for Doomsday Acts I–III). Non-host crew members do not lose setup cost.' },
      { question: 'How much does the Elite Challenge add in Doomsday and Diamond Casino Heists?', answer: 'In Doomsday Heist, Elite adds $50,000 per player. In Diamond Casino Heist, Elite adds $50,000 per player on Normal or $100,000 per player on Hard, added after the percentage split.' },
      { question: 'Why is there sometimes a $1 or $2 unallocated remainder?', answer: 'Because every player\'s share is rounded down to whole dollars (floor(Net × Cut%)), percentages like 85% and 15% of an odd net amount can leave $1–$2 unallocated.' },
      { question: 'What are the player cut rules in GTA Online heists?', answer: 'Cuts must be multiples of 5%, at least 15% per player, and total exactly 100% across the 2–4 players in the crew.' }
    ],
    proTips: [
      'Original Heists require exact crew sizes (2 for The Fleeca Job; 4 for Prison Break, Humane Labs, Series A, and Pacific Standard).',
      'On Diamond Casino Heist, choose Karl Abolaji (5%) and Karim Denz (5%) when possible to minimize NPC deductions while keeping Avi Schwartzman (10%) or Paige Harris (9%) for vault hacking time.'
    ],
    relatedToolIds: ['gta-online-cayo-perico-payout-calculator', 'gta-online-nightclub-profit-calculator', 'gta-online-acid-lab-profit-calculator']
  },
  {
    id: 'gta-online-business-roi-calculator',
    slug: 'gta-online-business-roi-calculator',
    name: 'GTA Online Business ROI / Payback Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription: 'Calculate GTA Online business setup cost, active payback hours, real days to break even, and weekly profit across Acid Lab, Nightclub, and Bunker.',
    description: 'Verified GTA Online Business ROI / Payback Calculator. Compare Acid Lab, Nightclub (Top-5 Technicians + Equipment Upgrade), Bunker presets by location, and Custom setups—calculating total setup cost, active play hours to pay back, real days at your daily pace, and weekly profit.',
    badge: 'TU 1.73',
    rating: 4.95,
    reviewsCount: 380,
    userCount: '24k+ players',
    featured: true,
    tags: ['gta online', 'roi calculator', 'payback', 'acid lab', 'nightclub', 'bunker', 'weekly profit'],
    seoTitle: 'GTA Online Business ROI / Payback Calculator – Acid Lab, Nightclub & Bunker',
    metaDescription: 'Calculate how many active hours and real days a GTA Online business takes to pay for itself, plus weekly profit across Acid Lab, Nightclub, and Bunker presets.',
    h1: 'GTA Online Business ROI / Payback Calculator',
    canonicalPath: '/tools/gta-online-business-roi-calculator',
    howToGuide: {
      overview: 'Choose a verified business preset (or Custom), pick your property location if applicable, add optional other costs, and enter your daily active play hours to compute payback time and weekly profit.',
      steps: [
        { title: 'Select a Business Preset or Custom', description: 'Pick Acid Lab (Standard or Upgraded & Named), Nightclub (Top-5 Technicians + Equipment Upgrade), Bunker (No Upgrades or Equipment + Staff Upgrades), or Custom.' },
        { title: 'Pick Property Location (Nightclub / Bunker)', description: 'Choose your Nightclub or Bunker location to include the exact property price in your total setup investment.' },
        { title: 'Add Optional Other Costs & Hours / Day', description: 'Add any extra setup costs and set your active hours played per day (default 2 hours/day).' },
        { title: 'Review Payback Hours, Days & Weekly Profit', description: 'Check active hours until break-even, real days at your daily pace, and expected weekly profit while in active sessions.' }
      ]
    },
    formulaExplained: {
      title: 'Business Setup Cost, Active Payback & Weekly Profit Math',
      details: 'Production businesses only earn while the player is in an active session. Total Setup = Preset Components + Other Costs. Payback Hours = Total Setup ÷ Net Profit per Active Hour (rounded to 1 decimal). Payback Days = Payback Hours ÷ Hours Played per Day (1 decimal). Weekly Profit = Net Profit per Active Hour × Hours Played per Day × 7 (whole dollars). Uses standard repeat-run values and does NOT include weekly event bonuses or discounts.',
      mathSnippet: 'totalSetup = presetComponents + otherCosts; paybackHours = totalSetup / netPerHour; paybackDays = paybackHours / hoursPerDay; weeklyProfit = netPerHour * hoursPerDay * 7'
    },
    faqs: [
      { question: 'Do GTA Online production businesses earn while offline?', answer: 'No. Production businesses only earn while the player is in an active session, so payback hours measure active in-session play time.' },
      { question: 'How is the Nightclub preset hourly rate ($45,446/hour) calculated?', answer: 'The Nightclub — Top-5 Technicians + Equipment Upgrade preset uses the $50,496/hour gross rate from the Nightclub Profit Calculator with Tony\'s 10% fee applied ($45,446/hour net).' },
      { question: 'What is included in the Nightclub and Bunker setup costs?', answer: 'Nightclub includes the chosen location ($1,080,000–$1,700,000) + Equipment Upgrade ($1,425,000) + extra technicians ($878,000). Bunker Equipment + Staff adds $1,155,000 + $598,500 to your Bunker location ($1,165,000–$2,375,000).' },
      { question: 'How long does an Upgraded & Named Acid Lab take to pay for itself?', answer: 'With a $1,000,000 setup ($750,000 lab + $250,000 Equipment Upgrade) and $63,960/hour net profit, it pays back in 15.6 active hours (7.8 days at 2 hours/day) while earning $895,440/week.' },
      { question: 'Can I calculate payback for any other GTA Online business?', answer: 'Yes. Select Custom to enter any total setup cost and net profit per active hour directly.' }
    ],
    proTips: [
      'Upgrading and naming your Acid Lab cuts payback time sharply by lifting net profit from $7,600/hour to $63,960/hour.',
      'Use Other Costs to include extra storage floors or optional upgrades when planning a custom setup.'
    ],
    relatedToolIds: ['gta-online-acid-lab-profit-calculator', 'gta-online-nightclub-profit-calculator', 'gta-online-bunker-profit-calculator', 'gta-online-mc-business-profit-calculator', 'gta-online-vehicle-cargo-calculator', 'gta-online-cooldown-planner']
  },
  {
    id: 'gta-online-cooldown-planner',
    slug: 'gta-online-cooldown-planner',
    name: 'GTA Online Cooldown Planner',
    gameId: 'gtaonline',
    categoryId: 'gaming-utilities',
    icon: 'Clock',
    shortDescription: 'Track GTA Online activity cooldowns, find the exact clock time an activity is ready again, and run a live Start/Pause/Reset countdown timer.',
    description: 'GTA Online Cooldown Planner with fixed game cooldown durations for Cayo Perico (solo 144 min / crew 48 min), Payphone Hit (10 min), Security Contract (5 min), Fooligan Job (48 min), Auto Shop Robbery Contract (48 min), and Dr. Dre VIP Contract (48 min), plus weekly and daily reset reference.',
    badge: 'TU 1.73',
    rating: 4.94,
    reviewsCount: 310,
    userCount: '19k+ players',
    featured: true,
    tags: ['gta online', 'cooldown', 'timer', 'utilities', 'cayo perico', 'payphone hit', 'fooligan job'],
    seoTitle: 'GTA Online Cooldown Planner – Activity Timers & Ready Clock',
    metaDescription: 'Check GTA Online cooldown lengths, calculate the exact ready clock time, and run a live countdown timer for Cayo Perico, Payphone Hits, Security Contracts, Fooligan Jobs, and more.',
    h1: 'GTA Online Cooldown Planner',
    canonicalPath: '/tools/gta-online-cooldown-planner',
    howToGuide: {
      overview: 'Pick any GTA Online cooldown activity, enter the clock time you finished it, see when it unlocks again, and optionally run the live countdown timer.',
      steps: [
        { title: 'Pick an Activity', description: 'Select from Cayo Perico Heist (solo or crew finale), Payphone Hit, Security Contract, Fooligan Job, Auto Shop Robbery Contract, or Dr. Dre VIP Contract.' },
        { title: 'Enter Time Finished', description: 'Keep the current local time or enter any 24-hour completion time to check the exact clock time the cooldown expires.' },
        { title: 'Read Ready Clock Time', description: 'View the cooldown length in minutes and the exact clock time (including +1d if it rolls past midnight) when the activity is ready again.' },
        { title: 'Use the Live Countdown Timer', description: 'Press Start, Pause, or Reset on the countdown timer to track the cooldown in real time while playing.' }
      ]
    },
    formulaExplained: {
      title: 'Fixed Cooldown Durations & Reset Rules',
      details: 'Ready Time adds the activity\'s fixed cooldown duration (144 minutes for Cayo Perico solo finale; 48 minutes for Cayo Perico crew finale, Fooligan Job, Auto Shop same contract, and Dr. Dre replay; 10 minutes for Payphone Hit; 5 minutes for Security Contract) to your finished time. Three Auto Shop contracts sit on the board, so rotating contracts avoids the 48-minute wait. Static resets: Salvage Yard robberies are capped at 3 per weekly reset (Thursdays at about 10:00 UTC), and the Acid Lab production boost resets daily at 06:00 GMT. Uses standard repeat-run rules and does NOT include weekly event bonuses or discounts.',
      mathSnippet: 'readyTime = finishedTime + cooldownMinutes'
    },
    faqs: [
      { question: 'How long is the Cayo Perico solo cooldown vs crew cooldown?', answer: 'Cayo Perico Heist has a 144-minute cooldown after a solo finale and a 48-minute cooldown after a crew finale.' },
      { question: 'What are the cooldowns for Payphone Hits, Security Contracts, and Fooligan Jobs?', answer: 'Payphone Hits have a 10-minute cooldown, Security Contracts have a 5-minute cooldown, and Fooligan Jobs have a 48-minute cooldown.' },
      { question: 'How can you avoid the 48-minute Auto Shop Robbery Contract cooldown?', answer: 'The 48-minute cooldown only applies to replaying the same contract. Because three contracts sit on the board, rotating to another contract avoids the wait.' },
      { question: 'When is the GTA Online weekly reset and Salvage Yard robbery cap?', answer: 'Salvage Yard robberies are capped at 3 per weekly reset, and the weekly reset lands on Thursdays at about 10:00 UTC.' },
      { question: 'When does the Acid Lab production boost reset?', answer: 'The Acid Lab production boost resets daily at 06:00 GMT.' }
    ],
    proTips: [
      'Rotate Auto Shop Robbery Contracts from the three on your board to skip the 48-minute same-contract cooldown.',
      'Pair 5-minute Security Contracts and 10-minute Payphone Hits between longer 48-minute or 144-minute cooldowns.'
    ],
    relatedToolIds: ['gta-online-cayo-perico-payout-calculator', 'gta-online-business-roi-calculator', 'gta-online-acid-lab-profit-calculator']
  },
  {
    id: 'gta-online-bunker-profit-calculator',
    slug: 'gta-online-bunker-profit-calculator',
    name: 'GTA Online Bunker Profit Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription: 'Calculate GTA Online Bunker gross sale, supply cost, net profit, production time, hourly rate, and delivery vehicle count up to 100 units.',
    description: 'Verified Title Update 1.73 GTA Online Bunker Profit Calculator using current base values. Model 0–100 stock units, Equipment + Staff Upgrades, Local vs Los Santos sales (×1.5), bought ($3,750/unit) vs stolen ($0) supplies, net/hour, and single vs multi-vehicle delivery counts.',
    badge: 'TU 1.73',
    rating: 4.96,
    reviewsCount: 342,
    userCount: '29k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'bunker', 'gunrunning', 'profit calculator', 'delivery vehicles', 'tu 1.73'],
    seoTitle: 'GTA Online Bunker Profit Calculator – Stock Units, Net/Hour & Vehicles',
    metaDescription: 'Calculate GTA Online Bunker gross value, supply cost, net profit, production time, net per hour, and delivery vehicle counts using Title Update 1.73 base values.',
    h1: 'GTA Online Bunker Profit Calculator',
    canonicalPath: '/tools/gta-online-bunker-profit-calculator',
    howToGuide: {
      overview: 'Estimate Gunrunning Bunker payouts, production times, net profit per active hour, and solo-safe vehicle thresholds using Title Update 1.73 base rates.',
      steps: [
        { title: 'Set Stock Units (0–100)', description: 'Adjust stock units from 0 to 100 (1 full supply bar costs $75,000 and produces 20 units).' },
        { title: 'Toggle Equipment + Staff Upgrades', description: 'Compare No Upgrades ($5,000/unit local, 10 min/unit) against Equipment + Staff Upgrades ($7,000/unit local, 7 min/unit).' },
        { title: 'Choose Sale Destination & Supplies', description: 'Select Local (×1.0) or Los Santos (×1.5), and Bought ($3,750/unit) or Stolen ($0) supplies.' }
      ]
    },
    formulaExplained: {
      title: 'Gunrunning Bunker Profit & Delivery Vehicle Formula (Title Update 1.73)',
      details: 'Unit value = ($7,000 upgraded or $5,000 no upgrades) × (1.5 for Los Santos or 1 for Local). Gross = units × unit value. Bought supplies cost $3,750 per unit (one $75,000 supply bar produces 20 units); stolen supplies cost $0. Net = Gross − Supply Cost. Production minutes = units × (7 upgraded or 10 no upgrades). Net per hour = round(Net ÷ (Production minutes ÷ 60)), or 0 when units = 0. Selling 25 units or fewer always uses 1 delivery vehicle; above 25 units ranges from ceil(units ÷ 50) to min(4, ceil(units ÷ 25)) depending on the delivery-vehicle type drawn. Equipment upgrade costs $1,155,000 and Staff upgrade costs $598,500. High Demand and weekly bonuses are not included in these base values.',
      mathSnippet: 'unitValue = (upgraded ? 7000 : 5000) * (losSantos ? 1.5 : 1); supplyCost = bought ? units * 3750 : 0; net = gross - supplyCost'
    },
    faqs: [
      { question: 'How much does a full 100-unit upgraded Bunker sell for in Los Santos?', answer: 'With Equipment + Staff Upgrades, 100 units sold to Los Santos at $10,500/unit yield $1,050,000 gross. Subtracting $375,000 for bought supplies leaves $675,000 net across 700 minutes ($57,857/hour).' },
      { question: 'How many Bunker stock units guarantee a single delivery vehicle?', answer: 'Selling 25 units or fewer always uses 1 delivery vehicle. Above 25 units, vehicle counts range from ceil(units ÷ 50) up to min(4, ceil(units ÷ 25)) depending on the delivery-vehicle type drawn (2–4 vehicles at 100 units).' },
      { question: 'How many stock units does one $75,000 Bunker supply bar make?', answer: 'A full supply bar costs $75,000 and produces 20 units of Bunker stock, matching $3,750 per unit for bought supplies.' },
      { question: 'What are the Bunker Equipment and Staff upgrade costs and effects?', answer: 'Equipment costs $1,155,000 and Staff costs $598,500. Together they raise local unit value from $5,000 to $7,000 and speed up production from 10 minutes to 7 minutes per unit.' },
      { question: 'Are High Demand or weekly bonuses included in this Bunker calculator?', answer: 'No. All outputs reflect current post–Title Update 1.73 base values without High Demand, GTA+, or weekly event bonuses.' }
    ],
    proTips: [
      'Buy one $75,000 supply bar to produce 20 units ($210,000 Los Santos sale when upgraded) for a guaranteed single delivery vehicle.',
      'Equip both Staff and Equipment upgrades before buying supplies—upgraded Los Santos sales reach $57,857/hour net versus $22,500/hour without upgrades.'
    ],
    relatedToolIds: ['gta-online-mc-business-profit-calculator', 'gta-online-business-roi-calculator', 'gta-online-nightclub-profit-calculator']
  },
  {
    id: 'gta-online-mc-business-profit-calculator',
    slug: 'gta-online-mc-business-profit-calculator',
    name: 'GTA Online MC Businesses Profit Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Briefcase',
    shortDescription: 'Compare all 5 GTA Online MC Businesses (Cocaine, Meth, Cash, Weed, Document Forgery) with Title Update 1.73 base payouts, supply costs, and hourly profit.',
    description: 'Verified Title Update 1.73 GTA Online Motorcycle Club (MC) Businesses calculator covering Cocaine Lockup, Methamphetamine Lab, Counterfeit Cash Factory, Weed Farm, and Document Forgery Office. Computes units, gross, supply cost, net profit (including negative unupgraded margins), production time, net/hour, and a live 5-business comparison table.',
    badge: 'TU 1.73',
    rating: 4.95,
    reviewsCount: 318,
    userCount: '27k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'mc business', 'cocaine lockup', 'meth lab', 'counterfeit cash', 'weed farm', 'tu 1.73'],
    seoTitle: 'GTA Online MC Businesses Profit Calculator – All 5 Businesses Compared',
    metaDescription: 'Calculate GTA Online MC Business profits across Cocaine, Meth, Cash, Weed, and Document Forgery with Title Update 1.73 base values and live comparison table.',
    h1: 'GTA Online MC Businesses Profit Calculator',
    canonicalPath: '/tools/gta-online-mc-business-profit-calculator',
    howToGuide: {
      overview: 'Calculate exact units, gross payout, supply cost, net profit, production minutes, and hourly earnings across all 5 MC Businesses using Title Update 1.73 base values.',
      steps: [
        { title: 'Pick an MC Business Preset', description: 'Select Cocaine Lockup, Methamphetamine Lab, Counterfeit Cash Factory, Weed Farm, or Document Forgery Office.' },
        { title: 'Set Stock Percentage (0–100%)', description: 'Choose your stock level; selling around 25% capacity or less keeps the sale to a single delivery vehicle.' },
        { title: 'Configure Upgrades, Buyer & Supplies', description: 'Toggle Equipment + Staff Upgrades, Local vs Far (+50%) sale destination, and Bought ($75,000/bar) vs Stolen ($0) supplies, then compare all 5 businesses in the table.' }
      ]
    },
    formulaExplained: {
      title: 'MC Business Stock, Supply Cost & Net/Hour Formula (Title Update 1.73)',
      details: 'Units = floor(capacityUnits × stockPercent ÷ 100). Unit value = (upgraded or base local unit value) × (1.5 for Far sales or 1 for Local). Gross = units × unitValue. Supply cost (when bought) = round(fullStockSupplyCost × units ÷ capacityUnits), where supplies are bought in bars of $75,000. Net = Gross − Supply Cost (unupgraded businesses with bought supplies can show negative net profit, such as Counterfeit Cash at −$16,500). Production minutes = units × minutesPerUnit, and Net per hour = round(Net ÷ (Production minutes ÷ 60)) or 0 when units = 0. Money Fronts boosts, High Demand and weekly bonuses are not included.',
      mathSnippet: 'units = floor(cap * pct / 100); supplyCost = bought ? round(fullCost * units / cap) : 0; net = gross - supplyCost'
    },
    faqs: [
      { question: 'Which GTA Online MC Business makes the most net profit per hour?', answer: 'With Equipment + Staff Upgrades, Far sales, and bought supplies at 100% stock, Cocaine Lockup leads at $337,500 net over 300 minutes ($67,500/hour), followed by Meth ($43,125/hr), Counterfeit Cash ($40,781/hr), Weed ($36,563/hr), and Document Forgery ($22,500/hr).' },
      { question: 'Can an MC Business lose money when buying supplies without upgrades?', answer: 'Yes. Without Equipment + Staff Upgrades, buying supplies for a full 100% Counterfeit Cash Factory Far sale produces $283,500 gross against $300,000 in supply costs, resulting in −$16,500 net.' },
      { question: 'How much do supplies cost and how much more do Far buyers pay?', answer: 'Supplies are bought in bars of $75,000 for every MC business, and Far buyers pay 50% more than Local buyers (×1.5 multiplier).' },
      { question: 'How much stock keeps an MC Business sale to one delivery vehicle?', answer: 'Selling at about a quarter (25%) of capacity or less keeps the sale to a single delivery vehicle.' },
      { question: 'Are Money Fronts boosts, High Demand, or weekly bonuses included?', answer: 'No. This calculator uses current post–Title Update 1.73 base values only; Money Fronts boosts, High Demand, and weekly event multipliers are not included.' }
    ],
    proTips: [
      'Avoid buying supplies on unupgraded MC Businesses—install Equipment + Staff Upgrades first or supply them via Stash Houses / stealing.',
      'Even if you prefer not to run MC sell missions, owning the top MC Businesses feeds your Nightclub Warehouse passively.'
    ],
    relatedToolIds: ['gta-online-bunker-profit-calculator', 'gta-online-business-roi-calculator', 'gta-online-nightclub-profit-calculator']
  },
  {
    id: 'gta-online-special-cargo-crate-value-calculator',
    slug: 'gta-online-special-cargo-crate-value-calculator',
    name: 'GTA Online Special Cargo Crate Value Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Package',
    shortDescription: 'Calculate GTA Online CEO Special Cargo per-crate sale value, gross revenue, sourcing cost, net profit, and land delivery trucks across Small, Medium, and Large warehouses.',
    description: 'Verified Title Update 1.73 GTA Online Special Cargo Crate Value Calculator covering 1–111 crates across Small (16), Medium (42), and Large (111) warehouses, 1/2/3-crate mission sourcing costs, land delivery truck thresholds, and a full-warehouse comparison table.',
    badge: 'TU 1.73',
    rating: 4.96,
    reviewsCount: 365,
    userCount: '33k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'special cargo', 'ceo warehouse', 'crates', 'profit calculator', 'tu 1.73'],
    seoTitle: 'GTA Online Special Cargo Crate Value Calculator – 1–111 Crates & Warehouse Payouts',
    metaDescription: 'Calculate GTA Online CEO Special Cargo crate value, sourcing cost ($2k/$8k/$18k), net profit, and delivery trucks across Small, Medium, and Large warehouses.',
    h1: 'GTA Online Special Cargo Crate Value Calculator',
    canonicalPath: '/tools/gta-online-special-cargo-crate-value-calculator',
    howToGuide: {
      overview: 'Model CEO Special Cargo sales from 1 to 111 crates and compare Small, Medium, and Large warehouse profits across 1-, 2-, and 3-crate sourcing missions.',
      steps: [
        { title: 'Pick Warehouse Size', description: 'Select Small (16 crates), Medium (42 crates), or Large (111 crates).' },
        { title: 'Set Crates to Sell (1–Capacity)', description: 'Choose how many crates you are selling in one sale—per-crate value scales from $10,000 (1 crate) up to $20,000 (111 crates).' },
        { title: 'Choose Sourcing Method', description: 'Select 1-crate ($2,000), 2-crate ($8,000), or 3-crate ($18,000) missions to calculate exact sourcing cost, net profit, and land delivery trucks.' }
      ]
    },
    formulaExplained: {
      title: 'CEO Special Cargo Value Scaling & Sourcing Cost Formula (Title Update 1.73)',
      details: 'Per-crate sale value depends on total crates sold in ONE sale (rising from $10,000 for 1 crate to $20,000 for 111 crates). Gross = crates × perCrate. Sourcing cost equals crates × $2,000 for 1-crate missions; floor(crates ÷ 2) × $8,000 + ($2,000 if odd) for 2-crate missions; and floor(crates ÷ 3) × $18,000 + ($2,000 if rem 1, $8,000 if rem 2) for 3-crate missions. Land sales require 1 truck (≤9 crates), 2 trucks (10–29), or 3 trucks (30+). Rare special items, High Demand, and weekly bonuses are not included.',
      mathSnippet: 'gross = crates * crateValueByCount[crates]; net = gross - sourcingCost'
    },
    faqs: [
      { question: 'How much does a full 111-crate Large Special Cargo warehouse sell for?', answer: 'A full 111-crate Large warehouse sells at $20,000 per crate for $2,220,000 gross. Using 3-crate sourcing ($666,000) yields $1,554,000 net; 1-crate sourcing ($222,000) yields $1,998,000 net.' },
      { question: 'Why does per-crate value change in Special Cargo?', answer: 'Per-crate value rises with the size of a single sale—which is why selling 1 crate pays $10,000 while selling a full 111-crate Large warehouse pays $20,000 per crate.' },
      { question: 'How many delivery trucks does a Special Cargo land sale use?', answer: 'Land sales spawn 1 truck for 1–9 crates, 2 trucks for 10–29 crates, and 3 trucks for 30 or more crates.' },
      { question: 'What are the sourcing mission costs for 1, 2, and 3 crates?', answer: 'Sourcing missions cost $2,000 for 1 crate, $8,000 for 2 crates, and $18,000 for 3 crates (with any remainder on partial last runs priced at 1- or 2-crate rates).' },
      { question: 'Are special items, High Demand, or weekly bonuses included?', answer: 'No. Rare special items, High Demand lobby bonuses, and weekly event multipliers are not included in these base values.' }
    ],
    proTips: [
      'Always hold crates until your warehouse is full—selling 111 crates together doubles the per-crate rate from $10,000 to $20,000.',
      'Use 3-crate missions for speed ($1,554,000 net on a Large warehouse) or 1-crate sourcing to maximize profit per crate ($1,998,000 net).'
    ],
    relatedToolIds: ['gta-online-hangar-cargo-calculator', 'gta-online-vehicle-cargo-calculator', 'gta-online-nightclub-profit-calculator', 'gta-online-business-roi-calculator']
  },
  {
    id: 'gta-online-hangar-cargo-calculator',
    slug: 'gta-online-hangar-cargo-calculator',
    name: 'GTA Online Hangar Air Freight Cargo Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Plane',
    shortDescription: 'Calculate GTA Online Hangar Air Freight payouts across Tier 1, Tier 2, and Tier 3 cargo up to 50 crates with stockpile bonuses and Ron\'s 5% cut.',
    description: 'Verified Title Update 1.73 GTA Online Hangar Air Freight Cargo Calculator using Rockstar\'s permanent $30,000 base per crate across Tier 1 (+35% per 25), Tier 2 (+12% per 10), and Tier 3 (+5% per 5), deducting Ron\'s 5% cut with $0 sourcing cost.',
    badge: 'TU 1.73',
    rating: 4.96,
    reviewsCount: 334,
    userCount: '28k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'hangar', 'air freight', 'smuggler', 'narcotics', 'chemicals', 'tu 1.73'],
    seoTitle: 'GTA Online Hangar Air Freight Cargo Calculator – Tier Bonuses & Ron\'s Cut',
    metaDescription: 'Calculate GTA Online Hangar Air Freight cargo gross, tier stockpile bonuses (+70% max on Tier 1), Ron\'s 5% cut, and net payout across 50 crates.',
    h1: 'GTA Online Hangar Air Freight Cargo Calculator',
    canonicalPath: '/tools/gta-online-hangar-cargo-calculator',
    howToGuide: {
      overview: 'Enter crates held across Tier 1, Tier 2, and Tier 3 Air Freight cargo types (50 crates total capacity) to compute stockpile bonuses, gross payout, Ron\'s 5% cut, and net profit.',
      steps: [
        { title: 'Enter Tier 1, Tier 2, and Tier 3 Crates (Total ≤ 50)', description: 'Assign up to 50 total crates across Tier 1 (Narcotics, Chemicals, Medical Supplies), Tier 2 (Animal Materials, Art & Antiques, Jewelry & Gemstones), and Tier 3 (Tobacco & Alcohol, Counterfeit Goods).' },
        { title: 'Inspect Stockpile Tier Bonuses', description: 'Check how each tier hits +35% per 25 crates (Tier 1), +12% per 10 crates (Tier 2), or +5% per 5 crates (Tier 3).' },
        { title: 'Review Gross, Ron\'s 5% Cut & Net Payout', description: 'Compare total gross, Ron\'s 5% fee, $0 stolen sourcing cost, and final net profit.' }
      ]
    },
    formulaExplained: {
      title: 'Hangar Air Freight Tier Bonus & Ron\'s Cut Formula (Title Update 1.73)',
      details: 'All 8 Hangar cargo types have a permanent $30,000 base per crate (triple the obsolete $10,000 rate). Total crates across all tiers cannot exceed 50. For each tier: bonusPct = bonusRate × floor(cratesInTier ÷ bonusStep), where Tier 1 grants +35% per 25 crates, Tier 2 grants +12% per 10 crates, and Tier 3 grants +5% per 5 crates. TierGross = crates × $30,000 × (1 + bonusPct ÷ 100). Ron\'s cut = 5% of total gross; Net = Gross − Ron\'s cut; sourcing cost = $0. Stockpile bonuses require crates of the SAME type; High Demand, GTA+ and weekly bonuses are not included.',
      mathSnippet: 'bonusPct = rate * floor(crates / step); tierGross = crates * 30000 * (1 + bonusPct / 100); net = gross - 0.05 * gross'
    },
    faqs: [
      { question: 'How much does a full 50-crate Tier 1 Hangar sell for?', answer: '50 crates of a single Tier 1 type (Narcotics, Chemicals, or Medical Supplies) unlock a +70% stockpile bonus for $2,550,000 gross, $127,500 Ron\'s cut (5%), and $2,422,500 net.' },
      { question: 'Do Hangar stockpile bonuses apply across mixed cargo types?', answer: 'No. The stockpile bonus only counts crates of the SAME type, so filling one single type (especially Tier 1 at 25 or 50 crates) pays far more than a mixed hangar.' },
      { question: 'Why is the base Hangar value $30,000 per crate instead of $10,000?', answer: 'The $30,000 base already includes Rockstar\'s permanent tripling of Air Freight payouts—older $10,000-per-crate tables are obsolete.' },
      { question: 'How much does Ron take from Hangar sales and what is the sourcing cost?', answer: 'Ron takes 5% of total gross (for example, $127,500 on a $2,550,000 Tier 1 sale), and sourcing cost is $0 because all Hangar cargo is stolen in source missions.' },
      { question: 'Are High Demand, GTA+, or weekly bonuses included?', answer: 'No. This calculator uses current post–Title Update 1.73 base values only without High Demand, GTA+, or weekly event bonuses.' }
    ],
    proTips: [
      'Stockpile 50 crates of one Tier 1 cargo type (Narcotics, Chemicals, or Medical Supplies) for the full +70% bonus ($2,422,500 net) or alternate two 25-crate Tier 1 batches (+35% each).',
      'Always use Rooster/land source missions wisely and focus on one type at a time so your stockpile bonus is never diluted.'
    ],
    relatedToolIds: ['gta-online-special-cargo-crate-value-calculator', 'gta-online-nightclub-profit-calculator', 'gta-online-business-roi-calculator']
  },
  {
    id: 'gta-online-vehicle-cargo-calculator',
    slug: 'gta-online-vehicle-cargo-calculator',
    name: 'GTA Online Vehicle Cargo (Import/Export) Calculator',
    gameId: 'gtaonline',
    categoryId: 'calculators',
    icon: 'Car',
    shortDescription: 'Calculate GTA Online Vehicle Cargo (Import/Export) gross payout, modification costs, net profit, and collection bonuses across Standard, Mid, and Top Range cars.',
    description: 'Verified Title Update 1.73 GTA Online Vehicle Cargo (Import/Export) Calculator covering Private, Showroom, Specialist Dealer, and 2/3/4-car Collection sales across Standard, Mid, and Top Range vehicles up to the 40-car warehouse cap.',
    badge: 'TU 1.73',
    rating: 4.96,
    reviewsCount: 348,
    userCount: '31k+ players',
    featured: true,
    tags: ['gta online', 'gta', 'vehicle cargo', 'import export', 'top range', 'collections', 'tu 1.73'],
    seoTitle: 'GTA Online Vehicle Cargo (Import/Export) Calculator – Buyers & Collections',
    metaDescription: 'Calculate GTA Online Vehicle Cargo (Import/Export) payouts for Private, Showroom, Specialist Dealer, and all 10 Collections across Standard, Mid, and Top Range cars.',
    h1: 'GTA Online Vehicle Cargo (Import/Export) Calculator',
    canonicalPath: '/tools/gta-online-vehicle-cargo-calculator',
    howToGuide: {
      overview: 'Enter how many Standard, Mid, and Top Range cars you are selling (up to 40 total warehouse capacity), then select Private, Showroom, Specialist Dealer, or Collection sale.',
      steps: [
        { title: 'Pick Sale Mode', description: 'Select Private Buyer ($0 mod cost), Showroom, Specialist Dealer (highest net profit per car), or Collection Sale (choose 2-, 3-, or 4-car collection bonus).' },
        { title: 'Set Standard, Mid & Top Range Counts', description: 'Enter vehicle counts per range (combined total capped at the 40-car vehicle warehouse limit).' },
        { title: 'Inspect Gross, Mod Costs & Collection Bonus', description: 'Review the per-range table, total gross, upfront modification costs, $0 stolen sourcing cost, collection bonus, and total net payout.' }
      ]
    },
    formulaExplained: {
      title: 'Import/Export Buyer Margins & Collection Bonus Formula (Title Update 1.73)',
      details: 'Sourcing cost is always $0 because vehicles are stolen. For buyer-type sales: Standard pays $15,000 (Private, $0 mod), $26,250 − $3,750 = $22,500 net (Showroom), or $37,500 − $7,500 = $30,000 net (Specialist); Mid pays $25,000 (Private), $43,750 − $6,250 = $37,500 net (Showroom), or $62,500 − $12,500 = $50,000 net (Specialist); Top pays $40,000 (Private), $70,000 − $10,000 = $60,000 net (Showroom), or $100,000 − $20,000 = $80,000 net (Specialist). Collection sales pay Specialist net value with $0 modification cost plus the set bonus added once ($20,000 for 2 cars, $35,000 for 3 cars, $50,000 for 4 cars). All prices assume cars are delivered undamaged (repair costs are not included); High Demand and weekly bonuses are not included.',
      mathSnippet: 'buyerNet = sum(count * (gross - modCost)); collectionNet = sum(count * (specialistGross - specialistModCost)) + collectionBonus'
    },
    faqs: [
      { question: 'How much net profit does 1 Top Range car earn with a Specialist Dealer?', answer: 'Selling 1 Top Range car to a Specialist Dealer pays $100,000 gross minus $20,000 upfront modification cost for $80,000 net profit ($0 sourcing cost).' },
      { question: 'How do Vehicle Cargo Collection sales pay out?', answer: 'Collection sales pay each car at Specialist net value ($30,000 Standard, $50,000 Mid, $80,000 Top) with $0 modification cost, plus the one-time collection bonus ($20,000 for 2 cars, $35,000 for 3 cars, or $50,000 for 4 cars).' },
      { question: 'How many cars can a Vehicle Warehouse hold?', answer: 'A Vehicle Warehouse holds up to 40 cars total across Standard, Mid, and Top Range vehicles.' },
      { question: 'What are all 10 Import/Export Vehicle Cargo collections?', answer: 'The 10 collections are Fading Power (2 cars, $20,000), End of Empires (2, $20,000), Uninsurable (3, $35,000), No Direct Sunlight (3, $35,000), Stay Declasse (3, $35,000), Pastel Perfection (3, $35,000), Birds of Paradise (4, $50,000), Molten Metal (4, $50,000), Hip to be Square (4, $50,000), and Shades of Blue (4, $50,000).' },
      { question: 'Are repair costs, High Demand, or weekly bonuses included?', answer: 'No. Prices assume cars are delivered undamaged (repair costs are not included), and High Demand lobby bonuses or weekly event multipliers are excluded.' }
    ],
    proTips: [
      'Always sell Top Range cars to a Specialist Dealer for $80,000 net ($100,000 gross − $20,000 mod cost) instead of Private ($40,000) or Showroom ($60,000).',
      'Four-car collections of Top Range vehicles reach $370,000 total net ($320,000 car value + $50,000 bonus) with $0 modification fees.'
    ],
    relatedToolIds: ['gta-online-special-cargo-crate-value-calculator', 'gta-online-business-roi-calculator', 'gta-online-hangar-cargo-calculator']
  },
  {
    id: 'gta-6-cheat-code-finder',
    slug: 'gta-6-cheat-code-finder',
    name: 'GTA 6 Cheat Code Finder',
    gameId: 'gta6',
    categoryId: 'gaming-utilities',
    icon: 'Gamepad2',
    shortDescription: 'Search all 61 GTA 6 cheats for PS5 and Xbox Series X|S, filter by category, check unlock conditions, and copy verified D-pad sequences.',
    description: 'Verified Grand Theft Auto VI (GTA 6) Cheat Code Finder covering all 61 Player, Combat, Vehicle, Environment, and Filter cheats for PS5 and Xbox Series X|S, with unlock requirements, verification statuses, entry instructions, and penalty warnings.',
    badge: 'PS5 / Xbox',
    rating: 4.96,
    reviewsCount: 520,
    userCount: '40k+ players',
    featured: true,
    tags: ['gta 6', 'grand theft auto vi', 'gta vi', 'cheat codes', 'cheats', 'd-pad', 'ps5', 'xbox'],
    seoTitle: 'GTA 6 Cheat Code Finder – All 61 PS5 & Xbox D-Pad Cheats',
    metaDescription: 'Search all 61 Grand Theft Auto VI (GTA 6) cheat codes for PS5 and Xbox Series X|S. Filter by category, view unlock requirements, and copy verified D-pad sequences.',
    h1: 'GTA 6 Cheat Code Finder',
    canonicalPath: '/tools/gta-6-cheat-code-finder',
    howToGuide: {
      overview: 'Find any Grand Theft Auto VI cheat by name or effect, filter by category, check its story/challenge unlock requirement, and copy verified D-pad inputs for PS5 or Xbox Series X|S.',
      steps: [
        { title: 'Finish the Main Story First', description: 'Every cheat in GTA 6 stays locked until the credits roll, even if you already know its D-pad sequence.' },
        { title: 'Search or Filter by Category', description: 'Type a cheat name or effect in the search bar or pick All, Player, Combat, Vehicle, Environment, or Filters.' },
        { title: 'Check the Unlock & Input Status', description: 'Review the challenge needed to unlock the cheat under Progress > Cheats and whether its D-pad sequence is verified, unconfirmed, or not yet discovered.' },
        { title: 'Enter the Sequence on Your Phone', description: 'Press Up on the D-pad to open your phone, hold L1 (PS5) or LB (Xbox) and press R1 or RB, then enter the D-pad sequence.' }
      ]
    },
    formulaExplained: {
      title: 'How GTA 6 Cheats Unlock & Activate',
      details: 'Grand Theft Auto VI includes 61 cheats across 5 categories: Player (10), Combat (11), Vehicle (21), Environment (3), and Filters (16). Unlike earlier titles, cheats stay locked until the main story is finished and their specific unlock conditions are met, and sequences are identical on PS5 and Xbox Series X|S. Activating a cheat disables trophies and achievements for the rest of that play session, and you cannot save while a cheat is active—so cash from the $250,000 cheat cannot be carried into a normal save.',
      mathSnippet: 'Total 61 cheats = Player (10) + Combat (11) + Vehicle (21) + Environment (3) + Filters (16)'
    },
    faqs: [
      { question: 'How do you enter cheat codes in GTA 6?', answer: 'Finish the main story first, press Up on the D-pad to open your in-game phone, hold L1 (PS5) or LB (Xbox) and press R1 or RB, then enter the D-pad sequence.' },
      { question: 'Are GTA 6 cheat sequences the same on PS5 and Xbox Series X|S?', answer: 'Yes. The D-pad cheat sequences are identical on PS5 and Xbox Series X|S.' },
      { question: 'Why are some GTA 6 cheats still marked "Input not yet discovered"?', answer: 'Every cheat stays locked until its post-story unlock challenge is completed, so cheats with rare or lengthy unlock requirements only receive verified inputs once players unlock and test them.' },
      { question: 'Can you save the $250,000 cheat money in GTA 6?', answer: 'No. You cannot save the game while a cheat is active, so cash from the $250,000 cheat cannot be carried into a normal save. Make a clean save before using cheats.' },
      { question: 'Do GTA 6 cheats disable trophies and achievements?', answer: 'Yes. Activating a cheat disables trophies and achievements for the rest of that play session.' }
    ],
    proTips: [
      'Always create a clean manual save before activating any GTA 6 cheat—saving is blocked while cheats are active.',
      'Check which cheats you have already unlocked under Progress > Cheats in the pause menu.'
    ],
    relatedToolIds: ['gta-online-cooldown-planner', 'gta-online-cayo-perico-payout-calculator']
  },
  {
    id: 'honkai-star-rail-warp-simulator',
    slug: 'honkai-star-rail-warp-simulator',
    name: 'Honkai: Star Rail Warp Simulator',
    gameId: 'hsr',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Interactive Character Event (50/50) and Light Cone Event (75/25) Warp simulator with exact soft pity, 4-star guarantees, and Stellar Jade tracking.',
    description: 'Simulate live Warp x1 and Warp x10 pulls across Honkai: Star Rail Character Event Warp (0.6% base, soft pity 74, hard pity 90, 50/50 guarantee) and Light Cone Event Warp (0.8% base, soft pity 66, hard pity 80, 75/25 guarantee). Carries pity counters, guarantee flags, and Stellar Jade spent (160 per warp) across pulls.',
    badge: 'Interactive Sim',
    rating: 4.97,
    reviewsCount: 184,
    userCount: '14k+ trailblazers',
    featured: true,
    tags: ['honkai star rail', 'hsr', 'warp simulator', 'light cone warp', 'soft pity', '50/50', '75/25', 'stellar jade'],
    seoTitle: 'Honkai: Star Rail Warp Simulator – Character & Light Cone Pity Sim',
    metaDescription: 'Simulate Honkai: Star Rail Character Event (50/50, 90 pity) and Light Cone Event (75/25, 80 pity) Warps x1 and x10 with exact soft pity and Stellar Jade tracking.',
    h1: 'Honkai: Star Rail Warp Simulator',
    canonicalPath: '/tools/honkai-star-rail-warp-simulator',
    howToGuide: {
      overview: 'Select either Character Event Warp or Light Cone Event Warp, run Warp x1 or Warp x10 batches, and inspect carried pity counters, Featured vs Standard 5-star drops, and Stellar Jade spent.',
      steps: [
        { title: 'Choose an Event Warp Banner', description: 'Toggle between Character Event Warp (90 hard pity, 50/50) and Light Cone Event Warp (80 hard pity, 75/25); each banner tracks independent pity.' },
        { title: 'Execute Warp x1 or Warp x10', description: 'Click Warp x1 (160 Stellar Jade) or Warp x10 (1,600 Stellar Jade) to inspect the 3★, 4★, and 5★ result grid with Featured vs Standard status.' },
        { title: 'Track Pity, Guarantee & Reset', description: 'Monitor carried 5★ pity, 4★ 10-warp pity, active Featured guarantee, and total Stellar Jade spent, or click Reset to clear session state.' }
      ]
    },
    formulaExplained: {
      title: 'Honkai: Star Rail Event Warp Pity & Featured Guarantee Rules',
      details: 'Character Event Warp starts at a 0.6% 5-star base rate on warps 1–73. Soft pity begins at warp 74 (~6.6% single-pull chance) and increases by +6% per warp up to warp 89, with hard pity guaranteeing a 5-star at warp 90. Featured status uses a 50/50 flip; losing to a Standard 5-star activates a guarantee on the next 5-star (worst-case 180 warps for featured). 4-star drops occur at a 5.1% base rate with at least one 4-star or higher guaranteed within every 10 warps.\n\nLight Cone Event Warp starts at a 0.8% 5-star base rate on warps 1–65, enters soft pity at warp 66 (+7% per warp), and guarantees a 5-star at warp 80. Featured Light Cones use a 75/25 split with the same guarantee carry-forward (worst-case 160 warps). Every warp costs 160 Stellar Jade.',
      mathSnippet: 'Character: p5(n>=74)=0.006+0.06*(n-73), hard=90, 50/50 | Light Cone: p5(n>=66)=0.008+0.07*(n-65), hard=80, 75/25 | Jade = warps * 160'
    },
    faqs: [
      {
        question: 'When does soft pity start on Honkai: Star Rail Character vs Light Cone banners?',
        answer: 'On Character Event Warp, soft pity starts at warp 74 (~6.6% 5-star probability, increasing by +6% each warp until hard pity at 90). On Light Cone Event Warp, soft pity starts earlier at warp 66 (+7% per warp) with hard pity at 80.'
      },
      {
        question: 'How do 50/50 and 75/25 Featured guarantees work in the Warp Simulator?',
        answer: 'Character Event Warp gives a 50/50 chance for a 5-star to be Featured, while Light Cone Event Warp gives a 75/25 chance. If you pull a Standard 5-star instead, your guarantee flag turns on so the very next 5-star on that banner type is 100% Featured (worst-case 180 warps on Character, 160 warps on Light Cone).'
      },
      {
        question: 'Does switching between Character Event and Light Cone Event Warp reset pity?',
        answer: 'No. Just like in Honkai: Star Rail, Character Event Warp and Light Cone Event Warp store separate pity counters and guarantee states so toggling between them preserves each banner\'s progress until you click Reset.'
      },
      {
        question: 'How does the 4-star 10-warp guarantee work when a 5-star drops?',
        answer: 'Character Event Warp has a 5.1% 4-star base rate and guarantees a 4-star within 10 warps without one. Because 5-star drops take priority if both collide on the 10th warp, the 4-star counter holds at 9 so the next non-5-star pull immediately awards a 4-star.'
      },
      {
        question: 'How much Stellar Jade is spent per Warp x1 and Warp x10?',
        answer: 'Each warp costs 160 Stellar Jade, so Warp x1 spends 160 Stellar Jade and Warp x10 spends 1,600 Stellar Jade. Reaching the worst-case 180-warp Character guarantee costs 28,800 Stellar Jade, while 160 warps on Light Cone costs 25,600 Stellar Jade.'
      }
    ],
    proTips: [
      'Watch the live next-pull probability readout once pity hits 74 (Character) or 66 (Light Cone) to see why most 5-star drops arrive before warp 82 or 73.',
      'Light Cone Event Warp combines higher 0.8% base odds, earlier 66 soft pity, 80 hard pity, and 75/25 featured odds—requiring up to 160 warps (25,600 Jade) worst case versus 180 warps (28,800 Jade) on Character banners.'
    ],
    relatedToolIds: ['honkai-star-rail-pity-calculator', 'honkai-star-rail-stellar-jade-planner', 'genshin-wish-simulator']
  },
  {
    id: 'honkai-star-rail-pity-calculator',
    slug: 'honkai-star-rail-pity-calculator',
    name: 'Honkai: Star Rail Pity & Warp Calculator',
    gameId: 'hsr',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: '10,000-run Monte Carlo Warp probability calculator for Character (E0–E6) and Light Cone (S1–S5) banners with soft pity, 50/50 or 75/25, and worst-case warp counts.',
    description: 'Calculate your exact Honkai: Star Rail pull odds across 10,000 Monte Carlo trials. Enter banner type (Character or Light Cone), current pity, guarantee state, target copies (E0–E6 or S1–S5), Stellar Jade, and Special Passes to get success chance %, percentiles, and guaranteed worst-case warps.',
    badge: 'Monte Carlo',
    rating: 4.98,
    reviewsCount: 162,
    userCount: '11k+ trailblazers',
    featured: true,
    tags: ['honkai star rail', 'hsr', 'pity calculator', 'warp calculator', 'monte carlo', 'e0-e6', 's1-s5', '50/50', '75/25'],
    seoTitle: 'Honkai: Star Rail Pity & Warp Calculator – 10k Monte Carlo Odds',
    metaDescription: 'Run 10,000 Monte Carlo simulations for Honkai: Star Rail Character (E0–E6, 90 pity, 50/50) and Light Cone (S1–S5, 80 pity, 75/25) banners to find success % and worst-case warps.',
    h1: 'Honkai: Star Rail Pity & Warp Calculator',
    canonicalPath: '/tools/honkai-star-rail-pity-calculator',
    howToGuide: {
      overview: 'Choose Character or Light Cone Event Warp, enter your current pity, toggle Featured guarantee, select E0–E6 or S1–S5 target copies, and input your Stellar Jade plus Special Passes.',
      steps: [
        { title: 'Pick Banner, Pity & Guarantee', description: 'Select Character Event Warp (90 hard pity, 50/50) or Light Cone Event Warp (80 hard pity, 75/25), then enter current pity and whether your next 5-star is guaranteed.' },
        { title: 'Set Target Copies & Available Warps', description: 'Choose E0–E6 (1–7 character copies) or S1–S5 (1–5 Light Cone copies) and enter Stellar Jade (160 per warp) plus Star Rail Special Passes.' },
        { title: 'Review Success % & Worst Case', description: 'Read your 10,000-run Monte Carlo success percentage, percentile thresholds, and deterministic hard-pity worst-case warp requirement.' }
      ]
    },
    formulaExplained: {
      title: '10,000-Run Monte Carlo Soft Pity & Worst-Case Formula',
      details: 'For each of 10,000 independent trials, the calculator advances pull-by-pull from your starting pity and guarantee state until your target featured copy count drops. Character Event Warp applies 0.6% base rate on warps 1–73, ~6.6% at warp 74 climbing +6%/warp through 89, 100% hard pity at 90, and a 50/50 featured split (worst-case 180 warps per fresh featured copy). Light Cone Event Warp applies 0.8% base rate on warps 1–65, 7.8% at warp 66 climbing +7%/warp through 79, 100% hard pity at 80, and a 75/25 featured split (worst-case 160 warps per fresh featured copy).\n\nAvailable warps equal passes + floor(Stellar Jade / 160). Deterministic worst-case warps equal (hardPity - currentPity) + (guarantee ? 0 : hardPity) for the first copy, plus (copies - 1) × (2 × hardPity) for extra copies.',
      mathSnippet: 'Warps = passes + floor(jade / 160) | WorstCase = (hardPity - pity) + (guarantee ? 0 : hardPity) + (copies - 1) * 2 * hardPity'
    },
    faqs: [
      {
        question: 'How accurate is the 10,000-run Monte Carlo simulation in the HSR Pity Calculator?',
        answer: 'Across 10,000 independent simulated banner sessions, the empirical success rate converges within roughly ±1% of exact probability math while handling multi-copy (E0–E6 and S1–S5) carryover pity and 50/50 or 75/25 guarantees seamlessly.'
      },
      {
        question: 'How does soft pity differ between Character E0–E6 and Light Cone S1–S5?',
        answer: 'Character Event Warp enters soft pity at warp 74 (~6.6%, +6%/warp, hard pity 90, 50/50 split), whereas Light Cone Event Warp starts soft pity earlier at warp 66 (+7%/warp, hard pity 80, 75/25 split), making S1–S5 significantly cheaper per copy than Eidolons.'
      },
      {
        question: 'How many warps are needed for a guaranteed worst-case Character vs Light Cone?',
        answer: 'From 0 pity without a guarantee, one featured Character (E0) needs 180 warps (28,800 Stellar Jade) worst case and one featured Light Cone (S1) needs 160 warps (25,600 Stellar Jade). If your guarantee flag is already active, those drop to 90 and 80 warps minus current pity.'
      },
      {
        question: 'Do Star Rail Special Passes combine with Stellar Jade automatically?',
        answer: 'Yes. Every Star Rail Special Pass adds 1 warp directly and every 160 Stellar Jade converts to 1 additional warp via passes + floor(jade / 160), while leftover Jade below 160 is displayed separately.'
      },
      {
        question: 'Does switching between Character and Light Cone keep valid pity limits?',
        answer: 'Yes. Changing banner type automatically clamps current pity within 0–89 (Character) or 0–79 (Light Cone) and switches copy targets between E0–E6 and S1–S5.'
      }
    ],
    proTips: [
      'A 50th-percentile (median) warp budget gives roughly coin-flip odds—aim for the 90th percentile or full worst-case guarantee before pulling on a must-have unit.',
      'Starting at 50+ pity with an active guarantee drastically cuts worst-case costs, freeing leftover warps toward a signature Light Cone on the 75/25 banner.'
    ],
    relatedToolIds: ['honkai-star-rail-warp-simulator', 'honkai-star-rail-stellar-jade-planner', 'genshin-pity-calculator']
  },
  {
    id: 'honkai-star-rail-stellar-jade-planner',
    slug: 'honkai-star-rail-stellar-jade-planner',
    name: 'Honkai: Star Rail Stellar Jade Planner',
    gameId: 'hsr',
    categoryId: 'calculators',
    icon: 'Calendar',
    shortDescription: 'Project total Stellar Jade and warps (totalJade / 160) by your target date from Daily Training, optional Express Supply Pass (+90/day), and other income.',
    description: 'Forecast your Honkai: Star Rail Stellar Jade savings and Star Rail Special Pass equivalent (totalJade / 160) over any number of days. Combine starting Jade, Daily Training (60/day default), optional monthly card (+90/day), and extra daily sources, then check coverage against 28,800 Jade (guaranteed featured character) and 25,600 Jade (guaranteed featured light cone).',
    badge: 'Income Planner',
    rating: 4.96,
    reviewsCount: 141,
    userCount: '9.8k+ trailblazers',
    featured: true,
    tags: ['honkai star rail', 'hsr', 'stellar jade planner', 'express supply pass', 'daily jade', '28800 jade', '25600 jade'],
    seoTitle: 'Honkai: Star Rail Stellar Jade Planner – Daily Income & Guarantee',
    metaDescription: 'Project Honkai: Star Rail Stellar Jade and warps (160/warp) from daily 60 Jade, optional +90/day monthly card, and custom income against 28,800 character and 25,600 light cone guarantees.',
    h1: 'Honkai: Star Rail Stellar Jade Planner',
    canonicalPath: '/tools/honkai-star-rail-stellar-jade-planner',
    howToGuide: {
      overview: 'Enter your current Stellar Jade, target day count, daily income (default 60), monthly card toggle (+90/day), and any extra daily Jade average to check warp totals and guarantee milestones.',
      steps: [
        { title: 'Enter Current Jade & Days', description: 'Set your current Stellar Jade balance and days until the banner ends (or pick a 21d phase, 42d patch, or 84d two-patch preset).' },
        { title: 'Configure Daily Jade Sources', description: 'Keep the default 60 Daily Training Jade, toggle the Express Supply Pass monthly card (+90/day), and add other daily income such as endgame clears or events.' },
        { title: 'Check 28,800 & 25,600 Coverage', description: 'Compare your projected total Jade and total warps (totalJade / 160) against the 28,800 Character and 25,600 Light Cone guarantee thresholds.' }
      ]
    },
    formulaExplained: {
      title: 'Stellar Jade Accumulation & Guarantee Coverage Math',
      details: 'Total projected Stellar Jade equals currentJade + days × (dailyJade + monthlyCardBonus + otherDailyIncome), where dailyJade defaults to 60 from Daily Training and monthlyCardBonus adds 90 per day when the Express Supply Pass toggle is active. Dividing totalJade by 160 produces both the whole redeemable warp count and the exact decimal warp total.\n\nTwo worst-case guarantees from 0 pity with no active guarantee serve as safety benchmarks: 28,800 Stellar Jade (180 warps) guarantees a featured 5-star Character on the 50/50 banner, while 25,600 Stellar Jade (160 warps) guarantees a featured 5-star Light Cone on the 75/25 banner.',
      mathSnippet: 'totalJade = currentJade + days * (dailyJade + (monthlyCard ? 90 : 0) + otherDaily) | warps = totalJade / 160'
    },
    faqs: [
      {
        question: 'Why are 28,800 and 25,600 Stellar Jade the benchmark guarantee goals?',
        answer: 'At 160 Stellar Jade per warp, 28,800 Jade buys 180 warps (two 90-warp Character hard pities if you lose the 50/50 from 0 pity) and 25,600 Jade buys 160 warps (two 80-warp Light Cone hard pities if you lose the 75/25).'
      },
      {
        question: 'How much Stellar Jade does the monthly card add per day?',
        answer: 'Turning on the optional Express Supply Pass monthly card toggle adds +90 Stellar Jade per day on top of your daily Jade income (reaching 150 Jade/day alongside 60 Daily Training Jade before extra income).'
      },
      {
        question: 'How should I enter endgame modes like Memory of Chaos or events in other income?',
        answer: 'Divide your expected non-daily Jade over the planning window by the number of days—for example, 4,200 Jade from patch events and endgame resets over a 42-day patch equals 100 Jade per day in the Other Income per Day field.'
      },
      {
        question: 'Does the planner count leftover Stellar Jade below 160?',
        answer: 'Yes. The planner displays both whole warps (floor(totalJade / 160)) and the exact decimal warp value (totalJade / 160) alongside the remaining Jade balance.'
      },
      {
        question: 'How do I calculate exact odds if I already have pity built or want Eidolons?',
        answer: 'Take your projected Stellar Jade or warps into the Honkai: Star Rail Pity & Warp Calculator to simulate 10,000 runs from your exact current pity, guarantee state, and E0–E6 or S1–S5 target.'
      }
    ],
    proTips: [
      'A full 42-day patch with 60 Daily Training + 90 monthly card generates 6,300 Jade from dailies alone (39 warps) before events, Simulated/Divergent Universe, and endgame cycles.',
      'Pair your projected total warps from this planner with the Pity & Warp Calculator to test whether your savings give an 80%+ chance or full hard-pity coverage.'
    ],
    relatedToolIds: ['honkai-star-rail-pity-calculator', 'honkai-star-rail-warp-simulator', 'genshin-primogem-wish-income-planner']
  },
  {
    id: 'honkai-star-rail-speed-calculator',
    slug: 'honkai-star-rail-speed-calculator',
    name: 'Honkai: Star Rail Speed & Action Value Calculator',
    gameId: 'hsr',
    categoryId: 'calculators',
    icon: 'Gauge',
    shortDescription: 'Convert SPD to Action Value (10,000 / SPD), apply optional first-action advance %, check 120/134/160 SPD breakpoints, and solve SPD required for any target AV.',
    description: 'Calculate exact Honkai: Star Rail Action Values from character SPD using Action Value = 10,000 / SPD. Test optional first-turn action-advance %, inspect the 120, 134, and 160 SPD breakpoint table, and reverse-calculate the SPD needed to hit a target Action Value.',
    badge: 'AV Breakpoints',
    rating: 4.97,
    reviewsCount: 149,
    userCount: '10k+ trailblazers',
    featured: true,
    tags: ['honkai star rail', 'hsr', 'speed calculator', 'action value', '134 spd', '160 spd', 'action advance'],
    seoTitle: 'Honkai: Star Rail Speed & Action Value Calculator – 120 / 134 / 160 SPD',
    metaDescription: 'Convert Honkai: Star Rail SPD to Action Value (10,000 / SPD), apply first-action advance %, compare 120/134/160 breakpoints, and solve required SPD for any target AV.',
    h1: 'Honkai: Star Rail Speed & Action Value Calculator',
    canonicalPath: '/tools/honkai-star-rail-speed-calculator',
    howToGuide: {
      overview: 'Enter your character SPD and optional first-action advance percentage to compute turn Action Values, or enter a target Action Value to solve the exact SPD required.',
      steps: [
        { title: 'Enter Character SPD', description: 'Type your in-combat SPD (or click 120, 134, or 160 in the breakpoint presets) to compute Action Value = 10,000 / SPD.' },
        { title: 'Apply Optional First Action Advance', description: 'Enter an Action Advance % (0–100%) to measure how much Action Value is shaved off Turn 1 while keeping later turns at full base AV.' },
        { title: 'Solve SPD for Target Action Value', description: 'Set any Target Action Value to calculate required SPD = 10,000 / targetAV and inspect the 120, 134, and 160 SPD breakpoint table.' }
      ]
    },
    formulaExplained: {
      title: 'Honkai: Star Rail Action Value & Action Advance Formulas',
      details: 'In Honkai: Star Rail, turn order runs on a continuous Action Value (AV) track where one full turn costs Action Value = 10,000 / SPD. Higher SPD lowers Action Value so a character acts earlier and more often within fixed cycle budgets (150 AV for Cycle 0, 100 AV per subsequent cycle).\n\nApplying an optional Action Advance percentage to the first action scales Turn 1 to First Action Value = (10,000 / SPD) × (1 - advancePct / 100), while subsequent actions revert to 10,000 / SPD. Conversely, reaching a specific target Action Value requires SPD = 10,000 / targetAV.',
      mathSnippet: 'AV = 10,000 / SPD | FirstAV = (10,000 / SPD) × (1 - adv%) | RequiredSPD = 10,000 / TargetAV'
    },
    faqs: [
      {
        question: 'How is Action Value calculated from SPD in Honkai: Star Rail?',
        answer: 'Action Value equals 10,000 divided by SPD (AV = 10,000 / SPD). For example, 100 SPD takes 100.00 AV per turn, 120 SPD takes 83.33 AV, 134 SPD takes 74.63 AV, and 160 SPD takes 62.50 AV.'
      },
      {
        question: 'Why are 120, 134, and 160 SPD common Honkai: Star Rail breakpoints?',
        answer: '120 SPD (83.33 AV) activates several Planar Ornament passives; 134 SPD (74.63 AV) lets a unit take two turns within Cycle 0 (2 × 74.63 = 149.25 ≤ 150 AV); and 160 SPD (62.50 AV) unlocks top Planar tiers and reaches four turns across Cycles 0–1 (4 × 62.50 = 250 AV).'
      },
      {
        question: 'How does Action Advance affect Action Value on the first turn?',
        answer: 'An initial action advance reduces the first turn\'s Action Value by that percentage: First Action AV = (10,000 / SPD) × (1 − advance% / 100). Subsequent turns after Turn 1 still cost the unreduced 10,000 / SPD.'
      },
      {
        question: 'How do I calculate the SPD needed for a specific Action Value?',
        answer: 'Rearranging AV = 10,000 / SPD gives Required SPD = 10,000 / Target AV. For example, hitting 62.50 AV per turn requires 10,000 / 62.50 = 160.00 SPD.'
      },
      {
        question: 'Can I pair this Speed calculator with damage optimization?',
        answer: 'Yes. Once your turn order and SPD breakpoints are set, use the Honkai: Star Rail Damage Calculator to check whether ATK boots or SPD boots yield stronger per-cycle output.'
      }
    ],
    proTips: [
      'When tuning support units ahead of a carry, compare both Standard AV and First Action AV if your character or Light Cone grants a battle-start Action Advance.',
      'In Memory of Chaos Cycle 0 (150 AV), 133.4 SPD is the mathematical threshold for two turns (150 / 2 = 75 AV -> 133.33 SPD), which is why 134 integer SPD is standard.'
    ],
    relatedToolIds: ['honkai-star-rail-damage-calculator', 'honkai-star-rail-pity-calculator', 'honkai-star-rail-warp-simulator']
  },
  {
    id: 'honkai-star-rail-damage-calculator',
    slug: 'honkai-star-rail-damage-calculator',
    name: 'Honkai: Star Rail Damage Calculator',
    gameId: 'hsr',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription: 'Pure manual Honkai: Star Rail damage calculator using exact ATK, skill %, DMG boost %, CRIT, DEF multiplier, RES, and weakness-broken (1.0 / 0.9) formulas.',
    description: 'Compute Honkai: Star Rail non-crit, crit, and average damage from fully manual inputs: ATK, skill %, DMG boost %, CRIT Rate, CRIT DMG, attacker level, enemy level, enemy RES %, DEF reduction %, DEF ignore %, and weakness-broken status.',
    badge: 'Combat Math',
    rating: 4.97,
    reviewsCount: 158,
    userCount: '12k+ trailblazers',
    featured: true,
    tags: ['honkai star rail', 'hsr', 'damage calculator', 'def multiplier', 'toughness multiplier', 'crit calculator'],
    seoTitle: 'Honkai: Star Rail Damage Calculator – Manual Non-Crit, Crit & Avg DMG',
    metaDescription: 'Calculate Honkai: Star Rail non-crit, crit, and average damage manually using exact Base DMG, DMG Boost, DEF reduction/ignore, RES, Toughness (1.0 / 0.9), and CRIT formulas.',
    h1: 'Honkai: Star Rail Damage Calculator',
    canonicalPath: '/tools/honkai-star-rail-damage-calculator',
    howToGuide: {
      overview: 'Enter manual attacker stats and enemy defense parameters to compute exact non-crit, crit, and CRIT-weighted average hit damage along with every individual multiplier.',
      steps: [
        { title: 'Enter Attacker Stats', description: 'Input ATK, skill multiplier %, DMG boost %, CRIT Rate %, CRIT DMG %, and attacker level.' },
        { title: 'Set Enemy Defenses & Toughness', description: 'Enter enemy level, enemy RES %, DEF reduction %, DEF ignore %, and toggle whether the target is weakness-broken (1.0 vs 0.9).' },
        { title: 'Compare Non-Crit, Crit & Average DMG', description: 'Review non-crit hit, crit hit, expected average hit, and each intermediate factor in the multiplier breakdown.' }
      ]
    },
    formulaExplained: {
      title: 'Honkai: Star Rail Direct Damage & DEF Formula',
      details: 'Direct hit damage follows DMG = Base DMG × DMG Boost × DEF multiplier × RES multiplier × Toughness multiplier × CRIT, where Base DMG = ATK × (Skill % / 100), DMG Boost = 1 + (DMG Boost % / 100), and RES multiplier = 1 − (Enemy RES % / 100).\n\nThe DEF multiplier uses (Attacker Level + 80) / ((Enemy Level + 80) × (1 − DEF Reduction) × (1 − DEF Ignore) + Attacker Level + 80). The Toughness multiplier is 1.0 when the enemy is weakness-broken and 0.9 while unbroken. CRIT scales by 1.0 for non-crit, 1 + CRIT DMG% for crit, and 1 + (CRIT Rate% × CRIT DMG%) for average damage.',
      mathSnippet: 'DMG = Base × DMGBoost × [(LvAtk+80)/((LvEnemy+80)(1-DefRed)(1-DefIgn)+LvAtk+80)] × (1-RES) × Toughness(1.0|0.9) × CRIT'
    },
    faqs: [
      {
        question: 'How does the Honkai: Star Rail DEF multiplier combine DEF reduction and DEF ignore?',
        answer: 'Both reduce the enemy level defense term multiplicatively: DEF multiplier = (Attacker Level + 80) / ((Enemy Level + 80) × (1 − DEF Reduction) × (1 − DEF Ignore) + Attacker Level + 80). For example, Lv 80 vs Lv 90 with 0% reduction/ignore gives 160 / (170 + 160) = 0.4848.'
      },
      {
        question: 'What is the difference between weakness-broken and unbroken Toughness multiplier?',
        answer: 'Enemies that are not weakness-broken apply a 0.9 Toughness mitigation multiplier (10% damage reduction). Breaking their Toughness bar changes the Toughness multiplier to 1.0, immediately raising final damage by 1 / 0.9 ≈ +11.11%.'
      },
      {
        question: 'How are non-crit, crit, and average damage computed?',
        answer: 'Non-crit damage uses CRIT = 1.0, Crit damage uses CRIT = 1 + (CRIT DMG % / 100), and Average damage weights the crit bonus by CRIT Rate: CRIT_avg = 1 + (CRIT Rate % / 100) × (CRIT DMG % / 100).'
      },
      {
        question: 'Why does this damage calculator use fully manual inputs without presets?',
        answer: 'Manual inputs let you test any unit, Eidolon, Relic set, or external buff stack transparently without hidden assumptions or locked character presets.'
      },
      {
        question: 'Can Enemy RES % be negative when calculating RES PEN or shred?',
        answer: 'Yes. Entering a negative Enemy RES % (for example −20% after resistance reduction on a 0% RES enemy) produces a 1.20× RES multiplier via 1 − (−0.20).'
      }
    ],
    proTips: [
      'At Lv 80 attacker vs Lv 90 enemy, stacking DEF reduction and DEF ignore closer toward 100% shrinks the enemy defense denominator rapidly and scales super-linearly until capped.',
      'Check Average Damage rather than Crit Damage alone when comparing CRIT Rate vs CRIT DMG chest pieces—maintaining a 1:2 CRIT Rate to CRIT DMG ratio maximizes expected hit value.'
    ],
    relatedToolIds: ['honkai-star-rail-speed-calculator', 'honkai-star-rail-pity-calculator', 'wuwa-damage-calculator']
  },
  {
    id: 'honkai-star-rail-relic-scorer',
    slug: 'honkai-star-rail-relic-scorer',
    name: 'Honkai: Star Rail Relic Scorer',
    gameId: 'hsr',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Evaluate +15 relic substat roll quality against exact 5★ max roll benchmarks (3.24% CRIT Rate, 6.48% CRIT DMG, 2.6 SPD) with CRIT-weighted scoring and 9-roll cap analysis.',
    description: 'Score any Honkai: Star Rail +15 relic by entering its four substats and values. Compare each stat against exact 5★ max-roll benchmarks (CRIT Rate 3.24%, CRIT DMG 6.48%, ATK%/HP%/EHR/Effect RES 4.75%, DEF% 5.93%, Break Effect 6.48%, SPD 2.6), compute a CRIT-weighted total relic score, and measure roll efficiency against the 9-roll maximum.',
    badge: '9-Roll Max',
    rating: 4.98,
    reviewsCount: 173,
    userCount: '13k+ trailblazers',
    featured: true,
    tags: ['honkai star rail', 'hsr', 'relic scorer', 'substat rolls', 'crit value', '9 rolls', 'relic evaluator'],
    seoTitle: 'Honkai: Star Rail Relic Scorer – Substat Roll Quality & 9-Roll Cap',
    metaDescription: 'Score Honkai: Star Rail relics against exact 5★ max-roll benchmarks (CRIT Rate 3.24%, CRIT DMG 6.48%, SPD 2.6) with CRIT-weighted totals and 9-roll +15 cap analysis.',
    h1: 'Honkai: Star Rail Relic Scorer',
    canonicalPath: '/tools/honkai-star-rail-relic-scorer',
    howToGuide: {
      overview: 'Select your relic\'s 4 substats and enter their numeric values to measure max-roll equivalents, CRIT-weighted score, CRIT Value, and share of the 9-roll +15 ceiling.',
      steps: [
        { title: 'Select & Enter Substats', description: 'Pick each substat type across the 4 relic slots and type the exact displayed stat value (percent or flat SPD).' },
        { title: 'Inspect Per-Substat Roll Quality', description: 'Review each line\'s max-roll equivalents (value ÷ max-roll benchmark) and its weighted point contribution.' },
        { title: 'Check Total Score & 9-Roll Budget', description: 'Read your CRIT-weighted Relic Score (0–100), Tier Grade (SSS–C), CRIT Value, and total max-roll equivalents out of 9.' }
      ]
    },
    formulaExplained: {
      title: 'Exact 5★ Substat Max-Roll Benchmarks & 9-Roll +15 Relic Cap',
      details: 'Every substat value is divided by its 5★ single-roll ceiling: CRIT Rate 3.24%, CRIT DMG 6.48%, ATK% / HP% / Effect Hit Rate / Effect RES 4.75%, DEF% 5.93%, Break Effect 6.48%, and flat SPD 2.6. Total relic score multiplies each substat\'s max-roll equivalents by its stat weight—giving CRIT Rate and CRIT DMG the highest weight (1.00×), SPD 0.80×, ATK% and Break Effect 0.65×, Effect Hit Rate 0.55×, and HP%/DEF%/Effect RES 0.45×—normalized to a 100-point scale across the 9-roll maximum.\n\nA +15 5★ relic holds at most 9 total rolls: 4 base substats at +0 (if dropped as a 4-liner) plus 5 upgrade rolls gained at +3, +6, +9, +12, and +15 (3-line drops yield 8 total rolls because +3 unlocks the 4th line).',
      mathSnippet: 'MaxRolls = Value / Benchmark | Score = Σ (MaxRolls × Weight × 100 / 9) | +15 Cap = 4 base + 5 upgrades = 9 rolls'
    },
    faqs: [
      {
        question: 'Why is the maximum number of rolls on a +15 Honkai: Star Rail relic 9?',
        answer: 'A 5★ relic upgrades five times (+3, +6, +9, +12, +15). If it drops at +0 with all 4 base substats unlocked (a 4-liner), those 4 initial rolls plus 5 upgrade rolls equal 9 total rolls maximum. A 3-liner uses its +3 upgrade to unlock the 4th stat, leaving 8 total rolls.'
      },
      {
        question: 'What are the exact max-roll benchmarks used for each substat?',
        answer: 'Max-roll benchmarks per single roll are CRIT Rate 3.24%, CRIT DMG 6.48%, ATK% / HP% / Effect Hit Rate / Effect RES 4.75%, DEF% 5.93%, Break Effect 6.48%, and flat SPD 2.6.'
      },
      {
        question: 'Why do CRIT Rate and CRIT DMG have the highest weights in the Relic Scorer?',
        answer: 'CRIT Rate and CRIT DMG scale multiplicatively on DPS builds and share the top 1.00× score weight, so 3 max rolls of CRIT Rate (9.72%) or CRIT DMG (19.44%) award full 11.11 points per roll before SPD (0.80×) and ATK% (0.65×).'
      },
      {
        question: 'What is the maximum number of rolls a single substat line can receive?',
        answer: 'One substat line can have at most 6 total rolls on a +15 relic (1 initial base roll plus all 5 upgrade rolls landing on that same substat, such as 6 × 3.24% = 19.44% CRIT Rate or 6 × 6.48% = 38.88% CRIT DMG).'
      },
      {
        question: 'How does Relic CRIT Value (CV) relate to total Relic Score?',
        answer: 'CRIT Value equals 2 × CRIT Rate + CRIT DMG and measures pure CRIT density, while Total Relic Score also rewards SPD, ATK%, Break Effect, Effect Hit Rate, and defensive rolls across all 9 possible rolls.'
      }
    ],
    proTips: [
      'A 4-line +0 drop with CRIT Rate and CRIT DMG already starts one full roll ahead of a 3-line relic—reaching up to 9 total rolls at +15 instead of 8.',
      'Even without CRIT upgrades, a piece with 3–4 SPD rolls (7.8–10.4 SPD) can score high because SPD carries a 0.80× weight alongside 2.6 max-roll benchmarks.'
    ],
    relatedToolIds: ['honkai-star-rail-damage-calculator', 'honkai-star-rail-speed-calculator', 'gacha-gear-substat-optimizer']
  },
  {
    id: 'pokemon-catch-rate-calculator',
    slug: 'pokemon-catch-rate-calculator',
    name: 'Pokémon Catch Rate Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: 'Calculate Generation 5–9 Pokémon catch odds per throw, cumulative probability within X throws, expected balls, 90%/95% confidence counts, and critical capture rates.',
    description: 'Precision Generation 5–9 Pokémon Catch Rate Calculator using manual/preset catch rates (3–255), remaining HP percentage, status multipliers (Sleep/Freeze 2.5×, Paralysis/Poison/Burn 1.5×), all 22 Gen 9 Poké Balls with contextual conditions, Heavy Ball weight tiers, optional Gen 9 low-level bonus, and critical capture probability.',
    badge: 'Gen 5–9 Exact',
    rating: 4.98,
    reviewsCount: 214,
    userCount: '18k+ trainers',
    featured: true,
    tags: ['pokemon', 'catch rate calculator', 'gen 9', 'poke ball multiplier', 'heavy ball', 'critical capture', 'shake value'],
    seoTitle: 'Pokémon Catch Rate Calculator – Gen 5–9 Ball Odds & Throws Planner',
    metaDescription: 'Calculate exact Gen 5–9 Pokémon catch probability per throw, % chance within X throws, expected balls, 90%/95% confidence counts, Heavy Ball weight tiers, and critical capture odds.',
    h1: 'Pokémon Catch Rate Calculator',
    canonicalPath: '/tools/pokemon-catch-rate-calculator',
    howToGuide: {
      overview: 'Pick a catch rate preset or enter a custom value (3–255), set remaining HP %, status condition, target level, and Gen 9 Poké Ball conditions to compute per-throw odds and ball counts.',
      steps: [
        { title: 'Set Base Catch Rate, HP% & Status', description: 'Select one of the presets (255, 200, 120, 90, 75, 45, 30, 3) or type a custom catch rate between 3 and 255, drag the HP % slider (1%–100%), and pick None, Sleep/Freeze (2.5×), or Paralysis/Poison/Burn (1.5×).' },
        { title: 'Choose a Poké Ball & Condition', description: 'Select any Gen 9 Poké Ball (Quick, Dusk, Timer, Heavy, Net, Nest, Level, Love, Moon, Fast, Dream, Beast, Master, etc.) and adjust its contextual toggle, turn count, level ratio, or target weight in kg.' },
        { title: 'Inspect Per-Throw Odds & Ball Confidence', description: 'Read single-throw %, cumulative % within X throws (1–50), expected balls (1 / p), 90% and 95% confidence throw counts, shake value b, and critical capture %.' }
      ]
    },
    formulaExplained: {
      title: 'Generation 5–9 Modified Catch Rate a, Shake Value b & Confidence Math',
      details: 'Modified catch rate follows a = (((3 × MaxHP − 2 × CurrentHP) × CatchRate × BallBonus) / (3 × MaxHP)) × StatusBonus. Sleep and Freeze multiply a by 2.5× while Paralysis, Poison, and Burn multiply by 1.5×. Heavy Balls adjust base CatchRate by weight (−20 at ≤99.8 kg, +0 for 99.9–204.7 kg, +20 for 204.8–307.1 kg, +30 at ≥307.2 kg, min 1) with a 1× ball bonus. When the Gen 9 low-level bonus toggle is enabled for targets at Level 13 or lower, a scales by (36 − 2 × Level) / 10.\n\nIf a ≥ 255 or a Master Ball is selected, capture is guaranteed at 100%. Otherwise shake value b = 65536 / (255 / a)^(3/16) and per-throw probability across four shakes equals p ≈ (a / 255)^0.75. Multi-throw odds within X throws equal 1 − (1 − p)^X, expected throws equal 1 / p, confidence counts solve ceil(ln(1 − conf) / ln(1 − p)), and critical capture probability uses floor(min(255, a) × tierMultiplier / 6) / 256.',
      mathSnippet: 'a = (((300 − 2×HP%) × CR × Ball) / 300) × Status × LowLv | p ≈ (a / 255)^0.75 | Within X = 1 − (1 − p)^X'
    },
    faqs: [
      {
        question: 'When is a Pokémon guaranteed to be caught in one throw?',
        answer: 'Capture is 100% guaranteed whenever a Master Ball is thrown or whenever the modified catch value a reaches 255 or higher, bypassing shake failure checks completely.'
      },
      {
        question: 'How does the Heavy Ball modify catch rates in Generations 7–9?',
        answer: 'Unlike multiplier balls, Heavy Ball keeps its ball multiplier at 1× and adds or subtracts directly from the target\'s base catch rate by weight: −20 at ≤99.8 kg, +0 from 99.9–204.7 kg, +20 from 204.8–307.1 kg, and +30 at ≥307.2 kg, clamped to a minimum catch rate of 1.'
      },
      {
        question: 'What is the Gen 9 low-level bonus toggle?',
        answer: 'In Generation 9, targets at Level 13 or below receive an extra catch multiplier equal to (36 − 2 × Level) / 10—for example 3.4× at Level 1, tapering down to 1.0× at Level 13.'
      },
      {
        question: 'How are the 90% and 95% confidence ball counts calculated?',
        answer: 'Using your per-throw probability p, the calculator finds the smallest whole number of throws n such that 1 − (1 − p)^n meets 0.90 or 0.95 via ceil(ln(1 − target) / ln(1 − p)).'
      },
      {
        question: 'How does Pokédex progress and the Catching Charm affect critical captures?',
        answer: 'Critical capture frequency scales with species caught (0.5× at 31+, 1× at 151+, 1.5× at 301+, 2× at 451+, 2.5× at 600+) in floor(min(255, a) × mult / 6) / 256, and toggling Catching Charm boosts frequency by ≈ 1.5× while reducing shake checks from 4 to 1.'
      }
    ],
    proTips: [
      'Lower target HP to 1% with False Swipe and apply Sleep (2.5×) before switching from Quick Ball (5× Turn 1) to Timer Ball (up to 4× from Turn 10 onward) on catch-rate-3 encounters.',
      'For light targets under 99.9 kg, avoid Heavy Balls—the −20 base catch rate penalty often drops adjusted CatchRate to the floor of 1.'
    ],
    relatedToolIds: ['pokemon-damage-calculator', 'pokemon-shiny-odds-calculator', 'palworld-capture-calculator']
  },
  {
    id: 'pokemon-damage-calculator',
    slug: 'pokemon-damage-calculator',
    name: 'Pokémon Damage Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription: 'Calculate Gen 5–9 Pokémon damage rolls across all 16 random values (0.85–1.00) with Spread, Weather, Critical, STAB, Type Effectiveness, and Burn modifiers.',
    description: 'Manual-input Generation 5–9 Pokémon Damage Calculator implementing exact integer base damage and Smogon modifier order: Spread (0.75×), Weather (Sun/Rain), Critical (1.5×), 16 rolls (0.85–1.00 step 0.01), STAB (1.0×/1.5×/2.0×), Type Effectiveness (0×–4×), and Burn (0.5× unless Guts/Facade). Inspect every roll, % HP range, and OHKO/nHKO verdict.',
    badge: '16 Rolls · Gen 5–9',
    rating: 4.97,
    reviewsCount: 138,
    userCount: '13k+ trainers',
    featured: true,
    tags: ['pokemon', 'damage calculator', '16 rolls', 'smogon', 'stab', 'tera', 'burn', 'ohko'],
    seoTitle: 'Pokémon Damage Calculator – 16 Rolls & Gen 5–9 KO Verdicts',
    metaDescription: 'Calculate Gen 5–9 Pokémon damage across all 16 random rolls (0.85–1.00) with Spread, Sun/Rain Weather, Crit, STAB/Tera, Type Effectiveness, Burn, and KO counts.',
    h1: 'Pokémon Damage Calculator',
    canonicalPath: '/tools/pokemon-damage-calculator',
    howToGuide: {
      overview: 'Enter manual attacker and defender stats, move power, category, and type, then toggle Smogon battlefield modifiers to inspect all 16 damage rolls and KO probabilities.',
      steps: [
        { title: 'Set Level, Move Power, Category & Type', description: 'Pick Level (1–100), Move Power (≥ 1), Physical or Special category, Move Type, and Attacker/Defender final stats.' },
        { title: 'Configure Field & Bonus Modifiers', description: 'Select STAB (1.0×, 1.5×, or 2.0× Adaptability/Tera), Type Effectiveness (0×–4×), Sun/Rain Weather, Critical Hit, Spread, Burn, and Guts/Facade.' },
        { title: 'Inspect All 16 Rolls & KO Summary', description: 'View min–max damage, % of defender Max HP, every individual 0.85–1.00 roll, and exact OHKO or hits-to-KO verdict.' }
      ]
    },
    formulaExplained: {
      title: 'Generation 5–9 Base Damage & Smogon Modifier Order',
      details: 'Base damage follows base = floor(floor(floor(2 × Level / 5 + 2) × Power × Atk / Def) / 50) + 2 using final Physical or Special stats. Modifiers apply sequentially in Smogon order: 1. Spread (0.75× if toggled), 2. Weather (Sun: Fire 1.5×, Water 0.5×; Rain: Water 1.5×, Fire 0.5×), 3. Critical (1.5× if toggled), 4. Random roll across 16 steps from 0.85 to 1.00, 5. STAB (1.0×, 1.5×, or 2.0×), 6. Type effectiveness (0, 0.25, 0.5, 1, 2, or 4), 7. Burn (0.5× for Physical moves unless Guts/Facade), and 8. Final floor per roll (minimum 1 when effectiveness > 0, or 0 when effectiveness is 0).',
      mathSnippet: 'base = floor(floor(floor(2×Lv/5 + 2) × Power × Atk / Def) / 50) + 2 | dmg = floor(base × Spread × Weather × Crit × Roll × STAB × Type × Burn)'
    },
    faqs: [
      {
        question: 'How does the Gen 5–9 random damage roll work?',
        answer: 'Every non-immune attack rolls one of 16 equally likely multipliers from 0.85 to 1.00 in steps of 0.01 (85%, 86%, ..., 100%). The calculator displays all 16 floored integer results and counts how many reach or exceed Defender Max HP.'
      },
      {
        question: 'How does Burn interact with Special moves and Guts / Facade?',
        answer: 'Burn only applies a 0.5× modifier to Physical attacks. Special attacks are unaffected (1.0×), and enabling the Guts / Facade toggle restores Physical attacks to 1.0× while burned.'
      },
      {
        question: 'When should I pick STAB 2.0× instead of 1.5×?',
        answer: 'Select 1.5× for standard Same-Type Attack Bonus, or 2.0× when the attacker has Adaptability or Terastallizes into the same type as its original typing.'
      },
      {
        question: 'How do Sun and Rain modify Fire and Water moves?',
        answer: 'Sun multiplies Fire moves by 1.5× and Water moves by 0.5×. Rain multiplies Water moves by 1.5× and Fire moves by 0.5×. All other move types remain at 1.0×.'
      },
      {
        question: 'Why does a 0× immune move deal 0 damage instead of 1?',
        answer: 'While damaging moves against non-immune targets always clamp up to a minimum of 1 HP, any 0× Type Effectiveness immunity sets final damage strictly to 0 across all 16 rolls.'
      }
    ],
    proTips: [
      'Even a single 0.99 or 1.00 roll exceeding Defender Max HP gives a 1/16 (6.3%) or 2/16 (12.5%) OHKO chance—check the 16-roll breakdown box to see exact threshold rolls.',
      'In Double Battles, remember to enable Spread Move (0.75×) for moves hitting multiple targets simultaneously.'
    ],
    relatedToolIds: ['pokemon-stat-calculator', 'pokemon-type-effectiveness-calculator', 'pokemon-catch-rate-calculator']
  },
  {
    id: 'pokemon-stat-calculator',
    slug: 'pokemon-stat-calculator',
    name: 'Pokémon Stat Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Gauge',
    shortDescription: 'Compute all 6 Level 1–100 stats across all 25 Natures, 0–31 IVs, 0–252 EVs (510 total cap), Shedinja HP = 1 mode, and min–max stat bounds.',
    description: 'Manual-input mainline Pokémon Stat Calculator for HP, Attack, Defense, Sp. Atk, Sp. Def, and Speed. Supports Level 1–100, all 25 Natures (1.1× / 1.0× / 0.9×), 0–31 IVs, 0–252 EVs per stat with live 510 total EV cap enforcement, Shedinja HP = 1 toggle, and full min–max ranges.',
    badge: '25 Natures · 510 EV',
    rating: 4.96,
    reviewsCount: 126,
    userCount: '11k+ trainers',
    featured: true,
    tags: ['pokemon', 'stat calculator', '25 natures', '510 ev', 'iv', 'shedinja'],
    seoTitle: 'Pokémon Stat Calculator – 25 Natures, IV/EV Caps & Min–Max Ranges',
    metaDescription: 'Calculate all 6 mainline Pokémon stats at Level 1–100 across all 25 Natures, 0–31 IVs, 0–252 EVs (510 cap), Shedinja HP=1 toggle, and min–max ranges.',
    h1: 'Pokémon Stat Calculator',
    canonicalPath: '/tools/pokemon-stat-calculator',
    howToGuide: {
      overview: 'Set Level (1–100), pick any of the 25 Natures, enter manual Base Stats, and dial in IVs (0–31) and EVs (0–252, max 510 total) to inspect final stats and min–max ranges.',
      steps: [
        { title: 'Select Level & Any of 25 Natures', description: 'Enter Level 1–100 (or click Lv 50 / Lv 100) and select one of the 5 neutral or 20 +10%/−10% Natures.' },
        { title: 'Enter Base Stats, IVs & EVs', description: 'Provide manual Base Stats (1–255), IVs (0–31), and EVs (0–252) while the tracker validates the 510 total EV cap across all 6 stats.' },
        { title: 'Compare Final Stats & Min–Max Bounds', description: 'Inspect all 6 computed final stats alongside theoretical min (0 IV, 0 EV, hindering 0.9×) to max (31 IV, 252 EV, boosting 1.1×) limits.' }
      ]
    },
    formulaExplained: {
      title: 'Mainline HP, Battle Stat & Min–Max Bound Equations',
      details: 'HP calculates as floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + Level + 10, unless the Shedinja toggle overrides HP strictly to 1. Attack, Defense, Sp. Atk, Sp. Def, and Speed compute floor((floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + 5) × NatureMultiplier), applying 1.1× to the boosted stat, 0.9× to the hindered stat, and 1.0× to neutral stats across all 25 Natures.\n\nEach stat\'s min–max range compares 0 IV / 0 EV / 0.9× hindering Nature against 31 IV / 252 EV / 1.1× boosting Nature at the selected Level (and 0 IV / 0 EV vs 31 IV / 252 EV for HP).',
      mathSnippet: 'HP = floor(((2B + IV + floor(EV/4))×Lv)/100) + Lv + 10 | Other = floor((floor(((2B + IV + floor(EV/4))×Lv)/100) + 5) × Nature)'
    },
    faqs: [
      {
        question: 'Which 25 Natures are included and how do they modify stats?',
        answer: 'All 25 mainline Natures are supported: 5 neutral (Hardy, Docile, Serious, Bashful, Quirky) plus all 20 boosting/hindering pairs across Attack, Defense, Sp. Atk, Sp. Def, and Speed applying 1.1× (+10%) and 0.9× (−10%).'
      },
      {
        question: 'Why does the EV cap enforce 510 total and 252 per stat?',
        answer: 'Mainline Pokémon training permits up to 252 EVs in any single stat and a combined ceiling of 510 EVs across all six stats (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed).'
      },
      {
        question: 'What does the Shedinja HP = 1 toggle do?',
        answer: 'Shedinja is hardcoded in mainline Pokémon games to always have 1 Max HP regardless of Level, IVs, or EVs. Turning on Shedinja mode sets both final HP and the HP min–max range strictly to 1.'
      },
      {
        question: 'How does the min–max stat range calculate its bounds?',
        answer: 'For HP, min–max spans 0 IV / 0 EV to 31 IV / 252 EV at your chosen Level. For Attack, Defense, Sp. Atk, Sp. Def, and Speed, min uses 0 IV / 0 EV with a 0.9× hindering Nature and max uses 31 IV / 252 EV with a 1.1× boosting Nature.'
      },
      {
        question: 'How should I pair calculated stats with the Pokémon Damage Calculator?',
        answer: 'Copy your final Attack or Sp. Atk and Defense, Sp. Def, or HP outputs straight into the Pokémon Damage Calculator for exact Level 50 or Level 100 roll checks.'
      }
    ],
    proTips: [
      'At Level 50 with a 31 IV, EVs grant stat points at 4, 12, 20, 28, ... 252—so spreading 4 EVs into three stats and 244/252 into two avoids wasted EVs.',
      'Use All 0 IVs plus a hindering (−Spe) Nature when checking minimum Trick Room Speed thresholds.'
    ],
    relatedToolIds: ['pokemon-ev-calculator', 'pokemon-damage-calculator', 'pokemon-catch-rate-calculator']
  },
  {
    id: 'pokemon-type-effectiveness-calculator',
    slug: 'pokemon-type-effectiveness-calculator',
    name: 'Pokémon Type Effectiveness Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription: 'Inspect all 18 attacking types grouped by exact Gen 6–9 multiplier (×4, ×2, ×1, ×0.5, ×0.25, ×0) for any single or dual-type defender.',
    description: 'Interactive Gen 6–9 Pokémon Type Effectiveness Calculator. Choose one or two distinct defending types (duplicate selection prevented) to sort all 18 attacking types across ×4, ×2, ×1, ×0.5, ×0.25, and ×0 defensive buckets.',
    badge: 'Gen 6–9 · 18 Types',
    rating: 4.96,
    reviewsCount: 118,
    userCount: '14k+ trainers',
    featured: true,
    tags: ['pokemon', 'type chart', 'type effectiveness', 'gen 9', 'weakness checker', 'dual type'],
    seoTitle: 'Pokémon Type Effectiveness Calculator – Gen 6–9 Matchup Buckets',
    metaDescription: 'Check Gen 6–9 Pokémon single and dual-type defensive multipliers with all 18 attacking types grouped into ×4, ×2, ×1, ×0.5, ×0.25, and ×0.',
    h1: 'Pokémon Type Effectiveness Calculator',
    canonicalPath: '/tools/pokemon-type-effectiveness-calculator',
    howToGuide: {
      overview: 'Pick a Primary Type and optional distinct Secondary Type to see all 18 attacking types grouped by exact Gen 6–9 multiplier.',
      steps: [
        { title: 'Choose 1 or 2 Distinct Defender Types', description: 'Select Primary Type and either None or a different Secondary Type (same type twice is blocked automatically).' },
        { title: 'Review All 6 Multiplier Groups', description: 'Inspect attacking types sorted across ×4, ×2, ×1, ×0.5, ×0.25, and ×0 along with summary counts.' }
      ]
    },
    formulaExplained: {
      title: 'Generation 6–9 Dual-Type Multiplier Multiplication',
      details: 'Each attacking type checks its Gen 6–9 effectiveness (2×, 1×, 0.5×, or 0×) against Type 1 and multiplies by Type 2 when present—yielding 4× (two 2× weaknesses), 2×, 1× (neutral or 2× × 0.5×), 0.5×, 0.25× (two 0.5× resistances), or 0× (immunity overrides everything).',
      mathSnippet: 'Multiplier = Chart(Attacking, Def1) × Chart(Attacking, Def2)'
    },
    faqs: [
      {
        question: 'Does the Gen 6–9 type chart treat Ghost and Dark as neutral against Steel?',
        answer: 'Yes. Starting in Generation 6, Steel takes 1× neutral damage from both Ghost and Dark attacks rather than resisting them.'
      },
      {
        question: 'Why cannot I select the exact same type twice for a defender?',
        answer: 'A Pokémon cannot share the same primary and secondary typing simultaneously—selecting a single type once handles monotypes without artificially squaring multipliers.'
      },
      {
        question: 'What happens when one type is weak (2×) and the other is immune (0×)?',
        answer: 'Zero overrides everything in multiplication (2 × 0 = 0), so immunities completely protect the defender regardless of the partner type\'s weakness.'
      },
      {
        question: 'Can I audit a full six-Pokémon team with this same type chart?',
        answer: 'Yes. Open the Pokémon Team Type Coverage Checker, which shares the exact same Gen 6–9 18×18 type matrix across up to six team slots.'
      }
    ],
    proTips: [
      'Use the Swap button when comparing how monotype vs dual-type Terastallization changes your ×4 weaknesses and ×0 immunities.',
      'Dual typings with only one or two ×2 weaknesses and multiple ×0.25 resistances form reliable defensive switch-in cores.'
    ],
    relatedToolIds: ['pokemon-team-type-coverage-checker', 'pokemon-damage-calculator', 'pokemon-catch-rate-calculator']
  },
  {
    id: 'pokemon-team-type-coverage-checker',
    slug: 'pokemon-team-type-coverage-checker',
    name: 'Pokémon Team Type Coverage Checker',
    gameId: 'pokemon',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription: 'Audit up to 6 team slots across the shared Gen 6–9 type matrix to expose shared ×2/×4 weaknesses, unresisted attackers, and vulnerable slots.',
    description: 'Mainline Pokémon 6-Slot Team Type Coverage Checker built on the shared Gen 6–9 18×18 type chart. Assign 1 or 2 distinct types per active slot (empty slots allowed) to view the complete per-slot defensive matrix, worst attacking weaknesses, unresisted gaps, and most exposed party slots.',
    badge: '6-Slot Team Matrix',
    rating: 4.95,
    reviewsCount: 109,
    userCount: '10k+ trainers',
    featured: true,
    tags: ['pokemon', 'team builder', 'type coverage', 'team matrix', 'weakness checker', 'gen 9'],
    seoTitle: 'Pokémon Team Type Coverage Checker – 6-Slot Defensive Matrix',
    metaDescription: 'Check a 6-slot Pokémon team across the Gen 6–9 type chart for shared ×2/×4 weaknesses, resistances, immunities, and most exposed team slots.',
    h1: 'Pokémon Team Type Coverage Checker',
    canonicalPath: '/tools/pokemon-team-type-coverage-checker',
    howToGuide: {
      overview: 'Configure 1–6 active party slots with one or two distinct types each to evaluate your team\'s complete defensive matrix and worst shared weaknesses.',
      steps: [
        { title: 'Assign Slot Types (Empty Allowed)', description: 'Pick Type 1 and optional distinct Type 2 across any of the 6 slots—empty slots are excluded automatically.' },
        { title: 'Spot Worst Weaknesses & Exposed Slots', description: 'Inspect which attacking types hit the most slots ×2/×4, check for unresisted threats, and review per-slot exposure rankings.' }
      ]
    },
    formulaExplained: {
      title: 'Shared 18×18 Gen 6–9 Defensive Matrix & Team Exposure Scoring',
      details: 'For every active slot and every one of the 18 attacking types, the checker computes the exact Gen 6–9 single or dual-type multiplier (×4, ×2, ×1, ×0.5, ×0.25, ×0). Each row sums total Weak slots (×2 and ×4), Resist slots (×0.5 and ×0.25), and Immune slots (×0), ranking worst weaknesses by total weak count and flagging any attacking type with zero resistances or immunities across your party.',
      mathSnippet: 'TeamWeak(Atk) = Count(SlotMult ≥ 2) | Unresisted = (Resist == 0 && Immune == 0)'
    },
    faqs: [
      {
        question: 'Can I check a 3- or 4-Pokémon core with empty slots?',
        answer: 'Yes. Any slot left Empty is omitted from the matrix and summary counts so you can test Battle Stadium 3v3, VGC 4-slot cores, or full 6-slot rosters seamlessly.'
      },
      {
        question: 'How does the Worst Weaknesses summary rank threats?',
        answer: 'Attacking types are ranked primarily by how many active slots they hit for ×2 or ×4 (breaking ties by ×4 count and net coverage), while clearly flagging Unresisted threats where zero teammates resist or are immune.'
      },
      {
        question: 'How is "Most Exposed Team Slots" determined?',
        answer: 'Active slots are ordered by total incoming weaknesses (counting both ×2 and ×4 attacking types), breaking ties by ×4 double weaknesses and fewer resistances.'
      },
      {
        question: 'Does this checker use the exact same type chart as the Type Effectiveness Calculator?',
        answer: 'Yes. Both tools import the identical shared Gen 6–9 18×18 type chart module so every multiplier matches 100%.'
      }
    ],
    proTips: [
      'Aim to have at least one resistance or immunity for every top-tier offensive type (Ground, Ice, Fairy, Fighting, Rock, Ghost) so nothing stays Unresisted.',
      'Adding a single Steel or Ground/Flying teammate often collapses multiple stacked team-wide weaknesses at once.'
    ],
    relatedToolIds: ['pokemon-type-effectiveness-calculator', 'pokemon-damage-calculator', 'pokemon-stat-calculator']
  },
  {
    id: 'pokemon-shiny-odds-calculator',
    slug: 'pokemon-shiny-odds-calculator',
    name: 'Pokémon Shiny Odds Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate exact Gen 6+ shiny odds (1/4096 base) across Wild and Masuda hunts with or without Shiny Charm, plus 50% and 90% encounter milestones.',
    description: 'Exact Generation 6+ Pokémon Shiny Odds Calculator using 1/4096 base probability across Wild (1 or 3 rolls) and Masuda Method (6 or 8 rolls), displaying per-encounter percentage, odds form, and required encounters for 50% and 90% confidence.',
    badge: 'Gen 6+ · Wild / Masuda',
    rating: 4.94,
    reviewsCount: 112,
    userCount: '13k+ hunters',
    featured: true,
    tags: ['pokemon', 'shiny odds', '1/4096', 'shiny charm', 'masuda method', 'confidence'],
    seoTitle: 'Pokémon Shiny Odds Calculator – Wild, Masuda & 50%/90% Targets',
    metaDescription: 'Calculate Gen 6+ Pokémon shiny probability per encounter across Wild (1/3 rolls) and Masuda (6/8 rolls), odds form, and 50%/90% encounter targets.',
    h1: 'Pokémon Shiny Odds Calculator',
    canonicalPath: '/tools/pokemon-shiny-odds-calculator',
    howToGuide: {
      overview: 'Pick your hunting method (Wild Encounter or Masuda Method) and toggle Shiny Charm to inspect exact per-encounter odds and 50%/90% encounter milestones.',
      steps: [
        { title: 'Select Method & Shiny Charm', description: 'Choose Wild (1 roll base, 3 with Shiny Charm) or Masuda Method (6 rolls base, 8 with Shiny Charm).' },
        { title: 'Read Per-Check Odds & Confidence Targets', description: 'View per-encounter %, 1-in-X odds form, and exact encounters required to reach 50% and 90% shiny confidence.' }
      ]
    },
    formulaExplained: {
      title: 'Generation 6+ Shiny Roll & Geometric Confidence Equations',
      details: 'Starting in Generation 6, base shiny probability is 1/4096 per roll (non-shiny probability 4095/4096). With r independent rolls per encounter (1 = Wild, 3 = Wild + Shiny Charm, 6 = Masuda, 8 = Masuda + Shiny Charm), single-encounter shiny probability equals p = 1 − (4095 / 4096)^r.\n\nTo reach target confidence conf (0.50 or 0.90), the minimum encounter count solves ceil(ln(1 − conf) / ln(1 − p)).',
      mathSnippet: 'p = 1 − (4095 / 4096)^rolls | Encounters(conf) = ceil(ln(1 − conf) / ln(1 − p))'
    },
    faqs: [
      {
        question: 'How many shiny rolls do Wild and Masuda Method hunts get in Gen 6+?',
        answer: 'Wild encounters use 1 roll without the Shiny Charm and 3 rolls with it. Masuda Method breeding uses 6 rolls without the Shiny Charm and 8 rolls with the Shiny Charm.'
      },
      {
        question: 'Why are Masuda + Shiny Charm odds ~1 in 512.4 instead of exactly 1 in 512?',
        answer: 'Each roll is an independent check: p = 1 − (4095 / 4096)^8 ≈ 0.00195146, which equals 1 in 512.44 because multiple rolls within the same check can technically overlap.'
      },
      {
        question: 'How many encounters are needed for 50% and 90% shiny confidence?',
        answer: 'At full 1/4096 Wild odds, 50% confidence takes 2,839 encounters and 90% takes 9,431 encounters. With Masuda + Shiny Charm (8 rolls), 50% takes 355 eggs and 90% takes 1,179 eggs.'
      },
      {
        question: 'What does going "over odds" mean in shiny hunting?',
        answer: 'Reaching the 1-in-X denominator (for example 4,096 checks at 1 roll) only yields about a 63.2% cumulative chance of finding a shiny—leaving roughly 36.8% of hunts still ongoing.'
      }
    ],
    proTips: [
      'Unlocking the Shiny Charm triples Wild encounter speed (2,839 → 947 checks for 50%) and boosts Masuda breeding by one-third (474 → 355 eggs for 50%).',
      'Use the 90% encounter milestone rather than the 1-in-X denominator when budgeting long soft-reset or Masuda hunts.'
    ],
    relatedToolIds: ['pokemon-catch-rate-calculator', 'pokemon-experience-calculator', 'pokemon-ev-calculator']
  },
  {
    id: 'pokemon-ev-calculator',
    slug: 'pokemon-ev-calculator',
    name: 'Pokémon EV Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: 'Solve the minimum EV investment (multiple of 4, 0–252) needed to hit a target stat while checking the 510 total EV cap and unreachable stat limits.',
    description: 'Inverse mainline Pokémon EV Calculator. Enter Stat Type (HP or Atk/Def/SpA/SpD/Spe), Base Stat, IV (0–31), Level (1–100), Nature multiplier (1.1×/1.0×/0.9×), Target Stat, and optional Other Allocated EVs (0–508) to find the smallest multiple-of-4 EV required or flag impossible targets.',
    badge: 'Inverse EV · 0–252',
    rating: 4.91,
    reviewsCount: 94,
    userCount: '10k+ trainers',
    featured: true,
    tags: ['pokemon', 'ev calculator', 'inverse stat', 'effort values', '510 ev cap', '252 ev'],
    seoTitle: 'Pokémon EV Calculator – Minimum EVs Needed for Target Stat',
    metaDescription: 'Find the smallest EV (multiple of 4, 0–252) required to hit any target Pokémon stat given Base, IV, Level, Nature, Shedinja mode, and remaining 510 EV budget.',
    h1: 'Pokémon EV Calculator',
    canonicalPath: '/tools/pokemon-ev-calculator',
    howToGuide: {
      overview: 'Choose HP or non-HP Stat Type, enter Base Stat, IV (0–31), Level (1–100), Nature (1.1×/1.0×/0.9×), Target Stat, and optional Other Allocated EVs (0–508) to calculate minimum required EVs.',
      steps: [
        { title: 'Set Stat Type, Base, IV & Level', description: 'Select HP (with optional Shedinja = 1 mode) or Atk/Def/SpA/SpD/Spe (with 1.1×, 1.0×, or 0.9× Nature), then set Base Stat, IV (0–31), and Level (1–100).' },
        { title: 'Enter Target Stat & Other Allocated EVs', description: 'Specify your desired final stat and optional EVs already spent on other stats (0–508) to validate against the 510 team cap.' },
        { title: 'Read Minimum Required EV or Max Achievable', description: 'Inspect the smallest multiple-of-4 EV that meets your target, or see the impossible-target warning with max achievable stat.' }
      ]
    },
    formulaExplained: {
      title: 'Inverse Mainline Stat & 510 EV Cap Equations',
      details: 'The solver evaluates EVs from 0 to 252 in increments of 4 using HP = floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + Level + 10 (or 1 in Shedinja mode) and Other = floor((floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + 5) × NatureMultiplier), picking the lowest EV where stat(EV) ≥ Target.\n\nIf Target exceeds stat(252), or if Required EV + Other Allocated EVs > 510, the target is flagged impossible alongside the maximum achievable stat within both the 252 single-stat cap and remaining 510 EV budget.',
      mathSnippet: 'HP = floor(((2B + IV + floor(EV/4))×Lv)/100) + Lv + 10 | Other = floor((floor(((2B + IV + floor(EV/4))×Lv)/100) + 5) × Nature)'
    },
    faqs: [
      {
        question: 'Why does the inverse EV calculator step in multiples of 4?',
        answer: 'Mainline stat formulas divide EVs using floor(EV / 4), so extra EVs between multiples of 4 (such as 133–135 EVs) provide zero additional stat points.'
      },
      {
        question: 'When is a target stat flagged as impossible?',
        answer: 'A target is flagged impossible if it cannot be reached even at 252 EVs, if Shedinja HP mode is active with a target above 1, or if the required EV plus your Other Allocated EVs exceeds 510.'
      },
      {
        question: 'Does Nature affect HP calculations?',
        answer: 'No. In mainline Pokémon games, all 25 Natures leave HP at 1.0×; only Attack, Defense, Sp. Atk, Sp. Def, and Speed use 1.1×, 1.0×, or 0.9× multipliers.'
      },
      {
        question: 'Why do Level 50 stats skip some multiples of 4 EVs?',
        answer: 'At Level 50 with a 31 IV, each +1 stat point before Nature takes 8 EVs after the initial 4 EVs (4, 12, 20, ... 252), so clicking breakpoints lets you hit exact benchmarks without wasting EVs.'
      }
    ],
    proTips: [
      'Enter 252 or 504 in Other Allocated EVs when optimizing the leftover EVs on a bulky sweeper or Trick Room attacker.',
      'Pair a +10% (1.1×) Nature with lower EV investment on your highest base stat to save EVs for HP or defenses.'
    ],
    relatedToolIds: ['pokemon-stat-calculator', 'pokemon-experience-calculator', 'pokemon-damage-calculator']
  },
  {
    id: 'pokemon-experience-calculator',
    slug: 'pokemon-experience-calculator',
    name: 'Pokémon Experience Calculator',
    gameId: 'pokemon',
    categoryId: 'calculators',
    icon: 'Clock',
    shortDescription: 'Compute exact EXP needed between any Current Level (1–99) and Target Level (2–100) across Erratic, Fast, Medium Fast, Medium Slow, Slow, and Fluctuating curves.',
    description: 'Official mainline Pokémon Experience Calculator implementing all six level-100 growth curve formulas (Erratic, Fast, Medium Fast, Medium Slow, Slow, Fluctuating) with exact total EXP at both levels and side-by-side comparison.',
    badge: '6 EXP Curves · Lv 1–100',
    rating: 4.92,
    reviewsCount: 84,
    userCount: '9k+ trainers',
    featured: true,
    tags: ['pokemon', 'experience calculator', 'exp curve', 'growth rate', 'level 100', 'erratic', 'fluctuating'],
    seoTitle: 'Pokémon Experience Calculator – All 6 Level Growth Curves',
    metaDescription: 'Calculate exact EXP required between any two levels (1–100) across Fast, Medium Fast, Medium Slow, Slow, Erratic, and Fluctuating Pokémon growth groups.',
    h1: 'Pokémon Experience Calculator',
    canonicalPath: '/tools/pokemon-experience-calculator',
    howToGuide: {
      overview: 'Choose a growth group, enter your Pokémon\'s Current Level (1–99) and Target Level (2–100), and read the exact EXP difference plus total EXP at both levels.',
      steps: [
        { title: 'Pick One of the 6 Growth Groups', description: 'Select Erratic, Fast, Medium Fast, Medium Slow, Slow, or Fluctuating.' },
        { title: 'Set Current Level (1–99) & Target Level (2–100)', description: 'Compare total EXP at Current and Target levels, exact EXP needed, and every curve side by side.' }
      ]
    },
    formulaExplained: {
      title: 'Six Official Mainline EXP Growth Group Formulas',
      details: 'Total EXP at level n (floored at each integer division step, capped at Level 100) follows:\n• Fast: floor(4n³ / 5)\n• Medium Fast: n³\n• Medium Slow: floor(6n³ / 5 − 15n² + 100n − 140) (0 if n ≤ 1)\n• Slow: floor(5n³ / 4)\n• Erratic: piecewise floor across n ≤ 50, 51–68, 69–98, and 99–100 (600,000 at Lv 100)\n• Fluctuating: piecewise floor across n ≤ 15, 16–35, and 36–100 (1,640,000 at Lv 100).',
      mathSnippet: 'EXP Needed = totalExp(targetLevel) − totalExp(currentLevel)'
    },
    faqs: [
      {
        question: 'Which Pokémon EXP group reaches Level 100 fastest?',
        answer: 'Erratic reaches Level 100 with the lowest total (600,000 EXP), followed by Fast (800,000 EXP), Medium Fast (1,000,000 EXP), Medium Slow (1,059,860 EXP), Slow (1,250,000 EXP), and Fluctuating (1,640,000 EXP).'
      },
      {
        question: 'Why does Medium Slow have a special 0 rule when n ≤ 1?',
        answer: 'Evaluating 6n³/5 − 15n² + 100n − 140 directly at n = 1 produces −54, so Level 1 is defined as 0 EXP.'
      },
      {
        question: 'How is EXP Needed between two levels computed?',
        answer: 'It subtracts total cumulative EXP at your Current Level from total cumulative EXP at your Target Level: totalExp(target) − totalExp(current).'
      },
      {
        question: 'Why does Fluctuating require fewer points early on than Erratic?',
        answer: 'Erratic charges high EXP through mid-levels before dropping sharply after Level 68, whereas Fluctuating is cheap up to Level 15 and accelerates steeply past Level 36 to reach 1,640,000 at Level 100.'
      }
    ],
    proTips: [
      'Use Level 50 as an interim benchmark for Ranked Battles—Medium Slow only needs 117,360 EXP to hit Level 50 compared to 1,059,860 EXP for Level 100.',
      'Check the 6-group comparison table to see how much extra EXP Slow or Fluctuating species need over the same level span.'
    ],
    relatedToolIds: ['pokemon-ev-calculator', 'pokemon-stat-calculator', 'pokemon-catch-rate-calculator']
  },
  {
    id: 'wuwa-convene-simulator',
    slug: 'wuwa-convene-simulator',
    name: 'Wuthering Waves Convene Simulator',
    gameId: 'wuwa',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Interactive Featured Resonator (50/50) and Featured Weapon (100% guaranteed) Convene simulator with 80 hard pity, 0.8% 5-star base rate, and Astrite tracking.',
    description: 'Simulate x1 and x10 Wuthering Waves Convene pulls across Featured Resonator Convene (0.8% base, 80 hard pity, 50/50 with guarantee, 160 worst-case) and Featured Weapon Convene (0.8% base, 80 hard pity, 100% featured weapon with no 50/50). Tracks separate per-mode pity, estimated ~66 soft pity climb, 4-star 10-pull guarantees, and Astrite spent (160 per convene).',
    badge: 'Interactive Sim',
    rating: 4.97,
    reviewsCount: 148,
    userCount: '16k+ rovers',
    featured: true,
    tags: ['wuthering waves', 'wuwa', 'convene simulator', 'gacha simulator', '80 pity', 'radiant tide', 'forging tide', 'astrite'],
    seoTitle: 'Wuthering Waves Convene Simulator – Resonator & Weapon Pull Sim',
    metaDescription: 'Simulate Wuthering Waves Featured Resonator (50/50, 80 pity) and Featured Weapon (100% guaranteed, 80 pity) Convene x1 and x10 pulls with Astrite tracking.',
    h1: 'Wuthering Waves Convene Simulator',
    canonicalPath: '/tools/wuwa-convene-simulator',
    howToGuide: {
      overview: 'Switch between Featured Resonator Convene and Featured Weapon Convene, run Convene x1 or Convene x10 pulls, and inspect carried pity, guarantee state, and Astrite spent.',
      steps: [
        { title: 'Select Banner Mode', description: 'Pick Featured Resonator Convene (50/50 with guarantee, Radiant Tide) or Featured Weapon Convene (100% featured, Forging Tide). Each banner stores independent pity.' },
        { title: 'Run Convene x1 or x10', description: 'Pull single convenes (160 Astrite) or 10-pull batches (1,600 Astrite) using the 0.8% 5-star rate, 6% 4-star rate (10-pull guarantee), and estimated ~66 soft pity ramp.' },
        { title: 'Track Pity, Guarantee & Astrite Spent', description: 'Monitor carried 5-star and 4-star pity counters, guarantee status, 5-star pull history, and total Astrite spent, or click Reset to start fresh.' }
      ]
    },
    formulaExplained: {
      title: 'Wuthering Waves Convene Rates, 80 Hard Pity & Soft Pity Estimate',
      details: 'Both Featured Resonator Convene and Featured Weapon Convene share a 0.8% base 5-star rate, a 6% base 4-star rate (with a 4-star or better guaranteed within every 10 pulls), remainder 3-star weapons, and 80-pull hard pity. Kuro Games does not publish an exact soft pity start; following community Convene tracking models, this simulator applies an estimated linear ramp starting around pull 66 up to 100% at pull 80.\n\nOn Featured Resonator Convene (Radiant Tide), 5-star drops use a 50/50 split where losing to a Standard 5-star guarantees the next 5-star is Featured (160-pull worst case). On Featured Weapon Convene (Forging Tide), 5-star drops are 100% the featured weapon with no 50/50 (80-pull worst case). Standard banners use Lustrous Tide, and every convene costs 160 Astrite with pity carried separately within each banner family.',
      mathSnippet: '5★ Base = 0.8% | 4★ Base = 6% (10-pull floor) | Hard Pity = 80 | Soft Pity ≈ 66 (Est.) | 1 Convene = 160 Astrite'
    },
    faqs: [
      {
        question: 'Does the Wuthering Waves Featured Weapon Convene have a 50/50?',
        answer: 'No. Featured Weapon Convene is 100% guaranteed to award the featured 5-star weapon whenever you hit a 5-star, making its worst-case guarantee 80 pulls (12,800 Astrite) compared to 160 pulls (25,600 Astrite) on Featured Resonator Convene.'
      },
      {
        question: 'Is the soft pity start at pull 66 official in Wuthering Waves?',
        answer: 'No. Kuro Games does not publish an official soft pity starting pull. Community Convene datasets estimate the rate climb begins around pull 66 and ramps linearly to 100% at pull 80, so soft pity is explicitly labeled as an estimate in this simulator.'
      },
      {
        question: 'Does pity carry over between Featured Resonator and Featured Weapon banners?',
        answer: 'No. Pity carries only within the matching banner family (Featured Resonator with Radiant Tide, Featured Weapon with Forging Tide, and Standard with Lustrous Tide). Toggling modes in the simulator preserves separate pity states for each mode.'
      },
      {
        question: 'How much Astrite does Convene x1 and Convene x10 cost?',
        answer: 'Each convene equals 160 Astrite (or 1 Tide), so Convene x1 spends 160 Astrite and Convene x10 spends 1,600 Astrite.'
      },
      {
        question: 'What happens if a 5-star drops on the 10th pull of 4-star pity?',
        answer: 'Because the 10-pull guarantee is for a 4-star or better, pulling a 5-star satisfies that check while the 4-star counter caps at 9 so the next non-5-star pull grants a 4-star.'
      }
    ],
    proTips: [
      'Because Featured Weapon Convene has no 50/50 (worst-case 80 pulls = 12,800 Astrite), budgeting for a signature weapon is half the worst-case pull ceiling of an unguaranteed Featured Resonator (160 pulls = 25,600 Astrite).',
      'Watch the live next-pull probability indicator once your pity counter passes 65 to see the estimated soft pity ramp toward pull 80.'
    ],
    relatedToolIds: ['wuwa-pity-pull-planner', 'wuwa-resonance-chain-calculator', 'honkai-star-rail-warp-simulator']
  },
  {
    id: 'zzz-signal-search-simulator',
    slug: 'zzz-signal-search-simulator',
    name: 'Zenless Zone Zero Signal Search Simulator',
    gameId: 'zzz',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Interactive Exclusive Channel (50/50, 90 pity) and W-Engine Channel (75/25, 80 pity) Signal Search simulator with Polychrome tracking.',
    description: 'Simulate x1 and x10 Zenless Zone Zero Signal Searches across Exclusive Channel (0.6% S-Rank base, 9.4% A-Rank base, 90 hard pity, 50/50 with guarantee, 180 worst-case) and W-Engine Channel (1.0% S-Rank base, 80 hard pity, 75/25 with guarantee, 160 worst-case). Tracks separate channel-family pity, community model soft pity estimates, 10-search A-Rank+ guarantees, and Polychrome spent (160 per search).',
    badge: 'Interactive Sim',
    rating: 4.97,
    reviewsCount: 162,
    userCount: '19k+ proxies',
    featured: true,
    tags: ['zenless zone zero', 'zzz', 'signal search simulator', 'gacha simulator', 'exclusive channel', 'w-engine channel', 'polychrome', 'encrypted master tape'],
    seoTitle: 'Zenless Zone Zero Signal Search Simulator – Exclusive & W-Engine Sim',
    metaDescription: 'Simulate Zenless Zone Zero Exclusive Channel (50/50, 90 pity) and W-Engine Channel (75/25, 80 pity) Signal Searches with Polychrome tracking.',
    h1: 'Zenless Zone Zero Signal Search Simulator',
    canonicalPath: '/tools/zzz-signal-search-simulator',
    howToGuide: {
      overview: 'Switch between Exclusive Channel and W-Engine Channel, run Search x1 or Search x10 batches, and track separate channel-family pity, guarantee status, and Polychrome spent.',
      steps: [
        { title: 'Select Channel Mode', description: 'Choose Exclusive Channel (limited Agent, 50/50, 90 hard pity) or W-Engine Channel (75/25, 80 hard pity). Exclusive boards share one pity counter, while W-Engine Channel keeps its own counter.' },
        { title: 'Run Search x1 or x10', description: 'Pull single searches (160 Polychrome) or 10-search batches (1,600 Polychrome) using verified base rates, 10-search A-Rank+ guarantees, and community model soft pity estimates.' },
        { title: 'Monitor Pity, Guarantee & Polychrome', description: 'Inspect live S-Rank and A-Rank pity counters, 50/50 or 75/25 guarantee status, S-Rank history, and total Polychrome spent, or click Reset to start fresh.' }
      ]
    },
    formulaExplained: {
      title: 'Zenless Zone Zero Signal Search Rates, Hard Pity & Community Soft Pity Models',
      details: 'Exclusive Channel (limited Agent, Encrypted Master Tape) has a 0.6% S-Rank base rate, 9.4% A-Rank base rate, 90-search hard pity, and a 50/50 featured split where losing guarantees the next S-Rank is featured (worst-case 180 searches). Community models estimate soft pity starting around search 74–75 (+6 pts/pull from search 74).\n\nW-Engine Channel (Encrypted Master Tape) has a 1.0% S-Rank base rate, 80-search hard pity, and a 75/25 featured split where losing guarantees the next S-Rank is featured (worst-case 160 searches). Community models estimate soft pity starting around search 64–65 (+7 pts/pull from search 65). Across both channels, an A-Rank or better is guaranteed within every 10 searches, Standard Channel uses Master Tape, and 1 search equals 160 Polychrome. Pity carries separately per channel family (Exclusive boards share one counter; W-Engine has its own counter).',
      mathSnippet: 'Exclusive: 0.6% base, 90 pity, 50/50 (180 max) | W-Engine: 1.0% base, 80 pity, 75/25 (160 max) | Est. Soft Pity: ~74 (+6/pull) & ~65 (+7/pull)'
    },
    faqs: [
      {
        question: 'What are the S-Rank rates and worst-case guarantees on Exclusive vs W-Engine Channels?',
        answer: 'Exclusive Channel has a 0.6% S-Rank base rate, 9.4% A-Rank base rate, 90-search hard pity, and a 50/50 featured split (worst-case 180 searches = 28,800 Polychrome). W-Engine Channel has a 1.0% S-Rank base rate, 80-search hard pity, and a 75/25 featured split (worst-case 160 searches = 25,600 Polychrome).'
      },
      {
        question: 'Are the +6 pts/pull from 74 and +7 pts/pull from 65 soft pity ramps official?',
        answer: 'No. Those soft pity thresholds (~74–75 at +6 pts/pull from 74 on Exclusive Channel, and ~64–65 at +7 pts/pull from 65 on W-Engine Channel) are community model estimates, not official published percentages, and are explicitly labeled as estimates in the simulator.'
      },
      {
        question: 'Does pity share between Exclusive Channel and W-Engine Channel?',
        answer: 'No. Pity is tracked per channel family: Exclusive Channel boards share one pity and guarantee counter, while W-Engine Channel maintains its own separate counter.'
      },
      {
        question: 'How many Polychromes or Tapes does each Signal Search cost?',
        answer: 'Each search costs 160 Polychrome (1,600 Polychrome for a 10-search batch). Exclusive and W-Engine Channels use Encrypted Master Tapes, while the Standard Channel uses Master Tapes.'
      },
      {
        question: 'How does the 10-search A-Rank guarantee work if I pull an S-Rank?',
        answer: 'Because the 10-search floor guarantees an A-Rank or better, hitting an S-Rank satisfies that check without resetting you into a dead dry streak—your A-Rank counter caps at 9 so the next non-S-Rank drop still delivers an A-Rank.'
      }
    ],
    proTips: [
      'Because W-Engine Channel uses a 75/25 featured split with 80 hard pity (160 worst-case) instead of 50/50 at 90 hard pity (180 worst-case), budgeting for a signature W-Engine requires 20 fewer worst-case searches than a featured Agent.',
      'Watch the community model soft pity indicator once Exclusive Channel passes search 73 or W-Engine Channel passes search 64.'
    ],
    relatedToolIds: ['zzz-polychrome-pity-calculator', 'zzz-w-engine-comparison-tool', 'zzz-agent-damage-calculator']
  },
  {
    id: 'osrs-skill-xp-calculator',
    slug: 'osrs-skill-xp-calculator',
    name: 'Skill XP Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription: 'Calculate Old School RuneScape skill XP, remaining XP, actions needed, and hours to target across all 23 skills (Levels 1–99, 200M XP cap).',
    description: 'Exact Old School RuneScape Skill XP Calculator covering all 23 skills using the verified 1–99 cumulative XP table (Level 92 = 6,517,253 XP; Level 99 = 13,034,431 XP; cap 200,000,000 XP). Enter current XP or level, target level (1–99), and your own XP/action and XP/hr.',
    badge: 'All 23 Skills',
    rating: 4.98,
    reviewsCount: 194,
    userCount: '22k+ players',
    featured: true,
    tags: ['osrs', 'old school runescape', 'skill xp calculator', 'level 99', 'level 92', '200m xp', 'xp table'],
    seoTitle: 'OSRS Skill XP Calculator – All 23 Skills & Exact 1–99 XP Table',
    metaDescription: 'Calculate exact Old School RuneScape skill XP, current level, XP remaining, XP to next level, actions needed, and hours to target across all 23 skills.',
    h1: 'Old School RuneScape Skill XP Calculator',
    canonicalPath: '/tools/osrs-skill-xp-calculator',
    howToGuide: {
      overview: 'Pick any of the 23 OSRS skills, enter your current XP (or sync from current level) and target level (1–99), and supply your own XP per action and XP per hour.',
      steps: [
        { title: 'Choose Any of the 23 Skills', description: 'Select Attack, Strength, Defence, Ranged, Prayer, Magic, Runecrafting, Hitpoints, Crafting, Mining, Smithing, Fishing, Cooking, Firemaking, Woodcutting, Agility, Herblore, Thieving, Fletching, Slayer, Farming, Construction, or Hunter.' },
        { title: 'Enter Current XP & Target Level', description: 'Input Current XP (0–200,000,000) or choose Current Level (1–99), then pick Target Level (1–99) or click an anchor such as Level 50, 70, 80, 92, or 99.' },
        { title: 'Add Your Own XP/Action & XP/Hr', description: 'Enter your observed XP per action and XP per hour to calculate exact actions needed (XP remaining ÷ XP-per-action) and hours to target (XP remaining ÷ XP/hr).' }
      ]
    },
    formulaExplained: {
      title: 'Verified Old School RuneScape 1–99 Cumulative XP Formula',
      details: 'Every one of the 23 OSRS skills follows the exact summation formula unchanged since 2001: XP(L) = floor(1/4 × Σ(n=1 to L−1) floor(n + 300 × 2^(n/7))), up to the per-skill cap of 200,000,000 XP.\n\nKey verified cumulative XP anchors: Level 2 = 83; Level 10 = 1,154; Level 25 = 7,842; Level 30 = 13,363; Level 50 = 101,333; Level 70 = 737,627; Level 80 = 1,986,068; Level 92 = 6,517,253 (half of Level 99); Level 99 = 13,034,431. Actions needed equals XP remaining ÷ XP-per-action and hours to target equals XP remaining ÷ XP/hr using strictly user-entered training rates.',
      mathSnippet: 'XP(L) = floor(1/4 × Σ(n=1 to L−1) floor(n + 300 × 2^(n/7))) | L92 = 6,517,253 | L99 = 13,034,431'
    },
    faqs: [
      {
        question: 'Do all 23 skills in Old School RuneScape share the exact same XP table?',
        answer: 'Yes. Every one of the 23 skills—from Attack, Strength, and Defence through Slayer, Farming, Construction, and Hunter—uses the exact same 1–99 cumulative XP table with a 200,000,000 XP maximum cap.'
      },
      {
        question: 'How much XP is Level 92 vs Level 99 in OSRS?',
        answer: 'Level 92 requires 6,517,253 cumulative XP, which is virtually half of the 13,034,431 cumulative XP required to reach Level 99.'
      },
      {
        question: 'Why are XP/hr and XP per action user-entered instead of preset?',
        answer: 'Actual OSRS XP rates depend on equipment, quests, diaries, tick manipulation, and game updates. User-entered rates prevent stale preset numbers from skewing your actions or hours calculation.'
      },
      {
        question: 'What happens if I enter more than 13,034,431 XP (up to 200,000,000 XP)?',
        answer: 'Virtual skill levels stop at Level 99 in this 1–99 calculator while validating XP all the way up to the 200,000,000 per-skill XP cap, reporting Level 99 and 0 XP remaining to 99.'
      },
      {
        question: 'How are Actions Needed and Hours to Target calculated?',
        answer: 'Actions needed divides XP remaining to target by your entered XP per action, and hours to target divides XP remaining to target by your entered XP per hour.'
      }
    ],
    proTips: [
      'Use Level 92 (6,517,253 XP) as the true midpoint benchmark when pacing a grind toward Level 99 (13,034,431 XP).',
      'Expand the full 1–99 cumulative XP table below the calculator to check exact XP jumps between any two consecutive levels.'
    ],
    relatedToolIds: ['osrs-combat-level-calculator', 'osrs-prayer-calculator', 'osrs-slayer-points-calculator']
  },
  {
    id: 'osrs-combat-level-calculator',
    slug: 'osrs-combat-level-calculator',
    name: 'Combat Level Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription: 'Calculate exact OSRS Combat Level (3–126), dominating combat style (Melee/Ranged/Magic), and cheapest single-skill XP path to the next level.',
    description: 'Official Old School RuneScape Combat Level Calculator across all 7 combat skills (Attack, Strength, Defence, Hitpoints, Ranged, Magic, Prayer). Shows base vs Melee, Ranged, and Magic contributions, dominating style, and exact XP needed from the OSRS 1–99 XP table to reach the next combat level.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'combat level calculator', 'melee', 'ranged', 'magic', 'prayer'],
    seoTitle: 'OSRS Combat Level Calculator – Official Formula & Next-Level XP Path',
    metaDescription: 'Calculate your Old School RuneScape combat level (3–126), dominating style, and exact XP needed for the cheapest single-skill level up.',
    h1: 'Old School RuneScape Combat Level Calculator',
    canonicalPath: '/tools/osrs-combat-level-calculator',
    howToGuide: {
      overview: 'Enter all 7 combat skill levels (1–99) to see your integer Combat Level, fractional progress, dominating style, and cheapest single-skill XP path.',
      steps: [
        { title: 'Enter 7 Combat Levels', description: 'Set Attack, Strength, Defence, Hitpoints, Prayer, Ranged, and Magic anywhere from 1 to 99.' },
        { title: 'Check Dominating Style', description: 'Compare Melee, Ranged, and Magic style totals alongside your Base Defence/Hitpoints/Prayer value.' },
        { title: 'Find Cheapest Next Level', description: 'Review the single-skill breakdown table to see which +1 or multi-level upgrade costs the least XP from the 1–99 XP curve.' }
      ]
    },
    formulaExplained: {
      title: 'Official OSRS Combat Level Formula',
      details: 'Base = 0.25 × (Defence + Hitpoints + floor(Prayer / 2)). Melee = 0.325 × (Attack + Strength). Ranged = 0.325 × (floor(Ranged / 2) + Ranged). Magic = 0.325 × (floor(Magic / 2) + Magic). Combat = floor(Base + max(Melee, Ranged, Magic)). Next-level XP requirements are looked up from the shared OSRS 1–99 XP table.',
      mathSnippet: 'combat = floor(0.25*(Def + HP + floor(Pray/2)) + max(0.325*(Atk+Str), 0.325*(floor(Rng/2)+Rng), 0.325*(floor(Mag/2)+Mag)))'
    },
    faqs: [
      {
        question: 'Why does Prayer only raise Combat Level on even levels?',
        answer: 'Because the base term uses floor(Prayer / 2), odd Prayer levels (e.g., 43 to 44 vs 44 to 45) only increment floor(Prayer / 2) when reaching an even Prayer level.'
      },
      {
        question: 'How is the cheapest path to the next combat level computed?',
        answer: 'For each of the 7 combat skills, the calculator finds the smallest level increase (up to 99) that raises floor(combat) by 1, then computes the exact XP delta using the shared OSRS 1–99 XP table.'
      }
    ],
    proTips: [
      'A single +1 Defence or +1 Hitpoints adds +0.25 Combat, while +1 Attack or +1 Strength adds +0.325 when Melee is your dominating style.',
      'Even Prayer levels (+0.25 Combat) can sometimes be cheaper in XP than raising a higher-level skill.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-max-hit-calculator', 'osrs-dps-calculator']
  },
  {
    id: 'osrs-max-hit-calculator',
    slug: 'osrs-max-hit-calculator',
    name: 'Max Hit Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription: 'Calculate OSRS Melee Effective Strength Level and Max Hit with potions, Strength prayers, attack stance (+8 convention), gear Strength bonus, and optional special multiplier.',
    description: 'Old School RuneScape Melee Max Hit Calculator built on the +8 Effective Strength convention. Computes potion boosts, Strength prayer multipliers, stance bonuses, Effective Strength Level (E), Base Max Hit, and optional user-entered special-attack multipliers step by step.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'max hit calculator', 'melee max hit', 'piety', 'effective strength'],
    seoTitle: 'OSRS Max Hit Calculator – Melee Effective Strength & Damage Roll',
    metaDescription: 'Calculate Old School RuneScape melee max hit using Effective Strength E = floor(boosted × prayer) + stance + 8 and gear Strength bonus.',
    h1: 'Old School RuneScape Max Hit Calculator',
    canonicalPath: '/tools/osrs-max-hit-calculator',
    howToGuide: {
      overview: 'Enter your Strength level, potion, prayer, stance, gear Strength bonus, and optional special-attack multiplier to compute Effective Strength E and Melee Max Hit.',
      steps: [
        { title: 'Set Strength & Boost', description: 'Enter Strength (1–99) and choose None, Strength potion (+3 + floor(10%)), Super strength (+5 + floor(15%)), or Super combat.' },
        { title: 'Select Prayer & Stance', description: 'Pick a Strength prayer (Burst 1.05 up to Piety 1.23) and melee stance (Aggressive +3, Controlled +1, Accurate/Defensive +0).' },
        { title: 'Enter Gear Bonus & Spec', description: 'Input your total Strength bonus from gear and an optional special-attack multiplier (e.g., 1.375) to inspect every intermediate step.' }
      ]
    },
    formulaExplained: {
      title: 'Melee Effective Strength (+8 Convention) & Max Hit Formula',
      details: 'Effective Strength E = floor(boosted level × prayer multiplier) + stance bonus + 8. Base MaxHit = floor((E × (StrBonus + 64) + 320) / 640). If a special-attack multiplier is entered, final max hit applies floor(Base MaxHit × multiplier). Worked check: 99 Strength + Super strength (+19 → 118) × Piety (1.23 → floor 145) + Aggressive (+3) + 8 gives E = 156; with +128 StrBonus, floor((156 × 192 + 320) / 640) = floor(30,272 / 640) = 47.',
      mathSnippet: 'E = floor(boosted × prayer) + stance + 8; MaxHit = floor((E × (StrBonus + 64) + 320) / 640)'
    },
    faqs: [
      {
        question: 'Which Effective Strength convention does this calculator use?',
        answer: 'It consistently uses E = floor(boosted level × prayer multiplier) + stance bonus + 8, paired with MaxHit = floor((E × (StrBonus + 64) + 320) / 640). At 99 Strength, Super strength (118), Piety (1.23 → 145), Aggressive (+3), and +128 Strength bonus, E = 156 and MaxHit = 47.'
      },
      {
        question: 'Does Super Combat give a different Strength boost than Super Strength?',
        answer: 'No. Super combat uses the exact same +5 + floor(15% of level) boost formula as Super strength while boosting Attack, Strength, and Defence together.'
      }
    ],
    proTips: [
      'Check the step-by-step breakdown table to see whether +1 gear Strength bonus crosses the next 640-denominator integer threshold.',
      'Leave the special-attack multiplier field blank for normal hits, or enter any multiplier manually (for example, 1.375 for Armadyl godsword).'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-dps-calculator', 'osrs-combat-level-calculator']
  },
  {
    id: 'osrs-dps-calculator',
    slug: 'osrs-dps-calculator',
    name: 'DPS Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription: 'Calculate OSRS Melee, Ranged, and PvM Magic DPS, hit chance, max hit, average hit, and time-to-kill using 0.6s ticks.',
    description: 'Old School RuneScape DPS Calculator supporting Melee, Ranged, and PvM Magic combat styles. Shares the Batch-1 A/D Hit Chance and 0.6s-tick DPS engine with verified Effective Strength/Attack, Rigour split multipliers, Void, DHCB, Crystal armour, Twisted bow scaling, spellbook spells, and visible-level powered staves using strictly user-entered gear and target stats.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'dps calculator', 'melee dps', 'ranged dps', 'magic dps', 'hit chance', 'ttk'],
    seoTitle: 'OSRS DPS Calculator – Melee, Ranged & Magic Hit Chance & TTK',
    metaDescription: 'Calculate Old School RuneScape Melee, Ranged, and PvM Magic DPS, hit chance, average hit, and time-to-kill with user-entered gear and target stats.',
    h1: 'Old School RuneScape DPS Calculator',
    canonicalPath: '/tools/osrs-dps-calculator',
    howToGuide: {
      overview: 'Choose Melee, Ranged, or Magic, configure levels, boosts, prayers, stance/spell/staff, and equipment bonuses, then enter target NPC stats and tick speed to calculate Hit Chance, DPS, and Time-to-Kill.',
      steps: [
        { title: 'Select Combat Style', description: 'Switch between Melee, Ranged (with weapon-class Rapid tick handling), and PvM Magic (spellbook spells or visible-level powered staves).' },
        { title: 'Enter Gear & Target Stats', description: 'Input equipped Attack/Strength or Magic/Ranged bonuses and user-entered target Defence (or NPC Magic level & Magic Defence bonus for Magic) and Monster HP.' },
        { title: 'Review DPS & TTK', description: 'Compare Attack Roll A vs Defence Roll D, Hit Chance, Max Hit, Average Damage per Hit (MaxHit / 2), DPS, and Time-to-Kill.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Unified Attack Roll, Defence Roll, Hit Chance & DPS Formulas',
      details: 'Shares the Batch-1 Hit Chance and 0.6s-tick DPS equations across Melee, Ranged, and PvM Magic: HitChance = 1 − (D+2)/(2×(A+1)) when A > D, else A/(2×(D+1)); Average damage per hit = MaxHit / 2; DPS = (HitChance × MaxHit) / (2 × 0.6 × SpeedTicks); TTK = Monster HP ÷ DPS. PvM Magic Defence Roll uses target Magic level and Magic Defence bonus (Defence level is irrelevant vs Magic).',
      mathSnippet: 'HitChance = A>D ? 1-(D+2)/(2(A+1)) : A/(2(D+1)); DPS = (HitChance×MaxHit)/(2×0.6×ticks)'
    },
    faqs: [
      {
        question: 'Does this DPS calculator use a hardcoded weapon or monster database?',
        answer: 'No. Gear bonuses, weapon tick speeds, target Defence or NPC Magic stats, and Monster HP are all user-entered.'
      },
      {
        question: 'Why does PvM Magic Defence use target Magic level instead of Defence level?',
        answer: 'In Old School RuneScape PvM, an NPC’s Defence level is irrelevant against Magic attacks; Magic Defence Roll D is computed from (NPC Magic + 9) × (NPC Magic Defence Bonus + 64).'
      },
      {
        question: 'Does Rapid subtract 1 tick from crossbows automatically?',
        answer: 'No. Rapid subtracts 1 tick by default on bows, darts, and blowpipes (3t PvM / 4t PvP), while crossbows stay at base speed on Rapid unless the verified crossbow exception toggle is enabled.'
      }
    ],
    proTips: [
      'Toxic blowpipe runs at 3 ticks in PvM (2 ticks on Rapid) and 4 ticks in PvP; never double-count loaded dart Strength as an extra ammo slot.',
      'Tumeken’s shadow multiplies worn equipment Magic Attack & Magic Damage % by ×3 (×4 in ToA, capped at 100%) without multiplying Void, Slayer helm (i), or prayer damage.'
    ],
    relatedToolIds: ['osrs-max-hit-calculator', 'osrs-ranged-max-hit-calculator', 'osrs-magic-max-hit-calculator']
  },
  {
    id: 'osrs-prayer-calculator',
    slug: 'osrs-prayer-calculator',
    name: 'Prayer Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate exact OSRS Prayer XP remaining (1–99) and bones needed across Bury, Gilded Altar, Chaos Altar, Ectofuntus, and Libation Bowl with no bundled GE prices.',
    description: 'Old School RuneScape Prayer Calculator powered by the shared Prompt 1 1–99 XP curve (Level 99 = 13,034,431 XP). Compare exact verified bone XP values across Bury (1×), Gilded Altar (3.5×), Chaos Altar (3.5× + 50% save), Ectofuntus (4×), and Teomat Libation Bowl (348 XP for Dragon bones), with Level 70 warning for Superior dragon bones and optional manual price entry.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'prayer calculator', 'gilded altar', 'chaos altar', 'ectofuntus', 'dragon bones'],
    seoTitle: 'OSRS Prayer Calculator – Bones to 99 & Altar XP Multiplier Planner',
    metaDescription: 'Calculate OSRS Prayer XP remaining and bones needed for Level 1–99 across Gilded Altar, Chaos Altar, Ectofuntus, Bury, and Libation Bowl.',
    h1: 'Old School RuneScape Prayer Calculator',
    canonicalPath: '/tools/osrs-prayer-calculator',
    howToGuide: {
      overview: 'Enter your current Prayer XP or level, choose a target level (1–99), select a bone type and training method, and optionally enter your own price per bone.',
      steps: [
        { title: 'Set Current & Target Prayer', description: 'Enter current Prayer XP (0–200M) or level (1–99) and your target Prayer level up to 99 (13,034,431 XP).' },
        { title: 'Pick Bone Type & Method', description: 'Select from verified bones (Dragon bones, Superior dragon bones requiring 70 Prayer, Dagannoth, Big bones, etc.) and Bury, Gilded Altar, Chaos Altar, Ectofuntus, or Libation Bowl.' },
        { title: 'Inspect Bones Needed', description: 'Read exact XP remaining, XP per bone, and bones needed. Optionally enter a price per bone if you want total GP cost displayed.' }
      ]
    },
    formulaExplained: {
      title: 'Verified OSRS Prayer Bone XP & Altar Multipliers',
      details: 'Remaining XP is read from the shared Prompt 1 1–99 cumulative XP table (Level 99 = 13,034,431 XP). Method rates: Bury (1×), Gilded Altar with both burners (3.5×; Dragon 252, Superior dragon 525, Dagannoth 437.5, Hydra 385, Lava dragon 297.5, Big bones 52.5), Chaos Altar (3.5× + 50% bone-save, averaging ~504 XP per Dragon bone), Ectofuntus (4×), and Teomat Libation Bowl (348 XP verified for Dragon bones only). Level 1 to 99 at a Gilded Altar takes 51,724 Dragon bones or 24,828 Superior dragon bones.',
      mathSnippet: 'BonesNeeded = ceil((XP(target) − currentXP) / XP_per_bone); ChaosAvg = GildedXP × 2'
    },
    faqs: [
      {
        question: 'How many Dragon bones or Superior dragon bones does Level 1 to 99 take at a Gilded Altar?',
        answer: 'From Level 1 (0 XP) to Level 99 (13,034,431 XP) at a lit Gilded Altar: 51,724 Dragon bones (252 XP each) or 24,828 Superior dragon bones (525 XP each; requires 70 Prayer).'
      },
      {
        question: 'Are Grand Exchange bone prices included automatically?',
        answer: 'No. No GE prices are bundled and no cost is shown by default; you can optionally enter your own price per bone to compute total cost.'
      }
    ],
    proTips: [
      'Superior dragon bones award 150 base XP (525 XP at a Gilded Altar) but require Level 70 Prayer (737,627 XP) before use.',
      'The Chaos Altar 50% bone-save effect doubles expected XP per consumed bone (~504 XP per Dragon bone) compared with a Gilded Altar.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-combat-level-calculator', 'osrs-slayer-points-calculator']
  },
  {
    id: 'osrs-slayer-points-calculator',
    slug: 'osrs-slayer-points-calculator',
    name: 'Slayer Points Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Layers',
    shortDescription: 'Calculate OSRS Slayer points task-by-task across all 8 Slayer masters, Elite diary bonuses, and 10th/50th/100th/250th/1000th streak milestones.',
    description: 'Old School RuneScape Slayer Points & Streak Calculator covering Turael/Spria (0), Mazchna (6), Vannaka (8), Chaeldar (10), Nieve/Steve (12 or 15 with Elite Western Provinces), Duradel (15), Konar quo Maten (18 or 20 with Elite Kourend & Kebos), and Krystilia (25). Models tasks 1–4 paying 0 points, largest applicable streak multipliers, and tasks needed to reach a target point goal.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'slayer points calculator', 'slayer streak', 'duradel', 'konar'],
    seoTitle: 'OSRS Slayer Points Calculator – Streak Milestones & Task Goal Planner',
    metaDescription: 'Project Old School RuneScape Slayer points across all 8 masters, streak milestones (×5 to ×50), Elite diary bonuses, and target tasks needed.',
    h1: 'Old School RuneScape Slayer Points Calculator',
    canonicalPath: '/tools/osrs-slayer-points-calculator',
    howToGuide: {
      overview: 'Select a Slayer master, toggle Elite diary checkboxes if unlocked, enter your current completed streak, tasks to project, and target points.',
      steps: [
        { title: 'Pick Slayer Master & Diaries', description: 'Select your master and optionally tick Elite Kourend & Kebos (+2 Konar) or Elite Western Provinces (+3 Nieve/Steve).' },
        { title: 'Enter Current Streak & Projection N', description: 'Set tasks already completed in your current streak (0 starts a fresh streak where tasks 1–4 pay 0) and choose N upcoming tasks.' },
        { title: 'Set Target Points', description: 'Inspect the task-by-task table, total points earned over N tasks, and total tasks needed to reach your point goal.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Slayer Points & Streak Milestone Rules',
      details: 'Tasks 1–4 of a streak always award 0 points. Starting from task 5, normal tasks award base master points (Turael/Spria 0, Mazchna 6, Vannaka 8, Chaeldar 10, Nieve/Steve 12/15, Duradel 15, Konar 18/20, Krystilia 25), and milestone tasks apply the LARGEST applicable multiplier: 10th ×5, 50th ×15, 100th ×25, 250th ×35, 1000th ×50.',
      mathSnippet: 'Points(task) = task <= 4 ? 0 : BasePoints × LargestMilestoneMultiplier(task)'
    },
    faqs: [
      {
        question: 'Do milestone multipliers stack on tasks like task 100 or task 1000?',
        answer: 'No. Each milestone task uses only the largest applicable multiplier: task 100 uses ×25 (not ×5 or ×15), task 250 uses ×35, and task 1000 uses ×50.'
      },
      {
        question: 'Can Turael or Spria reach a positive point target?',
        answer: 'No. Turael/Spria pays 0 base points per task—including milestone tasks—so positive point targets cannot be reached with Turael/Spria alone.'
      }
    ],
    proTips: [
      'Because tasks 1–4 of a fresh streak pay 0 points, your first points arrive on streak task #5, followed by your first ×5 milestone on task #10.',
      'Only Elite Kourend & Kebos (Konar 18 → 20) and Elite Western Provinces (Nieve/Steve 12 → 15) alter base Slayer points.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-drop-rate-calculator', 'osrs-pet-chance-calculator']
  },
  {
    id: 'osrs-drop-rate-calculator',
    slug: 'osrs-drop-rate-calculator',
    name: 'Drop Rate Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Calculate OSRS cumulative drop probability, expected kills (1/p), and dry-streak odds for any user-entered 1-in-X drop rate.',
    description: 'Old School RuneScape Drop Rate & Dry Streak Calculator using exact geometric probability: P(≥1 drop in N) = 1 − (1 − p)^N, Expected kills = 1/p, and P(dry for N) = (1 − p)^N. Enter your 1-in-X drop rate, kills already completed, and next N planned kills with no hardcoded drop tables.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'drop rate calculator', 'dry calculator', 'probability'],
    seoTitle: 'OSRS Drop Rate Calculator – Kill Count Odds & Dry Streak Math',
    metaDescription: 'Calculate Old School RuneScape drop probability, dry chance, and expected kills for any user-entered 1-in-X rate.',
    h1: 'Old School RuneScape Drop Rate Calculator',
    canonicalPath: '/tools/osrs-drop-rate-calculator',
    howToGuide: {
      overview: 'Enter any 1-in-X drop rate, your current kills done, and planned upcoming kills to evaluate your odds and dry chance.',
      steps: [
        { title: 'Enter 1-in-X Rate', description: 'Type the drop denominator X manually (for example, 512 for a 1/512 drop rate).' },
        { title: 'Enter Completed & Planned Kills', description: 'Fill in kills already completed and kills planned next.' },
        { title: 'Review Odds & Dry Chance', description: 'Read chance by now, chance in the next N kills, expected kills (1/p), and dry probability (1 − p)^N.' }
      ]
    },
    formulaExplained: {
      title: 'Exact OSRS Drop Rate & Dry Streak Probability Formulas',
      details: 'For a "1 in X" rate with per-kill probability p = 1/X: P(at least one drop in N kills) = 1 − (1 − p)^N, Expected kills to drop = 1/p, and P(dry for N kills) = (1 − p)^N. Example check: at 1/512 over 512 kills, 1 − (511/512)^512 ≈ 63.25% (~63.3%) chance of at least one drop.',
      mathSnippet: 'P(>=1) = 1 - (1 - 1/X)^N; Expected = X; P(dry) = (1 - 1/X)^N'
    },
    faqs: [
      {
        question: 'If I am already dry on 512 kills at 1/512, are my future kills luckier?',
        answer: 'No. OSRS drop rolls are independent and memoryless: expected additional kills remaining from your current kill count is still 1/p.'
      },
      {
        question: 'Why does hitting X kills at a 1/X rate give ~63.2–63.3% instead of 100%?',
        answer: 'Because each kill is an independent trial, 1 − (1 − 1/X)^X converges near 1 − 1/e (63.25% at 1/512), leaving ~36.75% dry probability.'
      }
    ],
    proTips: [
      'Compare both "Chance By Now" and "Chance in Next N Kills" to keep realistic expectations without assuming drop-rate protection.',
      'Reaching 3 × X kills on a 1/X rate brings cumulative probability to roughly 95% (about 5% dry chance).'
    ],
    relatedToolIds: ['osrs-pet-chance-calculator', 'osrs-slayer-points-calculator', 'osrs-skill-xp-calculator']
  },
  {
    id: 'osrs-pet-chance-calculator',
    slug: 'osrs-pet-chance-calculator',
    name: 'Pet Chance Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate OSRS pet unlock probability, expected actions/rolls (1/p), and dry streak chance for any user-entered 1-in-X pet rate.',
    description: 'Old School RuneScape Pet Chance Calculator sharing the exact geometric roll engine framed around skilling actions and boss pet rolls: P(≥1 in N) = 1 − (1 − p)^N, Expected actions = 1/p, and P(dry for N) = (1 − p)^N. Enter your 1-in-X pet rate, actions already done, and planned actions with zero hardcoded pet tables.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'pet chance calculator', 'pet dry calculator', 'skilling pet'],
    seoTitle: 'OSRS Pet Chance Calculator – Roll Probability & Dry Odds',
    metaDescription: 'Calculate Old School RuneScape pet drop probability, expected rolls, and dry chance from any user-entered 1-in-X pet rate.',
    h1: 'Old School RuneScape Pet Chance Calculator',
    canonicalPath: '/tools/osrs-pet-chance-calculator',
    howToGuide: {
      overview: 'Enter any 1-in-X pet rate, actions or rolls already completed, and upcoming actions planned.',
      steps: [
        { title: 'Enter Pet Rate (1 in X)', description: 'Input the pet roll denominator X manually for your skilling action or boss roll.' },
        { title: 'Enter Completed & Next N Actions', description: 'Set actions/rolls already done and the number of upcoming actions planned.' },
        { title: 'Check Pet Odds & Dry Chance', description: 'Inspect chance of having the pet by now, chance in the next N actions, expected actions (1/p), and dry probability.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Pet Roll & Cumulative Unlock Probability',
      details: 'For any user-entered pet rate p = 1/X: P(at least one pet in N actions) = 1 − (1 − p)^N, Expected actions = 1/p, and P(dry for N actions) = (1 − p)^N. Verification check: at 1/5,000 over 5,000 actions, 1 − (4999/5000)^5000 ≈ 63.2% chance of getting the pet.',
      mathSnippet: 'P(>=1) = 1 - (1 - 1/X)^N; Expected = X; P(dry) = (1 - 1/X)^N'
    },
    faqs: [
      {
        question: 'Does this Pet Chance Calculator include a built-in pet rate list?',
        answer: 'No. Pet rates are strictly user-entered as 1-in-X denominators with zero hardcoded boss or skilling pet tables.'
      },
      {
        question: 'Are pet rolls guaranteed once you pass the 1/p mark?',
        answer: 'No. Pet rolls are independent without bad-luck mitigation, so at N = X actions you have roughly a 63.2% chance of having the pet and ~36.8% chance of still being dry.'
      }
    ],
    proTips: [
      'Use "Actions Already Done" alongside "Next N Actions" to see both your historical luck and forward-looking odds.',
      'Pair pet planning with the OSRS Skill XP Calculator when tracking post-99 skilling pet grinds up to 200,000,000 XP.'
    ],
    relatedToolIds: ['osrs-drop-rate-calculator', 'osrs-skill-xp-calculator', 'osrs-slayer-points-calculator']
  },
  {
    id: 'osrs-herblore-calculator',
    slug: 'osrs-herblore-calculator',
    name: 'Herblore Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'FlaskConical',
    shortDescription: 'Calculate exact OSRS finished potions and herb-cleaning counts using the 1–99 XP curve, with zero hardcoded GE prices.',
    description: 'Old School RuneScape Herblore Calculator covering 32 verified finished potions (Attack potion through Extended super antifire) and 14 herb-cleaning rows with exact fractions. XP is awarded only when adding the secondary (unfinished potions = 0 XP), powered by the shared Batch-1 1–99 XP table.',
    badge: '46 Verified Methods',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: true,
    tags: ['osrs', 'old school runescape', 'herblore calculator', 'potions', 'herb cleaning', 'level 99'],
    seoTitle: 'OSRS Herblore Calculator – Potions, Herb Cleaning & Exact XP Math',
    metaDescription: 'Calculate exact Old School RuneScape Herblore potions and herb cleaning counts from Level 1 to 99 using verified XP values and optional user-entered GP.',
    h1: 'Old School RuneScape Herblore Calculator',
    canonicalPath: '/tools/osrs-herblore-calculator',
    howToGuide: {
      overview: 'Enter your current Herblore XP (or level), target level (1–99), and select any finished potion or herb-cleaning method.',
      steps: [
        { title: 'Set Current XP & Target Level', description: 'Enter current Herblore XP (0–200,000,000) or choose a starting level, then pick your target level (1–99).' },
        { title: 'Pick a Potion or Herb Cleaning Method', description: 'Filter by Finished Potions (32) or Cleaning Herbs (14) and click any row to inspect exact counts.' },
        { title: 'Optional User GP/Action', description: 'Leave blank to hide GP or enter your own net GP cost per potion/herb with zero hardcoded GE prices.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Herblore Secondary-Step XP & Ceil Count Formula',
      details: 'Herblore XP is awarded only when adding a secondary ingredient to an unfinished potion (clean herb + vial of water = 0 XP). Actions needed = ceil((TargetXP − CurrentXP) ÷ XP_per_action) using the shared Batch-1 1–99 cumulative XP table. Herb cleaning uses exact fractions (e.g., Guam 2.5, Marrentill 3.75, Harralander 6.25, Snapdragon 11.8, Lantadyme 13.1). Stamina potions (77) and Sanfew serums are excluded from the single-action table.',
      mathSnippet: 'Actions = ceil((XP(Target) - CurrentXP) / XP_per_action)'
    },
    faqs: [
      {
        question: 'Do unfinished potions give Herblore XP in OSRS?',
        answer: 'No. Combining a clean herb with a vial of water gives 0 XP. Herblore XP is awarded only when the secondary ingredient is added to finish the potion.'
      },
      {
        question: 'Why are Stamina potions and Sanfew serums excluded from the table?',
        answer: 'Stamina potions award 102 XP across 4 dose-steps (25.5 XP per step) and Sanfew serums award partial XP per secondary, so both are excluded from the simple per-action potion model.'
      },
      {
        question: 'Are Grand Exchange prices included?',
        answer: 'No. All prices in this calculator are strictly user-entered and hidden unless you type a net GP cost per action.'
      }
    ],
    proTips: [
      'From Level 66 (496,254 XP) to Level 81 (2,192,818 XP), XP remaining is 1,696,564 XP—requiring 11,311 Super defence potions at 150 XP each.',
      'Use the Unlocked Only checkbox to hide potions above your current Herblore level.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-prayer-calculator', 'osrs-farming-planner']
  },
  {
    id: 'osrs-construction-calculator',
    slug: 'osrs-construction-calculator',
    name: 'Construction Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Hammer',
    shortDescription: 'Calculate exact OSRS POH furniture builds, planks, nail bending rules, and Mahogany Homes average contracts with zero GE prices.',
    description: 'Old School RuneScape Construction Calculator covering 16 verified POH furniture builds (Crude wooden chair 58 XP through Gnome bench 840 XP) plus all 4 Mahogany Homes contract tiers (labelled explicitly as average XP per contract). Powered by the shared Batch-1 1–99 XP curve with optional user-entered plank pricing.',
    badge: '16 Builds + 4 MH Tiers',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: true,
    tags: ['osrs', 'old school runescape', 'construction calculator', 'planks', 'mahogany homes', 'oak larder', 'mahogany table'],
    seoTitle: 'OSRS Construction Calculator – POH Planks, Nails & Mahogany Homes',
    metaDescription: 'Calculate exact Old School RuneScape Construction builds, planks, steel nails, and Mahogany Homes average contracts from Level 1 to 99 with no GE prices.',
    h1: 'Old School RuneScape Construction Calculator',
    canonicalPath: '/tools/osrs-construction-calculator',
    howToGuide: {
      overview: 'Switch between Standard POH Furniture (16 builds) and Mahogany Homes (average XP per contract), set your current XP and target level, and inspect exact plank and nail requirements.',
      steps: [
        { title: 'Select POH Furniture or Mahogany Homes', description: 'Choose Standard POH Furniture for exact deterministic builds and plank counts, or Mahogany Homes for average XP and average planks per contract.' },
        { title: 'Enter Current XP & Target Level', description: 'Type your current Construction XP (or level 1–99) and target level using the shared Batch-1 1–99 cumulative XP table.' },
        { title: 'Check Nails, DS2 Flags & Optional Plank GP', description: 'Review "at least" nail counts (~2× assumed for bending on regular plank builds), the Dragon Slayer II (50 Construction) flag on Mounted mythical cape, and optional user-entered GP per plank.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Per-Plank XP, Nail Bending & Mahogany Homes Average Formula',
      details: 'Per-plank XP equals Plank 29, Oak 60, Teak 90, and Mahogany 140 (Note: Crude wooden chair gives 58 XP for 2 planks; Mounted mythical cape unlocks at 47 for 370 XP but requires Dragon Slayer II which needs 50 Construction). Builds needed = ceil((TargetXP − CurrentXP) ÷ XP_per_build); Total Planks = Builds × Planks_per_build. For nail builds, listed counts are "at least" minimums—Wiki training totals assume ~2× nails due to bending; Oak, Teak, and Mahogany builds require no nails. Mahogany Homes figures (Beginner 865.01, Novice 1,887.44, Adept 3,275.58, Expert 4,373.37) are average XP per contract, not fixed rates.',
      mathSnippet: 'Builds = ceil((XP(Target) - CurrentXP) / XP_per_build) · Planks = Builds × Planks_per_build'
    },
    faqs: [
      {
        question: 'How many Oak larders and Oak planks are needed from Level 33 to Level 52?',
        answer: 'From Level 33 (18,247 XP) to Level 52 (123,660 XP), you need 105,413 XP. At 480 XP per Oak larder (8 Oak planks), 105,413 ÷ 480 = 219.61, rounding up to 220 Oak larders and 1,760 Oak planks.'
      },
      {
        question: 'Why does Mounted mythical cape flag Level 50 Construction if it unlocks at 47?',
        answer: 'Building a Mounted mythical cape requires Level 47 Construction (370 XP, 3 Teak planks + 1 Mythical cape), but obtaining the cape requires completing Dragon Slayer II, which itself requires Level 50 Construction.'
      },
      {
        question: 'Why are nails listed as "at least" for regular plank builds?',
        answer: 'Nails can bend and break while building with standard planks, so the minimum nail count is only a lower bound and OSRS Wiki totals assume roughly 2× nails. Oak, Teak, and Mahogany furniture builds do not use nails.'
      },
      {
        question: 'Are Mahogany Homes contract XP values fixed?',
        answer: 'No. Beginner (865.01 XP / 9.7 planks), Novice (1,887.44 XP / 9.84 planks), Adept (3,275.58 XP / 11.5 planks), and Expert (4,373.37 XP / 12.71 planks) are explicitly average XP per contract plus 0.5 average steel bars.'
      }
    ],
    proTips: [
      'From Level 52 (123,660 XP) to Level 77 (1,475,581 XP), remaining XP is 1,351,921 XP—requiring 1,610 Mahogany tables (840 XP each) and 9,660 Mahogany planks.',
      'All GP estimates are strictly optional and user-entered—no Grand Exchange prices are embedded.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-herblore-calculator', 'osrs-runecrafting-calculator']
  },
  {
    id: 'osrs-runecrafting-calculator',
    slug: 'osrs-runecrafting-calculator',
    name: 'Runecrafting Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate OSRS essence, multiple-rune output, Daeyalt +50%, Arceuus blocks, combination runes, ZMI averages, and GOTR XP.',
    description: 'Old School RuneScape Runecrafting Calculator supporting Standard & Arceuus altars (17 rows with Daeyalt +50% and Arceuus dense block math), 7 Combination runes (XP per rune created with 50% base failure option), ZMI / Ourania Altar (×1.7 rule and level-band averages), Guardians of the Rift (45 × RC level end-of-game bonus, cell tiers, reward points), and full 2×–10× multiple-rune thresholds.',
    badge: 'Standard · Combo · ZMI · GOTR',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: true,
    tags: ['osrs', 'old school runescape', 'runecrafting calculator', 'daeyalt', 'zmi', 'gotr', 'guardians of the rift'],
    seoTitle: 'OSRS Runecrafting Calculator – Essence, Combo Runes, ZMI & GOTR',
    metaDescription: 'Calculate Old School RuneScape Runecrafting essence, multiple-rune outputs, Daeyalt +50%, Combination runes, ZMI averages, and GOTR XP from Level 1 to 99.',
    h1: 'Old School RuneScape Runecrafting Calculator',
    canonicalPath: '/tools/osrs-runecrafting-calculator',
    howToGuide: {
      overview: 'Choose Standard Altars & Arceuus, Combination Runes, ZMI / Ourania Altar, Guardians of the Rift, or Multiple-Rune Thresholds, then enter your current XP and target level.',
      steps: [
        { title: 'Set Current XP & Target Level', description: 'Enter current Runecraft XP (or level 1–99) and pick any target level up to 99 using the shared Batch-1 cumulative XP curve.' },
        { title: 'Pick Training Method & Modifiers', description: 'Toggle Daeyalt essence (+50% / ×1.5 XP on Pure/Rune & ZMI altars), Binding necklace / Magic Imbue on Combination runes, or customize Guardians of the Rift game stats.' },
        { title: 'Review Essence vs Runes Produced', description: 'Standard Runecrafting awards XP per essence used (multiple runes never increase XP), whereas Combination runes award XP per rune created.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Essence-Used XP, Arceuus Blocks, Combination, ZMI & GOTR Rules',
      details: 'Standard altars award XP per essence used, not per rune produced: Essence = ceil((TargetXP − CurrentXP) ÷ (BaseXP × DaeyaltMult)), where DaeyaltMult is 1.5 on eligible altars. Multiple-rune thresholds (2×–10×) multiply rune output only; Blood, Soul, and Wrath never multiply, and Earth 5× at 104* requires a +5 boost. Arceuus dense blocks give 2.5 XP at the Dark Altar and chisel into 4 fragments (Blood = 97.7 XP/block, Soul = 121.3 XP/block). Combination runes award XP per rune created with a 50% base failure rate without Binding necklace or Magic Imbue. ZMI awards 170% (×1.7) of the random rune XP (level-band figures 9.39 / 13.47 / 15.35 are average, level-dependent). GOTR requires 27 Runecraft + Temple of the Eye and grants an end-of-game bonus of 45 × Runecraft level at ≥300 total energy.',
      mathSnippet: 'Essence = ceil((XP(Target) - CurrentXP) / XP_per_essence)'
    },
    faqs: [
      {
        question: 'Do crafting multiple runes (like 2× Nature runes at Level 91) give extra Runecraft XP?',
        answer: 'No. Standard OSRS Runecrafting awards XP strictly per essence used, never per rune produced. For 10,000 XP with Nature runes (9 XP), you need ceil(10,000 ÷ 9) = 1,112 pure essence—yielding 1,112 Nature runes below Level 91 or 2,224 Nature runes at Level 91+, with XP unchanged.'
      },
      {
        question: 'How does Arceuus Blood and Soul Runecrafting dense block math work?',
        answer: 'Each dense essence block gives 2.5 XP at the Dark Altar and chips into 4 dark essence fragments. Binding those 4 fragments yields 4 × 23.8 + 2.5 = 97.7 XP/block for Blood runes (Lv 77) or 4 × 29.7 + 2.5 = 121.3 XP/block for Soul runes (Lv 90).'
      },
      {
        question: 'Why are Combination runes modeled differently from standard runes?',
        answer: 'Combination runes (Mist, Dust, Mud, Smoke, Steam, Lava, Aether) award XP per rune created rather than per essence used, and have a 50% base failure rate unless you use a Binding necklace or Magic Imbue.'
      },
      {
        question: 'How does the ZMI / Ourania Altar XP work?',
        answer: 'ZMI awards 170% (×1.7) of the normal XP of whichever rune is randomly created per essence (1 rune per essence; Wrath, Sunfire, and Combination runes excluded). With Daeyalt essence, XP is 1.5 × 1.7 × base XP. The 9.39, 13.47, and 15.35 figures are average, level-dependent rates.'
      },
      {
        question: 'How is the Guardians of the Rift (GOTR) end-of-game XP bonus calculated?',
        answer: 'GOTR requires Level 27 Runecraft and Temple of the Eye. If you earn at least 300 total elemental + catalytic energy in a game, the end-of-game Runecraft XP bonus is 45 × Runecraft level (e.g., 45 × 50 = 2,250 XP at Level 50).'
      }
    ],
    proTips: [
      'From Level 1 (0 XP) to Level 99 (13,034,431 XP) on Air runes (5 XP), exact essence required is ceil(13,034,431 ÷ 5) = 2,606,887 essence.',
      'Reward points in GOTR convert at 1 point per 100 energy with remainder % chance toward the next point, capped at 1,000 per type and 1,200 total per game.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-construction-calculator', 'osrs-herblore-calculator']
  },
  {
    id: 'osrs-wintertodt-calculator',
    slug: 'osrs-wintertodt-calculator',
    name: 'Wintertodt Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Flame',
    shortDescription: 'Calculate OSRS Wintertodt points, level-scaled Firemaking & secondary XP, Reward Cart rolls, Phoenix pet odds, and Pyromancer bonuses.',
    description: 'Old School RuneScape Wintertodt Calculator (50 Firemaking requirement) covering fixed points per action (25 light/fix/kindling, 10 root, 75 heal), level-scaled XP multipliers across Firemaking/Woodcutting/Fletching/Construction(POH)/Herblore, exact Reward Cart rolls (500 pts = 2 rolls + 1% per 5 leftover pts), Phoenix pet odds (1/5,000 per roll), and Pyromancer outfit bonuses (+2.5% total).',
    badge: 'Rolls · XP · Phoenix',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: true,
    tags: ['osrs', 'old school runescape', 'wintertodt calculator', 'firemaking', 'reward cart', 'phoenix pet', 'pyromancer'],
    seoTitle: 'OSRS Wintertodt Calculator – Firemaking XP, Reward Rolls & Phoenix',
    metaDescription: 'Calculate exact Old School RuneScape Wintertodt points, level-scaled XP, Reward Cart rolls (500 = 2 rolls + 1% per 5 pts), and Phoenix pet odds with no loot prices.',
    h1: 'Old School RuneScape Wintertodt Calculator',
    canonicalPath: '/tools/osrs-wintertodt-calculator',
    howToGuide: {
      overview: 'Enter your current Firemaking XP (50 Firemaking minimum required), target level, secondary skill levels, POH ownership, Pyromancer pieces, and per-game actions.',
      steps: [
        { title: 'Set Skill Levels & Pyromancer Pieces', description: 'Enter Firemaking XP/level plus Woodcutting, Fletching, Construction (only awarded if you own a POH), and Herblore levels, and toggle worn Pyromancer pieces.' },
        { title: 'Adjust Per-Game Wintertodt Actions', description: 'Set brazier lighting (25 pts), bruma roots (10 pts), kindling (25 pts), brazier repairs (25 pts), pyromancer heals (75 pts), and zero-point XP actions.' },
        { title: 'Inspect Reward Cart Rolls & Phoenix Odds', description: 'Review guaranteed rolls (500 = 2, +1 per +500), leftover bonus roll chance (1% per 5 leftover points), games to target, and Phoenix pet chance (1/5,000 per roll).' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Wintertodt Points, Level-Scaled XP & Reward Cart Roll Formula',
      details: 'Requires 50 Firemaking and minimum 500 points for rewards and subdue XP. Points: Light brazier 25, Feed root 10, Feed kindling 25, Fix brazier 25, Heal pyromancer 75, Chop/Fletch 0. XP per action scales linearly with current skill level: Light 6×FM, Cut 0.3×WC, Feed root 3×FM, Fletch 0.6×Fletch, Feed kindling 3.8×FM, Fix brazier 4×Con (POH required), Potion 0.1×Herb, Subdue (≥500 pts) 100×FM. Reward Cart rolls: 500 pts = 2 rolls; every further full 500 = +1 roll; every 5 leftover pts = 1% chance of 1 extra roll (no unverified roll cap). Pyromancer outfit gives +0.4/+0.8/+0.6/+0.2% + 0.5% set = +2.5% total on action XP (subdue boost left unasserted). Phoenix is 1/5,000 per roll.',
      mathSnippet: 'Rolls = 2 + floor((Pts - 500) / 500) + ((Pts % 500) / 5)% chance'
    },
    faqs: [
      {
        question: 'Does Wintertodt give 1 crate per 500 points?',
        answer: 'No. At 500 points you receive 2 Reward Cart rolls; every further full 500 points grants +1 guaranteed roll, and leftover points give a proportional chance of 1 extra roll (1% per 5 leftover points, so 750 points = 2.5 expected rolls).'
      },
      {
        question: 'How much Firemaking XP does a standard 525-point root game at Level 50 give?',
        answer: 'Lighting 1 brazier (6×50 = 300 XP, 25 pts) + feeding 50 roots (50 × 3×50 = 7,500 XP, 500 pts) totals 525 points, unlocking the 100×50 = 5,000 subdue XP for 12,800 total Firemaking XP and 2 rolls + 5% chance of a 3rd.'
      },
      {
        question: 'How much XP does a 1,025-point kindling round at Level 99 give?',
        answer: 'Lighting 1 brazier (6×99 = 594 XP, 25 pts) + feeding 40 kindling (40 × 3.8×99 = 15,048 XP, 1,000 pts) totals 1,025 points, plus 100×99 = 9,900 subdue XP = 25,542 total Firemaking XP, 3 guaranteed rolls + 5% chance of a 4th.'
      },
      {
        question: 'Does the Pyromancer outfit boost the 100× subdue Firemaking XP?',
        answer: 'That claim is unverified (single-source), so this calculator applies the verified +2.5% Pyromancer bonus (+0.4/+0.8/+0.6/+0.2% + 0.5% set) to action XP and leaves whether it affects the 100× subdue drop unasserted.'
      }
    ],
    proTips: [
      'Phoenix pet rolls at 1/5,000 per Reward Cart roll, giving 1 − (4999/5000)² ≈ 0.039996% per minimum 2-roll game.',
      'No crate loot values or Grand Exchange prices are embedded anywhere in this tool.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-herblore-calculator', 'osrs-drop-rate-calculator']
  },
  {
    id: 'osrs-raid-purple-chance-calculator',
    slug: 'osrs-raid-purple-chance-calculator',
    name: 'Raid Purple Chance Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Gem',
    shortDescription: 'Calculate OSRS raid purple chest probabilities and unique splits for ToA, CoX, and ToB (chance math only, zero item values).',
    description: 'Old School RuneScape Raid Purple Chance Calculator covering Tombs of Amascut (RL 0–600 scaling, pre/post 5,000-point subtraction, 55% cap, interpolated unique splits), Chambers of Xeric (8,676 pts/1%, 65.7% per 570k roll up to 6 rolls, Normal /60 and CM /56 tables, Olmlet 1/53), and Theatre of Blood (Normal 1/9.1, Hard 1/7.7, calculator-model -4/-3 scoring, /19 and /18 splits, Lil\' zik).',
    badge: 'ToA · CoX · ToB',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: true,
    tags: ['osrs', 'old school runescape', 'raid purple chance', 'toa', 'cox', 'tob', 'tumeken', 'twisted bow', 'scythe'],
    seoTitle: 'OSRS Raid Purple Chance Calculator – ToA, CoX & ToB Odds',
    metaDescription: 'Calculate Old School RuneScape purple chest probabilities and individual unique odds across ToA, CoX, and ToB with zero GE prices or item values.',
    h1: 'Old School RuneScape Raid Purple Chance Calculator',
    canonicalPath: '/tools/osrs-raid-purple-chance-calculator',
    howToGuide: {
      overview: 'Choose Tombs of Amascut (ToA), Chambers of Xeric (CoX), or Theatre of Blood (ToB), select your input basis and raid parameters, and inspect team, personal, and per-unique purple odds.',
      steps: [
        { title: 'Pick Raid & Input Basis', description: 'In ToA, explicitly choose whether entered points are Post-Subtraction (after 5,000 pts/player deducted) or Pre-Subtraction (raw points).' },
        { title: 'Enter Raid Level, Points, or Deaths', description: 'Set ToA Raid Level (0–600 with automatic compression above 310), CoX team/personal points (up to 6 rolls), or ToB mode, team size, deaths (−4), and skips (−3).' },
        { title: 'Review Purple & Unique Item Odds', description: 'Inspect team purple chance, personal share, pet roll odds (Olmlet 1/53 on unique, Lil\' zik 1/650 Normal / 1/500 Hard), and conditional unique splits.' }
      ]
    },
    formulaExplained: {
      title: 'ToA, CoX & ToB Purple Chest Probability Formulas',
      details: 'ToA: Team purple % = Points_after_5k_sub / (10,500 − 20 × ScaledRL), capped at 55% (1 unique max), where ScaledRL = RL (0–310), 310+(RL−310)/3 (311–430), or 350+(RL−430)/6 (>430). CoX: Team purple % per roll = Points / 8,676, capped at 65.7% per 570,000-point block up to 6 rolls; Normal unique table /60 verified post–12 Aug 2026 change (CM /56 partially verified — check live Wiki Ancient chest page). ToB: Team purple % = Base × (TeamScore / MaxScore) with Normal 1/9.1 (~10.99%), Hard 1/7.7 (~12.99%), MaxScore = 18×size + 14, and calculator-model −4/death, −3/skipped room penalties.',
      mathSnippet: 'ToA: Pts / (10500 - 20*ScaledRL) · CoX: Pts / 8676 · ToB: Base * (Score / Max)'
    },
    faqs: [
      {
        question: 'Are ToA points entered before or after the 5,000-point-per-player subtraction?',
        answer: 'This calculator lets you choose either mode and labels it explicitly. At RL 300 with 20,000 points after subtraction (4,500 pts per 1%), team purple chance is 4.44%; at RL 400 (Scaled RL 340, 3,700 pts per 1%) with 37,000 points after subtraction, team purple chance is 10.00%.'
      },
      {
        question: 'Why does CoX show a reminder about the 12 Aug 2026 Ancient chest table change?',
        answer: 'The 12 Aug 2026 CoX table change shifted Normal Mode weights to /60 (Dex 14, Arcane 14, Buckler/DHCB/Ancestral 4 each, Dinh\'s/Claws 3 each, Maul/Kodai/Tbow 2 each), while Challenge Mode /56 (scrolls 12 each) is single-sourced and partially verified—so builders/players should verify against the live OSRS Wiki Ancient chest page. Also note 8,676 points per 1% is used instead of the 8,675 strategy-page typo.'
      },
      {
        question: 'How does ToB death and skipped-room scoring work in this calculator?',
        answer: 'Max team score = 18 × team size + 14 MVP points, and Team score = Max − 4 per death − 3 per skipped room (per player-room). This −4/−3 arithmetic is explicitly flagged as the Wiki rewards-calculator model (runetools/osrstools), not a verbatim Wiki prose formula.'
      },
      {
        question: 'Are raid unique GP values or split profits shown?',
        answer: 'No. In keeping with strict no-GE-price rules, this tool models drop probability and conditional unique splits only.'
      }
    ],
    proTips: [
      'CoX 30,000 team points gives 30,000 / 8,676 = 3.46% team purple chance; Olmlet rolls at 1/53 only for a player who received a unique.',
      'ToB Lil\' zik pet is a tertiary roll (1/650 Normal, 1/500 Hard) separate from the purple roll; ending with 0 ToB contribution points yields a cabbage instead of loot.'
    ],
    relatedToolIds: ['osrs-drop-rate-calculator', 'osrs-drop-simulator', 'osrs-pet-chance-calculator']
  },
  {
    id: 'osrs-quest-requirements-checker',
    slug: 'osrs-quest-requirements-checker',
    name: 'Quest Requirements Checker',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'ScrollText',
    shortDescription: 'Check OSRS quest requirements across all 192 quests and 357 QP with recursive prerequisite trees and skill gap analysis.',
    description: 'Old School RuneScape Quest Requirements Checker covering all 192 verified quests (25 F2P + 167 members summing to 357 QP) and 10 separated miniquests. Evaluates player levels across all 24 skills (including Sailing), QP gates (e.g. DS2 200 QP, RFD 175 QP), combat gates, Kudos, boostable vs unboostable requirements, and full recursive prerequisite dependency trees.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'quest requirements', 'quest cape', 'dragon slayer ii', 'song of the elves', 'desert treasure ii'],
    seoTitle: 'OSRS Quest Requirements Checker – All 192 Quests & 357 QP',
    metaDescription: 'Evaluate Old School RuneScape quest eligibility across all 192 quests and 357 QP with recursive prerequisite chains, unboostable skill flags, and Sailing gates.',
    h1: 'Old School RuneScape Quest Requirements Checker',
    canonicalPath: '/tools/osrs-quest-requirements-checker',
    howToGuide: {
      overview: 'Enter your levels across all 24 skills, current Quest Points, Combat level, and Museum Kudos, toggle boosts (+5 where allowed), and check completion readiness for every quest in Old School RuneScape.',
      steps: [
        { title: 'Set Player Stats & Boost Preference', description: 'Input your levels across all 24 skills (including Sailing), current QP, and toggle whether to allow +5 skill boosts (stew/pies) where boostable.' },
        { title: 'Filter Quests & Check Readiness', description: 'Filter by F2P/Members or completion status to immediately identify quests you can start now versus quests blocked by missing levels or prerequisites.' },
        { title: 'Explore Recursive Prerequisite Trees', description: 'Expand any quest (such as Dragon Slayer II or While Guthix Sleeps) to inspect step-by-step missing skills, unboostable warnings, and full prerequisite chains.' }
      ]
    },
    formulaExplained: {
      title: '192 Quests, 357 QP & Recursive Prerequisite Architecture',
      details: 'Evaluates player levels against verified quest skill requirements, QP gates, and prerequisite dependency graphs. Unboostable skills (such as Magic 75 and Smithing 70 for Dragon Slayer II, or 70s for Song of the Elves) are strictly enforced even when boosts are enabled.',
      mathSnippet: 'CanComplete = (PlayerLevel >= ReqLevel) && (PlayerQP >= ReqQP) && AllPrereqsCompleted'
    },
    faqs: [
      {
        question: 'How many quests and total quest points are there in OSRS?',
        answer: 'There are 192 main quests awarding a total of 357 Quest Points in Old School RuneScape (25 Free-to-Play quests awarding 47 QP, and 167 Members quests awarding 310 QP). Miniquests are kept strictly separate from the main quest count.'
      },
      {
        question: 'Which quest requirements cannot be boosted in OSRS?',
        answer: 'Grandmaster and landmark quests feature strict unboostable requirements: Song of the Elves (all 70s unboostable), Dragon Slayer II (Magic 75, Smithing 70, Mining 68, Crafting 62, Agility 60, Thieving 60, Construction 50, HP 50 unboostable), Desert Treasure II (all 60–75 requirements unboostable), Monkey Madness II (all requirements unboostable), and While Guthix Sleeps (all requirements unboostable except Firemaking 49).'
      },
      {
        question: 'Are Sailing requirements supported in this quest checker?',
        answer: 'Yes! Newer quests that carry Sailing requirements (such as Crab Quest requiring 40 Sailing and 30 Fishing, Current Affairs requiring 22 Sailing, Fallen From Grace requiring 62 Sailing, and The Graveyard requiring 65 Sailing) are fully integrated into all 24 skill checks.'
      }
    ],
    proTips: [
      'A player with all skills 70 except Magic 74 and Smithing 69 fails Dragon Slayer II on two counts because Magic 75 and Smithing 70 are strictly unboostable even with 200+ QP.',
      'Check the recursive prerequisite tree on Grandmaster quests to uncover deep chain requirements like Mourning\'s End Part II or Legends\' Quest before starting your grind.',
      'Marking completed quests saves locally in your browser storage so you can easily track your Quest Cape journey.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-combat-level-calculator', 'osrs-farming-planner']
  },
  {
    id: 'osrs-farming-planner',
    slug: 'osrs-farming-planner',
    name: 'Farming Planner',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Sprout',
    shortDescription: 'Plan OSRS Herb, Regular Tree, and Fruit Tree runs with exact XP, guaranteed minimum yields, and realistic yield estimates.',
    description: 'Old School RuneScape Farming Planner implementing verified Herb yield mechanics (3–6 harvest lives, Magic secateurs ×1.10 save chance, Farming cape ×1.05, Attas plant ×1.05), Regular Tree planting & check-health XP across 7 patches (Oak through Magic), Fruit Tree XP across 7 patches (Apple through Dragonfruit), and 10 Herb / 7 Tree patch tracking.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'farming planner', 'tree runs', 'herb runs', 'ultracompost', 'magic secateurs'],
    seoTitle: 'OSRS Farming Planner – Tree, Fruit Tree & Herb Run XP',
    metaDescription: 'Plan Old School RuneScape Herb runs, Regular Tree runs, and Fruit Tree runs with verified XP, harvest lives, save chance scaling, and patch tracking.',
    h1: 'Old School RuneScape Farming Planner',
    canonicalPath: '/tools/osrs-farming-planner',
    howToGuide: {
      overview: 'Configure your Farming level, select your Herb and compost type with secateurs/cape/attas toggles, choose regular trees and fruit trees across up to 10 herb / 7 tree patches, and calculate exact XP and yield estimates.',
      steps: [
        { title: 'Set Farming Level & Herb Setup', description: 'Enter Farming level (1–99), select your herb (Ranarr through Torstol), choose Compost type (None 3, Compost 4, Super 5, Ultra 6 lives), and toggle Magic secateurs (×1.10), Farming cape (×1.05), or Attas plant (×1.05).' },
        { title: 'Configure Tree & Fruit Tree Runs', description: 'Select regular trees (Oak through Magic) across 1–7 patches and fruit trees (Apple through Dragonfruit) across 1–7 patches, with an optional 6-fruit harvest toggle.' },
        { title: 'Inspect Run Totals & Daily Routine', description: 'Review guaranteed worst-case yield/XP, realistic benchmark yield estimates, total runs to target level, supplies needed per run, and daily XP pacing.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Herb Yield & Farming Run Formulas',
      details: 'Expected herbs = lives ÷ (1 − chanceToSave). Base CTS interpolates linearly from crop CTSlow at level 1 to CTShigh = 80 at level 99. Magic secateurs multiply save chance by 1.10 (not a flat +10% yield), Farming cape by 1.05 (herbs only), and Attas plant by 1.05. Regular trees award verified plant + check-health XP across 7 patches; fruit trees award plant, check-health, and 6-fruit harvest XP across 7 patches.',
      mathSnippet: 'Yield = Lives / (1 - CTS_effective); CTS = (floor(CTSlow×(99-L)/98) + floor(80×(L-1)/98) + 1)/256'
    },
    faqs: [
      {
        question: 'How do harvest lives and Magic secateurs work for herbs in OSRS?',
        answer: 'Base harvest lives start at 3 and increase with compost: Compost gives 4, Supercompost gives 5, and Ultracompost gives 6 lives. Whenever you harvest an herb, there is a chance to save a harvest life. Magic secateurs multiply your chance to save by 1.10 (10% higher save probability, NOT a flat 10% more herbs). When all harvest lives expire, the patch clears.'
      },
      {
        question: 'How many herb, tree, and fruit tree patches exist in Old School RuneScape?',
        answer: 'Currently there are 10 herb patches (9 classic patches + 1 Varlamore patch), 7 regular tree patches (Lumbridge, Varrock, Falador Park, Taverley, Gnome Stronghold, Farming Guild at 65 Farming, and Nemus Retreat in Varlamore), and 7 fruit tree patches (Gnome Stronghold, Tree Gnome Village, Catherby, Brimhaven, Lletya, Farming Guild at 85 Farming, and Kastori in Varlamore).'
      },
      {
        question: 'Why are expected herb yields labeled as estimates?',
        answer: 'While the base harvest lives (6 with ultracompost) and formula lives / (1 - CTS) are exact, actual average yields in practice depend on disease mortality across non-protected patches and random harvest rolls. Realistic community benchmarks (such as ~8.6 herbs/patch for Ranarr at 99 with ultracompost and secateurs) are labeled as estimates to maintain strict statistical honesty.'
      }
    ],
    proTips: [
      'Minimum guaranteed yield with Ultracompost is 6 herbs per patch (3 base + 3 ultra lives)—granting 678.5 XP minimum on Snapdragon (87.5 plant + 6 × 98.5).',
      'Always equip Magic secateurs while harvesting herbs to boost your chance-to-save by 10%.',
      'Pair your Farming runs with the OSRS Farming Tick Timer to synchronize crop harvests with your global growth ticks.'
    ],
    relatedToolIds: ['osrs-farming-tick-timer', 'osrs-birdhouse-calculator', 'osrs-herblore-calculator']
  },
  {
    id: 'osrs-ranged-max-hit-calculator',
    slug: 'osrs-ranged-max-hit-calculator',
    name: 'Ranged Max Hit Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription: 'Calculate OSRS Ranged Max Hit, Effective Ranged Strength/Attack, Rigour splits, Void scaling, DHCB, Crystal armour, and Twisted bow.',
    description: 'Old School RuneScape Ranged Max Hit Calculator implementing exact Effective Ranged Strength, Rigour split multipliers (1.23 Str / 1.20 Atk), Void effective-level scaling, mutually exclusive Slayer helm (i) / Salve (i)/(ei), Dragon hunter crossbow, Crystal armour pieces, Twisted bow capped Magic scaling, and Attack vs Target Defence rolls.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'ranged max hit', 'rigour', 'twisted bow', 'crystal armour', 'void ranged'],
    seoTitle: 'OSRS Ranged Max Hit Calculator – Rigour, Void, Crystal & Twisted Bow',
    metaDescription: 'Calculate Old School RuneScape Ranged Max Hit, Effective Ranged Strength, Attack Roll, and Hit Chance with Rigour, Void, DHCB, Crystal armour, and Twisted bow.',
    h1: 'Old School RuneScape Ranged Max Hit Calculator',
    canonicalPath: '/tools/osrs-ranged-max-hit-calculator',
    howToGuide: {
      overview: 'Enter your Ranged level, potion, prayer, stance, Void set, user-entered Equipment Ranged Strength and Attack bonuses, and multiplicative gear modifiers to see exact Max Hit and Hit Chance.',
      steps: [
        { title: 'Set Level, Potion, Prayer & Void', description: 'Select Ranged (1–99), Ranging/Bastion potion (+4 + floor(L×0.10)), Prayer (Sharp Eye through Rigour 1.23/1.20), Stance, and Void Ranged.' },
        { title: 'Enter Gear Strength & Multipliers', description: 'Input combined Equipment Ranged Strength without double-counting thrown/blowpipe ammo, plus Slayer/Salve (mutually exclusive) and DHCB, Crystal, or Twisted bow.' },
        { title: 'Check Breakdown & Rolls', description: 'Inspect step-by-step EffStr, Base Max Hit, Final Max Hit, Attack Roll A, and optional Target Defence Roll D.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Ranged Max Hit & Attack Roll Formulas',
      details: 'EffStr = floor((floor((Ranged + Boost) × PrayerStr) + Style + 8) × VoidMod). MaxHit = floor(floor(0.5 + EffStr × (EquipRangedStr + 64) / 640) × GearBonus). Attack roll A = EffAtt × (RangedAtk + 64) × GearAcc, where Rigour uses 1.23 for Strength and 1.20 for Attack, Void multiplies inside the effective-level floor, and Twisted bow caps M at 250 outside CoX (350 inside).',
      mathSnippet: 'EffStr = floor((floor((L+Boost)×PrayerStr)+Style+8)×Void); MaxHit = floor(floor(0.5+EffStr×(Str+64)/640)×Gear)'
    },
    faqs: [
      {
        question: 'Does Void Ranged multiply both Effective Level and Final Max Hit?',
        answer: 'No. Regular Void (×1.10) and Elite Void (×1.125) multiply your Effective Ranged Strength and Effective Ranged Attack inside floor(...) and are never double-counted on the final Max Hit.'
      },
      {
        question: 'Should I add separate ammo Ranged Strength for Toxic blowpipe, darts, or chinchompas?',
        answer: 'No. Thrown weapons, chinchompas, and loaded blowpipe darts already provide your weapon/ammo Strength — enter the combined Equipment Ranged Strength once.'
      },
      {
        question: 'Why is Forgotten brew unavailable in the Ranged calculator?',
        answer: 'Forgotten brew is a Magic boost only and does not boost Ranged; only Ranging/Divine ranging and Bastion/Divine bastion potions apply to Ranged.'
      }
    ],
    proTips: [
      'Slayer helm (i) and Salve amulet (i)/(ei) do not stack together, while DHCB, Crystal armour, and Twisted bow stack multiplicatively with Slayer/Salve.',
      'Toxic blowpipe attacks at 3 ticks in PvM (2t Rapid) and 4 ticks in PvP, with Toxic Siphon granting +100% accuracy and +50% damage.'
    ],
    relatedToolIds: ['osrs-dps-calculator', 'osrs-max-hit-calculator', 'osrs-magic-max-hit-calculator']
  },
  {
    id: 'osrs-magic-max-hit-calculator',
    slug: 'osrs-magic-max-hit-calculator',
    name: 'Magic Max Hit Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Wand2',
    shortDescription: 'Calculate OSRS Magic Max Hit and PvM Magic Accuracy for Standard/Ancient spells, visible-level Powered Staves, and Tumeken’s Shadow.',
    description: 'Old School RuneScape Magic Max Hit and PvM Accuracy Calculator covering Strike–Surge tiers, Iban Blast, God spells, Ice Barrage, visible-level Powered Staves (Tridents, Sanguinesti, Tumeken’s Shadow ×3/×4 capped at 100%), Imbued/Saturated hearts, Forgotten brew, Mystic Vigour (+3%), Augury (+4%), and PvM NPC Magic Defence rolls.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'magic max hit', 'magic damage', 'tumekens shadow', 'trident', 'augury'],
    seoTitle: 'OSRS Magic Max Hit Calculator – Spells, Powered Staves & PvM Rolls',
    metaDescription: 'Calculate Old School RuneScape Magic Max Hit, Magic Damage %, and PvM Magic Hit Chance across spells and visible-level powered staves.',
    h1: 'Old School RuneScape Magic Max Hit Calculator',
    canonicalPath: '/tools/osrs-magic-max-hit-calculator',
    howToGuide: {
      overview: 'Choose your Magic level, heart/brew boost, prayer, spellbook spell or powered staff, and verified Magic Damage % gear to compute Final Magic Max Hit and PvM Attack vs NPC Defence rolls.',
      steps: [
        { title: 'Select Boost, Prayer & Cast Source', description: 'Pick Magic/Imbued/Saturated heart/Forgotten brew, prayer (up to Augury ×1.25 / +4% dmg), and either a Spellbook spell or Powered Staff.' },
        { title: 'Add Verified Equipment Magic Damage %', description: 'Toggle Tormented bracelet (+5%), Imbued god cape (+2%), Ancestral (+2%/piece), SotD/Kodai/Harmonised (+15%), or enter custom verified equipment %.' },
        { title: 'Evaluate PvM Rolls', description: 'Enter NPC Magic level and Magic Defence bonus (NPC Defence level is irrelevant vs Magic in PvM) to inspect Attack Roll A and Hit Chance.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Magic Max Hit, Powered Staves & PvM Accuracy Formulas',
      details: 'MaxHit = floor(BaseMaxHit × (1 + TotalMagicDamagePct / 100)). Powered staves use visible Magic level: Seas floor(L/3)−5, Swamp floor(L/3)−2, Sanguinesti floor(L/3), Shadow floor(L/3)+1 (Shadow multiplies worn equipment Magic Atk & Dmg% ×3 outside / ×4 in ToA, capped at 100% dmg, without multiplying Void/Slayer/Prayer). PvM accuracy: EffMagic = floor((Magic + Boost) × Prayer) [×1.45 Void] + Stance + 8; D = (NPC_Magic + 9) × (NPC_MagicDef + 64).',
      mathSnippet: 'MaxHit = floor(Base × (1 + Dmg%/100)); D = (NPC_Magic+9)×(NPC_MagicDef+64)'
    },
    faqs: [
      {
        question: 'Why are Occult necklace, Elite Void Mage %, and Salve (ei) magic accuracy excluded as presets?',
        answer: 'Those items carry unresolved source-to-source value conflicts in our verified dataset (Occult 5% vs 10%, Elite Void Mage 2.5% vs 5%, Salve (ei) ×1.15 vs ×1.20), so we never hardcode unverified numbers. You can enter any verified equipment Magic Damage % in the custom field.'
      },
      {
        question: 'Why is NPC Defence level not an input for Magic accuracy?',
        answer: 'In OSRS PvM, an NPC’s Defence level is irrelevant against Magic attacks; Magic Defence Roll D depends strictly on the target’s Magic level and Magic Defence bonus.'
      },
      {
        question: 'Does Tumeken’s shadow triple Prayer, Void, or Slayer helm bonuses?',
        answer: 'No. Tumeken’s shadow multiplies worn equipment Magic Attack Bonus and Magic Damage % (×3 outside ToA, ×4 inside ToA, capped at 100% damage), and does not multiply Void, Slayer helm (i), or prayer damage.'
      }
    ],
    proTips: [
      'Harmonised nightmare staff casts Standard spellbook spells at 4 ticks instead of 5 ticks while providing +15% Magic Damage.',
      'Tridents and Sanguinesti staff run at 4 ticks; Sanguinesti’s 1-in-5 +8 bonus heal/damage increases average DPS but is excluded from single-hit Max Hit.'
    ],
    relatedToolIds: ['osrs-dps-calculator', 'osrs-ranged-max-hit-calculator', 'osrs-max-hit-calculator']
  },
  {
    id: 'osrs-dps-comparison',
    slug: 'osrs-dps-comparison',
    name: 'DPS Comparison Tool',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Scale',
    shortDescription: 'Compare two OSRS combat loadouts across Melee, Ranged, or Magic side by side with shared target stats, ΔDPS, and TTK savings.',
    description: 'Old School RuneScape Side-by-Side DPS Comparison Tool evaluating two independent Melee, Ranged, or PvM Magic loadouts against identical shared target stats and target-specific conditions (Slayer, Undead, Dragon, CoX, ToA, HP). Outputs Max Hit, Attack Roll, Hit Chance %, DPS, Time-to-Kill, and exact Δ differences.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'dps comparison', 'setup compare', 'ttk', 'melee vs ranged'],
    seoTitle: 'OSRS DPS Comparison Tool – Side-by-Side Loadout & TTK Delta',
    metaDescription: 'Compare two Old School RuneScape Melee, Ranged, or Magic setups against identical shared target Defence/Magic stats and HP.',
    h1: 'Old School RuneScape DPS Comparison Tool',
    canonicalPath: '/tools/osrs-dps-comparison',
    howToGuide: {
      overview: 'Set shared target stats and conditions once, configure Loadout A and Loadout B (even across different combat styles), and inspect head-to-head DPS, Δ%, and Time-to-Kill savings.',
      steps: [
        { title: 'Configure Shared Target', description: 'Enter Target HP, Defence level, Melee/Ranged Defence bonuses, NPC Magic level/attack, Magic Defence bonus, and shared target conditions (Slayer, Undead, Dragon, CoX, ToA).' },
        { title: 'Build Loadout A & Loadout B', description: 'Select Melee, Ranged, or Magic independently for each slot, including DHCB, Crystal armour, Twisted bow, or Tumeken’s shadow.' },
        { title: 'Compare Deltas & Winner', description: 'Review Max Hit, Hit Chance %, DPS, TTK (seconds & ticks), Δ% difference, and seconds saved per kill.' }
      ]
    },
    formulaExplained: {
      title: 'Side-by-Side OSRS DPS & Time-to-Kill Delta',
      details: 'Runs the verified Melee, Ranged, and PvM Magic combat pipelines twice against identical shared target stats: TTK = Target HP ÷ DPS (seconds) and TTK / 0.6 (ticks). Delta rows compute absolute and percentage differences across Max Hit, Hit Chance %, DPS, and TTK seconds saved.',
      mathSnippet: 'ΔDPS = DPS_A − DPS_B; ΔTTK = HP/DPS_B − HP/DPS_A'
    },
    faqs: [
      {
        question: 'Can Loadout A and Loadout B use different combat styles?',
        answer: 'Yes. For example, Loadout A can use Ranged (rolling against Target Defence + Ranged Defence Bonus) while Loadout B uses Magic (rolling against NPC Magic Level + Magic Defence Bonus).'
      },
      {
        question: 'Why are Slayer, Undead, Dragon, CoX, and ToA toggles shared?',
        answer: 'Target properties belong to the monster/encounter rather than a single gear slot, preventing unfair comparisons where one slot assumes on-task or dragon status while the other does not.'
      }
    ],
    proTips: [
      'Even if one loadout has a higher Max Hit, higher Hit Chance or faster attack ticks frequently yield much lower Time-to-Kill.',
      'All target stats, Defence bonuses, and Monster HP are user-entered with zero hardcoded boss databases.'
    ],
    relatedToolIds: ['osrs-dps-calculator', 'osrs-ranged-max-hit-calculator', 'osrs-magic-max-hit-calculator']
  },
  {
    id: 'osrs-ge-tax-calculator',
    slug: 'osrs-ge-tax-calculator',
    name: 'GE Tax Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription: 'Calculate the 2% OSRS Grand Exchange seller tax (5M gp cap, <50 gp floor artefact), net proceeds, flip ROI, and exempt items.',
    description: 'Old School RuneScape Grand Exchange Tax Calculator implementing the 29 May 2025 2% seller-paid tax rate, 5,000,000 gp per-item cap (reached at 250,000,000 gp), whole-gp floor per item (<50 gp pays 0 tax as a floor artefact), optional flip buy price margin/ROI, and the full verified Jagex exempt items list with zero hardcoded GE prices.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'ge tax calculator', 'grand exchange tax', '2% tax', 'flip margin'],
    seoTitle: 'OSRS GE Tax Calculator – 2% Rate, 5M Cap & Flip Margin',
    metaDescription: 'Calculate OSRS Grand Exchange 2% seller tax, 5,000,000 gp cap, net proceeds, flip margin, and ROI using user-entered prices.',
    h1: 'Old School RuneScape GE Tax Calculator',
    canonicalPath: '/tools/osrs-ge-tax-calculator',
    howToGuide: {
      overview: 'Enter any Sell Price, Quantity, and optional Flip Buy Price to compute exact per-item GE tax, total net proceeds, and post-tax flip profit/ROI.',
      steps: [
        { title: 'Enter Sell Price & Quantity', description: 'Type the user-entered sell price per item in gp and stack quantity.' },
        { title: 'Check Exempt or Legacy Options', description: 'Mark exempt items (0 gp tax at any price) or legacy pre–29 May 2025 offers (1% rate) if applicable.' },
        { title: 'Review Net & Flip Margin', description: 'Inspect per-item tax, 5M cap status, total net proceeds, and optional Buy-to-Sell margin and ROI %.' }
      ]
    },
    formulaExplained: {
      title: 'OSRS Grand Exchange 2% Tax, Floor & Cap Rules',
      details: 'Tax per item = min(floor(Sell Price × 0.02), 5,000,000), deducted from seller proceeds upon completion (buyers and cancelled offers pay 0). Floor rounding is applied per item before multiplying by quantity. Under 2%, items under 50 gp pay 0 tax due to floor rounding (not <100 gp exempt). Flip margin = Sell − Tax − Buy, ROI = Margin / Buy.',
      mathSnippet: 'Tax = min(floor(Sell × 0.02), 5,000,000); Margin = Sell − Tax − Buy'
    },
    faqs: [
      {
        question: 'Are items under 100 gp exempt from the OSRS GE tax?',
        answer: 'No. Under the 2% rate effective 29 May 2025, items under 50 gp pay 0 tax solely because floor(49 × 0.02) = 0; at 50 gp and 99 gp the tax is 1 gp.'
      },
      {
        question: 'How does the 5,000,000 gp GE tax cap work?',
        answer: 'Tax is capped at 5,000,000 gp per item, which is reached at a 250,000,000 gp sale price under the 2% rate.'
      },
      {
        question: 'Does this tool fetch or store live GE item prices?',
        answer: 'No. All sell prices and buy prices are strictly user-entered.'
      }
    ],
    proTips: [
      'Tax is always floored per item before multiplying by stack quantity—bulk trades of 49 gp items pay 0 tax total, whereas 50 gp items pay 1 gp per item.',
      'Check the verified exempt items table before flipping low-level foods, basic tools, mind runes, teleport tablets, or Old School bonds.'
    ],
    relatedToolIds: ['osrs-herblore-calculator', 'osrs-construction-calculator', 'osrs-drop-simulator']
  },
  {
    id: 'osrs-drop-simulator',
    slug: 'osrs-drop-simulator',
    name: 'Drop Simulator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Simulate 1,000 to 100,000 OSRS drop grinds via inverse-CDF Monte Carlo sampling paired with exact Batch-1 probability checks.',
    description: 'Old School RuneScape Monte Carlo Drop Simulator powered by inverse-CDF geometric sampling and Batch-1 closed-form geometric probability cross-checks. Enter any 1-in-X drop rate, planned kills, optional dry-streak offset, and run 1,000 / 10,000 / 100,000 trials or step through a single-run grind.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'drop simulator', 'rng simulator', 'monte carlo', 'dry streak'],
    seoTitle: 'OSRS Drop Simulator – Monte Carlo Trials & Dry Streak Percentiles',
    metaDescription: 'Run client-side 1,000 to 100,000 Monte Carlo OSRS drop trials with percentile breakdowns, histogram buckets, and exact Batch-1 probability checks.',
    h1: 'Old School RuneScape Drop Simulator',
    canonicalPath: '/tools/osrs-drop-simulator',
    howToGuide: {
      overview: 'Enter any user-provided 1-in-X drop rate, planned kills, optional dry streak offset, and batch size (1,000 / 10,000 / 100,000) to compare simulated outcomes against exact geometric math.',
      steps: [
        { title: 'Enter Rate & Session Kills', description: 'Set your 1-in-X denominator, planned kills per session (default 1), and any kills already completed dry.' },
        { title: 'Run Monte Carlo Batch or Single Grind', description: 'Execute 1,000, 10,000, or 100,000 O(1) inverse-CDF geometric runs or step through a single animated grind.' },
        { title: 'Compare Simulation vs Exact Math', description: 'Inspect simulated mean, median, 10th–95th percentiles, and 7 expected-multiple histogram buckets next to exact closed-form probabilities.' }
      ]
    },
    formulaExplained: {
      title: 'Inverse-CDF Geometric Sampling & Batch-1 Exact Cross-Checks',
      details: 'Each run draws kills-to-first-drop via kills = floor(ln(1 − U) / ln(1 − p)) + 1 where U ~ Uniform(0,1) and p = 1/X. Simulated figures are paired side-by-side with exact closed-form Batch-1 values: expected = 1/p, exact median = ceil(ln(0.5) / ln(1 − p)), P(≥1 in K) = 1 − (1 − p)^K, and P(dry at N) = (1 − p)^N.',
      mathSnippet: 'kills = floor(ln(1−U)/ln(1−p)) + 1; Exact Median = ceil(ln(0.5)/ln(1−p))'
    },
    faqs: [
      {
        question: 'Why does inverse-CDF sampling match simulating individual kills?',
        answer: 'Independent 1/X trials follow a geometric distribution, so drawing floor(ln(1 − U) / ln(1 − p)) + 1 produces the exact same probability distribution in O(1) time per run.'
      },
      {
        question: 'Does the Drop Simulator include a preset boss drop table?',
        answer: 'No. All 1-in-X drop rates are strictly user-entered in Batch 2, and all simulated outputs are explicitly labelled as simulation estimates.'
      }
    ],
    proTips: [
      'Notice how exact median kills (~0.693 / p, e.g., 355 kills at 1/512) is noticeably lower than exact mean kills (512) due to the long right tail.',
      'Re-run 100,000 trials to see simulated histogram percentages converge tightly toward the exact analytic Batch-1 curve.'
    ],
    relatedToolIds: ['osrs-drop-rate-calculator', 'osrs-pet-chance-calculator', 'osrs-raid-purple-chance-calculator']
  },
  {
    id: 'osrs-farming-tick-timer',
    slug: 'osrs-farming-tick-timer',
    name: 'Farming Tick Timer',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Timer',
    shortDescription: 'Track OSRS crop growth tick intervals, minimum grow times, player tick offset windows, and live multi-crop timers.',
    description: 'Old School RuneScape Farming Tick Timer modeling verified global growth tick intervals (5m to 640m) and stage counts across herbs, regular trees (Oak 2h 40m, Willow 4h), fruit trees (16h), allotments, bushes, hardwood, and special crops with personal player offset calibration.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'farming tick timer', 'growth cycles', 'tree timer', 'herb timer'],
    seoTitle: 'OSRS Farming Tick Timer – Crop Growth Cycles & Windows',
    metaDescription: 'Track Old School RuneScape crop growth ticks, minimum grow times, and earliest ready windows across herbs, trees, fruit trees, and hardwood.',
    h1: 'Old School RuneScape Farming Tick Timer',
    canonicalPath: '/tools/osrs-farming-tick-timer',
    howToGuide: {
      overview: 'Calibrate your player tick offset, select any crop or category to inspect stage counts and tick intervals, and launch live countdown timers for your active farm patches.',
      steps: [
        { title: 'Calibrate Player Tick Offset', description: 'Configure your personal growth tick offset (0 to 30 minutes, default 0 min) to synchronize with your player window.' },
        { title: 'Inspect Minimum Grow Times', description: 'Review exact growth stages × tick intervals to find the earliest ready timestamp (e.g. Herbs 80 min, Magic tree 8h, Fruit trees 16h).' },
        { title: 'Launch Multi-Crop Live Timers', description: 'Click Track on any crop to start a persistent in-browser countdown showing elapsed time, progress percentage, and ready alerts.' }
      ]
    },
    formulaExplained: {
      title: 'Growth Ticks & Earliest Ready Time Architecture',
      details: 'Minimum grow time = stages × tick interval. Global growth ticks run at fixed wall-clock intervals synchronized with a per-player offset of up to ~30 minutes. Results are presented honestly as earliest ready (minimum grow time) and latest window (when planted immediately after a tick boundary).',
      mathSnippet: 'EarliestReady = PlantTime + (Stages × TickMinutes); LatestWindow = EarliestReady + Offset'
    },
    faqs: [
      {
        question: 'Why does OSRS Farming use player tick offsets?',
        answer: 'Farming growth ticks run on global server cycles (such as 20 minutes for herbs or 40 minutes for trees) that are offset by a persistent per-player window of up to ~30 minutes. Planting time alone does not determine the exact ready second, which is why calculating minimum grow times and earliest ready windows is the honest, standard model.'
      },
      {
        question: 'Why do Oak and Willow tree grow times differ between community guides?',
        answer: 'Current Wiki Seeds tables count the growth ticks needed after planting (Oak: 4 × 40m = 2h 40m; Willow: 6 × 40m = 4h). Older community guides counted total stages including the initial planted stage (Oak 5 stages, Willow 7 stages). This timer uses the verified current Wiki Seeds post-planting ticks labeled as minimum grow times.'
      },
      {
        question: 'How long do Fruit Trees take to grow in OSRS?',
        answer: 'All fruit trees (Apple, Banana, Orange, Curry, Pineapple, Papaya, Palm, and Dragonfruit) share 6 growth stages of 160 minutes each, totaling exactly 960 minutes or 16 hours minimum grow time.'
      }
    ],
    proTips: [
      'Herbs take exactly 4 × 20 min = 80 min minimum; planting Magic trees (8h) and Fruit trees (16h) together means Fruit trees take exactly 2× the growth time of Magic trees.',
      'Active timers persist across browser refreshes in local storage so you never lose track of your farm patches.',
      'Calibrating your tick offset prevents arriving at a tree patch before the final growth tick has resolved.'
    ],
    relatedToolIds: ['osrs-farming-planner', 'osrs-birdhouse-calculator', 'osrs-herblore-calculator']
  },
  {
    id: 'osrs-birdhouse-calculator',
    slug: 'osrs-birdhouse-calculator',
    name: 'Birdhouse Calculator',
    gameId: 'osrs',
    categoryId: 'calculators',
    icon: 'Feather',
    shortDescription: 'Calculate Fossil Island birdhouse Hunter & Crafting XP, runs to target level, daily pacing, and average 50m fill timing.',
    description: 'Old School RuneScape Birdhouse Calculator implementing post-19-Aug-2026 rebalanced Hunter XP (Regular 112 to Redwood 1,200 XP/house), Crafting XP, 4-spot runs, reusable clockwork mechanics (0 net consumed), supply requirements, and 50-minute average fill timer.',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'OSRS Hub',
    featured: false,
    tags: ['osrs', 'old school runescape', 'birdhouse calculator', 'hunter xp', 'fossil island', 'clockwork'],
    seoTitle: 'OSRS Birdhouse Calculator – Hunter XP & Run Planner',
    metaDescription: 'Calculate Old School RuneScape Fossil Island birdhouse Hunter and Crafting XP, runs to 99, supplies needed, and 50m fill timing under post-19-Aug-2026 rates.',
    h1: 'Old School RuneScape Birdhouse Calculator',
    canonicalPath: '/tools/osrs-birdhouse-calculator',
    howToGuide: {
      overview: 'Enter your Hunter and Crafting levels, pick your birdhouse tier from Regular to Redwood, select seed feeds, and calculate runs to your target level or daily routine.',
      steps: [
        { title: 'Enter Hunter & Crafting Levels', description: 'Input your levels or click Auto Best Tier to select the highest birdhouse you can both craft and place (e.g. Magic requires 74 Hunter / 75 Crafting; Redwood requires 89 Hunter / 90 Crafting).' },
        { title: 'Select Seeds & View Run Loot', description: 'Choose between 40 low-level seeds or 20 high-level seeds per run (seed type does not affect XP or nests) and view fixed meat, feathers, and returned clockworks.' },
        { title: 'Track Runs to Target & 50m Fill Timer', description: 'Inspect total runs needed to target level, daily XP pacing, average spacing, and start the 50-minute fill countdown timer.' }
      ]
    },
    formulaExplained: {
      title: 'Post-19-Aug-2026 Birdhouse XP & Run Mechanics',
      details: 'Hunter XP per run = 4 × tier Hunter XP (e.g. Magic = 4 × 969 = 3,876 XP; Redwood = 4 × 1,200 = 4,800 XP). Crafting XP per run = 4 × tier Crafting XP. Clockworks are returned upon dismantling (0 net clockworks consumed; 4 permanent clockworks needed). Average fill time is ~50 minutes based on random bird arrivals (max 10 birds, average 1 every 5 min).',
      mathSnippet: 'Runs = ceil((XP(Target) - CurrentXP) / (4 × TierHunterXP)); HunterXP_day = RunsPerDay × (4 × TierHunterXP)'
    },
    faqs: [
      {
        question: 'What are the post-19-Aug-2026 Hunter XP rates for birdhouses?',
        answer: 'On 19 August 2026, birdhouse Hunter XP was officially rebalanced: Regular (112 XP/house), Oak (168), Willow (224), Teak (280), Maple (369), Mahogany (480), Yew (612), Magic (969), and Redwood (1,200 XP/house). Any calculator showing 280 XP/house for Regular is pre-change and outdated.'
      },
      {
        question: 'Are clockworks consumed during a birdhouse run?',
        answer: 'No. When a birdhouse is emptied and dismantled, the clockwork is returned to your inventory. You only need 4 clockworks in total, which are permanently reused across every run.'
      },
      {
        question: 'How long does it take for birdhouses to fill?',
        answer: 'Birdhouses fill in approximately 50 minutes on average. Birds arrive at random intervals averaging 1 bird every 5 minutes up to a maximum of 10 birds per house (10 × 5 = 50 min). Because arrivals are random, 50 minutes is an average rather than a fixed timer.'
      }
    ],
    proTips: [
      'A Magic birdhouse run yields 3,876 Hunter XP and 200 Crafting XP per 4-spot run; 6 Redwood runs per day yield 28,800 Hunter XP/day.',
      'Only 4 clockworks are ever required because clockworks are returned upon dismantling.',
      'Low-level seeds (e.g. Barley or Hammerstone) provide the exact same XP and nest chances as expensive high-level seeds.'
    ],
    relatedToolIds: ['osrs-skill-xp-calculator', 'osrs-farming-tick-timer', 'osrs-farming-planner']
  },
  ...PUBG_MOBILE_TOOLS,
  ...FREE_FIRE_TOOLS,
  ...LOL_TOOLS,
  ...VALORANT_TOOLS,
  ...CS2_TOOLS,
  ...COD_TOOLS,
  ...EAFC_TOOLS,
  ...DOTA2_TOOLS,
  ...APEX_TOOLS,
  ...ROCKET_LEAGUE_TOOLS,
  ...BRAWL_STARS_TOOLS,
  ...ALL_PC_AND_DEVICE_TOOLS
];

export function getToolBySlug(slug: string): ToolItem | undefined {
  return TOOLS.find((t) => t.slug === slug || t.id === slug);
}

export function getGameById(id: string): GameInfo | undefined {
  return GAMES.find((g) => g.id === id || g.slug === id);
}

export function getCategoryById(id: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.id === id || c.slug === id);
}


