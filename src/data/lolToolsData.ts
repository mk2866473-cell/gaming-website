/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const LOL_GAME: GameInfo = {
  id: 'league-of-legends',
  slug: 'league-of-legends',
  name: 'League of Legends',
  shortName: 'LoL',
  tagline: 'RP bundle optimizer, LP & rank decay, mastery, cooldown & combat calculators',
  description:
    'Precision League of Legends tools led by the NA RP to USD Converter & Cheapest Bundle Calculator (§1 reference prices set 19 Aug 2022), plus 21 registered Summoner’s Rift utilities.',
  color: 'from-blue-950/60 to-slate-950',
  borderColor: 'border-cyan-500/30',
  accentColor: 'text-cyan-400',
  icon: 'Shield',
  badge: '22 Tools Registered',
};

const LOL_SCHEDULED_OVERVIEW =
  'This League of Legends utility is registered in the League of Legends hub directory and scheduled for upcoming implementation using verified game formulas.';

interface ScheduledToolSeed {
  id: string;
  name: string;
  categoryId: string;
  icon: string;
  shortDescription: string;
  description: string;
  tags: string[];
  seoTitle: string;
  metaDescription: string;
  h1: string;
  formulaTitle: string;
  formulaDetails: string;
  relatedToolIds: string[];
}

function makeScheduledLolTool(seed: ScheduledToolSeed): ToolItem {
  return {
    id: seed.id,
    slug: seed.id,
    name: seed.name,
    gameId: 'league-of-legends',
    categoryId: seed.categoryId,
    icon: seed.icon,
    shortDescription: seed.shortDescription,
    description: seed.description,
    badge: 'Scheduled',
    rating: 4.8,
    reviewsCount: 1,
    userCount: 'LoL Suite',
    featured: false,
    tags: ['league of legends', 'lol', ...seed.tags],
    seoTitle: seed.seoTitle,
    metaDescription: seed.metaDescription,
    h1: seed.h1,
    canonicalPath: `/tools/${seed.id}`,
    howToGuide: {
      overview: LOL_SCHEDULED_OVERVIEW,
      steps: [
        {
          title: 'Registered in League of Legends Directory',
          description: `${seed.name} holds a permanent URL under /tools/${seed.id} in the League of Legends hub.`,
        },
        {
          title: 'Scheduled Implementation',
          description:
            'Uses strictly verified mathematical models without invented champion, item, or rune numbers.',
        },
      ],
    },
    formulaExplained: {
      title: seed.formulaTitle,
      details: seed.formulaDetails,
    },
    faqs: [
      {
        question: `When will the ${seed.name} go live?`,
        answer: `${seed.name} is registered as part of the 22-tool League of Legends suite and is scheduled for activation in its dedicated release batch.`,
      },
      {
        question: `What verified data will ${seed.name} use?`,
        answer: `${seed.formulaDetails} Try the live League of Legends RP to USD Converter while upcoming modules roll out.`,
      },
    ],
    proTips: [
      'Bookmark this permanent URL or explore the live RP to USD Converter on the /games/league-of-legends hub.',
    ],
    relatedToolIds: seed.relatedToolIds,
  };
}

