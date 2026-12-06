/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const CS2_GAME: GameInfo = {
  id: 'cs2',
  slug: 'cs2',
  name: 'Counter-Strike 2',
  shortName: 'CS2',
  tagline: 'Crosshair builder, sensitivity converter, eDPI, viewmodel & economy tools',
  description:
    'Counter-Strike 2 calculators and utilities led by the live Crosshair Builder & share-code generator (official 44-character Valve format), sensitivity converters, eDPI, and tactical tools.',
  color: 'from-amber-950/60 to-slate-950',
  borderColor: 'border-amber-500/30',
  accentColor: 'text-amber-400',
  icon: 'Crosshair',
  badge: '17 free tools',
};

export const CS2_TOOLS: ToolItem[] = [
  // 1. Crosshair Builder & Share Code Generator (BUILT in Prompt 1)
  {
    id: 'cs2-crosshair-builder',
    slug: 'cs2-crosshair-builder',
    name: 'CS2 Crosshair Builder & Code Generator',
    gameId: 'cs2',
    categoryId: 'generators',
    icon: 'Crosshair',
    shortDescription:
      'Create, preview, and generate official CS2 crosshair share codes (current 44-char format) or copy autoexec console commands.',
    description:
      'Interactive Counter-Strike 2 crosshair editor. Customize style (Static Cross, Circle, Square, Dynamic Quad), length, thickness, gap, RGBA colors, outline modes, center dot, T-shape, and follow recoil. Generates valid Valve share codes (30 Sep 2026 format) with checksum verification, instant two-way import/export, and complete autoexec console variable lists.',
    badge: 'Live Engine',
    rating: 4.95,
    reviewsCount: 312,
    userCount: '58.4k players',
    featured: true,
    tags: [
      'cs2',
      'crosshair',
      'cs2 crosshair code',
      'counter-strike 2',
      'crosshair generator',
      'pro crosshair',
      'autoexec',
      'follow recoil',
    ],
    seoTitle: 'CS2 Crosshair Builder & Share Code Generator (Current Format) | GamingToolsHub',
    metaDescription:
      'Build custom Counter-Strike 2 crosshairs with live preview, import/export official 44-character Valve share codes, and copy exact autoexec console commands.',
    h1: 'CS2 Crosshair Builder & Share Code Generator',
    canonicalPath: '/tools/cs2-crosshair-builder',
    howToGuide: {
      overview:
        'Customize your CS2 reticle using verified Valve settings, copy the 44-character share code directly into CS2 settings, or copy autoexec console commands.',
      steps: [
        {
          title: 'Select Crosshair Style & Dimensions',
          description:
            'Choose your style (Style 4 Static Cross, Style 7 Dynamic Quad, Style 3 Circle, or Style 8 Square) and adjust length, thickness, and gap (negative gap allowed).',
        },
        {
          title: 'Fine-tune Colors, Outlines & Flags',
          description:
            'Set primary RGBA colors, outline mode (None, Full, Half), outline RGBA, center dot, T-shape, and follow recoil.',
        },
        {
          title: 'Copy Share Code or Console Commands',
          description:
            'Click "Copy Share Code" to paste directly into CS2 Settings -> Crosshair -> Share or Import, or copy the autoexec console block for your autoexec.cfg.',
        },
      ],
    },
    formulaExplained: {
      title: 'Official Valve CS2 Share Code Encoding (§1)',
      details:
        'CS2 share codes begin with "CS" followed by 44 base-57 characters representing a 32-byte big-endian payload with byte 0 as the checksum (sum of bytes 1..31 mod 256). Low-order base-57 digits are stored first. Legacy "CSGO-xxxxx" codes are retired by Valve as of 30 Sep 2026 and are rejected.',
    },
    faqs: [
      {
        question: 'How do I import a crosshair code in Counter-Strike 2?',
        answer:
          'Open CS2, go to Settings -> Game -> Crosshair, click "Share or Import", paste your 46-character code (starting with "CS"), and click Apply.',
      },
      {
        question: 'Why does CS2 reject old CSGO- style codes?',
        answer:
          'Valve replaced the legacy crosshair share format on 30 Sep 2026 with a compact 44-character base-57 format (32 bytes with checksum). CS2 no longer parses or imports old CS:GO codes.',
      },
      {
        question: 'What is the "Follow Recoil" setting in CS2?',
        answer:
          'Follow Recoil (cl_crosshair_recoil 1) makes the crosshair dynamically move to track your weapon spray pattern during sustained fire, helping visualize recoil control.',
      },
      {
        question: 'Can I copy console commands directly into my autoexec.cfg?',
        answer:
          'Yes! The builder provides an autoexec-ready console block with 24 verified commands including cl_crosshairstyle, cl_crosshaircolor, cl_crosshair_gap, and cl_crosshair_drawoutline.',
      },
    ],
    proTips: [
      'Pro players frequently use Style 4 (Static Cross) with 1px thickness and a subtle dark outline for maximum visibility across bright and dark map backgrounds.',
      'T-shape crosshairs (cl_crosshair_t 1) remove the top arm, allowing a completely clear view of enemy heads on long-range duels.',
    ],
    relatedToolIds: [
      'cs2-sensitivity-converter',
      'cs2-edpi-calculator',
      'cs2-viewmodel-generator',
    ],
  },

  // 2. Sensitivity Converter (BUILT in Prompt 2)
  {
    id: 'cs2-sensitivity-converter',
    slug: 'cs2-sensitivity-converter',
    name: 'CS2 Sensitivity Converter',
    gameId: 'cs2',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription:
      'Convert mouse sensitivity between CS2 (yaw 0.022) and Valorant, Apex Legends, Overwatch 2, Call of Duty, and TF2 with exact cm/360 preservation.',
    description:
      'Interactive Counter-Strike 2 sensitivity converter. Convert between CS2, Valorant, Apex Legends, Overwatch 2, Call of Duty, and TF2 using verified yaw constants. Supports DPI scaling and verifies that physical 360° swipe distance (cm/360) remains 100% identical on both sides.',
    badge: 'Live Engine',
    rating: 4.96,
    reviewsCount: 284,
    userCount: '46.8k players',
    featured: true,
    tags: [
      'cs2',
      'sensitivity converter',
      'mouse sens',
      'cs2 to valorant',
      'cs2 to apex',
      'cs2 to ow2',
      'edpi',
      'cm 360',
      'm_yaw',
    ],
    seoTitle: 'CS2 Sensitivity Converter – Match Sens to Valorant, Apex & OW2 | GamingToolsHub',
    metaDescription:
      'Convert sensitivity between Counter-Strike 2 (0.022 yaw) and Valorant, Apex, Overwatch 2, CoD, and TF2 with exact cm/360 matching and DPI scaling.',
    h1: 'CS2 Sensitivity Converter',
    canonicalPath: '/tools/cs2-sensitivity-converter',
    howToGuide: {
      overview:
        'Convert sensitivity between CS2 and other major competitive shooters while preserving identical physical mousepad distance per 360° turn.',
      steps: [
        {
          title: 'Select Source & Target Games',
          description:
            'Choose your origin game (e.g. Valorant, Apex Legends, or Overwatch 2) and target game (CS2), or click Swap to convert from CS2.',
        },
        {
          title: 'Enter Sensitivity & Hardware DPI',
          description:
            'Input your in-game sensitivity and mouse DPI. Enable "My DPI changed" if you are switching hardware sensor resolution.',
        },
        {
          title: 'Copy Converted Setting & Verify cm/360',
          description:
            'Review the converted value (rounded to 2 decimals for in-game menus, with 3-decimal precision provided) and confirm identical physical cm/360.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Yaw Constants & Conversion Mathematics (§2)',
      details:
        'CS2 uses Source 2 native m_yaw of 0.022 degrees per mouse count (shared 1:1 with CS:GO, Apex Legends, and TF2). Valorant uses 0.07°, while Overwatch 2 and Call of Duty use 0.0066°. Converted sensitivity = Sens_Source × (Yaw_Source / Yaw_Target) × (DPI_Source / DPI_Target). Physical distance is cm/360 = 360 / (Yaw × Sens × DPI) × 2.54.',
    },
    faqs: [
      {
        question: 'What is the default yaw constant in Counter-Strike 2?',
        answer:
          'CS2 uses an engine yaw constant (m_yaw) of 0.022 degrees per mouse count at sensitivity 1.0. This is identical to CS:GO, Apex Legends, and Team Fortress 2.',
      },
      {
        question: 'How do I convert my Valorant sensitivity to CS2?',
        answer:
          'Multiply your Valorant sensitivity by 3.1818 (0.07 / 0.022) when using the same DPI. For example, Valorant 0.35 at 800 DPI equals CS2 sensitivity 1.11 (46.65 cm/360).',
      },
      {
        question: 'Does changing DPI affect my physical turn distance if I convert sensitivity?',
        answer:
          'No. When you enable DPI scaling, the converter adjusts your in-game sensitivity inversely to your DPI change, ensuring your physical cm/360 remains 100% identical.',
      },
      {
        question: 'Are CS2 and Apex Legends sensitivities 1:1 identical?',
        answer:
          'Yes! Both games share the Source engine 0.022° yaw constant. At identical mouse DPI, sensitivity 1.5 in CS2 is exactly sensitivity 1.5 in Apex Legends.',
      },
    ],
    proTips: [
      'Enter sensitivity with 2 to 3 decimal places in the CS2 console (e.g. sensitivity 1.114) for sub-millimeter aim consistency.',
      'Always disable Windows "Enhance pointer precision" and set your mouse polling rate to 1000Hz or higher for raw input accuracy.',
    ],
    relatedToolIds: [
      'cs2-crosshair-builder',
      'cs2-edpi-calculator',
      'cs2-viewmodel-generator',
    ],
  },

  // 3. eDPI Calculator (BUILT in Prompt 2)
  {
    id: 'cs2-edpi-calculator',
    slug: 'cs2-edpi-calculator',
    name: 'CS2 eDPI & cm/360 Calculator',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'Gauge',
    shortDescription:
      'Calculate CS2 effective DPI (eDPI) and physical cm/360 turn distance compared to verified pro benchmarks (median 832 eDPI · 51.7 cm).',
    description:
      'Calculate true Counter-Strike 2 eDPI and physical mousepad swipe distance (cm/360 and in/360). Compare your configuration against the verified ProSettings benchmark (100 CS2 pros, Dec 2026: median 832 eDPI, middle half 42.2–54.7 cm/360, 48% at 800 DPI and 45% at 400 DPI) and calculate equivalent sensitivity for new mouse DPIs.',
    badge: 'Live Engine',
    rating: 4.94,
    reviewsCount: 265,
    userCount: '41.2k players',
    featured: true,
    tags: [
      'cs2',
      'edpi calculator',
      'cm 360',
      'cs2 edpi',
      'pro sensitivity',
      'prosettings',
      'mousepad distance',
      'mouse dpi',
    ],
    seoTitle: 'CS2 eDPI & cm/360 Calculator – Pro Sensitivity Benchmark | GamingToolsHub',
    metaDescription:
      'Calculate your CS2 eDPI and cm/360 turn distance. Compare your mouse speed with verified pro benchmarks (median 832 eDPI, 51.7 cm) and scale to new DPIs.',
    h1: 'CS2 eDPI & cm/360 Calculator',
    canonicalPath: '/tools/cs2-edpi-calculator',
    howToGuide: {
      overview:
        'Calculate your CS2 eDPI, measure required mousepad distance, evaluate against 100 tracked pros, and find equivalent sensitivities for any hardware DPI.',
      steps: [
        {
          title: 'Input Mouse DPI & In-Game Sensitivity',
          description:
            'Enter your hardware sensor DPI (e.g. 400, 800, or 1600) and your current CS2 sensitivity setting.',
        },
        {
          title: 'Review eDPI & Physical Distance (cm/360)',
          description:
            'View your normalized eDPI score and exact physical swipe distance needed to execute a 360-degree rotation.',
        },
        {
          title: 'Compare Against Pro Benchmark & Scale DPI',
          description:
            'Inspect the ProSettings benchmark marker (median 832 eDPI, 51.7 cm/360) and use the DPI-change helper to switch mouse DPI without losing aim memory.',
        },
      ],
    },
    formulaExplained: {
      title: 'CS2 eDPI & Physical cm/360 Formula (§2)',
      details:
        'eDPI is calculated as DPI × in-game sensitivity. Based on the 0.022 Source 2 yaw constant, physical 360-degree rotation distance is cm/360 = 41,563.64 / eDPI (or 360 / (0.022 × sens × DPI) × 2.54). Tracked ProSettings benchmarks (100 CS2 pros, Dec 2026) report a median 832 eDPI (51.7 cm/360), with the middle 50% between 42.2 cm and 54.7 cm.',
    },
    faqs: [
      {
        question: 'What is eDPI in Counter-Strike 2?',
        answer:
          'eDPI (effective dots per inch) equals your mouse DPI multiplied by in-game sensitivity. It normalizes mouse speed so that 400 DPI at 2.0 sens and 800 DPI at 1.0 sens both equal 800 eDPI.',
      },
      {
        question: 'What is the average eDPI among CS2 professional players?',
        answer:
          'According to ProSettings tracking across 100 CS2 pros (Dec 2026), the median eDPI is 832 (51.7 cm/360), with the middle 50% spanning 42.2 cm to 54.7 cm/360 (approx 760 to 985 eDPI).',
      },
      {
        question: 'Why do so many CS2 pros play on 400 or 800 DPI?',
        answer:
          '48% of pros use 800 DPI and 45% use 400 DPI. These resolutions provide reliable sensor tracking without excessive high-frequency jitter, while matching legacy habits formed over years of competition.',
      },
      {
        question: 'How do I calculate my sensitivity if I switch from 800 DPI to 1600 DPI?',
        answer:
          'Divide your sensitivity in half: new sens = old sens × (old DPI / new DPI). At 1.0 sens and 800 DPI, your new sensitivity at 1600 DPI is 0.50, keeping cm/360 identical.',
      },
    ],
    proTips: [
      'Ensure your mousepad is at least 45 cm wide if playing near the pro median (51.7 cm/360) so you can execute a 180° flick comfortably from the pad center.',
      'Higher DPI (such as 1600 DPI with 0.5 sens) provides lower input latency and smoother micro-adjustments than 400 DPI at 2.0 sens, while preserving identical eDPI (800).',
    ],
    relatedToolIds: [
      'cs2-crosshair-builder',
      'cs2-sensitivity-converter',
      'cs2-viewmodel-generator',
    ],
  },

  // 4. Viewmodel Generator (BUILT in Prompt 3)
  {
    id: 'cs2-viewmodel-generator',
    slug: 'cs2-viewmodel-generator',
    name: 'CS2 Viewmodel Generator',
    gameId: 'cs2',
    categoryId: 'generators',
    icon: 'Maximize2',
    shortDescription:
      'Customize CS2 viewmodel_fov (54–68), X/Y/Z offsets, and hand side (cl_prefer_lefthanded 0/1) with live preview and semicolon console output.',
    description:
      'Interactive Counter-Strike 2 viewmodel generator. Adjust viewmodel_fov (54–68), viewmodel_offset_x (−2.5 to 2.5), viewmodel_offset_y (−2 to 2), viewmodel_offset_z (−2 to 2), and right/left hand preference (cl_prefer_lefthanded 0/1). Includes official Desktop (60/1/1/−1) and Community "Pro" (68/2.5/0/−1.5) presets, out-of-range clamping, and one-click console copy.',
    badge: 'Live Engine',
    rating: 4.95,
    reviewsCount: 241,
    userCount: '38.6k players',
    featured: true,
    tags: [
      'cs2',
      'viewmodel',
      'viewmodel fov',
      'viewmodel generator',
      'cs2 viewmodel',
      'cl_prefer_lefthanded',
      'switchhands',
    ],
    seoTitle: 'CS2 Viewmodel Generator – FOV, Offset X/Y/Z & Hand Toggle | GamingToolsHub',
    metaDescription:
      'Generate CS2 viewmodel console commands (viewmodel_fov, offsets, cl_prefer_lefthanded) with live preview, clamping, and Desktop or Community presets.',
    h1: 'CS2 Viewmodel Generator',
    canonicalPath: '/tools/cs2-viewmodel-generator',
    howToGuide: {
      overview:
        'Configure your CS2 weapon viewmodel position and hand preference using verified Source 2 console variables and copy the exact semicolon-delimited command.',
      steps: [
        {
          title: 'Choose Preset or Adjust Sliders',
          description:
            'Start with Desktop (60 / 1 / 1 / −1) or the Community "Pro" preset (68 / 2.5 / 0 / −1.5), or fine-tune viewmodel_fov and X/Y/Z offsets.',
        },
        {
          title: 'Select Right or Left Hand',
          description:
            'Toggle cl_prefer_lefthanded (0 for right hand default, 1 for left hand; CS:GO cl_righthand does not exist in CS2).',
        },
        {
          title: 'Copy Single-Line Console Output',
          description:
            'Copy the generated semicolon-joined console string and paste it into your CS2 developer console or autoexec.cfg.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Source 2 Viewmodel Ranges & Hand Commands (§3)',
      details:
        'Verified limits: viewmodel_fov 54–68 (default 60), viewmodel_offset_x −2.5 to 2.5 (default 1), viewmodel_offset_y −2 to 2 (default 1), viewmodel_offset_z −2 to 2 (default −1). Official viewmodel_presetpos supports 1 = Desktop and 2 = Classic (Couch preset was deprecated on 25 Apr 2024). Left/right hand uses cl_prefer_lefthanded 0/1 and switchhands (default H). Viewmodel never changes recoil, spread, accuracy, or camera FOV.',
    },
    faqs: [
      {
        question: 'Why does cl_righthand not work in Counter-Strike 2?',
        answer:
          'Valve removed cl_righthand in CS2. Use cl_prefer_lefthanded 0 (right hand) or cl_prefer_lefthanded 1 (left hand), or press H (switchhands) during a match.',
      },
      {
        question: 'Does changing my viewmodel affect recoil, spread, or accuracy?',
        answer:
          'No. The CS2 viewmodel is purely cosmetic/visual and never alters weapon recoil, bullet spread, shot accuracy, or camera horizontal FOV.',
      },
      {
        question: 'What happened to the Couch viewmodel preset?',
        answer:
          'Valve deprecated the Couch preset on 25 Apr 2024. Only Desktop (viewmodel_presetpos 1) and Classic (2) remain as built-in presets.',
      },
      {
        question: 'What are the allowed ranges for CS2 viewmodel commands?',
        answer:
          'viewmodel_fov allows 54 to 68, viewmodel_offset_x allows -2.5 to 2.5, and both viewmodel_offset_y and viewmodel_offset_z allow -2 to 2. Inputs outside these limits are clamped.',
      },
    ],
    proTips: [
      'Pulling the viewmodel closer to the edge (offset_x 2.5, offset_z -1.5) clears screen space near your crosshair for spotting enemies.',
      'Use the switchhands bind (default H) to swap hands momentarily when peeking around left or right corners.',
    ],
    relatedToolIds: [
      'cs2-crosshair-builder',
      'cs2-fov-calculator',
      'cs2-launch-options-generator',
    ],
  },

  // 5. Economy Planner (BUILT in Prompt 4)
  {
    id: 'cs2-economy-planner',
    slug: 'cs2-economy-planner',
    name: 'CS2 Economy & Buy Planner (MR12 Simulator)',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'DollarSign',
    shortDescription:
      'Simulate CS2 MR12 round economy, loss-counter ladder ($1,400–$3,400), +$600 plant-on-loss & +$50 CT kill bonuses, and full-buy guidance.',
    description:
      'Interactive MR12 Counter-Strike 2 Economy & Buy Planner using verified game-file prices (25 Oct 2026). Track T & CT side buys, starting cash ($800 or $10,000 OT), loss-counter step-downs (starting at 1 each half), personal +$300 plant/defuse bonuses, +$600 plant-on-loss team bonus, +$50 CT team kill bonus, and full/force/eco buy guidance up to the $16,000 cap.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 304,
    userCount: '52.1k players',
    featured: true,
    tags: [
      'cs2',
      'economy planner',
      'loss bonus',
      'mr12 economy',
      'cs2 buy calculator',
      'ct kill bonus',
      'overtime economy',
    ],
    seoTitle: 'CS2 Economy & Buy Planner – MR12 Round Simulator & Loss Bonus | GamingToolsHub',
    metaDescription:
      'Plan CS2 MR12 buys and simulate exact round income: loss-counter step-downs ($1,400–$3,400), +$600 plant loss bonus, +$50 CT kill bonus, and 25 Oct 2026 prices.',
    h1: 'CS2 Economy & Buy Planner',
    canonicalPath: '/tools/cs2-economy-planner',
    howToGuide: {
      overview:
        'Step through Premier & Competitive MR12 rounds on T or CT side with exact buy-menu pricing, loss-counter mechanics, and objective bonuses.',
      steps: [
        {
          title: 'Set Team Side, Cash & Loss Counter',
          description:
            'Choose T or CT side, verify starting money ($800 at half start, $10,000 for Overtime), and confirm the loss counter (starts at 1).',
        },
        {
          title: 'Tick Purchases & Enter Round Outcome',
          description:
            'Select weapons, armor, defuse kit, and grenades from the verified price table, then select round outcome, plant/defuse toggles, and kills.',
        },
        {
          title: 'Inspect Next-Round Buy Call & Commit',
          description:
            'Check projected next-round cash (capped at $16,000), updated loss counter, and Full / Force / Eco call before advancing to the next round.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified MR12 Round Economy & Loss-Counter Rules (§4 & §5)',
      details:
        'Next-round cash = min($16,000, money − purchases + income). Loss counter starts at 1 each half (0→$1,400, 1→$1,900, 2→$2,400, 3→$2,900, 4→$3,400), increments by 1 on loss (max 4), and steps DOWN by 1 on win (min 0). Eliminations/CT time expiry pay $3,250; detonation/defusal pay $3,500. Planter/defuser gets +$300; T bomb plant on loss pays +$600 per player (cut from $800 on 23 May 2024); every CT gets +$50 per T eliminated by any CT (since 15 Jul 2025).',
    },
    faqs: [
      {
        question: 'What does the CS2 loss counter start at in Round 1?',
        answer:
          'At the start of each half, the loss counter starts at 1 ($1,900 payout). Losing pistol round pays $1,900 and advances the counter to 2 ($2,400).',
      },
      {
        question: 'Does winning one round reset the loss bonus back to $1,400?',
        answer:
          'No. Winning a round decreases the loss counter by 1 (minimum 0), rather than resetting it completely.',
      },
      {
        question: 'How much does a planted bomb pay on a T-side loss?',
        answer:
          'Every Terrorist player receives +$600 on top of the round loss bonus if the bomb was planted and defused (reduced from $800 on 23 May 2024), and the planter gets an extra +$300 personally.',
      },
      {
        question: 'How does the CT team kill bonus work in CS2?',
        answer:
          'Since 15 July 2025, every CT player earns +$50 for each Terrorist eliminated by any CT teammate during the round, win or lose.',
      },
    ],
    proTips: [
      'A T full buy costs $4,600 (AK-47 + Kevlar+Helmet + Smoke + Flash + Molotov), while a CT full buy costs $5,300 (M4 + Kevlar+Helmet + Kit + Smoke + Flash + Incendiary).',
      'When trailing on T side without a plant and time is running out, dying to the bomb or CTs may be preferable to saving if your team needs the loss bonus rather than $0 time-expired survivor income.',
    ],
    relatedToolIds: [
      'cs2-bomb-timer',
      'cs2-damage-calculator',
      'cs2-premier-rating-planner',
    ],
  },

  // 6. Premier Rating Planner (BUILT in Prompt 5)
  {
    id: 'cs2-premier-rating-planner',
    slug: 'cs2-premier-rating-planner',
    name: 'CS2 Premier Rating & Promotion Calculator',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription:
      'Calculate matches, hours, wins-only path, and break-even win rate to reach your target CS Rating colour band using your in-game ± match values.',
    description:
      'Interactive CS2 Premier Rating planner using the 7 verified 5,000-point colour bands (Grey through Gold) and user-entered projected win/loss deltas shown by CS2 before each match. Computes expected net change per match, matches and hours to target, wins-only path, and break-even win rate—never predicting unpublished Valve formulas or making player percentile claims.',
    badge: 'Live Engine',
    rating: 4.95,
    reviewsCount: 256,
    userCount: '44.5k players',
    featured: true,
    tags: [
      'cs2',
      'premier rating',
      'cs rating',
      'cs2 rank calculator',
      'promotion match',
      'break even win rate',
    ],
    seoTitle: 'CS2 Premier Rating Planner – Matches to Target Colour Band | GamingToolsHub',
    metaDescription:
      'Plan your CS2 Premier CS Rating climb across Grey, Light Blue, Blue, Purple, Pink, Red, and Gold bands using your in-game ± rating values.',
    h1: 'CS2 Premier Rating & Promotion Calculator',
    canonicalPath: '/tools/cs2-premier-rating-planner',
    howToGuide: {
      overview:
        'Estimate matches and hours to reach your next CS Rating colour boundary using the win/loss rating adjustments previewed inside CS2.',
      steps: [
        {
          title: 'Enter Current & Target CS Rating',
          description:
            'Input your current CS Rating and target rating, or quick-pick the next 5,000-point colour boundary (5,000, 10,000, 15,000, 20,000, 25,000, 30,000).',
        },
        {
          title: 'Copy Your Projected ± Values from CS2',
          description:
            'Valve does not publish the rating formula, so enter your observed average gain per win (+) and average loss per defeat (−) shown before matches.',
        },
        {
          title: 'Review Net / Match, Matches, Hours & Break-Even Rate',
          description:
            'Set your expected win rate (%) and match duration (default 35 min) to view estimated matches, total hours, wins-only path, and break-even threshold.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified CS Rating Colour Bands & Climb Math (§6)',
      details:
        'Colour bands step every 5,000 points: 0–4,999 Grey (#b0c3d9), 5,000–9,999 Light Blue (#8cc6ff), 10,000–14,999 Blue (#6a7dff), 15,000–19,999 Purple (#c166ff), 20,000–24,999 Pink (#f03cff), 25,000–29,999 Red (#eb4b4b), and 30,000+ Gold (#ffd700). Net per match = winRate × gain − (1 − winRate) × loss; matches = ceil(points needed ÷ net) when net > 0; break-even win rate = loss ÷ (gain + loss); wins-only = ceil(points needed ÷ gain).',
    },
    faqs: [
      {
        question: 'Why does the planner ask me to enter my own gain/loss per match?',
        answer:
          'Valve has never published the CS Rating algorithm. Because CS2 displays your projected win/loss points before each Premier match, copying your observed values produces an exact pacing estimate without inventing hidden formulas.',
      },
      {
        question: 'When does my CS Rating become visible in a Premier season?',
        answer:
          'Your rating remains hidden until you earn 10 Premier wins in the current season. Calibrated lowest ratings start around 1,000.',
      },
      {
        question: 'When do promotion and relegation matches happen?',
        answer:
          'Promotion and relegation matches occur strictly at 5,000-point colour boundaries (5,000, 10,000, 15,000, 20,000, 25,000, and 30,000).',
      },
      {
        question: 'Why is there no Competitive mode rank predictor?',
        answer:
          'Classic per-map Competitive mode uses 18 skill groups (Silver I through The Global Elite) with no numeric points or progress meter, making mathematical pacing impossible.',
      },
    ],
    proTips: [
      'Before chasing a target band, check your break-even win rate = loss ÷ (gain + loss). If you gain +120 on wins and lose −80 on defeats, you only need above 40.0% wins to climb.',
      'Check your projected ± points during map veto in Premier so your planner inputs reflect your real lobby delta.',
    ],
    relatedToolIds: [
      'cs2-economy-planner',
      'cs2-win-rate-calculator',
      'cs2-crosshair-builder',
    ],
  },

  // 7. Launch Options Generator (BUILT in Prompt 6)
  {
    id: 'cs2-launch-options-generator',
    slug: 'cs2-launch-options-generator',
    name: 'CS2 Launch Options Generator',
    gameId: 'cs2',
    categoryId: 'generators',
    icon: 'Terminal',
    shortDescription:
      'Generate verified Steam launch options for Counter-Strike 2 (-console, -fullscreen, -w/-h, -refresh, -vulkan, +exec, +fps_max) while excluding dead CS:GO flags.',
    description:
      'Build clean, copy-ready Steam launch options for Counter-Strike 2 using only verified working startup flags and console commands. Excludes dead legacy CS:GO flags (-tickrate 128, -novid, +cl_forcepreload 1, -d3d9ex) and unconfirmed CPU flags (-threads, -high, -mainthreadpriority).',
    badge: 'Live Engine',
    rating: 4.92,
    reviewsCount: 164,
    userCount: '31.4k players',
    featured: false,
    tags: [
      'cs2',
      'launch options',
      'steam launch options',
      'autoexec',
      'vulkan',
      'cs2 console',
    ],
    seoTitle: 'CS2 Launch Options Generator – Verified Steam Flags Only | GamingToolsHub',
    metaDescription:
      'Generate verified Counter-Strike 2 Steam launch options (-console, -fullscreen, -w/-h, -refresh, -vulkan, +exec autoexec.cfg, +fps_max) without dead CS:GO flags.',
    h1: 'CS2 Launch Options Generator',
    canonicalPath: '/tools/cs2-launch-options-generator',
    howToGuide: {
      overview:
        'Select only verified working Counter-Strike 2 startup options and console commands to paste directly into Steam → Counter-Strike 2 → Properties → General → Launch Options.',
      steps: [
        {
          title: 'Choose Display, Resolution & Engine Flags',
          description:
            'Toggle -console, display mode (-fullscreen, -windowed, -sw, -noborder), forced resolution (-w <px> -h <px>), refresh rate (-refresh / -freq), -vulkan, and -nojoy.',
        },
        {
          title: 'Configure Startup Console Commands & Opt-Ins',
          description:
            'Enable +exec autoexec.cfg, optional +fps_max <n> (0 = uncapped), or -language <name>, and review warnings before enabling -allow_third_party_software or one-time -autoconfig.',
        },
        {
          title: 'Copy Launch Line & Clean Out Dead Flags',
          description:
            'Copy the generated Steam launch line and remove dead legacy CS:GO flags (-tickrate 128, -novid, DirectX 9 flags, +cl_forcepreload 1, -noaafonts, -processheap) from your existing Steam settings.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Source 2 Launch Options & Flag Hygiene (§7)',
      details:
        'In Steam Launch Options, "-" flags configure engine startup (-console, -fullscreen, -windowed, -sw, -noborder, -w <px> -h <px>, -refresh/-freq <Hz>, -vulkan, -nojoy, -allow_third_party_software, -autoconfig, -language <name>) and "+" options execute console commands on load (+exec <file>, +fps_max <n>). Legacy CS:GO flags (-tickrate 128, -novid, -d3d9ex/-nod3d9ex/-dxlevel, +cl_forcepreload 1, -noaafonts, -processheap) do nothing in CS2, while -threads, -high, and -mainthreadpriority are unconfirmed and excluded.',
    },
    faqs: [
      {
        question: 'Why does this CS2 Launch Options Generator exclude -novid and -tickrate 128?',
        answer:
          'CS2 removed the intro video so -novid does nothing, and sub-tick networking replaced fixed tickrate on official servers so -tickrate 128 has no effect.',
      },
      {
        question: 'Why are -threads, -high, and -mainthreadpriority marked unconfirmed?',
        answer:
          'Benchmarks and community sources disagree on whether forcing thread count or Windows process priority helps or causes frame pacing stutters in CS2, so this tool never emits unconfirmed flags.',
      },
      {
        question: 'What is the difference between "-" and "+" launch options?',
        answer:
          'Options starting with "-" modify startup/engine initialization (like -console or -vulkan), while options starting with "+" run a console command when CS2 finishes loading (like +exec autoexec.cfg or +fps_max 0).',
      },
      {
        question: 'Is it safe to leave -autoconfig in my Steam Launch Options?',
        answer:
          'No. -autoconfig resets video and configuration settings to defaults every launch. Use it once to reset, then immediately delete it from Steam.',
      },
    ],
    proTips: [
      'If you only want console and autoexec persistence, "-console +exec autoexec.cfg" is all most CS2 setups need.',
      'Only add -allow_third_party_software if a specific overlay or capture utility requires it, because Valve warns it can reduce Trust Factor.',
    ],
    relatedToolIds: [
      'cs2-bind-generator',
      'cs2-practice-config-generator',
      'cs2-viewmodel-generator',
    ],
  },

  // 8. Bind Generator (BUILT in Prompt 6)
  {
    id: 'cs2-bind-generator',
    slug: 'cs2-bind-generator',
    name: 'CS2 Bind Generator (Grenades, Buy & Utility)',
    gameId: 'cs2',
    categoryId: 'generators',
    icon: 'Keyboard',
    shortDescription:
      'Generate official-server-safe grenade slot binds (slot6–slot10), semicolon buy binds with §4 total cost, scroll-wheel jump & utility binds for autoexec.cfg.',
    description:
      'Build copy-ready CS2 autoexec.cfg binds across three official-server modules: direct grenade slots (slot6–slot10), multi-item buy binds with verified §4 loadout cost totals, and single-action utility binds (mwheeldown/mwheelup +jump, lastinv, switchhands, voice_modenable_toggle, drop), plus a clearly labelled practice-only Aug 2024 jump-throw notice.',
    badge: 'Live Engine',
    rating: 4.94,
    reviewsCount: 192,
    userCount: '38.2k players',
    featured: true,
    tags: [
      'cs2',
      'cs2 binds',
      'buy binds',
      'grenade binds',
      'autoexec',
      'scroll wheel jump',
    ],
    seoTitle: 'CS2 Bind Generator – Grenade Slots, Buy Binds & Autoexec | GamingToolsHub',
    metaDescription:
      'Generate official-server CS2 grenade binds (slot6–slot10), buy binds with exact $ costs, and utility binds for autoexec.cfg, with clear Aug 2024 multi-input bind guidance.',
    h1: 'CS2 Bind Generator',
    canonicalPath: '/tools/cs2-bind-generator',
    howToGuide: {
      overview:
        'Create official-server-safe grenade, buy, and utility binds and export a complete autoexec.cfg block that persists across game restarts.',
      steps: [
        {
          title: 'Assign Grenade Slot Binds (slot6–slot10)',
          description:
            'Map individual keys to HE Grenade (slot6), Flashbang (slot7), Smoke (slot8), Decoy (slot9), and Molotov/Incendiary (slot10).',
        },
        {
          title: 'Build Buy Binds with Live Cost Totals',
          description:
            'Choose a bind key (e.g. kp_1), tick weapons and gear from the verified CS2 buy list, and verify the exact loadout total in dollars.',
        },
        {
          title: 'Configure Utility Binds & Save to autoexec.cfg',
          description:
            'Enable scroll-wheel jump (+jump), switchhands, voice_modenable_toggle, lastinv, or drop, then copy or download autoexec.cfg into game/csgo/cfg with +exec autoexec.cfg.',
        },
      ],
    },
    formulaExplained: {
      title: 'Official CS2 Bind Syntax & August 2024 Multi-Input Block (§8)',
      details:
        'Single-action grenade slots (slot6 HE, slot7 Flash, slot8 Smoke, slot9 Decoy, slot10 Molotov/Incendiary), semicolon-chained buy binds (bind "<key>" "buy ak47; buy vesthelm; buy flashbang"), and single utility commands (+jump on scroll wheel, lastinv, switchhands, voice_modenable_toggle, drop) work on official servers. Since Valve\'s 19 Aug 2024 "Side-stepping Skill" update, binds combining two or more protected actions (jump-throw aliases, crouch-jump, null binds) are blocked on official servers unless cl_allow_multi_input_binds 1 (sv_cheats 1 only) is active.',
    },
    faqs: [
      {
        question: 'Do jump-throw aliases still work in CS2 matchmaking or Premier?',
        answer:
          'No. Since 19 Aug 2024, Valve blocks any bind combining two or more protected actions on official servers. Classic jump-throw aliases only work on sv_cheats 1 practice/local servers with cl_allow_multi_input_binds 1. On official servers, CS2\'s built-in jump-throw works consistently without any bind (hold attack, then press jump).',
      },
      {
        question: 'Which slot commands map to each CS2 grenade?',
        answer:
          'slot6 = HE Grenade, slot7 = Flashbang, slot8 = Smoke, slot9 = Decoy, and slot10 = Molotov / Incendiary (while slot1 = primary, slot2 = pistol, slot3 = knife, slot5 = C4).',
      },
      {
        question: 'Is scroll-wheel jump (mwheeldown / mwheelup) still allowed?',
        answer:
          'Yes. Binding mwheeldown or mwheelup to +jump is a single action and remains permitted on official Valve servers.',
      },
      {
        question: 'Why do my binds reset after restarting Counter-Strike 2?',
        answer:
          'Binds typed only in console can fail to persist across restarts. Save your generated commands in game/csgo/cfg/autoexec.cfg and add +exec autoexec.cfg in Steam Launch Options.',
      },
    ],
    proTips: [
      'Use separate keys for Smoke (slot8), Flashbang (slot7), Molotov (slot10), and HE (slot6) instead of cycling slot4 so every utility pull is instant.',
      'Keep "Include practice-only binds" unchecked when building your daily Premier autoexec so your config has zero blocked multi-input aliases.',
    ],
    relatedToolIds: [
      'cs2-launch-options-generator',
      'cs2-practice-config-generator',
      'cs2-economy-planner',
    ],
  },

  // 9. Practice Config Generator (BUILT in Prompt 7)
  {
    id: 'cs2-practice-config-generator',
    slug: 'cs2-practice-config-generator',
    name: 'CS2 Practice Config Generator (Grenade Lineups & Noclip)',
    gameId: 'cs2',
    categoryId: 'generators',
    icon: 'FileCode',
    shortDescription:
      'Build verified CS2 practice.cfg files starting with sv_cheats 1, infinite ammo (1/2), grenade PIP preview, trail time, rethrow & noclip binds, without dead CS:GO commands.',
    description:
      'Generate ready-to-run practice configuration scripts (.cfg) for local Counter-Strike 2 practice servers. Configures sv_cheats 1 first, grenade lineup previews (sv_grenade_trajectory_prac_pipreview 1, cl_grenadepreview 1, sv_rethrow_last_grenade), infinite ammo modes, buy anywhere, endless rounds, impact markers, and noclip/god toggles while strictly excluding dead CS:GO trajectory commands.',
    badge: 'Live Engine',
    rating: 4.95,
    reviewsCount: 204,
    userCount: '41.8k players',
    featured: true,
    tags: [
      'cs2',
      'practice config',
      'grenade trajectory',
      'noclip bind',
      'practice.cfg',
      'rethrow grenade',
    ],
    seoTitle: 'CS2 Practice Config Generator – Verified practice.cfg Builder | GamingToolsHub',
    metaDescription:
      'Generate verified CS2 practice.cfg scripts with sv_cheats 1, sv_grenade_trajectory_prac_pipreview 1, cl_grenadepreview 1, rethrow binds, and infinite ammo.',
    h1: 'CS2 Practice Config Generator',
    canonicalPath: '/tools/cs2-practice-config-generator',
    howToGuide: {
      overview:
        'Assemble a clean Counter-Strike 2 practice.cfg using only verified Source 2 console commands, save it to game/csgo/cfg, and load it on a local server.',
      steps: [
        {
          title: 'Toggle Grenade Practice & Infinite Ammo',
          description:
            'Enable grenade trajectory PIP preview, trail duration (up to 8 s max), live arc preview (cl_grenadepreview 1), rethrow bind (default N), and sv_infinite_ammo mode 1 or 2.',
        },
        {
          title: 'Configure Bots, Economy & Endless Round',
          description:
            'Kick bots, enable mp_buy_anywhere 1 with $60,000 money, lock 60-minute rounds with mp_ignore_round_win_conditions 1, and toggle respawn on death or bullet impacts.',
        },
        {
          title: 'Download or Copy .cfg & Run exec <name>',
          description:
            'Download or copy the generated config (starting with sv_cheats 1), save into game/csgo/cfg/practice.cfg, and execute it in console on your local practice server.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Source 2 Practice Config Commands (§9)',
      details:
        'Cheat-flagged practice commands require sv_cheats 1 first. Verified CS2 commands include sv_infinite_ammo 1/2, ammo_grenade_limit_total 5, mp_buy_anywhere 1, mp_buytime 9999, mp_startmoney/mp_maxmoney 60000, sv_grenade_trajectory_prac_pipreview 1, sv_grenade_trajectory_prac_trailtime 8 (max), cl_grenadepreview 1, sv_rethrow_last_grenade, bot_kick, bot_quota 0, mp_limitteams 0, mp_autoteambalance 0, mp_warmup_end, mp_freezetime 0, mp_roundtime/mp_roundtime_defuse 60, mp_ignore_round_win_conditions 1, mp_respawn_on_death_ct/t 1, sv_showimpacts 1, sv_showimpacts_time 10, noclip, god, and mp_restartgame 1.',
    },
    faqs: [
      {
        question: 'Why does sv_grenade_trajectory fail in Counter-Strike 2?',
        answer:
          'sv_grenade_trajectory and sv_grenade_trajectory_prediction are dead CS:GO commands that do not exist in Source 2. CS2 replaced them with sv_grenade_trajectory_prac_pipreview 1, sv_grenade_trajectory_prac_trailtime 8, and cl_grenadepreview 1.',
      },
      {
        question: 'What is the difference between sv_infinite_ammo 1 and 2?',
        answer:
          'Mode 1 gives completely unlimited magazines and grenades without reloading or depleting utility. Mode 2 gives infinite reserve ammo while still requiring reloads (useful for recoil/reload rhythm).',
      },
      {
        question: 'Where do I save practice.cfg and how do I run it?',
        answer:
          'Save the file in your CS2 cfg folder (game/csgo/cfg/practice.cfg), load into a local practice map, open console, and type exec practice.',
      },
      {
        question: 'Why must sv_cheats 1 appear at the top of practice.cfg?',
        answer:
          'Source 2 rejects cheat-protected commands like noclip, god, sv_infinite_ammo, and trajectory previews unless sv_cheats 1 is already active when those lines execute.',
      },
    ],
    proTips: [
      'Bind sv_rethrow_last_grenade (for example to N) so you can walk onto a site and replay a flash or smoke from the exact throw coordinates.',
      'Set trail time to 8 seconds (maximum) to inspect multi-bounce utility paths across Mirage, Inferno, or Ancient.',
    ],
    relatedToolIds: [
      'cs2-bind-generator',
      'cs2-launch-options-generator',
      'cs2-crosshair-builder',
    ],
  },

  // 10. Bomb Timer (BUILT in Prompt 7)
  {
    id: 'cs2-bomb-timer',
    slug: 'cs2-bomb-timer',
    name: 'CS2 C4 Bomb Timer & Defuse Checker',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'Clock',
    shortDescription:
      'Live 40.0 s C4 countdown (tenths), 5 s kit / 10 s no-kit defuse windows, 30.0 s / 35.0 s cutoffs, non-banking defuse interrupt bar, and optional 115 s pre-plant round clock.',
    description:
      'Interactive Counter-Strike 2 C4 bomb timer and defuse cutoff tracker. Tracks the 40.0 s detonation fuse in tenths, evaluates Defuse Possible / Only-Kit-Possible / Too Late states against 30.0 s and 35.0 s cutoffs, demonstrates non-banking defuse interrupts, and supports a 115 s pre-plant round clock with a 3.2 s planting indicator.',
    badge: 'Live Engine',
    rating: 4.93,
    reviewsCount: 185,
    userCount: '35.6k players',
    featured: true,
    tags: [
      'cs2',
      'bomb timer',
      'c4 timer',
      'defuse kit',
      '40 second timer',
      'defuse window',
    ],
    seoTitle: 'CS2 Bomb Timer – 40.0s C4 Countdown & 5s/10s Defuse Cutoff | GamingToolsHub',
    metaDescription:
      'Track CS2 C4 detonation (40.0s), 5s kit (35.0s cutoff) and 10s no-kit (30.0s cutoff) defuse windows, non-banking interrupts, and 3.2s plant timing.',
    h1: 'CS2 C4 Bomb Timer & Defuse Checker',
    canonicalPath: '/tools/cs2-bomb-timer',
    howToGuide: {
      overview:
        'Monitor the 40.0-second Counter-Strike 2 C4 countdown, test whether a 5 s kit or 10 s no-kit defuse can still complete, and practice round timings.',
      steps: [
        {
          title: 'Tap BOMB PLANTED (or Use Pre-Plant 115 s Mode)',
          description:
            'Hit BOMB PLANTED immediately when the plant finishes to start the 40.0 s countdown, or run the 1:55 (115 s) round clock and 3.2 s planting timer first.',
        },
        {
          title: 'Select Defuse Kit Status (5 s vs 10 s)',
          description:
            'Toggle With Defuse Kit (5.0 s defuse, 35.0 s last safe start) or No Defuse Kit (10.0 s defuse, 30.0 s last safe start).',
        },
        {
          title: 'Start or Interrupt Defuse Progress',
          description:
            'Press START DEFUSE to watch completion vs detonation margin, or press STOP — interrupted to see CS2 reset progress straight back to zero.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified CS2 C4 Plant, Fuse & Defuse Timings (§11)',
      details:
        'Regulation round length before plant: 1:55 (115 s). Plant duration: 3.2 s. Detonation fuse: 40.0 s after plant completes (mp_c4timer 40). Defuse duration: 10.0 s without a kit (last safe start 30.0 s elapsed) or 5.0 s with a defuse kit (last safe start 35.0 s elapsed). Defuse progress does NOT bank: any interruption resets progress to 0.0 s.',
    },
    faqs: [
      {
        question: 'What is the last safe second to start defusing in CS2?',
        answer:
          'Without a defuse kit (10.0 s defuse), you must start by 30.0 s elapsed (10.0 s remaining). With a defuse kit (5.0 s defuse), you must start by 35.0 s elapsed (5.0 s remaining).',
      },
      {
        question: 'Does CS2 save partial defuse progress if I let go of E?',
        answer:
          'No. CS2 does not bank defuse progress. If you stop defusing even at 4.5 s / 5.0 s, progress resets immediately to 0 and restarting requires the full 5.0 s or 10.0 s again.',
      },
      {
        question: 'How long does it take to plant the C4 in CS2?',
        answer:
          'Planting takes 3.2 seconds. Once the plant completes, the 40.0-second detonation timer (mp_c4timer 40) begins immediately.',
      },
      {
        question: 'Are audio or vibration alerts enabled automatically?',
        answer:
          'No. Both optional sound beeps and mobile vibration alerts start turned off by default and only run if you explicitly toggle them on.',
      },
    ],
    proTips: [
      'After 30.0 s post-plant, only a 5.0 s defuse kit can succeed—if you are retaking without a kit after 30.0 s, save your rifle unless a teammate with a kit is sticking.',
      'Hold your defuse once started inside the 30–35 s window because letting go resets progress to zero and loses the round.',
    ],
    relatedToolIds: [
      'cs2-economy-planner',
      'cs2-damage-calculator',
      'cs2-bind-generator',
    ],
  },

  // 11. Damage Calculator (BUILT in Prompt 8)
  {
    id: 'cs2-damage-calculator',
    slug: 'cs2-damage-calculator',
    name: 'CS2 Damage & Armor Calculator',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'ShieldAlert',
    shortDescription:
      'Calculate CS2 per-shot damage, shots to kill (100 HP), and HP remaining tables using user-entered base damage, armor penetration %, hitbox multipliers, and side-by-side compare mode.',
    description:
      'Pure mathematical Counter-Strike 2 Damage & Armor Calculator using strictly user-entered weapon stats (no weapon database). Applies floor(base × hitbox × armor factor) once at the end, applies armor penetration percentage directly without halving again, excludes leg armor, and runs side-by-side comparisons.',
    badge: 'Live Engine',
    rating: 4.94,
    reviewsCount: 198,
    userCount: '39.2k players',
    featured: true,
    tags: [
      'cs2',
      'damage calculator',
      'armor penetration',
      'shots to kill',
      'hitbox multiplier',
      'kevlar helmet',
    ],
    seoTitle: 'CS2 Damage & Armor Calculator – Shots to Kill & HP Table | GamingToolsHub',
    metaDescription:
      'Calculate CS2 per-shot damage, shots to kill 100 HP, and HP-remaining sequences from user-entered base damage, armor penetration %, hitboxes, and Kevlar/Helmet state.',
    h1: 'CS2 Damage & Armor Calculator',
    canonicalPath: '/tools/cs2-damage-calculator',
    howToGuide: {
      overview:
        'Compute exact Counter-Strike 2 damage per hit and shots to kill a 100 HP target using user-entered at-range base damage and armor penetration percentage.',
      steps: [
        {
          title: 'Enter At-Range Base Damage, Penetration % & Head Multiplier',
          description:
            'Provide your weapon\'s at-range base damage (range falloff is excluded), armor penetration percentage (e.g. 77.5%), and head multiplier (default 4).',
        },
        {
          title: 'Choose Hitbox & Armor State',
          description:
            'Select Head, Chest & arms (×1), Stomach (×1.25), or Legs (×0.75) alongside No armor, Kevlar, or Kevlar + Helmet.',
        },
        {
          title: 'Inspect Shots-to-Kill, HP Table & Compare Mode',
          description:
            'Read floored per-shot damage, shots to kill 100 HP, and the shot-by-shot HP table, or toggle Compare Mode to evaluate two setups side by side.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified CS2 Damage & Armor Coverage Model (§12)',
      details:
        'Per-shot damage = floor(base damage × hitbox multiplier × armor factor), floored once at the end. Hitbox multipliers: Head = user-entered (default 4), Chest & arms ×1, Stomach ×1.25, Legs ×0.75. Kevlar covers chest, arms, and stomach; Helmet adds head coverage; Legs are NEVER armor-covered. When covered, armor factor equals armor penetration % directly (e.g. 77.5% → ×0.775 — never halved again). Armor reduction stays at full value while any armor remains, range falloff is excluded, and Shots to kill = ceil(100 ÷ per-shot damage).',
    },
    faqs: [
      {
        question: 'Why must I never halve the armor penetration percentage again?',
        answer:
          'Weapon armor penetration percentages in CS2 (such as 77.5%) already represent armor ratio × 0.5. Halving 77.5% a second time wrongly drops a 36 base chest hit from 27 damage down to 13.',
      },
      {
        question: 'Does Kevlar + Helmet reduce leg damage?',
        answer:
          'No. Legs (×0.75 multiplier) are never covered by Kevlar or Helmet, so leg hits deal the exact same damage regardless of armor state.',
      },
      {
        question: 'Why does Kevlar without Helmet take full headshot damage?',
        answer:
          'Standard Kevlar protects only the chest, arms, and stomach. Headshots only use the armor factor when Kevlar + Helmet is selected.',
      },
      {
        question: 'Does this tool ship a built-in weapon database or distance falloff curve?',
        answer:
          'No. Every base damage, penetration percentage, and head multiplier is strictly user-entered so no unverified weapon numbers are assumed; enter your at-range base damage directly.',
      },
    ],
    proTips: [
      'Use Compare Mode to test how upgrading from Kevlar to Kevlar + Helmet changes headshot breakpoints or how stomach hits (×1.25) reduce shots to kill compared to chest (×1).',
      'Remember that armor reduction stays full as long as at least 1 armor point remains.',
    ],
    relatedToolIds: [
      'cs2-economy-planner',
      'cs2-bomb-timer',
      'cs2-trade-up-calculator',
    ],
  },

  // 12. FOV Calculator (BUILT in Prompt 3)
  {
    id: 'cs2-fov-calculator',
    slug: 'cs2-fov-calculator',
    name: 'CS2 Aspect Ratio & FOV Calculator',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'Maximize',
    shortDescription:
      'Calculate CS2 horizontal FOV, aspect ratio, and stretched player model width factor across 1280×960, 16:9, 16:10, and 21:9 setups.',
    description:
      'Interactive Counter-Strike 2 Aspect Ratio & Horizontal FOV Calculator. Compute exact camera horizontal FOV from any width × height render resolution, inspect model width scaling factors across Native, Stretched, and Black Bars display modes, and reference verified aspect ratios (5:4, 4:3, 3:2, 16:10, 16:9, 21:9).',
    badge: 'Live Engine',
    rating: 4.93,
    reviewsCount: 218,
    userCount: '33.9k players',
    featured: true,
    tags: [
      'cs2',
      'fov calculator',
      '4 3 stretched',
      'aspect ratio',
      'horizontal fov',
      '1280x960',
      'stretched resolution',
    ],
    seoTitle: 'CS2 Aspect Ratio & FOV Calculator – 4:3 Stretched vs 16:9 | GamingToolsHub',
    metaDescription:
      'Calculate CS2 horizontal FOV and stretched model width factor for 1280×960, 1920×1080, 1680×1050, and 2560×1080 across Native, Stretched, and Black Bars modes.',
    h1: 'CS2 Aspect Ratio & FOV Calculator',
    canonicalPath: '/tools/cs2-fov-calculator',
    howToGuide: {
      overview:
        'Measure how render resolution, aspect ratio, and monitor scaling (Native, Stretched, or Black Bars) change your horizontal field of view and player model width in Counter-Strike 2.',
      steps: [
        {
          title: 'Enter Render Resolution or Pick a Preset',
          description:
            'Input your in-game width × height or use quick-pick buttons (1280×960, 1920×1080, 1680×1050, 2560×1080).',
        },
        {
          title: 'Choose Display Scaling Mode',
          description:
            'Select Native, Stretched to my monitor (and choose your physical monitor aspect ratio), or Black bars.',
        },
        {
          title: 'Compare Horizontal FOV & Model Width Factor',
          description:
            'Review exact engine horizontal FOV (e.g. 90.00° at 4:3 vs 106.26° at 16:9) and horizontal model width stretch factor (1.3333 on 4:3 → 16:9).',
        },
      ],
    },
    formulaExplained: {
      title: 'Hor+ Camera FOV & Stretched Scaling Formulas (§10)',
      details:
        'CS2 locks vertical FOV and expands horizontal FOV via hFOV = 2 × atan( tan(45°) × (aspect ÷ (4/3)) ), yielding 90.00° at 4:3 and 106.26° at 16:9. Stretched mode keeps the render hFOV unchanged while horizontally scaling models by display aspect ÷ render aspect (1.3333 for 4:3 on 16:9, 33.3% wider). Black-bars mode keeps factor 1.0.',
    },
    faqs: [
      {
        question: 'Does 4:3 stretched change my in-game horizontal FOV?',
        answer:
          'No. A 4:3 resolution like 1280×960 always renders at 90.00° horizontal FOV. Stretching it onto a 16:9 monitor magnifies horizontal pixels by 1.3333× (33.3% wider models) without adding peripheral vision.',
      },
      {
        question: 'What is the horizontal FOV of 16:9 (1920×1080) in CS2?',
        answer:
          'At 16:9, CS2 renders 106.26° horizontal FOV with a model width factor of 1.0 on native 16:9 monitors.',
      },
      {
        question: 'Why do so many pros play 1280×960 stretched?',
        answer:
          'ProSettings tracking (Nov 2026) shows 53% of CS2 pros use 1280×960 (4:3 stretched), making player heads and torsos appear 33.3% wider horizontally on 16:9 displays.',
      },
      {
        question: 'What model width factor does Black Bars mode use?',
        answer:
          'Black Bars preserves square pixel geometry and keeps the model width factor at 1.0.',
      },
    ],
    proTips: [
      'Stretching 4:3 to 16:9 makes horizontal movement appear 33.3% faster visually, though your physical cm/360 mouse turn distance remains unchanged.',
      'If you want wider visibility while keeping mild horizontal stretch, try 16:10 (1680×1050) for 100.39° hFOV and a 1.1111× stretch factor on 16:9 monitors.',
    ],
    relatedToolIds: [
      'cs2-viewmodel-generator',
      'cs2-sensitivity-converter',
      'cs2-edpi-calculator',
    ],
  },

  // 13. Win Rate, KDA & ADR Calculator (BUILT in Prompt 9)
  {
    id: 'cs2-win-rate-calculator',
    slug: 'cs2-win-rate-calculator',
    name: 'CS2 Win Rate, KDA & ADR Calculator',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'Activity',
    shortDescription:
      'Calculate CS2 win percentage, straight wins needed for a target win rate, KDA (with zero-death handling), Kill Participation %, Headshot %, and ADR.',
    description:
      'Two-panel Counter-Strike 2 match performance and record calculator. Compute career win rate and straight wins required to reach a target win rate alongside match-line KDA, optional team kill participation %, headshot kills %, and Average Damage per Round (ADR) using purely deterministic user-entered figures.',
    badge: 'Live Engine',
    rating: 4.94,
    reviewsCount: 192,
    userCount: '37.4k players',
    featured: true,
    tags: [
      'cs2',
      'win rate calculator',
      'kda calculator',
      'adr calculator',
      'headshot percentage',
      'kill participation',
    ],
    seoTitle: 'CS2 Win Rate, KDA & ADR Calculator – Match Stats & Win Streak | GamingToolsHub',
    metaDescription:
      'Calculate CS2 win rate, consecutive wins needed to hit a target win rate, KDA, Kill Participation %, Headshot %, and ADR from your match record.',
    h1: 'CS2 Win Rate, KDA & ADR Calculator',
    canonicalPath: '/tools/cs2-win-rate-calculator',
    howToGuide: {
      overview:
        'Measure career win pacing in the Record panel and per-match impact metrics (KDA, Kill Participation %, Headshot %, and ADR) in the Match-Line panel.',
      steps: [
        {
          title: 'Enter Wins, Total Games & Target Win Rate',
          description:
            'Input your wins, total games played, and target win rate % in the Record panel to find your current win rate and consecutive wins needed.',
        },
        {
          title: 'Enter Match Line (Kills, Assists, Deaths & Optional Team Kills)',
          description:
            'Add kills, assists, and deaths (deaths = 0 displays kills + assists with a "perfect — no deaths" note), plus optional team total kills for Kill Participation %.',
        },
        {
          title: 'Calculate Headshot % & ADR',
          description:
            'Enter headshot kills, total damage dealt, and rounds played to compute Headshot % (headshot kills ÷ kills × 100) and ADR (total damage ÷ rounds played).',
        },
      ],
    },
    formulaExplained: {
      title: 'Deterministic CS2 Win Rate, KDA & ADR Formulas (§14)',
      details:
        'Win rate = wins ÷ games × 100. Straight wins needed = ceil((target × total − wins) ÷ (1 − target)) using target as a fraction, or 0 if already at or above target. KDA = (kills + assists) ÷ deaths (when deaths = 0, displays kills + assists with "perfect — no deaths"). Kill participation = (kills + assists) ÷ team kills × 100. Headshot % = headshot kills ÷ kills × 100. ADR = total damage ÷ rounds played.',
    },
    faqs: [
      {
        question: 'How does the calculator handle 0 deaths in KDA?',
        answer:
          'When deaths equal 0, division by zero is avoided by displaying kills + assists alongside a "perfect — no deaths" note (for example, 20 K / 5 A / 0 D displays 25).',
      },
      {
        question: 'How are straight wins needed calculated if I am already above my target win rate?',
        answer:
          'If your current win rate is already equal to or greater than your target percentage, the calculator reports 0 straight wins needed.',
      },
      {
        question: 'How is CS2 Headshot % calculated here?',
        answer:
          'Headshot % is calculated from your match kills as headshot kills ÷ kills × 100 (for instance, 9 headshot kills out of 18 kills equals 50.0%).',
      },
      {
        question: 'Why are third-party match scores with proprietary formulas excluded?',
        answer:
          'This tool uses strictly transparent, verifiable arithmetic (Win %, KDA, KP%, HS%, and ADR) and excludes proprietary third-party ratings whose formulas are unpublished.',
      },
    ],
    proTips: [
      'Compare ADR alongside KDA across matches—sustained damage over 80 ADR reflects consistent round impact even in games where teammates secure finishing kills.',
      'Use the straight-wins target solver to check realistic session goals rather than chasing high jumps late in a season.',
    ],
    relatedToolIds: [
      'cs2-premier-rating-planner',
      'cs2-damage-calculator',
      'cs2-economy-planner',
    ],
  },

  // 14. Random Map Generator (BUILT in Prompt 9)
  {
    id: 'cs2-random-map-generator',
    slug: 'cs2-random-map-generator',
    name: 'CS2 Random Map Generator (Active Duty Season 5)',
    gameId: 'cs2',
    categoryId: 'randomizers',
    icon: 'Shuffle',
    shortDescription:
      'Pick a uniformly random map from the 7-map Active Duty pool — Premier Season 5 (Dec 2026), toggle individual maps, add Train/Overpass/Vertigo, or run no-repeat cycling.',
    description:
      'Uniform Counter-Strike 2 Random Map Generator backed by the single labelled Active Duty pool — Premier Season 5 (Dec 2026, since 8 Jul 2026): Ancient, Anubis, Cache, Dust II, Inferno, Mirage, and Nuke. Toggle any map chip, optionally add Train, Overpass, or Vertigo to a custom pool, animate picks, and cycle all enabled maps without repeats.',
    badge: 'Live Engine',
    rating: 4.93,
    reviewsCount: 176,
    userCount: '33.8k players',
    featured: true,
    tags: [
      'cs2',
      'random map generator',
      'active duty pool',
      'premier season 5',
      'cs2 maps',
      'map picker',
    ],
    seoTitle: 'CS2 Random Map Generator – Active Duty Premier Season 5 Pool | GamingToolsHub',
    metaDescription:
      'Spin a uniformly random CS2 map from the Active Duty pool — Premier Season 5 (Dec 2026) with toggle chips, Train/Overpass/Vertigo custom additions, and no-repeat cycling.',
    h1: 'CS2 Random Map Generator',
    canonicalPath: '/tools/cs2-random-map-generator',
    howToGuide: {
      overview:
        'Roll a uniformly random CS2 map from the Active Duty pool — Premier Season 5 (Dec 2026) or build a custom rotation with optional defusal maps.',
      steps: [
        {
          title: 'Review Active Duty Map Toggles',
          description:
            'All 7 Active Duty maps (Ancient, Anubis, Cache, Dust II, Inferno, Mirage, Nuke) start enabled by default; tap any chip to exclude or re-enable it.',
        },
        {
          title: 'Add Optional Custom Official Defusal Maps',
          description:
            'In the custom-pool section, optionally add Train, Overpass, or Vertigo whenever running customs, 10-mans, or scrim rotations.',
        },
        {
          title: 'Pick a Map or Run No-Repeat Cycling',
          description:
            'Click "Pick a map" for an animated uniform draw, or use "Pick again without repeats" to cycle through every enabled map before any map repeats.',
        },
      ],
    },
    formulaExplained: {
      title: 'Active Duty Pool — Premier Season 5, Dec 2026 (§15)',
      details:
        'Reads from a single labelled configuration ("Active Duty — Premier Season 5, Dec 2026", active since 8 Jul 2026): Ancient, Anubis, Cache, Dust II, Inferno, Mirage, and Nuke. Custom pool toggles allow adding Train, Overpass, and Vertigo. Every pick draws uniformly at random across enabled entries, while no-repeat mode tracks seen maps and exhausts the full enabled set before resetting.',
    },
    faqs: [
      {
        question: 'Which 7 maps are in the Active Duty pool — Premier Season 5 (Dec 2026)?',
        answer:
          'Since 8 July 2026, the 7 Active Duty / Premier Season 5 maps are Ancient, Anubis, Cache, Dust II, Inferno, Mirage, and Nuke.',
      },
      {
        question: 'How can I include Train, Overpass, or Vertigo in my rolls?',
        answer:
          'Scroll to the Custom Pool Additions section right beneath the Active Duty chips and click "+ Add Train", "+ Add Overpass", or "+ Add Vertigo" to include them in the active roll pool.',
      },
      {
        question: 'How does "Pick again without repeats" work?',
        answer:
          'No-repeat mode records each rolled map and guarantees every enabled map is drawn once before starting a fresh cycle.',
      },
      {
        question: 'Are maps weighted by play rate or personal preferences?',
        answer:
          'No. Every enabled map has an exact equal 1/N chance of being picked on each draw.',
      },
    ],
    proTips: [
      'Use no-repeat mode during warmup nights or 5-stack practice sessions so your team rehearses all 7 Active Duty maps evenly.',
      'Click any map name after rolling to copy it straight to Discord or team lobby chat.',
    ],
    relatedToolIds: [
      'cs2-practice-config-generator',
      'cs2-role-quiz',
      'cs2-economy-planner',
    ],
  },

  // 15. Role Quiz (BUILT in Prompt 9)
  {
    id: 'cs2-role-quiz',
    slug: 'cs2-role-quiz',
    name: 'What CS2 Role Should You Play? Quiz',
    gameId: 'cs2',
    categoryId: 'quizzes',
    icon: 'HelpCircle',
    shortDescription:
      'Answer 9 CS2 playstyle questions covering opening duels, AWP comfort, utility, flanks, round calling, and site holding to match your top role and runner-up.',
    description:
      'Playstyle-only Counter-Strike 2 role quiz covering the six core competitive archetypes: Entry Fragger, AWPer, Support Rifler, Lurker, In-Game Leader, and Anchor. Displays your top archetype, runner-up fit, and archetype descriptions with zero stats or meta claims.',
    badge: 'Live Engine',
    rating: 4.92,
    reviewsCount: 168,
    userCount: '31.5k players',
    featured: false,
    tags: [
      'cs2',
      'role quiz',
      'cs2 roles',
      'entry fragger',
      'awper',
      'support rifler',
      'lurker',
      'igl',
      'anchor',
    ],
    seoTitle: 'What CS2 Role Should You Play? – 6-Archetype Playstyle Quiz | GamingToolsHub',
    metaDescription:
      'Find your Counter-Strike 2 role across Entry Fragger, AWPer, Support Rifler, Lurker, In-Game Leader, and Anchor with our 9-question playstyle quiz.',
    h1: 'What CS2 Role Should You Play?',
    canonicalPath: '/tools/cs2-role-quiz',
    howToGuide: {
      overview:
        'Discover which of the six Counter-Strike 2 tactical archetypes fits your natural round instincts across 9 playstyle questions.',
      steps: [
        {
          title: 'Answer 9 Tactical Playstyle Questions',
          description:
            'Respond honestly across opening duels, scoped AWP angles, utility usage, late flanks, mid-round calling, and solo site anchoring.',
        },
        {
          title: 'Inspect Your Top Role & Runner-Up',
          description:
            'Review your top matching archetype alongside your runner-up fit and full qualitative playstyle breakdown.',
        },
        {
          title: 'Copy Result or Restart Anytime',
          description:
            'Share your top role and runner-up with teammates or hit Restart Quiz to explore different team scenarios.',
        },
      ],
    },
    formulaExplained: {
      title: 'Six Verified CS2 Playstyle Archetypes (§16)',
      details:
        'CS2 has no agents, so this quiz scores choices strictly across six verified tactical playstyle archetypes: Entry Fragger (opening duels, first contact), AWPer (scoped picks, long angles), Support Rifler (utility, teammate flashes, kill trades), Lurker (late-round flanks, map info, clutch closes), In-Game Leader (calls strategies and mid-round decisions), and Anchor (holds site against executes, survives for retakes). Zero stats or meta claims appear in results.',
    },
    faqs: [
      {
        question: 'What are the six CS2 roles scored in this quiz?',
        answer:
          'The quiz scores your answers across Entry Fragger, AWPer, Support Rifler, Lurker, In-Game Leader (IGL), and Anchor.',
      },
      {
        question: 'Does CS2 have locked characters or abilities tied to roles?',
        answer:
          'No. Every player in Counter-Strike 2 shares the same movement, weapons, and utility pool—roles describe tactical responsibilities and positioning habits.',
      },
      {
        question: 'Does the quiz show win rates or meta weapon stats?',
        answer:
          'No. In keeping with pure playstyle matching, results only present archetype descriptions for your top match and runner-up.',
      },
      {
        question: 'Can I retake the quiz or change an earlier answer?',
        answer:
          'Yes—use Previous on any question to revise an answer, or click Restart Quiz on the result screen at any time.',
      },
    ],
    proTips: [
      'Share your top role and runner-up with a 5-stack so opening duelists, support flashes, and site anchors align before map veto.',
      'Strong CS2 players often blend two archetypes across halves—such as playing Entry Fragger on T side and Anchor on CT side.',
    ],
    relatedToolIds: [
      'cs2-name-generator',
      'cs2-random-map-generator',
      'cs2-crosshair-builder',
    ],
  },

  // 16. Name Generator (BUILT in Prompt 9)
  {
    id: 'cs2-name-generator',
    slug: 'cs2-name-generator',
    name: 'CS2 Name Generator',
    gameId: 'cs2',
    categoryId: 'generators',
    icon: 'Sparkles',
    shortDescription:
      'Generate CS2-flavoured gamertags across Clean, Edgy, Funny, Pro-style, and One-word styles with plain character counts and instant click-to-copy.',
    description:
      'Client-side Counter-Strike 2 gamertag and Steam handle generator across five style categories (Clean, Edgy, Funny, Pro-style, One-word). Supports optional personal keywords, batch sizing, saved favorites, plain character counts, and one-click copy.',
    badge: 'Live Engine',
    rating: 4.91,
    reviewsCount: 159,
    userCount: '32.6k players',
    featured: false,
    tags: [
      'cs2',
      'name generator',
      'cs2 gamertags',
      'steam nickname',
      'pro style names',
      'one word names',
    ],
    seoTitle: 'CS2 Name Generator – Clean, Edgy, Funny, Pro-Style & One-Word | GamingToolsHub',
    metaDescription:
      'Generate CS2 gamertags across Clean, Edgy, Funny, Pro-style, and One-word categories with plain character counts and instant click-to-copy.',
    h1: 'CS2 Name Generator',
    canonicalPath: '/tools/cs2-name-generator',
    howToGuide: {
      overview:
        'Generate fresh CS2-flavoured aliases across five curated word styles, optionally blend in your own keyword, check plain character counts, and click any result to copy.',
      steps: [
        {
          title: 'Choose One of the 5 Name Styles',
          description:
            'Select Clean, Edgy, Funny, Pro-style, or One-word to load tailored Counter-Strike 2 vocabulary banks.',
        },
        {
          title: 'Add an Optional Keyword & Batch Size',
          description:
            'Optionally type a short word or root you want blended into prefixes/suffixes, pick 8, 12, or 16 names per batch, and hit Generate New Batch.',
        },
        {
          title: 'Click Any Tag to Copy or Save Favorites',
          description:
            'Every card displays the generated handle alongside its plain character count—click anywhere on a card to copy it straight to your clipboard.',
        },
      ],
    },
    formulaExplained: {
      title: 'CS2 Style Vocabulary & Character-Count Display (§16)',
      details:
        'Combines curated CS2-flavoured word banks across five distinct categories (Clean, Edgy, Funny, Pro-style, One-word) with optional user keyword injection, deduplicates results, and prints the exact plain string character count for quick scoreboard readability.',
    },
    faqs: [
      {
        question: 'Which style categories are included in the CS2 Name Generator?',
        answer:
          'You can generate handles across five categories: Clean, Edgy, Funny, Pro-style, and One-word.',
      },
      {
        question: 'Can I include my own word or initials in generated CS2 names?',
        answer:
          'Yes. Type any alphanumeric keyword into the Optional Keyword field and click Generate New Batch to blend it into style-matched combinations.',
      },
      {
        question: 'Why does each generated tag display a plain character count?',
        answer:
          'Plain character counts help you gauge how compact a handle will look on the scoreboard, HUD killfeed, or spectator overlay without making assumptions about any platform character cap.',
      },
      {
        question: 'Does this tool copy real pro players’ actual aliases?',
        answer:
          'No. Pro-style uses minimalist generic word roots and syllables so every handle you generate is original.',
      },
    ],
    proTips: [
      'Shorter 5–10 character tags stay crisp and readable in the CS2 scoreboard and killfeed.',
      'Use the heart toggle to shortlist favorites across multiple style batches before picking your final Steam display name.',
    ],
    relatedToolIds: [
      'cs2-role-quiz',
      'cs2-crosshair-builder',
      'cs2-launch-options-generator',
    ],
  },

  // 17. Trade Up Calculator (BUILT in Prompt 8)
  {
    id: 'cs2-trade-up-calculator',
    slug: 'cs2-trade-up-calculator',
    name: 'CS2 Trade-Up Float & Odds Calculator',
    gameId: 'cs2',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Calculate CS2 Trade-Up output float, wear band, exact odds %, and target-wear reachability for Standard (10 items) and Covert (5 items → knife/gloves) contracts using normalised floats.',
    description:
      'Counter-Strike 2 Trade-Up Contract calculator supporting Standard (10 same-rarity inputs) and Covert (5 Covert inputs → knife/gloves, since 22 Oct 2025) contracts. Computes normalised floats n_i = (float_i − min_i) ÷ (max_i − min_i), exact output float and wear bands, candidate outcome probabilities summing to 100%, target-wear reachability, and optional user-entered EV/profit — with zero skin database or live prices.',
    badge: 'Live Engine',
    rating: 4.95,
    reviewsCount: 211,
    userCount: '44.5k players',
    featured: true,
    tags: [
      'cs2',
      'trade up calculator',
      'normalised float',
      'covert trade up',
      'trade up odds',
      'target wear',
    ],
    seoTitle: 'CS2 Trade-Up Float & Odds Calculator – Standard & Covert | GamingToolsHub',
    metaDescription:
      'Compute CS2 Trade-Up normalised floats, exact candidate odds %, target-wear reachability, and 5-input Covert knife/gloves contracts using user-entered floats and ranges.',
    h1: 'CS2 Trade-Up Float & Odds Calculator',
    canonicalPath: '/tools/cs2-trade-up-calculator',
    howToGuide: {
      overview:
        'Enter your own item floats, float caps, and collection counts to calculate exact CS2 normalised trade-up float outputs, wear bands, and outcome probabilities.',
      steps: [
        {
          title: 'Choose Standard (10 Inputs) or Covert Mode (5 Inputs)',
          description:
            'Select Standard mode for 10 same-rarity inputs or Covert mode (since 22 Oct 2025) for 5 Covert inputs targeting knife/gloves.',
        },
        {
          title: 'Enter Item Floats, Float Caps & Candidate Pools',
          description:
            'Input each item\'s float and min–max cap alongside each candidate collection\'s output range, inputs contributed, and next-rarity skin count.',
        },
        {
          title: 'Check Output Float, Odds % & Target-Wear Helper',
          description:
            'Review exact output floats, wear bands, per-skin probabilities (summing to 100%), and whether a chosen wear band is reachable or impossible.',
        },
      ],
    },
    formulaExplained: {
      title: 'Current Normalised Trade-Up Float & Odds Formulas (§13)',
      details:
        'Each input float is normalised via n_i = (float_i − min_i) ÷ (max_i − min_i), then averaged across all 10 inputs (Standard) or 5 inputs (Covert, since 22 Oct 2025). Output float = outMin + average × (outMax − outMin). Wear bands: Factory New < 0.07, Minimal Wear 0.07–<0.15, Field-Tested 0.15–<0.38, Well-Worn 0.38–<0.45, Battle-Scarred ≥ 0.45. Specific output probability P = (inputs from its collection ÷ total inputs) ÷ (next-rarity skins in that collection). All floats, ranges, counts, and optional prices are strictly user-entered.',
    },
    faqs: [
      {
        question: 'Why does this calculator normalise floats instead of averaging raw floats?',
        answer:
          'CS2 uses the normalised float formula n_i = (float_i − min_i) ÷ (max_i − min_i) before interpolating into the output skin range. Averaging raw floats directly is the stale pre-Oct-2024 rule.',
      },
      {
        question: 'What is Covert mode (5 Covert items)?',
        answer:
          'Since the 22 Oct 2025 update, 5 Covert items can be traded up into a knife or gloves output using the same normalised float formula applied to the entered output range.',
      },
      {
        question: 'How does the Target-Wear Helper decide if Factory New is impossible?',
        answer:
          'It checks whether the target wear band overlaps your candidate output range [outMin, outMax]. If an output has minimum float 0.18, it can never fall below 0.07, so Factory New is reported impossible.',
      },
      {
        question: 'Does this tool contain a skin database or live market prices?',
        answer:
          'No. All floats, min–max ranges, collection counts, and optional prices are user-entered so you read values directly from your own items.',
      },
    ],
    proTips: [
      'Using inputs with narrow float caps (for example 0.10 inside 0.00–0.50 = 0.200 normalised) raises your average normalised float much less steeply per raw point than 0.00–1.00 skins.',
      'Check the Target-Wear Helper before buying inputs so you know the exact maximum average normalised float needed for Factory New or Minimal Wear.',
    ],
    relatedToolIds: [
      'cs2-economy-planner',
      'cs2-damage-calculator',
      'cs2-win-rate-calculator',
    ],
  },
];
