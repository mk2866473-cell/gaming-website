/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './gamesAndTools';

export const DOTA2_GAME: GameInfo = {
  id: 'dota2',
  slug: 'dota-2',
  name: 'Dota 2',
  shortName: 'Dota 2',
  tagline: 'Gold economy, hero DPS, armor & EHP, Roshan timers & draft utilities',
  description:
    'Dedicated Dota 2 hub for hero damage and armor effective-HP math, passive gold & GPM/XPM economy pacing, neutral creep timings, and ranked match planners.',
  color: 'from-red-950/60 to-zinc-950',
  borderColor: 'border-red-500/30',
  accentColor: 'text-red-400',
  icon: 'Swords',
  badge: '15 Tools Available',
};

export const DOTA2_TOOLS: ToolItem[] = [
  {
    id: 'dota2-mmr-rank-calculator',
    slug: 'dota2-mmr-rank-calculator',
    name: 'Dota 2 MMR & Rank Calculator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription:
      'Determine your exact Dota 2 medal rank (Herald to Immortal), star progression, MMR gap, estimated wins/games needed to climb, and playerbase percentile.',
    description:
      'Interactive Dota 2 MMR & Rank Calculator. Enter your current Matchmaking Rating (MMR) and ranked win rate to view your active medal tier (Herald through Divine 1–5 stars and Immortal), exact progress toward the next star, net wins needed, matches and hours required to climb, and global rank distribution percentiles.',
    badge: 'Herald to Immortal',
    rating: 4.97,
    reviewsCount: 148,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 mmr calculator',
      'dota rank calculator',
      'dota 2 medal tiers',
      'dota mmr to rank',
      'dota climb calculator',
      'dota 2 percentiles'
    ],
    seoTitle: 'Dota 2 MMR & Rank Calculator – Medal Tiers, Win Rate & Climb Estimator',
    metaDescription:
      'Calculate your Dota 2 medal rank from MMR, star progress, wins needed to rank up, playtime estimates based on win rate, and global playerbase percentiles.',
    h1: 'Dota 2 MMR & Rank Calculator',
    canonicalPath: '/tools/dota2-mmr-rank-calculator',
    howToGuide: {
      overview:
        'Map your Dota 2 MMR directly to medal tiers, estimate games required to hit your target rank, and analyze your ranking standing.',
      steps: [
        {
          title: 'Enter Current MMR',
          description:
            'Input your numerical MMR or pick one of the rank preset benchmarks from Herald (500) to Immortal (6000+).'
        },
        {
          title: 'Set Expected Win Rate',
          description:
            'Adjust your estimated ranked win rate (e.g. 52%, 55%, 60%) and match MMR delta (standard ±25 MMR per solo game).'
        },
        {
          title: 'Review Medal & Climb Forecast',
          description:
            'Inspect your active medal and star, progress percentage, net wins required, estimated total games, hours, and player distribution percentile.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Rank Medal Thresholds & Win Rate Net Gain Math',
      details:
        '• Medal Tier Bands: Medals from Herald to Ancient feature 5 stars spaced ~154 MMR apart (Herald 0–769, Guardian 770–1539, Crusader 1540–2309, Archon 2310–3079, Legend 3080–3849, Ancient 3850–4619). Divine stars scale ~200 MMR each (4620–5619), and Immortal unlocks at 5620+ MMR.\n• Net Rating Per Match: With win rate p and loss rate (1-p) at ±25 MMR per game, Expected Net MMR = 25 × p - 25 × (1 - p) = 25 × (2p - 1). For example, at 56% win rate, net gain is +3.0 MMR per match.\n• Climb Match Count: Games Needed = ceil(ΔMMR / NetMmrPerGame). A 500 MMR climb at 55% win rate (+2.5 MMR/game) takes exactly 200 matches (~110 wins, 90 losses).',
      mathSnippet: 'Net MMR/game = 25 × (2 × WinRate% - 1) | Est. Games = ceil(ΔMMR / Net MMR/game)'
    },
    faqs: [
      {
        question: 'What MMR corresponds to each Dota 2 medal tier?',
        answer:
          'Approximate base thresholds are Herald (0 MMR), Guardian (770 MMR), Crusader (1,540 MMR), Archon (2,310 MMR), Legend (3,080 MMR), Ancient (3,850 MMR), Divine (4,620 MMR), and Immortal (5,620+ MMR). Each tier from Herald to Ancient has 5 stars spaced roughly 154 MMR apart.'
      },
      {
        question: 'How many net wins do I need to advance one star?',
        answer:
          'Advancing one star requires roughly 154 MMR in Herald through Ancient (approximately 6 to 7 unanswered net wins at ±25 MMR per match) and ~200 MMR in Divine (8 net wins).'
      },
      {
        question: 'Can you lose your Dota 2 medal after a losing streak?',
        answer:
          'Under the current Glicko rating system, your visible medal reflects your peak performance bracket during calibration periods, but your numerical MMR updates after every game. If your MMR drops significantly below your medal threshold, your star progress percentage decreases to 0% until your rating recovers.'
      },
      {
        question: 'What is the median rank in Dota 2?',
        answer:
          'The median Dota 2 player sits around Crusader 4 to Archon 1 (~2,250 to 2,350 MMR), representing the 50th percentile. Reaching Legend 1 puts you in the top ~23%, Ancient 1 puts you in the top ~9%, and Immortal represents the top ~0.3% of active ranked players.'
      }
    ],
    proTips: [
      'A 55% win rate yields +2.5 net MMR per match, requiring 200 games to climb an entire medal division (500 MMR).',
      'Prioritize hero comfort pools of 3–4 heroes to maintain a consistent >55% win rate over long ranked grinds.'
    ],
    relatedToolIds: [
      'dota2-hero-counter-picker',
      'dota2-draft-simulator',
      'cs2-premier-rating-planner',
      'lol-lp-calculator',
      'valorant-rr-calculator'
    ]
  },
  {
    id: 'dota2-hero-counter-picker',
    slug: 'dota2-hero-counter-picker',
    name: 'Dota 2 Hero Counter Picker',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'ShieldAlert',
    shortDescription:
      'Select up to 5 enemy heroes from a searchable grid to calculate top counter picks with mechanics breakdowns, spell interactions, and role filters.',
    description:
      'Interactive Dota 2 Hero Counter Picker and draft optimizer. Select up to 5 enemy heroes to analyze specific spell matchups, break mechanics, dispel interactions, and BKB piercing abilities. Ranks counter picks with advantage scores and detailed tactical advice across Carry, Mid, Offlane, and Support roles.',
    badge: 'Draft & Matchups',
    rating: 4.98,
    reviewsCount: 162,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 hero counter picker',
      'dota counter pick',
      'dota 2 counters',
      'dota 2 draft counter',
      'dota hero matchups',
      'dota 2 counter calculator'
    ],
    seoTitle: 'Dota 2 Hero Counter Picker – Best Counter Picks & Draft Matchups',
    metaDescription:
      'Select up to 5 enemy heroes to find the best Dota 2 counter picks. View matchup advantage scores, break mechanics, spell interactions, and role filters.',
    h1: 'Dota 2 Hero Counter Picker',
    canonicalPath: '/tools/dota2-hero-counter-picker',
    howToGuide: {
      overview:
        'Draft effectively against enemy compositions by identifying hard mechanical counters, break abilities, and dispel synergies.',
      steps: [
        {
          title: 'Select Enemy Heroes',
          description:
            'Pick 1 to 5 enemy heroes from the searchable roster or choose one of the quick draft presets.'
        },
        {
          title: 'Filter by Role',
          description:
            'Filter recommended counter picks by Carry, Mid, Offlane, or Support to fit your team draft slot.'
        },
        {
          title: 'Examine Matchup Reasons',
          description:
            'Review spell interactions, BKB-piercing lockdowns, break mechanics, and cross-vulnerability warnings before locking your pick.'
        }
      ]
    },
    formulaExplained: {
      title: 'Counter Matchup Scoring & Interaction Weighting Algorithm',
      details:
        '• Hard Counter Weight (4.0 pts): Direct mechanical shutdown such as AA Ice Blast vs Huskar/Morphling regen, Break vs Bristleback passives, or Axe Call piercing BKB vs PA.\n• Strong Counter Weight (2.5 pts): Significant tactical advantage such as Silence vs mobile spirits, mana burn vs Medusa, or cleave vs illusion armies.\n• Moderate Counter Weight (1.0 pt): General kiting, attack slow, or survivability advantage.\n• Cross-Vulnerability Penalty (−0.8×): Deducts score if one of the other selected enemy heroes is a known counter, helping prevent counter-picked drafts.',
      mathSnippet: 'Advantage Score = Σ(MatchupWeights) - 0.8 × Σ(EnemyCounterPenalties)'
    },
    faqs: [
      {
        question: 'How does the Dota 2 Counter Picker calculate advantages?',
        answer:
          'The algorithm analyzes each selected enemy against a curated interaction database. Hard counters (like Break against passives or strong dispels against long stuns) receive 4 points, strong counters receive 2.5 points, and moderate counters receive 1 point. If another enemy hero in the draft counters the suggestion, an offset penalty is applied to avoid recommending vulnerable heroes.'
      },
      {
        question: 'Which Dota 2 abilities apply Break to disable passive skills?',
        answer:
          'Break can be applied by items like Silver Edge, and by hero abilities such as Viper\'s Nethertoxin, Hoodwink\'s Sharpshooter, Doom\'s Doom (with Aghanim\'s Scepter), and Shadow Demon\'s Demonic Purge (with Scepter). Break disables passives such as Bristleback, Coup de Grace, Blur, and Berserker\'s Blood.'
      },
      {
        question: 'What is the difference between a basic dispel and a strong dispel?',
        answer:
          'A basic dispel (e.g. Eul\'s Scepter, Lotus Orb, Manta Style, Fortune\'s End) removes standard debuffs like slows, silences, and minor damage-over-time. A strong dispel (e.g. Abaddon\'s Aphotic Shield, Legion Commander\'s Press the Attack, Slark\'s Dark Pact) can purge hard crowd control including stuns, taunts, and sleep.'
      },
      {
        question: 'Which disables pierce Black King Bar (BKB / Debuff Immunity)?',
        answer:
          'Notable BKB-piercing disables include Axe\'s Berserker\'s Call, Bane\'s Fiend\'s Grip, Beastmaster\'s Primal Roar, Enigma\'s Black Hole, Legion Commander\'s Duel, Magnus\'s Reverse Polarity, Pudge\'s Dismember and Meat Hook, and Spirit Breaker\'s Nether Strike.'
      }
    ],
    proTips: [
      'Never draft heroes that share the same single-target weakness (e.g. picking two illusion heroes against Earthshaker or Sven).',
      'Prioritize BKB-piercing control when facing high-mobility cores that rush early Black King Bar.'
    ],
    relatedToolIds: [
      'dota2-draft-simulator',
      'dota2-mmr-rank-calculator',
      'lol-lp-calculator',
      'valorant-rr-calculator',
      'gaming-decision-wheel'
    ]
  },
  {
    id: 'dota2-draft-simulator',
    slug: 'dota2-draft-simulator',
    name: 'Dota 2 Captain\'s Mode Draft Simulator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'Users',
    shortDescription:
      'Simulate 5v5 competitive Dota 2 Captain\'s Mode pick and ban phases against situational AI with full team synergy and matchup reports.',
    description:
      'Interactive 5v5 Dota 2 Captain\'s Mode draft simulator. Draft as Radiant or Dire through all 3 phases (7 bans, 5 picks each) against an adaptive AI captain. Features live role tracking, initiation and crowd control analysis, power spike forecasts, and post-draft team synergy ratings.',
    badge: '5v5 Captain\'s Mode',
    rating: 4.96,
    reviewsCount: 134,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 draft simulator',
      'dota captains mode',
      'dota 2 pick ban simulator',
      'dota draft practice',
      'dota 2 team synergy',
      'dota 5v5 draft'
    ],
    seoTitle: 'Dota 2 Captain\'s Mode Draft Simulator – 5v5 Pick & Ban vs AI',
    metaDescription:
      'Simulate 5v5 Dota 2 Captain\'s Mode picks and bans against situational AI. Practice drafting strategies, role balance, power spikes, and team synergy reports.',
    h1: 'Dota 2 Captain\'s Mode Draft Simulator',
    canonicalPath: '/tools/dota2-draft-simulator',
    howToGuide: {
      overview:
        'Practice competitive Captain\'s Mode drafting by alternating bans and picks across 3 official tournament phases against an adaptive AI captain.',
      steps: [
        {
          title: 'Select Your Faction',
          description:
            'Choose to draft as Radiant (First Pick / Ban) or Dire (Second Pick with Phase 3 counter-pick privilege).'
        },
        {
          title: 'Navigate Official Pick & Ban Phases',
          description:
            'Execute 7 bans and 5 picks across Phase 1, Phase 2, and Phase 3, reacting to AI counter-picks and role commitments.'
        },
        {
          title: 'Analyze Synergy & Matchups',
          description:
            'Review teamfight initiation, crowd control capacity, physical vs magic balance, power spikes, and direct lane matchups.'
        }
      ]
    },
    formulaExplained: {
      title: 'Captain\'s Mode Turn Structure & Synergy Evaluation Algorithm',
      details:
        '• Turn Structure (24 Steps): Phase 1 (4 bans each, 2 picks each: Radiant Pick 1, Dire Pick 1–2, Radiant Pick 2); Phase 2 (3 bans each, 2 picks each: Radiant Pick 3, Dire Pick 3, Radiant Pick 4, Dire Pick 4); Phase 3 (1 ban each, 1 pick each: Radiant Pick 5, Dire Pick 5).\n• Synergy Radar (0–100): Calculated from 6 core pillars—Initiation, Crowd Control, Physical DPS, Magic Burst, Sustain & Saves, and Waveclear.\n• Head-to-Head Differential: Compares cross-hero hard counters (+3 pts) and strong counters (+1.5 pts) between all 5 Radiant and Dire heroes to determine team draft advantage.',
      mathSnippet: 'Draft Edge = Σ(Radiant Counter Points) - Σ(Dire Counter Points) | Synergy = (Σ(Pillars) / 6)'
    },
    faqs: [
      {
        question: 'What is the exact pick and ban order in Dota 2 Captain\'s Mode?',
        answer:
          'Official Captain\'s Mode features 24 total turns: Phase 1 has 4 bans each followed by 2 picks each (Radiant 1st pick, Dire picks 2 and 3, Radiant pick 4). Phase 2 has 3 bans each followed by 2 picks each. Phase 3 has 1 ban each followed by the final 5th pick for each team.'
      },
      {
        question: 'How does the AI Captain make drafting decisions?',
        answer:
          'The AI captain prioritizes role balance (securing Pos 1 Carry, Pos 2 Mid, Pos 3 Offlane, and Support duos) while analyzing human picks in real time. In ban phases, it bans high-threat counters to its existing heroes. In pick phases, it scores candidates based on role fulfillment and mechanical advantages against the player\'s draft.'
      },
      {
        question: 'Why is first pick vs second pick strategically important?',
        answer:
          'First pick (Radiant) guarantees securing the single highest-priority meta hero of the patch in Phase 1. Second pick (Dire) receives the \"double pick\" in Phase 1 (Picks 2 and 3 together) and the final 24th pick of the draft in Phase 3, allowing an uncounterable last-pick core.'
      },
      {
        question: 'What makes a balanced 5v5 team draft in Dota 2?',
        answer:
          'A successful Dota 2 composition balances reliable initiation (e.g. Blink stunners), waveclear to defend high ground, mixed physical and magic damage to counter defensive itemization, and at least one dedicated defensive save or sustain mechanism.'
      }
    ],
    proTips: [
      'Save your carry or mid pick for Phase 3 when possible to avoid getting hard-countered in lane.',
      'Always secure at least two forms of reliable hard crowd control before closing Phase 2.'
    ],
    relatedToolIds: [
      'dota2-hero-counter-picker',
      'dota2-mmr-rank-calculator',
      'dota2-item-build-planner',
      'lol-lp-calculator',
      'cs2-premier-rating-planner'
    ]
  },
  {
    id: 'dota2-item-build-planner',
    slug: 'dota2-item-build-planner',
    name: 'Dota 2 Item Build Planner',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'ShoppingBag',
    shortDescription:
      'Pick any Dota 2 hero and build item progression timelines to calculate total gold cost, GPM timing estimates, and complete combat stats summary.',
    description:
      'Interactive Dota 2 Item Build Planner and stats simulator. Choose your hero and level, queue starting, early, mid, and late-game items into an adjustable build order timeline, estimate item timings by target GPM, and inspect combined Attributes, HP, Mana, Armor, Physical EHP, Attack Damage, and Magic Resistance.',
    badge: 'Build Order & Stats',
    rating: 4.97,
    reviewsCount: 118,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 item build planner',
      'dota item cost calculator',
      'dota 2 stats calculator',
      'dota build timeline',
      'dota 2 gold timing',
      'dota ehp build calculator'
    ],
    seoTitle: 'Dota 2 Item Build Planner – Gold Cost, Build Timeline & Stats Summary',
    metaDescription:
      'Plan Dota 2 item builds for any hero. Calculate total gold cost, GPM item timings, build order progression, armor EHP, attack damage, and stats summary.',
    h1: 'Dota 2 Item Build Planner',
    canonicalPath: '/tools/dota2-item-build-planner',
    howToGuide: {
      overview:
        'Design efficient Early, Mid, and Late-game Dota 2 item progressions with live gold timing forecasts and hero combat stat totals.',
      steps: [
        {
          title: 'Select Hero, Level & Target GPM',
          description:
            'Choose your hero from the roster, set your target hero level (1–30), and enter your expected Gold Per Minute (GPM) farming pace.'
        },
        {
          title: 'Build Your Item Timeline',
          description:
            'Filter the item catalog by Starting, Boots, Damage, Defense, or Caster to queue items, reorder purchase priority, and tag early/mid/late phases.'
        },
        {
          title: 'Review Total Gold & Stats Summary',
          description:
            'Inspect cumulative gold cost, estimated minute timings, and combined Hero + Item Strength, Agility, Intelligence, Attack Damage, Armor EHP, and Magic Resistance.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Gold Timing, Attribute Scaling & Combat Stats Formulas',
      details:
        '• Cumulative Timing ETA: Estimated Minute = max(0, Cumulative Gold − 600 Starting Gold) ÷ Target GPM. For example, reaching 11,500g cumulative net worth at 550 GPM takes ~19:49 match time.\n• Primary Stat Scaling: Strength grants +22 Max HP and +0.1 HP Regen/pt; Agility grants +1 Attack Speed and +0.167 Armor/pt; Intelligence grants +12 Max Mana, +0.05 Mana Regen/pt, and +0.1% Base Magic Resistance/pt. Universal heroes gain +0.7 Attack Damage per point across all three attributes.\n• Physical EHP & Magic Resistance: Physical EHP = Max HP ÷ [1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|)]. Item magic resistance stacks multiplicatively from heroes\' 25% base magic resistance.',
      mathSnippet: 'Timing (min) = (CumulGold − 600) ÷ GPM | Phys EHP = HP ÷ [1 − (0.06×Armor)/(1+0.06×|Armor|)]'
    },
    faqs: [
      {
        question: 'How does the Dota 2 Item Build Planner calculate item timings?',
        answer:
          'Starting from your 600 initial gold at the beginning of a match, the planner divides remaining cumulative item cost by your chosen GPM rate. Marking an early item such as Magic Wand or Bracer as Sold keeps its gold spend inside Total Build Gold while excluding it from your final 6-slot combat stats.'
      },
      {
        question: 'Do boots movement speed bonuses stack in Dota 2?',
        answer:
          'No. Flat movement speed bonuses from multiple Boots upgrades (such as Power Treads and Phase Boots) do not stack—the game uses only the single highest boots movement speed bonus, while percentage movement speed buffs like Sange and Yasha stack normally.'
      },
      {
        question: 'Why does Aghanim\'s Shard take zero inventory slots?',
        answer:
          'Aghanim\'s Shard (1,400 gold) is automatically consumed upon purchase, permanently unlocking or upgrading a hero ability without consuming one of your 6 active inventory slots.'
      },
      {
        question: 'How do Strength, Agility, and Intelligence affect hero stats?',
        answer:
          'Every point of Strength adds +22 Max Health and +0.1 HP regen, Agility adds +1 Attack Speed and +0.167 Armor, and Intelligence adds +12 Max Mana, +0.05 Mana regen, and +0.1% Magic Resistance. Primary attribute heroes gain +1 Attack Damage per primary point, whereas Universal heroes gain +0.7 Attack Damage per attribute point of any color.'
      }
    ],
    proTips: [
      'Avoid banking on two ultra-expensive late-game items back-to-back without a mid-game survival or farming accelerator (like BKB or Maelstrom).',
      'Toggling early Bracers, Wraith Bands, or Magic Wand to Sold shows realistic late-game 6-slot stats without losing track of early gold spent.'
    ],
    relatedToolIds: [
      'dota2-hero-counter-picker',
      'dota2-draft-simulator',
      'dota2-mmr-rank-calculator',
      'lol-lp-calculator',
      'cs2-economy-planner'
    ]
  },
  {
    id: 'dota2-damage-calculator',
    slug: 'dota2-damage-calculator',
    name: 'Dota 2 Damage & Armor Calculator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Calculate physical damage vs armor reduction, magic damage vs multiplicative magic resistance, EHP, and hits-to-kill with or without equipped items.',
    description:
      'Interactive Dota 2 Damage, Armor & Magic Resistance Calculator. Compute exact physical damage using Dota 2\'s armor formula, stack multiplicative magic resistance, toggle attacker and defender items (Desolator, Assault Cuirass, Shiva\'s Guard, Pipe of Insight, Eternal Shroud, BKB, Kaya), and compare base no-item damage against full-item combat values side-by-side.',
    badge: 'Armor & Magic Res',
    rating: 4.96,
    reviewsCount: 94,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 damage calculator',
      'dota 2 armor formula calculator',
      'dota 2 magic resistance calculator',
      'dota 2 effective hp calculator',
      'dota 2 physical vs magic damage'
    ],
    seoTitle: 'Dota 2 Damage Calculator — Armor Reduction, Magic Resistance & EHP',
    metaDescription:
      'Calculate Dota 2 physical damage vs armor, magic damage vs multiplicative magic resistance, Effective HP, and hits-to-kill with and without items.',
    h1: 'Dota 2 Damage & Armor Calculator',
    canonicalPath: '/tools/dota2-damage-calculator',
    howToGuide: {
      overview:
        'Evaluate post-mitigation Physical and Magic damage, Effective HP, and Hits/Casts to Kill with a live Without Items vs With Equipped Items comparison.',
      steps: [
        {
          title: 'Set Attacker Damage & Defender Base Stats',
          description:
            'Pick a realistic combat scenario preset or adjust Attacker Raw Physical/Magic Damage alongside Defender Max HP, Base Armor, and Base Magic Resistance.'
        },
        {
          title: 'Toggle Offensive & Defensive Items',
          description:
            'Activate Attacker items (Desolator, Assault Cuirass, Kaya, Ethereal Blade) and Defender survival items (Shiva\'s Guard, Blade Mail, Eternal Shroud, Pipe of Insight, Black King Bar).'
        },
        {
          title: 'Compare Without vs With Items & Armor Curve',
          description:
            'Inspect side-by-side post-mitigation damage, Effective HP, hits/casts to kill, and the −15 to +40 Armor Reduction Reference Curve.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Physical Armor & Multiplicative Magic Resistance Formulas',
      details:
        '• Physical Armor Multiplier: Damage Multiplier = 1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|). Each positive point of armor adds +6% base HP to Physical EHP linearly, while negative armor amplifies physical damage toward 200%.\n• Multiplicative Magic Resistance: Total Magic Resistance = 1 − ∏(1 − R_i), combining base hero resistance with Cloak, Eternal Shroud, Pipe of Insight, and BKB.\n• Barriers & Damage Block: Flat physical damage block (Crimson Guard) and magic barriers (Pipe of Insight) absorb damage before or alongside percentage mitigation.',
      mathSnippet: 'PhysMult = 1 − (0.06 × Armor)/(1 + 0.06 × |Armor|) | MagicRes = 1 − ∏(1 − R_i)'
    },
    faqs: [
      {
        question: 'How does Dota 2 armor reduction work mathematically?',
        answer:
          'Dota 2 uses the formula Damage Multiplier = 1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|). Because each positive point of armor increases Effective Physical HP by exactly 6% of your base HP linearly, armor never suffers diminishing returns on survivability—going from 20 to 30 armor adds the exact same +60% base-HP EHP as going from 0 to 10 armor.'
      },
      {
        question: 'Does negative armor increase physical damage taken?',
        answer:
          'Yes. Armor reductions like Desolator (-6) and Assault Cuirass (-5) can push an enemy below 0 armor. With the absolute-value denominator (1 + 0.06 × |Armor|), negative armor multiplies incoming physical damage up to a theoretical 2.0× cap (for example, -10 armor results in 1.375× physical damage taken).'
      },
      {
        question: 'How does magic resistance stack in Dota 2?',
        answer:
          'Percentage magic resistance sources stack multiplicatively rather than additively. If a hero has 25% base magic resistance and buys Cloak (+20%), total resistance is 1 − (1 − 0.25) × (1 − 0.20) = 40% magic resistance, not 45%.'
      },
      {
        question: 'What is the difference between Without Items and With Items comparison?',
        answer:
          'The Without Items column evaluates pure hero-vs-hero baseline stats (your attacker raw physical/magic numbers against defender base HP, base armor, and base magic resistance). The With Items column applies all selected offensive debuffs, spell amp, armor items, magic resistance items, and damage barriers so you can quantify item gold impact instantly.'
      }
    ],
    proTips: [
      'Armor reduction (Desolator + Assault Cuirass) yields huge percentage damage spikes against low-armor supports sitting between 2 and 8 armor.',
      'Pair raw Max Health items with Armor or Magic Resistance items—EHP multiplies HP by mitigation, making combined defenses vastly stronger than stacking HP alone.'
    ],
    relatedToolIds: [
      'dota2-item-build-planner',
      'dota2-hero-counter-picker',
      'dota2-draft-simulator',
      'dota2-mmr-rank-calculator',
      'lol-damage-calculator'
    ]
  },
  {
    id: 'dota2-attribute-stats-calculator',
    slug: 'dota2-attribute-stats-calculator',
    name: 'Dota 2 Attribute & Stats Calculator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'Activity',
    shortDescription:
      'Convert STR, AGI, and INT attributes into derived HP, Mana, Armor, Attack Speed, HP/Mana Regen, Magic Resistance, and DPS.',
    description:
      'Interactive Dota 2 Attribute & Derived Stats Calculator. Select any hero preset or input custom Strength, Agility, and Intelligence attributes with level growth and item bonuses to calculate exact Max Health, HP regen, Max Mana, Mana regen, Armor, Physical EHP, Attack Speed, Attacks Per Second, and Universal damage scaling.',
    badge: 'STR · AGI · INT',
    rating: 4.98,
    reviewsCount: 106,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 attribute calculator',
      'dota 2 stats calculator',
      'dota str agi int formula',
      'dota 2 hp per strength',
      'dota 2 armor per agility',
      'dota universal hero damage calculator'
    ],
    seoTitle: 'Dota 2 Attribute & Stats Calculator — STR, AGI, INT to HP, Mana & Armor',
    metaDescription:
      'Calculate Dota 2 derived stats from Strength, Agility, and Intelligence. See exact HP (+22), Mana (+12), Armor (+0.167), Attack Speed, Regen, and Universal damage.',
    h1: 'Dota 2 Attribute & Stats Calculator',
    canonicalPath: '/tools/dota2-attribute-stats-calculator',
    howToGuide: {
      overview:
        'Convert any hero’s Strength, Agility, and Intelligence into combat-ready survivability, mana pools, physical defense, attack speed, and damage.',
      steps: [
        {
          title: 'Select Hero Preset & Target Level',
          description:
            'Choose from Strength, Agility, Intelligence, or Universal hero archetypes (or Custom Hero) and adjust the hero level slider from 1 to 30 to apply natural attribute gains.'
        },
        {
          title: 'Fine-Tune STR, AGI, and INT',
          description:
            'Adjust base attributes, growth per level, manual bonus attributes, or quick-equip popular stat items like Iron Branch, Bracer, Power Treads, Eye of Skadi, or Apex.'
        },
        {
          title: 'Review Derived Combat Metrics',
          description:
            'Examine real-time Max HP (+22/STR), HP Regen (+0.1/s), Max Mana (+12/INT), Armor (+1/6 AGI), Physical EHP, Attack Speed (+1/AGI), and Universal damage scaling (+0.7 per all stats).'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Attribute Conversion & Derived Scaling Formulas',
      details:
        '• Strength Scaling: 1 STR grants +22 Max Health and +0.1 HP Regen/sec. If Primary Attribute is Strength, it also provides +1 Attack Damage.\n• Agility Scaling: 1 AGI grants +0.167 Armor (1 Armor per 6 Agility) and +1 Attack Speed. If Primary Attribute is Agility, it also provides +1 Attack Damage.\n• Intelligence Scaling: 1 INT grants +12 Max Mana, +0.05 Mana Regen/sec, and +0.1% base Magic Resistance. If Primary Attribute is Intelligence, it also provides +1 Attack Damage.\n• Universal Attribute Damage: Universal heroes gain +0.7 Attack Damage per point of ANY attribute (Total STR + Total AGI + Total INT) × 0.7.\n• Physical EHP: Effective Physical HP = Max HP ÷ [1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|)].',
      mathSnippet: 'HP = 120 + 22×STR | Armor = Base + AGI/6 | Mana = 120 + 12×INT | Univ Dmg = 0.7 × (STR + AGI + INT)'
    },
    faqs: [
      {
        question: 'How much HP does 1 Strength give in Dota 2?',
        answer:
          'Each point of Strength grants +22 Max Health and +0.1 HP regeneration per second. A hero with 100 total Strength gains +2,200 Health and +10 HP/s regeneration.'
      },
      {
        question: 'How does Agility convert into Armor and Attack Speed?',
        answer:
          'Every 1 point of Agility grants +1 Attack Speed and exactly 1/6 Armor (~0.167 Armor). Therefore, gaining 6 Agility gives +1 full point of Armor and +6 Attack Speed.'
      },
      {
        question: 'How does damage work for Universal heroes in Dota 2?',
        answer:
          'Universal heroes do not gain 1 damage per primary attribute. Instead, they gain +0.7 Attack Damage from EVERY point of Strength, Agility, and Intelligence combined. An all-attribute item like Eye of Skadi (+22 all stats = 66 total attributes) yields +46.2 Attack Damage for Universal heroes.'
      },
      {
        question: 'Does Intelligence increase magic resistance in Dota 2?',
        answer:
          'Yes. Every point of Intelligence increases base magic resistance by +0.1%. For example, a hero with 70 Intelligence receives +7.0% bonus base magic resistance, scaling their starting 25% hero magic resistance up to 32.0% before item passives.'
      }
    ],
    proTips: [
      'All-stat items (such as Eye of Skadi and Ultimate Orb) provide immense offensive value on Universal heroes while simultaneously bolstering Armor, HP, and Mana pools.',
      'Check your hero\'s Base Attack Time (BAT)—heroes with 1.4 BAT (like Juggernaut and Anti-Mage) convert Attack Speed into hits per second ~21% faster than standard 1.7 BAT heroes.'
    ],
    relatedToolIds: [
      'dota2-damage-calculator',
      'dota2-item-build-planner',
      'dota2-hero-counter-picker',
      'dota2-draft-simulator',
      'dota2-mmr-rank-calculator'
    ]
  },
  {
    id: 'dota2-roshan-timer',
    slug: 'dota2-roshan-timer',
    name: 'Dota 2 Roshan & Aegis Timer',
    gameId: 'dota2',
    categoryId: 'timers',
    icon: 'Clock',
    shortDescription:
      'Track Aegis of the Immortal 5:00 expiry, 8:00–11:00 Roshan respawn window alerts with sound toggle, chat copy timestamps, and Cheese/Shard drop notes.',
    description:
      'Interactive Dota 2 Roshan Timer & Respawn Tracker. Hit Start at Roshan death to count down the 5:00 Aegis of the Immortal expiry and 8:00–11:00 randomized Roshan respawn window with optional audio chimes, match clock timestamps, Radiant/Dire day-night pit indicators, and Cheese/Shard/Refresher drop tracking.',
    badge: '5:00 Aegis · 8–11m Rosh',
    rating: 4.97,
    reviewsCount: 112,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 roshan timer',
      'dota 2 aegis timer',
      'roshan respawn window',
      'dota 2 roshan drops cheese shard',
      'dota aegis countdown'
    ],
    seoTitle: 'Dota 2 Roshan Timer — Aegis 5:00 Expiry, 8–11 Min Respawn & Sound Alerts',
    metaDescription:
      'Live Dota 2 Roshan Timer with 5:00 Aegis expiry countdown, 8:00–11:00 respawn window sound alerts, match clock chat copy, and Cheese, Shard & Refresher drop notes.',
    h1: 'Dota 2 Roshan & Aegis Timer',
    canonicalPath: '/tools/dota2-roshan-timer',
    howToGuide: {
      overview:
        'Start the live countdown immediately upon Roshan\'s death to track Aegis expiry, the 8–11 minute respawn window, audio alert checkpoints, and second/third kill drops.',
      steps: [
        {
          title: 'Click Start at Roshan Death',
          description:
            'Hit the Start at Roshan Death button the moment Roshan is slain (and optionally enter your in-game match clock MM:SS to auto-generate team chat timestamps).'
        },
        {
          title: 'Monitor Aegis 5:00 & 8:00–11:00 Window',
          description:
            'Watch the live 5:00 Aegis countdown, 8:00 minimum respawn warning, and 11:00 guaranteed respawn bar with toggleable Web Audio alert chimes.'
        },
        {
          title: 'Check Kill Drops & Copy Chat Line',
          description:
            'Switch between 1st, 2nd, and 3rd+ Roshan kills to verify Cheese, Aghanim\'s Shard/Banner, and Refresher Shard drops, then copy the formatted match clock line for team chat.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Roshan Timings, Pit Cycle & Escalating Drop Rules',
      details:
        '• Aegis Expiry Window: Aegis of the Immortal lasts exactly 5:00 (300 seconds) from pickup. If unused when expiring, it restores the carrier\'s HP and Mana to full over 5 seconds.\n• Randomized Respawn Window: Roshan respawns at a random second between 8:00 (480s) and 11:00 (660s) after death. Teams cannot know the exact second unless tracking with vision or audio cues.\n• Day/Night Pit Rotation: Dota 2 alternates 5-minute Daytime (Radiant Bottom-Right pit) and 5-minute Nighttime (Dire Top-Left pit) cycles.\n• Escalating Kill Rewards: 1st Kill drops Aegis; 2nd+ Kills add Cheese (2,500 HP / 1,500 Mana) and Roshan\'s Banner; 3rd+ Kills add Refresher Shard (Night) or Aghanim\'s Blessing (Day).',
      mathSnippet: 'Aegis Expiry = Death + 5:00 | Min Spawn = Death + 8:00 | Max Spawn = Death + 11:00'
    },
    faqs: [
      {
        question: 'How long is the Dota 2 Roshan respawn timer?',
        answer:
          'Roshan respawns randomly between 8 minutes (480 seconds) and 11 minutes (660 seconds) after his death. Because the exact second is randomized inside this 3-minute window, pro players record the death clock immediately to track both the +8:00 earliest spawn and +11:00 guaranteed spawn.'
      },
      {
        question: 'How long does Aegis of the Immortal last before expiring?',
        answer:
          'Aegis of the Immortal lasts 5 minutes (300 seconds) from the moment it is picked up. If the carrier does not die within those 5 minutes, Aegis expires and rapidly regenerates the hero\'s HP and Mana to 100%.'
      },
      {
        question: 'When does Roshan drop Cheese, Shard, Banner, and Refresher Shard?',
        answer:
          'Every Roshan kill drops Aegis of the Immortal. Starting on the 2nd Roshan kill, Roshan also drops Cheese (instant 2,500 HP and 1,500 Mana heal, or combine with Healing Lotus for Block of Cheese) and Roshan\'s Banner. On the 3rd+ kill, Roshan additionally drops Refresher Shard (Night kill) or Aghanim\'s Blessing (Day kill), while Aghanim\'s Shard is purchasable from 15:00.'
      },
      {
        question: 'How do teams type Roshan timers in Dota 2 chat?',
        answer:
          'Players copy the match clock when Roshan dies and add +5:00 for Aegis expiry, +8:00 for earliest respawn, and +11:00 for latest respawn (e.g., if Roshan dies at 22:15: "27:15 aegis | 30:15 - 33:15 rosh").'
      }
    ],
    proTips: [
      'Place deep observer wards around 7:30 after Roshan\'s death so your team sees whether the enemy moves toward the active Day/Night pit before the 8:00 window opens.',
      'Watch the 5-minute Day/Night switch: even 10-minute intervals are Daytime (Radiant pit), while odd 5-minute intervals are Nighttime (Dire pit).'
    ],
    relatedToolIds: [
      'dota2-draft-simulator',
      'dota2-item-build-planner',
      'dota2-damage-calculator',
      'dota2-attribute-stats-calculator',
      'lol-objective-timer'
    ]
  },
  {
    id: 'dota2-buyback-calculator',
    slug: 'dota2-buyback-calculator',
    name: 'Dota 2 Buyback Cost & Cooldown Calculator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription:
      'Calculate exact Dota 2 buyback gold cost (200 + Net Worth ÷ 13), fixed 8:00 cooldown, +25s respawn penalty, death gold loss, and safe gold reserve.',
    description:
      'Interactive Dota 2 Buyback Cost & Cooldown Calculator. Enter your Hero Level (1–30), Total Net Worth, Current Gold, Reliable Gold, and GPM to calculate exact Buyback Cost, fixed 8-minute (480s) cooldown, base respawn duration, +25-second next-death respawn penalty, and safe spendable gold without sacrificing buyback readiness.',
    badge: '200 + NW/13 · 8:00 CD',
    rating: 4.96,
    reviewsCount: 98,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 buyback calculator',
      'dota 2 buyback cost formula',
      'dota buyback cooldown',
      'dota 2 respawn time by level',
      'dota death gold loss'
    ],
    seoTitle: 'Dota 2 Buyback Calculator — Gold Cost, 8:00 Cooldown & Respawn Penalty',
    metaDescription:
      'Calculate Dota 2 Buyback gold cost (200 + Net Worth / 13), fixed 8:00 cooldown, death unreliable gold loss, and +25s respawn penalty by Hero Level.',
    h1: 'Dota 2 Buyback Cost & Cooldown Calculator',
    canonicalPath: '/tools/dota2-buyback-calculator',
    howToGuide: {
      overview:
        'Determine exact buyback gold requirements, cooldown rules, and safe spendable gold margins across every hero level and net worth stage.',
      steps: [
        {
          title: 'Set Hero Level & Net Worth',
          description:
            'Pick a match stage preset or adjust your Hero Level (1–30) and Total Net Worth to compute Base Respawn time and exact Buyback Cost (200 + NW ÷ 13).'
        },
        {
          title: 'Enter Current & Reliable Gold',
          description:
            'Input your Current Gold and Reliable Gold to subtract potential unreliable death loss (NW ÷ 40) and confirm whether you can buy back immediately after dying.'
        },
        {
          title: 'Inspect Cooldown & Spendable Surplus',
          description:
            'Verify the 8:00 (480s) cooldown, +25s next-death respawn penalty, surplus gold safe to spend on items, or minutes needed at your GPM to secure buyback.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Buyback Cost, Death Gold Loss & Respawn Penalty Formulas',
      details:
        '• Buyback Gold Cost: Cost = 200 + (Net Worth ÷ 13). For example, a 26,000 Net Worth carry pays 2,200 gold to buy back immediately.\n• Fixed Buyback Cooldown: 8 minutes (480 seconds), completely unaffected by Cooldown Reduction (Octarine Core, Arcane Rune, or Spell Prism).\n• Unreliable Gold Loss on Death: Dying removes up to (Net Worth ÷ 40) unreliable gold before Buyback is triggered; Safe Total Reserve = Buyback Cost + (Net Worth ÷ 40).\n• Respawn Penalty: Buying back adds a +25 second respawn penalty to your hero\'s next death duration.',
      mathSnippet: 'Buyback Cost = 200 + (NW ÷ 13) | Cooldown = 480s (8:00) | Safe Reserve = Cost + (NW ÷ 40)'
    },
    faqs: [
      {
        question: 'What is the exact buyback cost formula in Dota 2?',
        answer:
          'Dota 2 calculates Buyback Cost using the formula 200 + (Net Worth ÷ 13). Every 1,300 Net Worth gained adds exactly 100 gold to your buyback cost, scaling from ~446g at 3,200 NW up to 2,200g at 26,000 NW and 3,431g at 42,000 NW.'
      },
      {
        question: 'How long is the Dota 2 buyback cooldown and can it be reduced?',
        answer:
          'Buyback has a strict 8-minute (480-second) cooldown from the moment it is used. Unlike hero abilities and active items, Buyback cooldown cannot be reduced by Octarine Core, neutral items, or Arcane Rune.'
      },
      {
        question: 'Why does Hero Level matter when calculating buyback?',
        answer:
          'Your Hero Level (1–30) determines your base death respawn duration—from 12 seconds at Level 1 up to 100 seconds at Levels 25–30. When you use Buyback, it instantly bypasses that timer but adds a +25 second penalty onto your next death\'s respawn duration (raising a Level 25 core from 100s to 125s).'
      },
      {
        question: 'How much gold do I need to die AND still have buyback?',
        answer:
          'Because dying deducts up to (Net Worth ÷ 40) of your unreliable gold first, you need enough total gold to survive the death loss and still pay Buyback Cost—unless your Reliable Gold alone covers the full Buyback Cost.'
      }
    ],
    proTips: [
      'Before spending gold on a late-game component like Eaglesong or Mystic Staff, check your surplus above Safe Total Reserve so a surprise smoke gank cannot trap you in a 100-second death timer.',
      'Hold Reliable Gold (hero kill bounties, Roshan/tower bounties, Hand of Midas) as your emergency buyback floor, since Reliable Gold is never lost on death.'
    ],
    relatedToolIds: [
      'dota2-roshan-timer',
      'dota2-item-build-planner',
      'dota2-damage-calculator',
      'dota2-mmr-rank-calculator',
      'lol-lp-calculator'
    ]
  },
  {
    id: 'dota2-xp-level-calculator',
    slug: 'dota2-xp-level-calculator',
    name: 'Dota 2 XP & Level Calculator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Calculate Dota 2 XP to next or target level (1–30), melee & ranged creep XP values, deny splits, and Tome of Knowledge / Wisdom Rune XP by match timing.',
    description:
      'Interactive Dota 2 XP & Level Progression Calculator. Check exact XP required to reach Levels 2 through 30, convert XP gaps into Melee (57 XP) and Ranged (69 XP) creep waves across Solo, Dual, or Trilane splits, and track scaling Tome of Knowledge (700 + 135×n) and 7-minute Wisdom Rune XP rewards.',
    badge: 'Creep XP · Tome · Lvl 1–30',
    rating: 4.97,
    reviewsCount: 91,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 xp calculator',
      'dota 2 level xp table',
      'dota 2 creep xp values',
      'tome of knowledge xp scaling',
      'dota 2 wisdom rune xp'
    ],
    seoTitle: 'Dota 2 XP & Level Calculator — Creep XP, Levels 1–30 & Tome Scaling',
    metaDescription:
      'Calculate Dota 2 XP to next level, Melee (57 XP) & Ranged (69 XP) wave values, lane XP splits, and Tome of Knowledge / Wisdom Rune XP by timing.',
    h1: 'Dota 2 XP & Level Calculator',
    canonicalPath: '/tools/dota2-xp-level-calculator',
    howToGuide: {
      overview:
        'Plan level spikes from 1 to 30 by calculating exact XP gaps, creep waves needed under solo or dual sharing, and Tome of Knowledge or Wisdom Rune timing boosts.',
      steps: [
        {
          title: 'Set Current Level, Progress & Target Level',
          description:
            'Adjust your current hero level (1–29), current XP bar percentage, and desired target level (up to Level 30 at 67,100 total XP).'
        },
        {
          title: 'Choose Lane Hero Split & XPM Pace',
          description:
            'Select Solo (100%), Dual (50%), or Trio (33%) XP range sharing and enter your XPM pace to compute exact standard waves and minutes needed.'
        },
        {
          title: 'Compare Tome of Knowledge & Wisdom Timings',
          description:
            'Adjust the Tome # (10-min intervals) or Wisdom Rune match minute (7-min intervals) to preview instant XP boosts and immediate level jumps.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Level XP Progression, Creep Values & Tome Timing Formulas',
      details:
        '• Lane Creep XP: Melee Creep grants 57 XP, Ranged Creep grants 69 XP, Flagbearer grants 57 XP, and Siege Creep grants 88 XP. One standard wave (3 Melee + 1 Ranged) totals 240 XP—exactly Level 2 in a solo lane. Denied creeps grant 50% XP to enemies.\n• XP Sharing: All allied heroes within 1,500 range split creep XP equally (100% Solo, 50% Dual, 33.3% Trio).\n• Tome of Knowledge Scaling: First Tome grants 700 XP; each subsequent Tome adds +135 XP (700, 835, 970, 1,105, 1,240...).\n• Wisdom Rune Scaling: Every 7-minute cycle adds +280 XP (280 at 7:00, 560 at 14:00, 840 at 21:00), awarded to both the capturer and the lowest-XP ally.',
      mathSnippet: 'Std Wave = 3×57 + 69 = 240 XP | Tome(n) = 700 + 135×(n−1) | Wisdom(m) = 280 × floor(m/7)'
    },
    faqs: [
      {
        question: 'How much XP do Melee and Ranged creeps give in Dota 2?',
        answer:
          'A Melee Creep grants 57 XP and a Ranged Creep grants 69 XP. A full early-game wave (3 Melee + 1 Ranged) equals exactly 240 XP—enough for a solo laner to reach Level 2 on the very first wave unless creeps are denied (50% XP penalty).'
      },
      {
        question: 'How much XP does Tome of Knowledge give by timing?',
        answer:
          'Tome of Knowledge scales by how many tomes your team has purchased: the 1st Tome (10:00) grants 700 XP, and each subsequent Tome adds +135 XP (835 at 20:00, 970 at 30:00, 1,105 at 40:00, and 1,240 at 50:00).'
      },
      {
        question: 'How much XP does a Wisdom Rune give every 7 minutes?',
        answer:
          'Wisdom Runes (and Wisdom Shrines) spawn every 7 minutes and grant 280 XP multiplied by the number of 7-minute intervals elapsed (280 at 7:00, 560 at 14:00, 840 at 21:00, 1,120 at 28:00), delivering that XP to both the collector and the lowest-XP teammate.'
      },
      {
        question: 'How much total XP is needed for Level 6, Level 18, and Level 30?',
        answer:
          'Heroes require 2,400 total XP to hit Level 6 (ultimate spike), 20,400 total XP for Level 18 (level 3 ultimate), 39,600 total XP for Level 25, and 67,100 total XP to reach Level 30 max level.'
      }
    ],
    proTips: [
      'Always contest or secure the Ranged Creep (69 XP)—losing a Ranged Creep to a deny drops your enemy\'s XP lead by 34.5 XP per wave.',
      'Timing a 7:00 or 14:00 Wisdom Rune steal on an enemy support creates a massive 560 to 1,120 net team XP swing toward Level 6 ultimates.'
    ],
    relatedToolIds: [
      'dota2-buyback-calculator',
      'dota2-attribute-stats-calculator',
      'dota2-roshan-timer',
      'dota2-item-build-planner',
      'lol-account-level-calculator'
    ]
  },
  {
    id: 'dota2-last-hit-trainer',
    slug: 'dota2-last-hit-trainer',
    name: 'Dota 2 Last-Hit Timing Trainer',
    gameId: 'dota2',
    categoryId: 'trainers',
    icon: 'Crosshair',
    shortDescription:
      'Practice Dota 2 creep last-hitting in a real-time timing mini-game: watch Melee, Ranged, and Siege HP bars drain, click to land the lethal blow, and track score, accuracy %, and streaks.',
    description:
      'Interactive Dota 2 Last-Hit Trainer mini-game. Select your hero attack damage archetype (Support, Carry, Quelling Blade, or High Base), customize wave speed and projectile delay, and time your clicks or Spacebar strikes before allied creeps steal the kill. Tracks Score, Accuracy %, Current & Best Streak, and Total Gold Secured.',
    badge: 'Timing Mini-Game',
    rating: 4.98,
    reviewsCount: 124,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 last hit trainer',
      'dota last hit practice browser',
      'dota 2 creep cs trainer',
      'dota 2 timing mini game',
      'improve dota 2 cs accuracy'
    ],
    seoTitle: 'Dota 2 Last-Hit Trainer — Creep Timing Mini-Game, Accuracy & Streaks',
    metaDescription:
      'Interactive Dota 2 Last-Hit Trainer mini-game. Practice timing Melee, Ranged, and Siege creep HP bars with Quelling Blade or ranged projectiles and track accuracy & streaks.',
    h1: 'Dota 2 Last-Hit Timing Trainer',
    canonicalPath: '/tools/dota2-last-hit-trainer',
    howToGuide: {
      overview:
        'Sharpen your laning phase last-hit mechanics with a live 60fps creep HP drain mini-game featuring Melee, Ranged, and Siege creeps plus configurable attack damage and projectile lead time.',
      steps: [
        {
          title: 'Choose Hero Damage & Drill Mode',
          description:
            'Select Support (48 Dmg + 140ms projectile), Carry (58 Dmg), Quelling Blade Carry (66 Dmg), or Treant (82 Dmg), plus 10-creep, 20-creep, or Endless waves.'
        },
        {
          title: 'Time Your Strike on the Draining HP Bar',
          description:
            'Wait until the creep\'s HP drops inside your Attack Damage threshold (≤ Damage), then click the arena or tap Spacebar / A to land the killing blow.'
        },
        {
          title: 'Track Score, Accuracy & Pro Mode Streaks',
          description:
            'Review exact remaining HP feedback per strike, build consecutive Last-Hit Streaks, and toggle off the visual Kill Line guide for realistic match pressure.'
        }
      ]
    },
    formulaExplained: {
      title: 'Last-Hit Lethal Threshold, Projectile Lead & Gold Bounty Mechanics',
      details:
        '• Lethal Window: A last hit succeeds only if Current Creep HP > 0 and Current Creep HP ≤ Hero Attack Damage at the exact moment your attack lands.\n• Projectile Lead Time: Ranged heroes (140ms flight delay in Support preset) must swing slightly BEFORE the creep HP crosses your damage threshold so the projectile arrives inside the kill window.\n• Creep Bounties: Melee Creeps grant ~38g (550 max HP), Ranged Creeps grant ~48g (300 max HP), and Siege Catapults grant ~66g (935 max HP).',
      mathSnippet: 'Success iff 0 < CreepHP(t + ProjectileMs) ≤ HeroAttackDamage'
    },
    faqs: [
      {
        question: 'How does the Dota 2 Last-Hit Trainer work?',
        answer:
          'Each wave spawns a Melee (550 HP), Ranged (300 HP), or Siege (935 HP) creep whose HP bar drains continuously to simulate allied creep damage. Clicking the box or pressing Spacebar / A when the creep\'s HP is at or below your Hero Attack Damage scores a Last Hit, adds gold, and builds your streak.'
      },
      {
        question: 'Why does the Support preset include a 140ms projectile delay?',
        answer:
          'Ranged heroes in Dota 2 have both attack animation backswing and projectile travel time across the lane. Turning on projectile delay trains you to initiate your attack slightly early so the bolt connects right inside the lethal HP window.'
      },
      {
        question: 'What is Pro Mode (Hidden Kill Line)?',
        answer:
          'By default, a green zone highlights your exact lethal damage threshold on the left side of the creep HP bar. Clicking "Kill Line: Visible" toggles Pro Mode, hiding the marker so you judge lethal HP purely by eye just like in an actual ranked Dota 2 lane.'
      },
      {
        question: 'How does Quelling Blade help with last-hitting?',
        answer:
          'Quelling Blade adds +8 bonus attack damage against non-hero units for melee heroes (+4 for ranged), widening the lethal HP window by ~14% and letting you beat enemy denies cleanly.'
      }
    ],
    proTips: [
      'Always prioritize Ranged Creeps (300 HP)—because their health pool is smaller, they drain quickly and drop the highest regular wave gold (~48g) and XP (69 XP).',
      'Switch to Pro Mode (Hidden Kill Line) once you hit 85%+ accuracy on Normal 1.0× speed to match real in-game HUD muscle memory.'
    ],
    relatedToolIds: [
      'dota2-xp-level-calculator',
      'dota2-damage-calculator',
      'dota2-item-build-planner',
      'dota2-roshan-timer',
      'lol-cs-calculator'
    ]
  },
  {
    id: 'dota2-ward-timer',
    slug: 'dota2-ward-timer',
    name: 'Dota 2 Observer & Sentry Ward Timer',
    gameId: 'dota2',
    categoryId: 'timers',
    icon: 'Eye',
    shortDescription:
      'Track multiple Observer (6:00) and Sentry (7:00) ward placements with live countdowns, 30-second expiry alerts, sound toggle, and match-minute deward gold notes.',
    description:
      'Interactive Dota 2 Ward Timer & Deward Gold Calculator. Log placed Observer Wards (6:00 lifespan) and Sentry Wards (7:00 True Sight lifespan) across map cliffs and jungle spots with live expiring warnings, toggleable Web Audio alert chimes, and exact Observer deward bounty calculations (100 + 2×Min Gold).',
    badge: 'Obs 6:00 · Sent 7:00',
    rating: 4.97,
    reviewsCount: 89,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 ward timer',
      'dota 2 observer ward duration',
      'dota 2 sentry ward duration',
      'dota 2 deward gold formula',
      'dota ward expiry tracker'
    ],
    seoTitle: 'Dota 2 Ward Timer — Observer 6:00, Sentry 7:00 & Deward Gold Notes',
    metaDescription:
      'Track Dota 2 Observer (6:00) and Sentry (7:00) ward placements with 30s expiry alerts, audio chimes, camp-blocking tips, and exact deward gold & XP bounties.',
    h1: 'Dota 2 Observer & Sentry Ward Timer',
    canonicalPath: '/tools/dota2-ward-timer',
    howToGuide: {
      overview:
        'Keep full vision uptime across river cliffs, Roshan pits, and jungle entrances by tracking active Observer and Sentry countdowns alongside deward gold ROI.',
      steps: [
        {
          title: 'Select Map Location or Custom Label',
          description:
            'Choose a standard high-priority ward cliff (Roshan Pit, Triangle Highground, Mid Rune, or Enemy Jungle) or type a custom map callout.'
        },
        {
          title: 'Start Live 6:00 / 7:00 Countdown',
          description:
            'Click Place Observer (6:00) or Place Sentry (7:00) to track multiple concurrent wards with automatic 30-second expiry warnings and optional audio chimes.'
        },
        {
          title: 'Check Deward Gold & Camp Rules',
          description:
            'Slide the Match Clock bar to calculate exact enemy Observer deward bounty (100 + 2×Min Gold and 50 + 4×Min XP) minus your 50g Sentry investment.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Ward Durations, Restock Intervals & Deward Gold Math',
      details:
        '• Lifespans & Vision: Observer Wards cost 0 gold, provide 1,600 ground vision, and last 6:00 (360s). Sentry Wards cost 50 gold, provide 1,000 True Sight radius, and last 7:00 (420s).\n• Shop Stock Rates: Observer Wards restock every 135 seconds (max 4 in stock); Sentry Wards restock every 70 seconds (max 10 in stock).\n• Deward Gold & XP Formula: Destroying an enemy Observer Ward awards 100 + (2 × match minute) Gold and 50 + (4 × match minute) XP strictly to the hero whose True Sight revealed it. Destroying an enemy Sentry Ward grants 0g / 0 XP.',
      mathSnippet: 'Obs = 6:00 (360s) | Sentry = 7:00 (420s) | Deward = (100 + 2×Min)g + (50 + 4×Min) XP'
    },
    faqs: [
      {
        question: 'How long do Observer Wards and Sentry Wards last in Dota 2?',
        answer:
          'Observer Wards last 6 minutes (360 seconds) and provide 1,600 unobstructed ground vision on cliffs. Sentry Wards last 7 minutes (420 seconds) and provide 1,000 True Sight radius to reveal invisible heroes and enemy wards.'
      },
      {
        question: 'How much gold and XP do you get for dewarding in Dota 2?',
        answer:
          'Dewarding an enemy Observer Ward grants 100 + (2 × match minute) Gold and 50 + (4 × match minute) XP—for example, 140g and 130 XP at minute 20:00. Enemy Sentry Wards grant 0 gold and 0 XP when destroyed.'
      },
      {
        question: 'Who receives the gold when an Observer Ward is dewarded?',
        answer:
          'The gold and XP bounty goes to the player who placed the Sentry Ward or carried the Gem of True Sight that revealed the enemy Observer Ward, even if a different teammate strikes the final blow.'
      },
      {
        question: 'How fast do Observer and Sentry Wards restock in the shop?',
        answer:
          'Observer Wards cost 0 gold and restock every 135 seconds (2:15) up to a maximum shop stock of 4. Sentry Wards cost 50 gold and restock every 70 seconds (1:10) up to a maximum stock of 10.'
      }
    ],
    proTips: [
      'Even a single enemy Observer deward pays off almost three 50g Sentry Wards once past minute 25 (150g+ bounty), turning aggressive dewarding into support income.',
      'Re-ward before your current Observer hits 0:00—setting your 30-second expiry alert lets you walk safely with smoke before losing vision around Roshan.'
    ],
    relatedToolIds: [
      'dota2-roshan-timer',
      'dota2-xp-level-calculator',
      'dota2-buyback-calculator',
      'dota2-last-hit-trainer',
      'lol-objective-timer'
    ]
  },
  {
    id: 'dota2-creep-stack-timer',
    slug: 'dota2-creep-stack-timer',
    name: 'Dota 2 Creep Stack & Pull Timer',
    gameId: 'dota2',
    categoryId: 'timers',
    icon: 'Clock',
    shortDescription:
      'Jungle stack (:53–:55) & lane pull (:17/:47) timing guide with a live synced game-clock helper showing the exact next stack second and multi-stack adjustment.',
    description:
      'Interactive Dota 2 Creep Stack & Lane Pull Timing Guide. Sync a live match clock with audio stack alerts, calculate exact pull seconds for Radiant and Dire neutral camps including Ancient double-stacks, adjust −1s per prior stack, and check Small/Hard lane equilibrium pull windows.',
    badge: 'Stack :53–:55 · Pull :17/:47',
    rating: 4.98,
    reviewsCount: 94,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 creep stack timer',
      'dota 2 jungle stack timing',
      'dota 2 pull timing',
      'dota 2 ancient stack second',
      'dota 2 support pull guide'
    ],
    seoTitle: 'Dota 2 Creep Stack & Pull Timer — Live Clock & Jungle Timing Guide',
    metaDescription:
      'Dota 2 neutral creep stack (:53–:55) and lane pull (:17/:47) guide with a live game-clock helper, audio stack alerts, tree cuts, and multi-stack timing math.',
    h1: 'Dota 2 Creep Stack & Pull Timer',
    canonicalPath: '/tools/dota2-creep-stack-timer',
    howToGuide: {
      overview:
        'Sync your live Dota 2 match clock to preview the exact next stack pull second, adjust for crowded multi-stacks, and master lane equilibrium pulls without missing a wave.',
      steps: [
        {
          title: 'Sync Live Match Clock & Audio Alerts',
          description:
            'Enter your current in-game minute and second (or press Start Live Clock) and leave Stack Chimes enabled for 5-second warning cues and exact pull beeps.'
        },
        {
          title: 'Pick Your Camp & Existing Stack Count',
          description:
            'Filter Radiant or Dire camps and select how many stacks are already inside (1× to 4×+) so the tool subtracts −1s per stack automatically.'
        },
        {
          title: 'Follow Pull Direction, Tree Cuts & Lane Pulls',
          description:
            'Walk away in the listed leash direction until the spawn box is empty at :00, or use the Lane Equilibrium guide (:17/:47 Small Camp, :15/:45 Hard Side-Pull).'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Neutral Spawn Box Timing, Multi-Stack Offset & Stacker Gold Math',
      details:
        '• Spawn Cycle: Neutral creeps first spawn at 1:00 and re-check every :00 mark. If zero units (creeps, heroes, wards, couriers) occupy the camp spawn rectangle at :00, a fresh camp spawns.\n• Multi-Stack Rule: Pull standard camps at :54–:55 when empty, then subtract 1 second earlier for each existing stack (2× → :53–:54, 3× → :52–:53) so slower crowded creeps clear the box.\n• Support Stack Bonus: Whenever an ally kills neutral creeps you stacked, you passively gain +30% bonus gold.',
      mathSnippet: 'Pull Second = Camp Base (:54–:55) − Prior Stacks | Spawn Check = XX:00 | Stack Bonus = +30% Gold'
    },
    faqs: [
      {
        question: 'What second should I pull neutral creeps to stack in Dota 2?',
        answer:
          'Most Radiant and Dire neutral camps stack cleanly when attacked or body-aggroed at :54 or :55 and pulled straight away from the spawn rectangle. Ancients and crowded 2×+ camps should be pulled 1–2 seconds earlier (:52–:53).'
      },
      {
        question: 'What time do you pull the lane creeps in Dota 2?',
        answer:
          'Pull your Safe-Lane Small Camp at :17–:18 or :47–:48 (step out at :18–:19 for a half-pull, or pull into a 2× stacked Small Camp to deny an entire wave). Side-pulls into the Hard Camp happen at :15 / :45 on Safe Lane and :18–:19 / :48–:49 on Offlane.'
      },
      {
        question: 'How does the −1 second multi-stack rule work?',
        answer:
          'Each extra stack inside a camp causes creeps to collide and path slower while chasing you out of the spawn box. Subtracting 1 second per prior stack ensures every neutral unit leaves the spawn rectangle before the :00 check.'
      },
      {
        question: 'Do supports earn gold when cores farm their stacks?',
        answer:
          'Yes. Dota 2 grants the hero who created a neutral stack a global +30% bonus gold payout whenever an allied hero kills those stacked neutral creeps.'
      }
    ],
    proTips: [
      'Use a ranged support to hit Triangle Ancients at :53 and walk toward the adjacent Large Camp to aggro it at :55 for effortless double-stacks.',
      'Never single-pull an unstacked Small Camp unless you want a double wave to push the enemy Safe-Lane tower with a 5:00/10:00 Siege creep.'
    ],
    relatedToolIds: [
      'dota2-ward-timer',
      'dota2-roshan-timer',
      'dota2-xp-level-calculator',
      'dota2-last-hit-trainer',
      'lol-jungle-timer'
    ]
  },
  {
    id: 'dota2-comeback-gold-calculator',
    slug: 'dota2-comeback-gold-calculator',
    name: 'Dota 2 Comeback & Kill Streak Gold Calculator',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription:
      'Calculate Dota 2 comeback bounty gold from team net-worth difference, victim net worth, hero level, and kill streak end bonuses (Killing Spree to Beyond Godlike).',
    description:
      'Interactive Dota 2 Comeback Gold & Bounty Calculator. Enter Allied and Enemy Team Net Worth, victim hero level, victim net worth rank (Pos 1–5), and enemy kill streak (0 to Beyond Godlike) to estimate killer bounty, AoE assist gold splits, unreliable death gold loss, and total net-worth swing.',
    badge: 'NW Deficit · Streak Bounty',
    rating: 4.97,
    reviewsCount: 82,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 comeback gold calculator',
      'dota 2 kill streak bounty',
      'dota 2 rubberband gold',
      'dota 2 net worth swing',
      'dota kill gold formula'
    ],
    seoTitle: 'Dota 2 Comeback Gold Calculator — Net Worth & Kill Streak Bounty',
    metaDescription:
      'Estimate Dota 2 hero kill gold, Beyond Godlike streak bonuses, AoE net-worth comeback gold, assist splits, and total match gold swing instantly.',
    h1: 'Dota 2 Comeback & Kill Streak Gold Calculator',
    canonicalPath: '/tools/dota2-comeback-gold-calculator',
    howToGuide: {
      overview:
        'Measure exactly how much comeback gold a trailing team earns by shutting down a fed core or ending a high kill streak in Dota 2.',
      steps: [
        {
          title: 'Set Allied & Enemy Team Net Worth',
          description:
            'Adjust the team net worth sliders (or pick a match preset) to set the exact gold deficit between your squad and the leading enemy team.'
        },
        {
          title: 'Select Victim Net Worth, Level & Kill Streak',
          description:
            'Pick the target core or support’s individual net worth, hero level (1–30), net worth rank multiplier, and active streak tier from Killing Spree (3) to Beyond Godlike (10+).'
        },
        {
          title: 'Review Killer Gold, Assist Splits & NW Swing',
          description:
            'Set how many allied heroes participate within 1,500 AoE range to see killer gold, assist shares, victim death loss, and total net-worth swing.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Kill Bounty, Streak Termination & Team Comeback Factor Math',
      details:
        '• Base Killer Gold: Killer earns Base Bounty (125 + 8 × Victim Level) plus AoE assist base gold.\n• Streak End Bonus: Shutting down streaks from 3 (Killing Spree, +115g) up to 10+ (Beyond Godlike, +570g) adds extra unreliable gold strictly to the killer.\n• Comeback AoE Factor: When Allied Team Net Worth trails Enemy Team Net Worth, each hero within 1,500 range receives comeback gold proportional to (Enemy NW − Allied NW) ÷ Enemy NW, target net worth, and victim rank multiplier (0.8× to 1.2×).',
      mathSnippet: 'Kill Gold = (125 + 8×Lvl) + StreakBonus + AoE_Base + Deficit_Comeback_Share'
    },
    faqs: [
      {
        question: 'How does comeback gold work in Dota 2?',
        answer:
          'Comeback gold triggers whenever the trailing team kills an enemy hero. The AoE bonus scales with the percentage net worth lead of the enemy team, the victim’s personal net worth and team rank (Rank 1–5), and how many allies assist within 1,500 range.'
      },
      {
        question: 'Do you get comeback gold if your team is ahead in net worth?',
        answer:
          'No. The net-worth deficit comeback factor drops to 0% whenever your team is even or ahead in total net worth, though your team still collects full base kill gold and any enemy kill streak bonus.'
      },
      {
        question: 'How much bonus gold does ending a Godlike or Beyond Godlike streak give?',
        answer:
          'Ending high kill streaks awards steep termination bonuses directly to the hero landing the killing blow—scaling from +115g at Killing Spree (3 kills) to +490g at Godlike (9 kills) and +570g+ at Beyond Godlike (10+ kills).'
      },
      {
        question: 'Does splitting a kill among 5 allies reduce comeback gold?',
        answer:
          'While each individual hero receives a smaller per-hero share in a 5-hero kill compared to a solo or 2-hero gank, the combined team gold across all 5 participating heroes is substantially higher.'
      }
    ],
    proTips: [
      'Always smoke gank the enemy Pos 1 or Pos 2 core holding a high streak rather than trading for a Rank 5 support when trailing by 10k+ gold.',
      'If you hold a Godlike streak while leading by 15k+, finish BKB or Aegis before pushing tier-3 towers so you don’t feed an instant 1,000g spike.'
    ],
    relatedToolIds: [
      'dota2-buyback-calculator',
      'dota2-xp-level-calculator',
      'dota2-creep-stack-timer',
      'dota2-ward-timer',
      'lol-cs-calculator'
    ]
  },
  {
    id: 'dota2-random-hero-generator',
    slug: 'dota2-random-hero-generator',
    name: 'Dota 2 Random Hero & Challenge Generator',
    gameId: 'dota2',
    categoryId: 'generators',
    icon: 'Dices',
    shortDescription:
      'Randomize any Dota 2 hero filtered by Role (Carry, Mid, Offlane, Support), Primary Attribute (STR, AGI, INT, Universal), Attack Type, and optional gameplay challenges.',
    description:
      'Interactive Dota 2 Random Hero Picker & Challenge Generator. Filter the full Dota 2 hero roster by Primary Attribute (Strength, Agility, Intelligence, Universal), Role (Carry, Mid, Offlane, Support), and Melee/Ranged attack type, generate zero-duplicate 5-stack party drafts, and pair each hero with a Chill, Spicy, or Chaos gameplay challenge.',
    badge: 'Role/Attr Filter · Challenges',
    rating: 4.96,
    reviewsCount: 91,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 random hero generator',
      'dota 2 randomizer',
      'dota 2 hero roulette',
      'dota 2 challenge generator',
      'dota 2 5 stack randomizer'
    ],
    seoTitle: 'Dota 2 Random Hero Generator — Role/Attribute Filter & Challenges',
    metaDescription:
      'Spin a random Dota 2 hero filtered by Strength/Agility/Intelligence/Universal attribute or Carry/Mid/Offlane/Support role, plus 5-stack party drafts & fun challenges.',
    h1: 'Dota 2 Random Hero & Challenge Generator',
    canonicalPath: '/tools/dota2-random-hero-generator',
    howToGuide: {
      overview:
        'Break out of comfort picks or spice up unranked and 5-stack party nights by rolling role-accurate heroes paired with tactical Dota 2 challenges.',
      steps: [
        {
          title: 'Filter by Primary Attribute, Role & Attack Type',
          description:
            'Select All or narrow the roster to Strength, Agility, Intelligence, or Universal heroes playing Carry, Mid, Offlane, or Support.'
        },
        {
          title: 'Roll 1 Hero or a Full 5-Stack Lineup',
          description:
            'Click Randomize Hero for an instant pick with matchup notes, or click Roll Full 5-Stack (Pos 1–5) to deal zero-duplicate team drafts.'
        },
        {
          title: 'Toggle Chill, Spicy, or Chaos Challenges',
          description:
            'Enable Match Challenges to pair your hero with a role-matched side quest—from 65+ CS at 10:00 to Wisdom Rune steals or No-BKB Matrix wins.'
        }
      ]
    },
    formulaExplained: {
      title: 'Uniform Hero Pool Filtering, Zero-Duplicate 5-Stack Sampling & Role-Matched Challenges',
      details:
        '• Uniform Pool Sampling: Filters the complete Dota 2 hero roster cleanly across Attribute × Role × Attack Type predicates and selects uniformly with back-to-back repeat avoidance.\n• Zero-Duplicate 5-Stack Builder: Assigns Pos 1 Carry, Pos 2 Mid, Pos 3 Offlane, Pos 4 Soft Support, and Pos 5 Hard Support sequentially while tracking used Hero IDs.\n• Role-Aware Challenges: Prioritizes challenges tagged to the rolled hero’s playable roles across Chill, Spicy, and Chaos difficulty tiers.',
      mathSnippet: 'Pool = Heroes(Attr ∩ Role ∩ Attack) | 5-Stack = 5 Unique Picks (Pos 1→5)'
    },
    faqs: [
      {
        question: 'Can I filter the Dota 2 random hero picker by Universal heroes or Support only?',
        answer:
          'Yes. You can filter independently by Primary Attribute (Strength, Agility, Intelligence, Universal), Lane Role (Carry, Mid, Offlane, Support), and Attack Type (Melee or Ranged) before rolling.'
      },
      {
        question: 'Does the 5-Stack randomizer prevent duplicate heroes?',
        answer:
          'Yes. The Full 5-Stack mode drafts Pos 1 Carry, Pos 2 Mid, Pos 3 Offlane, Pos 4 Soft Support, and Pos 5 Hard Support using a unique ID set so all five players receive distinct role-appropriate heroes.'
      },
      {
        question: 'What kind of challenges are included in the Dota 2 Challenge Generator?',
        answer:
          'Challenges span Chill fundamentals (65+ CS by 10:00, 6+ neutral stacks, 3+ Smoke ganks), Spicy objectives (Wisdom Rune heist, Sub-14m Blink Dagger), and Chaos party dares (No-BKB Matrix victory or final Divine Rapier push).'
      },
      {
        question: 'Why does the rolled hero card also list counters and weaknesses?',
        answer:
          'Whenever you random a hero outside your usual hero puddle, seeing their strongest enemy matchups and main weaknesses immediately helps you itemize correctly (such as rushing Silver Edge, Eul’s, or Black King Bar).'
      }
    ],
    proTips: [
      'Use Spicy challenges like "Wisdom Rune Thief" or "6+ Neutral Stacks" in ranked warmups—they reinforce winning macro habits without griefing builds.',
      'Check the rolled hero’s Weaknesses box before locking so a teammate can ban or cover your worst lane counter.'
    ],
    relatedToolIds: [
      'dota2-hero-counter-picker',
      'dota2-draft-simulator',
      'dota2-item-build-planner',
      'dota2-creep-stack-timer',
      'valorant-random-agent-generator'
    ]
  },
  {
    id: 'dota2-hero-comparison',
    slug: 'dota2-hero-comparison',
    name: 'Dota 2 Hero Stats & Role Comparison',
    gameId: 'dota2',
    categoryId: 'calculators',
    icon: 'GitCompareArrows',
    shortDescription:
      'Compare any two Dota 2 heroes side-by-side across Level 1–30 scaling: Strength, Agility, Intelligence, HP, Mana, Armor, BAT, Attack Damage, Physical EHP, and roles.',
    description:
      'Interactive Dota 2 Hero Comparison Table. Pick any two heroes across the Dota 2 roster and adjust hero level from 1 to 30 to compare Base Health, Mana, Armor, Physical/Magic EHP, Base Attack Time (BAT), Attack Speed, Base Damage, Physical DPS, playable lane roles, and matchup weaknesses side-by-side.',
    badge: 'Side-by-Side · Lv 1–30',
    rating: 4.98,
    reviewsCount: 97,
    userCount: 'Dota 2 Hub',
    featured: true,
    tags: [
      'dota 2 hero comparison',
      'dota 2 hero stats compare',
      'dota 2 base armor hp compare',
      'dota 2 hero level scaling',
      'dota 2 lane matchup stats'
    ],
    seoTitle: 'Dota 2 Hero Comparison Tool — Side-by-Side Stats, BAT & Roles',
    metaDescription:
      'Compare any 2 Dota 2 heroes side-by-side across Level 1–30: HP, Mana, Armor, Physical EHP, BAT, Attack Damage, DPS, roles, and lane weaknesses.',
    h1: 'Dota 2 Hero Stats & Role Comparison',
    canonicalPath: '/tools/dota2-hero-comparison',
    howToGuide: {
      overview:
        'Benchmark early lane trades or late-game Level 25–30 stat scaling by comparing any two Dota 2 heroes side-by-side.',
      steps: [
        {
          title: 'Pick Hero A & Hero B (or Select a Lane Matchup)',
          description:
            'Choose two heroes from the dropdowns—or click a preset matchup like Juggernaut vs Phantom Assassin, Axe vs Centaur, or Anti-Mage vs Medusa.'
        },
        {
          title: 'Scrub Comparison Level (1–30)',
          description:
            'Slide between Level 1 (opening lane trades), Level 6 (ultimate power spikes), Level 12, Level 18, and Level 25–30 late-game scaling.'
        },
        {
          title: 'Inspect Stat Edges & Weaknesses',
          description:
            'Review the color-coded Edge column to spot armor, HP, mana, BAT, and DPS leads alongside each hero’s playable roles and weaknesses.'
        }
      ]
    },
    formulaExplained: {
      title: 'Dota 2 Hero Level Scaling, Derived EHP & BAT Attack Rate Math',
      details:
        '• Attribute Scaling: Total Stat(Lvl) = Base Stat + Stat Gain × (Level − 1). Every Strength adds +22 HP and +0.1 HP/s regen; every Agility adds +1 Attack Speed and +1/6 Armor; every Intelligence adds +12 Mana, +0.05 MP/s regen, and +0.1% Magic Resistance.\n• Effective HP (EHP): Physical EHP = Max HP ÷ Physical Multiplier, where Armor Mitigation = (0.06 × Armor) ÷ (1 + 0.06 × |Armor|).\n• Attacks Per Second: (Total Attack Speed ÷ 100) ÷ Base Attack Time (BAT), explaining why 1.4 BAT heroes (Juggernaut, Anti-Mage) scale faster with attack speed.',
      mathSnippet: 'Stat(L) = Base + Gain×(L−1) | APS = (AS÷100)÷BAT | HP = 120 + 22×STR'
    },
    faqs: [
      {
        question: 'Why does Juggernaut attack faster than Phantom Assassin at Level 1?',
        answer:
          'Juggernaut starts with 34 base Agility and a lower 1.4 Base Attack Time (BAT), yielding 0.96 attacks per second at Level 1 versus Phantom Assassin’s 1.7 BAT (0.72 attacks per second).'
      },
      {
        question: 'How much Max HP does 1 point of Strength give in Dota 2?',
        answer:
          'Each point of Strength increases Max HP by +22 HP and Health Regeneration by +0.1 HP/sec (plus +1 base damage for Strength heroes or +0.7 for Universal heroes).'
      },
      {
        question: 'How do Universal heroes scale attack damage compared to Agility or Strength cores?',
        answer:
          'Universal heroes (such as Abaddon, Windranger, Magnus, and Vengeful Spirit) gain +0.7 Attack Damage from every point across ALL three attributes (STR, AGI, and INT) instead of +1.0 from a single primary stat.'
      },
      {
        question: 'What does comparing heroes at Level 6 or Level 18 tell you?',
        answer:
          'Testing Level 1 exposes starting armor and base right-click trade winners, while Level 12–25 highlights high stat-gain heroes like Centaur (+4.0 STR/lvl), Phantom Assassin (+3.2 AGI/lvl), or Invoker (+4.0 INT/lvl).'
      }
    ],
    proTips: [
      'Check Level 1 Armor + HP differences before buying starting items—low-armor heroes like Axe (−1 base armor) gain huge trade value from Ring of Protection or early Chainmail.',
      'Compare Base Attack Time (1.4–1.5 vs 1.7–1.8) when planning Moon Shard or Assault Cuirass carry builds.'
    ],
    relatedToolIds: [
      'dota2-attribute-stats-calculator',
      'dota2-damage-calculator',
      'dota2-hero-counter-picker',
      'dota2-draft-simulator',
      'dota2-random-hero-generator'
    ]
  }
];
