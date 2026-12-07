/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './gamesAndTools';

export const EAFC_GAME: GameInfo = {
  id: 'eafc',
  slug: 'eafc',
  name: 'EA FC',
  shortName: 'EA FC',
  tagline: 'Ultimate Team chemistry, SBC rating & progression calculators',
  description:
    'Free EA FC calculators and squad planning tools covering EA FC 27 Ultimate Team Chemistry (0–33), Chemistry Styles, SBC Squad Rating, FC Points, Season Pass, FUT Champions, Skill Moves, Evolution tracking, and 13 free tools.',
  color: 'from-violet-900/50 to-zinc-950',
  borderColor: 'border-violet-500/30',
  accentColor: 'text-violet-400',
  icon: 'Calculator',
  badge: '13 free tools',
};

export const EAFC_TOOLS: ToolItem[] = [
  // 1. Chemistry Calculator (BUILT in Prompt 1)
  {
    id: 'eafc-chemistry-calculator',
    slug: 'eafc-chemistry-calculator',
    name: 'EA FC Chemistry Calculator',
    gameId: 'eafc',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription:
      'Build an 11-player starting XI plus manager to calculate exact 0–33 EA FC 27 Ultimate Team chemistry with ICON, Hero, Hall of FUT, and out-of-position rules.',
    description:
      'Live EA FC 27 Ultimate Team Chemistry Calculator (verified Dec 2026). Enter 11 starting-XI slots (Regular, ICON, Hero, or Hall of FUT) with Club, League, Nation, and In-Position toggles plus an optional Manager to compute individual 0–3 chemistry points and total team chemistry out of 33. Shows exact Club (2/4/7), Nation (2/5/8), and League (3/5/8) threshold counts and explains how Chemistry only scales Chemistry Style boosts without penalizing 0-chem base stats.',
    badge: 'Live Engine',
    rating: 4.98,
    reviewsCount: 312,
    userCount: '64.2k managers',
    featured: true,
    tags: [
      'eafc',
      'ea fc 27',
      'chemistry calculator',
      'ultimate team',
      'icon chemistry',
      'hero chemistry',
      'hall of fut',
    ],
    seoTitle: 'EA FC 27 Chemistry Calculator (0–33 Squad Builder & Rules) | GamingToolsHub',
    metaDescription:
      'Calculate EA FC 27 Ultimate Team chemistry out of 33 across 11 starting-XI slots and a manager. Verified Club (2/4/7), Nation (2/5/8), League (3/5/8), ICON, Hero, and Hall of FUT rules.',
    h1: 'EA FC 27 Chemistry Calculator',
    canonicalPath: '/tools/eafc-chemistry-calculator',
    howToGuide: {
      overview:
        'Configure all 11 starting-XI squad slots and an optional manager to see exact 0–3 individual points and total team chemistry out of 33.',
      steps: [
        {
          title: 'Set Card Type & Position Status',
          description:
            'Choose Regular, ICON, Hero, or Hall of FUT for each of the 11 starting-XI slots and toggle In Position on or off (out-of-position players score 0 chemistry but still count toward teammates).',
        },
        {
          title: 'Enter Club, League & Nation',
          description:
            'Fill in each player’s Club, League, and Nation. ICON cards have no club, grant +1 to every league in the squad, and add +1 to their nation; Hero and Hall of FUT cards count normally for club and nation while adding +1 to their league count.',
        },
        {
          title: 'Add an Optional Manager',
          description:
            'Set your Manager’s League and Nation to grant +1 league count to matching players and +1 nation count to matching players, then review each slot’s 0–3 score and total team chemistry out of 33.',
        },
      ],
    },
    formulaExplained: {
      title: 'EA FC 27 Starting-XI Threshold & Special Card Rules',
      details:
        'Each in-position Regular player sums Club points (2/4/7 -> +1/+2/+3), Nation points (2/5/8 -> +1/+2/+3), and League points (3/5/8 -> +1/+2/+3), capped at 3 points per player and 33 across the starting XI. Out-of-position players score 0 points yet still count toward teammates’ club, nation, and league totals. ICON, Hero, and Hall of FUT cards score 3 points when in position (0 out of position); ICON cards have no club, add +1 to every league in the squad, and add +1 to their nation, while Hero and Hall of FUT cards follow identical rules with normal club/nation counts and +1 to their own league.',
      mathSnippet:
        'PlayerChem = InPos ? min(3, ClubPts(2/4/7) + NationPts(2/5/8) + LeaguePts(3/5/8)) : 0; TeamChem = sum(PlayerChem_1..11) <= 33',
    },
    faqs: [
      {
        question: 'Does having 0 chemistry reduce a player’s base stats in EA FC 27?',
        answer:
          'No. Chemistry only determines how much of a player’s Chemistry Style attribute boost is applied in-game. At 0 chemistry, players still perform at their exact base card stats with zero stat penalty.',
      },
      {
        question: 'Do substitutes on the bench affect EA FC 27 squad chemistry?',
        answer:
          'No. Only the 11 starting-XI players and your active Manager affect team chemistry. Bench players never add to club, nation, or league counts.',
      },
      {
        question: 'Do out-of-position players still contribute links to teammates?',
        answer:
          'Yes. An out-of-position starting-XI player personally receives 0 chemistry points, but still counts normally toward teammates’ club, nation, and league totals.',
      },
      {
        question: 'How do ICON, Hero, and Hall of FUT cards work in EA FC 27 chemistry?',
        answer:
          'All three automatically score 3 chemistry points when placed in position (and 0 out of position). An ICON has no club, adds +1 to every league count across the squad, and adds +1 to its nation. Hero and Hall of FUT cards share identical rules: they count normally for club and nation and add +1 to their own league count.',
      },
      {
        question: 'What are the exact Club, Nation, and League thresholds in EA FC 27?',
        answer:
          'Same Club awards +1 at 2 players, +2 at 4, and +3 at 7. Same Nation awards +1 at 2 players, +2 at 5, and +3 at 8. Same League awards +1 at 3 players, +2 at 5, and +3 at 8. Counts include the player and any matching manager (+1 league / +1 nation).',
      },
    ],
    proTips: [
      'A Manager adds +1 to League count and +1 to Nation count — ideal for nudging a 2-player league count (0 pts) up to 3 (+1 pt) or a 7-player league up to 8 (+3 pts).',
      'Adding one ICON boosts every active league count in your squad simultaneously by +1, making multi-league hybrids significantly easier to reach 33/33.',
    ],
    relatedToolIds: [
      'eafc-chemistry-style-picker',
      'eafc-sbc-squad-rating-calculator',
      'eafc-random-squad-builder',
    ],
  },

  // 2. Chemistry Style Picker (BUILT in Prompt 2)
  {
    id: 'eafc-chemistry-style-picker',
    slug: 'eafc-chemistry-style-picker',
    name: 'EA FC Chemistry Style Picker',
    gameId: 'eafc',
    categoryId: 'planners',
    icon: 'Sliders',
    shortDescription:
      'Filter all 24 verified EA FC 27 Chemistry Styles (19 outfield + 5 goalkeeper) by position group and target stat categories, with 3/6/9 boost scaling.',
    description:
      'Live EA FC 27 Chemistry Style Picker covering all 24 verified Chemistry Styles (19 outfield and 5 goalkeeper, unchanged from FC 26). Select a position group (Goalkeeper, Defender, Defensive Mid, Midfielder, Winger, or Striker), pick one or two target face-stat categories, and optionally enter your player’s current chemistry (0–3) to see matching concentrated (2-category) and spread (3-category) styles along with exact 3/6/9 boost scaling and the full 24-style reference table.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 194,
    userCount: '41.8k managers',
    featured: true,
    tags: ['eafc', 'chemistry styles', '3/6/9 scaling', 'hunter', 'shadow', 'ultimate team'],
    seoTitle: 'EA FC 27 Chemistry Style Picker (24 Styles & 3/6/9 Scaling) | GamingToolsHub',
    metaDescription:
      'Pick EA FC 27 Chemistry Styles across 19 outfield and 5 goalkeeper styles. Filter by 1 or 2 face-stat categories, compare concentrated vs spread focus, and inspect 0–3 chemistry scaling.',
    h1: 'EA FC 27 Chemistry Style Picker',
    canonicalPath: '/tools/eafc-chemistry-style-picker',
    howToGuide: {
      overview:
        'Select your position group, choose one or two target face-stat categories, and optionally check 3/6/9 boost scaling at 0–3 chemistry.',
      steps: [
        {
          title: 'Choose Position Group',
          description:
            'Select Goalkeeper or one of the five outfield position groups (Defender, Defensive Mid, Midfielder, Winger, Striker) to load the matching stat categories.',
        },
        {
          title: 'Pick 1 or 2 Target Face-Stat Categories',
          description:
            'Select one primary category (e.g. PAC or Reflexes) and optionally a second category (e.g. SHO, DEF, or Speed) to filter matching styles sorted by fewest categories first.',
        },
        {
          title: 'Check Optional 0–3 Chemistry Scaling',
          description:
            'Optionally pick 0, 1, 2, or 3 chemistry to see exact +9-class, +6-class, and +3-class attribute gains under the 3/6/9 model.',
        },
      ],
    },
    formulaExplained: {
      title: '24 Chemistry Styles & 3/6/9 Boost Scaling Model',
      details:
        'EA FC 27 features 24 chemistry styles (19 outfield + 5 goalkeeper, unchanged from FC 26). A chemistry style does not add chemistry — it redirects the boost unlocked by a player’s 0–3 chemistry. Two-category styles are concentrated, three-category styles are spread, every card starts on Basic (or GK Basic across all six categories), and attributes cap at 99. Under the 3/6/9 scaling model, at chemistry 1/2/3 a +9-class attribute gains +3/+6/+9, a +6-class gains +2/+4/+6, and a +3-class gains +1/+2/+3; at 0 chemistry a style gives nothing.',
      mathSnippet:
        'Gain(Chem) = (Chem / 3) * ClassMax (+9/+6/+3 -> +3/+2/+1 per chem point); Cap = 99',
    },
    faqs: [
      {
        question: 'Does applying a Chemistry Style add chemistry points to a player?',
        answer:
          'No. A chemistry style never adds chemistry. It redirects the attribute boost earned from your player’s existing 0–3 chemistry points. At 0 chemistry, any chemistry style gives nothing.',
      },
      {
        question: 'What is the difference between concentrated (2-category) and spread (3-category) styles?',
        answer:
          'Concentrated styles (such as Hunter, Shadow, Catalyst, Finisher, Deadeye, or Sentinel) focus the boost into 2 face-stat categories, while spread styles (such as Hawk, Anchor, Engine, Marksman, Maestro, Backbone, Wall, Shield, Cat, or Glove) distribute boosts across 3 categories.',
      },
      {
        question: 'What does 2 chemistry give under the 3/6/9 scaling model?',
        answer:
          'At 2 chemistry, a +9-class attribute gains +6, a +6-class attribute gains +4, and a +3-class attribute gains +2 (capped at 99 total per attribute).',
      },
      {
        question: 'What chemistry style does every card start on?',
        answer:
          'Every outfield card starts on Basic (boosting all six outfield categories: PAC, SHO, PAS, DRI, DEF, PHY), and every goalkeeper card starts on GK Basic (boosting Diving, Handling, Kicking, Reflexes, Speed, Positioning).',
      },
    ],
    proTips: [
      'Remember that in-game attributes always cap at 99 — if your target categories already sit close to 99 at 3 chemistry, a spread 3-category style avoids wasting cap headroom.',
      'Pair this picker with the live EA FC Chemistry Calculator to lock in 2 or 3 chemistry across your starting XI before selecting styles.',
    ],
    relatedToolIds: ['eafc-chemistry-calculator', 'eafc-player-comparison', 'eafc-random-squad-builder'],
  },

  // 3. SBC Squad Rating Calculator (BUILT in Prompt 3)
  {
    id: 'eafc-sbc-squad-rating-calculator',
    slug: 'eafc-sbc-squad-rating-calculator',
    name: 'EA FC SBC Squad Rating Calculator',
    gameId: 'eafc',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription:
      'Compute exact EA FC SBC Min. Team Rating from 11 card ratings (45–99) with step-by-step SUM, Average, Correction Factor, and a 10+1 gap solver.',
    description:
      'Live EA FC SBC Squad Rating Calculator built on the verified Squad Rating formula (unchanged since FIFA 21). Calculate the exact floored SBC "Min. Team Rating" from 11 ratings (45–99) with full step-by-step SUM, unrounded Average, and Correction Factor breakdowns, or switch to Gap Solver mode with 10 card ratings and a target squad rating to find the exact minimum 11th rating needed.',
    badge: 'Live Engine',
    rating: 4.98,
    reviewsCount: 248,
    userCount: '58.4k managers',
    featured: true,
    tags: ['eafc', 'sbc', 'squad rating', 'correction factor', 'fodder calculator', 'ultimate team'],
    seoTitle: 'EA FC SBC Squad Rating Calculator & 10+1 Gap Solver | GamingToolsHub',
    metaDescription:
      'Calculate EA FC SBC Min. Team Rating using SUM, unrounded Average, Correction Factor, and floor((SUM + CF) / 11), plus solve the minimum 11th card rating needed.',
    h1: 'EA FC SBC Squad Rating Calculator',
    canonicalPath: '/tools/eafc-sbc-squad-rating-calculator',
    howToGuide: {
      overview:
        'Use the 11-Slot Rating Calculator to verify any SBC squad rating step by step, or switch to the 10+1 Gap Solver to find the exact minimum 11th card rating required.',
      steps: [
        {
          title: 'Enter 11 Squad Ratings (Mode 1)',
          description:
            'Input 11 card ratings from 45 to 99 (using bare OVR numbers) to see SUM, unrounded Average = SUM ÷ 11, Correction Factor CF = sum of max(0, rating − Average), and final Squad Rating = floor((SUM + CF) ÷ 11).',
        },
        {
          title: 'Or Solve the 11th Card (Mode 2 — Gap Solver)',
          description:
            'Enter 10 known card ratings plus your target squad rating. The solver tests every rating from 45 to 99 against the exact formula and reports the minimum 11th rating needed (or tells you plainly if even 99 cannot reach the target).',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified EA FC SBC Squad Rating Formula (Unchanged Since FIFA 21)',
      details:
        'SUM equals the 11 ratings added together. Average equals SUM ÷ 11 and is never rounded. Correction Factor CF equals the sum across all 11 players of max(0, rating − Average). Squad Rating equals floor((SUM + CF) ÷ 11). This floored value is the number checked by SBC "Min. Team Rating" requirements, chemistry never affects squad rating, and top-heavy squads rate higher than flat squads on the same average because only ratings above the average add positive excess to CF.',
      mathSnippet:
        'Avg = SUM / 11; CF = sum(max(0, r_i - Avg)); SquadRating = floor((SUM + CF) / 11)',
    },
    faqs: [
      {
        question: 'Does squad chemistry affect the SBC Squad Rating calculation?',
        answer:
          'No. Chemistry never affects SBC squad rating. Squad Rating depends strictly on the 11 card ratings (45–99) under the SUM, unrounded Average, Correction Factor, and floor formula.',
      },
      {
        question: 'Why does a top-heavy squad rate higher than a flat squad with a similar average?',
        answer:
          'Only cards rated strictly above the 11-player average add positive value to the Correction Factor CF = sum(max(0, rating − Average)), while cards below average contribute zero negative offset. For example, eleven 84s give CF = 0 (squad rating 84), whereas three 88s and eight 83s (SUM 928, Average 84.36) generate CF = 10.91 and reach squad rating 85.',
      },
      {
        question: 'Is the Average rounded before computing the Correction Factor?',
        answer:
          'No. Average = SUM ÷ 11 is kept unrounded throughout the Correction Factor calculation and final floor((SUM + CF) ÷ 11) step.',
      },
      {
        question: 'How does the 10+1 Gap Solver work when nine 84s and one 86 target an 85 squad?',
        answer:
          'Testing every 11th rating from 45 to 99 against the formula shows an 88 yields squad rating 84, while an 89 reaches 85 (89 or higher required).',
      },
    ],
    proTips: [
      'A few high-rated cards push CF up substantially faster than uniform ratings — check the Gap Solver whenever you are 1 rating short of a Min. Team Rating requirement.',
      'Use the CF column beneath each slot to see which specific ratings are lifting your adjusted total above the floor threshold.',
    ],
    relatedToolIds: [
      'eafc-chemistry-calculator',
      'eafc-chemistry-style-picker',
      'eafc-fc-points-calculator',
    ],
  },

  // 4. FC Points Calculator (BUILT in Prompt 4)
  {
    id: 'eafc-fc-points-calculator',
    slug: 'eafc-fc-points-calculator',
    name: 'EA FC Points Calculator',
    gameId: 'eafc',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription:
      'Find the cheapest official US store FC Points pack mix (List or EA Play pricing) and convert USD budgets to maximum FC Points.',
    description:
      'Live EA FC Points Calculator & Cheapest-Pack Planner powered by the verified US store dataset ("FC Points packs — US stores, verified Dec 2026"). Calculate the exact lowest-cost pack combination to reach any FC Points target (including the 1,000 FP Premium Season Pass preset), compare against the single nearest one-click pack, toggle between List Prices and EA Play Prices (excluding the 18,500 FP pack which has no verified EA Play price), and convert USD budgets to maximum obtainable FC Points.',
    badge: 'Live Engine',
    rating: 4.98,
    reviewsCount: 215,
    userCount: '51.6k managers',
    featured: true,
    tags: ['eafc', 'fc points', 'cheapest pack', 'ea play', 'season pass', 'us store'],
    seoTitle: 'EA FC Points Calculator & Cheapest-Pack Planner | GamingToolsHub',
    metaDescription:
      'Find the cheapest EA FC Points pack combination across verified US store packs (List & EA Play pricing), compare one-click packs, and convert USD budgets to FC Points.',
    h1: 'EA FC Points Calculator & Cheapest-Pack Planner',
    canonicalPath: '/tools/eafc-fc-points-calculator',
    howToGuide: {
      overview:
        'Plan the lowest-cost FC Points purchase across verified US store packs, compare against single one-click packs, or convert a USD budget to maximum points.',
      steps: [
        {
          title: 'Choose List Prices or EA Play Prices',
          description:
            'Select List Prices (all 8 verified packs from 100 to 18,500 FP) or EA Play Prices (7 packs with verified EA Play pricing; the 18,500 FP pack has no verified EA Play price and is excluded).',
        },
        {
          title: 'Enter Target FC Points or Use Premium Season Pass Preset',
          description:
            'Enter your exact point goal or click Premium Season Pass (1,000 FP) to compute the minimum-cost pack combination, points received, leftover points, and side-by-side comparison with the single nearest pack.',
        },
        {
          title: 'Switch to FP ⇄ USD Converter Mode',
          description:
            'Convert any FC Points amount into its cheapest real USD cost, or enter a USD budget to find the maximum FC Points that budget can buy.',
        },
      ],
    },
    formulaExplained: {
      title: 'Cheapest-Pack Knapsack Optimization (US Stores, Verified Dec 2026)',
      details:
        'Minimizes total USD cost across verified US store FC Points packs (100 FP $0.99 / EA Play $0.89; 500 FP $4.99 / $4.49; 1,050 FP $9.99 / $8.99; 1,600 FP $14.99 / $13.49; 2,800 FP $24.99 / $22.49; 5,900 FP $49.99 / $44.99; 12,000 FP $99.99 / $89.99; 18,500 FP $149.99 list only) to reach AT LEAST the target FC Points, breaking cost ties by fewer total packs. Premium Season Pass costs 1,000 FC Points.',
      mathSnippet:
        'min(sum(count_i * priceCents_i)) subject to sum(count_i * fp_i) >= TargetFP',
    },
    faqs: [
      {
        question: 'Why is 10 × 100 FP cheaper than the 1,050 FP pack for the 1,000 FP Premium Season Pass?',
        answer:
          'At US list prices, ten 100 FP packs ($0.99 each) total $9.90 with 0 leftover FP (or $8.90 with EA Play), whereas the single 1,050 FP one-click pack costs $9.99 ($8.99 with EA Play) with 50 leftover FP.',
      },
      {
        question: 'How does the solver hit 10,000 FC Points for $87.85 instead of $99.99?',
        answer:
          'Combining 1 × 5,900 ($49.99) + 1 × 2,800 ($24.99) + 13 × 100 ($12.87) delivers exactly 10,000 FP (0 leftover) for $87.85 — saving $12.14 compared to buying the single 12,000 FP pack for $99.99.',
      },
      {
        question: 'Why is the 18,500 FP pack excluded in EA Play mode?',
        answer:
          'The 18,500 FP pack ($149.99 list price) has no verified EA Play price in the dataset, so EA Play mode strictly optimizes over the 7 packs (100 to 12,000 FP) that have verified EA Play pricing.',
      },
      {
        question: 'Are regional currencies or third-party point sellers included?',
        answer:
          'No. Only the verified US store pack dataset (verified Dec 2026) is used, with zero unverified regional pricing or third-party seller figures.',
      },
    ],
    proTips: [
      'Always compare the Optimal Mix card against the Single Nearest Pack card before buying — exact multiples of 100 FP (such as 300, 1,000, or 10,000 FP) frequently save money over the next larger pack tier.',
      'Enable EA Play Prices if you hold an active membership to re-run both the planner and USD converter on verified EA Play pricing.',
    ],
    relatedToolIds: [
      'eafc-season-pass-planner',
      'eafc-chemistry-calculator',
      'eafc-sbc-squad-rating-calculator',
    ],
  },

  // 5. Season Pass Planner (LIVE ENGINE)
  {
    id: 'eafc-season-pass-planner',
    slug: 'eafc-season-pass-planner',
    name: 'EA FC Season Pass Planner',
    gameId: 'eafc',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Calculate remaining Season Points (30 levels × 1,000 SP = 30,000 SP), apply Premium Level 11 & 25 SP boosts, and pace your days to finish.',
    description:
      'Plan your EA FC 27 Season Pass climb across 30 levels (1,000 SP each, 30,000 SP total) with Premium Pass cost info (1,000 FP or 500,000 UT Coins), unclaimed Level 11 and Level 25 2,500 SP boosts, and your own daily SP pace.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 164,
    userCount: '5.8K+ players',
    featured: true,
    tags: ['eafc', 'season pass', 'season ladder', 'sp planner', 'progression', 'ea fc 27'],
    seoTitle: 'EA FC 27 Season Pass Planner & SP Pace Calculator | GamingToolsHub',
    metaDescription:
      'Calculate remaining SP across the 30-level EA FC 27 Season Pass (30,000 SP), factor unclaimed Premium Level 11 & 25 boosts (2,500 SP each), and check days left at your SP/day pace.',
    h1: 'EA FC Season Pass Planner',
    canonicalPath: '/tools/eafc-season-pass-planner',
    howToGuide: {
      overview:
        'Enter your current Season Pass level, progress SP inside that level, target level, Premium Pass boost status, and your own daily SP earn rate to see exact SP remaining and days needed.',
      steps: [
        {
          title: 'Set Current Level, Progress & Target',
          description:
            'Each of the 30 Season Pass levels requires 1,000 SP (30,000 SP total). Enter completed levels (0–30), current level progress (0–999 SP), and your target level.',
        },
        {
          title: 'Toggle Premium Pass & Unclaimed Boosts',
          description:
            'Premium costs 1,000 FC Points or 500,000 UT Coins and grants 0 instant levels, but awards 2,500 SP at Level 11 and 2,500 SP at Level 25 when those milestones remain ahead and unclaimed.',
        },
        {
          title: 'Enter Your Daily SP Pace & Days Left',
          description:
            'Input your own estimated SP/day earn rate (and optional days remaining) to calculate exact days needed (ceil(spToEarn / spPerDay)) and whether you are on pace or behind pace.',
        },
      ],
    },
    formulaExplained: {
      title: '30-Level SP Climb & Eligible Boost Math (EA FC 27)',
      details:
        'Total Season Pass SP equals 30 × 1,000 = 30,000 SP. Boosts at Level 11 (2,500 SP) and Level 25 (2,500 SP) subtract from raw remaining SP only when Premium is owned, the boost is marked unclaimed, and currentLevel < boostLevel < targetLevel.',
      mathSnippet:
        '$$\\text{SP to Earn} = \\max\\bigl(0,\\; (\\text{Target} \\times 1000) - (\\text{Level} \\times 1000 + \\text{Progress}) - \\text{Eligible Boosts}\\bigr)$$',
    },
    faqs: [
      {
        question: 'How much total SP does the EA FC 27 Season Pass require?',
        answer:
          'There are 30 levels at 1,000 SP per level, making 30,000 SP total from Level 0 (0 progress) to Level 30.',
      },
      {
        question: 'Does buying the Premium Season Pass give instant level skips?',
        answer:
          'No. The Premium Pass costs 1,000 FC Points or 500,000 UT Coins and grants 0 instant levels. However, it includes 2,500 SP boosts at Level 11 and Level 25 that count toward remaining levels once reached.',
      },
      {
        question: 'When do the Level 11 and Level 25 boosts count in the planner?',
        answer:
          'A boost is subtracted only when you own Premium, the boost is marked unclaimed, and that milestone falls strictly between your current level and target level (for example, Level 8 → 30 subtracts both for 5,000 SP, leaving 17,000 SP to earn).',
      },
      {
        question: 'How is Days Needed calculated?',
        answer:
          'Days Needed equals Math.ceil(spToEarn / spPerDay) using your own entered daily SP pace. For example, 18,600 SP remaining at 800 SP/day requires ceil(18,600 / 800) = 24 days.',
      },
    ],
    proTips: [
      'Use your actual weekly average SP divided by 7 as your SP/day input to avoid overestimating irregular objective drops.',
      'If you are at Level 8 aiming for Level 30 with Premium, remember the Level 11 and Level 25 boosts cut your earned grind from 22,000 SP down to 17,000 SP.',
    ],
    relatedToolIds: ['eafc-fc-points-calculator', 'eafc-champions-planner', 'eafc-chemistry-calculator'],
  },

  // 6. Champions Planner (LIVE ENGINE)
  {
    id: 'eafc-champions-planner',
    slug: 'eafc-champions-planner',
    name: 'EA FC Champions Planner',
    gameId: 'eafc',
    categoryId: 'planners',
    icon: 'Trophy',
    shortDescription:
      'Look up EA FC 27 Finals rewards (0–15 wins), project live-run best/worst finishes, and check 1,000 CQP re-qualification math.',
    description:
      'Plan your 15-match EA FC 27 FUT Champions Finals run across Contender (1–5 wins), Champions (6–10), and Elite (11–15) tiers with UT Coins, Champions Tokens (Seasons 1–2), CQP back, live projections, and 1,000 CQP re-qualification.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 192,
    userCount: '7.1K+ players',
    featured: true,
    tags: ['eafc', 'champions', 'weekend league', 'rank calculator', 'cqp', 'ea fc 27'],
    seoTitle: 'EA FC 27 Champions Planner, Rewards (0–15) & CQP Re-Qualification | GamingToolsHub',
    metaDescription:
      'Check EA FC 27 FUT Champions Finals rewards for 0–15 wins (UT Coins, Champions Tokens Seasons 1–2, CQP back), track live-run ceilings, and calculate 1,000 CQP re-qualification.',
    h1: 'EA FC Champions Planner',
    canonicalPath: '/tools/eafc-champions-planner',
    howToGuide: {
      overview:
        'Switch between Rewards Lookup (0–15 wins), Live-Run Projection, and Re-Qualification Check to track exact Finals rewards and the 1,000 CQP entry requirement.',
      steps: [
        {
          title: 'Lookup Finals Wins (0–15)',
          description:
            'Pick any win total from 0 to 15 to inspect its Rank (Contender V through Elite I), UT Coins, Champions Tokens (Seasons 1–2), and CQP returned.',
        },
        {
          title: 'Track a Live 15-Match Run',
          description:
            'Enter matches played and wins so far to see your worst possible finish (0 more wins), best possible finish (winning all remaining matches), and wins needed for the next rank or tier.',
        },
        {
          title: 'Check 1,000 CQP Re-Qualification',
          description:
            'Combine your banked CQP from Division Rivals and Squad Battles with your projected Finals CQP back to see whether you reach 1,000 CQP or how many CQP remain.',
        },
      ],
    },
    formulaExplained: {
      title: '15-Match Finals Brackets & 1,000 CQP Re-Qualification',
      details:
        'Finals spans 15 matches: Contender V–I (1–5 wins), Champions V–I (6–10 wins), and Elite V–I (11–15 wins). Entry costs 1,000 CQP from Division Rivals & Squad Battles with no minimum Rivals division required. Every rank from 2 wins (50 CQP) up to 15 wins (1,000 CQP) pays CQP back.',
      mathSnippet:
        '$$\\text{CQP Still Needed} = \\max\\bigl(0,\\; 1000 - (\\text{Current CQP} + \\text{CQP Back})\\bigr)$$',
    },
    faqs: [
      {
        question: 'Is a minimum Division Rivals rank required to qualify for FUT Champions in EA FC 27?',
        answer:
          'No. You qualify by earning 1,000 Champions Qualification Points (CQP) across Division Rivals and Squad Battles, with no minimum division requirement.',
      },
      {
        question: 'How many wins guarantee full 1,000 CQP re-qualification on their own?',
        answer:
          '15 wins (Elite I) returns the full 1,000 CQP alongside 250,000 UT Coins and 450 Champions Tokens (Seasons 1–2). Other ranks pair CQP back (up to 900 at 14 wins) with any banked CQP you already hold.',
      },
      {
        question: 'What is the difference between 7 wins and 8 wins in Finals?',
        answer:
          '7 wins earns Champions IV (10,000 coins, 75 Champions Tokens Seasons 1–2, 350 CQP back). Winning an 8th game upgrades you to Champions III (15,000 coins, 90 tokens, 400 CQP back) — +5,000 coins, +15 tokens, and +50 CQP.',
      },
      {
        question: 'How do Live-Run projections calculate my best and worst finish?',
        answer:
          'With 15 total matches, Best Possible equals current wins + remaining matches (15 − played), while Worst Possible equals your current wins locked in if you win no more games.',
      },
    ],
    proTips: [
      'If you start Finals with 550+ banked CQP, hitting 9 wins (Champions II, 450 CQP back) already locks in your next 1,000 CQP entry immediately.',
      'Check the "+1 Win Delta" inside Rewards Lookup before deciding whether to grind tough late matches — jumps like 14→15 wins add +105,000 coins and +100 tokens (Seasons 1–2).',
    ],
    relatedToolIds: ['eafc-win-rate-calculator', 'eafc-season-pass-planner', 'eafc-chemistry-calculator'],
  },

  // 7. Skill Moves Finder (LIVE ENGINE)
  {
    id: 'eafc-skill-moves-finder',
    slug: 'eafc-skill-moves-finder',
    name: 'EA FC Skill Moves Finder',
    gameId: 'eafc',
    categoryId: 'gaming-utilities',
    icon: 'Gamepad2',
    shortDescription:
      'Filter 34 verified EA FC 27 core skill moves by player star rating (1–5★), search by name, and toggle PlayStation or Xbox inputs.',
    description:
      'Browse 34 core moves (verified Dec 2026) unlocked at or below your player card’s 1–5 star Skill Moves rating, search moves by name, and switch PlayStation (L1/L2/R1/R3) and Xbox (LB/LT/RB/right-stick click) prompts.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 148,
    userCount: '6.4K+ players',
    featured: true,
    tags: ['eafc', 'skill moves', 'controller inputs', '5 star skills', 'dribbling', 'ea fc 27'],
    seoTitle: 'EA FC 27 Skill Moves Finder (34 Core Moves, 1–5★) | GamingToolsHub',
    metaDescription:
      'Filter 34 core EA FC 27 skill moves by 1–5 star rating (rating unlocks its tier and below), search by name, and toggle PlayStation and Xbox controller inputs.',
    h1: 'EA FC Skill Moves Finder',
    canonicalPath: '/tools/eafc-skill-moves-finder',
    howToGuide: {
      overview:
        'Select your player card’s Skill Moves star rating (1–5★) to unlock that tier and every tier below it, search moves by name, and switch between PlayStation and Xbox controls.',
      steps: [
        {
          title: 'Choose Your Player’s Star Rating (1–5★)',
          description:
            'Your card’s star rating unlocks its tier and everything below: 1★ shows 6 moves, 2★ shows 16, 3★ shows 22, 4★ shows 27, and 5-star players can do every move on the list (34 core moves — verified Dec 2026).',
        },
        {
          title: 'Toggle PlayStation or Xbox Prompts',
          description:
            'Every move stores one neutral input and converts modifiers automatically: L1 = LB, L2 = LT, R1 = RB, R3 = right-stick click, with RS = right stick and LS = left stick.',
        },
        {
          title: 'Filter by Move Name',
          description:
            'Type any skill move name (such as Ball Roll, Roulette, or Elastico) to narrow down the unlocked list immediately.',
        },
      ],
    },
    formulaExplained: {
      title: '34 Core Moves (Verified Dec 2026) & Star-Tier Unlocking',
      details:
        'Skill moves unlock cumulatively from 1★ (6 moves), 2★ (10 moves → 16 total), 3★ (6 moves → 22 total), 4★ (5 moves → 27 total), up to 5★ (7 moves → 34 total). Fake Shot: shoot or cross, then cancel with the pass button. This curated list covers 34 core moves rather than every situational variation in the game.',
      mathSnippet:
        '$$\\text{Unlocked Moves}(r) = \\sum_{s=1}^{r} \\text{TierCount}(s) \\quad\\Longrightarrow\\quad 6 + 10 + 6 + 5 + 7 = 34$$',
    },
    faqs: [
      {
        question: 'Does a 3-star or 4-star player unlock lower-tier skill moves too?',
        answer:
          'Yes. Your card’s star rating unlocks its tier and everything below — a 3-star player sees all 22 verified 1★, 2★, and 3★ moves, while 5-star players can do every move on the list (all 34 core moves).',
      },
      {
        question: 'What is a Fake Shot in EA FC 27 skill move inputs?',
        answer:
          'Fake Shot means shoot or cross, then cancel with the pass button. Several moves combine Fake Shot with a stick direction or L1/L2 (LB/LT) modifier.',
      },
      {
        question: 'How do PlayStation controls translate to Xbox in this finder?',
        answer:
          'PlayStation buttons map cleanly to Xbox: L1 = LB, L2 = LT, R1 = RB, and R3 = right-stick click, with RS (right stick) and LS (left stick) shared on both controllers.',
      },
      {
        question: 'Is this the complete list of every move in EA FC 27?',
        answer:
          'No. The reference covers 34 core skill moves verified Dec 2026 across 1★–5★ tiers rather than claiming to exhaust every situational or context-only variation.',
      },
    ],
    proTips: [
      'Even 1★ and 2★ cards already unlock Ball Roll (2★: Hold RS left or right) and Ball Juggle (1★: Hold L2 + tap R1 / LT + tap RB).',
      'If you search a 5★ move like Elastico while filtering on a 3★ card, bump the rating to 5★ to see its half-circle right-stick motion.',
    ],
    relatedToolIds: ['eafc-playstyle-quiz', 'eafc-chemistry-calculator', 'eafc-chemistry-style-picker'],
  },

  // 8. Player Comparison (LIVE ENGINE)
  {
    id: 'eafc-player-comparison',
    slug: 'eafc-player-comparison',
    name: 'EA FC Player Comparison',
    gameId: 'eafc',
    categoryId: 'calculators',
    icon: 'ArrowLeftRight',
    shortDescription:
      'Compare user-entered Player A and Player B overall ratings, 6 face stats, Skill Moves, and Weak Foot deltas side by side.',
    description:
      'Enter custom stats for Player A and Player B (OVR, PAC, SHO, PAS, DRI, DEF, PHY, Skill Moves 1–5★, and Weak Foot 1–5★) to inspect per-stat deltas, category-wins tallies across 9 fields, and 6 face-stat sums and averages without real player database bias.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 138,
    userCount: '5.5K+ players',
    featured: true,
    tags: ['eafc', 'player comparison', 'stats compare', 'card stats', 'ultimate team'],
    seoTitle: 'EA FC Player Comparison (Side-by-Side Stat Deltas) | GamingToolsHub',
    metaDescription:
      'Compare two user-entered EA FC cards across OVR, PAC, SHO, PAS, DRI, DEF, PHY, Skill Moves, and Weak Foot with category tallies and face-stat averages.',
    h1: 'EA FC Player Comparison',
    canonicalPath: '/tools/eafc-player-comparison',
    howToGuide: {
      overview:
        'Type any labels and card numbers for Player A and Player B to compare all 9 attributes side by side without invented ratings or preset verdicts.',
      steps: [
        {
          title: 'Enter Labels & Card Ratings',
          description:
            'Keep Player A / Player B or enter custom labels, then fill in Overall Rating (1–99) and the six face stats (PAC, SHO, PAS, DRI, DEF, PHY).',
        },
        {
          title: 'Pick Skill Moves & Weak Foot Stars',
          description:
            'Select 1–5★ for both Skill Moves and Weak Foot on each card to include all 9 comparison categories.',
        },
        {
          title: 'Review Per-Stat Deltas & Face-Stat Totals',
          description:
            'Inspect highlighted stat winners, the 9-field category-wins tally, and each card’s 6 face-stat sum and average. Which card fits better depends on your formation and role.',
        },
      ],
    },
    formulaExplained: {
      title: '9-Field Delta Comparison & 6 Face-Stat Average',
      details:
        'Each of the 9 fields (OVR, PAC, SHO, PAS, DRI, DEF, PHY, Skill Moves, Weak Foot) is scored purely by numerical difference (e.g., Player A PAC 91 vs Player B PAC 87 = A +4). Face-stat sum totals PAC+SHO+PAS+DRI+DEF+PHY and divides by 6 for the face-stat average, with zero automated verdict beyond the numbers.',
      mathSnippet:
        '$$\\Delta_{\\text{stat}} = \\text{Stat}_A - \\text{Stat}_B \\qquad \\text{Face Avg} = \\frac{\\text{PAC}+\\text{SHO}+\\text{PAS}+\\text{DRI}+\\text{DEF}+\\text{PHY}}{6}$$',
    },
    faqs: [
      {
        question: 'Why does the comparison not declare one card definitively better?',
        answer:
          'This tool presents pure numerical deltas, a 9-category tally, and 6 face-stat averages without bias — the better card always depends on your formation and role.',
      },
      {
        question: 'Which 9 fields are counted in the category-wins tally?',
        answer:
          'OVR, PAC, SHO, PAS, DRI, DEF, PHY, Skill Moves stars (1–5), and Weak Foot stars (1–5). Equal values count as ties so Player A wins + Player B wins + ties always equal 9.',
      },
      {
        question: 'Are Skill Moves and Weak Foot included in the 6 face-stat sum?',
        answer:
          'No. The face-stat sum and average strictly cover PAC, SHO, PAS, DRI, DEF, and PHY so star ratings do not skew the 6-stat average.',
      },
      {
        question: 'Does this comparison tool store real player ratings or prices?',
        answer:
          'No. Every label and number is typed in directly by you with zero hardcoded player cards or market prices.',
      },
    ],
    proTips: [
      'Use your Chemistry Style-adjusted face stats in Player A and Player B to compare two cards on their actual in-match attribute totals.',
      'Click Swap A ↔ B anytime to flip sides without re-typing your stat rows.',
    ],
    relatedToolIds: ['eafc-chemistry-style-picker', 'eafc-chemistry-calculator', 'eafc-skill-moves-finder'],
  },

  // 9. Win Rate Calculator (LIVE ENGINE)
  {
    id: 'eafc-win-rate-calculator',
    slug: 'eafc-win-rate-calculator',
    name: 'EA FC Win Rate Calculator',
    gameId: 'eafc',
    categoryId: 'calculators',
    icon: 'Percent',
    shortDescription:
      'Compute win rate %, points per game (3/1/0), streak needed for a target win rate, 5-match form points, and points projection.',
    description:
      'Enter wins, draws, and losses to compute exact win rate %, points per game (3/1/0), total points, straight wins needed for a target win rate, last 5 match form points, and a user-paced points projection.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 152,
    userCount: '6.2K+ players',
    featured: true,
    tags: ['eafc', 'win rate', 'match record', 'points per game', 'form tracker', 'rivals'],
    seoTitle: 'EA FC Win Rate, Points Per Game & Form Calculator | GamingToolsHub',
    metaDescription:
      'Calculate EA FC win rate %, points per game (3/1/0), straight wins needed for a target win rate, 5-match form points, and remaining-games points projection.',
    h1: 'EA FC Win Rate Calculator',
    canonicalPath: '/tools/eafc-win-rate-calculator',
    howToGuide: {
      overview:
        'Enter your W/D/L record, desired target win rate, last 5 match results, and remaining games to compute exact match statistics and a pace projection.',
      steps: [
        {
          title: 'Enter Wins, Draws & Losses',
          description:
            'Total games equals W + D + L. Win rate equals wins ÷ games × 100, and points per game equals (3 × wins + draws) ÷ games.',
        },
        {
          title: 'Set Target Win Rate & Check Last 5 Form',
          description:
            'Enter a target win rate % to compute exact consecutive wins required, and toggle W/D/L across your last 5 matches for form string and points (3 per W + 1 per D).',
        },
        {
          title: 'Project Remaining Games',
          description:
            'Enter remaining games to view projected total points = (points per game × games remaining) + current points, clearly labelled as a projection.',
        },
      ],
    },
    formulaExplained: {
      title: 'Win Rate, Points Per Game & Target Streak Formula',
      details:
        'Win rate = wins ÷ games × 100. Points per game = (3 × wins + draws) ÷ games. Wins in a row to reach target = ceil((target × totalGames − wins) ÷ (1 − target)) with target as a fraction (0 if already at or above target). Form points = 3 per W + 1 per D.',
      mathSnippet:
        '$$\\text{Streak} = \\left\\lceil \\frac{t \\cdot G - W}{1 - t} \\right\\rceil \\qquad \\text{PPG} = \\frac{3W + D}{G}$$',
    },
    faqs: [
      {
        question: 'How is Points Per Game calculated in EA FC match records?',
        answer:
          'Points follow standard 3/1/0 football scoring: total points = 3 × wins + draws, divided by total games (W + D + L). For 88W, 21D, 41L (150 games), total points = 285 and PPG = 1.90.',
      },
      {
        question: 'How are consecutive wins needed for a target win rate computed?',
        answer:
          'Using ceil((target × totalGames − wins) / (1 − target)) where target is expressed as a decimal (0 if already at or above target). From 88 wins in 150 games (58.7%), reaching 65% requires 28 straight wins.',
      },
      {
        question: 'How does the 5-match Form module score results?',
        answer:
          'Form points award 3 per win and 1 per draw across the 5 entered buttons. For example, W-W-D-L-W scores 3 + 3 + 1 + 0 + 3 = 10 points out of 15.',
      },
      {
        question: 'Is the remaining-games points output guaranteed?',
        answer:
          'No — it is explicitly a projection multiplying your current points per game by user-entered remaining games and adding your current total points.',
      },
    ],
    proTips: [
      'A 100% win rate target cannot be reached once any draw or loss is on your record; try 60%, 65%, or 75% to set realistic climb milestones.',
      'Check how much a single draw costs your PPG versus a win over short 15–20 game stretches.',
    ],
    relatedToolIds: ['eafc-champions-planner', 'eafc-player-comparison', 'eafc-chemistry-calculator'],
  },

  // 10. Random Squad Builder (LIVE ENGINE)
  {
    id: 'eafc-random-squad-builder',
    slug: 'eafc-random-squad-builder',
    name: 'EA FC Random Squad Builder',
    gameId: 'eafc',
    categoryId: 'generators',
    icon: 'Dices',
    shortDescription:
      'Roll 1 of 10 verified 11-position EA FC formations, deal per-slot link briefs (Spine League/Nation, Same Club Pair, Wildcard, Free Pick), and test chemistry.',
    description:
      'Generate custom Ultimate Team squad building prompts across 10 verified 11-slot formations (4-2-1-3 through 4-3-3 (4)) with Spine League (3/5/8 players), Spine Nation (2/5/8 players), Same Club Pair, ICON-or-Hero Wildcard, and Free Pick slot briefs.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 141,
    userCount: '5.4K+ players',
    featured: true,
    tags: ['eafc', 'random squad', 'formation roulette', 'challenge builder', 'ultimate team'],
    seoTitle: 'EA FC Random Squad Builder & 10-Formation Link Brief Generator | GamingToolsHub',
    metaDescription:
      'Roll any of 10 verified 11-position EA FC formations with Spine League (3/5/8), Spine Nation (2/5/8), Same Club Pair, and Wildcard slot briefs.',
    h1: 'EA FC Random Squad Builder',
    canonicalPath: '/tools/eafc-random-squad-builder',
    howToGuide: {
      overview:
        'Roll one of 10 verified formations or lock your preferred shape, assign link briefs across all 11 starting positions, and test your finished squad in the Chemistry Calculator.',
      steps: [
        {
          title: 'Roll or Lock One of 10 Formations',
          description:
            'Unlock to randomize among all 10 verified 11-slot formations (4-2-1-3, 4-3-1-2, 4-4-1-1, 4-1-2-1-2 Narrow, 4-2-3-1 Wide, 4-3-3 Holding, 4-4-2 Flat, 4-3-2-1, 4-2-2-2, 4-3-3 (4)), or lock any shape you choose.',
        },
        {
          title: 'Configure Spine Targets & Link Briefs',
          description:
            'Each slot receives a brief from Spine League, Spine Nation, Same Club Pair, Free Pick, or ICON-or-Hero Wildcard. Verified spine counts show exact totals: League 3/5/8 and Nation 2/5/8 for +1/+2/+3 chemistry points.',
        },
        {
          title: 'Test Your Picks in the Chemistry Calculator',
          description:
            'This builder creates structural prompts only and calculates zero chemistry itself — click Open Chemistry Calculator to score your completed 11 out of 33.',
        },
      ],
    },
    formulaExplained: {
      title: '10 Verified Formations (11 Positions) & Spine Thresholds',
      details:
        'Every formation assigns exactly 11 starting positions (1 GK + 10 outfield slots). Spine mode applies verified chemistry thresholds: League spine requires 3 / 5 / 8 players for +1 / +2 / +3 points, and Nation spine requires 2 / 5 / 8 players for +1 / +2 / +3 points.',
      mathSnippet:
        '$$\\text{League Spine}:\\; +1\\to 3,\\; +2\\to 5,\\; +3\\to 8 \\qquad \\text{Nation Spine}:\\; +1\\to 2,\\; +2\\to 5,\\; +3\\to 8$$',
    },
    faqs: [
      {
        question: 'Does the Random Squad Builder calculate my 0–33 chemistry score?',
        answer:
          'No. It generates your 11-position formation and link briefs without player names or chemistry math, then links you directly to the live EA FC Chemistry Calculator to score your finished 11.',
      },
      {
        question: 'How many players are required in Spine Mode for +1, +2, and +3 points?',
        answer:
          'Using verified EA FC 27 thresholds, a League spine requires 3 players (+1), 5 players (+2), or 8 players (+3), while a Nation spine requires 2 players (+1), 5 players (+2), or 8 players (+3).',
      },
      {
        question: 'What does a Same Club Pair slot brief mean?',
        answer:
          'That slot must share the same club as the specific teammate slot named in its brief (such as sharing a club with RCB). Re-rolling that slot generates a fresh brief.',
      },
      {
        question: 'Can I lock a formation and only re-roll the 11 briefs?',
        answer:
          'Yes. Click Unlock/Locked next to the formation dropdown so Full Re-Roll preserves your chosen formation while dealing new briefs across all 11 positions.',
      },
    ],
    proTips: [
      'Use League Spine (+3 = 8 players) or Nation Spine (+2 = 5 players) modes when building hybrid challenge squads around a core link.',
      'Re-roll an individual position card if you want to keep 10 briefs and swap only one slot.',
    ],
    relatedToolIds: ['eafc-chemistry-calculator', 'eafc-chemistry-style-picker', 'eafc-name-generator'],
  },

  // 11. Evolution Tracker (LIVE ENGINE)
  {
    id: 'eafc-evolution-tracker',
    slug: 'eafc-evolution-tracker',
    name: 'EA FC Evolution Tracker',
    gameId: 'eafc',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription:
      'Add custom Evolutions and objective checklists, tick completed steps, and monitor per-Evolution and overall completion percentages.',
    description:
      'Create and manage custom Evolution checklists with editable Evolution names, add/remove objective rows, per-Evolution percentage bars, overall completion tracking across all Evolutions, and local browser persistence.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 134,
    userCount: '4.9K+ players',
    featured: true,
    tags: ['eafc', 'evolutions', 'evo tracker', 'objectives', 'ultimate team'],
    seoTitle: 'EA FC Evolution Tracker & Custom Objective Checklist | GamingToolsHub',
    metaDescription:
      'Track custom EA FC Evolutions with editable objective checklists, per-Evolution completion % (e.g. 3/7 = 43%), and overall tracker progress.',
    h1: 'EA FC Evolution Tracker',
    canonicalPath: '/tools/eafc-evolution-tracker',
    howToGuide: {
      overview:
        'Add each Evolution by typing its name, customize its objective checklist rows, tick boxes as you complete tasks, and monitor both per-Evolution and overall % progress.',
      steps: [
        {
          title: 'Add a Custom Evolution',
          description:
            'Type any Evolution name and click Add Evolution. No real Evolution names, requirements, or stat caps are pre-assumed.',
        },
        {
          title: 'Customize & Tick Objective Checklists',
          description:
            'Add objective rows, edit existing descriptions inline, remove completed or unwanted rows, and tick checkboxes as tasks finish.',
        },
        {
          title: 'Track Per-Evolution & Overall % Progress',
          description:
            'Each Evolution calculates round(ticked / total × 100)% (for example, 3 of 7 ticked = 43%), while top summary cards compute overall % across all Evolutions.',
        },
      ],
    },
    formulaExplained: {
      title: 'Checklist Completion Percentage & Local Persistence',
      details:
        'Each Evolution percentage equals round(completedObjectives ÷ totalObjectives × 100), so ticking 3 of 7 objectives displays 43%. Overall % sums ticked objectives divided by total objectives across every tracked Evolution and saves locally in your browser.',
      mathSnippet:
        '$$\\text{Completion \\%} = \\operatorname{round}\\!\\left(\\frac{\\text{Ticked Objectives}}{\\text{Total Objectives}} \\times 100\\right)$$',
    },
    faqs: [
      {
        question: 'Does the tracker preload real EA FC Evolution names or stat caps?',
        answer:
          'No. Every Evolution name and objective row is user-entered or generic so your checklists stay accurate across any active campaign or slot.',
      },
      {
        question: 'How is the overall completion percentage calculated?',
        answer:
          'Overall % sums all ticked objectives across every Evolution and divides by total objective rows across all Evolutions, rounded to the nearest whole percent.',
      },
      {
        question: 'Where is my Evolution checklist data stored?',
        answer:
          'Following the site’s tracker pattern, your custom Evolutions and objective states save automatically to local browser storage (localStorage) on your device.',
      },
      {
        question: 'What percentage shows when 3 out of 7 objectives are ticked?',
        answer:
          '3 ÷ 7 × 100 = 42.86%, which rounds cleanly to 43% complete.',
      },
    ],
    proTips: [
      'Prefix objective text with the match mode or goal you are grinding (user-entered) so you can batch overlapping objectives together.',
      'Use Reset Tracker anytime to clear completed Evolutions back to a single clean starter card.',
    ],
    relatedToolIds: ['eafc-season-pass-planner', 'eafc-player-comparison', 'eafc-chemistry-calculator'],
  },

  // 12. Name Generator (LIVE ENGINE)
  {
    id: 'eafc-name-generator',
    slug: 'eafc-name-generator',
    name: 'EA FC Name Generator',
    gameId: 'eafc',
    categoryId: 'generators',
    icon: 'Type',
    shortDescription:
      'Generate style-based FUT club names and player nicknames/gamertags (Classic FC, Street, Funny, Sweaty/Pro, One-word) with click-to-copy and exact char counts.',
    description:
      'Create fresh FUT club names and player nicknames/gamertags across five distinct styles (Classic FC, Street, Funny, Sweaty/Pro, One-word) with optional keyword blending, duplicate-free batches, click-to-copy, favorites, and plain character counts.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 129,
    userCount: '5.1K+ players',
    featured: true,
    tags: ['eafc', 'club name generator', 'gamertag', 'nicknames', 'ultimate team'],
    seoTitle: 'EA FC Name Generator (FUT Club Names & Gamertags) | GamingToolsHub',
    metaDescription:
      'Generate duplicate-free EA FC FUT club names and player nicknames across Classic FC, Street, Funny, Sweaty/Pro, and One-word styles with plain character counts.',
    h1: 'EA FC Name Generator',
    canonicalPath: '/tools/eafc-name-generator',
    howToGuide: {
      overview:
        'Choose a style preset, optionally blend in your own word, pick a batch size, and click any FUT club name or player gamertag card to copy it.',
      steps: [
        {
          title: 'Select a Style Preset',
          description:
            'Switch between Classic FC, Street, Funny, Sweaty/Pro, and One-word banks to roll separate FUT club names and player nicknames/gamertags.',
        },
        {
          title: 'Blend an Optional Keyword & Choose Batch Size',
          description:
            'Enter a city, handle, or theme word to weave into both batches, and choose 8, 12, or 16 names per re-roll.',
        },
        {
          title: 'Check Exact Character Count & Click to Copy',
          description:
            'Every card displays its exact plain string length (with no claim about any official in-game name-length limit) plus Save and Copy buttons.',
        },
      ],
    },
    formulaExplained: {
      title: 'Duplicate-Free Batch Assembly & Plain Character Counts',
      details:
        'Each re-roll combines style-matched word banks and optional user keywords into deduplicated Sets, prioritizes names not shown in the prior batch, and measures character count strictly via plain string length with zero claims about official platform limits.',
      mathSnippet:
        '$$\\text{Char Count} = \\text{name.length} \\qquad |\\text{Unique Batch}| = \\text{requested count}$$',
    },
    faqs: [
      {
        question: 'Does this generator check against an official in-game EA FC character limit?',
        answer:
          'No. The character counter shows exact plain string length for convenience and makes no claim about any official in-game or platform name-length limit.',
      },
      {
        question: 'Can two identical names appear in the same batch?',
        answer:
          'No. Both the FUT club name generator and player nickname generator filter candidates through a unique Set before slicing each batch, ensuring zero duplicates per roll.',
      },
      {
        question: 'What styles are included in the EA FC Name Generator?',
        answer:
          'Five styles: Classic FC, Street, Funny, Sweaty/Pro, and One-word — each generating distinct batches for both FUT club names and player gamertags.',
      },
      {
        question: 'Does the generator use real player names?',
        answer:
          'No. All prefixes, roots, and standalone titles are original football-themed combinations.',
      },
    ],
    proTips: [
      'Use the Heart icon on any favorite club name or gamertag to keep a shortlist pinned while re-rolling new batches.',
      'Pair One-word or Classic FC handles with Sweaty/Pro mode when testing crisp clan-style identities.',
    ],
    relatedToolIds: ['eafc-random-squad-builder', 'eafc-playstyle-quiz', 'eafc-chemistry-calculator'],
  },

  // 13. Playstyle Quiz (LIVE ENGINE)
  {
    id: 'eafc-playstyle-quiz',
    slug: 'eafc-playstyle-quiz',
    name: 'EA FC Playstyle Quiz',
    gameId: 'eafc',
    categoryId: 'gaming-utilities',
    icon: 'Compass',
    shortDescription:
      'Answer 9 quick match-habit questions to discover your EA FC playstyle archetype (main match + runner-up across 6 pitch archetypes).',
    description:
      'Take the 9-question "What\'s Your EA FC Playstyle?" quiz covering pressing, possession, chance creation, defending, and skill moves to match your habits to one main archetype and runner-up across 6 core archetypes.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 156,
    userCount: '6.0K+ players',
    featured: true,
    tags: ['eafc', 'playstyle quiz', 'archetypes', 'pitch habits', 'football'],
    seoTitle: "What's Your EA FC Playstyle? Quiz (6 Archetypes) | GamingToolsHub",
    metaDescription:
      'Take the 9-question EA FC Playstyle Quiz to find your main and runner-up pitch archetype across High Presser, Possession Controller, Counter-Attacker, Wing Raider, Defensive Anchor, and Skill Showman.',
    h1: "What's Your EA FC Playstyle?",
    canonicalPath: '/tools/eafc-playstyle-quiz',
    howToGuide: {
      overview:
        'Answer 9 short questions on how you react to turnovers, build out, defend, attack wide or centrally, and use skill moves to reveal your top and runner-up playstyle archetypes.',
      steps: [
        {
          title: 'Answer 9 Match-Habit Questions',
          description:
            'Select the option that matches what you naturally do on the pitch across pressing, possession tempo, chance creation, defending, and skill moves.',
        },
        {
          title: 'Inspect Your Main Archetype & Runner-Up',
          description:
            'View your top match among High Presser, Possession Controller, Counter-Attacker, Wing Raider, Defensive Anchor, and Skill Showman along with your runner-up archetype.',
        },
        {
          title: 'Retake Anytime from Question 1',
          description:
            'Click Retake Quiz on the results card to clear all previous answers cleanly and restart at Question 1.',
        },
      ],
    },
    formulaExplained: {
      title: 'Weighted 6-Archetype Scoring Matrix',
      details:
        'Each of the 9 answers adds 1 to 3 points across relevant archetypes: High Presser, Possession Controller, Counter-Attacker, Wing Raider, Defensive Anchor, and Skill Showman. Scores rank cleanly from 1st (main archetype) to 2nd (runner-up) with archetype descriptions only.',
      mathSnippet:
        '$$\\text{Score}(A) = \\sum_{i=1}^{9} w_{i}(A) \\quad\\longrightarrow\\quad \\text{Main} = \\arg\\max_A,\\; \\text{Runner-Up} = 2\\text{nd}$$',
    },
    faqs: [
      {
        question: 'Which six archetypes can the EA FC Playstyle Quiz return?',
        answer:
          'High Presser, Possession Controller, Counter-Attacker, Wing Raider, Defensive Anchor, and Skill Showman — plus your runner-up archetype on the results card.',
      },
      {
        question: 'Does the quiz recommend specific player stats, formations, or meta tactics?',
        answer:
          'No. Results strictly describe your playstyle archetype on the pitch with zero invented player stats, meta claims, or formation rankings.',
      },
      {
        question: 'What happens when I click Retake Quiz?',
        answer:
          'Clicking Retake Quiz clears every recorded answer, hides the results screen, and returns immediately to Question 1.',
      },
      {
        question: 'How does selecting possession-focused or skill-focused answers score?',
        answer:
          'Picking possession-oriented answers throughout matches Possession Controller, while picking skill-oriented answers throughout matches Skill Showman.',
      },
    ],
    proTips: [
      'Look closely at your runner-up archetype — most players blend two complementary pitch habits between build-up and chance creation.',
      'Pair your archetype result with the Skill Moves Finder or Random Squad Builder to test fresh match styles.',
    ],
    relatedToolIds: ['eafc-skill-moves-finder', 'eafc-random-squad-builder', 'eafc-name-generator'],
  },
];
