/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ToolItem, getGameById, getCategoryById } from '../data/gamesAndTools';
import { getGameIcon } from './GameIcons';
import { CreatorToolIcon, isCreatorTool } from './CreatorToolIcon';

interface ToolCardProps {
  tool: ToolItem;
  onSelectTool: (slug: string) => void;
  onNavigateToGame?: (gameSlug: string) => void;
}

/* NOTE (Phase-1 redesign): the old ICON_MAP was removed — it was dead code
   (never rendered; the card renders getGameIcon) and it carried 29 off-brand
   rainbow palette classes (emerald/rose/amber/teal/orange…) into the bundle. */

type StatusBadgeType = 'Popular' | 'New' | 'Updated' | 'Java + Bedrock' | 'Featured';

/**
 * Determine deterministic status badge based on tool usage and patch status.
 * Never assigns badges randomly.
 */
function getStatusBadge(tool: ToolItem): StatusBadgeType | null {
  const popularIds = new Set([
    'palworld-breeding-calculator',
    'minecraft-circle-generator',
    'pokemon-go-cp-calculator',
    'genshin-pity-calculator',
    'robux-to-usd-calculator',
    'universal-mouse-sensitivity-converter',
    'minecraft-3d-portal-linker',
    'fortnite-weapon-dps-calculator',
    'valorant-edpi-calculator',
    'fps-valorant-edpi-benchmark',
    'roblox-tax-calculator'
  ]);
  if (popularIds.has(tool.id) || popularIds.has(tool.slug) || tool.badge === 'Popular') {
    return 'Popular';
  }

  const newIds = new Set([
    'palworld-passive-skills-stacker',
    'minecraft-villager-trade-calculator',
    'genshin-artifact-cv-calculator',
    'pokemon-go-mega-energy-calculator',
    'minecraft-elytra-rocket-calculator',
    'ping-latency-estimator',
    'aspect-ratio-scaler',
    'tournament-bracket-generator',
    'dice-roller',
    'gaming-decision-wheel'
  ]);
  if (newIds.has(tool.id) || newIds.has(tool.slug) || tool.tags.includes('new')) {
    return 'New';
  }

  const updatedIds = new Set([
    'palworld-work-speed-calculator',
    'palworld-condensation-calculator',
    'palworld-capture-calculator',
    'genshin-resin-calculator',
    'fortnite-battle-pass-calculator',
    'pokemon-go-pvp-iv-calculator',
    'blox-fruits-trade-calculator',
    'palworld-base-team-calculator'
  ]);
  if (updatedIds.has(tool.id) || updatedIds.has(tool.slug) || tool.badge?.includes('Patch') || tool.badge?.includes('Update') || tool.badge?.includes('v0.3.5')) {
    return 'Updated';
  }

  const javaBedrockIds = new Set([
    'minecraft-nether-portal-calculator',
    'minecraft-enchanting-calculator',
    'minecraft-xp-calculator',
    'minecraft-coordinate-converter',
    'minecraft-beacon-calculator'
  ]);
  if (tool.gameId === 'minecraft' && javaBedrockIds.has(tool.id)) {
    return 'Java + Bedrock';
  }

  if (tool.featured) {
    return 'Featured';
  }

  return null;
}

function getBadgeStyles(badge: StatusBadgeType): string {
  /* Each badge type gets its own treatment inside the brand palette only,
     so the badge actually communicates something (previously every type
     returned the identical class string). */
  switch (badge) {
    case 'Popular':
      return 'bg-[var(--primary)] text-white border-transparent';
    case 'New':
      return 'bg-[rgba(34,211,238,0.12)] text-[var(--accent)] border-[rgba(34,211,238,0.4)]';
    case 'Featured':
      return 'bg-[rgba(139,92,246,0.15)] text-[var(--primary-light)] border-[var(--primary)]';
    case 'Java + Bedrock':
      return 'bg-[var(--surface-raised)] text-[var(--text-soft)] border-[var(--border)]';
    case 'Updated':
    default:
      return 'bg-[rgba(139,92,246,0.15)] text-[var(--primary-light)] border-[var(--border)]';
  }
}

/**
 * Technical metadata for accuracy and theorycrafting context
 */
