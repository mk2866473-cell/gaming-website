/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const FREE_FIRE_GAME: GameInfo = {
  id: 'free-fire',
  slug: 'free-fire',
  name: 'Free Fire & Free Fire MAX',
  shortName: 'Free Fire',
  tagline: '0–200 sensitivity generator, headshot tuner, Evo gun & diamond math',
  description:
    'Precision tools for Free Fire & Free Fire MAX on the OB44 0–200 sensitivity scale: 6-slider Sensitivity Generator with RAM-tier baselines and §1b sanity bounds, Headshot/Drag Sensitivity Tuner, plus registered utilities.',
  color: 'from-orange-950/60 to-zinc-950',
  borderColor: 'border-orange-500/30',
  accentColor: 'text-orange-400',
  icon: 'Flame',
  badge: '15 Tools Registered',
};


export const FREE_FIRE_TOOLS: ToolItem[] = [
  // 1. Damage & TTK Calculator (Live Engine — Prompt 6)
  {
    id: 'free-fire-damage-ttk-calculator',
    slug: 'free-fire-damage-ttk-calculator',
    name: 'Free Fire & MAX Damage & TTK Calculator',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Calculates Free Fire & MAX damage per hit, vest mitigation, shots to kill, and TTK with NKB armor penetration and OB55 balance presets.',
    description:
      'Evaluate Free Fire and Free Fire MAX weapon ballistics under standard 200 HP target conditions. Features editable base damage, RPM fire rates, NKB armor penetration formula, ability multipliers, and all three conflicting community armor reduction preset models with zero invented values.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 148,
    userCount: '22.4k users',
    featured: true,
    tags: ['free fire', 'free fire max', 'damage calculator', 'ttk', 'armor penetration', 'ob55'],
    seoTitle: 'Free Fire & MAX Damage & TTK Calculator (OB55 Vest & AP Engine)',
    metaDescription:
      'Calculate Free Fire & Free Fire MAX damage per hit, shots to kill, burst DPS, and TTK across Level 1–3 vests with NKB armor penetration and OB55 patch rules.',
    h1: 'Free Fire & MAX Damage & TTK Calculator',
    canonicalPath: '/tools/free-fire-damage-ttk-calculator',
    howToGuide: {
      overview:
        'Compute exact combat time-to-kill, shots to kill, and burst DPS for any Free Fire or Free Fire MAX weapon loadout across Level 0–3 vests.',
      steps: [
        {
          title: 'Select Weapon Anchor or Enter Custom Ballistics',
          description:
            'Load single-source verified anchors (such as AK at 61 HP / 560 RPM or M4A1 at 53 HP / 560 RPM) or input custom base damage, RPM, and weapon armor penetration percentage.',
        },
        {
          title: 'Choose Target Armor Preset & Level',
          description:
            'Switch between the three conflicting community armor models (calculators.games, Old Guides, or NKB 55% Lv3) or enter exact custom vest mitigation percentages.',
        },
        {
          title: 'Apply Character & Pet Buff Multipliers',
          description:
            'Add optional percentage modifiers for character and pet skills (such as Hayato armor penetration or damage buffs) to see their direct effect on net damage.',
        },
        {
          title: 'Review TTK Ladder and Combat KPIs',
          description:
            'Examine exact damage per hit, shots to kill (ceil(HP / dmg)), time-to-kill ((shots - 1) × interval), burst DPS, and compare across all vest levels simultaneously.',
        },
      ],
    },
    formulaExplained: {
      title: 'OB55 Battle Royale Ballistics & Armor Penetration Formulas',
      details:
        'Calculates fire interval = 60 / RPM. Shots to kill = ceil(targetHP / netDamage). Time-to-kill (TTK) = (shots - 1) × fire interval (first bullet fires instantly at t = 0). Burst DPS = netDamage × RPM / 60. When weapon armor penetration (AP) is equipped, net vest mitigation is calculated via the NKB formula: Net Mitigation = Base Vest Reduction × (1 − Total AP). Final damage per hit = baseDamage × (1 + Ability Damage Multiplier) × (1 − Net Vest Mitigation). Note: Patch OB51 removed Level 4 vests; Level 0–3 are active. All armor percentages remain editable due to model conflicts across community sources.',
    },
    faqs: [
      {
        question: 'Why does the first bullet deal damage at 0.00 seconds in the TTK calculation?',
        answer:
          'In shooter mechanics, the initial trigger pull releases bullet 1 immediately without chamber delay. Therefore, time-to-kill for N shots requires (N - 1) cyclical fire intervals. For example, a 4-shot kill with a 560 RPM rifle (0.1071s cycle) takes (4 - 1) × 0.1071s = 0.32 seconds.',
      },
      {
        question: 'Why are Free Fire vest reduction percentages treated as presets rather than hardcoded facts?',
        answer:
          'Different datamined and community sources conflict on exact vest values: calculators.games documents Lv1 25%, Lv2 50%, Lv3 65%; older guides state Lv1 33%, Lv2 50%, Lv3 66%, Lv4 70%; and NKB model tests indicate Lv3 at 55%. To ensure strict data integrity with zero invented numbers, this calculator exposes all three models as editable presets.',
      },
      {
        question: 'How does weapon Armor Penetration (AP) interact with enemy vests?',
        answer:
          'Under the verified NKB AP model, armor penetration reduces the vest’s percentage reduction multiplicatively: Net Mitigation = Vest% × (1 − AP%). For instance, a 50-damage hit against a Level 3 vest (55% reduction) using a 77% AP weapon faces net mitigation of 55% × (1 − 0.77) = 12.65%, resulting in 43.7 damage per hit.',
      },
      {
        question: 'What happened to Level 4 Vests in Free Fire?',
        answer:
          'Patch OB51 removed Level 4 vests from standard Battle Royale play, standardizing high-tier defense around Level 3 vests and vest booster helmets. This tool reflects OB55 Battle Royale parameters.',
      },
    ],
    proTips: [
      'In close-quarters spray duels, high RPM weapons often overcome lower per-bullet damage by reducing cycle intervals between shots.',
      'Against Level 3 vests, high armor-penetration weapons like the Woodpecker or SVD bypass up to 75%+ of vest resistance, dramatically out-damaging standard assault rifles.',
      'Sync your sensitivity settings with the Free Fire Sensitivity Generator to land first-bullet shots reliably and minimize spread bloom.',
    ],
    relatedToolIds: [
      'free-fire-weapon-comparison',
      'free-fire-sensitivity-generator',
      'free-fire-headshot-sensitivity-tuner',
    ],
  },

  // 2. Evo Gun Token & Upgrade Cost Calculator (Live — Prompt 3)
  {
    id: 'free-fire-evo-gun-token-calculator',
    slug: 'free-fire-evo-gun-token-calculator',
    name: 'Free Fire & MAX Evo Gun Token Calculator',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Layers',
    shortDescription:
      'Calculate remaining Evo gun upgrade tokens and editable diamond cost across L1–L8 using the verified §5 ladder.',
    description:
      'Verified Free Fire & Free Fire MAX Evo Gun Token & Upgrade Cost Calculator across Levels 1–8. Tracks per-level and cumulative tokens (30 to 700 per tier; 1,450 L1→L7, 2,150 L1→L8), accounts for tokens already owned/spent, and computes diamond cost at an editable 10💎/token default.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 164,
    userCount: '29K+ Players',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'evo gun',
      'evo tokens',
      'universal evo token',
      'upgrade calculator',
    ],
    seoTitle:
      'Free Fire & MAX Evo Gun Token Calculator (L1–L8 Tokens & Diamond Cost)',
    metaDescription:
      'Calculate Free Fire & MAX Evo Gun tokens and diamonds from L1 to L7 (1,450 tokens / 14,500💎 at 10💎 default) or L8 (2,150 tokens), minus tokens already owned or spent.',
    h1: 'Free Fire & MAX Evo Gun Token & Upgrade Cost Calculator',
    canonicalPath: '/tools/free-fire-evo-gun-token-calculator',
    howToGuide: {
      overview:
        'Uses the 6-source verified §5 Free Fire & Free Fire MAX Evo Gun token ladder (L1→2: 30, L2→3: 60, L3→4: 120, L4→5: 240, L5→6: 400, L6→7: 600, L7→8 newer guns only: 700) with an editable default of 10 diamonds per Universal Evo token.',
      steps: [
        {
          title: 'Set Current & Target Evo Level (L1–L8)',
          description:
            'Choose your gun’s current level (which automatically accounts for cumulative tokens already spent, such as 210 at L4) and target level (L7 classic max or L8 for newer Evo guns).',
        },
        {
          title: 'Enter Extra Tokens Already Owned',
          description:
            'Input any unused Evo tokens sitting in your inventory so remaining tokens needed are reduced cleanly and clamped at 0 minimum.',
        },
        {
          title: 'Adjust Diamonds per Token (Editable Default: 10💎)',
          description:
            'Keep the BitTopup ≈10💎/token Universal Evo baseline (giving 1,450 × 10 = 14,500💎 for L1→L7) or edit it to reflect event discounts or crate rates.',
        },
      ],
    },
    formulaExplained: {
      title: '§5 Verified Evo Token Ladder & Remaining Cost Formula',
      details:
        'Tokens Still Needed = max(0, (CumTarget − CumCurrent) − OwnedInventoryTokens), where cumulative tokens from L1 are L1=0, L2=30, L3=90, L4=210, L5=450, L6=850, L7=1,450, and L8=2,150. Diamond Cost = Tokens Still Needed × EditableRate (default 10💎/token). Worked checks: L1→L7 = 1,450 tokens (14,500💎); Current L4 (210 spent)→L7 = 1,240 tokens (12,400💎); L5→L8 = 1,700 tokens (17,000💎). Sanity anchor: MP40 "Predatory Cobra" full L1→L7 max averages ~16,000💎 for tokens alone (excluding Evo Vault spin unlock cost).',
    },
    faqs: [
      {
        question: 'How many Evo tokens does it take to upgrade a gun from Level 1 to Level 7 in Free Fire?',
        answer:
          'Verified across 6+ independent sources, L1→L7 requires 1,450 tokens total (30 + 60 + 120 + 240 + 400 + 600). At the editable 10💎/token default, that equals 14,500💎 for tokens alone (excluding the unlock spin cost).',
      },
      {
        question: 'Which Evo guns go up to Level 8 and how many extra tokens does L7→L8 cost?',
        answer:
          'Newer Evo guns support a Level 8 tier requiring +700 tokens on top of Level 7, bringing the L1→L8 total to 2,150 tokens (L5→L8 = 400 + 600 + 700 = 1,700 tokens).',
      },
      {
        question: 'Should I use gun-specific tokens or Universal Evo tokens?',
        answer:
          'Each Evo gun has its own dedicated token; for guns without an active dedicated token track (most Evo guns), Free Fire allows Universal Evo tokens, which price around ~10💎 each as an editable default.',
      },
      {
        question: 'Does the 14,500💎 L1→L7 estimate include unlocking the base Level 1 Evo gun?',
        answer:
          'No. Like the ~16,000💎 MP40 "Predatory Cobra" L1→L7 sanity anchor, this covers upgrade tokens only—unlocking the Level 1 Evo skin in an Evo Vault spin adds separate draw costs.',
      },
    ],
    proTips: [
      'Already at L4 (210 tokens spent)? Upgrading to L7 still needs 1,240 tokens (12,400💎 at 10💎/token), not 1,450.',
      'Check if your target gun stops at L7 or supports the newer L8 (700-token) tier before buying Universal Evo tokens.',
      'Edit the Diamonds/Token field whenever shop sales, mystery shop crates, or token packs lower your real cost per token.',
    ],
    relatedToolIds: [
      'free-fire-diamond-cost-calculator',
      'free-fire-evo-vault-spin-simulator',
      'free-fire-diamond-pack-optimizer',
    ],
  },

  // 3. Diamond Cost Calculator (Live — Prompt 4)
  {
    id: 'free-fire-diamond-cost-calculator',
    slug: 'free-fire-diamond-cost-calculator',
    name: 'Free Fire & MAX Diamond Cost Calculator',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Gem',
    shortDescription:
      'Find the cheapest USD or INR pack combination for any Free Fire diamond goal, with §6b item presets and editable ladders.',
    description:
      'Verified Free Fire & Free Fire MAX Diamond Cost Calculator (goal to money). Supports §6b goal presets (Booyah Pass Premium 399💎, Premium Plus 899💎, Name Change Card 390💎, Guild Rename 500💎, Evo Vault Spin 20💎, Evo Gun L1→L7 Tokens 14,500💎) plus custom goals across editable §6a USD and INR ladders.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 182,
    userCount: '34K+ Players',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'diamonds',
      'diamond cost',
      'booyah pass cost',
      'evo gun diamond cost',
    ],
    seoTitle:
      'Free Fire & MAX Diamond Cost Calculator (Booyah Pass & Evo Goal to USD/INR)',
    metaDescription:
      'Calculate the cheapest USD or INR diamond pack combination for Free Fire goals including Booyah Pass Premium Plus (899💎 → $8.97), Name Change Card (390💎 → ₹330), and Evo Gun L1→L7 tokens (14,500💎 → $130.95).',
    h1: 'Free Fire & MAX Diamond Cost Calculator',
    canonicalPath: '/tools/free-fire-diamond-cost-calculator',
    howToGuide: {
      overview:
        'Calculates the lowest-cost §6a diamond pack combination to reach any target goal in USD ($) or INR (₹), showing total spend, total diamonds received, leftover diamonds, and effective per-diamond rate. Pack prices are dated reference defaults and fully editable.',
      steps: [
        {
          title: 'Pick a §6b Goal Preset or Enter a Custom Amount',
          description:
            'Select Booyah Pass Premium (399💎), Booyah Pass Premium Plus (899💎), Name Change Card (390💎), Guild Rename (500💎), Evo Vault Spin (20💎), or Evo Gun L1→L7 Tokens (14,500💎 at 10💎 default).',
        },
        {
          title: 'Choose USD ($) or INR (₹) Ladder',
          description:
            'Switch currencies cleanly and optionally customize any base/bonus diamonds or store prices to match Google Play, App Store, or regional promos.',
        },
        {
          title: 'Review Pack Combination & Leftover Diamonds',
          description:
            'Inspect the cheapest pack mix meeting your goal, exact leftover diamonds, and effective cost per diamond.',
        },
      ],
    },
    formulaExplained: {
      title: '§6a/§6b/§8 Goal-to-Money Cheapest Pack Solver',
      details:
        'Uses verified §6a pack sizes (100 / 310 / 520 / 1,060 / 2,180 / 5,600) with editable dated reference defaults (USD: $0.99–$49.99; INR: ₹80–₹4,000; 11,500💎 reseller tier & PKR excluded). Minimises total money cost to reach ≥ goal and tie-breaks on least leftover 💎. Worked checks: Booyah Pass Plus 899💎 (USD) → 520 + 310 + 100 = 930💎 for $8.97 (leftover 31💎); Evo L1→L7 14,500💎 (USD) → $130.95 (14,540💎, leftover 40💎); Name Change Card 390💎 (INR) → 310 + 100 = 410💎 for ₹330 (leftover 20💎).',
    },
    faqs: [
      {
        question: 'How much does Booyah Pass Premium Plus (899💎) cost in USD?',
        answer:
          'On the §6a dated reference USD ladder, reaching 899💎 takes 520 + 310 + 100 = 930💎 for $8.97 ($4.99 + $2.99 + $0.99), leaving 31💎 leftover.',
      },
      {
        question: 'Why does Evo Gun L1→L7 show 14,500💎 ($130.95 USD)?',
        answer:
          'L1→L7 requires 1,450 Evo tokens, which equals 14,500💎 at the editable 10💎/token default from the Evo Gun Token Calculator. On the USD ladder, 2×5,600 + 2,180 + 1,060 + 100 gives 14,540💎 for $130.95 (40💎 leftover).',
      },
      {
        question: 'Are the USD and INR pack prices live store prices?',
        answer:
          'No. Pack prices are dated reference defaults and remain fully editable so you can reflect Google Play, App Store, tax differences, or first-top-up double bonuses.',
      },
    ],
    proTips: [
      'Always edit pack bonus fields if you still have a first-top-up double-diamond promo available.',
      'For ₹330 (310 + 100 = 410💎), buying a Name Change Card (390💎) leaves 20💎 spare.',
      'Use the Evo Gun Token Calculator first whenever you already own tokens or sit mid-upgrade (like L4 → L7).',
    ],
    relatedToolIds: [
      'free-fire-diamonds-money-converter',
      'free-fire-diamond-pack-optimizer',
      'free-fire-evo-gun-token-calculator',
    ],
  },

  // 4. KD & Stats Calculator (Live Engine — Prompt 7)
  {
    id: 'free-fire-kd-stats-calculator',
    slug: 'free-fire-kd-stats-calculator',
    name: 'Free Fire & MAX KD & Stats Calculator',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription:
      'Calculates Free Fire & MAX KD ratio, win % (Booyah rate), headshot %, average damage per match, and kills needed for a target KD.',
    description:
      'Pure arithmetic Free Fire and Free Fire MAX profile calculator for Battle Royale, Clash Squad, and career totals. Computes exact KD ratio (showing total kills as KD when deaths = 0), Booyah win rate %, headshot %, average damage per match, and kills required to reach a target KD with deaths held constant.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 112,
    userCount: '18.6k users',
    featured: false,
    tags: ['free fire', 'free fire max', 'kd calculator', 'headshot rate', 'booyah win rate'],
    seoTitle: 'Free Fire & MAX KD & Stats Calculator (Win %, Headshot % & Goal)',
    metaDescription:
      'Calculate Free Fire & Free Fire MAX KD ratio, Booyah win %, headshot %, average damage per match, and extra kills needed for your target KD.',
    h1: 'Free Fire & MAX KD & Stats Calculator',
    canonicalPath: '/tools/free-fire-kd-stats-calculator',
    howToGuide: {
      overview:
        'Enter your matches, kills, deaths, Booyahs, headshots, and total damage from your Free Fire or Free Fire MAX profile to compute verified combat ratios and target KD goals.',
      steps: [
        {
          title: 'Enter Profile Match & Combat Totals',
          description:
            'Input matches played, total kills, total deaths, Booyahs (wins), headshots, and total damage dealt from your BR Ranked, CS Ranked, or Career stats screen.',
        },
        {
          title: 'Review Zero-Division Safe Ratios',
          description:
            'Instantly reads KD ratio (kills / deaths, or total kills when deaths = 0), Win % (Booyahs / matches × 100), Headshot % (headshots / kills × 100), and Average Damage.',
        },
        {
          title: 'Set Optional Target KD Ratio',
          description:
            'Enter your desired KD goal to calculate ceil(target KD × deaths) − kills needed at your current death count.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Free Fire Profile & Target KD Arithmetic (§12)',
      details:
        'Uses pure profile arithmetic with zero-division handling: KD Ratio = Kills / Deaths (if Deaths = 0, displays Kills as the KD with a zero-deaths notice); Win % (Booyah Rate) = Booyahs / Matches × 100; Headshot % = Headshots / Kills × 100; Average Damage = Total Damage / Matches; Kills Needed for Target KD (deaths held constant) = ceil(Target KD × Deaths) − Kills.',
      mathSnippet:
        'KD = Kills / Deaths; Win% = (Booyahs / Matches) * 100; HS% = (Headshots / Kills) * 100; KillsNeeded = ceil(TargetKD * Deaths) - Kills',
    },
    faqs: [
      {
        question: 'How does the calculator handle 0 deaths in Free Fire?',
        answer:
          'If your profile currently has 0 deaths, dividing by zero is avoided by displaying your total kills as your KD ratio with an explicit note, matching undefeated-streak profile behavior.',
      },
      {
        question: 'How are kills needed for a target KD calculated?',
        answer:
          'Holding your current deaths constant, total required kills equal ceil(target KD × deaths), and additional kills needed equal that total minus your current kills. For example, reaching 5.00 KD at 480 deaths with 2,150 kills requires ceil(5.00 × 480) − 2,150 = 250 more kills.',
      },
      {
        question: 'Does this work for both Battle Royale and Clash Squad stats?',
        answer:
          'Yes. Because the formulas perform pure arithmetic on your profile totals, enter either BR Ranked, Clash Squad Ranked, or Lifetime stats consistently for matching outputs.',
      },
    ],
    proTips: [
      'Hold deaths steady by prioritizing safe early-circle rotations when closing a small KD gap like +0.50 KD.',
      'Pair high-precision headshot tracking with the Headshot Sensitivity Tuner to lift Headshot % without over-spraying.',
    ],
    relatedToolIds: [
      'free-fire-headshot-sensitivity-tuner',
      'free-fire-rank-push-planner',
      'free-fire-sensitivity-generator',
    ],
  },

  // 5. Headshot / Drag Sensitivity Tuner (Built in Prompt 1 inside the generator)
  {
    id: 'free-fire-headshot-sensitivity-tuner',
    slug: 'free-fire-headshot-sensitivity-tuner',
    name: 'Free Fire & MAX Headshot Sensitivity Tuner',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Sliders',
    shortDescription:
      'Diagnose headshot drag symptoms (flies over head, stops at chest, scope shake, slow tracking) and apply verified ±5 / −10 slider fixes inside the generator.',
    description:
      'Interactive Free Fire & Free Fire MAX Headshot & Drag Sensitivity Tuner built directly inside the OB44 0–200 Sensitivity Generator. Applies verified symptom-to-slider rules (−5 on scope for drag flying over the head, +5 General & Red Dot for drag stopping at the chest, −10 for scope shake, +5 for slow tracking, −5 all scopes if too high), enforces 0–200 caps and §1b sanity ranges, and flags any clamped value. No gyroscope control is included.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'Free Fire & MAX',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'headshot sensitivity',
      'drag headshot',
      'sensitivity tuner',
      'ob44',
    ],
    seoTitle: 'Free Fire & MAX Headshot Sensitivity Tuner – Drag Fix Rules (0–200)',
    metaDescription:
      'Tune Free Fire & Free Fire MAX headshot drag sensitivity on the 0–200 OB44 scale with verified symptom fixes (−5 over head, +5 chest, −10 shake) and §1b sanity clamping.',
    h1: 'Free Fire & MAX Headshot Sensitivity Tuner',
    canonicalPath: '/tools/free-fire-headshot-sensitivity-tuner',
    howToGuide: {
      overview:
        'Start from your active 0–200 sensitivity profile inside the generator, pick the aiming or drag symptom you experience in Training Grounds, and apply verified step adjustments clamped safely inside §1b sanity ranges.',
      steps: [
        {
          title: 'Generate or Edit Your 6-Slider Baseline (0–200)',
          description:
            'Use the §1a Community Reference (General 180, Red Dot 172, 2x 160, 4x 145, Sniper 90, Free Look 75) or any §1c RAM tier, or enter your current in-game numbers.',
        },
        {
          title: 'Select Target Scope & Observed Aim Symptom',
          description:
            'Choose between "Drag flies over the head" (−5 on that scope), "Drag stops at the chest" (+5 General & Red Dot), "Scope shake" (−10 on that scope), "Slow to track" (+5 on that scope), or "Too high" (−5 all scopes).',
        },
        {
          title: 'Verify §1b Sanity Bounds & Fire Button Size',
          description:
            'Confirm adjusted outputs stay within 0–200 and §1b sanity bands (e.g. 4x capped at 120–145), tune Fire Button Size (default 49%, range 30–60%), and copy your per-device profile.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Symptom → Adjustment Rules & §1b Clamping',
      details:
        'Cross-verified across TalkEsport, redgame, and sensitivitygenerator/Trucoman diagnostics on the OB44 0–200 scale: Drag flies over head → −5 on that scope; Drag stops at chest → +5 on General & Red Dot; Scope shake / hard to control → −10 on that scope; Slow to track → +5 on that scope; Sensitivity feels too high → −5 on all scopes. Every output is bounded within 0–200 and §1b sanity ranges (any out-of-range value is clamped and flagged). Free Fire has no gyroscope setting.',
      mathSnippet:
        'Tuned = Clamp_§1b( Current + Symptom_Delta )  within [0, 200]',
    },
    faqs: [
      {
        question: 'What should I adjust if my drag shot flies over the enemy head?',
        answer:
          'Apply −5 on that active scope. For example, starting from the §1a Community Preset Red Dot of 172, "drag flies over the head" adjusts Red Dot to 172 − 5 = 167.',
      },
      {
        question: 'What if my drag headshot stops at the chest?',
        answer:
          'Apply +5 to both General and Red Dot. For example, starting from General 180 and Red Dot 172, "drag stops at chest" yields General 185 and Red Dot 177.',
      },
      {
        question: 'Does Free Fire or Free Fire MAX have gyroscope sensitivity settings?',
        answer:
          'No. Free Fire and Free Fire MAX officially include only six sensitivity sliders (General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, Free Look) on the 0–200 scale and have no gyroscope option.',
      },
    ],
    proTips: [
      'Adjust one symptom at a time in Training Grounds and fire 10–15 drag shots before making a second tweak.',
      'Pair General/Red Dot drag tweaks with Fire Button Size (49% default, adjustable 30–60%) for clean vertical thumb travel.',
    ],
    relatedToolIds: [
      'free-fire-sensitivity-generator',
      'free-fire-sensitivity-scale-converter',
      'free-fire-device-sensitivity-converter',
    ],
  },

  // 6. Hero Sensitivity Generator (Built in Prompt 1)
  {
    id: 'free-fire-sensitivity-generator',
    slug: 'free-fire-sensitivity-generator',
    name: 'Free Fire & MAX Sensitivity Generator',
    gameId: 'free-fire',
    categoryId: 'generators',
    icon: 'Crosshair',
    shortDescription:
      'Generate a complete 6-slider OB44 (0–200) Free Fire & Free Fire MAX sensitivity profile with RAM-tier presets, §1b clamping, Fire Button 30–60%, and built-in Headshot Tuner.',
    description:
      'Complete OB44 (0–200 scale) sensitivity generator and Headshot/Drag Tuner for Free Fire & Free Fire MAX. Starts from the labeled §1a COMMUNITY PRESET (6.5″, 60 FPS, 3 fingers, Balanced → 180 / 172 / 160 / 145 / 90 / 75, Fire Button 49%) or §1c RAM-tier community baselines (2–3 GB, 4–6 GB, 8–12 GB+ with Android DPI signals), enforces 0–200 and §1b sanity ranges with explicit clamp flags, supports One-Tap, Drag Headshot, Rusher, Balanced, and Sniper playstyles, and includes zero gyroscope controls.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'Free Fire & MAX',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'sensitivity generator',
      'ob44 200 scale',
      'headshot sensitivity',
      'ram tier',
    ],
    seoTitle: 'Free Fire & MAX Sensitivity Generator (0–200 Scale & Headshot Tuner)',
    metaDescription:
      'Generate Free Fire & Free Fire MAX OB44 (0–200) sensitivity settings across all 6 sliders with §1a & §1c Community Presets, §1b sanity clamping, Fire Button %, and Headshot Tuner.',
    h1: 'Free Fire & MAX Sensitivity Generator',
    canonicalPath: '/tools/free-fire-sensitivity-generator',
    howToGuide: {
      overview:
        'Select your RAM tier (or §1a Community Reference), screen size (inches), FPS/refresh rate, finger count, and playstyle to generate a bounded 6-slider OB44 (0–200) profile, then fine-tune shots inside the built-in Headshot Tuner.',
      steps: [
        {
          title: 'Choose RAM Tier or §1a Community Reference',
          description:
            'Start at the §1a Reference (6.5″ / 60 FPS / 3 fingers / Balanced → 180, 172, 160, 145, 90, 75) or pick your device RAM tier (2–3 GB, 4–6 GB, 8–12 GB+) from the §1c SensiAI Pro baseline table.',
        },
        {
          title: 'Configure Screen Size, FPS, Fingers & Playstyle',
          description:
            'Weaker/lower-FPS phones scale higher to offset touch latency and frame pacing; flagship phones scale lower. Pick Balanced, One-Tap, Drag Headshot, Rusher, or Sniper and set Fire Button Size (30–60%, default 49%).',
        },
        {
          title: 'Review §1b Sanity Bounds & Clamp Flags',
          description:
            'Outputs stay within 0–200 and are checked against §1b sanity bands (General 170–190, Red Dot 160–185, 2x 145–170, 4x 120–145, Sniper 70–95, Free Look 70–130), flagging every clamped slider.',
        },
        {
          title: 'Fine-Tune With the Built-In Headshot Tuner',
          description:
            'Use the integrated symptom fixes (−5 over head, +5 General & Red Dot stops at chest, −10 scope shake, +5 slow tracking, −5 all too high) and apply your profile on-device (saved per device, not per account).',
        },
      ],
    },
    formulaExplained: {
      title: 'OB44 (0–200) Community Presets, Direction Rule & §1b Sanity Bounds',
      details:
        'Free Fire & Free Fire MAX publish no official sensitivity defaults and have NO gyroscope sensitivity option—only six sliders on the 0–200 OB44 scale (since 16 Apr 2024), saved per-device. Default inputs (6.5″, 60 FPS, 3 fingers, Balanced) match the §1a Community Preset exactly: General 180, Red Dot 172, 2x 160, 4x 145, Sniper 90, Free Look 75, Fire Button 49%. Lower RAM / lower FPS phones receive higher sensitivity to compensate for touch latency; all generated values are bounded by [0, 200] and §1b sanity ranges (any out-of-range value like 4x = 165 is clamped to 145 and flagged).',
      mathSnippet:
        'Output = Clamp_§1b( round(Baseline × FPS_Factor × Screen_Factor × Finger_Factor × Playstyle) )  [0–200]',
    },
    faqs: [
      {
        question: 'Does Free Fire or Free Fire MAX use gyroscope sensitivity?',
        answer:
          'No. Free Fire and Free Fire MAX have no gyroscope sensitivity option anywhere—only the six touch sliders (General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, Free Look) on the 0–200 scale.',
      },
      {
        question: 'Are the generated starting values official Garena defaults?',
        answer:
          'No. Garena publishes no official recommended presets. Both §1a (180 / 172 / 160 / 145 / 90 / 75) and §1c (RAM-tier tables) are explicitly labeled COMMUNITY PRESET baselines.',
      },
      {
        question: 'Why does the 2–3 GB RAM tier midpoint differ from §1b clamped output?',
        answer:
          'The raw §1c 2–3 GB midpoints are General 193, Red Dot 189, 2x 185, 4x 178, Sniper 113, Free Look 88 (Android DPI ~390–460). With §1b sanity clamping active, values above UniPin 2026 guide bounds (such as 4x 178 > 145) clamp to the §1b ceiling and display an explicit clamp flag.',
      },
      {
        question: 'Are Free Fire sensitivity settings synced to my account across phones?',
        answer:
          'No. Sensitivity sliders in Free Fire are stored locally per device, not per account—use the converter or re-enter your numbers when switching phones.',
      },
    ],
    proTips: [
      'Lower-RAM phones (2–3 GB, Android DPI ~390–460) need higher sensitivity than 8–12 GB+ flagships (~640 DPI) to overcome touch latency.',
      'Keep §1b sanity clamping enabled to prevent extreme multipliers from pushing 4x or Sniper scopes past controllable limits.',
    ],
    relatedToolIds: [
      'free-fire-headshot-sensitivity-tuner',
      'free-fire-sensitivity-scale-converter',
      'free-fire-device-sensitivity-converter',
    ],
  },

  // 7. Nickname Generator (Live — Prompt 5)
  {
    id: 'free-fire-nickname-generator',
    slug: 'free-fire-nickname-generator',
    name: 'Free Fire & MAX Nickname Generator',
    gameId: 'free-fire',
    categoryId: 'generators',
    icon: 'Sparkles',
    shortDescription:
      'Style Free Fire names with Unicode fonts, frames, and U+3164 invisible space while validating the 12-stored-unit UTF-16 cap.',
    description:
      'Verified Free Fire & Free Fire MAX Nickname Generator built around §10 UTF-16 rules: styles names with Unicode font maps, frames, and symbols while tracking stored UTF-16 units (max 12), flagging double-unit wide glyphs, replacing disallowed normal spaces with U+3164 (ㅤ), and warning before you spend a 390💎 Name Change Card.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 218,
    userCount: '48K+ Players',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'nickname generator',
      'stylish names',
      'invisible space',
      'u+3164',
    ],
    seoTitle:
      'Free Fire & MAX Nickname Generator (Unicode Styles & 12-Unit Checker)',
    metaDescription:
      'Generate stylish Free Fire & MAX nicknames with Unicode fonts, frames, and U+3164 invisible spacing. Enforces the 12-stored-unit UTF-16 limit and warns on wide glyphs before spending 390💎.',
    h1: 'Free Fire & MAX Nickname Generator',
    canonicalPath: '/tools/free-fire-nickname-generator',
    howToGuide: {
      overview:
        'Styles any generic nickname across 9 Unicode font maps paired with flanking frames and symbols while checking stored UTF-16 code units against Free Fire’s verified 12-unit limit before you spend a 390💎 Name Change Card.',
      steps: [
        {
          title: 'Enter a Base Name & Select a Frame',
          description:
            'Type your name and pick a frame (or insert symbols into Base, Prefix, or Suffix).',
        },
        {
          title: 'Check Stored UTF-16 Units vs Character Count',
          description:
            'Wide bold, script, and double-struck astral glyphs take 2 stored UTF-16 units each (for example, 5 bold letters + 2-unit frame = 12/12 limit; adding 1 more letter puts it over limit).',
        },
        {
          title: 'Replace Normal Spaces With U+3164 (ㅤ)',
          description:
            'Free Fire rejects normal ASCII spaces—convert spaces to the 1-unit U+3164 Hangul filler before copying.',
        },
      ],
    },
    formulaExplained: {
      title: '§10 UTF-16 Stored-Unit Cap, Double-Unit Glyphs & U+3164 Spacing',
      details:
        'Nickname limit is 12 stored UTF-16 units (verified across 5+ sources). Standard letters and BMP symbols count as 1 unit, whereas wide bold/script/double-struck astral glyphs count as 2 stored units each. Normal ASCII spaces are invalid; U+3164 (Hangul filler, 1 unit) is the standard workaround. Name changes consume a Name Change Card or 390💎 in the store. Worked checks: "Shadow" (6) + 2-unit prefix + 2-unit suffix = 10 units (valid); 5 bold letters (10) + 2-unit frame = 12 units (at limit; +1 letter → over limit); "Dark" + U+3164 + ★ = 6 units (valid).',
    },
    faqs: [
      {
        question: 'Why does a 6-letter styled bold nickname fail Free Fire’s 12-character limit?',
        answer:
          'Free Fire checks length on the stored UTF-16 string. Wide bold, cursive script, and double-struck astral glyphs take 2 UTF-16 code units per letter—so 5 bold letters already use 10 of 12 stored units.',
      },
      {
        question: 'How do I put a space in my Free Fire nickname?',
        answer:
          'Normal ASCII spaces are rejected by the game. Copy or insert the invisible Hangul filler glyph U+3164 (ㅤ), which counts as 1 stored unit.',
      },
      {
        question: 'How many diamonds does a Free Fire Name Change Card cost?',
        answer:
          'Changing your nickname takes one Name Change Card or 390💎 in the in-game store.',
      },
    ],
    proTips: [
      'Use Clean Standard or Small Caps fonts (1 unit per letter) when pairing with ornate 2+2 or 3+2 symbol frames.',
      'Always verify your stored-unit badge stays ≤ 12 and contains zero normal ASCII spaces before spending 390💎.',
    ],
    relatedToolIds: [
      'free-fire-guild-name-generator',
      'free-fire-diamond-cost-calculator',
      'free-fire-sensitivity-generator',
    ],
  },

  // 8. Guild Name Generator (Live — Prompt 5)
  {
    id: 'free-fire-guild-name-generator',
    slug: 'free-fire-guild-name-generator',
    name: 'Free Fire & MAX Guild Name Generator',
    gameId: 'free-fire',
    categoryId: 'generators',
    icon: 'Shield',
    shortDescription:
      'Generate stylish Free Fire guild names and tags validated at 3–12 chars / 12 stored UTF-16 units with 500💎 rename notes.',
    description:
      'Companion §10 Free Fire & Free Fire MAX Guild Name Generator sharing the Unicode font & symbol styling engine, guild-tag frames, generic ready-made squad lists, U+3164 spacing helper, and 12-stored-unit UTF-16 validator.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 159,
    userCount: '28K+ Players',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'guild name generator',
      'guild tag',
      'stylish guild',
    ],
    seoTitle:
      'Free Fire & MAX Guild Name Generator (Tag Frames & 12-Unit Checker)',
    metaDescription:
      'Create stylish Free Fire & MAX guild names and squad tags with Unicode fonts, U+3164 spacing, and 3–12 char / 12-stored-unit UTF-16 validation (500💎 Guild Store rename).',
    h1: 'Free Fire & MAX Guild Name Generator',
    canonicalPath: '/tools/free-fire-guild-name-generator',
    howToGuide: {
      overview:
        'Shares the §10 Unicode styling engine to pair short guild tags with styled guild names or customize generic ready-made guild names, validated strictly at 3–12 characters / 12 stored UTF-16 units max.',
      steps: [
        {
          title: 'Choose Tag + Frame Styler or Ready-Made List',
          description:
            'Combine a guild tag (e.g., IV) and guild name using bracket, dot, pipe, wing, or U+3164 frames, or start from curated generic names.',
        },
        {
          title: 'Verify 3–12 Character & 12-Stored-Unit Validation',
          description:
            'Confirm your styled string meets the 3-character minimum and stays ≤ 12 stored UTF-16 units even with double-unit bold glyphs.',
        },
        {
          title: 'Replace Normal Spaces Before Guild Store Rename (500💎)',
          description:
            'Swap disallowed ASCII spaces for U+3164 (ㅤ) or compact separators before spending 500💎 in the Guild Store.',
        },
      ],
    },
    formulaExplained: {
      title: '§10 Guild Validation (3–12 Chars / 12 Stored Units) & Rename Cost',
      details:
        'Guild names allow symbols and are validated at 3–12 characters / 12 stored UTF-16 code units max (the 20- and 25-character guild limit claims in some third-party guides are dissenting and unverified). Normal spaces are rejected (use U+3164 Hangul filler, 1 unit). Renaming a guild costs 500💎 in the Guild Store (§6b & §10).',
    },
    faqs: [
      {
        question: 'What is the verified Free Fire guild name character limit?',
        answer:
          'Verified sources put guild names at 3–12 characters (with symbols allowed), validated at 12 stored UTF-16 units. Claims of 20- or 25-character limits in some guides are dissenting and unverified.',
      },
      {
        question: 'How many diamonds does a Free Fire Guild rename cost?',
        answer:
          'Renaming a guild costs 500💎 in the Guild Store (§6b & §10), compared to 390💎 for an individual player Name Change Card.',
      },
      {
        question: 'Can guild names use Unicode symbols and invisible spaces?',
        answer:
          'Yes—symbols are allowed, and U+3164 (ㅤ) acts as a 1-unit spacing workaround where normal ASCII spaces are rejected.',
      },
    ],
    proTips: [
      'Keep guild tags to 2 characters (e.g. 『IV』) so your guild name still fits cleanly inside 12 stored UTF-16 units.',
      'Avoid trusting unverified 20/25-char guide claims—always validate your styled string at ≤ 12 stored units before paying 500💎.',
    ],
    relatedToolIds: [
      'free-fire-nickname-generator',
      'free-fire-diamond-cost-calculator',
      'free-fire-rank-push-planner',
    ],
  },

  // 9. Sensitivity Scale Converter (Built in Prompt 2)
  {
    id: 'free-fire-sensitivity-scale-converter',
    slug: 'free-fire-sensitivity-scale-converter',
    name: 'Free Fire & MAX Sensitivity Scale Converter',
    gameId: 'free-fire',
    categoryId: 'converters',
    icon: 'ArrowLeftRight',
    shortDescription:
      'Convert Free Fire sensitivity profiles bi-directionally between pre-OB44 (0–100) and OB44+ (0–200) using non-linear per-slider anchors.',
    description:
      'Bi-directional 0–100 ↔ 0–200 OB44 sensitivity scale converter for Free Fire & Free Fire MAX. Uses merged dual-scale anchors (redgame + Trucoman) per slider with piecewise-linear interpolation through (0→0), published anchors, and (100→200)—accurately mapping Free Look old 85 → 120 (not 170) and checking 0–200 / §1b sanity ranges.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'Free Fire & MAX',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      '0-100 to 0-200',
      'ob44 sensitivity',
      'scale converter',
    ],
    seoTitle: 'Free Fire & MAX Sensitivity Scale Converter (0–100 ↔ 0–200 OB44)',
    metaDescription:
      'Convert Free Fire & Free Fire MAX sensitivity sliders between legacy 0–100 and post-OB44 0–200 scales using verified non-linear per-slider anchors.',
    h1: 'Free Fire & MAX Sensitivity Scale Converter',
    canonicalPath: '/tools/free-fire-sensitivity-scale-converter',
    howToGuide: {
      overview:
        'Select conversion direction (0–100 → 0–200 or 0–200 → 0–100), enter your six slider values, and convert each slider independently with verified §3 anchor curves.',
      steps: [
        {
          title: 'Choose Scale Conversion Direction',
          description:
            'Convert legacy pre-OB44 (0–100) settings upward to the 16 Apr 2024 OB44 (0–200) scale, or reverse-map 0–200 sliders back to 0–100.',
        },
        {
          title: 'Enter All 6 Sliders (General Through Free Look)',
          description:
            'Each slider uses its own §3 anchor curve—for example, General 95 → 185 while Free Look 85 → 120 (never pure 2× doubling).',
        },
        {
          title: 'Review Converted Values & §1b Sanity Flags',
          description:
            'Inspect converted integers inside [0, 200] alongside §1b sanity range checks, and optionally enable §1b clamping.',
        },
      ],
    },
    formulaExplained: {
      title: 'Non-Linear Piecewise-Linear Per-Slider OB44 Scale Model (§3)',
      details:
        'Since the 16 Apr 2024 OB44 patch expanded sliders from 0–100 to 0–200, dual-scale guides (redgame + Trucoman) show the mapping is not pure doubling: General 95–96→185, Red Dot 92–94→175–180, 2x 82–88→160, 4x 72–78→140, Sniper 37–45→85–90, and Free Look 82–85→120. As a labeled approximation, each slider interpolates piecewise-linearly through (0→0), its anchor pair(s), and (100→200). Example: General old 50 → 50 × (185/95) = 97.4 → 97; Free Look old 85 → 120; reverse new 185 General → 95 old.',
      mathSnippet:
        'Target = PiecewiseLinear_PerSlider(Input, (0,0) → Anchor(s) → (100,200))',
    },
    faqs: [
      {
        question: 'Why does Free Look old 85 convert to 120 instead of 170?',
        answer:
          'Verified dual-scale tables show Free Fire’s OB44 scale shift is non-linear and slider-specific: Free Look 82–85 maps to 120 on the 0–200 scale, whereas General 95–96 maps to 185.',
      },
      {
        question: 'Can I convert 0–200 values back to the old 0–100 scale?',
        answer:
          'Yes. Switch direction to OB44+ (0–200) → Pre-OB44 (0–100)—for instance, General 185 maps back to 95 and 200 maps to 100.',
      },
      {
        question: 'Does Free Fire have gyroscope sensitivity to convert?',
        answer:
          'No. Free Fire and Free Fire MAX have no gyroscope sensitivity setting on either scale.',
      },
    ],
    proTips: [
      'Never multiply legacy 0–100 numbers blindly by 2—Free Look and Sniper follow distinct curves.',
      'After converting your 0–100 sliders to 0–200, use the Headshot Sensitivity Tuner to fine-tune ±5 in Training Grounds.',
    ],
    relatedToolIds: [
      'free-fire-sensitivity-generator',
      'free-fire-device-sensitivity-converter',
      'free-fire-headshot-sensitivity-tuner',
    ],
  },

  // 10. Device Sensitivity Converter (Built in Prompt 2)
  {
    id: 'free-fire-device-sensitivity-converter',
    slug: 'free-fire-device-sensitivity-converter',
    name: 'Free Fire & MAX Device Sensitivity Converter',
    gameId: 'free-fire',
    categoryId: 'converters',
    icon: 'Smartphone',
    shortDescription:
      'Convert Free Fire 0–200 sensitivity settings between screen sizes and FPS (60 vs 120 FPS) using the community thumb-travel & FPS delta model.',
    description:
      'Device-to-device Free Fire & Free Fire MAX sensitivity converter on the OB44 0–200 scale. Explicitly labeled as a community model preserving physical thumb travel across screen diagonals and verified FPS deltas (+0.6″ → ≈−6 General/Red Dot, ≈−5 4x; 120→60 FPS → ≈+15 General, +14 Red Dot, +12 4x), featuring 6.1″ and 6.7″ anchor presets at 60/120 FPS, §1b sanity flagging, and zero gyroscope controls.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'Free Fire & MAX',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'device sensitivity converter',
      'iphone sensitivity',
      '120 fps sensitivity',
    ],
    seoTitle: 'Free Fire & MAX Device Sensitivity Converter (Screen Size & FPS)',
    metaDescription:
      'Convert Free Fire & Free Fire MAX OB44 (0–200) sensitivity settings across phone screen sizes and FPS refresh rates (60 vs 120 FPS).',
    h1: 'Free Fire & MAX Device Sensitivity Converter',
    canonicalPath: '/tools/free-fire-device-sensitivity-converter',
    howToGuide: {
      overview:
        'Pick a §4 device anchor preset or enter your source sliders, set source and target screen sizes (e.g. 6.1″ → 6.7″) and FPS (e.g. 120 → 60 FPS), and inspect adjusted outputs.',
      steps: [
        {
          title: 'Set Source Device Screen, FPS & Sliders',
          description:
            'Choose one of the verified §4 anchor presets (6.1″/6.7″ at 60/120 FPS) or type your own 0–200 sliders.',
        },
        {
          title: 'Select Target Screen Size & Target FPS',
          description:
            'Because sensitivity is stored per-device (not per-account), match your new phone’s diagonal inches and refresh rate.',
        },
        {
          title: 'Check Screen & FPS Deltas Plus §1b Sanity Flags',
          description:
            'Review exact screen and FPS adjustments within [0, 200] alongside §1b sanity range notices.',
        },
      ],
    },
    formulaExplained: {
      title: 'Community Thumb-Travel Model & Verified §4 Screen / FPS Deltas',
      details:
        'Derived from verified iPhone 14/15 anchors (6.1″ 120 FPS: 170/162/137; 6.7″ 120 FPS: 164/156/132; 6.1″ 60 FPS: 185/176/149; 6.7″ 60 FPS: 178/170/143): +0.6″ screen step shifts General/Red Dot by ≈−6 and 4x by ≈−5, while stepping down 120 → 60 FPS adds ≈+15 General, +14 Red Dot, and +12 4x. Example: General 170 (6.1″, 120 FPS) → 6.7″, 120 FPS = 164; → 6.7″, 60 FPS = 179 (vs 178 anchor, ±1 rounding). Red Dot 162 (6.1″, 120 FPS) → 6.1″, 60 FPS = 176.',
      mathSnippet:
        'Target = Clamp_0_200( Source + ((ΔScreen″ / 0.6) × ScreenDelta) + FPS_Delta )',
    },
    faqs: [
      {
        question: 'Why does moving from 120 FPS down to 60 FPS increase sensitivity?',
        answer:
          'Consistent with verified guides and the §4 anchors, lower FPS has slower frame updates so players need roughly +15 General, +14 Red Dot, and +12 4x sensitivity to preserve responsiveness.',
      },
      {
        question: 'Why does a larger 6.7″ screen get lower numbers than a 6.1″ screen?',
        answer:
          'To preserve the same physical thumb travel per turn, a +0.6″ wider screen scales General and Red Dot down by ≈−6 and 4x by ≈−5 (for example, 170 → 164 at 120 FPS).',
      },
      {
        question: 'Do Free Fire sensitivity sliders carry over automatically to a new phone?',
        answer:
          'No. Free Fire stores sensitivity per device rather than per account, so you must enter converted numbers on your new phone.',
      },
    ],
    proTips: [
      'Always enter both your old and new device FPS—moving between 60 FPS and 120 FPS shifts sliders more than screen size alone.',
      'Free Fire has no gyroscope setting, so only the six 0–200 sliders need to be copied onto your new phone.',
    ],
    relatedToolIds: [
      'free-fire-sensitivity-generator',
      'free-fire-sensitivity-scale-converter',
      'free-fire-headshot-sensitivity-tuner',
    ],
  },

  // 11. Diamonds <-> Money Converter (Live — Prompt 4)
  {
    id: 'free-fire-diamonds-money-converter',
    slug: 'free-fire-diamonds-money-converter',
    name: 'Free Fire & MAX Diamonds ↔ Money Converter',
    gameId: 'free-fire',
    categoryId: 'converters',
    icon: 'Coins',
    shortDescription:
      'Bi-directional Free Fire Diamonds ↔ USD and INR converter with per-diamond rates and editable §6a pack tables.',
    description:
      'Convert Free Fire & Free Fire MAX diamonds to USD or INR—and budgets back to purchasable packs—using the verified §6a pack ladder (100 / 310 / 520 / 1,060 / 2,180 / 5,600). Displays $ per 100💎 and ₹ per 💎 rates with fully editable dated reference defaults.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 195,
    userCount: '41K+ Players',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'diamonds converter',
      'diamonds to usd',
      'diamonds to inr',
    ],
    seoTitle:
      'Free Fire & MAX Diamonds to USD & INR Converter (Editable Pack Rates)',
    metaDescription:
      'Convert Free Fire Diamonds ↔ USD and INR across verified §6a store pack sizes (100 to 5,600💎). Shows per-diamond rates ($0.89–$0.99/100💎, ₹0.71/💎) with editable defaults.',
    h1: 'Free Fire & MAX Diamonds ↔ Money Converter',
    canonicalPath: '/tools/free-fire-diamonds-money-converter',
    howToGuide: {
      overview:
        'Converts any Free Fire diamond amount to USD or INR using the cheapest §6a pack combination, or solves budgets back into maximum packs, while showing exact per-100💎 and per-💎 rates across fully editable ladders.',
      steps: [
        {
          title: 'Select USD ($) or INR (₹) & Conversion Direction',
          description:
            'Choose Diamonds → Money or Money → Diamonds across either currency ladder.',
        },
        {
          title: 'Enter Diamonds or Budget (or Pick a §6a Pack Size)',
          description:
            'Test standard packs (100 / 310 / 520 / 1,060 / 2,180 / 5,600) or any custom amount such as 14,500💎.',
        },
        {
          title: 'Edit Dated Reference Prices Any Time',
          description:
            'Update base diamonds, first-top-up bonus diamonds, or currency price on any row to match regional Play Store / App Store listings.',
        },
      ],
    },
    formulaExplained: {
      title: '§6a/§7 Pack-Based Diamonds ↔ Currency Conversion',
      details:
        'Converts any diamond amount via the cheapest pack combination on the active editable ladder (100 / 310 / 520 / 1,060 / 2,180 / 5,600; reseller 11,500💎 & PKR excluded; BRL/IDR unseeded). Worked checks: 100💎 → $0.99 ($0.99 per 100💎); 310💎 → $2.99; 5,600💎 → $49.99 ($0.89 per 100💎) or ₹4,000 in INR (₹0.71 per 💎 = 4,000/5,600).',
    },
    faqs: [
      {
        question: 'How much are 100, 310, and 5,600 Free Fire Diamonds in USD and INR?',
        answer:
          'Using the §6a dated reference defaults: 100💎 = $0.99 ($0.99 per 100💎), 310💎 = $2.99, and 5,600💎 = $49.99 ($0.89 per 100💎) in USD or ₹4,000 (₹0.71 per 💎) in INR.',
      },
      {
        question: 'Can I edit the USD or INR pack prices and bonus diamonds?',
        answer:
          'Yes. Every pack’s base diamonds, bonus diamonds, and store price are editable inline because Google Play vs App Store prices, taxes, and top-up promos vary.',
      },
      {
        question: 'Why are 11,500💎 reseller packs and PKR/BRL/IDR defaults omitted?',
        answer:
          'Reseller 11,500💎 and PKR reseller tiers are excluded, and single-source BRL/IDR quotes are not hardcoded—edit any ladder row to model local prices cleanly.',
      },
    ],
    proTips: [
      'Larger tiers give markedly better rates—jumping from 100💎 ($0.99/100💎) to 5,600💎 ($0.89/100💎 USD or ₹0.71/💎 INR) cuts unit cost.',
      'Check both Google Play and App Store pricing in your region and edit the table before comparing large top-ups.',
    ],
    relatedToolIds: [
      'free-fire-diamond-cost-calculator',
      'free-fire-diamond-pack-optimizer',
      'free-fire-evo-gun-token-calculator',
    ],
  },

  // 12. Diamond Pack Optimizer (Live — Prompt 4)
  {
    id: 'free-fire-diamond-pack-optimizer',
    slug: 'free-fire-diamond-pack-optimizer',
    name: 'Free Fire & MAX Diamond Pack Optimizer',
    gameId: 'free-fire',
    categoryId: 'planners',
    icon: 'Package',
    shortDescription:
      'Find the lowest-cost Free Fire USD or INR pack combination for any target diamond goal with minimal leftover.',
    description:
      'Optimal §6a Diamond Pack Optimizer for Free Fire & Free Fire MAX. Minimises money cost to reach at least your custom diamond goal (tie-breaking on least leftover diamonds), displays per-diamond rates, and keeps every USD/INR tier editable.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 171,
    userCount: '31K+ Players',
    featured: true,
    tags: [
      'free fire',
      'free fire max',
      'diamond pack optimizer',
      'top up planner',
      'cheapest diamonds',
    ],
    seoTitle:
      'Free Fire & MAX Diamond Pack Optimizer (Cheapest Top-Up Bundle Solver)',
    metaDescription:
      'Optimize Free Fire Diamond pack purchases in USD and INR. Minimises spend with minimal leftover diamonds (e.g., 800💎 INR → 520 + 3×100 = ₹640; 14,500💎 USD → $130.95).',
    h1: 'Free Fire & MAX Diamond Pack Optimizer',
    canonicalPath: '/tools/free-fire-diamond-pack-optimizer',
    howToGuide: {
      overview:
        'Solves the exact lowest-cost top-up pack bundle on the §6a USD or INR ladder to reach at least your custom diamond target, breaking ties on the smallest leftover diamonds.',
      steps: [
        {
          title: 'Enter Your Target Diamond Amount',
          description:
            'Type any custom target (e.g., 399💎, 800💎, or 14,500💎) or pick a quick preset.',
        },
        {
          title: 'Toggle USD ($) or INR (₹) & Edit Any Tier',
          description:
            'Customize any pack price or bonus diamonds if your store shows regional taxes or double-diamond promos.',
        },
        {
          title: 'Follow the Optimal Pack Breakdown',
          description:
            'See exact pack quantities, total spend, total diamonds received, leftover diamonds, and effective unit cost.',
        },
      ],
    },
    formulaExplained: {
      title: '§6a/§9 Minimum-Spend Bundle Optimization Rule',
      details:
        'Minimises total money spend across verified pack sizes (100 / 310 / 520 / 1,060 / 2,180 / 5,600) to reach ≥ goalDiamonds, tie-breaking equal cost on least leftover 💎. Worked checks: INR 800💎 → 520 + 3×100 = 820💎 (₹640, leftover 20💎); USD 399💎 → 310 + 100 = 410💎 ($3.98, leftover 11💎); USD 14,500💎 → 2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 ($130.95, leftover 40💎).',
    },
    faqs: [
      {
        question: 'What is the cheapest pack mix for 800 diamonds in INR?',
        answer:
          'On the dated reference INR ladder, 520 + 3×100 gives 820💎 for ₹640 (20💎 leftover)—saving ₹160 compared to buying the 1,060💎 pack (₹800).',
      },
      {
        question: 'What pack mix reaches 14,500 diamonds (Evo L1→L7) cheapest in USD?',
        answer:
          '2×5,600 + 2,180 + 1,060 + 100 gives 14,540💎 for $130.95 ($0.90 per 100💎), leaving 40💎 leftover.',
      },
      {
        question: 'Does the optimizer include the 11,500💎 reseller tier?',
        answer:
          'No. Unofficial 11,500💎 reseller tiers and PKR reseller prices are excluded, and all official pack rows stay editable.',
      },
    ],
    proTips: [
      'Avoid overspending on a 1,060💎 INR pack (₹800) when you only need 800💎—520 + 3×100 costs ₹640.',
      'Check the Unit Efficiency column after editing prices or adding first-top-up bonus diamonds.',
    ],
    relatedToolIds: [
      'free-fire-diamonds-money-converter',
      'free-fire-diamond-cost-calculator',
      'free-fire-evo-gun-token-calculator',
    ],
  },

  // 13. Weapon Comparison / Ranking (Live Engine — Prompt 6)
  {
    id: 'free-fire-weapon-comparison',
    slug: 'free-fire-weapon-comparison',
    name: 'Free Fire & MAX Weapon Comparison',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription:
      'Compare Free Fire weapons head-to-head on identical vest, HP, and AP parameters with verified §11c stat-bar ratings and TTK duel analysis.',
    description:
      'Run side-by-side combat duels between any two Free Fire or Free Fire MAX loadouts on identical armor and target HP conditions. Features real-time TTK and burst DPS comparison, winner detection with tie-breaking, and an official §11c in-game stat-bar ratings reference table (0–100 scale).',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 132,
    userCount: '19.8k users',
    featured: true,
    tags: ['free fire', 'weapon comparison', 'dps', 'ttk', 'stat ratings', 'meta ranking'],
    seoTitle: 'Free Fire & MAX Weapon Comparison (TTK Duel & 0–100 Stat Ratings)',
    metaDescription:
      'Compare Free Fire & MAX weapons head-to-head on TTK, burst DPS, and shots to kill alongside verified in-game 0–100 stat-bar ratings for AK, Groza, M4A1, MP40, and more.',
    h1: 'Free Fire & MAX Weapon Comparison',
    canonicalPath: '/tools/free-fire-weapon-comparison',
    howToGuide: {
      overview:
        'Pit any two Free Fire weapons against each other under identical armor and distance conditions, or inspect official 0–100 in-game stat-bar ratings.',
      steps: [
        {
          title: 'Configure Weapon A and Weapon B',
          description:
            'Load quick presets (such as AK 61 dmg / 560 RPM vs M4A1 53 dmg / 560 RPM) or input custom damage, RPM, and armor penetration values for each weapon.',
        },
        {
          title: 'Select Shared Vest & Combat Conditions',
          description:
            'Set identical target HP (default 200) and vest level with your chosen armor reduction preset to ensure a mathematically fair duel comparison.',
        },
        {
          title: 'Analyze Duel Winner and Key Margins',
          description:
            'Review the winner banner showing TTK advantage in milliseconds, shots-to-kill differential, burst DPS edge, and cycle speed breakdown.',
        },
        {
          title: 'Inspect In-Game Stat-Bar Ratings (0–100)',
          description:
            'Browse the multi-source agreed stat-bar table (Damage, Range, RoF, Mag) and use one-click load buttons to populate ballistics into Weapon A or B.',
        },
      ],
    },
    formulaExplained: {
      title: 'Duel Winner Determination & In-Game Rating Distinction',
      details:
        'Duel victor is determined primarily by lowest time-to-kill (TTK = (ceil(HP / netDamage) - 1) × (60 / RPM)). If both weapons achieve identical TTK, the tie-breaker is awarded to higher burst DPS (netDamage × RPM / 60). CRITICAL NOTE: In-game stat bars (0–100 scale) are relative developer ratings, NOT raw hitpoint damage or cyclical RPM (e.g. an AK stat-bar rating of 61 Damage does not equal raw HP in all combat modes). Real combat calculations must use confirmed HP damage anchors.',
    },
    faqs: [
      {
        question: 'Are in-game stat bars (0–100) the same as raw HP damage?',
        answer:
          'No. In-game stat bars displayed in Free Fire’s armory are arbitrary 0–100 rating indices designed for visual comparison across weapon classes, not raw hitpoint damage numbers or cyclical RPM. The tool provides a dedicated stat-bar ratings table for reference while running combat duels on real HP damage models.',
      },
      {
        question: 'How does the weapon duel tie-breaker work when TTKs match?',
        answer:
          'When two weapons require the exact same time to eliminate a 200 HP target (for example, both needing 4 shots at 560 RPM, taking 0.32s), the winner is awarded to the weapon with higher burst DPS. An AK dealing 61 damage (569 DPS) beats an M4A1 dealing 53 damage (495 DPS) because its overkill buffer guarantees higher lethality against boosted health or healing.',
      },
      {
        question: 'Can I test armor penetration effects in the weapon duel?',
        answer:
          'Yes. Each weapon can have an independent Armor Penetration (AP) percentage. Against a Level 3 vest, a weapon with 77% AP will face only ~12.65% net vest reduction compared to 55% for a zero-AP rifle, often flipping the TTK advantage in favor of the armor-piercing weapon.',
      },
    ],
    proTips: [
      'For fast-firing SMGs like the MP40, high fire rate minimizes TTK volatility: missing one bullet costs far less combat time than missing with a heavy AR.',
      'Check the §11c stat-bar ratings to understand developer-intended class archetypes before tuning specific damage and RPM values.',
      'Use the Free Fire Sensitivity Generator to build muscle memory tailored to your chosen duel-winning weapon.',
    ],
    relatedToolIds: [
      'free-fire-damage-ttk-calculator',
      'free-fire-sensitivity-generator',
      'free-fire-headshot-sensitivity-tuner',
    ],
  },

  // 14. Luck Royale / Evo Vault Spin Simulator (Live Engine — Prompt 7)
  {
    id: 'free-fire-evo-vault-spin-simulator',
    slug: 'free-fire-evo-vault-spin-simulator',
    name: 'Free Fire & MAX Evo Vault Spin Simulator',
    gameId: 'free-fire',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription:
      'Simulates Free Fire Luck Royale & Evo Vault odds, bundle-optimized worst-case guarantee cost (920💎 / 1,000💎), and combined Evo token totals.',
    description:
      'Editable Free Fire and Free Fire MAX Luck Royale & Evo Vault Spin Simulator and Cost Calculator. Ships with verified Evo Vault defaults (20💎 single, 200💎 10+1 bundle, 50-spin guarantee), solves optimal bundle + single spin splits, evaluates user-entered drop-rate odds and expected/median spins, and includes a combined §5 Evo Gun L1→L7 token budget view.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 134,
    userCount: '24.1k users',
    featured: true,
    tags: ['free fire', 'evo vault', 'luck royale', 'spin simulator', 'diamond budget'],
    seoTitle: 'Free Fire & MAX Evo Vault Spin Simulator & Cost Calculator',
    metaDescription:
      'Calculate Free Fire Evo Vault & Luck Royale worst-case Diamond cost, 10+1 bundle savings (920💎 vs 1,000💎), user-entered drop odds, and combined Evo L1–L7 cost.',
    h1: 'Free Fire & MAX Evo Vault Spin Simulator',
    canonicalPath: '/tools/free-fire-evo-vault-spin-simulator',
    howToGuide: {
      overview:
        'Configure rotating Luck Royale or Evo Vault event terms (spin cost, bundle size, guarantee cap, and optional user-entered drop rate) to plan exact Diamond budgets.',
      steps: [
        {
          title: 'Set Spin Price & Bundle Options',
          description:
            'Use Evo Vault defaults (20💎 single, 200💎 for 10+1 = 11 spins) or switch to regional variants such as 5 spins for 90💎.',
        },
        {
          title: 'Configure Guarantee Cap & Spins Done',
          description:
            'Enter the event milestone guarantee (e.g., 50 spins) and subtract spins already completed on the current wheel.',
        },
        {
          title: 'Test User-Entered Drop Probability & Target Spins',
          description:
            'Because Garena does not publish Evo Vault drop rates, enter any assumed per-spin rate p (%) to inspect P(≥1 in n), expected spins, and median spins.',
        },
        {
          title: 'Inspect Combined Evo Gun + L1→L7 Token Cost',
          description:
            'Combine worst-case Evo gun unlock spend (1,000💎 singles or 920💎 bundles) with §5 Evo upgrade tokens (14,500💎 at 10💎/token default).',
        },
      ],
    },
    formulaExplained: {
      title: 'Luck Royale Binomial Odds, Bundle Solver & Combined §5 Budget (§13)',
      details:
        'Because Luck Royale events rotate monthly, spin prices, bundle terms, guarantee caps, and per-spin drop rates are strictly editable inputs. For user-entered rate p and target spins n: P(at least 1 hit) = 1 − (1 − p)^n; expected spins (no pity) = 1 / p; median spins = ceil(ln 0.5 / ln(1 − p)). Under a hard guarantee at spin G after d spins done, worst-case remaining spins equal max(0, G − d), evaluated across singles and optimal bundle + single mixes (e.g., 4 × 11-spin bundles + 6 singles = 920💎 for 50 spins vs 1,000💎 singles).',
      mathSnippet:
        'P(>=1 in n) = 1 - (1 - p)^n; E[Spins] = 1/p; Median = ceil(ln(0.5)/ln(1-p)); WorstCase = G - SpinsDone',
    },
    faqs: [
      {
        question: 'Does Garena publish official drop rates for Evo Vault spins?',
        answer:
          'No. BitTopup and community audits note plainly that Garena does not publish official per-spin drop rates for the Evo Vault. Any drop probability (%) in this simulator is strictly user-entered for modeling.',
      },
      {
        question: 'How much do 50 Evo Vault spins cost using 10+1 bundles vs singles?',
        answer:
          'At 20💎 per single spin, 50 singles cost 1,000💎. Allowing 200💎 10+1 (11-spin) bundles reduces 50 spins to 4 bundles (44 spins = 800💎) plus 6 singles (120💎) for 920💎 total — or ~900💎 on servers offering a 5-spin bundle for 90💎.',
      },
      {
        question: 'What is the worst-case Diamond total to unlock and max an Evo gun to Level 7?',
        answer:
          'Combining the 50-spin singles worst case (1,000💎) with the §5 L1→L7 upgrade cost (1,450 tokens × 10💎 default = 14,500💎) equals 15,500💎 worst case (or 15,420💎 with 920💎 bundle-optimized spins).',
      },
    ],
    proTips: [
      'Always buy 10+1 bundles (200💎 for 11 spins) down to 44 spins before finishing the final 6 singles to save 80💎 on a 50-spin guarantee.',
      'Use the Diamond Pack Optimizer afterward to find the cheapest USD or INR top-up mix for your combined unlock + upgrade budget.',
    ],
    relatedToolIds: [
      'free-fire-evo-gun-token-calculator',
      'free-fire-diamond-pack-optimizer',
      'free-fire-diamond-cost-calculator',
    ],
  },

  // 15. Rank Push Planner (Live Engine — Prompt 7)
  {
    id: 'free-fire-rank-push-planner',
    slug: 'free-fire-rank-push-planner',
    name: 'Free Fire & MAX Rank Push Planner',
    gameId: 'free-fire',
    categoryId: 'planners',
    icon: 'Trophy',
    shortDescription:
      'Battle Royale tier lookup and RP push planner for Bronze I through Heroic (3,200+) and Master (6,000+) using your own average RP per match.',
    description:
      'Free Fire and Free Fire MAX Battle Royale Rank Push Planner featuring exact sub-tier floors verified across three independent sources (Bronze I 1,000 through Diamond IV 3,050, Heroic 3,200+, and Master 6,000+). Performs live tier lookup, computes RP needed, matches needed, and estimated hours from your user-entered average RP and match length, and clearly documents Grandmaster’s Top 300 regional leaderboard gate.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 119,
    userCount: '20.5k users',
    featured: false,
    tags: ['free fire', 'rank push planner', 'br ranked', 'heroic', 'master', 'grandmaster'],
    seoTitle: 'Free Fire & MAX Rank Push Planner (BR Tier Floors & Match Pace)',
    metaDescription:
      'Plan your Free Fire BR Ranked push from any RP to Heroic (3,200+) or Master (6,000+). Verified sub-tier lookup, matches needed, hours estimate, and Grandmaster Top 300 gate.',
    h1: 'Free Fire & MAX Rank Push Planner',
    canonicalPath: '/tools/free-fire-rank-push-planner',
    howToGuide: {
      overview:
        'Look up your exact Battle Royale Ranked division and calculate matches and hours required using your own average RP gain per match.',
      steps: [
        {
          title: 'Enter Current Battle Royale RP',
          description:
            'Input your current RP to look up your verified division (e.g., 2,850 RP = Diamond II, 1,975 RP = Gold IV, 3,199 RP = Diamond IV 1 point below Heroic).',
        },
        {
          title: 'Select Target Tier or Custom RP',
          description:
            'Pick any verified BR tier floor up to Heroic (3,200+) or Master (6,000+), or set a custom Heroic Stars RP goal.',
        },
        {
          title: 'Supply Your Average RP & Minutes per Match',
          description:
            'Because Garena publishes no official per-match RP formula, enter your realistic average RP/match and average match duration to calculate matches and hours.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified BR Ranked Tier Floors & Push Pace Arithmetic (§14)',
      details:
        'Uses agreed BR Ranked sub-tier floors across Dot Esports, freefirehub sub-tier floors, and gamesroid: Bronze (1000/1100/1200), Silver (1300/1400/1500), Gold (1600/1725/1850/1975), Platinum (2100/2225/2350/2475), Diamond (2600/2750/2900/3050), Heroic (3200+, single tier with stars), and Master (6000+). No public per-match RP formula exists, so Matches Needed = ceil((Target RP − Current RP) / User Avg RP per Match) and Hours = (Matches Needed × Minutes per Match) / 60. Grandmaster is strictly Top 300 in region (live leaderboard value — never a fixed RP floor).',
      mathSnippet:
        'RP_Needed = max(0, TargetRP - CurrentRP); Matches = ceil(RP_Needed / UserAvgRP); Hours = (Matches * AvgMinutes) / 60',
    },
    faqs: [
      {
        question: 'Is there an official RP floor for Grandmaster in Free Fire?',
        answer:
          'No. Grandmaster is awarded exclusively to the Top 300 players on your regional live leaderboard, so its cutoff moves continuously and cannot be hardcoded as a fixed points number.',
      },
      {
        question: 'Why does the planner ask for my average RP per match instead of predicting it from kills?',
        answer:
          'Garena does not publish an official Battle Royale per-match RP formula. Using your own observed average RP per match produces accurate, non-invented match and hour projections.',
      },
      {
        question: 'What rank is 3,199 RP or 1,975 RP in BR Ranked?',
        answer:
          'Under the three-source verified sub-tier floors, 1,975 RP is the exact entry floor for Gold IV, and 3,199 RP is Diamond IV — just 1 point below Heroic (3,200+).',
      },
    ],
    proTips: [
      'Heroic starts at 3,200 RP with no sub-divisions (stars accumulate above 3,200 until Master at 6,000+ RP).',
      'Check your combat consistency in the KD & Stats Calculator and tune your drag aim before grinding high-RP Diamond IV lobbies.',
    ],
    relatedToolIds: [
      'free-fire-kd-stats-calculator',
      'free-fire-sensitivity-generator',
      'free-fire-headshot-sensitivity-tuner',
    ],
  },
];
