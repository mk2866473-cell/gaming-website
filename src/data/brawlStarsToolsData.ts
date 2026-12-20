/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const BRAWL_STARS_GAME: GameInfo = {
  id: 'brawl-stars',
  slug: 'brawl-stars',
  name: 'Brawl Stars',
  shortName: 'Brawl Stars',
  tagline: 'Power level upgrade costs, trophy/ranked math, damage & Starr Drop odds',
  description:
    'Dedicated Brawl Stars hub for Power Level 1–11 coin & Power Point budgets, trophy reset & Ranked progression planners, DPS & damage calculators, and brawler build utilities.',
  color: 'from-amber-950/60 to-zinc-950',
  borderColor: 'border-amber-500/30',
  accentColor: 'text-amber-400',
  icon: 'Star',
  badge: '10 Tools Available',
};

export const BRAWL_STARS_TOOLS: ToolItem[] = [
  {
    id: 'brawl-stars-trophy-planner',
    slug: 'brawl-stars-trophy-planner',
    name: 'Brawl Stars Trophy Planner & Rank Grind Calculator',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Trophy',
    shortDescription:
      'Plan Brawler Tier Max (1,000) or Total Trophy pushes with 3v3/Showdown presets, net trophies per match, wins needed & days to goal.',
    description:
      'Interactive Brawl Stars Trophy Planner & Rank Grind Calculator. Enter current and target Brawler or Total Account trophies, choose 3v3 Modes or Solo Showdown, and set estimated trophies per win/loss, win rate, and daily matches to calculate your current tier, trophies to next tier, net trophies per match, estimated matches and days to goal, plus a full rank thresholds table.',
    badge: 'Trophies · Win Rate',
    rating: 4.98,
    reviewsCount: 84,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars trophy planner',
      'brawl stars rank calculator',
      'brawl stars trophy grind calculator',
      'tier max 1000 brawl stars',
      'how many wins to 1000 trophies brawl stars',
      'brawl stars win rate calculator'
    ],
    seoTitle: 'Brawl Stars Trophy Planner — Rank Grind, Matches & Days Calculator',
    metaDescription:
      'Calculate net Brawl Stars trophies per match, wins and matches needed, days to reach Tier Max (1,000) or Trophy Road goals, and estimated rank thresholds.',
    h1: 'Brawl Stars Trophy Planner',
    canonicalPath: '/tools/brawl-stars-trophy-planner',
    howToGuide: {
      overview:
        'Estimate how many matches and days your Brawler Tier Max (1,000) or Total Trophy Road push will take across 3v3 Modes or Solo Showdown.',
      steps: [
        {
          title: 'Choose Brawler Push or Total Account Push + Mode',
          description:
            'Switch between a single Brawler push (0–1,000+ trophies) or Total Account trophies, and select 3v3 Modes or Solo Showdown to preload typical trophy swing estimates.'
        },
        {
          title: 'Set Current/Target Trophies, Win Rate & Daily Pace',
          description:
            'Input your starting and target trophies, customize estimated trophies gained per win, lost per loss, average streak bonus, win rate %, and matches played per day.'
        },
        {
          title: 'Review Net Trophies/Match, Days Needed & Rank Thresholds',
          description:
            'Check your current Brawler Tier, trophies to next tier, net trophies per game, estimated matches/wins/days needed, and the rank bracket thresholds table.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Brawl Stars Net Trophy Pace & Grind Time Are Calculated',
      details:
        'Estimated Net Trophies per Match = (Win Rate × Est. Win Gain) − ((1 − Win Rate) × Est. Loss Penalty) + (Win Rate × Avg Streak Bonus below 2,000 trophies). Matches Needed divides your remaining trophy gap by net trophies per match, and Days Needed divides Matches Needed by your daily match count. Standard 3v3 base win below 2,000 trophies is +10 under the Prestige system.'
    },
    faqs: [
      {
        question: 'How do Prestige ranks work in Brawl Stars?',
        answer:
          'Under Brawl Stars’ Prestige update, seasonal trophy resets and the old 50-tier system are replaced: every 1,000 trophies unlocks a permanent Prestige milestone (Prestige 1 at 1,000 with Gold Title, Prestige 2 at 2,000 with Neon Title) with permanent checkpoint floor protection.'
      },
      {
        question: 'What win rate do I need to climb trophies at high ranks?',
        answer:
          'When a 3v3 win awards +10 and a loss deducts -8, your break-even win rate without streaks is 8 ÷ (10 + 8) = 44.4%, while win streaks award up to +10 bonus trophies below 2,000 trophies (Prestige 2).'
      },
      {
        question: 'Does Solo Showdown calculate trophies differently than 3v3?',
        answer:
          'Yes. 3v3 modes award trophies strictly on win/loss (plus win streaks and Underdog), whereas Solo Showdown scales gains and losses smoothly from 1st place (+10) down to 10th place depending on your Brawler’s trophy bracket.'
      },
      {
        question: 'Are the trophy per win/loss values exact?',
        answer:
          'No—they are practical estimates. Actual gains and losses shift across trophy tiers, Solo Showdown rankings, win streaks, Underdog lobbies, and occasional Supercell balance updates.'
      }
    ],
    proTips: [
      'Push your Brawler in 3v3 with a coordinated squad above 800 trophies—win streaks up to 1,000 dramatically cut the matches needed.',
      'Check your break-even win rate before solo-queuing high-trophy lobbies; dropping a -8 penalty for every loss slows down net pace fast unless you win >50%.'
    ],
    relatedToolIds: [
      'rocket-league-rank-calculator',
      'rocket-league-xp-level-calculator',
      'apex-ranked-points-calculator',
      'dota2-mmr-rank-calculator'
    ]
  },
  {
    id: 'brawl-stars-brawler-counter-picker',
    slug: 'brawl-stars-brawler-counter-picker',
    name: 'Brawl Stars Brawler Counter Picker (Ranked Draft Helper)',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription:
      'Pick up to 3 enemy brawlers and your game mode/map type to get top counter picks with matchup scores, reasons & brawlers to avoid.',
    description:
      'Interactive Brawl Stars Brawler Counter Picker & Ranked Draft Helper. Search and filter 36 popular brawlers across all 7 classes, select up to 3 enemy picks and your mode/map terrain (Brawl Ball, Gem Grab, Knockout/Bounty, Heist, Hot Zone), and view top counter recommendations with 0–100 matchup scores, tactical counter reasons, and risky brawlers to avoid.',
    badge: '36 Brawlers · Counters',
    rating: 4.98,
    reviewsCount: 79,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars counter picker',
      'brawl stars draft helper',
      'best counter for edgar brawl stars',
      'best counter for frank brawl stars',
      'brawl stars ranked counters',
      'brawler matchups brawl stars'
    ],
    seoTitle: 'Brawl Stars Brawler Counter Picker — Ranked Draft Matchups & Counters',
    metaDescription:
      'Pick up to 3 enemy Brawlers and your mode/map type to discover the strongest Brawl Stars Ranked counter picks, matchup scores, reasons, and picks to avoid.',
    h1: 'Brawl Stars Brawler Counter Picker',
    canonicalPath: '/tools/brawl-stars-brawler-counter-picker',
    howToGuide: {
      overview:
        'Build smarter Brawl Stars Ranked drafts by testing 1–3 enemy picks against mode and map terrain rules in real time.',
      steps: [
        {
          title: 'Select Game Mode & Map Terrain Type',
          description:
            'Pick Brawl Ball, Gem Grab, Knockout/Bounty, Heist, or Hot Zone and match the map style (Balanced Mid, Open / Long-Range, or Wall / Bush Heavy).'
        },
        {
          title: 'Pick Up to 3 Enemy Brawlers via Search or Class Filters',
          description:
            'Search by name or filter across Tank, Assassin, Marksman, Damage Dealer, Controller, Artillery, and Support to add up to 3 enemy draft picks.'
        },
        {
          title: 'Review Top Counter Picks & Brawlers To Avoid',
          description:
            'Compare the highest-scoring counter picks (0–100 matchup score + exact counter reasons) alongside low-scoring brawlers you should avoid drafting.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Ranked Matchup Scores Weight Traits, Mode & Terrain',
      details:
        'Each candidate brawler starts at a 55 baseline and gains/loses points from mode meta fit (+9 / -4), map range affinity (+5 / -9 to -14), and trait-vs-weakness interactions against every selected enemy (such as anti-tank % damage vs Tanks, anti-dive knockbacks/stuns vs Assassins, spawners vs Snipers, and wall-break/assassins vs Throwers).'
    },
    faqs: [
      {
        question: 'Who are the strongest counters to Tanks like Frank, El Primo, and Rosa?',
        answer:
          'Colette (% max-HP Super), Gale (slow + Twister + knockback Super), Lou (freeze), Shelly (close-range Super knockback), and Griff shred high-HP tank lines—especially in Brawl Ball and Hot Zone.'
      },
      {
        question: 'How do you counter Jump/Dash Assassins like Edgar, Mortis, and Fang?',
        answer:
          'Draft anti-dive knockback and stun controllers such as Gale, Shelly, Surge, Chester, or Lou. Avoid immobile throwers or low-HP snipers with no escape gadget.'
      },
      {
        question: 'What beats long-range Marksmen like Piper and Angelo on open maps?',
        answer:
          'Spawnable pressure (Mr. P porters), shield tanks (Buster), stealth flanks (Leon), and aggressive wall-pressure throwers force Marksmen to waste slow reloads.'
      },
      {
        question: 'Should I draft strictly by class counters or also check map terrain?',
        answer:
          'Always factor in walls and bushes: a short-range tank counter like Shelly dominates bushy Brawl Ball maps but gets outranged cleanly on open Knockout/Bounty lanes.'
      }
    ],
    proTips: [
      'Always hold one late draft pick for anti-tank/anti-assassin peel (Gale, Colette, or Surge) when the enemy hasn’t revealed their last pick yet.',
      'Pair wall-breakers (Colt, Piper, Griff) against Artillery throwers or Rico bounce lanes to strip away their protective terrain.'
    ],
    relatedToolIds: [
      'brawl-stars-trophy-planner',
      'dota2-hero-counter-picker',
      'apex-legend-team-builder',
      'rocket-league-car-comparison'
    ]
  },
  {
    id: 'brawl-stars-team-builder',
    slug: 'brawl-stars-team-builder',
    name: 'Brawl Stars Team Builder & Synergy Analyzer',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Users',
    shortDescription:
      'Build 3-brawler Ranked comps across any mode & map terrain with synergy scores, role coverage, range balance, suggested swaps & copyable summary.',
    description:
      'Interactive Brawl Stars Team Builder & Trio Synergy Analyzer. Pick 3 brawlers from a searchable 36-brawler roster across all 7 classes, set your game mode and map terrain, and inspect team synergy score (0–100), role coverage (Tank, Damage, Support, Control), range balance, strengths & weaknesses, one-click swap upgrades, and a copyable team summary.',
    badge: '3v3 Trio · Synergy',
    rating: 4.98,
    reviewsCount: 74,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars team builder',
      'brawl stars comp builder',
      'best brawl stars trios',
      'brawl stars synergy calculator',
      'brawl stars ranked team comps',
      'brawl stars 3v3 team planner'
    ],
    seoTitle: 'Brawl Stars Team Builder — 3v3 Comp Synergy, Role Coverage & Swaps',
    metaDescription:
      'Build balanced 3-brawler Brawl Stars Ranked comps with synergy scores, Tank/Damage/Support/Control coverage, range balance, swap suggestions, and shareable summaries.',
    h1: 'Brawl Stars Team Builder',
    canonicalPath: '/tools/brawl-stars-team-builder',
    howToGuide: {
      overview:
        'Assemble balanced 3v3 Brawl Stars trios tailored to each game mode and map archetype before locking your Ranked draft.',
      steps: [
        {
          title: 'Choose Game Mode & Map Terrain Style',
          description:
            'Select Brawl Ball, Gem Grab, Knockout/Bounty, Heist, or Hot Zone and set whether the map is Balanced Mid, Open / Long-Range, or Wall / Bush Heavy.'
        },
        {
          title: 'Pick Your 3 Brawlers via Search or Class Filters',
          description:
            'Search across 36 popular brawlers or filter by Tank, Assassin, Marksman, Damage Dealer, Controller, Artillery, and Support to fill your 3-brawler trio.'
        },
        {
          title: 'Inspect Synergy, Role Coverage & Suggested Swaps',
          description:
            'Review your 0–100 synergy score, Tank/Damage/Support/Control coverage bars, range spread, strengths/weaknesses, apply suggested swaps, and copy your comp summary.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Brawl Stars Trio Synergy & Role Balance Are Scored',
      details:
        'Each 3-brawler trio starts at a 46 baseline and gains points for mode meta fit (+7 per strong mode match), terrain affinity (+4 per map match), 3-class diversity (+8), role coverage across Tank/Frontline, Damage/DPS, Support/Utility, and Control/Zoning, plus key draft checklists (anti-tank DPS, anti-dive peel, sustain/tank pairing, wall-break + range, and Heist safe DPS). Range stacks or missing defensive tools apply targeted penalties.'
    },
    faqs: [
      {
        question: 'What makes a balanced 3v3 team comp in Brawl Stars?',
        answer:
          'Most high-rank 3v3 trios combine a lane pressure/mid controller, a consistent damage carry (anti-tank or marksman), and either frontline space creation or anti-dive peel so the team cannot be swept by a single hard-counter pick.'
      },
      {
        question: 'Why does triple Marksman or triple Short-Range tank lose synergy score?',
        answer:
          'Stacking three identical range bands or classes makes your comp trivial to counter-draft—triple Short-range gets kited endlessly on open lanes, while triple Marksman collapses if an Assassin or Spawner breaks through mid.'
      },
      {
        question: 'What roles matter most in Heist compared to Brawl Ball?',
        answer:
          'Heist heavily rewards sustained safe DPS (Colette, Colt, Spike, Melodie) and wall-break angles, whereas Brawl Ball prioritizes frontline tank presence, anti-tank % damage, and knockback/stun crowd control to stop goal pushes.'
      },
      {
        question: 'How do Suggested Swaps pick replacement brawlers?',
        answer:
          'The builder tests swapping each of your 3 slots against every remaining brawler on the roster under your chosen mode and map terrain, ranking the highest positive synergy score gains with one-click Apply Swap.'
      }
    ],
    proTips: [
      'When drafting a Thrower (Tick, Dynamike, Barley) or Marksman (Piper, Angelo), pair them with at least one anti-dive brawler like Gale, Surge, or Buster.',
      'Use Suggested Swaps whenever your team score dips below 75—replacing one overlapping role pick often lifts synergy by +12 to +20 points immediately.'
    ],
    relatedToolIds: [
      'brawl-stars-brawler-counter-picker',
      'brawl-stars-trophy-planner',
      'apex-legend-team-builder',
      'dota2-draft-simulator'
    ]
  },
  {
    id: 'brawl-stars-upgrade-calculator',
    slug: 'brawl-stars-upgrade-calculator',
    name: 'Brawl Stars Upgrade Calculator (Power 1–11 Coins & Power Points)',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription:
      'Calculate Power Points & Coins from Power 1 to 11 plus Gadgets, Star Powers, Gears & Hypercharge add-ons with remaining resources and level table.',
    description:
      'Interactive Brawl Stars Upgrade Cost Calculator. Choose your current and target Power Level (1–11), toggle Gadgets (1,000 Coins), Star Powers (2,000 Coins), Super Rare/Epic/Mythic Gears (1,000–2,000 Coins), and Hypercharge (5,000 Coins), enter your owned Power Points & Coins to check remaining balance, and inspect the complete per-level cost table.',
    badge: 'Power 1–11 · Costs',
    rating: 4.99,
    reviewsCount: 91,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars upgrade calculator',
      'power 1 to 11 cost brawl stars',
      'brawl stars coins calculator',
      'brawl stars power points calculator',
      'brawl stars hypercharge cost',
      'how many coins to max a brawler brawl stars'
    ],
    seoTitle: 'Brawl Stars Upgrade Calculator — Power 1–11 Coins, Power Points & Kit Costs',
    metaDescription:
      'Calculate exact Brawl Stars Power Level 1–11 Power Points and Coins, add Gadgets, Star Powers, Gears & Hypercharge, check remaining resources, and view the per-level cost table.',
    h1: 'Brawl Stars Upgrade Calculator',
    canonicalPath: '/tools/brawl-stars-upgrade-calculator',
    howToGuide: {
      overview:
        'Plan exact Coin and Power Point budgets for upgrading any Brawl Stars Brawler from Power Level 1 through Power Level 11 plus competitive kit unlocks.',
      steps: [
        {
          title: 'Select Current & Target Power Level (1–11)',
          description:
            'Pick where your Brawler starts and your upgrade goal—or load a preset such as 1 → 11 Full Competitive Build, 7 → 11 Ranked Finish, or 1 → 9 Budget Push.'
        },
        {
          title: 'Configure Gadgets, Star Powers, Gears & Hypercharge',
          description:
            'Add Gadgets (1,000 Coins), Star Powers (2,000 Coins), Super Rare/Epic/Mythic Gears (1,000 / 1,500 / 2,000 Coins), and Hypercharge (5,000 Coins).'
        },
        {
          title: 'Check Remaining Balance & Per-Level Cost Table',
          description:
            'Enter your owned Power Points and Coins to see surplus or shortfall after upgrading, alongside every Power 1–11 milestone in the full cost table.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Brawl Stars Power 1–11 Power Points, Coins & Kit Totals Add Up',
      details:
        'Level upgrades sum each step from Current Level to Target Level: 20→1,440 Power Points (3,740 PP total from 1→11) and 20→2,800 Coins (7,765 Coins total from 1→11). Add-ons use standard shop Coin prices: Gadget 1,000, Super Rare Gear 1,000, Epic Gear 1,500, Mythic Gear 2,000, Star Power 2,000, and Hypercharge 5,000 Coins. Each Power Level also adds +10% of Power 1 base HP & damage (2.00× at Power 11).'
    },
    faqs: [
      {
        question: 'How many Coins and Power Points does Power 1 to 11 cost in Brawl Stars?',
        answer:
          'Leveling a Brawler from Power 1 to Power 11 alone costs 3,740 Power Points and 7,765 Coins. Adding 1 Gadget (1,000), 1 Star Power (2,000), 2 Super Rare Gears (2,000), and 1 Hypercharge (5,000) brings a standard maxed competitive build to 3,740 Power Points and 17,765 Coins.'
      },
      {
        question: 'What are the Gear Coin costs for Super Rare, Epic, and Mythic Gears?',
        answer:
          'Using standard shop values: Super Rare Gears cost 1,000 Coins, Epic Gears cost 1,500 Coins, and Mythic Gears cost 2,000 Coins each. You unlock Gear Slot 1 at Power 8 and Gear Slot 2 at Power 10.'
      },
      {
        question: 'Do Gadgets, Star Powers, Gears, or Hypercharge require Power Points?',
        answer:
          'No—Power Points are only spent on Power Level 1–11 upgrades (up to 3,740 PP total). Gadgets, Gears, Star Powers, and Hypercharges are purchased strictly with Coins (unless unlocked free via Starr Drops).'
      },
      {
        question: 'How much stronger is a Power 11 Brawler than Power 9?',
        answer:
          'Base HP and attack damage scale linearly by +10% of Power 1 stats per level: Power 9 sits at 1.80× base stats, whereas Power 11 reaches 2.00× base stats (+11.1% more HP and damage than Power 9), plus unlocks your 2nd Gear slot and Hypercharge.'
      }
    ],
    proTips: [
      'Upgrade your Ranked carry Brawlers to Power 9 (1 Star Power + 1 Gadget) for budget pushing, then prioritize Power 11 + Hypercharge on your top 3–4 Ranked staples.',
      'Remember that Coins are almost always the real bottleneck: a full competitive build needs 17,765 Coins vs 3,740 Power Points (roughly a 4.75:1 Coin-to-PP ratio).'
    ],
    relatedToolIds: [
      'brawl-stars-trophy-planner',
      'brawl-stars-brawler-counter-picker',
      'brawl-stars-team-builder',
      'rocket-league-xp-level-calculator'
    ]
  },
  {
    id: 'brawl-stars-mastery-calculator',
    slug: 'brawl-stars-mastery-calculator',
    name: 'Brawl Stars Mastery Calculator (Bronze to Gold III Planner)',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription:
      'Plan Bronze I–Gold III Brawl Stars Mastery grinds: estimated points, wins, matches, days needed, daily cap pacing, and remaining Coins/PP/Credits rewards.',
    description:
      'Interactive Brawl Stars Mastery Points & Tier Calculator. Enter your current mastery points, choose a target tier (Bronze I to Gold III), set estimated points per win, Star Player %, Mastery Madness event multiplier, win rate, and matches per day to calculate wins, matches, days needed, remaining Coin/Power Point/Credit rewards, and view the full tier threshold table.',
    badge: 'Bronze I–Gold III',
    rating: 4.98,
    reviewsCount: 82,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars mastery calculator',
      'brawl stars mastery points',
      'gold 3 mastery brawl stars',
      'brawl stars mastery rewards',
      'how many wins for gold 3 brawl stars',
      'mastery madness calculator brawl stars'
    ],
    seoTitle: 'Brawl Stars Mastery Calculator — Points, Matches, Days & Gold III Rewards',
    metaDescription:
      'Calculate Brawl Stars Mastery points needed from Bronze I to Gold III, estimated wins, matches, days at X matches/day, and remaining Coin/Credit rewards.',
    h1: 'Brawl Stars Mastery Calculator',
    canonicalPath: '/tools/brawl-stars-mastery-calculator',
    howToGuide: {
      overview:
        'Estimate how many wins, matches, and days are required to reach Gold I Pin, Gold II Icon, or Gold III Mastery Title along with your remaining Coin, Power Point, and Credit rewards.',
      steps: [
        {
          title: 'Enter Current Mastery Points & Target Tier',
          description:
            'Input your Brawler’s current mastery points (0–24,800) and select any target milestone from Bronze I (300) up to Gold III (24,800).'
        },
        {
          title: 'Pick Trophy/Ranked Win Estimate, Star Player % & Event Bonus',
          description:
            'Choose a trophy/Ranked bracket preset or custom estimated points per win, add your Star Player % (+20% bonus), and toggle 1× / 1.5× / 2× Mastery Madness.'
        },
        {
          title: 'Review Matches, Days & Remaining Track Rewards',
          description:
            'Inspect wins needed, total matches at your win rate, days needed (accounting for the ~6,000 daily point cap estimate), and remaining Coins, Power Points, and Credits.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Brawl Stars Mastery Points, Win Pace & Rewards Are Estimated',
      details:
        'Estimated Points per Win = Base Win Points × (1 + 0.20 × Star Player Rate) × Mastery Madness Multiplier. Average Points per Match = Est. Points per Win × Win Rate. Matches Needed divides your remaining point gap (Target Threshold − Current Points) by Est. Points per Match, and Days Needed caps daily progress at the ~6,000/day Mastery limit. All point thresholds, win gains, and track rewards are practical estimates that vary by bracket and Supercell updates.'
    },
    faqs: [
      {
        question: 'How does the new Records system replace Mastery in Brawl Stars?',
        answer:
          'On June 24, 2025, Supercell officially replaced Mastery with the Records progression system. Brawlers now advance via win milestones (20 to 300 wins = 920 total Record Points) feeding global Record Levels and Battle Card cosmetic frames, while Brawler Titles moved to Prestige 1 (1,000 Trophies).'
      },
      {
        question: 'How much does Star Player boost Mastery points?',
        answer:
          'Earning Star Player grants roughly a +20% Mastery point bonus on a win. Winning consistently and claiming Star Player noticeably lowers total wins needed toward Silver III and Gold III.'
      },
      {
        question: 'How fast can you finish Gold III during a 2× Mastery Madness event?',
        answer:
          'At 75 base points per win (with 20% Star Player rate = 78 pts normally, or 156 pts during 2× Mastery Madness), climbing from 0 to 24,800 drops from ~318 wins to ~159 wins (~5 days if hitting the ~6,000 daily point cap).'
      },
      {
        question: 'Are the Mastery point and reward values exact?',
        answer:
          'No—they are community estimates. Actual Mastery points earned per win scale with trophy and Ranked brackets, and Coins/Power Points/Credits scale by Brawler rarity and Supercell balance patches.'
      }
    ],
    proTips: [
      'Save long Silver III → Gold III title pushes for 1.5× or 2× Mastery Madness weekends to cut required matches by up to half.',
      'Push lower-trophy Brawlers past 700–800 trophies first before hard-grinding Mastery; higher trophy/Ranked brackets award significantly more points per win.'
    ],
    relatedToolIds: [
      'brawl-stars-trophy-planner',
      'brawl-stars-upgrade-calculator',
      'brawl-stars-brawler-counter-picker',
      'rocket-league-xp-level-calculator'
    ]
  },
  {
    id: 'brawl-stars-random-brawler-generator',
    slug: 'brawl-stars-random-brawler-generator',
    name: 'Brawl Stars Random Brawler & Challenge Generator',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Shuffle',
    shortDescription:
      'Spin random Brawl Stars brawlers by class & rarity with randomized Gadget, Star Power & Gear combos, difficulty challenges, locks, copy & roll history.',
    description:
      'Interactive Brawl Stars Random Brawler & Challenge Generator. Filter by Brawler class or rarity, choose Casual, Competitive, or Hardcore challenge difficulty, generate randomized Gadget, Star Power, and 2-Gear loadouts, lock or reroll individual slots, copy your combo, and browse your roll history.',
    badge: '36 Brawlers · Challenges',
    rating: 4.98,
    reviewsCount: 77,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars random brawler generator',
      'random brawler picker brawl stars',
      'brawl stars challenge generator',
      'brawl stars roulette',
      'brawl stars random loadout generator',
      'brawl stars spin wheel'
    ],
    seoTitle: 'Brawl Stars Random Brawler & Challenge Generator — Loadouts & Challenges',
    metaDescription:
      'Roll a random Brawl Stars Brawler by class or rarity alongside a randomized Gadget, Star Power, 2 Gears, and difficulty challenge with locks, copy & history.',
    h1: 'Brawl Stars Random Brawler & Challenge Generator',
    canonicalPath: '/tools/brawl-stars-random-brawler-generator',
    howToGuide: {
      overview:
        'Generate fun Brawl Stars ladder challenges, friend-lobby tournaments, and stream runs with filtered Brawler picks, randomized kit builds, and rule modifiers.',
      steps: [
        {
          title: 'Set Optional Class, Rarity & Challenge Difficulty Filters',
          description:
            'Filter the 36-brawler pool by class (Tank, Assassin, Marksman, etc.), rarity (Starting/Rare to Legendary), and Casual, Competitive, or Hardcore challenge difficulty.'
        },
        {
          title: 'Roll & Lock Individual Loadout Slots',
          description:
            'Click Roll Random Brawler & Challenge, then lock your Brawler, Gadget/Star Power/Gears kit, or Challenge to reroll only the pieces you want to change.'
        },
        {
          title: 'Copy Result or Restore From Roll History',
          description:
            'Use Copy Loadout & Challenge to share your rolled ruleset with teammates, or restore any previous build from the 10-entry roll history.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Class/Rarity Filtering, Dual-Gear Selection & Slot Locks Work',
      details:
        'Each roll samples uniformly from the active Class × Rarity brawler pool, selects one Gadget, one Star Power, and two non-repeating Gears from the 6-Gear pool, and draws a challenge matching your selected difficulty tier. Locked slots stay fixed while unlocked slots reroll independently.'
    },
    faqs: [
      {
        question: 'Can I lock my favorite Brawler and only randomize the challenge or gears?',
        answer:
          'Yes. Toggle Lock on the Brawler card, then click Reroll on the Kit or Challenge card (or click the main Roll button) so only the unlocked slots spin.'
      },
      {
        question: 'Can I exclude Hardcore rules when playing casual Trophy ladder games?',
        answer:
          'Yes—select Casual or Competitive under Challenge Difficulty before rolling to restrict challenges to those difficulty tiers.'
      },
      {
        question: 'Are duplicate Gears ever rolled on the same Brawler loadout?',
        answer:
          'No. The Gear randomizer samples two distinct Gears without replacement from Damage, Shield, Speed, Health, Vision, and Gadget Cooldown Gears.'
      },
      {
        question: 'How many previous rolls are kept in Roll History?',
        answer:
          'Up to 10 recent rolls are stored in your session roll history, with one-click Restore buttons to reload any earlier Brawler, kit, and challenge combo.'
      }
    ],
    proTips: [
      'For squad game nights, filter by All Classes + Competitive difficulty and share your copied loadout text in Discord before each match.',
      'Lock both Brawler and Challenge when testing off-meta Gadget + Star Power + Gear combinations for an existing trophy push.'
    ],
    relatedToolIds: [
      'brawl-stars-team-builder',
      'brawl-stars-brawler-counter-picker',
      'rocket-league-random-car-generator',
      'brawl-stars-trophy-planner'
    ]
  },
  {
    id: 'brawl-stars-brawler-comparison',
    slug: 'brawl-stars-brawler-comparison',
    name: 'Brawl Stars Brawler Comparison (Stats & Matchup Tool)',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'GitCompare',
    shortDescription:
      'Compare any 2 Brawl Stars brawlers side-by-side across Power 11 HP, burst damage, range tiles, reload, movement speed, Super, strengths, weaknesses & verdict.',
    description:
      'Interactive Brawl Stars Brawler Comparison tool. Search and pick any two Brawlers side-by-side from 36 popular picks to inspect Power 11 estimated Health, Attack Burst Damage, Range tiles, Reload Speed, Movement Speed, Super ability, Class & Rarity, visual stat bars, strengths/weaknesses, and a head-to-head matchup verdict.',
    badge: '36 Brawlers · Side-by-Side',
    rating: 4.98,
    reviewsCount: 80,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars brawler comparison',
      'compare brawlers brawl stars',
      'brawl stars stats comparison',
      'piper vs angelo brawl stars',
      'frank vs colette brawl stars',
      'brawl stars power 11 stats'
    ],
    seoTitle: 'Brawl Stars Brawler Comparison — HP, Damage, Range & Verdict Side-by-Side',
    metaDescription:
      'Compare two Brawl Stars brawlers side-by-side: Power 11 health, attack damage, range tiles, reload & movement speed, Super, strengths, weaknesses, and matchup verdict.',
    h1: 'Brawl Stars Brawler Comparison',
    canonicalPath: '/tools/brawl-stars-brawler-comparison',
    howToGuide: {
      overview:
        'Put any two Brawl Stars Brawlers head-to-head to compare Power 11 stats, reach, reload cadence, Super mechanics, and counter vulnerabilities.',
      steps: [
        {
          title: 'Search & Select Brawler A and Brawler B',
          description:
            'Use the searchable selectors—or click a popular matchup preset like Piper vs Angelo or Frank vs Colette—to pick your pair.'
        },
        {
          title: 'Inspect Visual Stat Bars & Power 11 Estimates',
          description:
            'Compare estimated Power 11 Health, attack burst damage, tile range, reload tier, and movement speed side-by-side.'
        },
        {
          title: 'Review Head-to-Head Verdict, Super & Counter Weaknesses',
          description:
            'Read the automated draft advantage verdict alongside each Brawler’s Super mechanic, strengths, best modes, and counter vulnerabilities.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Head-to-Head Stat Bars & Matchup Verdicts Are Evaluated',
      details:
        'Each Brawler displays reference Power 11 HP, burst damage, tile range, reload tier, and movement speed normalized cleanly to percentage comparison bars. The verdict cross-checks counter traits against enemy weaknesses plus meaningful range (1.5+ tiles) and HP (2,500+ HP) gaps to surface who holds the lane or draft edge.'
    },
    faqs: [
      {
        question: 'Are the Brawl Stars Power 11 HP and damage numbers exact?',
        answer:
          'They are reference Power 11 estimates based on standard base stats without temporary Gear buffs or Hypercharge stat boosts; Supercell balance changes regularly adjust individual brawlers.'
      },
      {
        question: 'How does Frank vs Colette compare in a side-by-side matchup?',
        answer:
          'Frank holds roughly double Colette’s HP (~14,000 vs ~6,800), yet Colette holds both a 2.7-tile range advantage and % max-HP scaling Super/attacks that shred Tanks quickly.'
      },
      {
        question: 'Why compare reload speed alongside burst damage?',
        answer:
          'Snipers like Piper or Nani hit massive single-shot burst (3,400–4,400) on Slow/Very Slow reloads, while sustained fighters like Colt, Rico, or Griff pressure lanes with faster reloads and multi-projectile volleys.'
      },
      {
        question: 'Can I swap Brawler A and Brawler B with one click?',
        answer:
          'Yes—click Swap A ↔ B in the top preset bar at any time to flip both columns and stat bars instantaneously.'
      }
    ],
    proTips: [
      'Check both Range Tiles and Reload Speed when picking between two Marksmen—e.g. Piper vs Angelo trades reload speed and mobility for consistent sniping.',
      'Pair this comparison with the Brawler Counter Picker when drafting against a full 3-brawler Ranked enemy team.'
    ],
    relatedToolIds: [
      'brawl-stars-brawler-counter-picker',
      'brawl-stars-team-builder',
      'brawl-stars-upgrade-calculator',
      'rocket-league-car-comparison'
    ]
  },
  {
    id: 'brawl-stars-gem-calculator',
    slug: 'brawl-stars-gem-calculator',
    name: 'Brawl Stars Gem Calculator & Value Guide',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Gem',
    shortDescription:
      'Evaluate Brawl Stars gem buying power, compare 79g Hypercharges vs direct shop coins, Brawl Pass progression, and pack prices with Supercell Store bonus.',
    description:
      'Interactive Brawl Stars Gem Calculator and Value Valuator. Enter your gem balance or target amount to see how many Hypercharges, Rare, Epic, Mythic, or Legendary skins you can afford, uncover the massive ~8.5 vs 63.3 coins/gem gap, check Brawl Pass progression value benchmarks, and compare cost-per-gem packs across USD, EUR, GBP, CAD, and AUD with official Supercell Store +10% bonuses.',
    badge: 'Gems · Pass · Value',
    rating: 4.97,
    reviewsCount: 79,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars gem calculator',
      'brawl stars gem value',
      'what can i buy with gems brawl stars',
      'brawl stars hypercharge gem value',
      'brawl pass value calculator',
      'brawl stars gem pack cost per gem',
      'brawl stars supercell store bonus'
    ],
    seoTitle: 'Brawl Stars Gem Calculator — Value, Brawl Pass & Buying Power',
    metaDescription:
      'Calculate Brawl Stars gem purchasing power, compare 79g Hypercharges to direct shop coins, assess Brawl Pass progression value, and check gem pack cost tables.',
    h1: 'Brawl Stars Gem Calculator',
    canonicalPath: '/tools/brawl-stars-gem-calculator',
    howToGuide: {
      overview:
        'Determine how to spend your Brawl Stars gems with peak progression efficiency or plan for high-tier cosmetic skins.',
      steps: [
        {
          title: 'Enter Gem Balance or Click Quick Presets',
          description:
            'Type your current or target gem total (or select common presets like 30, 79, 149, 170, 199, 299, 500) to recalculate all affordability brackets instantly.'
        },
        {
          title: 'Compare Hypercharge Release Offers vs Direct Shop Coins',
          description:
            'See how 79-gem Hypercharges unlock 5,000 Coins of ability value (63.3 coins/gem) compared to standard shop coins (~8.5 coins/gem).'
        },
        {
          title: 'Check Regional Pack Pricing & Supercell Store Bonus',
          description:
            'Switch currency between USD, EUR, GBP, CAD, and AUD to compare cost-per-gem and see the +10% extra gem bonus provided on the Supercell Store.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Brawl Stars Gem Progression & Currency Efficiency Are Calculated',
      details:
        'Progression efficiency measures real coin-equivalent value unlocked per gem spent. A 79-gem Hypercharge offer bypasses the standard 5,000 Coin cost, yielding 63.29 Coins/Gem (5,000 ÷ 79). In contrast, buying 1,200 coins for 140 gems returns only 8.57 Coins/Gem (1,200 ÷ 140), proving direct shop coins cost ~7.4x more gems per coin of progression.'
    },
    faqs: [
      {
        question: 'What is the absolute best thing to spend gems on in Brawl Stars?',
        answer:
          '79-Gem Hypercharge release offers are the highest progression value in the game, yielding ~63.3 coins of progression per gem compared to ~8.5 coins/gem in the standard coin shop. For cosmetic players, Mythic (199g) and Legendary (299g) skins are the best choice because they cannot be purchased with Bling.'
      },
      {
        question: 'Can I still buy the Brawl Pass with Gems?',
        answer:
          'No. Starting in January 2024, the monthly Brawl Pass and Brawl Pass Plus are direct in-app or Supercell Store purchases (~$6.99 / ~$9.99 USD). However, the paid track awards an extra 50 gems back into your balance.'
      },
      {
        question: 'Why should I buy gems from the Supercell Store instead of in-game?',
        answer:
          'The official Supercell web store provides a permanent +10% bonus gems across every pack (e.g. 187 gems instead of 170 for $9.99) because Supercell avoids Apple and Google 30% platform store fees.'
      },
      {
        question: 'Is it ever worth buying coins directly with gems from the shop?',
        answer:
          'Almost never. Direct shop coin purchases yield between 7.5 and 9.3 coins per gem, whereas waiting for 79-gem Hypercharge offers yields 63.3 coins per gem—making direct coins an F-tier conversion trap.'
      }
    ],
    proTips: [
      'Never spend gems on Rare or Super Rare skins unless on deep 50% discount; save Bling for those and reserve gems for Hypercharges or Mythic/Legendary skins.',
      'Check the Supercell Store before purchasing any gem pack to collect the automatic +10% bonus gems on the same retail price.'
    ],
    relatedToolIds: [
      'brawl-stars-upgrade-calculator',
      'brawl-stars-mastery-calculator',
      'brawl-stars-trophy-planner',
      'brawl-stars-brawler-comparison'
    ]
  },
  {
    id: 'brawl-stars-hypercharge-planner',
    slug: 'brawl-stars-hypercharge-planner',
    name: 'Brawl Stars Hypercharge Planner & Priority Guide',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription:
      'Plan Brawl Stars Hypercharge unlocks, calculate Power 11 upgrade coins & Power Points, daily coin timelines, and explore priority tier rankings.',
    description:
      'Interactive Brawl Stars Hypercharge Planner and Meta Guide. Select any brawler with a released Hypercharge (Fang, Lou, Colette, Edgar, Frank, Colt, etc.) and calculate total coins and Power Points required from your current power level up to Power 11, factor in the 5,000 Coin unlock cost (or 79 Gems offer), project days to goal based on your daily coin income, and explore meta priority tier lists with stat boosts.',
    badge: 'Hypercharges · P11 · Priority',
    rating: 4.98,
    reviewsCount: 91,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars hypercharge planner',
      'brawl stars hypercharge cost',
      'how much does hypercharge cost brawl stars',
      'best hypercharges brawl stars',
      'power 11 hypercharge coins calculator',
      'brawl stars hypercharge tier list'
    ],
    seoTitle: 'Brawl Stars Hypercharge Planner — Power 11 Upgrade & Coin Calculator',
    metaDescription:
      'Calculate total Brawl Stars coins and Power Points to upgrade to Power 11 and unlock Hypercharges (5,000 Coins / 79 Gems), plus daily savings timeline and priority tier guide.',
    h1: 'Brawl Stars Hypercharge Planner',
    canonicalPath: '/tools/brawl-stars-hypercharge-planner',
    howToGuide: {
      overview:
        'Calculate the exact coin and Power Point budget needed to elevate any brawler from their current level to Power 11 with Hypercharge unlocked.',
      steps: [
        {
          title: 'Select Brawler & Enter Current Power Level',
          description:
            'Choose a brawler with an active Hypercharge and choose your starting Power Level (1 to 10, or 11 if already maxed).'
        },
        {
          title: 'Set Coin & Power Point Stash + Daily Earnings',
          description:
            'Input how many Coins and Power Points you already hold and how many coins you farm per day through quests, mastery, and Starr Drops.'
        },
        {
          title: 'Review Budget, Timeline & Meta Priority',
          description:
            'See the remaining coins needed, estimated days to unlock, and browse the Hypercharge meta tier rankings to decide which ability to prioritize.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Power 11 Upgrade & Hypercharge Budgets Are Calculated',
      details:
        'Total coins required equals the sum of level upgrade costs from your starting Power Level to Level 11 (e.g. 7,765 Coins from Level 1, or 4,675 Coins from Level 9) plus the flat 5,000 Coin Hypercharge unlock fee. The estimated days until unlock divides remaining coins needed by your daily coin income rate.'
    },
    faqs: [
      {
        question: 'What level does a Brawler have to be to unlock Hypercharge?',
        answer:
          'Brawlers must reach Power Level 11 to unlock and activate their Hypercharge in matches. You cannot equip a Hypercharge at Power Level 9 or 10.'
      },
      {
        question: 'How much does a Hypercharge cost in Coins and Gems?',
        answer:
          'A Hypercharge standardly costs 5,000 Coins once your brawler reaches Power 11. During initial release cycles, Supercell often offers them for 79 Gems in the shop.'
      },
      {
        question: 'What are the highest priority Hypercharges to unlock first?',
        answer:
          'Game-changing S-Tier Hypercharges include Lou (instant freeze in Hot Zone), Colette (25%+ safe shred in Heist), Fang (terrain-ignoring team wipe), Frank (360-degree stun), and Edgar (instant multi-jump cycling).'
      },
      {
        question: 'What stat boosts does a Hypercharge provide while active?',
        answer:
          'While active for ~5 seconds, Hypercharges typically grant +20% to +24% Movement Speed, +25% Attack Damage, and +15% Damage Shield in addition to their upgraded Super mechanics.'
      }
    ],
    proTips: [
      'Prioritize Hypercharges for versatile multi-mode brawlers like Fang, Frank, and Lou before buying situational Hypercharges.',
      'If you have gems saved, buying a 79-gem release offer saves 5,000 Coins, giving you 63.3 coins of progression value per gem.'
    ],
    relatedToolIds: [
      'brawl-stars-upgrade-calculator',
      'brawl-stars-gem-calculator',
      'brawl-stars-brawler-counter-picker',
      'brawl-stars-team-builder'
    ]
  },
  {
    id: 'brawl-stars-win-streak-calculator',
    slug: 'brawl-stars-win-streak-calculator',
    name: 'Brawl Stars Win Streak Calculator & Trophy Bonus Guide',
    gameId: 'brawl-stars',
    categoryId: 'calculators',
    icon: 'Flame',
    shortDescription:
      'Calculate Brawl Stars win streak bonus trophies, total trophies with vs without streaks, matches saved to goal, and defeat risk impact.',
    description:
      'Interactive Brawl Stars Win Streak Trophy Multiplier Calculator. Enter current trophies, active win streak, planned victories, and mode (3v3, Solo Showdown, Duo Showdown) to see your exact bonus trophies (+1 to +5 max cap per win), compare total trophies with vs without streak, project consecutive wins to reach your target, and analyze defeat opportunity costs.',
    badge: 'Win Streaks · Bonuses · Push',
    rating: 4.98,
    reviewsCount: 88,
    userCount: 'Brawl Hub',
    featured: true,
    tags: [
      'brawl stars win streak calculator',
      'brawl stars win streak bonus',
      'how do win streaks work brawl stars',
      'brawl stars streak trophy cap',
      'brawl stars trophy push calculator',
      'brawl stars streak loss penalty'
    ],
    seoTitle: 'Brawl Stars Win Streak Calculator — Trophy Bonus & Push Simulator',
    metaDescription:
      'Calculate Brawl Stars win streak bonus trophies (up to +5 per win), compare streak vs non-streak trophy gains, project wins to target, and analyze loss risk.',
    h1: 'Brawl Stars Win Streak Calculator',
    canonicalPath: '/tools/brawl-stars-win-streak-calculator',
    howToGuide: {
      overview:
        'Simulate your Brawl Stars trophy climb with active win streaks to measure bonus trophies and match time saved.',
      steps: [
        {
          title: 'Input Current Trophies & Active Win Streak',
          description:
            'Enter your current trophy count and your existing win streak (from 0 to 6+) to set your starting bonus multiplier.'
        },
        {
          title: 'Set Target Goal & Planned Consecutive Wins',
          description:
            'Choose a target trophy milestone (e.g. 750, 800, 1,000) and number of matches to simulate across 3v3 or Showdown.'
        },
        {
          title: 'Review Bonus Trophy Yield & Defeat Risk',
          description:
            'Inspect the match-by-match simulation, total bonus trophies earned, matches saved by streaks, and loss opportunity cost.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Brawl Stars Win Streak Bonuses & Progression Multipliers Work',
      details:
        'Win streak bonuses activate on your 2nd consecutive victory with +1 bonus trophy, scaling by +1 per win up to a maximum cap of +10 bonus trophies per win at Streak 11 and higher. Win streaks apply below 2,000 trophies (Prestige 2) and turn off at 2,000+ trophies. A defeat resets the active streak back to 0.'
    },
    faqs: [
      {
        question: 'What is the maximum win streak bonus in Brawl Stars?',
        answer:
          'The win streak bonus caps at +10 bonus trophies per victory, which is reached at an 11-win streak and maintained on every subsequent win until a defeat occurs.'
      },
      {
        question: 'Does a draw break your win streak in 3v3 modes?',
        answer:
          'No. In 3v3 game modes, a draw preserves your existing win streak without resetting it to 0, though it does not advance the streak count for that match.'
      },
      {
        question: 'What placement counts as a win in Solo Showdown for streaks?',
        answer:
          'In Solo Showdown, finishing in ranks 1st through 4th counts as a victory and advances your win streak. Finishing 5th is generally neutral or mild loss depending on trophy bracket, while 6th through 10th breaks your streak.'
      },
      {
        question: 'Do win streak bonuses apply above 2,000 trophies?',
        answer:
          'Under the Prestige system, win streak bonuses apply below 2,000 trophies (Prestige 2) and turn off at 2,000+ trophies to preserve high-tier competitive matchmaking integrity.'
      }
    ],
    proTips: [
      'Team up in 3v3 premades with balanced synergy when on a 5+ streak to protect your +5 bonus trophy multiplier from random teammate throws.',
      'Solo Showdown provides a safer environment to maintain streaks if you play conservatively for top-4 finishes.'
    ],
    relatedToolIds: [
      'brawl-stars-trophy-planner',
      'brawl-stars-team-builder',
      'brawl-stars-brawler-counter-picker',
      'brawl-stars-hypercharge-planner'
    ]
  }
];