function getTechnicalMetadata(tool: ToolItem): string {
  if (tool.gameId === 'minecraft') {
    if (tool.id.includes('slime')) {
      return 'Java Edition';
    }
    if (tool.id.includes('banner')) {
      return '16 Dyes • 6 Layers';
    }
    if (tool.id.includes('stronghold')) {
      return 'Eye Triangulation';
    }
    if (tool.id.includes('painting-creator')) {
      return '7 Sizes · Java .zip Pack';
    }
    if (tool.id.includes('pixel')) {
      return '16 Map Colours';
    }
    if (tool.id.includes('brewing')) {
      return '19 Java Potions';
    }
    if (tool.id.includes('rgb-gradient')) {
      return '2–5 Stop Hex · MiniMessage';
    }
    if (tool.id.includes('motd')) {
      return '16 Colours · server.properties';
    }
    if (tool.id.includes('armor-trim')) {
      return '18 Patterns · 11 Materials';
    }
    if (tool.id.includes('shield-designer')) {
      return '16 Dyes · 6 Layers';
    }
    if (tool.id.includes('potion-duration')) {
      return 'Java 19 Potions · Ticks';
    }
    if (tool.id.includes('block-gradient')) {
      return '45 Common Blocks';
    }
    if (
      tool.id.includes('circle') || 
      tool.id.includes('portal') || 
      tool.id.includes('coord') || 
      tool.id.includes('enchant') || 
      tool.id.includes('xp') || 
      tool.id.includes('villager') || 
      tool.id.includes('redstone') || 
      tool.id.includes('beacon')
    ) {
      return 'Java + Bedrock';
    }
    return '1.21.x Parity';
  }

  if (tool.gameId === 'palworld') {
    if (tool.id.includes('breeding')) return 'CombiRank Engine';
    if (tool.id.includes('iv') || tool.id.includes('damage')) return '0–30% Talent IVs';
    if (tool.id.includes('work') || tool.id.includes('base')) return 'Work Suitability Lv5';
    if (tool.id.includes('capture')) return 'Effigy Rank 10';
    if (tool.id.includes('passive')) return '4-Trait Stacker';
    return 'v0.3.5 / Sakurajima';
  }

  if (tool.gameId === 'pokemongo') {
    if (tool.id === 'pokemon-go-evolution-xp-planner') return '500 XP · 30m Lucky Egg';
    if (tool.id.includes('cp') || tool.id.includes('evolution')) return 'Official CPM Math';
    if (tool.id.includes('pvp')) return 'Great / Ultra / Master';
    if (tool.id.includes('mega') || tool.id.includes('candy')) return 'Level 50 XL Candy';
    if (tool.id.includes('iv')) return '15/15/15 Appraisal';
    return 'Season of Max Out';
  }

  if (tool.id === 'wuwa-damage-calculator') {
    return 'CRIT · DEF · RES Chain';
  }

  if (tool.id === 'wuwa-convene-simulator') {
    return '80 Pity · 50/50 & 100% Weapon';
  }

  if (tool.id === 'zzz-agent-damage-calculator') {
    return 'Direct DMG · Lv 1–60 DEF';
  }

  if (tool.id === 'zzz-signal-search-simulator') {
    return '50/50 90 Pity · 75/25 80 Pity';
  }

  if (tool.id === 'bg3-character-build-planner') {
    return '27-Pt Buy · Lv 1–12 HP';
  }

  if (tool.id === 'enshrouded-skill-point-budget-calculator') {
    return '212 Pt Cap · Flame Altar';
  }

  if (tool.id === 'lethal-company-next-quota-predictor') {
    return '×0.5 / ×1.0 / ×1.5 Curve';
  }

  if (tool.id === 'starfield-outpost-manufacturing-calculator') {
    return '30 Recipes · 38 Raws';
  }

  if (tool.id === 'honkai-star-rail-warp-simulator') {
    return '50/50 · 75/25 · 160 Jade';
  }

  if (tool.id === 'honkai-star-rail-pity-calculator') {
    return '10k Monte Carlo · E0–E6 / S1–S5';
  }

  if (tool.id === 'honkai-star-rail-stellar-jade-planner') {
    return '60/90 Daily · 28.8k / 25.6k Goal';
  }

  if (tool.id === 'honkai-star-rail-speed-calculator') {
    return '10,000 / SPD · 120 / 134 / 160';
  }

  if (tool.id === 'honkai-star-rail-damage-calculator') {
    return 'DEF · RES · Toughness 1.0 / 0.9';
  }

  if (tool.id === 'honkai-star-rail-relic-scorer') {
    return '9-Roll Cap · CRIT Weighted';
  }

  if (tool.id === 'pokemon-catch-rate-calculator') {
    return 'Gen 5–9 · 22 Poké Balls';
  }

  if (tool.id === 'pokemon-damage-calculator') {
    return '16 Rolls · Smogon Order';
  }

  if (tool.id === 'pokemon-stat-calculator') {
    return '25 Natures · 510 EV Cap';
  }

  if (tool.id === 'pokemon-type-effectiveness-calculator') {
    return 'Gen 6–9 · ×4 to ×0';
  }

  if (tool.id === 'pokemon-team-type-coverage-checker') {
    return '6-Slot Matrix · Weakness Audit';
  }

  if (tool.id === 'pokemon-shiny-odds-calculator') {
    return '1/4096 · Wild & Masuda';
  }

  if (tool.id === 'pokemon-ev-calculator') {
    return 'Inverse Target · 0–252 EV';
  }

  if (tool.id === 'pokemon-experience-calculator') {
    return 'All 6 Curves · Lv 1–100';
  }

  if (tool.gameId === 'pokemon') {
    return 'Mainline Series Math';
  }

  if (tool.id === 'osrs-skill-xp-calculator') {
    return '23 Skills · Lv 1–99 · 200M Cap';
  }

  if (tool.id === 'osrs-combat-level-calculator') {
    return '7 Skills · Lv 3–126 · Next-Lv XP';
  }

  if (tool.id === 'osrs-max-hit-calculator') {
    return 'Melee · Effective +8 · Spec Mult';
  }

  if (tool.id === 'osrs-dps-calculator') {
    return 'Melee · Ranged · Magic · 0.6s Ticks';
  }

  if (tool.id === 'osrs-prayer-calculator') {
    return '13 Bones · 5 Methods · No GE Prices';
  }

  if (tool.id === 'osrs-slayer-points-calculator') {
    return '8 Masters · Streak ×5 to ×50';
  }

  if (tool.id === 'osrs-drop-rate-calculator') {
    return '1 − (1−p)^N · User-Entered Rate';
  }

  if (tool.id === 'osrs-pet-chance-calculator') {
    return 'Pet Rolls · Dry % · User Rate';
  }

  if (tool.id === 'osrs-herblore-calculator') {
    return '32 Potions · 14 Herbs · No GE Prices';
  }

  if (tool.id === 'osrs-construction-calculator') {
    return '16 Builds · Mahogany Homes · No GE';
  }

  if (tool.id === 'osrs-runecrafting-calculator') {
    return 'Standard · Combo · ZMI · GOTR';
  }

  if (tool.id === 'osrs-wintertodt-calculator') {
    return '50 FM · Reward Rolls · Phoenix';
  }

  if (tool.id === 'osrs-raid-purple-chance-calculator') {
    return 'ToA · CoX · ToB · Chance Only';
  }

  if (tool.id === 'osrs-ranged-max-hit-calculator') {
    return 'Rigour · Void · Crystal · Tbow';
  }

  if (tool.id === 'osrs-magic-max-hit-calculator') {
    return 'Spells · Powered Staves · PvM Rolls';
  }

  if (tool.id === 'osrs-dps-comparison') {
    return 'Melee · Ranged · Magic · Δ TTK';
  }

  if (tool.id === 'osrs-ge-tax-calculator') {
    return '2% Rate · 5M Cap · <50 gp Floor';
  }

  if (tool.id === 'osrs-drop-simulator') {
    return '1k–100k Runs · Inverse-CDF RNG';
  }

  if (tool.id === 'osrs-farming-planner') {
    return 'Herb · Tree · Fruit Tree · 10 Patches';
  }

  if (tool.id === 'osrs-farming-tick-timer') {
    return 'Crop Growth Ticks · Player Offset';
  }

  if (tool.id === 'osrs-birdhouse-calculator') {
    return 'Post-19-Aug-2026 XP · 50m Fill';
  }

  if (tool.id === 'osrs-quest-requirements-checker') {
    return '192 Quests · 357 QP · Prereq Chains';
  }

  if (tool.gameId === 'osrs') {
    return 'OSRS Batch 2';
  }

  if (tool.gameId === 'genshin') {
    if (tool.id.includes('income')) return 'Daily Income & Guarantee';
    if (tool.id.includes('pity') || tool.id.includes('wish')) return 'Soft Pity & 50/50';
    if (tool.id.includes('resin')) return '200 Resin Cap';
    if (tool.id.includes('cv') || tool.id.includes('artifact')) return 'Crit Value Formula';
    if (tool.id.includes('ascension')) return 'Level 90 Materials';
    return 'Version 5.x Natlan';
  }

  if (tool.gameId === 'fps') {
    if (tool.id.includes('polling-rate')) return '125–8000 Hz · Live Graph';
    if (tool.id.includes('true-dpi')) return 'Physical Ruler · Deviation %';
    if (tool.id.includes('ads-sensitivity')) return '0% / 75% / 100% Monitor Dist';
    if (tool.id.includes('sensitivity') || tool.id.includes('converter')) return '1:1 Yaw Precision';
    if (tool.id.includes('edpi')) return 'DPI × In-Game Sens';
    if (tool.id.includes('ttk')) return 'Hitbox Multipliers';
    return 'Sub-Tick Precision';
  }

  if (tool.gameId === 'fortnite') {
    if (tool.id.includes('dps') || tool.id.includes('weapon')) return 'Zero Build & Battle Royale';
    if (tool.id.includes('vbuck') || tool.id.includes('usd')) return 'V-Bucks Exchange';
    if (tool.id.includes('storm')) return 'Phase 1–9 Tick Damage';
    return 'Chapter 5 Season';
  }

  if (tool.gameId === 'roblox') {
    if (tool.id === 'roblox-classic-t-shirt-maker') return '512×512 PNG · Front Safe Area';
    if (tool.id.includes('resale-split')) return '50 / 10 / 10 / 30 Split';
    if (tool.id.includes('robux') || tool.id.includes('devex')) return 'DevEx $0.0038 Rate';
    if (tool.id.includes('tax')) return '30% Marketplace Net';
    if (tool.id.includes('blox-fruits')) return 'Trade Value Matrix';
    return 'Platform Math';
  }

  if (tool.id === 'grow-a-garden-pet-age-weight-calculator') {
    return '1/11 Hatch Weight / Age';
  }

  if (tool.id === 'monopoly-go-dice-goal-calculator') {
    return 'Shortfall & Days Math';
  }

  if (tool.id === 'esports-prize-pool-split-calculator') {
    return 'Placement & Org Cut Split';
  }

  if (tool.gameId === 'gtaonline') {
    if (tool.id.includes('bunker')) return '100 Units · TU 1.73 Base';
    if (tool.id.includes('mc-business')) return '5 MC Businesses · TU 1.73';
    if (tool.id.includes('special-cargo')) return '1–111 Crates · TU 1.73';
    if (tool.id.includes('hangar-cargo')) return '50 Crates · 3 Tiers';
    if (tool.id.includes('vehicle-cargo')) return '40 Cars · 10 Collections';
    return 'Title Update 1.73';
  }

  if (tool.id === 'cross-stitch-pattern-maker') {
    return '489 DMC Floss · 14/16/18ct · PDF';
  }

  if (tool.id === 'perler-bead-pattern-maker') {
    return 'Perler · Hama · Artkal · PNG/PDF';
  }

  if (tool.id === 'gaming-clan-logo-maker') {
    return '1024×1024 PNG · Vector Crest';
  }

  if (tool.id === 'dota2-mmr-rank-calculator') {
    return 'Herald–Immortal · 25 MMR/win';
  }

  if (tool.id === 'dota2-hero-counter-picker') {
    return '124 Hero Matchups · 5v5 Draft';
  }

  if (tool.id === 'dota2-draft-simulator') {
    return 'Captain\'s Mode · 24 Turns';
  }

  if (tool.id === 'dota2-item-build-planner') {
    return 'Build Timeline · Gold & EHP';
  }

  if (tool.id === 'dota2-damage-calculator') {
    return 'Armor EHP · Magic Res';
  }

  if (tool.id === 'dota2-attribute-stats-calculator') {
    return 'STR · AGI · INT · DPS';
  }

  if (tool.id === 'dota2-roshan-timer') {
    return 'Aegis 5:00 · 8–11m Rosh';
  }

  if (tool.id === 'dota2-buyback-calculator') {
    return '200 + NW/13 · 8:00 CD';
  }

  if (tool.id === 'dota2-xp-level-calculator') {
    return 'Creep XP · Tome · Lvl 1–30';
  }

  if (tool.id === 'dota2-last-hit-trainer') {
    return 'Timing Drill · CS & Streak';
  }

  if (tool.id === 'dota2-ward-timer') {
    return 'Obs 6:00 · Sent 7:00';
  }

  if (tool.id === 'dota2-creep-stack-timer') {
    return 'Stack :53–:55 · Pull :17/:47';
  }

  if (tool.id === 'dota2-comeback-gold-calculator') {
    return 'NW Deficit · Streak Bounty';
  }

  if (tool.id === 'dota2-random-hero-generator') {
    return 'Role/Attr · 5-Stack · Goals';
  }

  if (tool.id === 'dota2-hero-comparison') {
    return 'Side-by-Side · Lv 1–30';
  }

  if (tool.gameId === 'dota2') {
    return '100% Client-Side';
  }

  if (tool.id === 'apex-ranked-points-calculator') {
    return 'RP · Entry Cost · Climb';
  }

  if (tool.id === 'apex-weapon-ttk-calculator') {
    return 'All Weapons · Evo 100–225';
  }

  if (tool.id === 'apex-sensitivity-converter') {
    return 'CS2 · Val · CoD · cm/360';
  }

  if (tool.id === 'apex-pack-heirloom-calculator') {
    return '500 Pity · Cost · Odds';
  }

  if (tool.id === 'apex-weapon-comparison') {
    return 'Head-to-Head · 12 Stats';
  }

  if (tool.id === 'apex-legend-team-builder') {
    return '3-Legend Trio · Synergy';
  }

  if (tool.id === 'apex-ring-timer') {
    return 'Rounds 1–6 · Ring DPS';
  }

  if (tool.id === 'apex-evo-shield-calculator') {
    return 'Damage · Evo Upgrades';
  }

  if (tool.id === 'apex-superglide-trainer') {
    return '60–240 FPS · ms Timing';
  }

  if (tool.id === 'apex-random-legend-generator') {
    return 'Randomizer · Challenges';
  }

  if (tool.id === 'apex-crafting-planner') {
    return 'Replicators · Materials';
  }

  if (tool.id === 'apex-rank-distribution') {
    return 'Percentile · RP Tier Chart';
  }

  if (tool.gameId === 'apex') {
    return '100% Client-Side';
  }

  if (tool.id === 'rocket-league-rank-calculator') {
    return 'MMR · All Playlists';
  }

  if (tool.id === 'rocket-league-camera-settings') {
    return 'FOV · Pro Presets';
  }

  if (tool.id === 'rocket-league-sensitivity-converter') {
    return 'Sens · Deadzones';
  }

  if (tool.id === 'rocket-league-hitbox-comparison') {
    return '6 Hitboxes · Scaled SVG';
  }

  if (tool.id === 'rocket-league-car-comparison') {
    return '20 Cars · Side-by-Side';
  }

  if (tool.id === 'rocket-league-boost-pad-timer') {
    return '10s & 4s · Visual Alerts';
  }

  if (tool.id === 'rocket-league-xp-level-calculator') {
    return 'Est. XP · Pass Planner';
  }

  if (tool.id === 'rocket-league-random-car-generator') {
    return '20 Cars · Challenges';
  }

  if (tool.id === 'rocket-league-rank-distribution') {
    return 'Percentiles · All Playlists';
  }

  if (tool.id === 'rocket-league-shot-placement-trainer') {
    return '6 Goal Zones · Reaction';
  }

  if (tool.id === 'brawl-stars-trophy-planner') {
    return 'Trophies · Win Rate';
  }

  if (tool.id === 'brawl-stars-brawler-counter-picker') {
    return '36 Brawlers · Counters';
  }

  if (tool.id === 'brawl-stars-team-builder') {
    return '3v3 Trio · Synergy';
  }

  if (tool.id === 'brawl-stars-upgrade-calculator') {
    return 'Power 1–11 · Costs';
  }

  if (tool.id === 'brawl-stars-mastery-calculator') {
    return 'Bronze I–Gold III';
  }

  if (tool.id === 'brawl-stars-random-brawler-generator') {
    return '36 Brawlers · Challenges';
  }

  if (tool.id === 'brawl-stars-brawler-comparison') {
    return '36 Brawlers · Side-by-Side';
  }

  if (tool.id === 'brawl-stars-gem-calculator') {
    return 'Pass · Hypercharges · Value';
  }

  if (tool.id === 'brawl-stars-hypercharge-planner') {
    return '5,000 Coins · Power 11';
  }

  if (tool.id === 'brawl-stars-win-streak-calculator') {
    return '+5 Trophies · Streaks';
  }

  if (tool.gameId === 'brawl-stars') {
    return '100% Client-Side';
  }

  if (tool.gameId === 'rocket-league') {
    return '100% Client-Side';
  }

  if (tool.gameId === 'general') {
    if (tool.id.includes('dice')) return 'Polyhedral PRNG';
    if (tool.id.includes('wheel')) return 'Deceleration Inertia';
    if (tool.id.includes('bracket')) return 'Single Elimination';
    if (tool.id.includes('latency') || tool.id.includes('ping')) return 'Local RTT Buffer';
    if (tool.id.includes('aspect')) return 'Viewport Scaler';
    return 'Browser Native';
  }

  if (tool.gameId === 'league-of-legends') {
    if (tool.id === 'lol-rp-to-usd-converter') return '6 NA Bundles · 19 Aug 2022';
    if (tool.id === 'lol-lp-calculator') return 'Season 3 2026 · 10 Tiers';
    if (tool.id === 'lol-rank-decay-calculator') return 'Diamond −50 · Apex −75 LP/d';
    if (tool.id === 'lol-champion-mastery-calculator') return 'Patch 14.10+ · Uncapped MP';
    if (tool.id === 'lol-account-level-calculator') return '39,936 XP · Road to Ranked';
    if (tool.id === 'lol-ability-haste-calculator') return 'Cap 500 AH · §11 Summoners';
    if (tool.id === 'lol-damage-calculator') return 'Pen Order · Negative R · EHP';
    if (tool.id === 'lol-movement-speed-calculator') return 'Soft Caps 415 / 490 · <220';
    if (tool.id === 'lol-objective-timer') return 'Season 16 · Baron 20:00';
    if (tool.id === 'lol-jungle-timer') return '26.1 Spawns · Smite 600–1400';
    if (tool.id === 'lol-summoner-spell-timer') return '5 Enemy Slots · DD 26.23';
    if (tool.id === 'lol-blue-essence-planner') return 'Patch 25.05+ · 40% / 60% Shards';
    if (tool.id === 'lol-battle-pass-planner') return 'Per-Act · 48+8 Milestones';
    if (tool.id === 'lol-hextech-chest-simulator') return 'Published Odds (Mar 2026)';
    if (tool.id === 'lol-cs-calculator') return 'Season 16 · Spawned & §17 Gold';
    if (tool.id === 'lol-win-rate-calculator') return 'Win Streak · KDA · KP%';
    if (tool.id === 'lol-role-quest-calculator') return 'Season 16 · 5 Role Quests';
    if (tool.id === 'lol-honor-calculator') return 'Patch 25.04 · 1.2k Pts/Chest';
    if (tool.id === 'lol-dodge-penalty-checker') return 'Rolling 24h · Cap −100 LP';
    if (tool.id === 'lol-random-champion-generator') return 'Role & Difficulty · Bench 5';
    if (tool.id === 'lol-champion-quiz') return 'Archetype Matching · Top 3';
    if (tool.id === 'lol-name-generator') return '6 Styles · Plain Char Count';
    return 'LoL Suite · Live Engine';
  }

  if (tool.gameId === 'valorant') {
    if (tool.id === 'valorant-vp-to-usd-converter') {
      return '6 Packs · Night Market §16';
    }
    if (tool.id === 'valorant-rr-calculator') {
      return '9 Ranks · 25 Tiers · 5 Regions';
    }
    if (tool.id === 'valorant-account-level-calculator') {
      return '5,000 AP/Lv · 95k to Lv 20';
    }
    if (tool.id === 'valorant-sensitivity-converter') {
      return 'Yaw 0.07 / 0.022 / 0.0066';
    }
    if (tool.id === 'valorant-edpi-calculator') {
      return '0.07 Yaw · eDPI & cm/360';
    }
    if (tool.id === 'valorant-crosshair-builder') {
      return 'Live Canvas · P/A/S Import Codec';
    }
    if (tool.id === 'valorant-economy-planner') {
      return 'Patch 13.11 · 5-Player Sim';
    }
    if (tool.id === 'valorant-spike-timer') {
      return '45s Live · 3.5s Half-Defuse';
    }
    if (tool.id === 'valorant-ultimate-point-tracker') {
      return 'Patch 13.11 · 30 Agents (7–9 Pts)';
    }
    if (tool.id === 'valorant-battle-pass-planner') {
      return 'Tiers 1–55 · 980k / 1.16M XP';
    }
    if (tool.id === 'valorant-radianite-planner') {
      return '20/40/80 RP Solver · §1 VP';
    }
    if (tool.id === 'valorant-kingdom-credits-planner') {
      return '10k Cap · 600 KC Checkpoints';
    }
    if (tool.id === 'valorant-damage-calculator') {
      return '66%/100% Absorb · 4-Shield Sim';
    }
    if (tool.id === 'valorant-win-rate-calculator') {
      return 'Win Streak · KDA · KP% · HS%';
    }
    if (tool.id === 'valorant-random-agent-generator') {
      return '30 §15 Agents · Roll 1 or 5';
    }
    if (tool.id === 'valorant-agent-quiz') {
      return '9 Archetypes · Top 3 Match';
    }
    if (tool.id === 'valorant-name-generator') {
      return '6 Styles · Plain Char Count';
    }
    return 'Valorant Suite · Live Engine';
  }

  return 'Client-Side Instant';
}

