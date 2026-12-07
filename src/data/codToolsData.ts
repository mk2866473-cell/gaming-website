/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const COD_GAME: GameInfo = {
  id: 'cod',
  slug: 'cod',
  name: 'Call of Duty',
  shortName: 'CoD',
  tagline: 'Sensitivity converter, eDPI, ADS scaling, FOV, TTK, Prestige & Zombies tools',
  description:
    'Call of Duty calculators and utilities covering Black Ops 7 (BO7), Modern Warfare 4 (MW4), and Warzone—starting with our live Sensitivity Converter (0.0066° yaw) and 15 free tools.',
  color: 'from-violet-950/60 to-slate-950',
  borderColor: 'border-violet-500/30',
  accentColor: 'text-violet-400',
  icon: 'Crosshair',
  badge: '15 free tools',
};

export const COD_TOOLS: ToolItem[] = [
  // 1. Sensitivity Converter (BUILT in Prompt 1)
  {
    id: 'cod-sensitivity-converter',
    slug: 'cod-sensitivity-converter',
    name: 'Call of Duty Sensitivity Converter',
    gameId: 'cod',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription:
      'Convert mouse sensitivity between Call of Duty (BO7, MW4, Warzone — 0.0066° yaw) and Valorant, CS2, Apex Legends, or Overwatch 2 with matching cm/360.',
    description:
      'Interactive Call of Duty mouse sensitivity converter covering Black Ops 7, Modern Warfare 4, and Warzone. Convert 1:1 mouse turn distance (cm/360) to and from CS2, Valorant, Apex Legends, and Overwatch 2 using verified engine yaw constants, plus dedicated DPI scaling mode.',
    badge: 'Live Engine',
    rating: 4.96,
    reviewsCount: 248,
    userCount: '52.4k players',
    featured: true,
    tags: [
      'call of duty',
      'cod',
      'warzone',
      'bo7',
      'mw4',
      'sensitivity converter',
      'cod to valorant',
      'cod to cs2',
      'cm 360',
      'mouse yaw',
    ],
    seoTitle: 'Call of Duty Sensitivity Converter (BO7 / MW4 / Warzone) | GamingToolsHub',
    metaDescription:
      'Convert mouse sensitivity between Call of Duty (0.0066° yaw), Valorant, CS2, Apex Legends, and Overwatch 2 with exact cm/360 preservation and DPI scaling.',
    h1: 'Call of Duty Sensitivity Converter',
    canonicalPath: '/tools/cod-sensitivity-converter',
    howToGuide: {
      overview:
        'Match your physical 360° mouse turn distance between Call of Duty (Black Ops 7, Modern Warfare 4, Warzone) and other PC shooters, or rescale sensitivity after changing your mouse DPI.',
      steps: [
        {
          title: 'Choose Mode & Select Games',
          description:
            'Pick Cross-Game Conversion (Call of Duty, CS2, Valorant, Apex Legends, Overwatch 2) or switch to DPI-Change Mode to keep the same game while changing mouse DPI.',
        },
        {
          title: 'Enter In-Game Sensitivity & Hardware DPI',
          description:
            'Type your current sensitivity and mouse DPI (e.g., 400, 800, or 1600 DPI). Enable target DPI scaling whenever upgrading sensor DPI.',
        },
        {
          title: 'Copy Converted Sensitivity & Verify cm/360',
          description:
            'Review the 2-decimal sensitivity for your Call of Duty menu and confirm that cm/360 matches on both the source and target sides.',
        },
      ],
    },
    formulaExplained: {
      title: 'Call of Duty 0.0066° Yaw & Physical cm/360 Formula (§1)',
      details:
        'Call of Duty (BO7, MW4, Warzone) and Overwatch 2 share a yaw of 0.0066° per mouse count at sensitivity 1.0. CS2, CS:GO, Apex Legends, and TF2 use 0.022°, while Valorant uses 0.07°. Converted sensitivity = Sens_Source × (Yaw_Source ÷ Yaw_Target) × (DPI_Source ÷ DPI_Target). Physical turn distance cm/360 = 914.4 ÷ (Yaw × Sens × DPI), which simplifies for Call of Duty to 138,545.45 ÷ (DPI × Sens). Controller stick sensitivity (0–20) drives response curves rather than a yaw multiplier and has no numeric mouse conversion.',
      mathSnippet: 'Sens_Target = Sens_Source × (Yaw_From / Yaw_To) × (DPI_From / DPI_To)',
    },
    faqs: [
      {
        question: 'Do BO7, MW4, and Warzone use the same mouse sensitivity?',
        answer:
          'Yes. All current Call of Duty titles including BO7, MW4, and Warzone share the exact same 0.0066° per count mouse yaw constant, so identical sensitivity and DPI produce the same cm/360 in every title.',
      },
      {
        question: 'How do I convert Valorant sensitivity to Call of Duty?',
        answer:
          'Multiply your Valorant sensitivity by 0.07 ÷ 0.0066 (≈ 10.6061) at matching DPI. For example, Valorant 0.35 at 800 DPI converts to CoD sensitivity 3.71 with 46.65 cm/360 on both sides.',
      },
      {
        question: 'How do I convert CS2 or Apex Legends sensitivity to Call of Duty?',
        answer:
          'CS2 and Apex Legends both use 0.022° yaw, so multiply your CS2 or Apex sensitivity by 0.022 ÷ 0.0066 (3.3333). For example, CS2 1.0 at 800 DPI equals CoD 3.33.',
      },
      {
        question: 'Can I convert a Call of Duty controller 0–20 stick sensitivity to mouse sensitivity?',
        answer:
          "No. Call of Duty's controller stick sensitivity uses a 0–20 scale that drives stick response curves rather than a linear yaw multiplier, so there is no honest numeric conversion to or from mouse sensitivity.",
      },
    ],
    proTips: [
      'Even though CS2 and Apex Legends share the 0.022° yaw constant, keep Windows "Enhance pointer precision" off so raw mouse counts map linearly in every title.',
      'When switching mouse DPI (such as 800 DPI to 1600 DPI in CoD), divide sensitivity by 2 to keep your cm/360 identical.',
    ],
    relatedToolIds: [
      'cod-edpi-calculator',
      'cod-ads-sensitivity-calculator',
      'cod-sensitivity-finder',
    ],
  },

  // 2. eDPI Calculator (BUILT in Prompt 2)
  {
    id: 'cod-edpi-calculator',
    slug: 'cod-edpi-calculator',
    name: 'Call of Duty eDPI & cm/360 Calculator',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Gauge',
    shortDescription:
      'Calculate your Call of Duty cm/360 headline turn distance, eDPI (DPI × sens), descriptive UI speed band, and equivalent sensitivities at 400 / 800 / 1600 / 3200 DPI.',
    description:
      'Live Call of Duty eDPI and cm/360 calculator for BO7, MW4, and Warzone using the verified 0.0066° yaw constant (cm/360 = 138,545.45 ÷ eDPI). Categorizes turn distance into descriptive UI bands (not recommendations or pro data) and builds a same-cm/360 table across common hardware DPIs.',
    badge: 'Live Engine',
    rating: 4.95,
    reviewsCount: 142,
    userCount: '31.8k players',
    featured: true,
    tags: ['cod', 'call of duty', 'edpi', 'cm 360', 'warzone', 'bo7', 'mw4', 'mouse dpi'],
    seoTitle: 'Call of Duty eDPI & cm/360 Calculator (BO7 / MW4 / Warzone) | GamingToolsHub',
    metaDescription:
      'Calculate your Call of Duty cm/360 turn distance, eDPI (DPI × sens), descriptive speed band, and matching sensitivities across 400, 800, 1600, and 3200 DPI.',
    h1: 'Call of Duty eDPI & cm/360 Calculator',
    canonicalPath: '/tools/cod-edpi-calculator',
    howToGuide: {
      overview:
        'Measure your physical 360° mousepad turn distance and effective DPI in Call of Duty (BO7, MW4, Warzone) and inspect equivalent sensitivities across common sensor DPIs.',
      steps: [
        {
          title: 'Enter Mouse Hardware DPI',
          description:
            'Enter your mouse sensor DPI or tap 400, 800, 1600, or 3200 DPI.',
        },
        {
          title: 'Enter Call of Duty In-Game Sensitivity',
          description:
            'Type your in-game Call of Duty mouse sensitivity value (uses the verified 0.0066° yaw multiplier).',
        },
        {
          title: 'Review cm/360, Band & DPI Equivalents',
          description:
            'Inspect your headline cm/360 turn distance, DPI × sens product, descriptive UI band (Very fast 15–25 to Very slow 70–100 cm/360), and same-cm/360 DPI table.',
        },
      ],
    },
    formulaExplained: {
      title: 'Call of Duty eDPI, cm/360 & Descriptive Bands (§1)',
      details:
        'Effective DPI is DPI × Sensitivity. Physical 360° distance is cm/360 = 914.4 ÷ (0.0066 × sens × DPI) = 138,545.45 ÷ (DPI × sens). Speed labels (Very fast 15–25, Fast 25–35, Balanced 35–50, Slow 50–70, Very slow 70–100 cm/360) are descriptive UI categories only—neither recommendations nor pro player datasets.',
      mathSnippet: 'cm/360 = 138,545.45 ÷ (DPI × Sens)',
    },
    faqs: [
      {
        question: 'How is Call of Duty eDPI and cm/360 calculated?',
        answer:
          'Multiply mouse DPI by in-game sensitivity for eDPI, then divide 138,545.45 by eDPI for cm/360. For example, 800 DPI × 5.0 sens gives 4,000 eDPI and 34.64 cm/360.',
      },
      {
        question: 'Are the cm/360 bands sensitivity recommendations or pro player stats?',
        answer:
          'No. Very fast (15–25), Fast (25–35), Balanced (35–50), Slow (50–70), and Very slow (70–100 cm/360) are purely descriptive UI categories and do not represent pro player averages or optimal targets.',
      },
      {
        question: 'How do I keep the same cm/360 when switching hardware DPI?',
        answer:
          'Check the equivalent DPI table: keeping 34.64 cm/360 equals sensitivity 10.0 at 400 DPI, 5.0 at 800 DPI, 2.5 at 1600 DPI, and 1.25 at 3200 DPI.',
      },
    ],
    proTips: [
      'Compare cm/360 instead of raw eDPI when talking to friends on Valorant or CS2, because different engines use different yaw constants.',
      'Controller 0–20 stick sensitivity drives response curves rather than linear yaw and has no mouse eDPI or cm/360 equivalent.',
    ],
    relatedToolIds: [
      'cod-sensitivity-converter',
      'cod-ads-sensitivity-calculator',
      'cod-sensitivity-finder',
    ],
  },

  // 3. ADS Sensitivity Calculator (BUILT in Prompt 2)
  {
    id: 'cod-ads-sensitivity-calculator',
    slug: 'cod-ads-sensitivity-calculator',
    name: 'Call of Duty ADS Sensitivity Calculator',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Calculate effective Low-Zoom and High-Zoom ADS sensitivity (base × multiplier) and exact ADS cm/360 across BO7, MW4, and Warzone.',
    description:
      'Live Call of Duty ADS Sensitivity Calculator. Call of Duty exposes separate Low-Zoom and High-Zoom ADS sensitivity multipliers in settings, but never displays the resulting cm/360—this tool computes effective ADS sensitivity and ADS cm/360 strictly from your own multipliers without hardcoding per-weapon optic zoom values.',
    badge: 'Live Engine',
    rating: 4.94,
    reviewsCount: 118,
    userCount: '24.6k players',
    featured: true,
    tags: [
      'cod',
      'ads sensitivity',
      'low zoom',
      'high zoom',
      'warzone',
      'bo7',
      'mw4',
      'cm 360',
    ],
    seoTitle: 'Call of Duty ADS Sensitivity Calculator (Low-Zoom & High-Zoom cm/360) | GamingToolsHub',
    metaDescription:
      'Calculate Call of Duty effective Low-Zoom and High-Zoom ADS sensitivity and resulting ADS cm/360 from your base sensitivity, DPI, and ADS multipliers.',
    h1: 'Call of Duty ADS Sensitivity Calculator',
    canonicalPath: '/tools/cod-ads-sensitivity-calculator',
    howToGuide: {
      overview:
        'Call of Duty exposes separate Low-Zoom and High-Zoom ADS multipliers in the mouse settings menu, yet the game never shows the resulting physical cm/360. Enter your base sensitivity, DPI, and multipliers to see effective ADS sensitivity and ADS cm/360 immediately.',
      steps: [
        {
          title: 'Enter Base CoD Sensitivity & Mouse DPI',
          description:
            'Provide your hipfire Call of Duty sensitivity and hardware DPI to establish your 1.00× baseline cm/360.',
        },
        {
          title: 'Enter Low-Zoom & High-Zoom ADS Multipliers',
          description:
            'Type your Low-Zoom and High-Zoom ADS multipliers (default 1.00 matches hipfire identically). Only your entered multipliers are used—no per-weapon optic zoom values are assumed.',
        },
        {
          title: 'Compare Effective ADS Sens & cm/360',
          description:
            'Inspect effective ADS sens (base × multiplier) and physical ADS cm/360 side by side with your hipfire turn distance.',
        },
      ],
    },
    formulaExplained: {
      title: 'Call of Duty ADS Multiplier & ADS cm/360 Formula (§1)',
      details:
        'Effective ADS sensitivity equals Base CoD Sensitivity × ADS Multiplier (default 1.00). Resulting ADS cm/360 = 138,545.45 ÷ (DPI × Effective ADS Sens). Per-weapon optic zoom levels are not used—calculations apply strictly to your Low-Zoom and High-Zoom settings.',
      mathSnippet: 'Effective ADS Sens = Base Sens × ADS Multiplier',
    },
    faqs: [
      {
        question: 'Why does Call of Duty not show ADS cm/360 in the settings menu?',
        answer:
          'Call of Duty exposes separate Low-Zoom and High-Zoom ADS multiplier sliders (defaulting to 1.00), but displays no physical cm/360 readout. This calculator bridges that gap using the verified 0.0066° yaw formula.',
      },
      {
        question: 'Does this calculator use hardcoded weapon optic zoom values?',
        answer:
          'No. Per-weapon optic zoom values are never used or hardcoded—the calculator computes effective ADS sensitivity and ADS cm/360 strictly from your entered Low-Zoom and High-Zoom ADS multipliers.',
      },
      {
        question: 'What does a 0.80 Low-Zoom multiplier look like mathematically?',
        answer:
          'With base sensitivity 5.0 at 800 DPI and a 0.80 Low-Zoom multiplier, effective ADS sensitivity is 5.0 × 0.80 = 4.0 and ADS cm/360 is 43.30 cm. Setting the multiplier to 1.00 yields effective sensitivity and cm/360 identical to hipfire (34.64 cm).',
      },
    ],
    proTips: [
      'Start from 1.00 on both Low-Zoom and High-Zoom if you want identical hipfire cm/360 before lowering multipliers selectively for precision micro-adjustments.',
      'BO7, MW4, and Warzone all use the same 0.0066° yaw constant, so these ADS figures carry cleanly across every current CoD release.',
    ],
    relatedToolIds: [
      'cod-edpi-calculator',
      'cod-sensitivity-converter',
      'cod-fov-calculator',
    ],
  },

  // 4. Sensitivity Finder (BUILT in Prompt 3)
  {
    id: 'cod-sensitivity-finder',
    slug: 'cod-sensitivity-finder',
    name: 'Call of Duty Sensitivity Finder',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription:
      'Generate in-band Call of Duty mouse sensitivities for your chosen cm/360 turn distance band and DPI with instant re-rolls and CS2/Valorant equivalents.',
    description:
      'Live Call of Duty Sensitivity Finder. Pick one of the five descriptive cm/360 bands (Very fast 15–25, Fast 25–35, Balanced 35–50, Slow 50–70, Very slow 70–100 cm/360) or a custom min–max range, enter your mouse DPI, and generate random sensitivities that are guaranteed to land strictly inside your chosen band with exact cm/360 and CS2/Valorant equivalents.',
    badge: 'Live Engine',
    rating: 4.96,
    reviewsCount: 167,
    userCount: '38.2k players',
    featured: true,
    tags: [
      'cod',
      'sensitivity finder',
      'cm 360',
      'warzone',
      'bo7',
      'mw4',
      'mouse sensitivity',
      'aim training',
    ],
    seoTitle: 'Call of Duty Sensitivity Finder (In-Band cm/360 Generator) | GamingToolsHub',
    metaDescription:
      'Generate Call of Duty mouse sensitivities guaranteed to land inside your chosen cm/360 turn distance band with instant re-rolls and CS2/Valorant equivalents.',
    h1: 'Call of Duty Sensitivity Finder',
    canonicalPath: '/tools/cod-sensitivity-finder',
    howToGuide: {
      overview:
        'Select a descriptive swipe band (e.g. Balanced 35–50 cm/360) or custom min–max range and enter your DPI. The generator calculates the exact sensitivity interval from the band edges and generates random in-band sensitivities with zero silent clamping.',
      steps: [
        {
          title: 'Select cm/360 Swipe Band',
          description:
            'Choose Very fast (15–25), Fast (25–35), Balanced (35–50), Slow (50–70), Very slow (70–100 cm/360), or set a custom range.',
        },
        {
          title: 'Enter Hardware DPI',
          description:
            'Input your mouse DPI (e.g. 400, 800, 1600, or 3200).',
        },
        {
          title: 'Generate & Inspect Cross-Game Equivalents',
          description:
            'Review the generated CoD sensitivity, exact cm/360, eDPI, and equivalent sensitivities in CS2 (yaw 0.022) and Valorant (yaw 0.07). Tap Re-Roll anytime.',
        },
      ],
    },
    formulaExplained: {
      title: 'Call of Duty In-Band Sensitivity Generation (§1)',
      details:
        'Using CoD yaw 0.0066, cm/360 = 138,545.45 ÷ (DPI × Sens). Band boundaries yield theoretical limits Sens_Min = 138,545.45 ÷ (DPI × Max_cm) and Sens_Max = 138,545.45 ÷ (DPI × Min_cm). For example, at 800 DPI, band 35–50 cm/360 bounds sensitivity between 3.46 and 4.95. Generated values strictly land inside the chosen band. CS2 sens = CoD × 0.3; Valorant sens = CoD × (33 ÷ 350).',
      mathSnippet: 'Sens_Min = 138,545.45 ÷ (DPI × Max_cm)',
    },
    faqs: [
      {
        question: 'How does the Sensitivity Finder guarantee in-band results?',
        answer:
          'The tool calculates the exact sensitivity range from the band edges before sampling. For example, at 800 DPI with band 35–50 cm/360 selected, every generated sensitivity produces a cm/360 between 35.00 and 50.00, and every sensitivity shown is between 3.46 and 4.95.',
      },
      {
        question: 'Can I convert the generated sensitivity to CS2 or Valorant?',
        answer:
          'Yes. The tool automatically computes equivalent sensitivities for CS2 (yaw 0.022) and Valorant (yaw 0.07) at the same DPI, producing the exact same cm/360 on your mousepad.',
      },
      {
        question: 'Does this tool work for controller players?',
        answer:
          "No. CoD's controller stick sensitivity uses a 0–20 scale driving response curves rather than a linear yaw multiplier, so there is no honest numeric conversion to or from mouse sensitivity.",
      },
    ],
    proTips: [
      'Re-roll a few times within Balanced (35–50 cm/360) to find a number that feels intuitive in the firing range before taking it into multiplayer.',
      'Check the CS2 and Valorant equivalent readouts if you play multiple tactical shooters and want muscle memory parity.',
    ],
    relatedToolIds: [
      'cod-sensitivity-converter',
      'cod-edpi-calculator',
      'cod-ads-sensitivity-calculator',
    ],
  },

  // 5. FOV Calculator (BUILT in Prompt 3)
  {
    id: 'cod-fov-calculator',
    slug: 'cod-fov-calculator',
    name: 'Call of Duty FOV Calculator & Converter',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Maximize2',
    shortDescription:
      'Calculate true Call of Duty horizontal and vertical FOV across aspect ratios (Hor+ model), match CS2 views, and inspect Affected vs Independent ADS.',
    description:
      'Live Call of Duty FOV Calculator & Converter for BO7, MW4, and Warzone. Implements the verified Hor+ camera model: the 60–120 slider sets horizontal FOV at a 16:9 reference while vertical FOV stays locked. Includes verified aspect ratio reference table, cross-game view matcher (e.g. CS2 73.74° vertical → slider 106.26), and Affected vs Independent ADS explanations.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 189,
    userCount: '41.5k players',
    featured: true,
    tags: [
      'cod',
      'fov calculator',
      'field of view',
      'warzone',
      'bo7',
      'mw4',
      'affected ads',
      'aspect ratio',
      'ultrawide fov',
    ],
    seoTitle: 'Call of Duty FOV Calculator (Hor+ Model & Cross-Game Matcher) | GamingToolsHub',
    metaDescription:
      'Calculate true Call of Duty horizontal and vertical FOV across 4:3, 16:9, 21:9, and 32:9 displays. Match CS2 view angles and explore Affected vs Independent ADS.',
    h1: 'Call of Duty FOV Calculator & Converter',
    canonicalPath: '/tools/cod-fov-calculator',
    howToGuide: {
      overview:
        'Call of Duty scales Field of View using the Hor+ projection model. The 60–120 in-game slider represents horizontal FOV on a 16:9 reference display. The implied vertical FOV remains locked while wider aspect ratios (21:9, 32:9) expand horizontal peripheral vision and narrower ratios (4:3, 16:10) reduce it.',
      steps: [
        {
          title: 'Set CoD In-Game Slider (60–120)',
          description:
            'Adjust the slider or pick quick presets (80 default, 90, 100, 103 meta, 110, 120 max).',
        },
        {
          title: 'Select Aspect Ratio or Custom Resolution',
          description:
            'Choose 4:3, 16:10, 16:9, 21:9, 32:9, or enter custom width × height.',
        },
        {
          title: 'Inspect True H-FOV & Match Views',
          description:
            'View vertical FOV and true horizontal FOV on your monitor, check the verified reference table, and match other games via target vertical FOV.',
        },
      ],
    },
    formulaExplained: {
      title: 'Call of Duty Hor+ Camera Projection Model (§2)',
      details:
        'The in-game slider specifies horizontal FOV at a 16:9 reference. Implied Vertical FOV = 2 × atan( tan(slider ÷ 2) ÷ (16/9) ). True Horizontal FOV on user screen = 2 × atan( tan(vertical ÷ 2) × aspect ), where aspect = width ÷ height. Cross-game matching through vertical FOV: matching slider = 2 × atan( tan(targetVertical ÷ 2) × (16/9) ), clamped to 60–120. If a target vertical FOV falls outside 60–120 (such as 100° vertical requiring slider 129.44), the tool reports it cannot be matched exactly rather than silently clamping.',
      mathSnippet: 'Vertical FOV = 2 × atan( tan(slider / 2) / (16/9) )',
    },
    faqs: [
      {
        question: 'How does Call of Duty scale FOV on ultrawide monitors?',
        answer:
          'Call of Duty uses the Hor+ model: vertical FOV is locked based on your slider at 16:9, and wider screens expand horizontal vision. For example, slider 103 yields vertical 70.53°, true horizontal 117.56° on 21:9, and 136.62° on 32:9.',
      },
      {
        question: 'What CoD FOV slider matches the CS2 default view?',
        answer:
          'CS2 locks 90° horizontal at 4:3, yielding vertical 73.74°. Entering 73.74° vertical FOV gives a matching Call of Duty slider of 106.26 (nearest in-game integer 106).',
      },
      {
        question: 'What happens if a target vertical FOV is out of range?',
        answer:
          'If a target vertical FOV requires a slider above 120 (such as 100° vertical needing slider 129.44) or below 60, the calculator reports that the view cannot be matched exactly in Call of Duty instead of silently clamping.',
      },
      {
        question: 'What is the difference between Affected and Independent ADS FOV?',
        answer:
          'Independent zooms to the weapon optic\'s intended magnification value regardless of your FOV slider setting. Affected scales the ADS view dynamically with your custom FOV setting, preventing violent zoom jumps on iron sights and reflex optics.',
      },
    ],
    proTips: [
      '103 FOV is widely favored on 16:9 monitors because it delivers 70.53° vertical FOV, matching the popular 103° horizontal standard from other competitive titles.',
      'Affected ADS FOV is recommended if you play high FOV (100–120) with reflex or iron sights so aiming does not drastically shrink your peripheral awareness.',
    ],
    relatedToolIds: [
      'cod-sensitivity-converter',
      'cod-ads-sensitivity-calculator',
      'cod-edpi-calculator',
    ],
  },

  // 6. TTK Calculator (BUILT in Prompt 4)
  {
    id: 'cod-ttk-calculator',
    slug: 'cod-ttk-calculator',
    name: 'Call of Duty TTK & Shots-to-Kill Calculator',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription:
      'Calculate exact shots-to-kill, TTK (ms / s), and per-shot health depletion from user-entered damage and RPM across Core MP and Warzone plates.',
    description:
      'Live Call of Duty TTK & Shots-to-Kill Calculator. Enter your weapon’s damage and RPM to compute exact shots to kill and TTK in milliseconds across Core Multiplayer (100 HP) and Warzone armor plate thresholds (150 / 200 / 250 / 300 HP). Supports optional shotgun pellets, headshot multipliers, burst fire delays, side-by-side weapon profile comparison, and detailed per-shot health tracking tables.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 194,
    userCount: '44.8k players',
    featured: true,
    tags: [
      'cod',
      'ttk calculator',
      'shots to kill',
      'warzone ttk',
      'bo7 ttk',
      'mw4 ttk',
      'weapon damage',
      'rpm',
      'armor plates',
    ],
    seoTitle: 'Call of Duty TTK Calculator (Multiplayer & Warzone Armor Plates) | GamingToolsHub',
    metaDescription:
      'Compute Call of Duty weapon TTK (ms) and shots-to-kill from user-entered damage and RPM across Core Multiplayer (100 HP) and Warzone plates (150–300 HP).',
    h1: 'Call of Duty TTK & Shots-to-Kill Calculator',
    canonicalPath: '/tools/cod-ttk-calculator',
    howToGuide: {
      overview:
        'Because damage falloff is per-weapon and per-range, enter the exact damage value for the range you care about. This tool ships no static weapon database because Call of Duty rebalances weapon damage and fire rates every season.',
      steps: [
        {
          title: 'Select Target Health Pool',
          description:
            'Choose Core Multiplayer (100 HP), Warzone plates (150 unarmored, 200 1-plate, 250 spawn 2-plate, 300 max 3-plate), or enter custom HP.',
        },
        {
          title: 'Enter Damage Per Shot & RPM',
          description:
            'Type your weapon’s damage at your chosen range and its cyclic rate of fire (RPM).',
        },
        {
          title: 'Configure Optional Modes (Shotgun / Headshot / Burst)',
          description:
            'Optionally toggle shotgun pellets (pellets fired × pellets hit), headshot multiplier, or burst size and inter-burst delay.',
        },
        {
          title: 'Compare TTK & Inspect Health Depletion',
          description:
            'View shots to kill, TTK in ms/seconds, per-shot depletion table, and toggle Compare Mode to evaluate two weapon profiles side by side.',
        },
      ],
    },
    formulaExplained: {
      title: 'Call of Duty Health Model & TTK Math (§3)',
      details:
        'Core Multiplayer uses 100 HP. Warzone (MW4 era, Dec 2026) uses 150 base HP, with each Armor Plate adding 50 HP (spawn = 2 plates / 250 HP; max = 3 plates / 300 HP). Shots to kill = ceil(Health ÷ DamagePerShot). Because the initial round discharges at t = 0 ms, TTK (ms) = (Shots − 1) × (60,000 ÷ RPM). Burst mode adds one user-entered burst delay per completed burst boundary crossed.',
      mathSnippet: 'TTK (ms) = (STK − 1) × (60,000 ÷ RPM)',
    },
    faqs: [
      {
        question: 'Why does the tool not include a hardcoded weapon dropdown?',
        answer:
          'Call of Duty rebalances weapon damage, barrel attachment range modifiers, and fire rates every seasonal patch. Entering your exact damage and RPM gives 100% accurate, patch-independent calculations for any range or setup.',
      },
      {
        question: 'Why is the TTK formula (Shots − 1) instead of Shots?',
        answer:
          'The first bullet leaves the barrel at t = 0 ms on trigger pull. An elimination requiring 3 shots only incurs 2 cyclic delays, so TTK is (3 − 1) × (60,000 ÷ RPM).',
      },
      {
        question: 'What are the official Warzone health thresholds?',
        answer:
          'In the modern MW4 era (Dec 2026), base player health is 150 HP. Plate steps are 150 (0 plates), 200 (1 plate), 250 (2 plates, standard drop spawn), and 300 (3 plates, max fully armored vest).',
      },
      {
        question: 'How does burst mode calculate TTK?',
        answer:
          'Burst mode applies normal cyclic delay between rounds inside a burst, and adds the user-entered burst delay (in ms) whenever a completed burst boundary is crossed before the target is eliminated.',
      },
    ],
    proTips: [
      'Enter both minimum falloff damage and maximum point-blank damage in Compare Mode to evaluate how range falloff shifts your TTK from 3 shots to 4 or 5 shots.',
      'In Warzone, compare 250 HP (standard spawn plates) and 300 HP (full vest) to identify weapons that maintain their shots-to-kill breakpoint against full armor.',
    ],
    relatedToolIds: [
      'cod-fov-calculator',
      'cod-random-loadout-generator',
      'cod-win-rate-kd-calculator',
    ],
  },

  // 7. XP & Prestige Planner (BUILT in Prompt 5)
  {
    id: 'cod-xp-prestige-planner',
    slug: 'cod-xp-prestige-planner',
    name: 'Call of Duty XP & Prestige Planner',
    gameId: 'cod',
    categoryId: 'planners',
    icon: 'Award',
    shortDescription:
      'Plan Call of Duty Prestige and Prestige Master milestones from verified Black Ops 7 dataset totals or custom inputs with zero assumed rates.',
    description:
      'Live Call of Duty XP & Prestige Planner powered by the verified Black Ops 7 milestone dataset (Dec 2026). Calculate exact remaining XP, match counts, play hours, and calendar days to any Prestige tier or Prestige Master level (up to Level 1,000). Features a visual milestone progression ladder, shared XP pool explanations across Multiplayer, Zombies, and Campaign, and an unconstrained Custom Mode for any Call of Duty title.',
    badge: 'Live Engine',
    rating: 4.98,
    reviewsCount: 218,
    userCount: '52.1k players',
    featured: true,
    tags: ['cod', 'xp planner', 'prestige calculator', 'bo7', 'prestige master', 'leveling', 'call of duty'],
    seoTitle: 'Call of Duty XP & Prestige Planner (BO7 & Custom) | GamingToolsHub',
    metaDescription:
      'Calculate exact remaining XP, match count, and hours to reach any Call of Duty Prestige or Prestige Master level. BO7 verified milestones or custom inputs.',
    h1: 'Call of Duty XP & Prestige Planner',
    canonicalPath: '/tools/cod-xp-prestige-planner',
    howToGuide: {
      overview:
        'Plan your leveling journey across Black Ops 7 milestones or custom CoD progression using verified milestone totals and your own session rates.',
      steps: [
        {
          title: 'Select Engine Mode & Current Progress',
          description:
            'Choose Black Ops 7 (Verified Milestones, Dec 2026) or Custom Mode. Pick your current milestone tier (or enter lifetime combat record XP) and XP progress toward your next milestone.',
        },
        {
          title: 'Choose Your Target Milestone or Level',
          description:
            'Select any Prestige tier (1–10), Prestige Master entry, or a specific Prestige Master level up to 1,000.',
        },
        {
          title: 'Type Your Average Match XP & Session Length',
          description:
            'Input your average XP earned per match, typical match duration in minutes, and daily play hours to compute exact matches needed, session hours, and calendar days.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Milestone Architecture & Pacing Math',
      details:
        'In Black Ops 7, every cycle (levels 1–55) costs exactly 1,153,000 XP across all 10 Prestiges. Prestige Master unlocks at 12,683,000 lifetime XP (end of cycle 11), after which all 944 levels (56 to 1,000) cost a flat 48,000 XP per level. XP remaining = Target Total XP − Current Total XP. Matches = ceil(XP remaining ÷ user XP per match). Hours = matches × match length (min) ÷ 60. Days = ceil(hours ÷ daily hours).',
    },
    faqs: [
      {
        question: 'Why does this planner use milestone totals instead of a per-level XP curve?',
        answer:
          'In Black Ops 7, per-level splits inside a 1–55 cycle are not published by Activision or Treyarch, which is why this planner operates strictly on verified milestone totals (1,153,000 XP per cycle and 48,000 XP flat per level from 56 to 1,000).',
      },
      {
        question: 'Do Multiplayer, Zombies, and Campaign share the same XP pool in Black Ops 7?',
        answer:
          'Yes. Black Ops 7 unifies career progression across all modes into one shared account XP pool. XP earned in Zombies rounds, Campaign missions, and Multiplayer matches all count toward the exact same Prestige and Prestige Master milestones.',
      },
      {
        question: 'Why is there no pre-filled average XP per match?',
        answer:
          'Match XP rates vary drastically depending on game mode (e.g. Hardpoint vs Search & Destroy vs high-round Zombies), active 2XP tokens, and camo challenge completions. To ensure complete accuracy, this planner never invents or assumes an average rate—every rate is typed directly by you.',
      },
      {
        question: 'How do I plan progression for Modern Warfare or other Call of Duty titles?',
        answer:
          'Switch to "Custom — your numbers, any CoD title" at the top of the planner. Enter your title\'s specific XP per cycle or lifetime target, and the engine runs the exact same match and time pacing mathematics on your numbers.',
      },
      {
        question: 'What is the total account XP required for Prestige Master Level 1,000?',
        answer:
          'Prestige Master Level 1,000 requires exactly 57,995,000 lifetime account XP. This satisfies the verified mathematical identity: Prestige Master entry (12,683,000 XP) + 944 flat levels × 48,000 XP (45,312,000 XP) = 57,995,000 total XP.',
      },
    ],
    proTips: [
      'Stack Double XP tokens during objective-heavy modes (like Domination or Hardpoint) or high-round Zombies extractions to maximize your XP-per-match pacing.',
      'Check your in-game Combat Record / Barracks for your exact lifetime career XP and use the Direct Career XP option for pinpoint accuracy.',
    ],
    relatedToolIds: [
      'cod-battle-pass-planner',
      'cod-zombies-upgrade-planner',
      'cod-win-rate-kd-calculator',
    ],
  },

  // 8. Battle Pass Planner (BUILT in Prompt 6)
  {
    id: 'cod-battle-pass-planner',
    slug: 'cod-battle-pass-planner',
    name: 'Call of Duty Battle Pass Planner',
    gameId: 'cod',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Calculate Battle Pass tokens needed, playtime hours, and live on-pace verdict against season days from user-entered rates.',
    description:
      'Live Call of Duty Battle Pass Planner for current Call of Duty titles. Calculate exact tokens needed, playtime hours, and calendar days to reach Tier 100 or your target milestone. Accounts for owned tier skips (e.g. 20 from the Battle Pass Bundle), custom minutes per token, daily play schedules, and evaluates a real-time on-pace or deficit verdict against remaining season days. Features verified pass reference data (100 tiers, 1,100 CP base, 2,400 CP bundle with 20 skips, up to 1,100 CP returned).',
    badge: 'Live Engine',
    rating: 4.96,
    reviewsCount: 164,
    userCount: '38.4k players',
    featured: true,
    tags: ['cod', 'battle pass', 'season pass', 'tokens', 'tier skips', 'pacing', 'warzone'],
    seoTitle: 'Call of Duty Battle Pass Planner & Token Pacing Calculator | GamingToolsHub',
    metaDescription:
      'Plan your Call of Duty Battle Pass completion with exact tokens needed, playtime hours, tier skips, and live on-pace season pacing checks.',
    h1: 'Call of Duty Battle Pass Planner',
    canonicalPath: '/tools/cod-battle-pass-planner',
    howToGuide: {
      overview:
        'Plan your route to Tier 100 in the Call of Duty Battle Pass using verified pass milestones, owned tier skips, and your daily playtime schedule.',
      steps: [
        {
          title: 'Enter Current Tier & Target Goal',
          description:
            'Set your current unlocked tier (0–100) and desired target tier (default 100).',
        },
        {
          title: 'Input Tier Skips & Session Rates',
          description:
            'Add any tier skips owned (such as 20 from the Battle Pass Bundle), your minutes per token, and minutes played per day.',
        },
        {
          title: 'Check On-Pace Season Verdict',
          description:
            'Enter days remaining in the active season to instantly see whether you are on pace or behind pace, with exact daily minute adjustments needed.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Battle Pass Architecture & Pacing Math',
      details:
        'The Call of Duty Battle Pass features 100 tiers, with 1 token unlocking 1 tier. Base Battle Pass costs 1,100 CP, while the Battle Pass Bundle costs 2,400 CP and includes 20 tier skips. A fully completed pass returns up to 1,100 CP. Tokens needed = max(0, Target Tier − Current Tier − Skips Owned). Total time = Tokens Needed × Minutes Per Token. Days needed = ceil(Total Minutes ÷ Daily Minutes). If Days Needed ≤ Season Days Left, player is On Pace.',
    },
    faqs: [
      {
        question: 'How many tiers and tokens are in the Call of Duty Battle Pass?',
        answer:
          'The standard Call of Duty Battle Pass consists of 100 tiers, requiring exactly 1 Battle Pass token per tier (100 tokens total for a fresh pass).',
      },
      {
        question: 'How do tier skips affect token requirements?',
        answer:
          'Tier skips reduce the tokens needed directly from your remaining shortfall: Tokens Needed = Target Tier − Current Tier − Skips Owned. For example, buying the 2,400 CP Bundle grants 20 instant tier skips, reducing a fresh pass from 100 to 80 tokens.',
      },
      {
        question: 'Does the Battle Pass refund its COD Points cost?',
        answer:
          'Yes. Completing all 100 tiers in the premium Battle Pass returns up to 1,100 COD Points across its sectors, completely refunding the 1,100 CP base pass investment.',
      },
      {
        question: 'Why are earn rates user-entered rather than fixed?',
        answer:
          'Battle Pass XP earn rates vary depending on in-game score, match performance, game mode, and whether Double Battle Pass XP tokens or events are active. Players enter their own average minutes per token for accurate personal pacing.',
      },
    ],
    proTips: [
      'Stack Double Battle Pass XP tokens during longer objective matches or Zombies runs to lower your personal minutes-per-token pace.',
      'If behind pace near the season deadline, prioritize unlocking COD Points sectors to recoup currency before the season resets.',
    ],
    relatedToolIds: ['cod-xp-prestige-planner', 'cod-points-calculator', 'cod-zombies-upgrade-planner'],
  },

  // 9. CoD Points Calculator (BUILT in Prompt 6)
  {
    id: 'cod-points-calculator',
    slug: 'cod-points-calculator',
    name: 'Call of Duty Points (CP) Calculator & Cheapest-Pack Planner',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Coins',
    shortDescription:
      'Find the cheapest official COD Points pack combination for any target CP or convert between USD budgets and maximum obtainable CP.',
    description:
      'Live Call of Duty Points (CP) Calculator and Cheapest-Pack Planner powered by the verified US store pack dataset (Dec 2026). Find the exact lowest-cost pack combination to cover any CP requirement with zero unnecessary cash spend, or convert any USD budget into maximum obtainable COD Points. Includes quick targets for the Battle Pass (1,100 CP) and Battle Pass Bundle (2,400 CP), verified bonus CP breakdowns, and transparent pack optimization.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 188,
    userCount: '46.2k players',
    featured: true,
    tags: ['cod', 'cod points', 'cp calculator', 'cheapest packs', 'battle pass', 'bundles', 'usd'],
    seoTitle: 'COD Points Calculator & Cheapest-Pack Planner (Verified Pricing) | GamingToolsHub',
    metaDescription:
      'Find the cheapest official Call of Duty Points pack combination for any target CP, or convert USD budgets to maximum CP. Verified US store prices.',
    h1: 'Call of Duty Points (CP) Calculator & Cheapest-Pack Planner',
    canonicalPath: '/tools/cod-points-calculator',
    howToGuide: {
      overview:
        'Determine the exact lowest cash price in US stores to buy any COD Points amount, or see how many CP your dollar budget can unlock.',
      steps: [
        {
          title: 'Choose Planner or Converter Mode',
          description:
            'Select the Cheapest-Pack Solver to minimize spending for a specific CP target, or the Converter tab to convert USD budgets to CP.',
        },
        {
          title: 'Enter Target CP or Dollar Budget',
          description:
            'Type your target COD Points amount (or tap quick buttons like Battle Pass 1,100 CP or Bundle 2,400 CP).',
        },
        {
          title: 'Review Optimal Pack Combination',
          description:
            'Inspect the exact combination of verified official packs to purchase, total price in USD, and leftover CP.',
        },
      ],
    },
    formulaExplained: {
      title: 'Cheapest-Pack Integer Optimization Algorithm',
      details:
        'Uses bounded branch-and-bound integer optimization across the 7 verified US store pack tiers (200 CP / $1.99, 500 CP / $4.99, 1,100 CP / $9.99, 2,400 CP / $19.99, 5,000 CP / $39.99, 9,500 CP / $74.99, 13,000 CP / $99.99). Minimizes total USD cost to reach at least Target CP. Ties are broken strictly by fewer total packs, then higher bonus CP.',
    },
    faqs: [
      {
        question: 'Which official COD Points packs are available in US stores?',
        answer:
          'As of the verified Dec 2026 dataset, 7 official packs exist in US stores: 200 CP ($1.99), 500 CP ($4.99), 1,100 CP ($9.99 with 100 bonus), 2,400 CP ($19.99 with 400 bonus), 5,000 CP ($39.99 with 1,000 bonus), 9,500 CP ($74.99 with 2,000 bonus), and 13,000 CP ($99.99 with 3,000 bonus).',
      },
      {
        question: 'Why is buying 10,000 CP $79.98 rather than $99.99?',
        answer:
          'The optimizer evaluates all pack permutations: purchasing two 5,000 CP packs costs 2 × $39.99 = $79.98 for exactly 10,000 CP (or one 9,500 CP + one 500 CP for $74.99 + $4.99 = $79.98), saving $20.01 compared to purchasing the single 13,000 CP pack ($99.99).',
      },
      {
        question: 'How do bonus COD Points work in store packs?',
        answer:
          'Bonus COD Points are already included in each pack\'s advertised total. For example, the 1,100 CP pack includes 1,000 base CP plus 100 bonus CP, while the 2,400 CP pack includes 2,000 base CP plus 400 bonus CP.',
      },
      {
        question: 'Does this calculator include BlackCell or regional currencies?',
        answer:
          'No. BlackCell is a cash-only platform upgrade and cannot be purchased with COD Points. Pricing reflects the verified US store digital catalog; regional exchange rates and regional storefront fees are excluded.',
      },
    ],
    proTips: [
      'For exact 3,000 CP weapon bundles, purchase 1 × 2,400 CP pack ($19.99) plus 3 × 200 CP packs (3 × $1.99 = $5.97) for $25.96 total with zero leftover CP.',
      'Check if you have Battle Pass sectors uncompleted that grant free 100 CP drops before buying a higher tier pack.',
    ],
    relatedToolIds: ['cod-battle-pass-planner', 'cod-xp-prestige-planner', 'cod-win-rate-kd-calculator'],
  },

  // 10. Zombies Upgrade Planner (BUILT in Prompt 7)
  {
    id: 'cod-zombies-upgrade-planner',
    slug: 'cod-zombies-upgrade-planner',
    name: 'Call of Duty Zombies Upgrade Cost Planner',
    gameId: 'cod',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Plan Pack-a-Punch tiers, Arsenal weapon rarities, scaling Perk-a-Cola ladders, Ammo Mods, and Mystery Box rolls in Black Ops 7 Zombies.',
    description:
      'Live Call of Duty Zombies Upgrade Cost Planner for Black Ops 7 round-based Zombies, standard mode. Build an itemized shopping list across two weapons with cumulative Pack-a-Punch tiers (Tier I 5,000, Tier II 15,000, Tier III 30,000 Essence), Arsenal weapon rarities (Common → Legendary 16,750 Salvage), 500 Salvage Ammo Mods, the verified scaling Perk-a-Cola cost ladder (2,500 base, +500 per subsequent perk up to all 13 perks for 71,500 Essence), and Mystery Box rolls (950 Essence). Includes a one-click Full Setup preset.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 172,
    userCount: '41.3k players',
    featured: true,
    tags: ['cod', 'zombies', 'black ops 7', 'pack a punch', 'arsenal rarity', 'salvage', 'essence', 'perks'],
    seoTitle: 'Call of Duty Zombies Upgrade Cost Planner (BO7 Standard Mode) | GamingToolsHub',
    metaDescription:
      'Plan your Black Ops 7 round-based Zombies upgrade shopping list: Pack-a-Punch tiers, Arsenal rarities, scaling perks, and Ammo Mods with exact Essence & Salvage totals.',
    h1: 'Call of Duty Zombies Upgrade Cost Planner',
    canonicalPath: '/tools/cod-zombies-upgrade-planner',
    howToGuide: {
      overview:
        'Plan Pack-a-Punch tiers, Arsenal weapon rarities, scaling perks, Ammo Mods, and Mystery Box rolls for Black Ops 7 round-based Zombies, standard mode.',
      steps: [
        {
          title: 'Configure Primary & Secondary Weapons',
          description:
            'Select Pack-a-Punch tiers (Tier I 5k, Tier II 15k, Tier III 30k Essence), Arsenal rarity steps (750 / 2,000 / 4,500 / 9,500 Salvage), and optional 500 Salvage Ammo Mods.',
        },
        {
          title: 'Set Perk-a-Cola Count & Mystery Box Rolls',
          description:
            'Pick your total perk count (priced on the verified 2,500 + 500/perk scaling ladder up to 13 perks) and number of Mystery Box rolls (950 Essence each).',
        },
        {
          title: 'Review Itemized Shopping Totals',
          description:
            'Inspect total Essence and Salvage required, or click Full Setup Preset for two PaP III Legendary weapons with Ammo Mods and 6 perks.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Standard Mode Zombies Economy (Dec 2026)',
      details:
        'Based on verified Black Ops 7 standard mode costs: Pack-a-Punch costs 5,000 (Tier I), 15,000 (Tier II), and 30,000 (Tier III) per weapon (50,000 cumulative). Arsenal rarity steps cost 750 (Uncommon), 2,000 (Rare), 4,500 (Epic), and 9,500 (Legendary) Salvage (16,750 cumulative). Ammo Mods cost 500 Salvage each. Perk-a-Colas scale sequentially: Perk #1 = 2,500 Essence, with +500 added for each additional perk (all 13 = 71,500 Essence). Mystery Box costs 950 Essence per spin.',
    },
    faqs: [
      {
        question: 'Which Call of Duty game and mode does this planner cover?',
        answer:
          'This tool is built specifically for Black Ops 7 round-based Zombies, standard mode, using the verified December 2026 economy rules and pricing tables.',
      },
      {
        question: 'How does Perk-a-Cola pricing scale in Black Ops 7?',
        answer:
          'Perks do not cost a flat amount. In Black Ops 7 standard mode, your first perk costs 2,500 Essence, and each subsequent perk costs +500 Essence more than the previous one (2,500 / 3,000 / 3,500 / 4,000… up to 8,500 for perk #13). Buying all 13 perks in a single match costs exactly 71,500 Essence.',
      },
      {
        question: 'What does the Full Setup Preset button include?',
        answer:
          'The Full Setup Preset outfits both Primary and Secondary weapons with Pack-a-Punch Tier III (50,000 × 2 = 100,000 Essence), Legendary Rarity (16,750 × 2 = 33,500 Salvage), two Ammo Mods (500 × 2 = 1,000 Salvage), and 6 Perk-a-Colas (22,500 Essence) for a total of 122,500 Essence and 34,500 Salvage.',
      },
      {
        question: 'Why are armor vest costs excluded from this planner?',
        answer:
          'To maintain strict data integrity with verified standard mode economy figures, only confirmed Pack-a-Punch, Arsenal rarity, Ammo Mod, Perk-a-Cola, and Mystery Box costs are included without unverified armor values.',
      },
    ],
    proTips: [
      'Upgrade your primary weapon rarity to Rare (2,750 cumulative Salvage) and Pack-a-Punch Tier I (5,000 Essence) before purchasing secondary weapon upgrades for maximum early-round kill efficiency.',
      'Buy your core survival perks (such as Juggernog and Quick Revive) as your first 2 perks when they only cost 2,500 and 3,000 Essence.',
    ],
    relatedToolIds: ['cod-zombies-essence-estimator', 'cod-xp-prestige-planner', 'cod-random-loadout-generator'],
  },

  // 11. Zombies Essence Estimator (BUILT in Prompt 7)
  {
    id: 'cod-zombies-essence-estimator',
    slug: 'cod-zombies-essence-estimator',
    name: 'Call of Duty Zombies Essence & Salvage Estimator',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription:
      'Estimate zombie kills and rounds needed to afford any Essence or Salvage goal in Black Ops 7 Zombies standard mode from user rates.',
    description:
      'Live Call of Duty Zombies Essence & Salvage Estimator for Black Ops 7 round-based Zombies, standard mode. Calculate exact zombie eliminations and survival rounds needed to afford any target Essence or Salvage upgrade based on your personal earn rates. Features quick-fill buttons for verified upgrade milestones (such as PaP III 50,000 Essence or Legendary 16,750 Salvage) and transparent round pacing.',
    badge: 'Live Engine',
    rating: 4.96,
    reviewsCount: 153,
    userCount: '36.8k players',
    featured: true,
    tags: ['cod', 'zombies', 'black ops 7', 'essence estimator', 'salvage calculator', 'round pacing'],
    seoTitle: 'Call of Duty Zombies Essence & Salvage Estimator (BO7) | GamingToolsHub',
    metaDescription:
      'Calculate kills and rounds required to reach any Essence or Salvage goal in Black Ops 7 round-based Zombies standard mode from custom earn rates.',
    h1: 'Call of Duty Zombies Essence & Salvage Estimator',
    canonicalPath: '/tools/cod-zombies-essence-estimator',
    howToGuide: {
      overview:
        'Project the required zombie eliminations and rounds to afford target upgrades in Black Ops 7 round-based Zombies, standard mode.',
      steps: [
        {
          title: 'Enter Target Essence & Salvage',
          description:
            'Type your target currency goals or use quick-fill buttons for verified milestones like PaP III (50,000) or Legendary Rarity (16,750).',
        },
        {
          title: 'Enter Average Per-Kill Earn Rates',
          description:
            'Input your observed average Essence per kill (e.g. 90) and Salvage per kill (e.g. 25).',
        },
        {
          title: 'Optionally Add Per-Round Estimates',
          description:
            'Provide average Essence or Salvage earned per round to calculate projected rounds needed.',
        },
      ],
    },
    formulaExplained: {
      title: 'Zombies Elimination & Round Yield Math',
      details:
        'Kills Needed = ceil(Target Currency ÷ Average Currency Per Kill). Rounds Needed = ceil(Target Currency ÷ Average Currency Per Round). Because Essence per kill varies by elimination type (body shots vs critical headshots vs melee) and Salvage drops are chance-based, no fixed earn rates are assumed—rates are user inputs.',
    },
    faqs: [
      {
        question: 'Which Call of Duty title and mode does this estimator support?',
        answer:
          'This tool is designed specifically for Black Ops 7 round-based Zombies, standard mode.',
      },
      {
        question: 'Why are earn rates user inputs rather than pre-filled defaults?',
        answer:
          'In Black Ops 7 round-based Zombies (standard mode), Essence earned per kill changes significantly depending on whether you secure a critical headshot, body shot, knife melee, or lethal equipment elimination. Additionally, Salvage drops are probability-based ground drops. Because the game has no single fixed earn rate, you type in your session rates for mathematically sound projections.',
      },
      {
        question: 'How many kills are needed for PaP I + II, 3 perks, and 2 box rolls (30,900 Essence)?',
        answer:
          'At an average rate of 90 Essence per kill, reaching 30,900 Essence requires ceil(30,900 ÷ 90) = exactly 344 zombie eliminations.',
      },
      {
        question: 'How many kills are needed for Legendary weapon rarity (16,750 Salvage)?',
        answer:
          'At an average rate of 25 Salvage per kill, reaching 16,750 Salvage requires ceil(16,750 ÷ 25) = exactly 670 zombie eliminations.',
      },
    ],
    proTips: [
      'Focus on critical headshots with Deadshot Daiquiri and precision weapons to boost your average Essence-per-kill well above 100.',
      'Kill zombies near your team so ground-dropped Salvage piles are easily collected before despawning.',
    ],
    relatedToolIds: ['cod-zombies-upgrade-planner', 'cod-xp-prestige-planner', 'cod-random-loadout-generator'],
  },

  // 12. Random Loadout Generator (BUILT in Prompt 8)
  {
    id: 'cod-random-loadout-generator',
    slug: 'cod-random-loadout-generator',
    name: 'Call of Duty Random Loadout Generator',
    gameId: 'cod',
    categoryId: 'generators',
    icon: 'Dices',
    shortDescription:
      'Generate randomized Call of Duty loadouts across weapon categories, equipment archetypes, and wildcard concepts for Multiplayer, Warzone, and Zombies.',
    description:
      'Live Call of Duty Random Loadout Generator for Multiplayer, Warzone, and Zombies. Generates randomized Primary weapon categories, Secondary weapon categories, Lethal archetypes, Tactical archetypes, and generic Wildcard concepts with zero title-locked weapon or perk names. Features per-slot rerolls, full loadout rolling, and mode-specific challenge rules.',
    badge: 'Live Engine',
    rating: 4.96,
    reviewsCount: 162,
    userCount: '39.4k players',
    featured: true,
    tags: ['cod', 'random loadout', 'class generator', 'warzone loadout', 'zombies loadout', 'roulette'],
    seoTitle: 'Call of Duty Random Loadout Generator (MP / Warzone / Zombies) | GamingToolsHub',
    metaDescription:
      'Generate randomized Call of Duty loadouts using verified weapon categories, lethal and tactical archetypes, and generic wildcard concepts across MP, Warzone, and Zombies.',
    h1: 'Call of Duty Random Loadout Generator',
    canonicalPath: '/tools/cod-random-loadout-generator',
    howToGuide: {
      overview:
        'Spin randomized Call of Duty class archetypes across Multiplayer, Warzone, and Zombies with per-slot rerolls and challenge rules.',
      steps: [
        {
          title: 'Choose Your Mode Preset',
          description:
            'Select Multiplayer, Warzone (adds ground-loot challenge rules), or Zombies (drops the Wildcard slot and frames Primary as Starting Weapon).',
        },
        {
          title: 'Roll Complete Loadout',
          description:
            'Click Roll Complete Loadout to sample a Primary category, Secondary category, Lethal archetype, Tactical archetype, and Wildcard concept.',
        },
        {
          title: 'Reroll Individual Slots',
          description:
            'Use per-slot reroll buttons to swap any single slot cleanly without disturbing the rest of your setup.',
        },
      ],
    },
    formulaExplained: {
      title: 'Title-Agnostic Category & Archetype Sampling',
      details:
        'Uniformly samples verified weapon categories (7 Primary, 4 Secondary), equipment archetypes (6 Lethal, 6 Tactical), and 4 generic Wildcard concepts without hardcoding title-specific weapon or perk names. Mode presets adjust active pool slots automatically.',
    },
    faqs: [
      {
        question: 'Why does the generator display weapon categories instead of specific gun names?',
        answer:
          'Call of Duty weapon rosters rotate across titles and seasonal updates. Generating strictly by category (such as Assault Rifle, SMG, or Marksman Rifle) and equipment archetype (such as Frag grenade or Stim) ensures every roll works across any modern Call of Duty release.',
      },
      {
        question: 'How does Zombies mode differ from Multiplayer and Warzone?',
        answer:
          'In Zombies mode, the Wildcard slot is removed from the pool and the Primary slot is framed as your Starting Weapon Category, paired with a Backup Secondary Category for Mystery Box or Wall-Buy weapons.',
      },
      {
        question: 'Can I reroll just one slot without resetting my entire loadout?',
        answer:
          'Yes. Every active slot card includes its own reroll button that guarantees a fresh selection for that slot alone while keeping all other slots unchanged.',
      },
    ],
    proTips: [
      'Try rolling a "Two primaries" wildcard concept in Warzone or Multiplayer to run dual mid-range and close-quarters weapon categories.',
      'Use per-slot rerolls to keep your favorite Tactical archetype while still randomizing your weapon classes for squad challenge nights.',
    ],
    relatedToolIds: ['cod-playstyle-quiz', 'cod-ttk-calculator', 'cod-name-generator'],
  },

  // 13. Win Rate & K/D Calculator (BUILT in Prompt 8)
  {
    id: 'cod-win-rate-kd-calculator',
    slug: 'cod-win-rate-kd-calculator',
    name: 'Call of Duty Win Rate & K/D Calculator',
    gameId: 'cod',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Calculate Call of Duty Win Rate %, K/D, KDA, SPM, and exact consecutive wins or kills needed to reach target career benchmarks.',
    description:
      'Live Call of Duty Win Rate, K/D, KDA, and SPM Calculator. Enter your wins, games played, kills, deaths, assists, total score, and minutes played to compute Win Rate %, K/D ratio (with safe zero-death handling), KDA ratio, Score Per Minute (SPM), consecutive wins needed to hit any target Win %, and additional kills needed to reach a target K/D assuming zero further deaths.',
    badge: 'Live Engine',
    rating: 4.97,
    reviewsCount: 184,
    userCount: '45.1k players',
    featured: true,
    tags: ['cod', 'kd calculator', 'win rate', 'kda', 'spm', 'warzone stats', 'combat record'],
    seoTitle: 'Call of Duty Win Rate, K/D, KDA & SPM Calculator | GamingToolsHub',
    metaDescription:
      'Compute Call of Duty Win Rate %, K/D, KDA, SPM, and exact straight wins or kills needed to reach your target ratios.',
    h1: 'Call of Duty Win Rate & K/D Calculator',
    canonicalPath: '/tools/cod-win-rate-kd-calculator',
    howToGuide: {
      overview:
        'Measure career Call of Duty performance and calculate exact win streaks or zero-death kills needed to reach your target Win % and K/D ratio.',
      steps: [
        {
          title: 'Enter Match & Combat Record Totals',
          description:
            'Input wins, games played, kills, deaths, assists, total score, and minutes played from your Combat Record.',
        },
        {
          title: 'Set Target Win Rate % & Target K/D',
          description:
            'Enter the target percentage and K/D ratio you want to reach next.',
        },
        {
          title: 'Inspect Ratios & Target Requirements',
          description:
            'View your Win Rate %, K/D, KDA, SPM, consecutive wins required for your Win % goal, and kills needed (assuming no further deaths) for your K/D goal.',
        },
      ],
    },
    formulaExplained: {
      title: 'Win Rate, K/D, KDA & SPM Equations',
      details:
        'Win rate = wins ÷ games × 100. Wins in a row to target = ceil((target × total − wins) ÷ (1 − target)), with target as a decimal fraction. K/D = kills ÷ deaths (deaths = 0 displays raw kills with a "perfect — no deaths" note). KDA = (kills + assists) ÷ deaths. Kills to reach target K/D (assuming no further deaths) = ceil(target K/D × deaths − kills). SPM = total score ÷ minutes played.',
    },
    faqs: [
      {
        question: 'How is KDA different from K/D?',
        answer:
          'K/D measures final-blow Kills divided by Deaths (Kills ÷ Deaths), whereas KDA includes Assists alongside Kills in the numerator ((Kills + Assists) ÷ Deaths).',
      },
      {
        question: 'What happens if Deaths equal 0?',
        answer:
          'Dividing by zero is avoided automatically: when Deaths = 0, the calculator displays your raw kill count alongside a "perfect — no deaths" indicator.',
      },
      {
        question: 'What assumption does "kills needed to reach a target K/D" make?',
        answer:
          'The target K/D formula computes ceil(target K/D × deaths − kills), which assumes you achieve those kills without taking any additional deaths.',
      },
      {
        question: 'How are consecutive wins needed for a target Win Rate calculated?',
        answer:
          'Using ceil((target × total − wins) ÷ (1 − target)) with your target percentage expressed as a fraction (e.g., 60% = 0.60). For example, turning 342 wins in 640 games (53.4%) into 60.0% requires 105 straight wins.',
      },
    ],
    proTips: [
      'Always evaluate target K/D runs alongside SPM to confirm you are staying active in engagements rather than playing overly passive.',
      'Reaching higher Win % milestones grows much slower as total games played crosses 1,000+ matches—focus on consecutive win streaks.',
    ],
    relatedToolIds: ['cod-xp-prestige-planner', 'cod-playstyle-quiz', 'cod-sensitivity-converter'],
  },

  // 14. Name Generator (Live Engine — Prompt 9)
  {
    id: 'cod-name-generator',
    slug: 'cod-name-generator',
    name: 'Call of Duty Name & Clan Tag Generator',
    gameId: 'cod',
    categoryId: 'generators',
    icon: 'Type',
    shortDescription:
      'Generate Call of Duty gamertag ideas across 5 styles (Military, Stealth, Aggressive, Funny, Minimal) plus 2–5 character clan tags with plain character counts.',
    description:
      'Generate Call of Duty display name ideas and 2–5 character clan tags across Military, Stealth, Aggressive, Funny, and Minimal word banks with optional keyword blending, plain string character counts, and one-click copy.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'CoD Hub',
    featured: false,
    tags: ['cod', 'name generator', 'clan tag', 'warzone names', 'gamertag generator'],
    seoTitle: 'Call of Duty Name & Clan Tag Generator | GamingToolsHub',
    metaDescription:
      'Generate Call of Duty gamertag ideas across Military, Stealth, Aggressive, Funny, and Minimal styles plus 2–5 character clan tags with plain character counts.',
    h1: 'Call of Duty Name Generator',
    canonicalPath: '/tools/cod-name-generator',
    howToGuide: {
      overview: 'Generate memorable Call of Duty display name ideas and 2–5 character clan tags from curated word lists or your own keyword.',
      steps: [
        { title: 'Choose a Style Category', description: 'Pick from Military, Stealth, Aggressive, Funny, or Minimal word banks.' },
        { title: 'Add an Optional Keyword', description: 'Blend your preferred handle or callout cleanly into generated names and clan tags.' },
        { title: 'Copy Names & 2–5 Char Clan Tags', description: 'Inspect exact plain string character counts and click any name or clan tag to copy.' },
      ],
    },
    formulaExplained: {
      title: 'Stylistic Word-Bank & Clan Tag Combinator',
      details: 'Shuffles curated Military, Stealth, Aggressive, Funny, and Minimal prefix/root word banks with optional keyword blending and generates 2–5 character clan tags alongside exact string character lengths (without making claims about official in-game limits).',
    },
    faqs: [
      {
        question: 'Which name styles are supported?',
        answer: 'You can generate batches in five styles: Military, Stealth, Aggressive, Funny, and Minimal.',
      },
      {
        question: 'How long are the generated clan tags?',
        answer: 'The companion clan tag generator produces compact 2–5 character tags styled after your active category.',
      },
      {
        question: 'What does the character count represent?',
        answer: 'Each counter displays the exact plain character length of that string so you can judge visual compactness at a glance.',
      },
    ],
    proTips: ['Test clean uppercase clan tags of 3–4 characters alongside shorter names so squad tags stay crisp on any scoreboard.'],
    relatedToolIds: ['cod-playstyle-quiz', 'cod-random-loadout-generator', 'cod-win-rate-kd-calculator'],
  },

  // 15. Playstyle Quiz (Live Engine — Prompt 9)
  {
    id: 'cod-playstyle-quiz',
    slug: 'cod-playstyle-quiz',
    name: 'What\'s Your CoD Playstyle? Quiz',
    gameId: 'cod',
    categoryId: 'gaming-utilities',
    icon: 'HelpCircle',
    shortDescription:
      'Discover which of 7 Call of Duty playstyle archetypes matches your instincts: Rusher, Anchor, Sniper, Objective Slayer, Support, Flex, or Zombies Grinder.',
    description:
      'Answer 9 scenario questions covering preferred engagement range, objective priority, solo vs squad habits, mode time, and pacing to reveal your top Call of Duty playstyle archetype and runner-up.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'CoD Hub',
    featured: false,
    tags: ['cod', 'playstyle quiz', 'rusher', 'anchor', 'sniper', 'objective slayer'],
    seoTitle: 'What\'s Your CoD Playstyle? Quiz | GamingToolsHub',
    metaDescription:
      'Take the 9-question Call of Duty Playstyle Quiz to match your habits to Rusher, Anchor, Sniper, Objective Slayer, Support, Flex, or Zombies Grinder.',
    h1: 'What\'s Your CoD Playstyle? Quiz',
    canonicalPath: '/tools/cod-playstyle-quiz',
    howToGuide: {
      overview: 'Answer 9 scenario questions about engagement range, objective focus, and team habits to reveal your primary and runner-up CoD playstyle.',
      steps: [
        { title: 'Pick Your Match Habits', description: 'Choose the response that best reflects your preferred range, objective focus, solo/squad play, and risk pacing.' },
        { title: 'Reveal Top & Runner-Up Archetypes', description: 'Receive your primary playstyle match along with your second-closest runner-up archetype.' },
        { title: 'Retake Anytime', description: 'Use Retake Quiz to reset all answers and explore how different preferences map across all 7 archetypes.' },
      ],
    },
    formulaExplained: {
      title: '7-Archetype Playstyle Matching',
      details: 'Scores 9 scenario responses across Rusher, Anchor, Sniper, Objective Slayer, Support, Flex, and Zombies Grinder to surface your strongest primary playstyle and runner-up fit.',
    },
    faqs: [
      {
        question: 'Which archetypes can the quiz result in?',
        answer: 'The quiz evaluates seven distinct playstyles: Rusher, Anchor, Sniper, Objective Slayer, Support, Flex, and Zombies Grinder.',
      },
      {
        question: 'Does the quiz recommend specific weapons or meta classes?',
        answer: 'No. Results focus purely on playstyle archetype descriptions rather than weapon stats, meta tiers, or class picks.',
      },
      {
        question: 'Can I retake the quiz from scratch?',
        answer: 'Yes, clicking Retake Quiz clears every answer, returns to question 1, and resets the result.',
      },
    ],
    proTips: ['Compare both your top archetype and runner-up archetype to understand how your instincts shift between solo lobbies and squad play.'],
    relatedToolIds: ['cod-random-loadout-generator', 'cod-name-generator', 'cod-sensitivity-converter'],
  },
];
