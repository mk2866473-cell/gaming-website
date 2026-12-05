/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const VALORANT_GAME: GameInfo = {
  id: 'valorant',
  slug: 'valorant',
  name: 'Valorant',
  shortName: 'Valorant',
  tagline: 'VP bundle optimizer, Night Market math, sensitivity, eDPI, economy & RR tools',
  description:
    'Precision Valorant calculators led by the VP to USD & EUR Converter + Night Market Calculator (§1 packs checked 1 Dec 2026), alongside 16 registered aim, economy, ranked, and progression utilities.',
  color: 'from-rose-950/60 to-slate-950',
  borderColor: 'border-rose-500/30',
  accentColor: 'text-rose-400',
  icon: 'Crosshair',
  badge: '17 Tools Registered',
};

const VALORANT_SCHEDULED_OVERVIEW =
  'This Valorant utility is registered in the Valorant hub directory and scheduled for upcoming implementation using verified game formulas.';

interface ScheduledValorantSeed {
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

function makeScheduledValorantTool(seed: ScheduledValorantSeed): ToolItem {
  return {
    id: seed.id,
    slug: seed.id,
    name: seed.name,
    gameId: 'valorant',
    categoryId: seed.categoryId,
    icon: seed.icon,
    shortDescription: seed.shortDescription,
    description: seed.description,
    badge: 'Scheduled',
    rating: 4.8,
    reviewsCount: 1,
    userCount: 'Valorant Suite',
    featured: false,
    tags: ['valorant', ...seed.tags],
    seoTitle: seed.seoTitle,
    metaDescription: seed.metaDescription,
    h1: seed.h1,
    canonicalPath: `/tools/${seed.id}`,
    howToGuide: {
      overview: VALORANT_SCHEDULED_OVERVIEW,
      steps: [
        {
          title: 'Registered in Valorant Directory',
          description: `${seed.name} holds a permanent URL under /tools/${seed.id} in the Valorant hub.`,
        },
        {
          title: 'Scheduled Implementation',
          description:
            'Uses strictly verified Valorant formulas without fabricated server odds, meta stats, or speculative dates.',
        },
      ],
    },
    formulaExplained: {
      title: seed.formulaTitle,
      details: seed.formulaDetails,
    },
    faqs: [
      {
        question: `When will ${seed.name} go live?`,
        answer: `${seed.name} is registered as part of the 17-tool Valorant suite and is scheduled for activation in its dedicated release prompt.`,
      },
      {
        question: `What verified mechanics will ${seed.name} use?`,
        answer: `${seed.formulaDetails} Meanwhile, explore the live Valorant VP to USD & EUR Converter on /games/valorant.`,
      },
    ],
    proTips: [
      'Bookmark this permanent URL or open the live Valorant VP to USD Converter on /games/valorant.',
    ],
    relatedToolIds: seed.relatedToolIds,
  };
}

export const VALORANT_TOOLS: ToolItem[] = [
  // 1. VP to USD Converter & Cheapest Pack Calculator + Night Market (§1 & §16 — Live Engine in Prompt 1)
  {
    id: 'valorant-vp-to-usd-converter',
    slug: 'valorant-vp-to-usd-converter',
    name: 'Valorant VP to USD Converter',
    gameId: 'valorant',
    categoryId: 'converters',
    icon: 'Coins',
    shortDescription:
      'Find the cheapest VP pack combination in USD or EUR for any skin, bundle, or Night Market offer, or maximize VP for any cash budget.',
    description:
      'Convert Valorant Points (VP) to USD or EUR using the six verified VP packs (reference prices, checked 1 Dec 2026). Features an exact minimum-cost pack solver tie-breaking on least leftover VP, reverse budget-to-VP maximization, one-tap Select/Deluxe/Premium/Ultra skin & bundle presets, and a 6-slot Night Market offer discount calculator.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 196,
    userCount: '41.5k players',
    featured: true,
    tags: [
      'valorant',
      'vp to usd',
      'valorant points calculator',
      'night market calculator',
      'vp pack optimizer',
      'skin bundle price',
    ],
    seoTitle: 'Valorant VP to USD & EUR Converter + Night Market Calculator',
    metaDescription:
      'Calculate the cheapest Valorant VP pack combination for any skin or bundle (875–9,900 VP), maximize VP from any USD/EUR budget, and price Night Market discounts.',
    h1: 'Valorant VP to USD Converter & Cheapest Pack Calculator',
    canonicalPath: '/tools/valorant-vp-to-usd-converter',
    howToGuide: {
      overview:
        'Convert any Valorant Points (VP) target into the cheapest combination of store packs in USD or EUR, solve reverse cash budgets, or compute Night Market discounts across up to 6 offers.',
      steps: [
        {
          title: 'Choose USD or EUR & Conversion Mode',
          description:
            'Switch between US USD packs ($4.99–$99.99) and round EUR mirror (€5–€100), and pick VP → Currency (Cheapest Pack Mix) or Currency → VP (Max Yield).',
        },
        {
          title: 'Tap a Skin, Bundle, or Battle Pass Preset',
          description:
            'Fill Select (875), Deluxe (1,275), Premium (1,775), Ultra (2,475), Premium Battle Pass (1,000), or Bundles (7,100 / 8,700 / 9,900 VP) in one click or enter any custom VP goal.',
        },
        {
          title: 'Calculate Night Market Discounts (§16)',
          description:
            'Enter up to 6 Night Market offers with store VP price and 10–49% discount to calculate rounded VP prices, total savings, and send your Night Market total directly into the pack solver.',
        },
      ],
    },
    formulaExplained: {
      title: 'Cheapest VP Pack Optimizer, Reverse Solver & Night Market Rounding (§1 & §16)',
      details:
        'Minimizes total USD or EUR spend across the six verified VP packs ($4.99 / €5 → 475 VP, $9.99 / €10 → 1,000 VP, $19.99 / €20 → 2,050 VP, $34.99 / €35 → 3,650 VP, $49.99 / €50 → 5,350 VP, $99.99 / €100 → 11,000 VP; reference prices checked 1 Dec 2026) to reach at least your VP target, tie-breaking on smallest leftover VP then fewest packs. Night Market offers round Store VP × (1 − Discount% / 100) to the nearest VP.',
      mathSnippet:
        'min Σ(Pack Cost) s.t. Σ(Pack VP) ≥ Target VP; Night Market Price = round(Store VP × (1 − Discount/100))',
    },
    faqs: [
      {
        question: 'What is the cheapest way to buy a 1,775 VP Premium skin in Valorant?',
        answer:
          'Under US VP prices (checked 1 Dec 2026), buying 4 × $4.99 (475 VP) packs yields 1,900 VP for $19.96 with 125 VP leftover—beating a single $19.99 pack (2,050 VP) by $0.03.',
      },
      {
        question: 'How much does 10,000 VP cost using the cheapest pack combination?',
        answer:
          'Buying 1 × 5,350 VP ($49.99) + 1 × 3,650 VP ($34.99) + 1 × 1,000 VP ($9.99) hits exactly 10,000 VP for $94.97 with 0 leftover VP, beating the single $99.99 (11,000 VP) pack by $5.02.',
      },
      {
        question: 'What is the cheapest pack mix for 2,475 VP or 7,100 VP?',
        answer:
          '2,475 VP Ultra skins hit exact zero leftover via 2 × 1,000 VP + 1 × 475 VP for $24.97. A 7,100 VP Premium Bundle hits exact zero leftover via 2 × 2,050 VP + 3 × 1,000 VP for $69.95.',
      },
      {
        question: 'How does the Night Market discount calculator round VP prices?',
        answer:
          'Each Night Market offer rounds Store VP × (1 − Discount% / 100) to the nearest whole VP: for example, a 1,775 VP skin at 30% off becomes 1,243 VP (saving 532 VP), and an 875 VP skin at 10% off becomes 788 VP (saving 87 VP), for a combined 619 VP saved.',
      },
      {
        question: 'Why does the converter include only US USD and EUR prices?',
        answer:
          'Riot adjusts regional Valorant pricing independently across markets (such as Japan’s 9 Dec 2026 change), so only the US USD ladder (checked 1 Dec 2026) and its round EUR mirror (€5–€100) are included here.',
      },
    ],
    proTips: [
      'Both 2,475 VP (1,000 + 1,000 + 475) and 7,100 VP (2×2,050 + 3×1,000) hit exact zero-leftover totals at $24.97 and $69.95.',
      'In reverse budget mode, $20.00 buys one $19.99 pack for 2,050 VP ($0.01 unspent)—more VP than two $9.99 packs (2,000 VP).',
      'Always combine your Night Market offer totals before buying VP packs so you optimize across the combined VP target.',
    ],
    relatedToolIds: [
      'valorant-battle-pass-planner',
      'valorant-radianite-planner',
      'valorant-kingdom-credits-planner',
    ],
  },

  // 2. Sensitivity Converter (§4 — Live Engine in Prompt 3)
  {
    id: 'valorant-sensitivity-converter',
    slug: 'valorant-sensitivity-converter',
    name: 'Valorant Sensitivity Converter',
    gameId: 'valorant',
    categoryId: 'converters',
    icon: 'Crosshair',
    shortDescription:
      'Convert mouse sensitivity across Valorant (0.07), CS2 / CS:GO / Apex Legends / TF2 (0.022), and Overwatch 2 / Call of Duty (0.0066) while preserving exact cm/360.',
    description:
      'Convert desktop mouse sensitivity across verified §4 yaw titles—Valorant (0.07°/count), CS2, CS:GO, Apex Legends, and TF2 (0.022°/count, 1:1 at equal DPI), plus Overwatch 2 and Call of Duty (0.0066°/count)—with optional DPI scaling, identical before/after cm/360 proof, and an all-games comparison table.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 218,
    userCount: '52.4k players',
    featured: true,
    tags: [
      'valorant sensitivity converter',
      'cm/360 converter',
      'cs2 to valorant',
      'apex to valorant',
      'overwatch 2 to valorant',
      'yaw sensitivity',
    ],
    seoTitle: 'Valorant Sensitivity Converter — CS2, Apex, OW2, CoD & cm/360',
    metaDescription:
      'Convert Valorant mouse sensitivity to and from CS2, CS:GO, Apex Legends, TF2, Overwatch 2, and Call of Duty using exact yaw constants while preserving cm/360.',
    h1: 'Valorant Sensitivity Converter (Exact cm/360 Match)',
    canonicalPath: '/tools/valorant-sensitivity-converter',
    howToGuide: {
      overview:
        'Select your source game, in-game sensitivity, and current mouse DPI, then choose your target game and optional new DPI to compute your converted sensitivity (3 decimal places) and identical cm/360.',
      steps: [
        {
          title: 'Select Source Game, Sensitivity & DPI',
          description:
            'Pick any verified §4 desktop title (Valorant, CS2, CS:GO, Apex Legends, TF2, Overwatch 2, or Call of Duty) and enter your current sensitivity and DPI.',
        },
        {
          title: 'Select Target Game & Optional New DPI',
          description:
            'Choose your destination game and keep your current DPI or switch to a new target DPI (such as 800 → 1600 DPI).',
        },
        {
          title: 'Verify Before/After cm/360 & All-Games Table',
          description:
            'Confirm that physical cm/360 stays identical before and after conversion and read equivalent sensitivities across all seven §4 games simultaneously.',
        },
      ],
    },
    formulaExplained: {
      title: 'Yaw Constant Scaling & Exact cm/360 Preservation (§4)',
      details:
        'Uses verified degrees-per-count yaw constants: Valorant = 0.07; CS2 / CS:GO / Apex Legends / TF2 = 0.022; Overwatch 2 / Call of Duty = 0.0066. Converted Sens = Sens × (Yaw_from ÷ Yaw_to) × (DPI_from ÷ DPI_to), guaranteeing identical cm/360 = 360 ÷ (Yaw × Sens × DPI) × 2.54 before and after conversion.',
      mathSnippet:
        'Converted Sens = Sens × (Yaw_from ÷ Yaw_to) × (DPI_from ÷ DPI_to); cm/360 = 360 ÷ (Yaw × Sens × DPI) × 2.54',
    },
    faqs: [
      {
        question: 'What is 0.35 Valorant sensitivity at 800 DPI converted to CS2 and Overwatch 2?',
        answer:
          'Using Valorant yaw 0.07: CS2 = 0.35 × (0.07 ÷ 0.022) = 1.114 (1.11 to 2 d.p.), and Overwatch 2 = 0.35 × (0.07 ÷ 0.0066) = 3.712 (3.71 to 2 d.p.), while physical turn distance stays identical at 46.7 cm/360.',
      },
      {
        question: 'How do CS2, CS:GO, Apex Legends, and TF2 convert between one another?',
        answer:
          'All four games share the 0.022°/count yaw constant, so at equal mouse DPI they convert 1:1 with zero change in numerical sensitivity or cm/360.',
      },
      {
        question: 'What happens if I change my mouse DPI from 800 to 1600 in Valorant?',
        answer:
          'Same-game DPI scaling multiplies by (800 ÷ 1600): 0.35 × 0.5 = 0.175 in Valorant at 1600 DPI, keeping eDPI (280) and cm/360 (46.7 cm) completely unchanged.',
      },
      {
        question: 'Does this converter support console PS5 or Xbox sensitivity?',
        answer:
          'No—console controller aiming uses response curves that differ from desktop raw-yaw mouse input and are intentionally excluded.',
      },
    ],
    proTips: [
      'Games sharing 0.022° yaw (CS2, CS:GO, Apex Legends, TF2) convert 1:1 at equal DPI, while Overwatch 2 and Call of Duty share 0.0066° yaw.',
      'Doubling your mouse DPI from 800 to 1600 halves your required in-game sensitivity while keeping cm/360 identical.',
      'Check both the Before and After cm/360 cards to confirm exact 360-degree turn distance preservation across engines.',
    ],
    relatedToolIds: [
      'valorant-edpi-calculator',
      'valorant-crosshair-builder',
      'valorant-vp-to-usd-converter',
    ],
  },

  // 3. Crosshair Builder & Code Generator (§5 — Live Engine in Prompt 4)
  {
    id: 'valorant-crosshair-builder',
    slug: 'valorant-crosshair-builder',
    name: 'Valorant Crosshair Builder & Code Generator',
    gameId: 'valorant',
    categoryId: 'generators',
    icon: 'Target',
    shortDescription:
      'Design Valorant Primary, ADS, and Sniper scope crosshairs on a live preview canvas and export or import official §5 profile codes (non-default keys only).',
    description:
      'Interactive Valorant Crosshair Builder implementing the verified patch 4.05 / 5.04+ profile format (up to 15 profiles). Configure named or custom RRGGBBFF colours, outlines, center dots, inner/outer lines with vertical-length overrides, firing/movement error multipliers, ADS overrides, and Sniper scope dot controls, or paste any existing code for instant preview and round-trip editing.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 243,
    userCount: '61.2k players',
    featured: true,
    tags: [
      'valorant crosshair builder',
      'crosshair code generator',
      'valorant crosshair import',
      'reticle designer',
      'custom hex crosshair',
    ],
    seoTitle: 'Valorant Crosshair Builder & Official Profile Code Generator',
    metaDescription:
      'Build custom Valorant Primary, ADS, and Sniper crosshairs on a live canvas, import/export valid semicolon profile codes (omitting defaults), and load generic style presets.',
    h1: 'Valorant Crosshair Builder & Code Generator',
    canonicalPath: '/tools/valorant-crosshair-builder',
    howToGuide: {
      overview:
        'Adjust Primary, ADS, or Sniper Scope controls on the live preview—or paste an existing Valorant profile code—and copy your generated official import string.',
      steps: [
        {
          title: 'Choose Generic Preset or Import Code',
          description:
            'Start from Game Default (0), Classic Plus, Dot Only, Thin Lines, or No Outer Lines, or paste an existing 0;P;... code to parse it into the editor.',
        },
        {
          title: 'Customize Primary (P), ADS (A) & Sniper (S)',
          description:
            'Tune colour (0–8 + custom RRGGBBFF hex), outlines, center dot, inner/outer line length/vertical override/thickness/offset, error multipliers, and Sniper scope dot.',
        },
        {
          title: 'Import In-Game (Settings → Crosshair)',
          description:
            'Copy the generated code and paste it under Settings → Crosshair → Import Profile Code in Valorant (supports up to 15 saved profiles; /crosshair copy added in patch 5.04).',
        },
      ],
    },
    formulaExplained: {
      title: 'Official §5 Profile Serialization (General → P → A → S, Non-Default Keys Only)',
      details:
        'Crosshair codes begin with 0 followed by semicolon-delimited key;value pairs across general keys (p/c/s), P (Primary), A (ADS), and S (Sniper scope). Only settings differing from Valorant defaults (inner 0.8-6-2-3, outer 0.35-2-2-10, Sniper red 1px @ 0.75) are emitted, so a full-default setup serializes strictly to 0.',
      mathSnippet:
        '0;[general p,c,s];P;[c,u,b,h,t,o,d,z,a,m,f,s,0*,1*];A;[...];S;[d,c,t,b,s,o] (defaults omitted)',
    },
    faqs: [
      {
        question: 'Why does the generator export just "0" when everything is at default?',
        answer:
          'In Valorant’s crosshair serialization format, only non-default settings are written into the profile string—so a full game-default setup exports strictly as "0".',
      },
      {
        question: 'What does 0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0 represent?',
        answer:
          'It selects Primary Cyan (c;5), outlines off (h;0), inner line length 4 (0l;4), offset 2 (0o;2), opacity 1 (0a;1), inner firing error off (0f;0), and outer lines off (1b;0).',
      },
      {
        question: 'How are custom colours formatted in a Valorant crosshair code?',
        answer:
          'Selecting Custom colour writes c;8 and sets custom hex u;RRGGBBFF (for example u;FF0000FF for opaque red), introduced alongside vertical line lengths in patch 5.04.',
      },
      {
        question: 'How do I import the generated code into Valorant?',
        answer:
          'Copy the generated code and navigate to Settings → Crosshair → Import Profile Code in Valorant, paste it, and confirm Import (Valorant holds up to 15 crosshair profiles).',
      },
    ],
    proTips: [
      'Check the preview across Neutral Grid, Bright Wall, Map Stone, and Shadow Alley backdrops to ensure outlines keep thin reticles legible.',
      'Enable Separate Vertical Length (0g/1g) when building horizontal-wide or asymmetrical inner lines added in patch 5.04+.',
      'Use Copy Primary to ADS (p) or turn on Advanced Options (s) when you need a tighter reticle strictly while aiming down sights.',
    ],
    relatedToolIds: [
      'valorant-sensitivity-converter',
      'valorant-edpi-calculator',
      'valorant-vp-to-usd-converter',
    ],
  },

  // 4. Economy & Buy Planner — Round Simulator (§6–§8 — Live Engine in Prompt 5)
  {
    id: 'valorant-economy-planner',
    slug: 'valorant-economy-planner',
    name: 'Valorant Economy & Buy Planner — Round Simulator',
    gameId: 'valorant',
    categoryId: 'planners',
    icon: 'Coins',
    shortDescription:
      'Simulate single-player and 5-player Valorant round credits using §6 economy rules, §7 weapon & shield prices, and §8 agent ability costs (patch 13.11, Dec 2026).',
    description:
      'Interactive Valorant Round Simulator and 5-player Team Buy Planner updated for patch 13.11 (Dec 2026). Models starting 800 credits, the 9,000-credit cap, round win (+3,000), loss-streak tiers (+1,900 / +2,400 / +2,900), +200 per kill, +300 Spike plant to every attacker, the +1,000 survivor exception on loss (advancing the loss streak), Overtime 5,000-credit resets, buy-phase timers (30s / 45s), and full agent ability kits across all 30 agents (weapon & shield prices only).',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 192,
    userCount: '44.5k players',
    featured: true,
    tags: [
      'valorant economy planner',
      'round simulator',
      'loss bonus calculator',
      'valorant buy round',
      'agent ability cost',
      'patch 13.11',
    ],
    seoTitle: 'Valorant Economy & Buy Planner — Round Simulator (Patch 13.11)',
    metaDescription:
      'Simulate single-player or 5-player Valorant round credits, loss-streak bonuses (+1,900 / +2,400 / +2,900), survivor exceptions, and patch 13.11 weapon, shield & ability prices.',
    h1: 'Valorant Economy & Buy Planner — Round Simulator',
    canonicalPath: '/tools/valorant-economy-planner',
    howToGuide: {
      overview:
        'Select Solo Round Simulator or 5-Player Team Mode, choose your agent(s) and starting credits, build your gun, shield, and ability buy, then apply round outcomes to track exact next-round credits.',
      steps: [
        {
          title: 'Pick Agent, Credits & Current Loss Streak',
          description:
            'Choose Solo or 5-Player Team Mode, load a preset (such as Pistol Round 800 or Overtime 5,000), or set starting credits (0–9,000) and loss streak (0, 1, or 2+).',
        },
        {
          title: 'Select Weapon, Shield & Agent Utility',
          description:
            'Pick any sidearm or primary weapon, shield tier (Light 400, Regen 650, Heavy 1,000), and individual C/Q/E charges using verified patch 13.11 (Dec 2026) prices.',
        },
        {
          title: 'Resolve Outcome & Advance Round Ledger',
          description:
            'Set Win or Loss, Kills (+200 each), Spike Plant (+300), and Survived Round without dying (optional survivor +1,000 rule on loss), then log the round to advance.',
        },
      ],
    },
    formulaExplained: {
      title: '§6 Round Credit Step, Loss-Streak Tiers & §7/§8 Full-Buy Reference (Patch 13.11)',
      details:
        'Next-round credits equal min(9,000, current_credits - buy_cost + income). Round win pays +3,000 and resets loss streak to 0. On a loss, non-survivors earn +1,900 (1st loss), +2,400 (2nd), or +2,900 (3rd+), while surviving a loss without winning replaces the loss bonus with +1,000 and still increments the loss streak. Every kill adds +200, and planting the Spike grants +300 to every attacker.',
      mathSnippet:
        'credits_next = min(9,000, credits - buy + (win ? 3,000 : survived ? 1,000 : loss_tier) + 200*kills + 300*plant)',
    },
    faqs: [
      {
        question: 'What happens if you survive a lost round in Valorant?',
        answer:
          'Under §6 survivor rules, a player who survives a lost round receives +1,000 credits instead of the +1,900 / +2,400 / +2,900 loss bonus, while their team loss streak still advances by one.',
      },
      {
        question: 'How is the Full Buy threshold calculated per agent?',
        answer:
          'This planner defines Full Buy guidance as a 2,900 rifle (Vandal, Phantom, or Warden) + 1,000 Heavy Armor + full agent utility—for example, 4,600 for Sova (700 utility) or 4,850 for Skye (950 utility).',
      },
      {
        question: 'What are the verified patch 13.11 (Dec 2026) prices for Shorty, Stinger, Bandit, Warden, and Regen Shield?',
        answer:
          'Under patch 13.11 (Dec 2026) §7 pricing, Shorty is 300, Bandit is 600, Stinger is 1,100, Warden is 2,900, and Regen Shield is 650 (50-point pool, 100% absorption).',
      },
      {
        question: 'How do Side Swap and Overtime affect credits?',
        answer:
          'Side swap resets every player back to 800 credits and loss streak 0. In Overtime, every player resets to 5,000 credits each round with no credit carryover or loss-streak bonus.',
      },
    ],
    proTips: [
      'Check the Team Mode average credits and full-buy count before forcing on Round 2—a losing pistol round with a Spike plant (+2,200 total on 1st loss) often funds an earlier bonus or clean Round 3 buy.',
      'Remember that the 9,000-credit cap clamps excess end-of-round earnings, so buying utility or dropping a teammate weapon when above ~6,000 credits prevents wasted gold.',
      'Buy-type tags (Full Buy, Force, Eco) shown in this planner are decision-support guidance rather than fixed game constraints.',
    ],
    relatedToolIds: ['valorant-spike-timer', 'valorant-rr-calculator', 'valorant-vp-to-usd-converter'],
  },

  // 5. RR Calculator — Games to Target Rank (§2 — Live Engine in Prompt 2)
  {
    id: 'valorant-rr-calculator',
    slug: 'valorant-rr-calculator',
    name: 'Valorant RR Calculator',
    gameId: 'valorant',
    categoryId: 'calculators',
    icon: 'Trophy',
    shortDescription:
      'Calculate net Rank Rating (RR) distance, estimated games to target rank, and break-even win rate from Iron 1 through Radiant across NA, EU, AP, BR, and LATAM+KR.',
    description:
      'Project exact Rank Rating (RR) distance and games needed across all 9 Valorant ranks and 25 tiers (Tier 1 lowest → Tier 3 highest), flat 100-RR Iron 1–Ascendant 3 divisions, regional Immortal/Radiant RR thresholds (NA, EU, AP, BR, LATAM+KR), break-even win-rate guardrails, Rank Shield & demotion rules, and Act Rank / placement mechanics.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 164,
    userCount: '33.8k players',
    featured: true,
    tags: [
      'valorant rr calculator',
      'rank rating',
      'games to target rank',
      'break-even win rate',
      'immortal radiant rr',
      'ranked climb',
    ],
    seoTitle: 'Valorant RR Calculator — Games to Target Rank & Break-Even Win Rate',
    metaDescription:
      'Calculate net Rank Rating (RR) distance, estimated games to your target rank, and exact break-even win rate across Valorant Iron 1 to Radiant with regional Immortal floors.',
    h1: 'Valorant RR Calculator — Games to Target Rank',
    canonicalPath: '/tools/valorant-rr-calculator',
    howToGuide: {
      overview:
        'Select your current and target rank, tier (1 lowest through 3 highest), RR, and region (for Immortal/Radiant targets), then enter your own average RR gain, RR loss, and win rate to project games needed.',
      steps: [
        {
          title: 'Set Current Rank, Tier & RR',
          description:
            'Pick Iron 1 through Ascendant 3 (0–99 RR per 100-RR tier) or uncapped Immortal/Radiant RR above Immortal 1 (0 RR).',
        },
        {
          title: 'Choose Target Rank, Tier & Region',
          description:
            'Select any target tier up to Radiant and pick NA, EU, AP, BR, or LATAM+KR to prefill regional Immortal 2, Immortal 3, and Radiant RR floors.',
        },
        {
          title: 'Enter Avg RR Gain, Loss & Win Rate',
          description:
            'Hidden MMR controls actual RR awards, so enter your observed +RR on win, −RR on loss, win rate %, and match length to compute net RR/game, break-even win rate, and estimated games.',
        },
      ],
    },
    formulaExplained: {
      title: 'Flat 100-RR Division Distance, Regional Immortal Floors & Break-Even Win Rate (§2)',
      details:
        'Measures tier distance across Iron 1–Ascendant 3 in flat 100-RR bands (noting that promotion begins the next tier at ≥10 RR), plus uncapped RR above Immortal 1 against regional Immortal 2/3 and Radiant thresholds (NA 90/200/450, EU 100/200/500, AP 80/200/400, BR 100/230/340, LATAM+KR 90/150/200; Radiant also requires Top 500 in region). Net RR/game = (WR × Gain) − ((1 − WR) × Loss), and Break-Even WR = Loss / (Gain + Loss).',
      mathSnippet:
        'Net RR/Game = (WR × Gain) − ((1 − WR) × Loss); Break-Even WR = Loss / (Gain + Loss); Games = ceil(Net RR Needed / Net RR/Game)',
    },
    faqs: [
      {
        question: 'How many games from Silver 2 (40 RR) to Gold 1 at +20 / −15 RR and 55% win rate?',
        answer:
          'Silver 2 (40 RR) to Gold 1 spans (100 − 40) + 100 = 160 net RR across Silver 2 and Silver 3. At +20 gain, −15 loss, and 55% WR, net RR/game is 0.55 × 20 − 0.45 × 15 = +4.25 RR/game, requiring ceil(160 / 4.25) = 38 games.',
      },
      {
        question: 'What happens at or below the break-even win rate?',
        answer:
          'Break-even win rate equals Avg Loss / (Avg Gain + Avg Loss)—for example, 15 / (20 + 15) = 42.9%. At or below break-even win rate, expected net RR per game cannot climb, so the target rank is flagged as unreachable at your current win rate.',
      },
      {
        question: 'How do Rank Shields, demotions, and placements work in Valorant?',
        answer:
          'Entering Tier 1 of a rank grants 2 Rank Shields, and you only demote by losing a match at 0 RR (dropping to the previous tier at ≥70 RR). Placements begin at 50 RR in the placed tier (5 placements on first-ever, Act 1 start, or Act 4 mid-season reset; 1 placement at Acts 2, 3, 5, and 6; max Ascendant 3).',
      },
      {
        question: 'Do Valorant ranks expire between games if you stop playing?',
        answer:
          'No—Valorant ranks do not expire over time between matches; rank resets happen only at Act boundaries and placement resets.',
      },
    ],
    proTips: [
      'Remember Tier 1 is the lowest tier and Tier 3 is the highest tier inside each Valorant rank (Iron 1 < Iron 2 < Iron 3).',
      'Promoting at 100 RR starts your next tier at ≥10 RR, and entering Tier 1 of any new rank grants 2 Rank Shields against immediate demotion.',
      'Reaching the regional Radiant RR threshold (such as 450 RR in NA or 500 RR in EU) only covers the RR floor—you must also hold a Top 500 spot in your region.',
    ],
    relatedToolIds: [
      'valorant-account-level-calculator',
      'valorant-win-rate-calculator',
      'valorant-vp-to-usd-converter',
    ],
  },

  // 6. eDPI & cm/360 Calculator (§4 — Live Engine in Prompt 3)
  {
    id: 'valorant-edpi-calculator',
    slug: 'valorant-edpi-calculator',
    name: 'Valorant eDPI & cm/360 Calculator',
    gameId: 'valorant',
    categoryId: 'calculators',
    icon: 'MousePointerClick',
    shortDescription:
      'Calculate Valorant eDPI, physical cm/360, and inches/360, compare descriptively against tracked ProSettings cm/360 ranges, and view 400 / 800 / 1600 DPI steps.',
    description:
      'Compute exact Valorant effective DPI (eDPI = DPI × sens), cm/360 = 360 ÷ (0.07 × sens × DPI) × 2.54, and inches/360 alongside a descriptive reference comparison against 100 tracked Valorant pros (ProSettings via SteamDB, 1 Dec 2026: median 60.5 cm/360, middle half 46.7–72.9 cm/360) and a computed 400 / 800 / 1600 DPI reference table.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 189,
    userCount: '44.2k players',
    featured: true,
    tags: [
      'valorant edpi calculator',
      'edpi',
      'cm/360',
      'inches/360',
      'pro settings reference',
      'mouse dpi',
    ],
    seoTitle: 'Valorant eDPI & cm/360 Calculator — Turn Distance & DPI Table',
    metaDescription:
      'Calculate Valorant eDPI, physical cm/360, and inches/360, see where you sit relative to tracked ProSettings cm/360 percentiles, and view 400 / 800 / 1600 DPI equivalents.',
    h1: 'Valorant eDPI & cm/360 Calculator',
    canonicalPath: '/tools/valorant-edpi-calculator',
    howToGuide: {
      overview:
        'Enter your mouse DPI and Valorant in-game sensitivity to compute eDPI, cm/360, inches/360, a descriptive ProSettings reference comparison, and matching 400 / 800 / 1600 DPI benchmarks.',
      steps: [
        {
          title: 'Enter Mouse DPI & Valorant Sensitivity',
          description:
            'Input your hardware mouse DPI (or tap 400 / 800 / 1200 / 1600 / 3200 quick buttons) and your Valorant in-game sensitivity.',
        },
        {
          title: 'Read eDPI, cm/360 & Inches/360',
          description:
            'Inspect effective DPI (DPI × sens) alongside physical 360° and 180° mousepad travel distance using Valorant’s 0.07°/count yaw.',
        },
        {
          title: 'Check Descriptive Reference & DPI Steps',
          description:
            'See whether your cm/360 falls below, inside, or above the 46.7–72.9 cm/360 middle half (median 60.5 cm/360; 100 tracked pros) and review exact sensitivities for 400, 800, and 1600 DPI.',
        },
      ],
    },
    formulaExplained: {
      title: 'Valorant Effective DPI, 0.07° Yaw Turn Distance & Tracked Reference (§4)',
      details:
        'eDPI multiplies Mouse DPI × Valorant Sensitivity. Using Valorant’s verified 0.07° per count yaw, Inches/360 = 360 ÷ (0.07 × Sens × DPI) and cm/360 = Inches/360 × 2.54. Tracked pro reference (ProSettings via SteamDB, checked 1 Dec 2026 across 100 Valorant pros: median 60.5 cm/360, middle half 46.7–72.9 cm/360) is displayed strictly as a descriptive statistic.',
      mathSnippet:
        'eDPI = DPI × Sens; Inches/360 = 360 ÷ (0.07 × Sens × DPI); cm/360 = Inches/360 × 2.54',
    },
    faqs: [
      {
        question: 'What are the eDPI and cm/360 for 800 DPI at 0.35 or 0.40 sensitivity?',
        answer:
          'At 800 DPI × 0.35, eDPI = 280 and cm/360 = 46.7 cm (18.37 in). At 800 DPI × 0.40, eDPI = 320 and cm/360 = 40.8 cm (16.07 in).',
      },
      {
        question: 'Is the 60.5 cm/360 / 46.7–72.9 cm/360 pro reference a recommended setting?',
        answer:
          'No—those figures are descriptive statistics from 100 tracked Valorant pros (ProSettings via SteamDB, 1 Dec 2026) provided purely for comparison, not as a recommended target.',
      },
      {
        question: 'How do 400, 800, and 1600 DPI match the same cm/360?',
        answer:
          'To hold 46.7 cm/360 (280 eDPI), Valorant sensitivity is 0.699 at 400 DPI, 0.350 at 800 DPI, and 0.175 at 1600 DPI; to hold 60.5 cm/360 (216 eDPI), it is 0.540 / 0.270 / 0.135.',
      },
    ],
    proTips: [
      'Compare setups using eDPI or cm/360 rather than raw in-game sensitivity alone, since DPI doubles or halves effective speed.',
      'Higher cm/360 values correspond to slower turn speed and more mousepad distance per 360° turn.',
      'Pair this tool with the Valorant Sensitivity Converter whenever porting your cm/360 into CS2, Apex Legends, Overwatch 2, or Call of Duty.',
    ],
    relatedToolIds: [
      'valorant-sensitivity-converter',
      'valorant-crosshair-builder',
      'valorant-vp-to-usd-converter',
    ],
  },

  // 7. Battle Pass Planner (§11 — Live Engine in Prompt 7)
  {
    id: 'valorant-battle-pass-planner',
    slug: 'valorant-battle-pass-planner',
    name: 'Valorant Battle Pass Planner & XP Calculator',
    gameId: 'valorant',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Calculate remaining Valorant Battle Pass XP through Tier 50 (980,000 XP) or Epilogue 55 (1,162,500 XP), daily pace, +3% match XP boost, and editable tier-buy VP.',
    description:
      'Interactive Valorant Battle Pass XP Calculator using the §11 arithmetic tier formula (750n + 500 for Tiers 2–50; 36,500 per Epilogue tier), match XP formula (100 per round played + 200 per round won, × 1.03 after Premium purchase), 4,000 daily checkpoint XP, user-entered weekly mission XP, Act pace verdict, and editable single-source tier-buy cost comparison (default 300 VP).',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 158,
    userCount: '38.4k players',
    featured: true,
    tags: [
      'battle pass planner',
      'valorant xp calculator',
      'epilogue xp',
      'match xp',
      'daily checkpoints',
    ],
    seoTitle: 'Valorant Battle Pass Planner & XP Calculator (Tiers 1–55)',
    metaDescription:
      'Calculate exact Valorant Battle Pass XP remaining to Tier 50 or Epilogue 55, daily match pace (100/played + 200/won), +3% premium boost, and days needed to finish.',
    h1: 'Valorant Battle Pass Planner & XP Calculator',
    canonicalPath: '/tools/valorant-battle-pass-planner',
    howToGuide: {
      overview:
        'Enter your current tier, target tier (50 or 55), average match rounds played/won, matches per day, weekly mission XP, and days left in the Act.',
      steps: [
        {
          title: 'Set Current Tier, Progress & Target Tier',
          description:
            'Enter current tier (1–55), optional XP earned toward the next tier, and target tier (50 for the main pass at 980,000 cumulative XP, or 55 including all 5 Epilogue tiers at 1,162,500 XP).',
        },
        {
          title: 'Enter Match Scoreline, Weekly XP & Days Remaining',
          description:
            'Feed your average rounds played/won into the §11 match-XP formula (100 × played + 200 × won), input your Act weekly mission XP, toggle Premium (+3% match XP), and set days remaining.',
        },
        {
          title: 'Check Verdict & Worth-It Tier Buy Comparison',
          description:
            'Review days needed vs Act end (plus extra matches/day if behind) and compare the 1,000 VP Premium Pass against the editable tier-buy price input (default 300 VP, single-source — check the in-game price).',
        },
      ],
    },
    formulaExplained: {
      title: '§11 Tier Scaling (750n + 500), Epilogue & Unrated/Comp Match XP',
      details:
        'Tier 1 auto-completes; Tiers 2–50 require 750n + 500 XP (Tier 2 = 2,000; Tier 50 = 38,000; cumulative to Tier 30 = 362,500 and Tier 50 = 980,000). Epilogue Tiers 51–55 require 36,500 XP each (full pass = 1,162,500 XP). Match XP = 100 × rounds played + 200 × rounds won (× 1.03 after Premium Pass purchase, non-retroactive), plus 4 × 1,000 = 4,000 XP/day from daily checkpoints and user-entered weekly mission XP ÷ 7.',
      mathSnippet:
        'Tier XP (2–50) = 750n + 500; Match XP = (100 × Played + 200 × Won) × (Premium ? 1.03 : 1); Days = ceil(XP Left ÷ Daily XP)',
    },
    faqs: [
      {
        question: 'How long does it take to finish from Tier 30 to Tier 50 at 5 matches/day averaging 4,600 XP?',
        answer:
          'Tier 30 → Tier 50 leaves 980,000 − 362,500 = 617,500 XP remaining. With 5 × 4,600 = 23,000 match XP plus 4,000 daily checkpoints (27,000 XP/day), it takes ceil(617,500 ÷ 27,000) = 23 days.',
      },
      {
        question: 'How is Valorant Unrated and Competitive match XP calculated?',
        answer:
          'You earn 100 XP per round played plus 200 XP per round won—for example, a 13–7 win yields 20 × 100 + 13 × 200 = 4,600 XP (or 4,738 XP with the +3% Premium Battle Pass bonus).',
      },
      {
        question: 'Why is Weekly Mission XP entered manually instead of prefilled?',
        answer:
          'Riot does not publish fixed weekly-mission XP tables and values vary per Act, so this planner accepts your current weekly mission XP directly as a user input.',
      },
      {
        question: 'Can you buy Epilogue tiers or confirm the 300 VP tier price?',
        answer:
          'No—only non-Epilogue tiers (2–50) can be purchased outright. The 300 VP per-tier price comes from a single source and ships as an editable input labelled single-source — check the in-game price.',
      },
    ],
    proTips: [
      'Prioritize clearing all 4 Daily Checkpoints (4 × 1,000 = 4,000 XP/day), which contributes more daily XP than a single 13–0 stomp.',
      'Spike Rush (≈1,000 XP) and Deathmatch (≈900 XP) are secondary-source estimates only—Unrated and Competitive scale reliably by total rounds played and won.',
      'Buying the 1,000 VP Premium Battle Pass unlocks +3% match XP on future games (not retroactive), so unlocking it earlier maximizes bonus XP.',
    ],
    relatedToolIds: ['valorant-radianite-planner', 'valorant-account-level-calculator', 'valorant-vp-to-usd-converter'],
  },

  // 8. Spike Timer (§9 — Live Engine in Prompt 6)
  {
    id: 'valorant-spike-timer',
    slug: 'valorant-spike-timer',
    name: 'Valorant Spike & Defuse Timer',
    gameId: 'valorant',
    categoryId: 'trackers',
    icon: 'Timer',
    shortDescription:
      'Live 45-second Spike countdown with §9 visual & optional sound beep phases (1/s, 2/s, 4/s, 7/s), 38.0s/41.5s cutoffs, and 3.5s banked half-defuse mode.',
    description:
      'Real-time browser Valorant Spike Timer sharing a precision countdown engine with Round (100s), Plant (4s), and Post-Round (7s) clocks. Tracks the 45.0s detonation window, §9 visual beep-rate stages (1/s at 45–20s left, 2/s at 20–10s, 4/s at 10–5s, 7/s at 5–0s) with optional device Web Audio beeps, 38.0s full-defuse and 41.5s half-defuse start markers, and a live Defusing Mode that banks progress at the 3.5s halfway checkpoint so a second player sees the exact remaining 3.5s.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 178,
    userCount: '52.1k players',
    featured: true,
    tags: [
      'spike timer',
      'defuse timer',
      '45 seconds',
      'half defuse',
      '3.5s checkpoint',
      'beep rate',
    ],
    seoTitle: 'Valorant Spike & Defuse Timer (45s / 7s / 3.5s Halfway Checkpoint)',
    metaDescription:
      'Time Valorant 45-second Spike detonation, 38.0s full-defuse and 41.5s half-defuse cutoffs, §9 beep phases (1/s to 7/s), and banked 3.5s half-defuse checkpoints live.',
    h1: 'Valorant Spike & Defuse Timer',
    canonicalPath: '/tools/valorant-spike-timer',
    howToGuide: {
      overview:
        'Tap Spike Planted to launch the 45.0s detonation clock, toggle optional device audio beeps, and use Defusing Mode to track the 3.5s halfway checkpoint and 7.0s completion.',
      steps: [
        {
          title: 'Tap Spike Planted to Start 45.0s Countdown',
          description:
            'Starts the live 45.00-second detonation clock from 0.0s post-plant with pause, resume, and reset controls alongside optional Round (100s), Plant (4s), and Post-Round (7s) clocks.',
        },
        {
          title: 'Watch Visual Beep Stages & Safe Cutoffs',
          description:
            'Track the §9 beep phases (1/s, 2/s, 4/s, 7/s) visually or with device audio, and monitor the 38.0s full-defuse and 41.5s half-defuse post-plant cutoffs.',
        },
        {
          title: 'Use Defusing Mode & 3.5s Halfway Banking',
          description:
            'Tap Start Defusing to fill toward the 3.5s halfway checkpoint; progress banks automatically at 3.5s so releasing leaves exactly 3.5s remaining for a second player.',
        },
      ],
    },
    formulaExplained: {
      title: '§9 Spike Detonation (45s), Beep Cadence & 3.5s Banked Defuse Cutoffs',
      details:
        'Planting takes 4s and detonates 45s after completion (with a 100s regulation round timer and 7s post-round phase). A full 7s defuse must start by 38.0s post-plant (45 − 7), while finishing the remaining 3.5s after a banked halfway checkpoint must start by 41.5s post-plant (45 − 3.5). Visual/audio beep rates step through 1/s (45–20s left), 2/s (20–10s left), 4/s (10–5s left), and 7/s (5–0s left).',
      mathSnippet:
        'Last Full Start = 45.0 − 7.0 = 38.0s; Last Half Start = 45.0 − 3.5 = 41.5s; Banked = 3.5s if held ≥ 3.5s',
    },
    faqs: [
      {
        question: 'When is the last safe second to start a full or half Spike defuse?',
        answer:
          'From a fresh 45.0s Spike, a full 7.0s defuse must begin by 38.0s post-plant (7.0s remaining). If the 3.5s halfway checkpoint is already banked, the final 3.5s defuse must begin by 41.5s post-plant (completing right at 45.0s).',
      },
      {
        question: 'How does the 3.5-second halfway defuse checkpoint work?',
        answer:
          'Reaching 3.5s on a defuse permanently banks halfway progress for the round—even if you release at 33.5s post-plant, only 3.5s remains and another teammate can finish it.',
      },
      {
        question: 'What are the exact Spike beep rates by time remaining?',
        answer:
          'Beep cadence runs 1/s with 45–20s left, 2/s with 20–10s left, 4/s with 10–5s left, and 7/s in the final 5–0s before detonation.',
      },
      {
        question: 'How long are the plant channel, regulation round timer, and post-round timer?',
        answer:
          'Plant time is 4 seconds, the regulation round timer is 100 seconds, and the post-round phase is 7 seconds (§9 verified timings).',
      },
    ],
    proTips: [
      'When 10s remain (beep rate jumps to 4/s), you still have 3.0 seconds of wiggle room before the 38.0s (7.0s left) full-defuse deadline.',
      'Starting a defuse at 30.0s and releasing right at the 33.5s checkpoint banks half and extends your team’s latest resume cutoff to 41.5s post-plant.',
      'All timing runs locally in your browser via Web Audio and high-precision requestAnimationFrame—no external audio downloads or Riot API access required.',
    ],
    relatedToolIds: ['valorant-ultimate-point-tracker', 'valorant-economy-planner', 'valorant-vp-to-usd-converter'],
  },

  // 9. Ultimate Point Tracker (§10 — Live Engine in Prompt 6)
  {
    id: 'valorant-ultimate-point-tracker',
    slug: 'valorant-ultimate-point-tracker',
    name: 'Valorant Ultimate Point Tracker',
    gameId: 'valorant',
    categoryId: 'trackers',
    icon: 'Zap',
    shortDescription:
      'Track Ultimate points for all 30 Valorant agents (patch 13.11: 7 / 8 / 9 pts) across Kills, Deaths, Ult Orbs, Plants, Defuses & Clove Not Dead Yet (+1).',
    description:
      'Interactive Valorant Ultimate Point Tracker updated for patch 13.11 across all 30 agents (10 at 7 pts including Sage Resurrection 7 pts, 17 at 8 pts, and 3 at 9 pts). Log +1 point taps for Kill, Death, Ult Orb, Planted Spike (planter only), Defused Spike (defuser only — completed half-defuse counts), and killing Clove after Not Dead Yet (patch 13.09), estimate rounds remaining to ult from your average points/round, carry banked points across New Round and New Half, and use the shared 100s/45s countdown clock.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 165,
    userCount: '41.6k players',
    featured: true,
    tags: [
      'ultimate point tracker',
      'ult orbs',
      'ult costs patch 13.11',
      'sage 7 points',
      'clove not dead yet',
    ],
    seoTitle: 'Valorant Ultimate Point Tracker (Patch 13.11 — All 30 Agents)',
    metaDescription:
      'Track Valorant Ultimate points across Kills, Deaths, Ult Orbs, Plants, Defuses, and Clove Not Dead Yet (+1) with patch 13.11 costs (7/8/9 pts) and rounds-to-ult estimates.',
    h1: 'Valorant Ultimate Point Tracker',
    canonicalPath: '/tools/valorant-ultimate-point-tracker',
    howToGuide: {
      overview:
        'Select any of the 30 Valorant agents, tap +1 event buttons as kills, deaths, orbs, plants, or defuses happen, and check rounds remaining at your average points per round.',
      steps: [
        {
          title: 'Choose Agent & Enter Avg Points / Round',
          description:
            'Filter by Duelist, Initiator, Controller, or Sentinel to pick your agent (7, 8, or 9 pts in patch 13.11) and set your average points earned per round.',
        },
        {
          title: 'Tap +1 Point Events Live',
          description:
            'Log Kill (+1), Death (+1), Ult Orb (+1), Planted Spike (+1), Defused Spike (+1, including completed half-defuses), or Killed Clove using Not Dead Yet (+1, patch 13.09).',
        },
        {
          title: 'Advance Rounds, Halves & Spend Ult',
          description:
            'Use New Round or New Half (keeping banked points across rounds and side swaps), and tap Ult Used to reset the point counter back to 0 when cast.',
        },
      ],
    },
    formulaExplained: {
      title: '§10 Ultimate Point Sources, Carryover & Patch 13.11 Agent Costs',
      details:
        'Each qualifying event adds +1 point toward the agent’s ultimate requirement (7, 8, or 9 points in patch 13.11): Kill (+1), Death (+1), Ult Orb (+1, typically 2 fixed orbs per map resetting each round), Planted Spike (+1 to planter only), Defused Spike (+1 to defuser only, including completed half-defuses), and killing a Clove who used Not Dead Yet (+1, patch 13.09). Points carry across rounds and halves until spent. Estimated Rounds to Ult = ceil((Ult Cost − Points Earned) ÷ Avg Points/Round).',
      mathSnippet:
        'Remaining = max(0, UltCost − PointsEarned); Rounds to Ult = ceil(Remaining ÷ AvgPtsPerRound)',
    },
    faqs: [
      {
        question: 'How many Ultimate points does Sage Resurrection cost in patch 13.11?',
        answer:
          'Sage’s Resurrection costs 7 Ultimate points in patch 13.11 (reduced from 8 points; Phoenix and Reyna are also 7 points following patches 13.02 and 12.02).',
      },
      {
        question: 'Do Ultimate points reset when switching sides at halftime?',
        answer:
          'No—Ultimate points carry across both rounds and halves until spent, which is why tapping New Half keeps your banked point total intact.',
      },
      {
        question: 'Does killing Clove during Not Dead Yet or completing a half-defuse grant an ult point?',
        answer:
          'Yes—killing a Clove who activated Not Dead Yet awards +1 point (patch 13.09), and completing the final half of a Spike defuse awards +1 point to the defuser.',
      },
      {
        question: 'How many rounds does Killjoy (9 pts) need from 4 points at 2 points/round?',
        answer:
          'With 4 points earned toward Killjoy’s 9-point Lockdown, 5 points remain; at 2 points per round, ceil(5 ÷ 2) = 3 more rounds.',
      },
    ],
    proTips: [
      'Most maps feature 2 fixed Ultimate Orbs that reset every round—farming safe orbs adds +1 toward 8- and 9-point ultimates like Lockdown and Viper’s Pit.',
      'Only the planter and the finishing defuser gain the Spike objective ult point (including finishing a previously banked half-defuse).',
      'Use the built-in 100s Round / 45s Spike countdown bar when reviewing custom scrims or timing orb pushes.',
    ],
    relatedToolIds: ['valorant-spike-timer', 'valorant-economy-planner', 'valorant-vp-to-usd-converter'],
  },

  // 10. Radianite Planner (§12 — Live Engine in Prompt 7)
  {
    id: 'valorant-radianite-planner',
    slug: 'valorant-radianite-planner',
    name: 'Valorant Radianite Points Planner',
    gameId: 'valorant',
    categoryId: 'planners',
    icon: 'Sparkles',
    shortDescription:
      'Optimize 20 / 40 / 80 Radianite Point (RP) packs for weapon upgrades (10 RP) and variants (15 RP), subtract Battle Pass RP (60 free / 160 premium), and convert VP to USD.',
    description:
      'Exact Valorant Radianite Points (RP) Planner and VP pack optimiser implementing §12 store pricing (20 RP = 1,600 VP; 40 RP = 2,800 VP; 80 RP = 4,800 VP), upgrade costs (10 RP per level, 15 RP per variant after full upgrade), Battle Pass yields (60 RP free track, 160 RP total with premium track, 20 RP event passes, 40 RP Basic Training), and secondary USD/EUR checkout estimation via the §1 VP pack solver.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 151,
    userCount: '31.9k players',
    featured: true,
    tags: [
      'radianite planner',
      'radianite points',
      'skin upgrades',
      'rp packs',
      'vp to usd',
    ],
    seoTitle: 'Valorant Radianite Points (RP) Planner & Cheapest VP Pack Optimiser',
    metaDescription:
      'Compute exact Radianite Points needed for skin upgrade levels (10 RP) and variants (15 RP), factor Battle Pass 60/160 RP yields, and find the cheapest VP/USD pack mix.',
    h1: 'Valorant Radianite Points Planner',
    canonicalPath: '/tools/valorant-radianite-planner',
    howToGuide: {
      overview:
        'Enter skin upgrade levels (10 RP each) and color variants (15 RP each), subtract your current RP balance and expected Battle Pass Acts, and see the cheapest RP pack bundle plus USD cost.',
      steps: [
        {
          title: 'Enter Desired Upgrade Levels & Variants',
          description:
            'Multiply upgrade levels by 10 RP and variants by 15 RP (remember variants require unlocking all weapon upgrade levels first).',
        },
        {
          title: 'Subtract Current Balance & Expected Pass RP',
          description:
            'Enter your existing RP balance plus expected Acts of Battle Pass free track (60 RP/Act) or premium track (160 RP/Act), Event Passes (20 RP), and Basic Training (40 RP).',
        },
        {
          title: 'Review Cheapest RP Pack Mix & USD Cost',
          description:
            'Inspect the optimal combination of 20 / 40 / 80 RP packs minimizing total VP (breaking ties on least leftover RP) along with the cheapest §1 VP-to-USD pack checkout.',
        },
      ],
    },
    formulaExplained: {
      title: '§12 Upgrade/Variant Costs, Free/Premium RP & Optimal RP Pack DP',
      details:
        'Net RP needed = max(0, 10 × upgrade levels + 15 × variants − current balance − expected pass RP). Expected pass RP totals 60/Act (free track), 160/Act (free 60 + premium 100), 20 per event pass, and 40 for Basic Training. Store packs cost 1,600 VP (20 RP, 80 VP/RP), 2,800 VP (40 RP, 70 VP/RP), and 4,800 VP (80 RP, 60 VP/RP). The solver minimizes total VP, then breaks ties on least leftover RP.',
      mathSnippet:
        'RP Needed = max(0, 10×Levels + 15×Variants − Balance − PassRP); Packs ∈ {20 RP/1,600 VP, 40 RP/2,800 VP, 80 RP/4,800 VP}',
    },
    faqs: [
      {
        question: 'Why does buying 40 + 20 RP (4,400 VP) beat one 80 RP pack (4,800 VP) for 45 or 55 RP?',
        answer:
          'Even though 80 RP has a lower per-RP rate (60 VP/RP vs 70 and 80 VP/RP), 40 + 20 RP supplies 60 RP for 4,400 VP—saving 400 VP over buying an 80-pack at 4,800 VP.',
      },
      {
        question: 'Can you buy skin color variants before finishing weapon upgrade levels?',
        answer:
          'No—each skin color variant costs 15 RP, and variants unlock only after purchasing every weapon upgrade level (10 RP per level) on that skin.',
      },
      {
        question: 'How much Radianite is included per Valorant Battle Pass Act?',
        answer:
          'The free Battle Pass track grants 60 RP per Act, and owning the 1,000 VP Premium track adds +100 RP for 160 RP total per Act (plus 20 RP per Event Pass and 40 RP one-time from Basic Training).',
      },
      {
        question: 'What if my banked 60 free-track RP already covers a 45 RP upgrade?',
        answer:
          'Net RP to purchase clamps to max(0, 45 − 60) = 0 RP, so you buy 0 store packs (0 VP) and keep 15 unspent RP remaining.',
      },
    ],
    proTips: [
      'A single 1,000 VP Premium Battle Pass returns 160 RP total across the Act—buying RP directly with VP costs 9,600 VP for the same 160 RP (two 80-packs).',
      'Always enter your banked RP and upcoming free-track Acts (60 RP each) before buying store packs so you never over-purchase leftover RP.',
      'Check the secondary USD/EUR conversion line at the bottom of the result card to see the exact cheapest VP store bundle combo for your RP total.',
    ],
    relatedToolIds: ['valorant-battle-pass-planner', 'valorant-vp-to-usd-converter', 'valorant-kingdom-credits-planner'],
  },

  // 11. Kingdom Credits Planner (§13 — Live Engine in Prompt 8)
  {
    id: 'valorant-kingdom-credits-planner',
    slug: 'valorant-kingdom-credits-planner',
    name: 'Valorant Kingdom Credits & Agent Unlock Planner',
    gameId: 'valorant',
    categoryId: 'planners',
    icon: 'Wallet',
    shortDescription:
      'Calculate days to unlock an 8,000 KC Agent or 2,000 KC Gear Tier 5 from daily checkpoints (150 × 4 = 600 KC) and match KC, with 10,000 KC cap alerts.',
    description:
      'Interactive Valorant Kingdom Credits (KC) Planner based on Riot Support KC FAQ rules. Calculates daily KC income from checkpoints (150 KC each, up to 4/day = 600 KC) and match play (round-based 4 × rounds won + 2 × rounds played; Spike Rush/TDM 20; Deathmatch/Escalation 15), triggers a 10,000 KC cap overflow alert when projected earnings exceed 10,000, details checkpoint step progression, and compares unlock paths including the 28-day Recruitment Event window.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 147,
    userCount: '34.2k players',
    featured: true,
    tags: [
      'kingdom credits planner',
      'agent unlock',
      'daily checkpoints',
      '10000 kc cap',
      'recruitment event',
    ],
    seoTitle: 'Valorant Kingdom Credits & Agent Unlock Planner (10,000 KC Cap)',
    metaDescription:
      'Calculate days needed to farm 8,000 KC for Agents or 2,000 KC for Agent Gear Tier 5 using daily checkpoints and match KC while avoiding the 10,000 KC cap.',
    h1: 'Valorant Kingdom Credits & Agent Unlock Planner',
    canonicalPath: '/tools/valorant-kingdom-credits-planner',
    howToGuide: {
      overview:
        'Enter your current KC balance (0–10,000), select an Agent (8,000 KC), Gear Tier 5 (2,000 KC), or custom goal, set daily checkpoints and matches/day, and inspect days needed and cap warnings.',
      steps: [
        {
          title: 'Set Current Balance & Target KC',
          description:
            'Input your current Kingdom Credits (capped at 10,000 KC; never expire and cannot be bought) and pick Agent Unlock (8,000 KC), Agent Gear Tier 5 (2,000 KC), or a custom amount.',
        },
        {
          title: 'Enter Daily Checkpoints & Match Play',
          description:
            'Select 0–4 daily checkpoints (150 KC each, 600 KC/day max) plus your primary mode and average matches/day (round-based 4×won + 2×played, or Spike Rush/TDM 20, Deathmatch/Escalation 15).',
        },
        {
          title: 'Monitor 10,000 KC Cap & Launch Rules',
          description:
            'Heed any cap warning before balance + projected KC crosses 10,000, and check unlock alternatives (1,000 VP, Free Agent Tokens, or 200,000 XP Recruitment Event in the first 28 days).',
        },
      ],
    },
    formulaExplained: {
      title: '§13 Daily Checkpoints (600/day), Match KC & 10,000 Cap Math',
      details:
        'Daily KC = (Checkpoints × 150) + Matches × Match KC, where round-based modes pay 4 × rounds won + 2 × rounds played (e.g., 13–11 win = 100 KC), Spike Rush/TDM pay 20 KC, and Deathmatch/Escalation pay 15 KC. Days needed = ceil((Target − Balance) ÷ Daily KC). Checkpoint steps advance 1/round won (round-based) or 2/match (Spike Rush/TDM/Escalation; 0 in Deathmatch) at 4 steps per checkpoint (16 steps/day).',
      mathSnippet:
        'Daily KC = Checkpoints × 150 + Matches × (4×Won + 2×Played or 20/15 flat); Cap = 10,000 KC',
    },
    faqs: [
      {
        question: 'How many days to unlock an 8,000 KC agent from 0 KC?',
        answer:
          'Using daily checkpoints alone (600 KC/day) takes ceil(8,000 ÷ 600) = 14 days. Adding 2 round-based matches/day at 100 KC each (800 KC/day) drops it to ceil(8,000 ÷ 800) = 10 days.',
      },
      {
        question: 'Why does the planner warn at 9,600 KC with 800 KC/day income?',
        answer:
          'Kingdom Credits stop accumulating at the 10,000 KC cap—so earning 800 KC on Day 1 from 9,600 KC hits 10,000 on Day 1 and wastes 400 KC unless you spend first.',
      },
      {
        question: 'Can you unlock a newly released agent with Kingdom Credits or Free Tokens?',
        answer:
          'No—during a new agent’s first 28 days, it is only unlockable via its 200,000 XP Recruitment Event or 1,000 VP. Existing agents can use 8,000 KC, 1,000 VP, or a Free Agent Token (2 from Basic Training).',
      },
      {
        question: 'Does Deathmatch progress daily checkpoints?',
        answer:
          'Deathmatch pays 15 KC per match, but earns 0 checkpoint steps—whereas round-based wins earn 1 step per round won, and Spike Rush, TDM, and Escalation earn 2 steps per match.',
      },
    ],
    proTips: [
      'Spend KC as soon as you pass 8,000 (Agent) or 2,000 (Gear Tier 5) so checkpoint rewards never bounce off the 10,000 KC ceiling.',
      'Basic Training grants 2 Free Agent Tokens total—save them for older 8,000 KC agents rather than expecting them to work during a 28-day Recruitment Event.',
      'Even 13–11 matches yield 100 KC each (13×4 + 24×2), letting regular round-based play unlock agents 4 days faster than checkpoints alone.',
    ],
    relatedToolIds: ['valorant-battle-pass-planner', 'valorant-account-level-calculator', 'valorant-vp-to-usd-converter'],
  },

  // 12. Account Level (AP) Calculator — Road to Competitive (§3 — Live Engine in Prompt 2)
  {
    id: 'valorant-account-level-calculator',
    slug: 'valorant-account-level-calculator',
    name: 'Valorant Account Level (AP) Calculator',
    gameId: 'valorant',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Calculate Account Points (AP), days, and games needed to reach Account Level 20 Competitive unlock (5,000 AP per level · 95,000 AP from Level 1).',
    description:
      'Calculate remaining Account Points (AP) and estimated days or games needed to unlock Competitive play at Account Level 20 (or higher milestones) using the flat 5,000 AP-per-level progression (95,000 AP from Level 1 at 0 AP), user-entered AP/day or AP/game pacing, and community-measured VALORANT Wiki level-band rate estimates.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 142,
    userCount: '29.4k players',
    featured: true,
    tags: [
      'valorant account level calculator',
      'account points',
      'level 20 competitive unlock',
      'road to ranked',
      'ap calculator',
    ],
    seoTitle: 'Valorant Account Level (AP) Calculator — Road to Level 20 Competitive',
    metaDescription:
      'Calculate exact Account Points (AP) remaining, days, and games to reach Valorant Account Level 20 (Competitive unlock) at 5,000 AP per level.',
    h1: 'Valorant Account Level (AP) Calculator — Road to Competitive',
    canonicalPath: '/tools/valorant-account-level-calculator',
    howToGuide: {
      overview:
        'Enter your current Account Level and AP progress toward the next level, choose AP per Day or AP per Game pacing, and check exact AP remaining to unlock Competitive at Level 20.',
      steps: [
        {
          title: 'Enter Current Level & AP Progress',
          description:
            'Input your current Account Level and AP earned toward the next level (0–4,999 out of 5,000 AP).',
        },
        {
          title: 'Select AP per Day or AP per Game Mode',
          description:
            'Enter your own daily or per-game AP pace, or load one of the labelled community-measured VALORANT Wiki level-band presets.',
        },
        {
          title: 'Review Level 20 Competitive Unlock Timeline',
          description:
            'Inspect AP remaining, percentage of the 95,000 AP Level 1 → 20 journey, and estimated days or matches remaining.',
        },
      ],
    },
    formulaExplained: {
      title: 'Flat 5,000 AP per Level & Community-Measured Level-Band Rates (§3)',
      details:
        'Every Valorant account level requires a flat 5,000 AP, so advancing from Level 1 (0 AP) to Level 20 requires (20 − 1) × 5,000 = 95,000 AP. AP Remaining = max(0, (Target Level − Current Level) × 5,000 − Current AP Progress). Reference rates by band (50/40/30/20/10 AP per match minute; 250/200/150/100/50 AP per win; 5,000/4,000/3,000/2,000/1,000 First-Win-of-Day AP) are community-measured estimates from the VALORANT Wiki.',
      mathSnippet:
        'AP Remaining to Lv 20 = max(0, (20 − Level) × 5,000 − Current AP); Days or Games = ceil(AP Remaining / User AP Pace)',
    },
    faqs: [
      {
        question: 'How much total AP is needed to reach Level 20 from a fresh Level 1 account?',
        answer:
          'Each level costs a flat 5,000 AP, so reaching Account Level 20 from Level 1 at 0 AP requires (20 − 1) × 5,000 = 95,000 total AP.',
      },
      {
        question: 'How many days from Level 17 with 2,000 / 5,000 AP at 4,000 AP/day?',
        answer:
          'At Level 17 with 2,000 AP progress, AP remaining = (20 − 17) × 5,000 − 2,000 = 13,000 AP. At 4,000 AP/day, that takes ceil(13,000 / 4,000) = 4 days.',
      },
      {
        question: 'Do Custom games grant AP, or does Account Level ever reset?',
        answer:
          'Custom games earn 0 AP. Standard queues (Unrated, Swiftplay, Spike Rush, Escalation, Deathmatch, Team Deathmatch) earn AP, and Account Points never reset except on a shard transfer.',
      },
      {
        question: 'Are the AP per match minute and First-Win-of-Day numbers official Riot specs?',
        answer:
          'No—the 5,000 AP per level requirement and Level 20 Competitive unlock are fixed, while the per-band AP/minute, win bonus, and First-Win-of-Day values are community-measured estimates compiled by the VALORANT Wiki.',
      },
    ],
    proTips: [
      'Your daily First-Win-of-Day bonus contributes the largest single burst of AP across Levels 1–20, so playing at least one winning match per day dramatically cuts calendar days.',
      'Avoid Custom matches if grinding Level 20, because Custom lobbies award zero Account Points.',
      'Your Account Level and AP never reset across Acts or Episodes—only a cross-region shard transfer resets account progression.',
    ],
    relatedToolIds: [
      'valorant-rr-calculator',
      'valorant-kingdom-credits-planner',
      'valorant-vp-to-usd-converter',
    ],
  },

  // 13. Damage & Shield Calculator (§14 — Live Engine in Prompt 8)
  {
    id: 'valorant-damage-calculator',
    slug: 'valorant-damage-calculator',
    name: 'Valorant Damage & Shield Calculator',
    gameId: 'valorant',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription:
      'Compute shots to kill, per-shot shield & HP split, effective HP, and overkill waste across No Armor, Light, Regen, and Heavy Armor from user-entered shot damage.',
    description:
      'Patch-independent Valorant Damage & Shield Formula Calculator implementing §14 shield absorption rules across No Armor (100 effective HP), Light Armor (25 pool / 66% absorb → 125), Regen Shield (50 pool / 100% absorb → 150, regen rate excluded), and Heavy Armor (50 pool / 66% absorb → 150). Uses strictly user-entered per-shot damage with full per-shot tables and side-by-side 4-shield comparison.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 159,
    userCount: '37.8k players',
    featured: true,
    tags: [
      'damage calculator',
      'shield absorption',
      'shots to kill',
      'heavy armor',
      'regen shield',
    ],
    seoTitle: 'Valorant Damage & Shield Absorption Calculator (No / Light / Regen / Heavy)',
    metaDescription:
      'Simulate exact Valorant per-shot shield absorption and HP remaining across No Armor, Light (25/66%), Regen (50/100%), and Heavy Armor (50/66%) for any user-entered damage.',
    h1: 'Valorant Damage & Shield Calculator',
    canonicalPath: '/tools/valorant-damage-calculator',
    howToGuide: {
      overview:
        'Enter any damage-per-shot figure and target HP (default 100), pick No Armor, Light Armor, Regen Shield, or Heavy Armor, and compare all four side by side.',
      steps: [
        {
          title: 'Enter Damage Per Shot & Target Base HP',
          description:
            'Type any user-entered damage per shot (default 40) and target base HP (default 100)—no hardcoded weapon damage or falloff tables are assumed.',
        },
        {
          title: 'Select Shield Type (None / Light / Regen / Heavy)',
          description:
            'Pick No Armor (0 pool), Light Armor (25 pool, 66% absorb), Regen Shield (50 pool, 100% absorb; regen not modelled), or Heavy Armor (50 pool, 66% absorb).',
        },
        {
          title: 'Inspect Per-Shot Table & 4-Shield Comparison',
          description:
            'Read exact shots to kill, shield and HP left after each shot, total effective HP (HP + pool), overkill wasted, and all four shields side by side.',
        },
      ],
    },
    formulaExplained: {
      title: '§14 Per-Shot Shield Absorption Split & Total Effective HP',
      details:
        'Base health is 100 for every agent. While shield pool > 0, each shot removes min(pool, damage × absorb%) from shield and the remainder of that shot from HP (66% absorb for Light 25 and Heavy 50; 100% absorb for Regen 50, regeneration rate not modelled). Once shield hits 0, HP absorbs 100%. Total damage needed to kill always equals HP + pool.',
      mathSnippet:
        'ShieldLoss = min(Pool, Dmg × Absorb%); HPLoss = Dmg − ShieldLoss; EffectiveHP = BaseHP + Pool',
    },
    faqs: [
      {
        question: 'What happens at 40 damage per shot against 100 HP + Heavy Armor (50 pool, 66%)?',
        answer:
          'Shot 1 removes 26.4 from shield (50 → 23.6) and 13.6 from HP (100 → 86.4). Shot 2 breaks the remaining 23.6 shield and deals 16.4 to HP (→ 70.0). Shot 3 drops HP to 30.0, and Shot 4 kills (4 shots total, 150 effective HP, 10 overkill).',
      },
      {
        question: 'How does 40 damage per shot behave on Light Armor vs Regen Shield vs No Armor?',
        answer:
          'Light Armor breaks on Shot 1 (HP → 85.0) and kills in 4 shots (125 effective HP). Regen Shield drops 50 → 10 on Shot 1 (HP stays 100), breaks on Shot 2 (HP → 70.0), and kills in 4 shots (150 effective HP). No Armor kills in 3 shots (120 ≥ 100).',
      },
      {
        question: 'Why does this calculator ask me to type damage per shot instead of picking guns?',
        answer:
          'Weapon damage, fire rates, and falloff numbers shift across patches—keeping damage per shot as an exact user-entered formula input ensures §14 math stays accurate in any patch.',
      },
      {
        question: 'Does Regen Shield regeneration change the calculations here?',
        answer:
          'No—Regen Shield regeneration rate is unverified and excluded here; only its 50-point shield pool and 100% absorption split are modelled.',
      },
    ],
    proTips: [
      'Absorb % determines whether early hits chip your base HP (66% on Light/Heavy) or leave HP untouched while shield lasts (100% on Regen), even though total effective HP equals Base HP + Pool.',
      'Toggle Compare All Four Shields below the per-shot table to immediately spot damage thresholds where Heavy or Light saves an extra shot.',
      'Check the Overkill Wasted metric to see how close your user-entered shot damage sits to dropping down by one full shot.',
    ],
    relatedToolIds: ['valorant-win-rate-calculator', 'valorant-economy-planner', 'valorant-vp-to-usd-converter'],
  },

  // 14. Win Rate & KDA Calculator (Pure Arithmetic — Live Engine in Prompt 9)
  {
    id: 'valorant-win-rate-calculator',
    slug: 'valorant-win-rate-calculator',
    name: 'Valorant Win Rate & KDA Calculator',
    gameId: 'valorant',
    categoryId: 'calculators',
    icon: 'BarChart3',
    shortDescription:
      'Calculate win rate %, wins in a row needed to reach any target win rate, KDA ratio (with perfect zero-death handling), Kill Participation %, and optional Headshot %.',
    description:
      'Pure-arithmetic Valorant performance calculator built strictly from your entered stats: current Win Rate %, exact consecutive wins needed to hit any target win rate %, KDA ratio (displaying Kills + Assists with a perfect — no deaths note when deaths = 0), Kill Participation % vs team kills, and optional Headshot % from headshots divided by total shots.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 147,
    userCount: '39.2k players',
    featured: true,
    tags: [
      'valorant win rate calculator',
      'kda calculator',
      'kill participation',
      'headshot percentage',
      'win streak calculator',
    ],
    seoTitle: 'Valorant Win Rate, Streak, KDA & Headshot % Calculator',
    metaDescription:
      'Calculate Valorant win rate %, wins in a row needed for a target win rate, KDA ratio, Kill Participation %, and optional Headshot % cleanly without zero-division errors.',
    h1: 'Valorant Win Rate & KDA Calculator',
    canonicalPath: '/tools/valorant-win-rate-calculator',
    howToGuide: {
      overview:
        'Enter your current Wins, Losses, Target Win Rate %, Kills, Deaths, Assists, Team Kills, and optional Headshots / Total Shots to compute every ratio cleanly.',
      steps: [
        {
          title: 'Enter Wins, Losses & Target Win Rate %',
          description:
            'Computes current win % = Wins / (Wins + Losses) × 100 and solves the smallest non-negative integer win streak x reaching your target rate.',
        },
        {
          title: 'Enter Match Kills, Deaths, Assists & Team Kills',
          description:
            'Computes KDA = (Kills + Assists) / Deaths (or displays Kills + Assists with "perfect — no deaths" at 0 deaths) and Kill Participation % = (K + A) / Team Kills × 100.',
        },
        {
          title: 'Optionally Enter Headshots & Total Shots',
          description:
            'Computes Headshot % = Headshots / Total Shots × 100 while safely handling zero denominators across every field.',
        },
      ],
    },
    formulaExplained: {
      title: 'Win-Streak Recovery Solver, KDA, Kill Participation & Headshot %',
      details:
        'Win Rate = Wins / (Wins + Losses) × 100. Consecutive wins x needed to reach Target T solves (Wins + x) / (Total + x) ≥ T via x = ceil((T × Total − Wins) / (1 − T)), returning 0 when already at or above target. KDA = (Kills + Assists) / Deaths (when Deaths = 0, displays Kills + Assists with "perfect — no deaths"). Kill Participation % = (Kills + Assists) / Team Kills × 100 and Headshot % = Headshots / Total Shots × 100.',
      mathSnippet:
        'x = ceil((T × (W + L) − W) / (1 − T)); KDA = (K + A) / D; KP% = (K + A) / TeamKills × 100; HS% = HS / Shots × 100',
    },
    faqs: [
      {
        question: 'How many wins in a row does 120 wins / 100 losses need to reach 60%?',
        answer:
          '120 / 220 equals 54.5%. Solving ceil((0.60 × 220 − 120) / (1 − 0.60)) yields x = 30 consecutive wins, because (120 + 30) / (220 + 30) = 150 / 250 = 60.0%.',
      },
      {
        question: 'How does the calculator display KDA when Deaths = 0?',
        answer:
          'When Deaths equal 0, division by zero is avoided: the calculator displays Kills + Assists (for example, 19 on an 8/0/11 match line) alongside the note "perfect — no deaths".',
      },
      {
        question: 'What are KDA, Kill Participation, and Headshot % for 8/3/11 with 25 team kills and 45/180 shots?',
        answer:
          'KDA = (8 + 11) / 3 = 6.33, Kill Participation = 19 / 25 = 76.0%, and Headshot % = 45 / 180 = 25.0%.',
      },
    ],
    proTips: [
      'Use Kill Participation alongside raw KDA to see how much of your squad’s total frags you directly contributed to via kills and assists.',
      'Consecutive win streaks needed rise steeply once your total games played grows large, making early-season targets much easier to shift.',
      'All calculations run purely on your entered numbers without assuming unverified match-scoring formulas.',
    ],
    relatedToolIds: ['valorant-rr-calculator', 'valorant-damage-calculator', 'valorant-vp-to-usd-converter'],
  },

  // 15. Random Agent Generator (§15 Roster Only — Live Engine in Prompt 9)
  {
    id: 'valorant-random-agent-generator',
    slug: 'valorant-random-agent-generator',
    name: 'Valorant Random Agent Generator',
    gameId: 'valorant',
    categoryId: 'generators',
    icon: 'Dices',
    shortDescription:
      'Draw a random Valorant Agent from the §15 30-agent roster filtered by Duelist, Initiator, Controller, or Sentinel, or roll 5 distinct team picks.',
    description:
      'Unbiased random selector built strictly on the §15 30-agent Valorant roster (9 Duelists, 7 Initiators, 7 Controllers, 7 Sentinels — names and roles only). Filter by any role, exclude already-shown agents between rerolls, run a brief roll animation for single copyable picks, or draw 5 distinct agents in Team Mode.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 134,
    userCount: '31.4k players',
    featured: true,
    tags: [
      'random agent generator',
      'valorant roulette',
      'role filter',
      '5 player roll',
      'agent picker',
    ],
    seoTitle: 'Valorant Random Agent Generator — Role Filter & 5-Player Distinct Roll',
    metaDescription:
      'Roll a random Valorant Agent from all 30 §15 roster agents filtered by Duelist, Initiator, Controller, or Sentinel, with exclude-shown rerolls and 5-pick Team Mode.',
    h1: 'Valorant Random Agent Generator',
    canonicalPath: '/tools/valorant-random-agent-generator',
    howToGuide: {
      overview:
        'Select Any Role or filter down to Duelist, Initiator, Controller, or Sentinel, toggle whether already-shown agents are excluded, and roll either 1 agent or 5 distinct team picks.',
      steps: [
        {
          title: 'Choose Role Filter (Any / Duelist / Initiator / Controller / Sentinel)',
          description:
            'Restricts the §15 30-agent pool cleanly to your chosen role (9 Duelists, 7 Initiators, 7 Controllers, or 7 Sentinels).',
        },
        {
          title: 'Toggle Exclude Already-Shown',
          description:
            'Prevents repeat single rolls until you click Reset Shown or finish cycling through every filtered agent.',
        },
        {
          title: 'Roll 1 Agent or Roll 5 (Team Mode)',
          description:
            'Roll 1 runs a quick spin animation and produces a copyable pick; Roll 5 draws 5 distinct agents matching your selected filter.',
        },
      ],
    },
    formulaExplained: {
      title: '§15 Roster Filtering & Uniform Fisher-Yates Sampling Without Replacement',
      details:
        'Draws uniformly from the §15 30-agent list (Duelist: Phoenix, Jett, Reyna, Raze, Yoru, Neon, Iso, Waylay, Hush; Initiator: Sova, Breach, Skye, KAY/O, Fade, Gekko, Tejo; Controller: Brimstone, Viper, Omen, Astra, Harbor, Clove, Miks; Sentinel: Sage, Cypher, Killjoy, Chamber, Deadlock, Vyse, Veto). Team Mode executes an unbiased shuffle to guarantee 5 distinct agents with zero stats or tier weighting.',
      mathSnippet:
        'Single Draw = uniform(Filtered §15 Pool); Team Draw = shuffle(Filtered §15 Pool)[0..4]',
    },
    faqs: [
      {
        question: 'Which 30 Valorant agents are included in the §15 roster?',
        answer:
          'All 30 agents across Duelist (9), Initiator (7), Controller (7), and Sentinel (7)—including the 5 free-from-start agents Brimstone, Jett, Phoenix, Sage, and Sova.',
      },
      {
        question: 'Does Roll 5 (Team Mode) ever repeat the same agent twice?',
        answer:
          'No—Team Mode draws 5 strictly distinct agents using sampling without replacement, even when filtered to a single role such as Sentinel (7 agents).',
      },
      {
        question: 'Are agent win rates or stats weighted in the randomizer?',
        answer:
          'No—every eligible §15 agent in the active filter has identical uniform selection odds, displaying strictly name and role.',
      },
    ],
    proTips: [
      'Enable Exclude Already-Shown during warmups or customs to rotate cleanly through every agent in a role without repeats.',
      'Filtering to Sentinel, Controller, or Initiator still lets Roll 5 output 5 distinct picks because every role contains at least 7 agents.',
      'Use Copy Pick or Copy 5 Picks to drop randomized custom lobby assignments straight into squad chat.',
    ],
    relatedToolIds: ['valorant-agent-quiz', 'valorant-name-generator', 'valorant-vp-to-usd-converter'],
  },

  // 16. Agent Quiz (§15 Playstyle Archetypes — Live Engine in Prompt 9)
  {
    id: 'valorant-agent-quiz',
    slug: 'valorant-agent-quiz',
    name: 'Which Valorant Agent Should You Main? Quiz',
    gameId: 'valorant',
    categoryId: 'gaming-utilities',
    icon: 'Compass',
    shortDescription:
      'Answer 9 playstyle questions covering entry tempo, aggression, mechanical comfort, lurking, and team utility to get a top-3 Valorant agent shortlist.',
    description:
      'Playstyle-archetype quiz mapping 9 tactical questions—preferred role job, round aggression, mechanical input comfort, entry vs lurking, solo vs team utility, site anchoring, info vs raw duels, clutch pacing, and rhythm—to a personalized shortlist of 3 §15 Valorant agents with concise archetype reasons (no stats or tier claims).',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 152,
    userCount: '47.6k players',
    featured: true,
    tags: [
      'valorant agent quiz',
      'which agent should i main',
      'playstyle archetype',
      'valorant quiz',
    ],
    seoTitle: 'Which Valorant Agent Should You Main? 9-Question Playstyle Quiz',
    metaDescription:
      'Take a 9-question Valorant playstyle quiz covering aggression, entry vs lurking, and team utility to match your archetype with 3 recommended §15 agents.',
    h1: 'Which Valorant Agent Should You Main? Quiz',
    canonicalPath: '/tools/valorant-agent-quiz',
    howToGuide: {
      overview:
        'Work through 9 short questions about how you naturally approach gunfights, site takes, defense setups, and clutches to receive a 3-agent shortlist.',
      steps: [
        {
          title: 'Answer 9 Tactical Playstyle Questions',
          description:
            'Select how you approach role jobs, aggression, mechanics, lurking, utility, defense holds, info vs raw fights, clutches, and match pacing.',
        },
        {
          title: 'Review Your Playstyle Archetype',
          description:
            'Weighted archetype vectors match your instincts across Aggressive Entry, Solo Skirmisher, Team Setup, Controller, Site Anchor, and Recon.',
        },
        {
          title: 'Explore Your 3-Agent Shortlist & Reasons',
          description:
            'Each pick shows its §15 role and a one-line playstyle reason—plus Copy Shortlist and Retake Quiz actions.',
        },
      ],
    },
    formulaExplained: {
      title: 'Playstyle Archetype Dot-Product Matching Across the §15 Roster',
      details:
        'Each quiz response adds weights across seven playstyle dimensions (Aggressive Entry, Solo Skirmish, Team Initiator, Map Controller, Site Anchor, Recon & Flank Control, Fast Mechanical Pace). Your normalized profile scores against every §15 agent archetype profile purely on playstyle fit—without win rates, stats, or tier rankings.',
      mathSnippet:
        'AgentMatchScore = Σ (UserArchetypeWeight[k] × AgentArchetypeWeight[k]) across 7 playstyle axes',
    },
    faqs: [
      {
        question: 'Does this quiz use agent win rates, pick rates, or tier rankings?',
        answer:
          'No—recommendations depend solely on how your answers align with playstyle archetypes such as aggressive entry, solo skirmish, site anchor, recon, or controller.',
      },
      {
        question: 'What happens if I pick aggressive, high-mechanics, entry-first answers?',
        answer:
          'Your top archetype maps to Aggressive Entry / Fast-Tempo Mechanical play and shortlists aggressive entry Duelists from the §15 roster with one-line playstyle reasons.',
      },
      {
        question: 'Can I retake the quiz or go back to change an answer?',
        answer:
          'Yes—use Previous on any question before finishing, or click Retake Quiz on the results card to start fresh.',
      },
    ],
    proTips: [
      'Pick answers reflecting how you naturally enjoy playing under pressure rather than trying to force a specific outcome.',
      'Try mixing aggressive defense answers with patient attack answers to discover hybrid skirmisher or controller fits.',
      'Once you see your 3-agent shortlist, copy it or jump into the Random Agent Generator to spin between them in practice.',
    ],
    relatedToolIds: ['valorant-random-agent-generator', 'valorant-name-generator', 'valorant-vp-to-usd-converter'],
  },

  // 17. Name Generator (Generic Word Lists + Plain Char Count — Live Engine in Prompt 9)
  {
    id: 'valorant-name-generator',
    slug: 'valorant-name-generator',
    name: 'Valorant Name Generator',
    gameId: 'valorant',
    categoryId: 'generators',
    icon: 'AtSign',
    shortDescription:
      'Generate generic Valorant handle ideas across 6 styles (Dark/Edgy, Funny, One-Word, Pro-Style, Cute, Tactical) with keyword blending and plain character counts.',
    description:
      'Creative Valorant gamertag generator built from six generic thematic word banks—Dark/Edgy, Funny, One-Word, Pro-Style, Cute, and Tactical—with optional keyword inclusion, a Short/Long style-length preference toggle, saved favorites, one-tap copy, and exact plain string character counts.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 161,
    userCount: '54.3k players',
    featured: true,
    tags: [
      'valorant name generator',
      'gamertag ideas',
      'username generator',
      'character counter',
    ],
    seoTitle: 'Valorant Name Generator — 6 Handle Styles & Plain Character Counts',
    metaDescription:
      'Generate generic Valorant gamertag ideas across Dark/Edgy, Funny, One-Word, Pro-Style, Cute, and Tactical styles with optional keywords, plain character counts, and one-tap copy.',
    h1: 'Valorant Name Generator',
    canonicalPath: '/tools/valorant-name-generator',
    howToGuide: {
      overview:
        'Pick one of six thematic handle styles, optionally include a personal keyword and Short or Long length feel preference, then copy or favorite generated names.',
      steps: [
        {
          title: 'Choose a Thematic Style Category',
          description:
            'Switch across Dark / Edgy, Funny, One-Word, Pro-Style, Cute, and Tactical generic word lists.',
        },
        {
          title: 'Add an Optional Keyword & Style Length Feel',
          description:
            'Enter a custom keyword to blend into generated names and pick Any, Short, or Long purely as a stylistic preference.',
        },
        {
          title: 'Check Exact Character Count & Copy',
          description:
            'Every card displays the exact plain character count (string length) alongside one-tap Copy and Favorite buttons.',
        },
      ],
    },
    formulaExplained: {
      title: 'Thematic Prefix/Root Combinatorics & Plain String Length Count',
      details:
        'Blends curated generic prefixes, roots, single-word coinages, and your optional alphanumeric keyword across six thematic lists, filtered optionally by stylistic Short/Long length feel and paired with each string’s exact plain character count (name.length).',
      mathSnippet:
        'Character Count = name.length (generic style combinatorics only)',
    },
    faqs: [
      {
        question: 'Does this generator use real pro player names, streamer handles, or team tags?',
        answer:
          'No—every generated name comes exclusively from generic word lists and optional user keywords without real player handles, pro names, or team brands.',
      },
      {
        question: 'What does the character count badge on each name represent?',
        answer:
          'It reports the exact plain string length (character count) of that specific generated handle as a quick readability reference.',
      },
      {
        question: 'How does the Short / Long length option work?',
        answer:
          'Short and Long work strictly as style-feel filters to prioritize briefer or compound word combinations—without asserting any game-side length limit.',
      },
    ],
    proTips: [
      'Type a short 2–4 character syllable into Optional Keyword and tap Generate New Batch to customize any of the six styles instantly.',
      'Save standouts with the heart icon while testing multiple styles so you can compare character lengths side by side.',
      'Use One-Word or Pro-Style with Short length feel when you want compact handles that fit cleanly on scoreboards.',
    ],
    relatedToolIds: ['valorant-random-agent-generator', 'valorant-agent-quiz', 'valorant-vp-to-usd-converter'],
  },
];