export default function ToolCard({ tool, onSelectTool }: ToolCardProps) {
  const game = getGameById(tool.gameId);
  const category = getCategoryById(tool.categoryId);
  const statusBadge = getStatusBadge(tool);
  const technicalMetadata = getTechnicalMetadata(tool);

  const creatorTool = isCreatorTool(tool);

  // Compact icon rendering — Creator Tools use a plain tool-specific icon (never a Minecraft logo)
  const renderIcon = () => {
    if (creatorTool) {
      return <CreatorToolIcon iconName={tool.icon} className="w-3.5 h-3.5 text-[var(--primary-light)]" />;
    }
    return getGameIcon(tool.gameId, 'w-3.5 h-3.5');
  };

  return (
    <a
      href={`/tools/${tool.slug}`}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
          e.preventDefault();
          onSelectTool(tool.slug);
        }
      }}
      className="group relative bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)] rounded-[var(--radius)] p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between h-full min-h-[210px] hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.35)] block text-left no-underline overflow-hidden"
    >
      {/* Brand signature top edge — lights up violet→cyan on hover */}
      <span className="brand-edge" aria-hidden="true" />
      <div>
        {/* 1. Small Game / Category Label & 2. Optional Status Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs text-[var(--muted)] min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center flex-shrink-0 group-hover:border-[var(--primary)] group-hover:shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all duration-200">
              {renderIcon()}
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[rgba(139,92,246,0.15)] text-[var(--primary-light)] font-semibold text-[11px] truncate">
              {tool.gameId === 'creator-tools' ? 'Creator Tools' : (game?.shortName || game?.name || 'Gaming')}
            </span>
            <span className="text-[var(--muted)]">·</span>
            <span className="text-[var(--muted)] text-[11px] truncate">
              {category?.name || 'Utility'}
            </span>
          </div>

          {statusBadge && (
            <span className={`text-[10px] font-semibold tracking-wider font-mono px-2 py-0.5 rounded-full border flex-shrink-0 ${getBadgeStyles(statusBadge)}`}>
              {statusBadge}
            </span>
          )}
        </div>

        {/* 3. Tool Name */}
        <h3 className="text-[15px] font-bold text-[var(--text)] group-hover:text-[var(--primary-light)] transition-colors line-clamp-1 mb-2 tracking-tight">
          {tool.name}
        </h3>

        {/* 4. Short 1-2 Line Description */}
        <p className="text-xs text-[var(--text-soft)] line-clamp-2 leading-relaxed mb-4">
          {tool.shortDescription}
        </p>
      </div>

      {/* 5. Small Technical Metadata & 6. Clear Open Tool CTA */}
      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs mt-auto">
        <span className="text-[var(--muted)] text-[11px] font-mono flex items-center gap-1 truncate max-w-[55%]">
          {technicalMetadata}
        </span>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary-light)] group-hover:text-[var(--accent)] transition-colors flex-shrink-0">
          <span>Open Tool</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </span>
      </div>
    </a>
  );
}