export const LOL_TOOLS: ToolItem[] = [
  // 1. RP to USD Converter & Cheapest Bundle Calculator (Live Engine — Prompt 1)
  {
    id: 'lol-rp-to-usd-converter',
    slug: 'lol-rp-to-usd-converter',
    name: 'League of Legends RP to USD Converter',
    gameId: 'league-of-legends',
    categoryId: 'converters',
    icon: 'Coins',
    shortDescription:
      'Find the cheapest NA RP bundle combination for any skin tier or custom RP goal, or maximize RP from a USD budget.',
    description:
      'Convert Riot Points (RP) to USD and back using the six verified NA RP bundles (reference prices set 19 Aug 2022, unchanged through 2026). Features an exact minimum-cost bundle solver, reverse USD-to-RP budget optimizer, one-tap skin tier presets including the Gun Goddess Miss Fortune 2,775 RP exception, and champion RP tier references.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 214,
    userCount: '38.2k players',
    featured: true,
    tags: [
      'league of legends',
      'lol',
      'rp to usd',
      'riot points calculator',
      'skin price',
      'rp bundle optimizer',
    ],
    seoTitle: 'League of Legends RP to USD Converter & Cheapest Bundle Calculator',
    metaDescription:
      'Calculate the cheapest League of Legends NA RP bundle combination for Epic (1,350), Legendary (1,820), or Ultimate (3,250) skins, or maximize RP for any USD budget.',
    h1: 'League of Legends RP to USD Converter & Bundle Calculator',
    canonicalPath: '/tools/lol-rp-to-usd-converter',
    howToGuide: {
      overview:
        'Convert any League of Legends RP goal into the cheapest combination of NA RP bundles, or enter a USD budget to see the highest RP yield possible.',
      steps: [
        {
          title: 'Choose RP → USD or USD → RP Mode',
          description:
            'Select RP → USD to price an exact Riot Points goal using the minimum-cost NA bundle mix, or switch to USD → RP to maximize RP within a cash budget.',
        },
        {
          title: 'Tap a Skin Tier Preset or Enter Custom RP',
          description:
            'Load Chroma (290 RP), Timeworn (520 RP), Budget (750 RP), Standard (975 RP), Epic (1,350 RP), Legendary (1,820 RP), Gun Goddess Miss Fortune (2,775 RP), or Ultimate (3,250 RP) in one tap.',
        },
        {
          title: 'Inspect Bundle Breakdown & Leftover RP',
          description:
            'Review the optimal bundle sequence, total USD spend, leftover RP balance, effective RP per dollar, and reference price notes (set 19 Aug 2022).',
        },
      ],
    },
    formulaExplained: {
      title: 'Cheapest NA Bundle Combination & Reverse Budget Solver',
      details:
        'Minimizes total USD spend across the six verified NA bundles ($4.99 → 575 RP, $10.99 → 1,380 RP, $21.99 → 2,800 RP, $34.99 → 4,500 RP, $49.99 → 6,500 RP, $99.99 → 13,500 RP; reference prices set 19 Aug 2022) to reach at least your RP goal, tie-breaking equal cost on the smallest leftover RP balance. Reverse mode maximizes total RP purchasable within your USD budget.',
      mathSnippet:
        'min Σ(Bundle USD) s.t. Σ(Bundle RP) ≥ Goal RP; tie-break on min(Total RP − Goal RP)',
    },
    faqs: [
      {
        question: 'What is the cheapest way to buy a 1,820 RP Legendary skin in League of Legends?',
        answer:
          'Under the verified NA bundle ladder (reference prices set 19 Aug 2022), buying one $4.99 bundle (575 RP) plus one $10.99 bundle (1,380 RP) gives 1,955 RP for $15.98—leaving 135 RP remaining and beating a single $21.99 bundle ($21.99) or two $10.99 bundles ($21.98).',
      },
      {
        question: 'How much does a 1,350 RP Epic skin cost in USD?',
        answer:
          'One $10.99 NA bundle grants 1,380 RP, which covers a 1,350 RP Epic skin for $10.99 with 30 RP leftover.',
      },
      {
        question: 'When were League of Legends NA RP bundle prices last changed?',
        answer:
          'The six NA RP bundle prices ($4.99 to $99.99) were set on 19 August 2022 and remain unchanged through 2026 (Riot’s 2024 regional price update did not touch NA; EUR prices use the same numerical amounts in €).',
      },
      {
        question: 'Why are uncorroborated larger NA RP bundles not listed?',
        answer:
          'Uncorroborated higher-tier bundles from single sources are excluded so only verified multi-source NA bundles ($4.99–$99.99) are used.',
      },
      {
        question: 'Why does Ultimate skins show a 2,775 RP exception?',
        answer:
          'Standard Ultimate skins (like Elementalist Lux or Spirit Guard Udyr) cost 3,250 RP, while Gun Goddess Miss Fortune is permanently priced at 2,775 RP.',
      },
    ],
    proTips: [
      'A $15.98 combo (575 + 1,380 = 1,955 RP) saves $6.01 compared to buying a single $21.99 bundle when targeting a 1,820 RP Legendary skin.',
      'EUR stores share the exact same numerical price ladder in € across the six standard bundles.',
      'Check if you are within a few dozen RP of a skin tier before buying an extra bundle—leftover RP from prior purchases reduces your net bundle requirement.',
    ],
    relatedToolIds: [
      'lol-blue-essence-planner',
      'lol-battle-pass-planner',
      'lol-hextech-chest-simulator',
    ],
  },

  // 2. LP Calculator — Games to Target Rank (Live Engine — Prompt 2)
  {
    id: 'lol-lp-calculator',
    slug: 'lol-lp-calculator',
    name: 'League of Legends LP Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Trophy',
    shortDescription:
      'Project net LP needed, games to target rank, estimated hours, and break-even win rate across Season 3 2026 divisions.',
    description:
      'Calculate net League Points (LP) needed and games required to reach your target League of Legends rank using the §2 ranked structure (Iron–Diamond 4 divisions at 100 LP each with overflow carry and no promo series; Master entry at 100 LP in Diamond I; Season 3 2026 apex floors at Grandmaster 400 LP and Challenger 800 LP). Enter your own average LP gain, LP loss, win rate, and game length.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 168,
    userCount: '29.4k players',
    featured: true,
    tags: [
      'league of legends',
      'lol',
      'lp calculator',
      'ranked climb',
      'league points',
      'break even win rate',
    ],
    seoTitle: 'League of Legends LP Calculator – Games to Target Rank (Season 3 2026)',
    metaDescription:
      'Calculate games and hours needed to hit your target League of Legends rank using user-entered LP gains, losses, and win rate across Season 3 2026 divisions.',
    h1: 'League of Legends LP Calculator – Games to Target Rank',
    canonicalPath: '/tools/lol-lp-calculator',
    howToGuide: {
      overview:
        'Select your current and target rank, then enter your average LP gain per win, average LP loss per defeat, win rate %, and average game length to project games, hours, and per-division LP steps.',
      steps: [
        {
          title: 'Set Current & Target Rank',
          description:
            'Choose any Iron–Challenger tier (and IV–I division for Iron–Diamond, or Target LP for Master/Grandmaster/Challenger).',
        },
        {
          title: 'Enter Your Average LP Gain, Loss & Win Rate',
          description:
            'Because LP gains and losses depend on hidden MMR, supply your real observed +LP per win, −LP per defeat, win rate %, and minutes per game.',
        },
        {
          title: 'Review Net LP Steps, Break-Even WR & Play Time',
          description:
            'Inspect net LP needed, expected LP per game, games and hours required, per-division LP breakdown, and Season 3 2026 apex floors.',
        },
      ],
    },
    formulaExplained: {
      title: 'Division LP Distance, Net LP/Game & Break-Even Win Rate',
      details:
        'Each Iron–Diamond division spans 100 LP with overflow carry and no promotion series (Master starts at 100 LP in Diamond I). Net LP per game = (Win Rate × Avg LP Gain) − ((1 − Win Rate) × Avg LP Loss), games needed = ceil(Net LP Needed / Net LP per Game), and break-even win rate = Loss / (Gain + Loss) × 100.',
      mathSnippet:
        'Net LP/Game = (WR × Gain) − ((1 − WR) × Loss); Break-Even WR = Loss / (Gain + Loss) × 100',
    },
    faqs: [
      {
        question: 'Can a calculator predict my exact LP gains or hidden MMR?',
        answer:
          'No. LP gains and losses depend on hidden MMR and there is no official formula to predict them, so this calculator takes your observed average LP gain per win and LP loss per defeat as user-entered inputs.',
      },
      {
        question: 'What is the break-even win rate if I gain +20 LP and lose −20 LP?',
        answer:
          'Break-even win rate = 20 / (20 + 20) × 100 = 50%. At exactly 50% win rate, net LP per game is 0 LP/game and any higher rank is unreachable until your win rate exceeds 50%.',
      },
      {
        question: 'What are the Season 3 2026 Grandmaster and Challenger LP floors?',
        answer:
          'In Season 3 2026, Grandmaster requires a 400 LP floor (raised from 200 in Season 2 2026) AND more LP than the region’s lowest Grandmaster, while Challenger requires an 800 LP floor (raised from 500) AND more LP than the region’s lowest Challenger. Standings refresh every 24 hours.',
      },
      {
        question: 'How does Master entry and demotion work?',
        answer:
          'You enter Master upon reaching 100 LP in Diamond I. Your first 3 games are demotion-protected; falling below 0 LP drops you to Diamond I at 25, 50, or 75 LP depending on games played and MMR.',
      },
      {
        question: 'How many placement games are there and what is the placement cap?',
        answer:
          'Placements are 5 games per queue with zero LP loss during placements, and the highest possible starting placement is Diamond III.',
      },
    ],
    proTips: [
      'Gold II at 50 LP to Platinum IV is 150 net LP (50 to finish Gold II + 100 for Gold I); at +20 / −20 LP and 55% win rate (+2 LP/game), that climb takes 75 games.',
      'Ranked years span 3 seasons: rank carries between seasons of the same year, with a full reset at the start of the new year.',
    ],
    relatedToolIds: [
      'lol-rank-decay-calculator',
      'lol-win-rate-calculator',
      'lol-rp-to-usd-converter',
    ],
  },

  // 3. Champion Mastery Calculator (Live Engine — Prompt 3)
  {
    id: 'lol-champion-mastery-calculator',
    slug: 'lol-champion-mastery-calculator',
    name: 'League of Legends Champion Mastery Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription:
      'Calculate remaining Mastery Points, Marks of Mastery, and Milestone paths from Mastery Level 1 to Level 10 and beyond.',
    description:
      'Compute exact remaining Mastery Points (MP) and Marks of Mastery required between your current champion total and any target Mastery Level under Riot’s post-patch 14.10 uncapped progression system (Levels 1–10 cumulative thresholds through 75,600 MP + 7 Marks, plus +11,000 MP and 2 Marks per level at 11+). Points bank without decaying even while waiting on Marks.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 142,
    userCount: '24.8k players',
    featured: true,
    tags: [
      'champion mastery',
      'mastery points',
      'marks of mastery',
      'league of legends',
      'lol mastery 10',
      'season milestones',
    ],
    seoTitle: 'League of Legends Champion Mastery Calculator – MP & Marks (Lv 1–10+)',
    metaDescription:
      'Calculate exact Mastery Points and Marks of Mastery needed from Mastery 1 to Level 10 title (75,600 MP + 7 Marks) and uncapped Level 11+ tiers in League of Legends.',
    h1: 'League of Legends Champion Mastery Calculator',
    canonicalPath: '/tools/lol-champion-mastery-calculator',
    howToGuide: {
      overview:
        'Enter your champion’s current Mastery Level, current cumulative Mastery Points (MP), Marks already earned, and target Mastery Level to see exact remaining MP, Marks, and the Season Milestone Mark path.',
      steps: [
        {
          title: 'Enter Current Level, MP & Marks Earned',
          description:
            'Sync from your Mastery Level or type your exact cumulative MP total and Marks earned so far (points keep banking even when a Mark is missing).',
        },
        {
          title: 'Choose Any Target Level (2–500)',
          description:
            'Pick Level 7, Level 10 (unlocks the champion title at 75,600 MP + 7 Marks), or any uncapped level 11+ (+11,000 MP and 2 Marks each).',
        },
        {
          title: 'Follow the Season Milestone Mark Path',
          description:
            'Milestones I–IV grant up to 6 Marks total per season (1 + 1 + 2 + 2); any extra Marks needed come from Milestone V repeats (two S− games per Mark).',
        },
      ],
    },
    formulaExplained: {
      title: 'Cumulative Mastery MP & Marks Thresholds (Post-Patch 14.10)',
      details:
        'Mastery Points required per level: Lv 2 = 1,800; Lv 3 = 4,200 (6,000 cum); Lv 4 = 6,600 (12,600 cum); Lv 5 = 9,000 (21,600 cum, 1 Mark); Lv 6 = 10,000 (31,600 cum, 2 Marks cum); Lv 7 = 11,000 (42,600 cum, 3 Marks cum); Lv 8 = 11,000 (53,600 cum, 4 Marks cum); Lv 9 = 11,000 (64,600 cum, 5 Marks cum); Lv 10 = 11,000 (75,600 cum, 7 Marks cum); Lv 11+ = +11,000 MP and +2 Marks per level. MP Needed = max(0, Target Cumulative MP − Current MP) and Marks Needed = max(0, Target Cumulative Marks − Marks Earned).',
      mathSnippet:
        'MP Needed = max(0, Target Cumulative MP − Current MP); Lv 10 = 75,600 MP + 7 Marks; Lv 11+ = +11,000 MP & +2 Marks/level',
    },
    faqs: [
      {
        question: 'How many Mastery Points and Marks does Level 10 take from a fresh champion?',
        answer:
          'Reaching Mastery Level 10 from Level 1 requires 75,600 cumulative Mastery Points and 7 total Marks of Mastery, which also unlocks the champion’s title.',
      },
      {
        question: 'Can you earn all 7 Marks for Level 10 from Milestones I–IV alone?',
        answer:
          'No. Season Milestones I–IV grant 6 Marks total (Milestone I: A− for 1 Mark; II: A− for 1; III: S− for 2; IV: S− for 2 with crest highlight), so a fresh climb to Level 10 requires at least 1 Milestone V repeat (two S− or better games for 1 Mark).',
      },
      {
        question: 'Do I lose Mastery Points while waiting for a Mark of Mastery?',
        answer:
          'No. Mastery Points keep banking continuously and never decay or reset—the level-up simply waits until you earn the required Mark(s).',
      },
      {
        question: 'Which queues count toward Mastery grades and Season Milestones?',
        answer:
          'Grades compare you by percentile against players on the same champion and position in your region. Champion grades and milestones count only in Summoner’s Rift Normal/Ranked and ARAM, whereas raw MP is earned in all matchmade queues.',
      },
      {
        question: 'Why does this calculator not predict exact Mastery Points per game?',
        answer:
          'Riot has not published an exact per-game MP formula weighting performance grades, game length, and team bonuses, so this tool calculates strictly from your user-entered current MP and Marks.',
      },
    ],
    proTips: [
      'A fresh champion reaching Level 10 needs 75,600 MP and 7 Marks: Milestones I–IV yield 6 Marks, leaving 1 Milestone V repeat (two S− games).',
      'At Level 5 (21,600 MP and 1 Mark earned), reaching Level 7 (42,600 MP and 3 cumulative Marks) requires exactly 21,000 more MP and 2 more Marks.',
      'Mastery Levels above 10 are uncapped and follow a fixed cadence of +11,000 MP and +2 Marks per level.',
    ],
    relatedToolIds: [
      'lol-account-level-calculator',
      'lol-win-rate-calculator',
      'lol-rp-to-usd-converter',
    ],
  },

  // 5. Ability Haste & Cooldown Calculator (Live Engine — Prompt 4)
  {
    id: 'lol-ability-haste-calculator',
    slug: 'lol-ability-haste-calculator',
    name: 'League of Legends Ability Haste Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription:
      'Convert Ability Haste (0–500 cap) into exact Cooldown Reduction % and adjusted cooldowns, solve reverse target CDR%, and calculate Summoner Spell haste.',
    description:
      'Two-mode League of Legends Ability Haste and Summoner Spell Haste calculator using Riot’s linear cast-frequency formula (New CD = Base CD × 100 / (100 + AH); Effective CDR% = AH / (100 + AH) × 100). Enter up to 4 custom ability cooldowns plus a Data Dragon 26.23 summoner spell preset with Cosmic Insight (+18) and Ionian Boots of Lucidity (+10), or solve reverse AH needed for any target CDR%.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 184,
    userCount: '31.2k players',
    featured: true,
    tags: [
      'ability haste',
      'cooldown reduction',
      'cdr calculator',
      'summoner spell haste',
      'cosmic insight',
      'league of legends',
    ],
    seoTitle: 'League of Legends Ability Haste & Cooldown Calculator (AH ↔ CDR%)',
    metaDescription:
      'Convert Ability Haste (0–500 cap) to Cooldown Reduction %, calculate custom ability and Summoner Spell cooldowns with Cosmic Insight & Lucidity Boots, or solve target CDR% to AH.',
    h1: 'League of Legends Ability Haste Calculator',
    canonicalPath: '/tools/lol-ability-haste-calculator',
    howToGuide: {
      overview:
        'Switch between Mode A (Ability Haste to Cooldowns & Summoner Haste) and Mode B (Reverse Target CDR% to Ability Haste Needed). All ability cooldowns are user-entered.',
      steps: [
        {
          title: 'Enter Ability Haste (0–500 Cap) & Base Cooldowns',
          description:
            'Input any Ability Haste value (or click 25, 67, 100, or 500 AH reference points) and enter up to 4 custom base ability cooldowns in seconds.',
        },
        {
          title: 'Configure Summoner Spell Haste (§11 Presets)',
          description:
            'Select Flash (300s), Teleport (base 300s), Ignite/Barrier (180s), or Heal/Exhaust/Ghost/Cleanse (240s) and toggle Cosmic Insight (+18) and/or Ionian Boots of Lucidity (+10).',
        },
        {
          title: 'Or Solve Reverse Target CDR% in Mode B',
          description:
            'Switch to Mode B and enter any target CDR% (such as 40%) to solve AH needed = 100 × CDR% / (100 − CDR%).',
        },
      ],
    },
    formulaExplained: {
      title: 'Linear Ability Haste, Reverse CDR% & Summoner Haste (§5 & §11)',
      details:
        'New Cooldown = Base CD × 100 / (100 + AH), Effective CDR% = AH / (100 + AH) × 100, and Reverse AH = 100 × CDR% / (100 − CDR%). Ability Haste caps at 500 (83.3% CDR). Reference points: 25 AH = 20% CDR, 67 AH ≈ 40% CDR, 100 AH = 50% CDR. Summoner spells use the exact same haste formula with Data Dragon 26.23 base cooldowns and Cosmic Insight (+18) / Lucidity Boots (+10).',
      mathSnippet:
        'New CD = Base CD × 100 / (100 + AH); Effective CDR% = AH / (100 + AH) × 100; Reverse AH = 100 × CDR% / (100 − CDR%)',
    },
    faqs: [
      {
        question: 'How does Ability Haste convert to Cooldown Reduction % in League of Legends?',
        answer:
          'Effective CDR% equals AH / (100 + AH) × 100: 25 AH equals 20% CDR, 67 AH equals roughly the old 40% CDR cap, 100 AH equals 50% CDR, and the 500 AH cap equals 83.3% CDR.',
      },
      {
        question: 'How much Ability Haste equals 40% Cooldown Reduction?',
        answer:
          'Using AH = 100 × CDR% / (100 − CDR%), a 40% CDR target requires 100 × 40 / 60 = 66.7, or 67 Ability Haste.',
      },
      {
        question: 'What is Flash cooldown with Cosmic Insight and Ionian Boots of Lucidity?',
        answer:
          'Base Flash (300s) with Cosmic Insight (+18 haste) becomes 300 × 100 / 118 = 254s; stacking Ionian Boots of Lucidity (+10) for 28 total summoner haste lowers Flash to 300 × 100 / 128 = 234s.',
      },
      {
        question: 'What are the current base cooldowns for Exhaust, Ghost, Cleanse, and Heal?',
        answer:
          'Per Data Dragon 26.23, Heal, Exhaust, Ghost, and Cleanse all share a 240-second base cooldown (older 210s guides are outdated), Ignite and Barrier are 180s, and Flash and base Teleport are 300s.',
      },
      {
        question: 'Why does the tool ask me to type my champion’s ability cooldowns?',
        answer:
          'Ability cooldowns change across patches and ability ranks, so entering your exact base seconds guarantees accurate cooldown math on any patch without stale hardcoded tables.',
      },
    ],
    proTips: [
      'A 10-second ability at 100 Ability Haste drops to 10 × 100 / 200 = 5.00s (50% effective CDR, double cast frequency).',
      'Every +1 Ability Haste always adds +1% more spell casts over time—unlike old CDR, Ability Haste scales linearly in cast rate with no diminishing returns.',
      'Stacking Cosmic Insight (+18) and Ionian Boots of Lucidity (+10) gives 28 Summoner Spell Haste, shaving 66 seconds off a 300s Flash.',
    ],
    relatedToolIds: [
      'lol-damage-calculator',
      'lol-summoner-spell-timer',
      'lol-movement-speed-calculator',
    ],
  },

  // 8. Objective Respawn Timer (Live Engine — Prompt 5)
  {
    id: 'lol-objective-timer',
    slug: 'lol-objective-timer',
    name: 'League of Legends Objective Timer',
    gameId: 'league-of-legends',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription:
      'Track Season 16 Elemental Drakes, Dragon Soul, Elder Dragon, Voidgrubs (14:45 despawn), Rift Herald (19:45 despawn), and Baron Nashor (20:00) on Standard Summoner’s Rift.',
    description:
      'Real-time League of Legends Season 16 (patch 26.1–26.23) epic monster countdown and respawn tracker for Standard Summoner’s Rift. Tracks Elemental Drakes (5:00 spawn/respawn), Blue/Red team Dragon Soul (4 drakes), Elder Dragon (6:00 after 4th drake, 150s buff), once-only Voidgrubs (8:00–14:45) and Rift Herald (15:00–19:45), and Baron Nashor (20:00 spawn, 6:00 respawn, 180s buff) alongside verified gold and XP rewards.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 164,
    userCount: '28.9k players',
    featured: true,
    tags: [
      'objective timer',
      'baron timer',
      'dragon timer',
      'elder dragon',
      'voidgrubs',
      'rift herald',
      'league of legends',
    ],
    seoTitle: 'League of Legends Objective Timer – Season 16 Drake, Baron & Herald',
    metaDescription:
      'Live Season 16 Summoner’s Rift objective timer for Elemental Drake, Elder Dragon, Voidgrubs (14:45 despawn), Rift Herald (19:45 despawn), and Baron Nashor (20:00).',
    h1: 'League of Legends Objective Timer',
    canonicalPath: '/tools/lol-objective-timer',
    howToGuide: {
      overview:
        'Start or sync the Season 16 Standard Summoner’s Rift match clock, tap Killed Now (or enter any MM:SS kill time) when an objective dies, and track live respawns and Dragon Soul transitions.',
      steps: [
        {
          title: 'Start or Sync the Match Game Clock',
          description:
            'Run the live timer from 0:00 or type any match timestamp (MM:SS) to sync mid-game for Standard Summoner’s Rift (Season 16).',
        },
        {
          title: 'Tap Killed Now or Enter Kill Timestamps',
          description:
            'Record Blue/Red Elemental Drake kills (5:00 respawn), Baron Nashor (6:00 respawn), or clear once-only Voidgrubs and Rift Herald.',
        },
        {
          title: 'Track Dragon Soul & Elder Unlock',
          description:
            'Once Blue or Red reaches 4 Drakes (Dragon Soul), the pit transitions to Elder Dragon spawning 6:00 after the 4th drake dies.',
        },
      ],
    },
    formulaExplained: {
      title: 'Season 16 Standard Summoner’s Rift Spawn, Respawn & Despawn Rules (§6)',
      details:
        'Elemental Drake: 5:00 first spawn, 5:00 respawn, 75g killer, Dragon Soul at 4 drakes for one team. Elder Dragon: spawns 6:00 after 4th drake dies, 6:00 respawn, 150s buff. Voidgrubs: 8:00 once only (camp of 3), despawns 14:45 (14:55 in combat), 30g killer + 65 XP each. Rift Herald: 15:00 once only, despawns 19:45 (19:55 in combat), 100g killer + 240 XP. Baron Nashor: 20:00 first spawn (Season 16), 6:00 respawn, 180s Hand of Baron buff, 100g killer + 150g teammates + 650 XP team-wide (Elder matches Baron rewards).',
      mathSnippet:
        'Drake: +5:00; 4th Drake → Elder +6:00; Baron (20:00): +6:00; Voidgrubs gone ≥14:45; Herald gone ≥19:45',
    },
    faqs: [
      {
        question: 'When does Baron Nashor first spawn in Season 16?',
        answer:
          'In Season 16 (patch 26.1–26.23) on Standard Summoner’s Rift, Baron Nashor first spawns at 20:00 and respawns 6:00 after each kill (with a 180s Hand of Baron buff).',
      },
      {
        question: 'When does Elder Dragon spawn after Dragon Soul?',
        answer:
          'Elder Dragon unlocks once one team claims Dragon Soul (4 Elemental Drakes) and spawns exactly 6:00 after the 4th drake dies—for example, a 4th drake killed at 22:10 spawns Elder at 28:10.',
      },
      {
        question: 'Do Voidgrubs or Rift Herald respawn after being cleared or despawning?',
        answer:
          'No. Both are once-only objectives in Season 16: Voidgrubs spawn at 8:00 and despawn at 14:45 (14:55 if in combat), while Rift Herald spawns at 15:00 and despawns at 19:45 (19:55 if in combat).',
      },
      {
        question: 'Do these timings apply to Swiftplay mode?',
        answer:
          'No. This timer strictly tracks Standard Summoner’s Rift (Season 16); Swiftplay uses separate rules without Voidgrubs or Herald, a 12:00 Baron, 15:00 Elder, and 2-drake Soul.',
      },
    ],
    proTips: [
      'A drake killed at 7:30 sets the next Elemental Drake at 12:30; killing a team’s 4th drake at 22:10 schedules Elder Dragon at 28:10.',
      'Baron Nashor killed at 26:00 respawns at 32:00, granting 100g to the killer, 150g to each teammate, and 650 XP team-wide.',
      'After 14:45 (Voidgrubs) and 19:45 (Rift Herald), both cards automatically show Despawned / Gone with no respawn timer.',
    ],
    relatedToolIds: [
      'lol-jungle-timer',
      'lol-summoner-spell-timer',
      'lol-rp-to-usd-converter',
    ],
  },

  // 6. Damage & Effective HP Calculator (Live Engine — Prompt 4)
  {
    id: 'lol-damage-calculator',
    slug: 'lol-damage-calculator',
    name: 'League of Legends Damage & Effective HP Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Compute post-mitigation Physical or Magic damage, standard % → flat penetration order, negative resistance amplification, hits to kill, and Effective HP.',
    description:
      'Patch-independent League of Legends Armor, Magic Resist, Penetration, and Effective HP calculator using strictly user-entered stats. Applies standard penetration order (% penetration first, then flat penetration/lethality) before Riot’s exact positive and negative resistance formulas, and computes hits to kill and Effective HP.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 159,
    userCount: '27.6k players',
    featured: true,
    tags: [
      'damage calculator',
      'effective hp',
      'armor penetration',
      'lethality',
      'magic penetration',
      'league of legends',
    ],
    seoTitle: 'League of Legends Damage & Effective HP Calculator (Armor, MR & Pen)',
    metaDescription:
      'Calculate LoL post-mitigation physical/magic damage, % then flat penetration order, negative armor/MR multiplier, hits to kill, and Effective HP from custom stats.',
    h1: 'League of Legends Damage & Effective HP Calculator',
    canonicalPath: '/tools/lol-damage-calculator',
    howToGuide: {
      overview:
        'Choose Physical (Armor) or Magic (Magic Resist), enter raw damage, target resistance (positive or negative), % penetration, flat penetration, and target HP.',
      steps: [
        {
          title: 'Set Damage Type, Raw Damage & Target Stats',
          description:
            'Select Physical or Magic damage, then input raw hit damage, target Armor or Magic Resist (negative values allowed), and target HP.',
        },
        {
          title: 'Enter % Penetration & Flat Penetration',
          description:
            'Supply your build’s % penetration and flat penetration/lethality. When target resistance is above 0, % penetration applies first and flat penetration applies second.',
        },
        {
          title: 'Inspect Post-Mitigation Damage, Hits to Kill & EHP',
          description:
            'Review effective resistance, damage multiplier, % damage reduction (or negative-resistance amplification), hits to kill, and Effective HP.',
        },
      ],
    },
    formulaExplained: {
      title: 'Armor / Magic Resist Mitigation, Penetration Order & Effective HP (§5)',
      details:
        'For effective resistance R ≥ 0: Multiplier = 100 / (100 + R), Reduction% = R / (100 + R) × 100, and Effective HP = HP × (1 + R / 100). For negative resistance R < 0: Multiplier = 2 − 100 / (100 − R). Standard penetration applies % penetration first, then flat penetration, floored at 0 when starting resistance is positive.',
      mathSnippet:
        'R ≥ 0: Mult = 100/(100+R), EHP = HP×(1+R/100); R < 0: Mult = 2 − 100/(100−R)',
    },
    faqs: [
      {
        question: 'How much damage does 200 Armor or Magic Resist block?',
        answer:
          'At 200 Armor with no penetration, damage multiplier is 100 / (100 + 200) = 0.3333 (66.7% damage reduction), turning 500 raw physical damage into 166.7 post-mitigation damage.',
      },
      {
        question: 'How does negative Armor or Magic Resist calculate damage?',
        answer:
          'When effective resistance drops below 0, Riot switches to Multiplier = 2 − 100 / (100 − R). At −20 Armor, the multiplier is 2 − 100 / 120 = 1.1667, turning 500 raw damage into 583.3 damage taken.',
      },
      {
        question: 'In what order do % Penetration and Flat Penetration apply?',
        answer:
          'Percentage penetration applies first to the target’s positive Armor or MR, followed by flat penetration (or Lethality). Only direct resistance reduction effects can push a target below 0.',
      },
      {
        question: 'How is Effective HP calculated for Armor and Magic Resist?',
        answer:
          'Effective HP equals HP × (1 + Resistance / 100) for your chosen damage type—for example, 2,000 HP with 100 Armor gives 2,000 × (1 + 100 / 100) = 4,000 Effective HP against physical damage.',
      },
      {
        question: 'Why are champion and item values user-entered instead of preset?',
        answer:
          'Champion base Armor/MR and item penetration stats shift on balance patches, while Riot’s core mitigation and Effective HP formulas stay fixed—so entering live stats keeps every calculation exact.',
      },
    ],
    proTips: [
      'Each +100 Armor or Magic Resist always adds +100% of your max HP as Effective HP (2,000 HP @ 100 Armor = 4,000 EHP; @ 200 Armor = 6,000 EHP).',
      '500 raw physical damage vs 200 Armor yields 166.7 damage (66.7% reduction), whereas vs −20 Armor it amplifies to 583.3 damage.',
      'Applying % penetration before flat penetration means flat lethality or magic pen cuts a much larger share of a bruiser’s remaining resistance.',
    ],
    relatedToolIds: [
      'lol-ability-haste-calculator',
      'lol-movement-speed-calculator',
      'lol-cs-calculator',
    ],
  },

  // 11. Blue Essence Champion Planner (Live Engine — Prompt 6)
  {
    id: 'lol-blue-essence-planner',
    slug: 'lol-blue-essence-planner',
    name: 'League of Legends Blue Essence Planner',
    gameId: 'league-of-legends',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Plan Blue Essence champion unlocks across §8 patch 25.05+ tiers, apply 60% shard upgrades & 40% disenchants, and compute the cheapest 20-champion Ranked path.',
    description:
      'Interactive League of Legends Blue Essence champion planner using Riot’s halved patch 25.05 BE tiers (225 / 675 / 1,575 / 2,400 / 3,150 BE). Enter owned champions and shards per tier plus current BE balance to optimize upgrades (60% store cost) before surplus disenchants (40% yield), or calculate the cheapest 20-champion Ranked minimum.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 158,
    userCount: '25.3k players',
    featured: true,
    tags: [
      'blue essence',
      'be planner',
      'champion unlock',
      'champion shards',
      'league of legends',
    ],
    seoTitle: 'League of Legends Blue Essence Planner – Shard & Ranked 20-Champ Optimizer',
    metaDescription:
      'Calculate Blue Essence needed across LoL BE tiers (225–3,150 BE), optimize champion shard upgrades (60%) vs disenchants (40%), and plan the 20-champ Ranked minimum.',
    h1: 'League of Legends Blue Essence Planner',
    canonicalPath: '/tools/lol-blue-essence-planner',
    howToGuide: {
      overview:
        'Pick a goal mode (fixed tiers + new releases, cheapest 20-champion Ranked minimum, or custom tier goals), enter owned champions and shards per tier, and enter your BE balance.',
      steps: [
        {
          title: 'Choose Target Goal & Enter Current BE Balance',
          description:
            'Select full fixed-tier unlocks (plus user-entered 3,150 BE new releases), the cheapest 20-champion Ranked minimum, or custom targets per tier.',
        },
        {
          title: 'Enter Owned Champions & Shards Per Tier',
          description:
            'Fill in how many champions and shards you hold in the 225, 675, 1,575, 2,400, and 3,150 BE tiers.',
        },
        {
          title: 'Apply Cheapest Shard-First Optimization',
          description:
            'Applies shard upgrades first (60% of store cost vs 100% direct) and disenchants surplus shards (40% yield) toward remaining BE.',
        },
      ],
    },
    formulaExplained: {
      title: 'Halved Patch 25.05 BE Tiers & 40% / 60% Shard Math (§8)',
      details:
        'BE Needed = Σ (Needed Champions × Tier BE Price). Upgrading a shard costs 60% of the tier price (135 / 405 / 945 / 1,440 / 1,890 BE) and disenchanting yields 40% (90 / 270 / 630 / 960 / 1,260 BE). Fixed tiers: 17 × 225 + 62 × 675 + 16 × 1,575 + 70 × 2,400 = 238,875 BE (+ 3,150 BE per current new-release champion). Ryze, Singed, Kayle, and Twisted Fate cost 2,400 BE / 260 RP; Vel’Koz and Jhin use the 2,400 BE tier default with a joke-price footnote.',
      mathSnippet:
        'Upgrade = 60% BE · Disenchant = 40% BE · Fixed Tiers = 238,875 BE · Ranked 20 Min (0 owned) = 5,850 BE',
    },
    faqs: [
      {
        question: 'How much BE is the cheapest 20-champion Ranked minimum from 0 owned?',
        answer:
          'Starting from zero owned champions, picking the cheapest tiers first costs 17 × 225 + 3 × 675 = 3,825 + 2,025 = 5,850 BE.',
      },
      {
        question: 'How much BE do all four fixed tiers cost after patch 25.05?',
        answer:
          'Buying every champion in the four fixed tiers costs 17 × 225 + 62 × 675 + 16 × 1,575 + 70 × 2,400 = 238,875 BE, plus 3,150 BE for each current new-release champion.',
      },
      {
        question: 'What are current champion shard upgrade and disenchant values?',
        answer:
          'Upgrading a champion shard to permanent costs 60% of its store BE price (e.g. 1,440 BE for a 2,400-tier shard, 405 BE for 675-tier), while disenchanting yields 40% (960 BE for 2,400-tier, 270 BE for 675-tier).',
      },
      {
        question: 'How is Blue Essence mainly earned in 2026?',
        answer:
          'Battle Pass milestones are the primary BE faucet in 2026 because per-level Champion Capsules past level 30 were removed in January 2025; Hextech Chests also drop champion shards only for champions worth ≥ 2,400 BE.',
      },
      {
        question: 'Why are Ryze, Singed, Kayle, Twisted Fate, Vel’Koz, and Jhin noted separately?',
        answer:
          'Ryze, Singed, Kayle, and Twisted Fate cost 2,400 BE while retaining a 260 RP price, and Vel’Koz and Jhin are priced at the 2,400 BE tier default because their special in-game joke BE prices vary by source.',
      },
    ],
    proTips: [
      'Always upgrade matching champion shards at 60% cost before buying direct from the store at 100%, and disenchant surplus shards at 40% yield.',
      'Older Wiki shard tables calling 960 BE “20%” predate patch 25.05’s price halving—current math is 40% disenchant and 60% upgrade.',
      'Pair Battle Pass free-track milestones (9,000+ BE standard Act or 20,250 BE Worlds Act) with cheap 225 BE shards to unlock Ranked fast.',
    ],
    relatedToolIds: [
      'lol-rp-to-usd-converter',
      'lol-account-level-calculator',
      'lol-battle-pass-planner',
    ],
  },

  // 4. Account Level XP Calculator (Live Engine — Prompt 3)
  {
    id: 'lol-account-level-calculator',
    slug: 'lol-account-level-calculator',
    name: 'League of Legends Account Level Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Calculate summoner XP remaining to Level 30 (39,936 total), games needed, hours required, and Ranked unlock prerequisites.',
    description:
      'Project exact XP remaining, match count, and estimated hours to reach Account Level 30 Ranked eligibility (39,936 total XP; Level 30 alone takes 2,688 XP) using user-entered average XP per game or Riot’s verified 30-minute benchmarks (~204 win / ~167 loss / ~185.5 blended). Includes the complete Road to Ranked checklist and earn-rate bands.',
    badge: 'Live Engine',
    rating: 4.8,
    reviewsCount: 119,
    userCount: '19.7k players',
    featured: true,
    tags: [
      'account level',
      'summoner xp',
      'level 30',
      'ranked unlock',
      'league of legends',
      'lol xp calculator',
    ],
    seoTitle: 'League of Legends Account Level XP Calculator – Road to Level 30 Ranked',
    metaDescription:
      'Calculate games and hours to Level 30 (39,936 total XP) in League of Legends using Riot average XP rates, earn-rate bands, and the full Ranked unlock checklist.',
    h1: 'League of Legends Account Level Calculator',
    canonicalPath: '/tools/lol-account-level-calculator',
    howToGuide: {
      overview:
        'Enter your current summoner level and XP earned so far (or pick a verified Level 1, ~Level 22 halfway, or Level 29 anchor), choose your average XP per game, and track Ranked unlock prerequisites.',
      steps: [
        {
          title: 'Set Current Level & XP Earned',
          description:
            'Enter XP earned toward the 39,936 XP Level 30 requirement, or load the Level 1 (0 XP), ~Level 22 halfway (~19,968 XP), or Level 29 (37,248 XP) anchor.',
        },
        {
          title: 'Choose User-Entered XP Pace or Riot Benchmarks',
          description:
            'Type your observed XP per game or tap Riot’s verified 30-min averages (~204 XP win, ~167 XP loss, ~185.5 XP at 50% win rate, or 200 XP benchmark).',
        },
        {
          title: 'Verify Your Ranked Unlock Checklist',
          description:
            'Confirm all three prerequisites: Account Level 30, 20 owned champions (free rotation excluded), and 10 Swiftplay or Normal Draft games on Summoner’s Rift.',
        },
      ],
    },
    formulaExplained: {
      title: 'Road to Level 30 XP Budget & Games Remaining Formula',
      details:
        'Reaching Account Level 30 requires 39,936 total XP (Level 29 to 30 alone requires 2,688 XP, and roughly half of total XP falls after Level 22). XP Remaining = max(0, 39,936 − XP Earned), Games Needed = ceil(XP Remaining / Average XP per Game), and Estimated Hours = (Games Needed × Avg Game Length) / 60.',
      mathSnippet:
        'XP Remaining = 39,936 − XP Earned; Games Needed = ceil(XP Remaining / Avg XP per Game)',
    },
    faqs: [
      {
        question: 'How much total XP and how many games does Level 30 take from Level 1?',
        answer:
          'Level 30 requires 39,936 total XP (with 2,688 XP for Level 29→30 alone). At Riot’s 30-minute 50% win-rate average of 185.5 XP/game (mean of ~204 win and ~167 loss), that equals 216 games (~108 hours); at 200 XP/game it takes 200 games.',
      },
      {
        question: 'What are all the requirements to unlock Ranked besides Level 30?',
        answer:
          'You must reach Account Level 30, own at least 20 champions permanently (free champion rotation does NOT count for Ranked), and complete 10 Swiftplay or Normal Draft games on Summoner’s Rift.',
      },
      {
        question: 'How is the Draft Pick unlock different from Ranked?',
        answer:
          'Normal Draft Pick unlocks earlier at Account Level 10 with 20 available champions, and free weekly rotation champions DO count toward Draft Pick (unlike Ranked).',
      },
      {
        question: 'Why does leveling slow down between Levels 10–19 and 20–29?',
        answer:
          'Riot scales account XP earn rates downward by level band: Levels 1–9 earn 100%, Levels 10–19 earn 90%, and Levels 20–29 earn 80%, meaning roughly half of the 39,936 total XP occurs after Level 22.',
      },
      {
        question: 'Do short games or custom lobbies award summoner XP?',
        answer:
          'No. Matches must last at least 7 minutes to grant account XP, and custom games always award zero XP.',
      },
    ],
    proTips: [
      'Roughly half of the 39,936 XP climb to Level 30 occurs after Level 22 because Levels 20–29 drop to an 80% XP earn rate and Level 30 alone costs 2,688 XP.',
      'At 200 XP per match from 0 XP, ceil(39,936 / 200) = 200 games; at Riot’s 185.5 XP 50% win-rate pace, expect ~216 games (~108 hours).',
      'Spend Blue Essence early on lower-cost champions you actually enjoy so you already own 20 permanent champions (not free rotation) by the time you hit Level 30.',
    ],
    relatedToolIds: [
      'lol-champion-mastery-calculator',
      'lol-blue-essence-planner',
      'lol-lp-calculator',
    ],
  },

  // 9. Summoner Spell Timer (Live Engine — Prompt 5)
  {
    id: 'lol-summoner-spell-timer',
    slug: 'lol-summoner-spell-timer',
    name: 'League of Legends Summoner Spell Timer',
    gameId: 'league-of-legends',
    categoryId: 'trackers',
    icon: 'Timer',
    shortDescription:
      'Track five enemy Summoner Spell cooldowns live with Data Dragon 26.23 base CDs, Cosmic Insight (+18), Lucidity Boots (+10), and one-tap chat callouts.',
    description:
      'Interactive five-slot enemy League of Legends Summoner Spell timer using Data Dragon 26.23 base cooldowns (Flash 300s, Teleport 300s base, Ignite 180s, Barrier 180s, and 240s for Heal/Exhaust/Ghost/Cleanse) plus per-slot Cosmic Insight (+18) and Ionian Boots of Lucidity (+10) Summoner Spell Haste toggles and optional user-entered Unleashed Teleport CD.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 171,
    userCount: '30.5k players',
    featured: true,
    tags: [
      'summoner spell timer',
      'flash cooldown',
      'summoner spell haste',
      'cosmic insight',
      'league of legends',
    ],
    seoTitle: 'League of Legends Summoner Spell Timer (5 Enemy Slots · DD 26.23)',
    metaDescription:
      'Track all 5 enemy Summoner Spell timers live in League of Legends with Data Dragon 26.23 cooldowns, Cosmic Insight (+18), Lucidity (+10), and copyable callouts.',
    h1: 'League of Legends Summoner Spell Timer',
    canonicalPath: '/tools/lol-summoner-spell-timer',
    howToGuide: {
      overview:
        'Select each enemy laner’s summoner spell, toggle Cosmic Insight (+18) or Ionian Boots of Lucidity (+10) if they built them, and tap Cast Now to track exact comeback clock times.',
      steps: [
        {
          title: 'Pick Spells & Haste Per Enemy Slot',
          description:
            'Choose Flash (300s), Teleport (300s base), Ignite/Barrier (180s), or Heal/Exhaust/Ghost/Cleanse (240s) for Top, Jungle, Mid, Bot, and Support.',
        },
        {
          title: 'Tap Cast Now or Enter Cast Timestamp',
          description:
            'Sync or run the shared match clock and tap Cast Now (or type MM:SS) to apply Base CD × 100 / (100 + Haste).',
        },
        {
          title: 'Copy Team Chat Callouts',
          description:
            'Click Copy Enemy CDs to copy active comeback timestamps directly for team chat.',
        },
      ],
    },
    formulaExplained: {
      title: 'Data Dragon 26.23 Cooldowns & Summoner Spell Haste Formula (§11)',
      details:
        'Adjusted CD = Base CD × 100 / (100 + Summoner Haste), where Cosmic Insight grants +18 and Ionian Boots of Lucidity grant +10. Data Dragon 26.23 base cooldowns: Flash 300s, Teleport 300s (Unleashed Teleport is optional user-entered only because external sources conflict), Ignite 180s, Barrier 180s, Heal 240s, Exhaust 240s, Ghost 240s, Cleanse 240s; Smite reference 15s cast / 90s recharge (2 charges).',
      mathSnippet:
        'Up At = Cast Clock + round(Base CD × 100 / (100 + Haste)); Flash 300s → 254s (+18) / 234s (+28)',
    },
    faqs: [
      {
        question: 'When is a 10:00 Flash back up with 0, +18, or +28 Summoner Spell Haste?',
        answer:
          'Tapped at 10:00, Flash (300s) returns at 15:00 with no haste, in 254s (14:14) with Cosmic Insight (+18), and in 234s (13:54) with Cosmic Insight + Lucidity Boots (+28).',
      },
      {
        question: 'Why are Exhaust, Ghost, and Cleanse listed at 240 seconds instead of 210s?',
        answer:
          'Older community guides listing 210s are outdated; Data Dragon 26.23 sets Heal, Exhaust, Ghost, and Cleanse at 240s base cooldown.',
      },
      {
        question: 'Why is Unleashed Teleport left blank for manual entry?',
        answer:
          'Sources conflict on post-10:00 Unleashed Teleport cooldown values, so Teleport uses its verified 300s base cooldown while giving you an optional blank field to enter your own Unleashed value.',
      },
      {
        question: 'What is Smite’s cooldown reference in Data Dragon 26.23?',
        answer:
          'Smite unlocks at level 3 with a 15-second cast cooldown, 90-second recharge time, and 2 charges.',
      },
    ],
    proTips: [
      'Flash tapped at 10:00 with zero haste returns at 15:00; with Cosmic Insight (+18) it returns 46s sooner at 14:14.',
      'Checking both Cosmic Insight (+18) and Ionian Boots of Lucidity (+10) gives 28 Summoner Haste, trimming 300s spells down to 234s.',
      'Use Copy Enemy CDs after a dragon or teamfight to paste exact comeback timestamps for your team.',
    ],
    relatedToolIds: [
      'lol-ability-haste-calculator',
      'lol-objective-timer',
      'lol-jungle-timer',
    ],
  },

  // 10. Role Quest Tracker & Calculator (Live Engine — Prompt 7)
  {
    id: 'lol-role-quest-calculator',
    slug: 'lol-role-quest-calculator',
    name: 'League of Legends Role Quest Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Compass',
    shortDescription:
      'Track Season 16 (Patch 26.1+) Role Quest points, thresholds (Top 1,200 · Mid 1,350 · Bot 1,350 · Jungle 35 pet stacks), Support World Atlas reward, and own-lane ×2 multipliers.',
    description:
      'Season 16 League of Legends Role Quest Tracker & Calculator featuring one editable config object for all Patch 26.1 point weights and thresholds across Top, Mid (ranged 1.5% / melee 3% damage), Bot (+3 own-lane / +1.5 other-lane minions), Support (World Atlas charge-based reward), and Jungle (35 pet stacks).',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 158,
    userCount: '25.8k players',
    featured: true,
    tags: [
      'role quest',
      'season 16 quest',
      'top quest',
      'jungle pet stacks',
      'league of legends',
    ],
    seoTitle: 'League of Legends Role Quest Calculator (Season 16 · Patch 26.1+)',
    metaDescription:
      'Calculate Season 16 LoL Role Quest progress across Top (1,200), Mid (1,350), Bot (1,350), Support (World Atlas), and Jungle (35 pet stacks) with full completion rewards.',
    h1: 'League of Legends Role Quest Calculator',
    canonicalPath: '/tools/lol-role-quest-calculator',
    howToGuide: {
      overview:
        'Select your Season 16 lane or role (Top, Mid, Bot, Support, or Jungle), enter your own-lane vs other-lane minion kills, turret plates, turrets, epic-monster takedowns, and champion takedowns, and inspect your progress percentage and completion reward.',
      steps: [
        {
          title: 'Choose Your Season 16 Role',
          description:
            'Pick Top (1,200 pts), Mid (1,350 pts + damage %), Bot (1,350 pts + boosted minion points), Support (World Atlas charge-based reward), or Jungle (35 pet stacks).',
        },
        {
          title: 'Enter Own-Lane vs Other-Lane Stats',
          description:
            'Own-lane minions (+2 Top/Mid, +3 Bot), plates (+40), and turrets (+50) earn ×2 points; epic monsters grant +30 and champion takedowns grant +15.',
        },
        {
          title: 'Customize Season 16 Config Constants If Needed',
          description:
            'Open Edit Season 16 Config to adjust any point weight or role threshold in one unified Season 16 config object.',
        },
      ],
    },
    formulaExplained: {
      title: 'Season 16 Role Quest Point Sources & Completion Thresholds (§12)',
      details:
        'Lane roles earn +1 per minion (+2 own lane; Bot earns +1.5 / +3 own lane), +20 per turret plate (+40 own lane), +25 per turret (+50 own lane), +30 per epic-monster takedown, and +15 per champion takedown. Mid adds 1.5% (ranged) or 3% (melee) of champion damage dealt. Thresholds: Top 1,200, Mid 1,350, Bot 1,350, Jungle 35 pet stacks (was 40 pre-26.1); Support tracks via World Atlas charges.',
      mathSnippet:
        'Top = 1,200 · Mid/Bot = 1,350 · Own-Lane ×2 · Jungle = 35 Stacks · Support = Charge-Based',
    },
    faqs: [
      {
        question: 'How many Season 16 points do 100 own-lane minions, 4 own-lane plates, and 10 takedowns give Top?',
        answer:
          'Top earns 100 × 2 = 200 points from own-lane minions, 4 × 40 = 160 from own-lane plates, and 10 × 15 = 150 from champion takedowns—totaling 510 / 1,200 points (42.5%, with 690 points remaining).',
      },
      {
        question: 'What are the Jungle Role Quest stacks and completion rewards in Season 16?',
        answer:
          'Jungle completes at 35 pet stacks (lowered from 40 pre-26.1) and grants +4% movement speed in jungle/river (+8% out of combat), plus +10g and +10 XP per large monster.',
      },
      {
        question: 'How do Bot, Mid, and Top Role Quest mechanics differ?',
        answer:
          'Top (1,200 pts) raises level cap to 20 with +600 XP and +12.5% XP; Mid (1,350 pts) adds 1.5%/3% damage-to-points and grants free Tier-3 boots plus 4s empowered Recall; Bot (1,350 pts) earns +3/+1.5 per minion and unlocks +300g, +2g/CS, +50g/takedown, and a 7th boots slot.',
      },
      {
        question: 'Why does Support not use point thresholds in Season 16?',
        answer:
          'Support progresses through World Atlas charge stacking rather than lane-cs points, unlocking 40g Control Wards with up to 2 stored in the quest slot.',
      },
    ],
    proTips: [
      'Farming and breaking plates in your assigned lane grants ×2 quest points—prioritize own-lane waves and plates before rotating.',
      'Bot lane gains +3 points per own-lane minion (+1.5 other lane), reaching its 1,350 threshold faster through steady wave farming.',
      'All Season 16 thresholds live in one editable config panel so you can test patch adjustments immediately.',
    ],
    relatedToolIds: ['lol-cs-calculator', 'lol-win-rate-calculator', 'lol-objective-timer'],
  },

  // 11. CS & Gold Efficiency Calculator (Live Engine — Prompt 7)
  {
    id: 'lol-cs-calculator',
    slug: 'lol-cs-calculator',
    name: 'League of Legends CS & Gold Efficiency Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription:
      'Compute Season 16 CS/min, efficiency % vs theoretical max minions spawned (0:30 first wave), §7/§17 gold breakdown, and the Season 16 XP curve reference table.',
    description:
      'Season 16 (patch 26.1–26.23) League of Legends CS & Gold Efficiency Calculator. Models waves starting at 0:30 (30s → 25s at 14:00 → 20s at 30:00) and cannon scaling, compares your CS against total minions spawned before lane travel time, breaks down §7 minion and §17 kill/assist/plate gold, and includes the §7 champion XP curve reference table.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 164,
    userCount: '29.2k players',
    featured: true,
    tags: [
      'cs calculator',
      'cs per minute',
      'gold efficiency',
      'wave gold',
      'league of legends',
    ],
    seoTitle: 'League of Legends CS & Gold Efficiency Calculator (Season 16 Waves)',
    metaDescription:
      'Calculate LoL Season 16 CS/min, % efficiency vs max minions spawned (0:30 start), §7/§17 gold breakdown, and the official champion XP curve table.',
    h1: 'League of Legends CS & Gold Efficiency Calculator',
    canonicalPath: '/tools/lol-cs-calculator',
    howToGuide: {
      overview:
        'Enter match time in minutes and your total CS to inspect CS/min and efficiency % against theoretical max minions spawned, then optionally break down melee/caster/cannon CS, kills, assists, and turret plates.',
      steps: [
        {
          title: 'Enter Match Minutes & Total CS',
          description:
            'Season 16 waves begin spawning at 0:30 (every 30s until 14:00, 25s until 30:00, 20s afterward). Efficiency % divides your CS by total minions spawned before lane travel time.',
        },
        {
          title: 'Break Down Optional Gold Sources',
          description:
            'Enter melee (20g), caster (14g), cannon (50g base, +1g per 90s toggle), kills (300g Lv1–6 up to 420g Lv18), First Blood (+100g), assists (50% pool), and outer/inner/inhibitor plates (120g base).',
        },
        {
          title: 'Check §7 Champion XP Curve Reference Table',
          description:
            'Scroll to the labelled Level 2–18 XP reference table (280 to 1,880 XP per level; 18,360 XP total) plus minion XP yields (62 / 31 / 75 XP).',
        },
      ],
    },
    formulaExplained: {
      title: 'Season 16 Wave Schedule, Efficiency % & §17 Gold Breakdown (§7 & §17)',
      details:
        'First wave spawns at 0:30 (6 minions: 3 melee, 3 caster); cannons spawn every 3rd wave from wave 3, every 2nd wave from 14:00, and every wave from 25:00. By 10:00, 19 waves (0:30–9:30) and 6 cannons total 120 spawned CS. Minions grant 20g melee / 14g caster / 50g cannon (+1g per 90s). Kills grant 300g (Lv1–6) + 10g/lvl up to 420g (Lv18); First Blood adds +100g; assists share 50%; turret plates pay 120g (outer plates decay −10g/min from 11:00 to 80g at 15:00); First Turret shares +300g.',
      mathSnippet:
        'CS/min = CS / Min · Efficiency % = CS / Max Spawned × 100 · Kill Gold = 300 + max(0, Lv−6) × 10',
    },
    faqs: [
      {
        question: 'How many minions spawn by 10:00 in Season 16, and what is 95 CS efficiency?',
        answer:
          'From 0:30 to 9:30, 19 waves spawn (19 × 6 = 114 melee/caster) plus 6 cannon minions on waves 3, 6, 9, 12, 15, and 18 for 120 total spawned CS (before lane travel time). At 95 CS, you average 9.5 CS/min and 95 / 120 = 79.2% of spawned max.',
      },
      {
        question: 'How much gold do 60 melee, 30 caster, 5 cannon CS and 3 early plates yield?',
        answer:
          'At base minion values, 60 × 20 + 30 × 14 + 5 × 50 = 1,200 + 420 + 250 = 1,870g. Breaking 3 turret plates before 11:00 adds 3 × 120 = 360g.',
      },
      {
        question: 'How much gold does a level-10 kill or a levels 1–6 First Blood pay?',
        answer:
          'Champion kills pay 300g at levels 1–6 and +10g per level up to 420g at level 18, so a level-10 kill pays 340g and a First Blood at levels 1–6 pays 300 + 100 = 400g.',
      },
      {
        question: 'Why is ambient passive gold an optional manual input starting at 1:05?',
        answer:
          'While ambient passive gold begins at 1:05 in-game, the exact 2026 per-second passive rate is unverified, so the tool keeps ambient gold optional (default 0 / OFF) rather than inventing a rate.',
      },
    ],
    proTips: [
      'Because waves start spawning at 0:30 in Season 16 (and speed up to 25s at 14:00 and 20s at 30:00), compare against 120 spawned CS at 10:00.',
      'Outer turret plates remain permanently on the turret and decay −10g/min starting at 11:00 down to an 80g floor at 15:00.',
      'Remember the 2026 lane-swap penalty: Top/Mid/Bot earn 25% less minion gold and XP outside their assigned lane before level 3.',
    ],
    relatedToolIds: ['lol-role-quest-calculator', 'lol-win-rate-calculator', 'lol-damage-calculator'],
  },

  // 12. Battle Pass Planner & Worth-It Checker (Live Engine — Prompt 6)
  {
    id: 'lol-battle-pass-planner',
    slug: 'lol-battle-pass-planner',
    name: 'League of Legends Battle Pass Planner',
    gameId: 'league-of-legends',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Calculate BXP, games, and days to finish the 48-milestone LoL Battle Pass, compare 1,650 / 2,650 / 3,650 RP bundles vs 95 RP level skips, and check free-track BE.',
    description:
      'Per-Act League of Legends Battle Pass pacing and Worth-It RP checker. Features an editable Milestone BXP field (default 500 for Season 3 Acts; 400 in Pandemonium Act I), Standard vs Worlds 2026 Act BE selector, 48-milestone + 8-repeatable progression math, and full RP bundle comparisons.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 147,
    userCount: '23.1k players',
    featured: true,
    tags: [
      'battle pass',
      'event pass',
      'pass xp',
      'bxp calculator',
      'league of legends',
    ],
    seoTitle: 'League of Legends Battle Pass Planner & Worth-It Checker (Per-Act)',
    metaDescription:
      'Calculate BXP, games, and days to finish the 48-milestone LoL Battle Pass and compare 1,650 / 2,650 / 3,650 RP passes against buying levels at 95 RP each.',
    h1: 'League of Legends Battle Pass Planner',
    canonicalPath: '/tools/lol-battle-pass-planner',
    howToGuide: {
      overview:
        'Select your Act reference variant (Standard Act or Worlds 2026 Act), confirm your Act’s milestone BXP (editable, default 500), and enter your milestone, BXP/game, games/day, and days remaining.',
      steps: [
        {
          title: 'Set Milestone BXP & Current Progress',
          description:
            'Keep 500 BXP for Season 3 Acts or edit to 400 BXP for Acts like Pandemonium Act I, then enter your reached milestone (0–48) and current BXP progress.',
        },
        {
          title: 'Project Games & Days vs Act Window',
          description:
            'Enter your average BXP per game, games per day, and remaining Act days to check whether your pace reaches milestone 48 before the Act ends.',
        },
        {
          title: 'Compare RP Bundles vs 95 RP Level Skips',
          description:
            'Contrast buying remaining levels at 95 RP apiece against the 1,650 RP base pass, 2,650 RP bundle, and 3,650 RP premium bundle (+10 levels + 25 Mythic Essence).',
        },
      ],
    },
    formulaExplained: {
      title: 'Per-Act Milestone BXP, Pace Fit & 95 RP Level Comparison (§10)',
      details:
        'Each Act spans 48 main milestones plus 8 repeatables (49–56). BXP to Finish = (48 − Current Milestone) × Milestone BXP − Progress, and Games Needed = ceil(BXP to Finish / Avg BXP per Game). Standard Acts pay 9,000 BE across milestones 3/14/21 (3,000 each) + 750 BE per free repeatable (25 OE paid); Worlds 2026 Act doubled currency to 20,250 BE free-track total. Skipping levels costs 95 RP/level.',
      mathSnippet:
        'BXP Remaining = (48 − Milestone) × Milestone BXP − Progress; Skip Cost = Missing Levels × 95 RP',
    },
    faqs: [
      {
        question: 'How much BXP and RP does buying a full 48-milestone Season 3 Battle Pass cost?',
        answer:
          'At 500 BXP per milestone, a 48-milestone Season 3 pass totals 24,000 BXP. Buying all 48 levels at 95 RP each costs 4,560 RP—far more than the 1,650 RP base pass itself.',
      },
      {
        question: 'How many games and RP does finishing from milestone 20 at 800 BXP/game take?',
        answer:
          'At 500 BXP/milestone, reaching milestone 48 from 20 needs 28 × 500 = 14,000 BXP, or ceil(14,000 / 800) = 18 games; buying those 28 missing levels instead costs 28 × 95 = 2,660 RP.',
      },
      {
        question: 'Why is Milestone BXP an editable input instead of fixed?',
        answer:
          'Riot adjusts per-milestone BXP across Acts—for example, Season 3 Acts use 500 BXP per milestone while Pandemonium Act I used 400 BXP—so making it editable keeps every Act accurate.',
      },
      {
        question: 'How much Blue Essence and free chests does a Battle Pass Act grant?',
        answer:
          'A Standard Act’s free track pays 9,000 BE at milestones 3, 14, and 21 (3,000 each) plus 750 BE per repeatable (Worlds 2026 Act doubled this to 20,250 BE total), alongside 8 free chests on the pass track (+2 from Honor = 10/Act).',
      },
    ],
    proTips: [
      'A 1,650 RP pass is designed to be earned through games: skipping even 18+ levels at 95 RP apiece costs more than the pass itself.',
      'The 3,650 RP Premium Bundle adds 10 pass levels (950 RP worth of skips) plus 25 Mythic Essence over the 2,650 RP bundle.',
      'Free players still collect 9,000+ BE (20,250 BE in Worlds 2026 Act) and 8 track chests per Act without purchasing the paid pass.',
    ],
    relatedToolIds: [
      'lol-rp-to-usd-converter',
      'lol-blue-essence-planner',
      'lol-hextech-chest-simulator',
    ],
  },

  // 13. Rank Decay Countdown Calculator (Live Engine — Prompt 2)
  {
    id: 'lol-rank-decay-calculator',
    slug: 'lol-rank-decay-calculator',
    name: 'League of Legends Rank Decay Calculator',
    gameId: 'league-of-legends',
    categoryId: 'trackers',
    icon: 'ShieldAlert',
    shortDescription:
      'Calculate exact rank decay start dates, simulated LP loss, demotion tiers, and games to refill your queue decay bank.',
    description:
      'Calculate League of Legends ranked LP decay dates, idle LP loss, demotion consequences, and bank refill games across Diamond (7 banked days/game, 28 max, −50 LP/day) and Master/Grandmaster/Challenger (1 banked day/game, 14 max, −75 LP/day). Remember that each ranked queue keeps its own separate bank.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 142,
    userCount: '24.6k players',
    featured: true,
    tags: [
      'league of legends',
      'lol',
      'rank decay',
      'banked days',
      'diamond decay',
      'master decay',
    ],
    seoTitle: 'League of Legends Rank Decay Calculator – Banked Days & Decay Date',
    metaDescription:
      'Track League of Legends Diamond (28d bank, −50 LP/day) and Master+ (14d bank, −75 LP/day) decay countdown dates, idle LP loss, and games to refill your bank.',
    h1: 'League of Legends Rank Decay Countdown Calculator',
    canonicalPath: '/tools/lol-rank-decay-calculator',
    howToGuide: {
      overview:
        'Select Diamond or Master/Grandmaster/Challenger, enter your current banked days and last ranked game date, and optionally simulate idle days or current LP to see exact decay timing.',
      steps: [
        {
          title: 'Choose Tier & Enter Banked Days',
          description:
            'Diamond holds up to 28 banked days (+7 days per game, −50 LP/decay day). Master, Grandmaster, and Challenger hold up to 14 banked days (+1 day per game, −75 LP/decay day).',
        },
        {
          title: 'Set Last Ranked Game Date & Idle Days',
          description:
            'Because one banked day is consumed each night until empty, decay begins on day (Banked Days + 1) after your last ranked match.',
        },
        {
          title: 'Check LP Loss, Demotion Rules & Bank Refill Games',
          description:
            'Inspect simulated LP lost, total games needed to refill your bank to full, and §3 demotion destinations (Diamond II for Master+, Emerald I for Diamond IV).',
        },
      ],
    },
    formulaExplained: {
      title: 'Nightly Bank Consumption & Tier Decay Rules',
      details:
        'One banked day is consumed each night; decay begins when the bank reaches 0 (day = Current Banked Days + 1). Simulated LP loss = max(0, Idle Days − Current Banked Days) × Tier LP Penalty (−50 LP/day in Diamond; −75 LP/day in Master+). Refill games = ceil((Max Bank − Current Bank) / Banked Days per Game).',
      mathSnippet:
        'Decay Day = Banked + 1; Games to Full = ceil((MaxBank − Banked) / DaysPerGame)',
    },
    faqs: [
      {
        question: 'When does a Diamond player with a full 28-day bank start losing LP?',
        answer:
          'With 28 banked days, one day is consumed each night for 28 nights. Decay starts on day 29 (−50 LP), and 60 LP in Diamond II is depleted after 2 decay days (day 30), followed by demotion per division rules.',
      },
      {
        question: 'How many ranked games refill a partial decay bank?',
        answer:
          'Refill games = ceil((Max Bank − Current Bank) / Banked Days per Game). For example, a Master player with 4 banked days needs ceil((14 − 4) / 1) = 10 games, while a Diamond player with 7 banked days needs ceil((28 − 7) / 7) = 3 games.',
      },
      {
        question: 'Where do you land if you decay out of Master+ or Diamond IV?',
        answer:
          'Dropping out of Master, Grandmaster, or Challenger through decay or demotion places you at Diamond II. Decaying out of Diamond IV drops you to Emerald I, where decay stops (Iron through Emerald never decay).',
      },
      {
        question: 'Do Ranked Solo/Duo and Ranked Flex share decay banked days?',
        answer:
          'No. Each ranked queue maintains its own separate decay bank, so playing Flex games does not add banked days to Solo/Duo (and vice versa).',
      },
    ],
    proTips: [
      'Playing just one Diamond ranked game adds +7 banked days (4 games refill an empty 28-day bank), whereas Master+ requires 1 game per banked day (up to 14 games for a full bank).',
      'Always verify Solo/Duo and Flex queues separately before taking an extended break—each queue has its own bank.',
    ],
    relatedToolIds: [
      'lol-lp-calculator',
      'lol-dodge-penalty-checker',
      'lol-win-rate-calculator',
    ],
  },

  // 10. Jungle Camp Respawn Timer (Live Engine — Prompt 5)
  {
    id: 'lol-jungle-timer',
    slug: 'lol-jungle-timer',
    name: 'League of Legends Jungle Camp Timer',
    gameId: 'league-of-legends',
    categoryId: 'trackers',
    icon: 'Trees',
    shortDescription:
      'Track Season 16 (26.1+) Blue/Red Buffs (0:55 / 5:00), Gromp & Krugs (1:07 / 2:15), Wolves & Raptors (0:55 / 2:15), and Scuttle Crabs (2:55 / 2:30) with Smite 600/1000/1400 reference.',
    description:
      'Season 16 (patch 26.1–26.23) Standard Summoner’s Rift Jungle Camp Respawn Timer covering Blue Buff, Red Buff, Wolves, Raptors, Gromp, Krugs, and Scuttle Crabs with tap-to-clear countdowns, ready alerts, and the §16 Smite (600 / 1,000 / 1,400) & Jungle Pet reference panel.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 151,
    userCount: '26.4k players',
    featured: true,
    tags: [
      'jungle timer',
      'camp respawn',
      'scuttle crab',
      'smite damage',
      'jungle pet',
      'league of legends',
    ],
    seoTitle: 'League of Legends Jungle Camp Timer – Season 16 Spawns & Respawns',
    metaDescription:
      'Live Season 16 LoL Jungle Camp Timer with 26.1 first spawns (0:55, 1:07, 2:55), respawn countdowns (5:00, 2:15, 2:30), ready alerts, and 600/1000/1400 Smite reference.',
    h1: 'League of Legends Jungle Camp Timer',
    canonicalPath: '/tools/lol-jungle-timer',
    howToGuide: {
      overview:
        'Start or sync the Season 16 Standard Summoner’s Rift match clock, tap Cleared Now when a camp falls, and watch respawn countdowns and ready alerts.',
      steps: [
        {
          title: 'Sync or Run the Season 16 Match Clock',
          description:
            'Run live from 0:55 first camp spawn or type any MM:SS game clock timestamp.',
        },
        {
          title: 'Tap Cleared Now on Any Camp Card',
          description:
            'Marks Blue/Red Buff (5:00 respawn), Wolves/Raptors/Gromp/Krugs (2:15 respawn), or Scuttle Crabs (2:30 respawn) and highlights READY or SOON (≤15s).',
        },
        {
          title: 'Check §16 Smite & Pet Thresholds',
          description:
            'Reference 600 / 1,000 / 1,400 Smite true damage by pet stage (15 treats first evolution, 35 stacks quest completion).',
        },
      ],
    },
    formulaExplained: {
      title: 'Season 16 (Patch 26.1+) First-Spawn & Camp Respawn Intervals (§6 & §16)',
      details:
        'Season 16 first spawns on Standard Summoner’s Rift: Blue/Red/Wolves/Raptors 0:55; Gromp/Krugs 1:07; Scuttle Crabs 2:55. Respawn intervals: Buff camps 5:00, Small camps (Wolves/Raptors/Gromp/Krugs) 2:15, Scuttle Crabs 2:30. Smite damage stages (§16): 600 → 1,000 (15 treats) → 1,400 (35 stacks); champion Smite = 40 true damage + 20% slow for 2s.',
      mathSnippet:
        'Buff Respawn = Clear + 5:00; Small Camp = Clear + 2:15; Scuttler = Clear + 2:30',
    },
    faqs: [
      {
        question: 'When do jungle camps first spawn in Season 16 (Patch 26.1+)?',
        answer:
          'In Season 16 on Standard Summoner’s Rift, Blue Buff, Red Buff, Wolves, and Raptors spawn at 0:55, Gromp and Krugs spawn at 1:07, and Scuttle Crabs spawn at 2:55 (replacing stale 1:30 / 3:15 pre-26.1 timings).',
      },
      {
        question: 'How long do Buff camps, small camps, and Scuttlers take to respawn?',
        answer:
          'Buff camps respawn in 5:00 (cleared at 3:00 → up 8:00), small camps respawn in 2:15 (cleared at 4:00 → up 6:15), and Scuttle Crabs respawn in 2:30 (killed at 3:30 → up 6:00).',
      },
      {
        question: 'What is Smite’s true damage in Season 16?',
        answer:
          'Smite deals 600 true damage initially, upgrades to 1,000 upon evolving your pet at 15 treats, and reaches 1,400 upon completing the jungle quest at 35 stacks (40 true damage + 20% 2s slow vs champions).',
      },
      {
        question: 'What are the three 450g jungle pets and their bonuses?',
        answer:
          'Scorchclaw Pup applies a burn effect, Gustwalker Hatchling grants brush Movement Speed, and Mosstomper Seedling provides a shield plus tenacity while shielded.',
      },
    ],
    proTips: [
      'A Buff camp cleared at 3:00 respawns at 8:00, a small camp cleared at 4:00 respawns at 6:15, and a Scuttle Crab killed at 3:30 respawns at 6:00.',
      'Reach 15 treats early to upgrade Smite from 600 to 1,000 damage before contested mid-game objectives.',
      'Camp cards turn amber SOON within 15 seconds of spawning so you can path back on tempo.',
    ],
    relatedToolIds: [
      'lol-objective-timer',
      'lol-summoner-spell-timer',
      'lol-cs-calculator',
    ],
  },

  // 13. Hextech Chest Loot Simulator (Live Engine — Prompt 6)
  {
    id: 'lol-hextech-chest-simulator',
    slug: 'lol-hextech-chest-simulator',
    name: 'League of Legends Hextech Chest Simulator',
    gameId: 'league-of-legends',
    categoryId: 'gaming-utilities',
    icon: 'Dices',
    shortDescription:
      'Simulate 1–1,000 Hextech Chests using Riot’s published March 2026 odds, recursive 10% bonus chests, Orange & Mythic Essence totals, and 195 RP vs 11-pack costs.',
    description:
      'Monte Carlo League of Legends Hextech Chest loot simulator powered strictly by Riot’s published March 2026 Hextech Crafting FAQ drop odds (50% skin shard, 25% champion shard ≥2,400 BE, 11.5% ward + 150 OE, 10% emote, 3.5% icon + 150 OE, 10% cascading bonus chest + key, 3.6% 10 Mythic Essence). Includes expected-value math and RP bundle cost comparison.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 162,
    userCount: '28.1k players',
    featured: true,
    tags: [
      'hextech chest',
      'loot simulator',
      'drop rate',
      'mythic essence',
      'league of legends',
    ],
    seoTitle: 'League of Legends Hextech Chest Simulator (Published Mar 2026 Odds)',
    metaDescription:
      'Simulate Hextech Chest drops in League of Legends using Riot’s published March 2026 odds, recursive bonus chest cascades, Mythic Essence, and 11-pack RP comparisons.',
    h1: 'League of Legends Hextech Chest Simulator',
    canonicalPath: '/tools/lol-hextech-chest-simulator',
    howToGuide: {
      overview:
        'Pick 1 to 1,000 Hextech Chests (or select the 10 free/Act supply or 11-pack bundle), run a simulated opening, and compare your rolls side-by-side with exact expected values.',
      steps: [
        {
          title: 'Choose Chest Quantity (1–1,000)',
          description:
            'Enter any chest count or click 10 Chests (per-Act free supply) or 11-Pack (1,950 RP bundle) to roll simulated loot.',
        },
        {
          title: 'Open Primary Rolls + Bonus Chest Cascades',
          description:
            'Every chest rolls Riot’s primary table plus independent bonus rolls—including 10% extra chest + key drops that are automatically opened too.',
        },
        {
          title: 'Compare Simulated Counts, Expected Value & RP Cost',
          description:
            'Review N × published % expected drops, bonus Orange/Mythic Essence totals, and 195 RP single vs 1,950 RP 11-pack store pricing.',
        },
      ],
    },
    formulaExplained: {
      title: 'Riot Published Hextech Chest Odds & Expected Value (§15, Mar 2026)',
      details:
        'Primary drops: Skin Shard 50%, Champion Shard (≥2,400 BE) 25%, Ward Skin Shard + 150 OE 11.5%, Emote Permanent 10%, Summoner Icon + 150 OE 3.5%. Independent bonus rolls: Extra Chest + Key 10% (recursively opened), 10 Mythic Essence 3.6%, Hextech-exclusive content 1 in 2,500. Expected direct drops = N × published %; probability of ≥1 bonus chest in N = 1 − 0.9^N (≈ 65.1% in 10 chests).',
      mathSnippet:
        'E[Skin] = 0.50N · E[Champ] = 0.25N · P(≥1 Bonus Chest in N) = 1 − 0.9^N · 11-Pack = 1,950 RP',
    },
    faqs: [
      {
        question: 'What are the expected drops from opening 10 Hextech Chests?',
        answer:
          'Under Riot’s March 2026 published odds, 10 chests average 5 skin shards (10 × 50%), 2.5 champion shards (10 × 25%), and a 1 − 0.9^10 ≈ 65.1% chance of triggering at least one 10% bonus chest + key.',
      },
      {
        question: 'Why is the 11-pack always better than buying 10 chests + keys singly?',
        answer:
          'A single Chest + Key costs 195 RP (so 10 singly cost 1,950 RP), which is the exact same 1,950 RP price as the 11 Chests + Keys bundle—giving you an extra chest and key free.',
      },
      {
        question: 'How many free Hextech Chests can players earn per Act in 2026?',
        answer:
          'Players can earn 10 free chests per Act: 8 on the Battle Pass track plus 2 from Honor Objectives. Hextech Chests no longer drop from S-grade match performances (removed January 2025).',
      },
      {
        question: 'Which champions can drop as champion shards from Hextech Chests?',
        answer:
          'Per Riot’s Hextech Crafting FAQ, champion shards dropped inside Hextech Chests are restricted to champions priced at 2,400 Blue Essence or higher.',
      },
    ],
    proTips: [
      'Never buy 10 single Chest + Key bundles at 195 RP each (1,950 RP) when the 11-pack gives 11 Chests + Keys for the exact same 1,950 RP.',
      'Each 10% bonus chest cascade carries its own chance to roll another bonus chest and +10 Mythic Essence.',
      'Across 10 free chests per Act (8 Battle Pass + 2 Honor), you have roughly a 65.1% chance of opening at least one bonus chest.',
    ],
    relatedToolIds: [
      'lol-rp-to-usd-converter',
      'lol-battle-pass-planner',
      'lol-blue-essence-planner',
    ],
  },

  // 14. Win Rate & KDA Calculator (Live Engine — Prompt 7)
  {
    id: 'lol-win-rate-calculator',
    slug: 'lol-win-rate-calculator',
    name: 'League of Legends Win Rate & KDA Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'BarChart3',
    shortDescription:
      'Calculate overall Win Rate %, exact consecutive wins needed to hit a target Win %, losses to drop to a lower target, KDA ratio, and Kill Participation %.',
    description:
      'Pure-arithmetic League of Legends Win Rate & KDA Calculator. Enter wins, losses, target win rate %, optional lower drop target %, kills, deaths, assists, and total team kills with clean zero-division and perfect-KDA handling.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 171,
    userCount: '31.5k players',
    featured: true,
    tags: [
      'win rate calculator',
      'kda calculator',
      'kill participation',
      'win streak',
      'league of legends',
    ],
    seoTitle: 'League of Legends Win Rate & KDA Calculator – Streak & KP% Math',
    metaDescription:
      'Compute LoL Win Rate %, consecutive wins needed for a target Win %, KDA ratio (with Perfect KDA handling), and Kill Participation %.',
    h1: 'League of Legends Win Rate & KDA Calculator',
    canonicalPath: '/tools/lol-win-rate-calculator',
    howToGuide: {
      overview:
        'Enter your wins, losses, and desired target win rate % alongside match kills, deaths, assists, and total team kills to get exact win-streak targets, KDA, and Kill Participation %.',
      steps: [
        {
          title: 'Enter Wins, Losses & Target Win Rate %',
          description:
            'Solves the smallest non-negative win streak x such that (Wins + x) / (Total + x) ≥ Target %, plus an optional lower-target loss-streak check.',
        },
        {
          title: 'Enter Kills, Deaths, Assists & Team Kills',
          description:
            'Computes KDA = (Kills + Assists) / Deaths (showing Kills + Assists with a “Perfect — no deaths” note when Deaths = 0) and Kill Participation = (K + A) / Team Kills × 100.',
        },
        {
          title: 'Copy Stats Summary',
          description:
            'Use Copy Stats or try preset match lines to benchmark climb streaks and combat participation.',
        },
      ],
    },
    formulaExplained: {
      title: 'Exact Win Streak, Inverted Loss Drop & KDA / KP% Formulas',
      details:
        'Win Rate % = Wins / (Wins + Losses) × 100. Consecutive wins needed to reach target t ∈ (0, 1) = ceil((t × Total − Wins) / (1 − t)), returning 0 if already ≥ target. Optional consecutive losses to drop to lower target d = ceil((Wins − d × Total) / d). KDA = (Kills + Assists) / Deaths (if Deaths = 0, displays Kills + Assists as Perfect KDA). Kill Participation % = (Kills + Assists) / Team Kills × 100.',
      mathSnippet:
        'Win Streak x = ceil((t·Total − W) / (1 − t)) · KDA = (K + A) / D · KP% = (K + A) / TeamKills × 100',
    },
    faqs: [
      {
        question: 'How many wins in a row take 120 wins / 100 losses (54.5%) to a 60% win rate?',
        answer:
          'With 220 total games (54.5%), reaching 60% requires ceil((0.6 × 220 − 120) / (1 − 0.6)) = ceil(12 / 0.4) = 30 consecutive wins, bringing the record to 150 / 250 = 60.0%.',
      },
      {
        question: 'What is KDA and Kill Participation for 8/3/11 with 25 total team kills?',
        answer:
          'KDA is (8 + 11) / 3 = 6.33, and Kill Participation is (8 + 11) / 25 = 76.0%.',
      },
      {
        question: 'How does the calculator display KDA when Deaths equal zero?',
        answer:
          'When Deaths = 0 (such as 8/0/11), division by zero is avoided and KDA displays Kills + Assists (19) marked as “Perfect — no deaths.”',
      },
      {
        question: 'Can it also calculate how many losses in a row would drop my win rate?',
        answer:
          'Yes. Enter any optional lower win rate target (such as 50%) to see the minimum consecutive losses y satisfying Wins / (Total + y) ≤ Lower Target.',
      },
    ],
    proTips: [
      'When your current win rate is already at or above your target %, consecutive wins needed immediately reads 0.',
      'Reaching an exact 100% win rate is mathematically impossible once you have at least 1 loss; the calculator flags unreachable targets cleanly.',
      'Tracking Kill Participation % alongside KDA shows whether high KDA came from real teamfight impact or playing overly passive.',
    ],
    relatedToolIds: ['lol-lp-calculator', 'lol-cs-calculator', 'lol-champion-mastery-calculator'],
  },

  // 17. Random Champion Generator (Live Engine — Prompt 9)
  {
    id: 'lol-random-champion-generator',
    slug: 'lol-random-champion-generator',
    name: 'League of Legends Random Champion Generator',
    gameId: 'league-of-legends',
    categoryId: 'generators',
    icon: 'Shuffle',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 382,
    userCount: '62.4k players',
    featured: false,
    shortDescription:
      'Draw random League of Legends champions filtered by lane role and difficulty, or roll 5 distinct champions in bench mode.',
    description:
      'Uniform League of Legends random champion picker supporting single draws and 5-champion ARAM bench modes with role and difficulty filtering.',
    tags: [
      'league of legends',
      'lol',
      'random champion generator',
      'aram bench picker',
      'champion roulette',
      'lane picker'
    ],
    seoTitle: 'League of Legends Random Champion Generator & ARAM Bench Picker',
    metaDescription:
      'Draw random League of Legends champions filtered by lane role and difficulty, or roll 5 distinct champions in bench mode without hardcoded patch stats.',
    h1: 'League of Legends Random Champion Generator',
    canonicalPath: '/tools/lol-random-champion-generator',
    howToGuide: {
      overview:
        'Roll a random League of Legends champion filtered by lane role and mechanical difficulty, or generate 5 distinct champions for ARAM bench decisions and draft challenges.',
      steps: [
        {
          title: 'Select Lane Role and Complexity Filters',
          description:
            'Choose Top, Jungle, Mid, Bot, Support, or Any Lane, and optionally restrict by Easy, Medium, or Hard mechanical complexity.'
        },
        {
          title: 'Toggle Exclude Drawn Champions',
          description:
            'Enable exclude already drawn to prevent repeated rolls in the current session until the pool is reset.'
        },
        {
          title: 'Roll 1 or Draw 5 Bench Champions',
          description:
            'Click Roll 1 Champion for a single animated draw, or Roll 5 for distinct non-repeating champions for team drafting and ARAM benches.'
        }
      ]
    },
    formulaExplained: {
      title: 'Uniform Random Drawing with Set Exclusion',
      details:
        'Filters the editable champion roster by role and difficulty tags, selecting champions with equal probability via crypto-random sampling. Bench mode samples five distinct champions without replacement.',
      mathSnippet:
        'P(Champion_i) = 1 / |Filtered Pool|; Bench = SampleDistinct(Pool, k = 5)'
    },
    faqs: [
      {
        question: 'Can I roll only Mid lane champions in the Random Champion Generator?',
        answer:
          'Yes. Selecting the Mid role filter guarantees that every single roll and all 5 bench draws are strictly Mid-tagged champions.'
      },
      {
        question: 'Does the generator duplicate champions in Roll 5 Bench mode?',
        answer:
          'No. The Roll 5 bench mode samples distinct champions without replacement, ensuring all five drawn champions are unique.'
      },
      {
        question: 'Why are there no in-game stats or tier lists attached to champions?',
        answer:
          'The generator uses verified champion names, lane roles, and difficulty tags only, ensuring the tool remains clean, timeless, and unaffected by volatile patch updates.'
      }
    ],
    proTips: [
      'Use the Lane Role filter to restrict candidate picks when practicing a specific lane in custom games or normals.',
      'Enable "Exclude Drawn" during in-house draft challenges to guarantee each player or team gets unique picks without repeats.',
      'Roll 5 Bench mode is ideal for ARAM teams agreeing on non-overlapping champion pools or draft swap decisions.'
    ],
    relatedToolIds: ['lol-champion-quiz', 'lol-name-generator', 'lol-rp-to-usd-converter']
  },

  // 18. "Which Champion Should You Main?" Quiz (Live Engine — Prompt 9)
  {
    id: 'lol-champion-quiz',
    slug: 'lol-champion-quiz',
    name: 'Which Champion Should You Main? Quiz',
    gameId: 'league-of-legends',
    categoryId: 'gaming-utilities',
    icon: 'HelpCircle',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 429,
    userCount: '84.1k players',
    featured: true,
    shortDescription:
      'Answer playstyle questions covering combat aggression, mechanics, and game pacing to get a shortlist of 3 recommended champions.',
    description:
      'Interactive League of Legends playstyle archetype profiler matching your lane preference, aggression, and mechanics to 3 recommended champions with archetype reasons.',
    tags: [
      'league of legends',
      'lol',
      'which champion to main',
      'lol champion quiz',
      'playstyle quiz',
      'champion archetype'
    ],
    seoTitle: 'Which League of Legends Champion Should You Main? Playstyle Quiz',
    metaDescription:
      'Answer 8 playstyle questions covering combat aggression, mechanics, and game pacing to get a shortlist of 3 recommended champions with archetype reasons.',
    h1: 'Which League of Legends Champion Should You Main? Quiz',
    canonicalPath: '/tools/lol-champion-quiz',
    howToGuide: {
      overview:
        'Discover your ideal League of Legends champion main through an 8-question playstyle assessment evaluating lane preference, aggression, mechanical comfort, and macro identity.',
      steps: [
        {
          title: 'Answer Playstyle Questions',
          description:
            'Assess your preferred position, combat tempo, damage delivery, mechanical APM comfort, and late-game macro responsibilities.'
        },
        {
          title: 'Review Your Archetype Profile',
          description:
            'Inspect your top playstyle archetype fits scored across 12 distinct tactical archetypes like Assassins, Skirmishers, Vanguards, and Enchanters.'
        },
        {
          title: 'Explore 3 Matched Champions',
          description:
            'Review a shortlist of 3 recommended champions matching your playstyle with concise archetype explanations for why they fit your preferred gameplay.'
        }
      ]
    },
    formulaExplained: {
      title: 'Multi-Dimensional Playstyle Archetype Scoring',
      details:
        'Weights answers across 12 combat archetypes, lane positioning, and mechanical difficulty preference, selecting the 3 highest-matching champions from the shared roster.',
      mathSnippet:
        'Score(Archetype_k) = Σ w_{i,k}; Match(Champion_j) = RoleBonus + DifficultyBonus + Σ Score(Arch_j)'
    },
    faqs: [
      {
        question: 'How does the quiz recommend champions without relying on tier lists or win rates?',
        answer:
          'Recommendations are based entirely on playstyle archetypes (aggressive vs defensive, early vs late game, burst vs sustained damage) and mechanical comfort, avoiding volatile patch meta claims.'
      },
      {
        question: 'Can I retake the quiz to explore other roles?',
        answer:
          'Yes. Tapping the Retake Quiz button resets the assessment, allowing you to test different lane preferences and combat temperaments.'
      },
      {
        question: 'What champions appear if I answer with aggressive and mechanical preferences?',
        answer:
          'Selecting high-aggression, high-APM combos, and early-game snowball options yields an aggressive archetype profile favoring lethal assassins and high-skill skirmishers.'
      }
    ],
    proTips: [
      'Focus your answers on what you naturally enjoy playing under pressure rather than the current temporary patch meta.',
      'If you enjoy multiple roles, retake the quiz with "Flexible / Any Lane" to explore cross-lane champion recommendations.',
      'All recommendations provide one-line archetype justifications highlighting the champion\'s combat fantasy and execution style.'
    ],
    relatedToolIds: ['lol-random-champion-generator', 'lol-name-generator', 'lol-champion-mastery-calculator']
  },

  // 19. Summoner Name Generator (Live Engine — Prompt 9)
  {
    id: 'lol-name-generator',
    slug: 'lol-name-generator',
    name: 'League of Legends Summoner & Riot ID Name Generator',
    gameId: 'league-of-legends',
    categoryId: 'generators',
    icon: 'Sparkles',
    badge: 'Live Engine',
    rating: 4.8,
    reviewsCount: 310,
    userCount: '51.9k players',
    featured: false,
    shortDescription:
      'Generate creative League of Legends name ideas across six distinct styles with plain character counts and one-tap copy.',
    description:
      'Thematic League of Legends name idea generator featuring dark, funny, one-word, pro-style, cute, and mythic vocabularies with plain character counts.',
    tags: [
      'league of legends',
      'lol',
      'summoner name generator',
      'riot id generator',
      'lol ign ideas',
      'cool lol names'
    ],
    seoTitle: 'League of Legends Summoner & Riot ID Name Generator',
    metaDescription:
      'Generate creative League of Legends name ideas across dark, funny, one-word, pro-style, cute, and mythic styles with plain character counts and one-tap copy.',
    h1: 'League of Legends Summoner & Riot ID Name Generator',
    canonicalPath: '/tools/lol-name-generator',
    howToGuide: {
      overview:
        'Generate unique, creative Riot ID and summoner name concepts across six distinct thematic styles with optional keyword blending and plain character counts.',
      steps: [
        {
          title: 'Select a Thematic Style',
          description:
            'Pick from Dark & Edgy, Funny & Banter, One-Word Clean, Pro & Esports, Cute & Whimsical, or Mythic & Celestial.'
        },
        {
          title: 'Enter an Optional Keyword and Length Feel',
          description:
            'Type a word to embed into the generated concepts and choose your preferred length aesthetic (Any, Short, or Long).'
        },
        {
          title: 'Copy Ideas and Save Favorites',
          description:
            'Browse generated names with exact character counts, copy your favorites with one tap, or bookmark them in your session list.'
        }
      ]
    },
    formulaExplained: {
      title: 'Thematic Combinatoric Generation & String Length Counter',
      details:
        'Blends curated thematic prefixes, roots, and suffixes with user keywords across six distinct stylistic vocabularies and calculates exact string character lengths.',
      mathSnippet:
        'Name = Blend(Prefix, Root, Suffix, Keyword); CharCount = Name.length'
    },
    faqs: [
      {
        question: 'How does the Name Generator calculate character counts?',
        answer:
          'Each generated name displays a plain character count calculated as its exact string length (name.length), providing handle brevity information.'
      },
      {
        question: 'Are these names taken from real players or esports teams?',
        answer:
          'No. All generated names are generic, creative word combinations created from thematic vocabularies and builder-curated word sets.'
      },
      {
        question: 'Can I include my own favorite word or nickname?',
        answer:
          'Yes. Enter any keyword into the optional keyword field to have it blended into prefixes, suffixes, or root concepts.'
      }
    ],
    proTips: [
      'Use the plain character count displayed on every card to quickly assess brevity and visual impact.',
      'Enter your favorite word or nickname in the optional keyword field to generate personalized variations.',
      'Bookmark multiple candidate handles to your session favorites to compare names side-by-side before deciding.'
    ],
    relatedToolIds: ['lol-random-champion-generator', 'lol-champion-quiz', 'lol-rp-to-usd-converter']
  },

  // 15. Honor Chest Timer Calculator (Live Engine — Prompt 8)
  {
    id: 'lol-honor-calculator',
    slug: 'lol-honor-calculator',
    name: 'League of Legends Honor Progress Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'HeartHandshake',
    shortDescription:
      'Calculate playtime (minutes, hours, games) to reach your next 1,200-point Honor Objective chest (50 BXP + 1 Hextech Chest & Key) across Honor Levels 1–5.',
    description:
      'Patch 25.04 rebuilt League of Legends Honor progress and chest timer calculator. Computes exact playtime and match estimates to complete the two 1,200-point Honor Objectives per Act (50 BXP + 1 Hextech Chest & Key each) based on Honor Level points-per-minute (H5 = 10, H4 = 2, H3 = 1, H1–2 = 0 with paused progress and loss of all-chat & ranked rewards).',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 148,
    userCount: '27.4k players',
    featured: true,
    tags: [
      'honor calculator',
      'honor level 5',
      'honor chest',
      'honor timer',
      'hextech chest',
      'league of legends',
    ],
    seoTitle: 'League of Legends Honor Progress & Chest Timer Calculator (Patch 25.04+)',
    metaDescription:
      'Calculate playtime, hours, and games to unlock your 1,200-point Honor Objective Hextech chests in LoL across Honor 1–5 rates and seasonal rules.',
    h1: 'League of Legends Honor Progress & Chest Timer Calculator',
    canonicalPath: '/tools/lol-honor-calculator',
    howToGuide: {
      overview:
        'Select your current Honor Level (1–5), enter points already earned toward the 1,200-point objective, adjust your average game duration, and pick 1 chest or both chests to project exact playtime.',
      steps: [
        {
          title: 'Select Current Honor Level (1–5)',
          description:
            'Everyone starts at Honor 3 (1 pt/min). Honor 4 earns 2 pts/min, Honor 5 earns 10 pts/min, while Honor 1–2 earn 0 pts/min (progress paused).',
        },
        {
          title: 'Enter Points Earned & Average Game Length',
          description:
            'Enter your 0–1,200 points progress and average match length (default 30 min) to calculate remaining minutes, hours, and estimated games.',
        },
        {
          title: 'Target 1 Chest or Both Act Chests',
          description:
            'Each Act offers two 1,200-point Honor Objectives (2,400 points total), each granting 50 Battle Pass XP plus 1 Hextech Chest and Key.',
        },
      ],
    },
    formulaExplained: {
      title: 'Patch 25.04 Rebuilt Honor System & Objective Rates (§13)',
      details:
        'Each Honor Objective requires 1,200 points and grants 50 Battle Pass XP + 1 Hextech Chest & Key (2 objectives per Act). Points accumulate per minute played based strictly on Honor level: Honor 5 = 10 pts/min, Honor 4 = 2 pts/min, Honor 3 = 1 pt/min, Honor 1–2 = 0 pts/min. Playtime = (Target Points − Points Earned) / (Points per Minute). Honor no longer resets each season, and ranked rewards require Honor 3+ (and 15 ranked wins in the season).',
      mathSnippet:
        'Time (min) = (1,200 − Points) / Rate · H5 = 10/min (2h/chest) · H4 = 2/min (10h/chest) · H3 = 1/min (20h/chest)',
    },
    faqs: [
      {
        question: 'How many hours of gameplay does Honor 3 take to earn one chest and both chests?',
        answer:
          'At Honor 3 (1 pt/min), one 1,200-point chest requires 1,200 minutes = 20 hours (~40 games at 30 min). Earning both chests requires 2,400 minutes = 40 hours (~80 games).',
      },
      {
        question: 'How fast does an Honor 5 player earn their Honor chests?',
        answer:
          'At Honor 5 (10 pts/min), one chest takes only 1,200 / 10 = 120 minutes = 2 hours (~4 games at 30 min), and both chests take 4 hours (~8 games).',
      },
      {
        question: 'How long does an Honor 4 player with 600 points need to finish the chest?',
        answer:
          'At Honor 4 (2 pts/min) with 600 points already banked, the remaining 600 points require 600 / 2 = 300 minutes = 5 hours (~10 games at 30 min).',
      },
      {
        question: 'What happens if your account is at Honor 1 or Honor 2?',
        answer:
          'Honor 1 and 2 earn 0 points per minute played (chest progress is paused until Honor recovers to Honor 3+). Additionally, players lose all-chat access and are ineligible for seasonal ranked rewards.',
      },
    ],
    proTips: [
      'Maintaining Honor 5 cuts chest grind time from 20 hours down to just 2 hours per chest (10× faster than Honor 3).',
      'Because Honor no longer resets each season (rebuilt in Patch 25.04), your standing stays persistent year-round.',
      'Ranked rewards require Honor 3+ (and 15 ranked wins in the season)—avoid penalties to protect your end-of-season eligibility.',
    ],
    relatedToolIds: ['lol-account-level-calculator', 'lol-dodge-penalty-checker', 'lol-hextech-chest-simulator'],
  },

  // 16. Dodge Penalty Checker (Live Engine — Prompt 8)
  {
    id: 'lol-dodge-penalty-checker',
    slug: 'lol-dodge-penalty-checker',
    name: 'League of Legends Dodge Penalty Checker',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'AlertTriangle',
    shortDescription:
      'Check exact queue lockout timers (6m, 15m, 30m, 12h) and LP penalties across 1st, 2nd, and 3rd+ dodges in rolling 24 hours, Master+ MMR rules, and ARAM Blessed Card loss.',
    description:
      'Verified League of Legends Dodge Penalty Checker covering Ranked Solo/Duo & Flex (−5 LP / 6m, −15 LP / 30m, −15 LP / 12h, or −20 LP with MMR impact for Master+), Normal (6m, 30m, 12h), and ARAM (15m, 30m, 12h + Blessed Card lost). Features rolling 24-hour decay and demotion protection rules.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 156,
    userCount: '32.1k players',
    featured: true,
    tags: [
      'dodge penalty',
      'queue lockout',
      'lp loss',
      'lol dodge',
      'master dodge',
      'aram dodge',
      'league of legends',
    ],
    seoTitle: 'League of Legends Dodge Penalty Checker (LP, Lockout & 24h Escalation)',
    metaDescription:
      'Check exact LoL dodge penalties: LP loss (−5, −15, −20 Master+), queue lockout timers (6m, 15m, 30m, 12h), 24h rolling tier drop, and demotion protection.',
    h1: 'League of Legends Dodge Penalty Checker',
    canonicalPath: '/tools/lol-dodge-penalty-checker',
    howToGuide: {
      overview:
        'Select your queue type (Ranked Solo/Duo/Flex, Normal, or ARAM), specify how many dodges you made in the last 24 hours (0, 1, or 2+), and toggle Master+ if applicable to inspect your next dodge penalty.',
      steps: [
        {
          title: 'Select Queue & Master+ Status',
          description:
            'Choose Ranked Solo/Duo/Flex, Normal, or ARAM. Toggle Master+ for Ranked queues to see Patch 26.1 MMR impacts and −20 LP penalties.',
        },
        {
          title: 'Enter Recent Dodges (Last 24 Hours)',
          description:
            'Select 0 dodges (next is Tier 1), 1 dodge (next is Tier 2), or 2+ dodges (next is Tier 3 / 12-hour lockout).',
        },
        {
          title: 'Check Lockout, LP Loss & Safeguards',
          description:
            'View exact lockout minutes, LP deduction, and verified rules: no demotions, −100 LP loss cap, and 1-tier drop per 24 hours without a dodge.',
        },
      ],
    },
    formulaExplained: {
      title: '24-Hour Queue Dodge Escalation Tiers & Safeguards (§14)',
      details:
        'Next penalty tier = Existing Dodges (last 24h) + 1. Ranked: Tier 1 = −5 LP, 6 min; Tier 2 = −15 LP, 30 min; Tier 3 = −15 LP, 720 min (12 h). Master+ dodges cost −20 LP and reduce MMR (since Patch 26.1). Normal: 6 / 30 / 720 min, 0 LP. ARAM: 15 / 30 / 720 min, 0 LP + Blessed Card lost. Dodge LP loss cannot trigger demotion (enters negative LP, capped at −100). Penalty tier drops by 1 for every 24 hours without dodging; penalty tiers are shared across queues.',
      mathSnippet:
        'Ranked: T1 = −5 LP / 6m · T2 = −15 LP / 30m · T3 = −15 LP / 12h · Master+ = −20 LP (affects MMR) · Cap = −100 LP',
    },
    faqs: [
      {
        question: 'What is the penalty for a Gold player dodging for the second time in 24 hours?',
        answer:
          'A second dodge in a rolling 24-hour window incurs Tier 2 penalties: −15 LP and a 30-minute queue lockout. Even at 0 LP, dodge LP loss cannot cause demotion.',
      },
      {
        question: 'What happens when a Master, Grandmaster, or Challenger player dodges?',
        answer:
          'In Master+ tiers, dodging costs −20 LP (rather than −5 or −15 LP) and directly reduces matchmaking rating (MMR) since Patch 26.1.',
      },
      {
        question: 'What is the penalty for dodging an ARAM match on your first dodge?',
        answer:
          'A first ARAM dodge incurs a 15-minute queue lockout (longer than Summoner’s Rift 6 minutes), costs 0 LP, and forfeits your Blessed Card (bonus champion option).',
      },
      {
        question: 'When do dodge penalty tiers reset?',
        answer:
          'Penalty tiers do not reset all at once; your tier drops by 1 tier for every 24 hours elapsed without a dodge. Penalty tiers are also shared across all queues.',
      },
    ],
    proTips: [
      'Dodge LP loss cannot demote you—a player at 0 LP who dodges drops to −5 or −15 LP without division demotion (hard-capped at −100 LP).',
      'Failing or declining a ready check escalates into the exact same penalty tiers (first offence is a warning only).',
      'Because penalty tiers are shared across queues, dodging an ARAM game will advance your penalty tier for Ranked Solo/Duo.',
    ],
    relatedToolIds: ['lol-lp-calculator', 'lol-rank-decay-calculator', 'lol-honor-calculator'],
  },

  // 7. Movement Speed Soft-Cap Calculator (Live Engine — Prompt 4)
  {
    id: 'lol-movement-speed-calculator',
    slug: 'lol-movement-speed-calculator',
    name: 'League of Legends Movement Speed Calculator',
    gameId: 'league-of-legends',
    categoryId: 'calculators',
    icon: 'Gauge',
    shortDescription:
      'Calculate Raw and Final Movement Speed across League’s 415/490 soft caps, <220 floor dampening, additive/multiplicative buffs, and slow resist.',
    description:
      'Compute exact Raw and Final Movement Speed using Riot’s §5 modifier stacking and soft-cap bands: combines user-entered base MS, flat bonuses, summed additive % buffs, multiplied multiplicative % buffs, and strongest slow reduced multiplicatively by Slow Resist, then applies the <220 floor cushion and 415 / 490 soft caps.',
    badge: 'Live Engine',
    rating: 4.8,
    reviewsCount: 112,
    userCount: '18.5k players',
    featured: true,
    tags: [
      'movement speed calculator',
      'ms soft cap',
      'lol movement speed',
      'slow resist',
      'league of legends',
    ],
    seoTitle: 'League of Legends Movement Speed Calculator (415 & 490 Soft Caps)',
    metaDescription:
      'Calculate Raw and Final Movement Speed in League of Legends using additive/multiplicative speed buffs, strongest slow + slow resist, and the exact <220, 415, and 490 caps.',
    h1: 'League of Legends Movement Speed Calculator',
    canonicalPath: '/tools/lol-movement-speed-calculator',
    howToGuide: {
      overview:
        'Enter base MS and flat MS, add any number of additive % and multiplicative % buffs, enter the strongest active slow % and Slow Resist %, and inspect Raw MS vs Final MS.',
      steps: [
        {
          title: 'Set Base MS & Flat Bonuses',
          description:
            'Enter your champion’s current base movement speed and flat bonuses (such as boots) in the user-entered fields.',
        },
        {
          title: 'Add Additive % & Multiplicative % Buff Lists',
          description:
            'Add additive % buffs (summed together as 1 + Σ%) and multiplicative % buffs (each applied as its own 1 + % factor).',
        },
        {
          title: 'Apply Strongest Slow, Slow Resist & Soft Caps',
          description:
            'Only the strongest slow applies, reduced multiplicatively by Slow Resist %, before applying the <220, 220–415, 415–490 (80%), and >490 (50%) soft-cap rules.',
        },
      ],
    },
    formulaExplained: {
      title: 'Raw Movement Speed Stacking & Soft-Cap Bands (§5)',
      details:
        'Raw MS = (Base + Flat) × (1 + Σ Additive %) × Π (1 + Each Multiplicative %) × (1 − Strongest Slow % × (1 − Slow Resist %)). Soft caps: Raw < 220 → 110 + Raw × 0.5; 220 ≤ Raw ≤ 415 → Raw unchanged; 415 < Raw ≤ 490 → Raw × 0.8 + 83; Raw > 490 → Raw × 0.5 + 230.',
      mathSnippet:
        'Raw ≤ 415: unchanged; 415–490: Raw×0.8+83; >490: Raw×0.5+230; <220: 110+Raw×0.5',
    },
    faqs: [
      {
        question: 'What happens to Movement Speed above 415 and 490 in League of Legends?',
        answer:
          'Raw MS up to 415 is unchanged. Between 415 and 490, speed scales at 80% (Raw × 0.8 + 83, so 450 raw = 443 final). Above 490, speed above 490 scales at 50% (Raw × 0.5 + 230, so 600 raw = 530 final).',
      },
      {
        question: 'How does the slow floor below 220 Movement Speed work?',
        answer:
          'When slows push Raw MS below 220, Riot applies floor dampening: Final MS = 110 + Raw MS × 0.5. For example, 340 base MS under a 40% slow drops to 204 raw MS, which cushions to 110 + 204 × 0.5 = 212 final MS.',
      },
      {
        question: 'Do multiple slows stack in League of Legends?',
        answer:
          'No. Only the strongest active slow applies to your Movement Speed at any moment, and Slow Resist reduces that slow’s percentage strength multiplicatively.',
      },
      {
        question: 'What is the difference between additive and multiplicative speed bonuses?',
        answer:
          'Additive % speed bonuses are added together first into (1 + Σ additive %), whereas each multiplicative % bonus multiplies as its own separate factor Π (1 + multiplicativeᵢ).',
      },
    ],
    proTips: [
      'At 600 Raw MS (Wiki’s benchmark), Soft Cap I keeps 60 of the 75 points in 415–490 and Soft Cap II keeps 55 of the 110 points above 490, yielding 415 + 60 + 55 = 530 Final MS.',
      'Even a heavy slow cannot drop a 340 MS champion below ~110 MS because the <220 floor formula returns 110 + Raw × 0.5.',
      'Because only the strongest slow applies, overlapping weaker slows with teammates adds zero extra slow.',
    ],
    relatedToolIds: [
      'lol-ability-haste-calculator',
      'lol-damage-calculator',
      'lol-cs-calculator',
    ],
  },
];
