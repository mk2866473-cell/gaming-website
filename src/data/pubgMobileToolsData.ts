/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './types';

export const PUBG_MOBILE_GAME: GameInfo = {
  id: 'pubg-mobile',
  slug: 'pubg-mobile',
  name: 'PUBG Mobile & BGMI',
  shortName: 'PUBG Mobile',
  tagline: 'Sensitivity generator, 5-group sliders, UC math & combat calculators',
  description:
    'Precision utilities for PUBG Mobile and Battlegrounds Mobile India (BGMI): 5-group sensitivity profile generator with gyroscope, 6x-to-3x zoom awareness, and §1b sanity bounds, plus upcoming converters, weapon math, and progression tools.',
  color: 'from-amber-950/60 to-zinc-950',
  borderColor: 'border-amber-500/30',
  accentColor: 'text-amber-400',
  icon: 'Crosshair',
  badge: '13 Tools Registered',
};

const SCHEDULED_NOTICE_OVERVIEW =
  'This PUBG Mobile & BGMI utility is registered in the PUBG Mobile & BGMI hub directory and scheduled for upcoming implementation using verified in-game data.';

export const PUBG_MOBILE_TOOLS: ToolItem[] = [
  // 1. Hero Tool (Built in Prompt 1)
  {
    id: 'pubg-mobile-sensitivity-generator',
    slug: 'pubg-mobile-sensitivity-generator',
    name: 'PUBG Mobile & BGMI Sensitivity Generator',
    gameId: 'pubg-mobile',
    categoryId: 'generators',
    icon: 'Crosshair',
    shortDescription:
      'Generate a complete 5-group PUBG Mobile & BGMI sensitivity profile across Camera, ADS, Gyroscope, ADS Gyroscope, and Free Look with ±5% Training Ground tuning.',
    description:
      'Complete 5-group sensitivity generator for PUBG Mobile and BGMI. Starts from a transparent Community Preset (6.5″, 90 FPS, 4 fingers, Gyroscope Always On, Balanced) and applies a labeled builder’s interpolation model bounded by verified §1b sanity ranges, 1–300% Camera/ADS limits, 1–400% Gyroscope caps, explicit 6x vs. zoomed-3x scope handling, ±5% step tuning, and Krafton 19-digit cloud code instructions.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'sensitivity generator',
      'gyroscope',
      'ads sensitivity',
      '6x to 3x',
      'cloud code',
    ],
    seoTitle: 'PUBG Mobile & BGMI Sensitivity Generator – 5-Group Camera, ADS & Gyroscope',
    metaDescription:
      'Generate complete 5-group PUBG Mobile & BGMI sensitivity numbers (Free Look, Camera, ADS, Gyroscope, ADS Gyroscope) with §1b sanity clamping, 6x-to-3x zoom options, and ±5% Training Ground tuning.',
    h1: 'PUBG Mobile & BGMI Sensitivity Generator',
    canonicalPath: '/tools/pubg-mobile-sensitivity-generator',
    howToGuide: {
      overview:
        'Configure your screen size, frame rate (40–120 FPS), finger count (2–5), gyroscope mode, and 6x zoom preference to generate a bounded 5-group sensitivity profile, then fine-tune one slider at a time in Training Ground.',
      steps: [
        {
          title: 'Set Screen Size, FPS & Finger Layout',
          description:
            'Enter your display size in inches (default 6.5″), FPS cap (40, 60, 90, or 120; default 90), and finger count (2–5; default 4). Playstyle stays on the single sourced Balanced default.',
        },
        {
          title: 'Choose Gyroscope Mode & 6x Zoom Level',
          description:
            'Pick Off, Scope On, or Always On (default), and specify whether your 6x slider is tuned for full 6x magnification or zoomed down to 3x in-game.',
        },
        {
          title: 'Review Bounded Outputs & ±5% Test-and-Fix',
          description:
            'Inspect all 5 slider groups (1–300% Camera/ADS, 1–400% Gyroscope) and any §1b sanity clamps, then adjust one slider at a time in ±5% steps inside Training Ground.',
        },
        {
          title: 'Save In-Game to Generate Your Cloud Code',
          description:
            '19-digit cloud share codes are issued solely by Krafton’s servers when you upload your layout via Settings → Sensitivity → Cloud Management → Search Method.',
        },
      ],
    },
    formulaExplained: {
      title: 'Community Preset, Builder’s Model & §1b Sanity Bounds',
      details:
        'Krafton publishes no official recommended sensitivity values, and no source publishes a complete multi-input formula. This generator anchors to a §1a Community Preset (6.5″, 90 FPS, 4 fingers, Gyroscope Always On, Balanced) and applies a clearly labeled builder’s interpolation model reflecting sourced trends: higher FPS raises values slightly (e.g., TPP No Scope Camera 111 @40 FPS → 114 @60 FPS → 118 @90 FPS), non-gyro ADS runs 15–25% higher (single-source rule of thumb), and all generated outputs are bounded by the §1b sanity ranges and 1–300% / 1–400% system caps.',
      mathSnippet:
        'Output = Clamp_§1b( round(Preset × FPS_Factor × Screen_Factor × Finger_Factor × NonGyro_ADS_Factor) )',
    },
    faqs: [
      {
        question: 'Why does this generator not give me a 19-digit share code directly?',
        answer:
          '19-digit cloud share codes are generated exclusively by Krafton’s servers when a player uploads a layout from inside PUBG Mobile or BGMI. An external website cannot mint a valid Krafton cloud code. Enter the numeric profile in-game and upload your layout via Settings → Sensitivity → Cloud Management → Search Method to create your personal code.',
      },
      {
        question: 'Are the starting numbers official Krafton defaults?',
        answer:
          'No. Krafton does not publish official recommended sensitivity presets. The starting profile (6.5″ screen, 90 FPS, 4 fingers, Gyroscope Always On, Balanced) is a Community Preset, and the Free Look rows ship as preset values (TPP ≈129–133%, FPP ≈110–113%, Parachuting ≈115–118%).',
      },
      {
        question: 'Why does the generator ask whether my 6x scope is set for 6x or zoomed down to 3x?',
        answer:
          'In PUBG Mobile and BGMI, a 6x scope can be zoomed down to 3x in-game. Because full-6x sniping and zoomed-down 3x AR spraying call for very different sensitivity ranges, specifying your intended 6x zoom level ensures the 6x row is labeled and sanity-checked appropriately.',
      },
      {
        question: 'How should I fine-tune the generated profile in Training Ground?',
        answer:
          'Use the built-in Test-and-Fix helper to adjust one slider at a time in ±5% steps, then re-test spray control or target tracking in Training Ground before changing another scope.',
      },
    ],
    proTips: [
      'When switching between 60 FPS and 90 FPS, expect a small upward shift in Camera and ADS values to match the smoother frame pacing.',
      'If you play with Gyroscope Off, thumb-only recoil control typically requires 15–25% higher ADS sensitivity (single-source rule of thumb), bounded by §1b sanity caps.',
      'Free Look rows (TPP Character/Vehicle ≈129–133%, FPP Character ≈110–113%, Parachuting ≈115–118%) are preset starting values that control the eye-icon camera only.',
    ],
    relatedToolIds: [
      'pubg-mobile-sensitivity-converter',
      'pubg-mobile-emulator-sensitivity-converter',
      'pubg-mobile-damage-calculator',
    ],
  },

  // 2. Device-to-Device Sensitivity Converter (Built in Prompt 2)
  {
    id: 'pubg-mobile-sensitivity-converter',
    slug: 'pubg-mobile-sensitivity-converter',
    name: 'PUBG Mobile & BGMI Sensitivity Converter',
    gameId: 'pubg-mobile',
    categoryId: 'converters',
    icon: 'ArrowLeftRight',
    shortDescription:
      'Convert PUBG Mobile & BGMI sensitivity profiles across phones and tablets (6.1″–11″+ custom diagonals) using the community thumb-travel model.',
    description:
      'Device-to-device PUBG Mobile & BGMI sensitivity converter (phone-to-phone and phone/device-to-tablet). Explicitly labeled as a community model preserving physical thumb travel per degree of turn, featuring verified 6.1″, 6.5″, 6.7″, 6.78″, 6.9″, 8.3″ iPad Mini, and 11″ iPad Air/Pro presets plus custom diagonals, manual FPS selection, 6x-to-3x zoom awareness, transparent tablet gyroscope conflict handling, and Krafton cloud upload guidance.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'sensitivity converter',
      'ipad sensitivity',
      'tablet sensitivity',
      'phone to tablet',
    ],
    seoTitle: 'PUBG Mobile & BGMI Sensitivity Converter – Phone to Phone & Tablet',
    metaDescription:
      'Convert PUBG Mobile & BGMI Camera, ADS, Gyroscope, and Free Look sensitivities between phones and tablets (6.1″–11″) with verified scaling anchors and 6x-to-3x awareness.',
    h1: 'PUBG Mobile & BGMI Sensitivity Converter',
    canonicalPath: '/tools/pubg-mobile-sensitivity-converter',
    howToGuide: {
      overview:
        'Select your source and target screen diagonals (or enter any custom diagonal), specify each device’s FPS manually, and convert all 5 sensitivity slider groups with transparent tablet gyroscope conflict guidance.',
      steps: [
        {
          title: 'Choose Source & Target Screen Diagonals',
          description:
            'Pick from verified device presets (6.1″, 6.5″ reference, 6.7″, 6.78″, 6.9″, 8.3″ iPad Mini class, 11″ iPad Air/Pro class) or type a custom diagonal in inches.',
        },
        {
          title: 'Select FPS & 6x Scope Zoom Setting',
          description:
            'Because device FPS support is not looked up automatically, pick Source FPS and Target FPS manually (40 / 60 / 90 / 120), choose Gyroscope mode (Off / Scope On / Always On), and confirm whether 6x is tuned for Full 6x or Zoomed down to 3x.',
        },
        {
          title: 'Review Touch Anchors & Tablet Gyro Strategy',
          description:
            'By default, gyroscope uses the same damped factor as touch with an adjust-to-taste warning—never a hard-coded +15% jump. You can also test 217G’s ×0.88 worked example, gamingsensi’s ×0.90 factor, or bgmisensitivity’s 200–260% TPP gyro cap.',
        },
        {
          title: 'Copy Numeric Values & Save In-Game',
          description:
            'Apply the numeric values in-game and upload via Settings → Sensitivity → Cloud Management → Search Method to generate your Krafton 19-digit cloud share code.',
        },
      ],
    },
    formulaExplained: {
      title: 'Community Thumb-Travel Conversion Model & Verified Scaling Anchors',
      details:
        'This labeled community model aims to preserve physical thumb travel per degree of turn. Verified anchors set 6.5–6.7″ baseline phones to ×1.00, compact phones (6.1–6.3″) to ×1.08–1.12 vs. baseline, damped inverse phone scaling matching 125% on 6.1″ → 112% Camera on 6.9″, 8.3″ tablets to ×0.85, and 10.9–11″ tablets to ×0.75–0.80 (default midpoint ×0.78, e.g. Red Dot ADS 52% → 41%). On tablets, published sources conflict on gyroscope direction (217G prose states +15% while 217G’s own worked table applies ×0.88; gamingsensi uses ×0.90; bgmisensitivity caps TPP gyro at 200–260%), so gyroscope ships with the same damped factor as touch and an adjust-to-taste note. Cross-game conversion is excluded.',
      mathSnippet:
        'Target = Clamp_Bounds( round(Source × Device_Scale_Factor × FPS_Ratio) )',
    },
    faqs: [
      {
        question: 'How does phone-to-phone and phone-to-tablet scaling work?',
        answer:
          'Using the community thumb-travel model, 6.5–6.7″ phones act as the ×1.00 baseline while compact 6.1–6.3″ phones scale ×1.08–1.12 higher. Moving to larger phones uses a damped inverse diagonal ratio (125% Camera on 6.1″ converts to 112% on 6.9″), 8.3″ tablets use ×0.85, and 10.9–11″ tablets use ×0.75–0.80 (e.g., 52% Red Dot ADS becomes 41% at ×0.78).',
      },
      {
        question: 'Why does the converter not apply a +15% gyroscope boost on tablets?',
        answer:
          'Sources conflict directly: while 217G’s article prose mentions +15% gyro on tablets, its own 6.1″ → 11″ worked table actually multiplies gyro down by ×0.88 (400% → 352/353%), gamingsensi uses ×0.90, and bgmisensitivity caps TPP gyro at 200–260%. We default gyroscope to the same damped factor as touch and advise adjusting to taste.',
      },
      {
        question: 'Can I convert sensitivities from another game into PUBG Mobile or BGMI?',
        answer:
          'No. Cross-game sensitivity conversion is excluded because no verified conversion factors exist between PUBG Mobile and unrelated shooters.',
      },
    ],
    proTips: [
      'When converting from a phone to an 8.3″ or 11″ tablet, keep the phone-only §1b clamp checkbox unchecked so verified ×0.75–0.85 reductions (like 52% → 41% Red Dot ADS) are preserved.',
      'Use the ±5% target buttons alongside Training Ground spray tests before changing multiple scopes at once.',
      'Select your actual Source and Target FPS manually—device screen size alone does not determine refresh rate.',
    ],
    relatedToolIds: [
      'pubg-mobile-sensitivity-generator',
      'pubg-mobile-emulator-sensitivity-converter',
      'pubg-mobile-damage-calculator',
    ],
  },

  // 3. GameLoop Emulator Sensitivity Converter & DPI Helper (Built in Prompt 2)
  {
    id: 'pubg-mobile-emulator-sensitivity-converter',
    slug: 'pubg-mobile-emulator-sensitivity-converter',
    name: 'PUBG Mobile & BGMI Emulator Sensitivity Converter',
    gameId: 'pubg-mobile',
    categoryId: 'converters',
    icon: 'Monitor',
    shortDescription:
      'Editable GameLoop emulator per-scope ADS sensitivity table across 400, 800, and 1200 DPI with Camera baselines and inverse-DPI guidance.',
    description:
      'Official GameLoop emulator sensitivity helper for PUBG Mobile and BGMI. Features the editable single-source community pro-settings ADS table across 400, 800, and 1200 mouse DPI, corroborating Camera Free Look (80–120%, start 100%) and Camera TPP (80–90%) baselines, 6x-to-3x zoom awareness, and clear inverse-DPI guidance without shipping an unverified mobile-to-emulator conversion formula.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'gameloop',
      'emulator sensitivity',
      'mouse dpi',
      '800 dpi',
    ],
    seoTitle: 'PUBG Mobile & BGMI GameLoop Emulator Sensitivity Helper (400 / 800 / 1200 DPI)',
    metaDescription:
      'GameLoop emulator sensitivity preset helper for PUBG Mobile & BGMI across 400, 800, and 1200 DPI with editable per-scope ADS sliders and corroborating Camera baselines.',
    h1: 'PUBG Mobile & BGMI Emulator Sensitivity Converter',
    canonicalPath: '/tools/pubg-mobile-emulator-sensitivity-converter',
    howToGuide: {
      overview:
        'Choose your mouse DPI (400, 800, or 1200) on GameLoop, start from the verified single-source pro-settings ADS table and Camera baselines, and edit any slider directly within 1–300%.',
      steps: [
        {
          title: 'Select Active Mouse DPI (400 / 800 / 1200)',
          description:
            'GameLoop uses the same 1–300% in-game sliders paired with your physical mouse DPI in a matchmaking-separated emulator queue.',
        },
        {
          title: 'Set Camera Free Look & TPP Baselines',
          description:
            'Use the verified Camera (Free Look) starting range of 80–120% (default 100%) and the overlapping Camera TPP baseline of 80–90% at 800–1200 DPI.',
        },
        {
          title: 'Fine-Tune Editable Per-Scope ADS Values & 6x Zoom',
          description:
            'Inspect and edit the single-source GameLoop pro-settings preset table across Red Dot/Holo through 8x, and clarify whether 6x is set for Full 6x or Zoomed down to 3x.',
        },
        {
          title: 'Copy Numeric Profile & Upload In-Game',
          description:
            'Save your values in-game and upload via Settings → Sensitivity → Cloud Management → Search Method to create your 19-digit Krafton cloud share code.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified GameLoop Empirical DPI Table & Inverse-DPI Rule',
      details:
        'GameLoop is the official Krafton/Level Infinite emulator with matchmaking separation. As an empirical community reference, this helper ships the editable single-source pro-settings ADS table (playpubgmobile, based on interviews with 12 Indian pro players) across 400, 800, and 1200 DPI, alongside corroborating Free Look (80–120%, start 100%) and overlapping 800–1200 DPI baselines (Camera TPP 80–90%, Red Dot ADS 35–40%). While doubling mouse DPI roughly halves needed slider percentage in theory, the empirical preset table is not strictly inverse-proportional (Red Dot moves 42 → 36 → 28 rather than 42 → 21 → 14), so the table is presented as-is. An external mobile-to-emulator formula requiring an unverified base coefficient is intentionally omitted.',
      mathSnippet:
        'Active Preset = Empirical_GameLoop_Table[Scope][DPI] (Bounded 1–300%)',
    },
    faqs: [
      {
        question: 'Why does this tool not convert a mobile percentage directly into a GameLoop slider value?',
        answer:
          'The published mobile-to-emulator formula [Emulator Sens = (Mobile % / base coefficient) × (800 / DPI)] relies on a base coefficient whose value could not be verified. To avoid inventing an unverified number, this helper provides the verified GameLoop DPI preset table and corroborating Camera ranges directly.',
      },
      {
        question: 'Why is 800 DPI Red Dot ADS 36 instead of half of 400 DPI (42 ÷ 2 = 21)?',
        answer:
          'While doubling mouse DPI roughly halves the needed slider value in theory, real-world pro settings are not strictly inverse-proportional—for example, the empirical single-source table steps 42 → 36 → 28 across 400, 800, and 1200 DPI, and 800 DPI’s 36% matches the second guide’s overlapping 35–40% Red Dot ADS range.',
      },
      {
        question: 'Are GameLoop emulator players matched against mobile touch players?',
        answer:
          'No. GameLoop is the official Krafton/Level Infinite emulator, and emulator lobbies are matchmaking-separated from mobile phone and tablet players.',
      },
    ],
    proTips: [
      'Start Camera (Free Look) at 100% (within the 80–120% starting range) and Camera TPP around 80–90% at 800–1200 DPI before dialing in scope ADS.',
      'Compare 800 DPI Red Dot ADS (36% in the pro preset) against the overlapping 35–40% corroborating range before making ±5% adjustments.',
      'Always confirm whether your 6x slider is meant for full 6x magnification or zoomed-down 3x sprays.',
    ],
    relatedToolIds: [
      'pubg-mobile-sensitivity-generator',
      'pubg-mobile-sensitivity-converter',
      'pubg-mobile-damage-calculator',
    ],
  },
  // 4. Nickname Generator (Built in Prompt 3)
  {
    id: 'pubg-mobile-nickname-generator',
    slug: 'pubg-mobile-nickname-generator',
    name: 'PUBG Mobile & BGMI Nickname Generator',
    gameId: 'pubg-mobile',
    categoryId: 'generators',
    icon: 'Sparkles',
    shortDescription:
      'Style PUBG Mobile & BGMI nicknames with Unicode fonts, frames, and invisible spaces while checking the 16-character rule and UTF-16 code units.',
    description:
      'Unicode nickname generator and symbol frame builder for PUBG Mobile and BGMI. Converts your base name across curated Unicode style maps and symbol frames, checks both total characters (16-character limit where everything counts) and UTF-16 code units to warn when wide glyphs can count double, converts normal spaces into the invisible-space glyph (ㅤ), and flags 17+ character strings before you spend a 180 UC Rename Card.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'nickname generator',
      'stylish names',
      'invisible space',
      'rename card',
    ],
    seoTitle: 'PUBG Mobile & BGMI Nickname Generator – Symbols, Fonts & 16-Char Checker',
    metaDescription:
      'Generate stylish PUBG Mobile & BGMI nicknames with Unicode fonts, frames, invisible space glyphs, live 16-character and UTF-16 unit checks, and Rename Card pre-spend warnings.',
    h1: 'PUBG Mobile & BGMI Nickname Generator',
    canonicalPath: '/tools/pubg-mobile-nickname-generator',
    howToGuide: {
      overview:
        'Enter your base nickname, pair it with symbol frames or custom prefixes/suffixes, verify both character count (≤ 16) and UTF-16 units, and copy the styled result cleanly.',
      steps: [
        {
          title: 'Enter Your Base Name & Invisible Spacing',
          description:
            'Type a base nickname (e.g., Shadow) or pick a generic preset. Normal spaces are disallowed in-game, so keep auto-replace enabled to swap ASCII spaces for the invisible-space glyph (ㅤ, U+3164).',
        },
        {
          title: 'Choose a Frame & Insert Extra Symbols',
          description:
            'Pick a ready frame (such as a 4-character prefix + 2-character suffix) or edit prefix/suffix fields directly using the built-in symbol library.',
        },
        {
          title: 'Check Both Total Characters (≤ 16) & UTF-16 Units',
          description:
            'Everything counts toward the unofficial 16-character limit. Inspect both the character count and UTF-16 unit count, and watch for the wide-glyph double-count warning.',
        },
        {
          title: 'Confirm Before Spending a Rename Card',
          description:
            'Rename Cards cost 180 UC in Shop → Treasures (first card is free from the Level 10 Growth / Progress Mission) and name changes are limited to once per day.',
        },
      ],
    },
    formulaExplained: {
      title: '16-Character Rule, UTF-16 Wide Glyphs & Rename Card Rules',
      details:
        'Krafton does not officially publish the exact character cap, but community testing enforces a 16-character maximum where everything counts (base letters, symbols, invisible spaces, and frames), and wide Unicode glyphs can count double in-game. Because normal spaces are rejected in names, the invisible-space glyph (ㅤ, U+3164) is used instead. Every style displays both Unicode code-point count and UTF-16 code units and flags 17+ character strings before you spend a Rename Card (180 UC in Shop → Treasures; first card free at Level 10 Growth / Progress Mission; once-per-day rate limit).',
      mathSnippet:
        'Total Length = chars(Prefix) + chars(Styled Base) + chars(Suffix) ≤ 16',
    },
    faqs: [
      {
        question: 'Why does the generator display both character count and UTF-16 units?',
        answer:
          'Krafton does not publish the exact internal length counter. Styled mathematical bold/script letters use astral Unicode code points (2 UTF-16 units each), and wide glyphs can count double in-game—showing both counts prevents burning a Rename Card accidentally.',
      },
      {
        question: 'How do I put a space in my PUBG Mobile or BGMI name?',
        answer:
          'Normal spaces are rejected by the game client. Toggle the automatic replacement or click Copy Invisible Space to insert the invisible-space glyph (ㅤ, U+3164), which counts as one character toward the 16-character limit.',
      },
      {
        question: 'How much does a Rename Card cost and how often can I change my name?',
        answer:
          'A Rename Card costs 180 UC in the Shop (Treasures), while your first Rename Card is earned free from the Level 10 Growth / Progress Mission. Name changes are rate-limited to once per day.',
      },
    ],
    proTips: [
      'A 6-character base name like Shadow with a 4-character prefix and 2-character suffix totals 12 characters—safe under the 16-character rule.',
      'If using Bold, Script, or Squared astral fonts alongside heavy frames, prefer shorter bases so total UTF-16 units stay compact.',
      'Wait until your Level 10 Growth / Progress Mission unlocks your free Rename Card before paying 180 UC in Shop → Treasures.',
    ],
    relatedToolIds: [
      'pubg-mobile-clan-name-generator',
      'pubg-mobile-uc-converter',
      'pubg-mobile-sensitivity-generator',
    ],
  },

  // 5. Clan Name Generator (Built in Prompt 3)
  {
    id: 'pubg-mobile-clan-name-generator',
    slug: 'pubg-mobile-clan-name-generator',
    name: 'PUBG Mobile & BGMI Clan Name Generator',
    gameId: 'pubg-mobile',
    categoryId: 'generators',
    icon: 'Shield',
    shortDescription:
      'Create stylized PUBG Mobile & BGMI clan-tag player frames and generic clan name styles using the shared Unicode engine and 16-char tag display rule.',
    description:
      'Companion clan styling mode built on the §5 PUBG Mobile & BGMI Unicode styling engine. Combines clan-tag frames (`TAG丨Name`, `[TAG]·Name`, `『TAG』Name`, invisible-space gaps), builder-written ready-made generic clan name lists, live 16-character display checks (with UTF-16 code units and wide-glyph warnings), and Rename Card guidance without stating an unverified separate clan-name character limit.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'clan name generator',
      'clan tags',
      'unicode clan',
    ],
    seoTitle: 'PUBG Mobile & BGMI Clan Name Generator – Clan Tags, Frames & Ideas',
    metaDescription:
      'Generate PUBG Mobile & BGMI clan tags and builder-written generic clan names with Unicode font styles, 16-character tag checks, UTF-16 unit warnings, and invisible spacing.',
    h1: 'PUBG Mobile & BGMI Clan Name Generator',
    canonicalPath: '/tools/pubg-mobile-clan-name-generator',
    howToGuide: {
      overview:
        'Use Clan Tag + Member Name mode to build unified squad tags or pick from builder-written generic clan lists and style them with the shared §5 Unicode engine.',
      steps: [
        {
          title: 'Choose Tag Frame or Ready-Made Clan Mode',
          description:
            'Enter a short clan tag and player name with frames like TAG丨Name or 『TAG』Name, or pick from ready-made generic clan themes.',
        },
        {
          title: 'Inspect the 16-Character Tag Display Rule & UTF-16 Count',
          description:
            'Every output reports exact character count against the 16-character rule alongside UTF-16 units and wide-glyph warnings before spending a Rename Card.',
        },
        {
          title: 'Replace Normal Spaces With Invisible-Space Glyphs',
          description:
            'Keep invisible-space substitution active when pasting clan tags or multi-word names into fields that reject ASCII spaces.',
        },
      ],
    },
    formulaExplained: {
      title: 'Shared §5 Unicode Styling Engine & Unverified Separate Clan Limit Note',
      details:
        'Runs on the same Unicode mapping, symbol/divider library, and invisible-space (ㅤ, U+3164) rules as the Nickname Generator, adding clan-tag frames and builder-written ready-made generic clan lists. Applies the 16-character display rule (char count + UTF-16 unit count + wide-glyph double-count warning) for styled tags. Because an independent clan-name character limit could not be confirmed across two sources, no separate clan-name character limit is stated.',
      mathSnippet:
        'Tagged Player Name = chars(Clan_Tag + Frame + Styled_Name) ≤ 16',
    },
    faqs: [
      {
        question: 'Does this generator enforce a separate character limit for clan names?',
        answer:
          'No separate clan-name character limit is stated because one could not be confirmed across two independent sources. The generator applies the verified 16-character display rule, UTF-16 unit count, and wide-glyph warning to styled tags.',
      },
      {
        question: 'Are normal spaces allowed when adding a clan tag to my player name?',
        answer:
          'No. PUBG Mobile and BGMI reject normal ASCII spaces in player names. Use dividers like 丨, ·, 么, or the invisible-space glyph (ㅤ, U+3164) between your clan tag and nickname.',
      },
      {
        question: 'What does it cost for members to add a clan tag to their nickname?',
        answer:
          'Changing a player nickname requires a Rename Card (180 UC in Shop → Treasures; first Rename Card free from the Level 10 Growth / Progress Mission) and is rate-limited to once per day.',
      },
    ],
    proTips: [
      'Keep clan tags compact (2–4 characters like IVG or CW) so members still have room inside the 16-character player name limit.',
      'Use compact BMP dividers such as 丨, ·, or 『』 rather than astral symbols when combining a clan tag with a longer player nickname.',
    ],
    relatedToolIds: [
      'pubg-mobile-nickname-generator',
      'pubg-mobile-sensitivity-generator',
      'pubg-mobile-uc-converter',
    ],
  },
  // 6. UC Converter (Built in Prompt 4)
  {
    id: 'pubg-mobile-uc-converter',
    slug: 'pubg-mobile-uc-converter',
    name: 'PUBG Mobile & BGMI UC Converter',
    gameId: 'pubg-mobile',
    categoryId: 'converters',
    icon: 'Coins',
    shortDescription:
      'Convert Unknown Cash (UC) to USD or INR and compare per-UC rates across editable Global PUBG Mobile and BGMI official pack ladders.',
    description:
      'Bi-directional Unknown Cash (UC) currency converter and pack rate calculator for PUBG Mobile (Global USD) and BGMI (India INR). Evaluates cost per UC on total UC (Base + Bonus) across all 6 standard packs, shows regional 180 UC / $2.99 and in-app INR store listing notes, lets you edit every pack price for regional stores, and reminds players that BGMI UC does not transfer to global PUBG Mobile accounts.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'uc converter',
      'unknown cash',
      'uc to usd',
      'uc to inr',
    ],
    seoTitle: 'PUBG Mobile & BGMI UC Converter – USD, INR & Per-UC Rate Calculator',
    metaDescription:
      'Convert PUBG Mobile & BGMI Unknown Cash (UC) between UC, USD, and INR using verified official store pack ladders, bonus UC ratios, and editable regional pack prices.',
    h1: 'PUBG Mobile & BGMI UC Converter',
    canonicalPath: '/tools/pubg-mobile-uc-converter',
    howToGuide: {
      overview:
        'Switch between Global PUBG Mobile (USD) and BGMI India (INR), pick a pack tier as your reference rate, and convert any UC amount or budget bi-directionally.',
      steps: [
        {
          title: 'Choose Global (USD) or BGMI (INR) Ladder',
          description:
            'Select the Global USD official ladder (60/$0.99 up to 8,100/$99.99) or the BGMI official top-up INR ladder (60/₹75 up to 8,100/₹7,500).',
        },
        {
          title: 'Convert UC ↔ Currency at Any Pack Rate',
          description:
            'Enter a UC amount or currency budget and pick any pack row as the rate basis, or edit pack prices to match your local App Store or Play Store listing.',
        },
        {
          title: 'Compare Per-UC Value Across All 6 Packs',
          description:
            'Inspect Base UC, Bonus UC, Total UC, and exact cost per UC across all six tiers to see how bonus UC lowers your effective rate.',
        },
      ],
    },
    formulaExplained: {
      title: 'Effective Cost per Total UC & Bi-Directional Pack Conversion',
      details:
        'Each pack awards Total UC = Base UC + Bonus UC. Effective unit rate is Pack Price ÷ Total UC (for example, the 600 + 60 = 660 UC pack at $9.99 yields $0.01514/UC globally, or ₹1.136/UC at ₹750 in BGMI). Budget-to-UC estimates divide your budget by the selected pack’s $/UC or ₹/UC rate. The excluded single-source 16,200 UC / ~$199.99 tier is omitted, and BGMI UC never transfers to global PUBG Mobile accounts.',
      mathSnippet:
        'Cost_per_UC = Pack_Price / (Base_UC + Bonus_UC) | Budget_UC = Budget / Cost_per_UC',
    },
    faqs: [
      {
        question: 'How much is 660 UC in USD and BGMI INR?',
        answer:
          'At the verified standard 600 + 60 = 660 UC pack rate, 660 UC costs $9.99 globally ($0.01514 per UC) or ₹750 via the BGMI official top-up channel (₹1.136 per UC). Higher Play Store / App Store INR listings (such as ₹899 for 660 UC) can be entered directly into the editable pack table.',
      },
      {
        question: 'Can I transfer UC between BGMI and global PUBG Mobile?',
        answer:
          'No. BGMI UC and global PUBG Mobile UC are strictly separated and cannot be transferred between accounts.',
      },
      {
        question: 'Why does the converter use 6 packs instead of 7?',
        answer:
          'The standard global and BGMI ladders share 6 verified tiers (60, 325, 660, 1,800, 3,850, and 8,100 total UC). A regional 180 UC / $2.99 variant exists in select stores, while the single-source 16,200 UC (~$199.99) tier is excluded from this calculator.',
      },
    ],
    proTips: [
      'Always evaluate UC packs on Total UC (Base + Bonus) rather than Base UC alone—the 8,100 UC tier includes 2,100 bonus UC.',
      'If your Play Store or App Store shows higher INR tiers (₹89 / ₹449 / ₹899 / ₹2,400 / ₹4,999 / ₹9,999), edit those numbers in the table to compute your exact store rate.',
    ],
    relatedToolIds: [
      'pubg-mobile-uc-pack-optimizer',
      'pubg-mobile-lucky-spin-simulator',
      'pubg-mobile-gun-lab-calculator',
    ],
  },
  // 7. UC Pack Optimizer (Built in Prompt 4)
  {
    id: 'pubg-mobile-uc-pack-optimizer',
    slug: 'pubg-mobile-uc-pack-optimizer',
    name: 'PUBG Mobile & BGMI UC Pack Optimizer',
    gameId: 'pubg-mobile',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription:
      'Find the lowest-cost combination of PUBG Mobile & BGMI UC packs to reach any UC goal across editable Global USD or BGMI INR store ladders.',
    description:
      'Exact dynamic-programming UC pack bundle optimizer for PUBG Mobile (Global USD) and BGMI (India INR). Computes the cheapest pack combination meeting or exceeding any custom UC target or current A-series goal preset (360 UC Elite Lv 1–50, 720 UC Elite Lv 1–100, 1,920 UC Elite Pass Plus, 180 UC Rename Card, and 60/600 UC Lucky Spin & Premium Crate presets), compares against single-pack overshoot, and updates live when store prices are edited.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'uc pack optimizer',
      'royale pass',
      'top up planner',
    ],
    seoTitle: 'PUBG Mobile & BGMI UC Pack Optimizer – Cheapest Bundle Planner',
    metaDescription:
      'Calculate the cheapest PUBG Mobile & BGMI UC pack combination for Royale Pass Elite (360 / 720 / 1,920 UC), Rename Cards, or any custom UC target in USD or INR.',
    h1: 'PUBG Mobile & BGMI UC Pack Optimizer',
    canonicalPath: '/tools/pubg-mobile-uc-pack-optimizer',
    howToGuide: {
      overview:
        'Pick a current A-series goal preset or enter a custom UC amount, choose Global USD or BGMI INR, and let the exact solver find the lowest-cost pack bundle.',
      steps: [
        {
          title: 'Select a Verified Goal Preset or Enter Custom UC',
          description:
            'Choose Royale Pass Elite Lv 1–50 (360 UC), Elite Lv 1–100 (720 UC), Elite Pass Plus (1,920 UC), Rename Card (180 UC), 1×/10× Spin (60 / 600 UC), or any custom UC target.',
        },
        {
          title: 'Pick Global USD or BGMI INR & Edit Prices if Needed',
          description:
            'Select your region ladder and optionally adjust any pack price to match regional storefront pricing (such as Play Store INR tiers).',
        },
        {
          title: 'Inspect Optimal Bundle vs. Single-Pack Overshoot',
          description:
            'Review the exact pack counts, total cost, total UC received, leftover UC, effective cost per UC, and savings over buying one larger overshooting pack.',
        },
      ],
    },
    formulaExplained: {
      title: 'Exact Integer Dynamic Programming UC Bundle Solver',
      details:
        'Evaluates exact combinations of the 6 verified packs (in minor currency units to prevent rounding drift) to minimize Total Cost subject to Sum(Total_UC_i × Count_i) >= Target_UC. Equal-cost ties favor higher total UC received and fewer packs. Example: 720 UC resolves to 1× 660 UC ($9.99) + 1× 60 UC ($0.99) = $10.98 ($0.01525/UC), saving $14.01 compared to buying a single 1,800 UC ($24.99) pack. Example: 1,920 UC resolves to 1× 1,800 UC ($24.99) + 2× 60 UC ($1.98) = $26.97 ($0.01405/UC).',
      mathSnippet:
        'min Σ(Price_i × n_i)  subject to  Σ(Total_UC_i × n_i) ≥ Target_UC',
    },
    faqs: [
      {
        question: 'What is the cheapest pack bundle for the 720 UC Royale Pass?',
        answer:
          'On the Global USD ladder, 1× 660 UC ($9.99) + 1× 60 UC ($0.99) equals exactly 720 UC for $10.98 ($0.01525/UC)—and completing Elite Lv 1–100 returns up to 720 UC. On the BGMI INR official ladder, the same 660 + 60 bundle costs ₹750 + ₹75 = ₹825.',
      },
      {
        question: 'What is the cheapest pack bundle for Elite Pass Plus (1,920 UC)?',
        answer:
          'On the Global USD ladder, 1× 1,800 UC ($24.99) + 2× 60 UC ($1.98) reaches exactly 1,920 UC for $26.97 ($0.01405/UC), avoiding the $49.99 overshoot of the 3,850 UC tier.',
      },
      {
        question: 'Do 10-draws in Lucky Spins or Premium Crates give a bulk UC discount?',
        answer:
          'Standard Lucky Spin and Premium Crate draws cost 60 UC per spin or 600 UC for 10 spins (no bulk discount), though the first daily draw is often discounted to ~10 UC where available and event-specific spin prices vary.',
      },
    ],
    proTips: [
      'Subtract any UC already sitting on your account before entering your Target UC so you do not overbuy.',
      'Reaching Level 100 on the 720 UC Royale Pass Elite tier returns up to 720 UC, which can fund the following season if saved.',
    ],
    relatedToolIds: [
      'pubg-mobile-uc-converter',
      'pubg-mobile-gun-lab-calculator',
      'pubg-mobile-lucky-spin-simulator',
    ],
  },
  // 8. Gun Lab Calculator (Built in Prompt 5)
  {
    id: 'pubg-mobile-gun-lab-calculator',
    slug: 'pubg-mobile-gun-lab-calculator',
    name: 'PUBG Mobile & BGMI Gun Lab Calculator',
    gameId: 'pubg-mobile',
    categoryId: 'calculators',
    icon: 'Wrench',
    shortDescription:
      'Calculate exact Materials and Paints needed across the verified 7-level Gun Lab upgrade track (M416 Glacier / The Fool pattern) plus an optional RNG UC estimate.',
    description:
      'Verified Material and Paint planner for the standard 7-level PUBG Mobile & BGMI Gun Lab upgrade track (M416 Glacier canonical example; same pattern published for The Fool and other standard 7-level Lab weapons). Calculates exact step and cumulative Materials (27 max) and Paints (370 max) between any Current Level (1–7) and Target Level (1–7), subtracts Materials and Paints already owned, displays all seven perks through Loot Crate, notes that other weapon classes/skins may use different step tables, and supports an optional user-entered UC-per-material estimate.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'gun lab',
      'm416 glacier',
      'materials calculator',
      'paints',
    ],
    seoTitle: 'PUBG Mobile & BGMI Gun Lab Calculator – Materials & Paints Planner',
    metaDescription:
      'Calculate exact Materials (up to 27) and Paints (up to 370) for PUBG Mobile & BGMI 7-level Gun Lab skins like M416 Glacier from your current level and owned inventory.',
    h1: 'PUBG Mobile & BGMI Gun Lab Calculator',
    canonicalPath: '/tools/pubg-mobile-gun-lab-calculator',
    howToGuide: {
      overview:
        'Choose your Current and Target Gun Lab levels (1–7), enter Materials and Paints you already own, and inspect exact remaining step and cumulative requirements.',
      steps: [
        {
          title: 'Set Current and Target Upgrade Levels (1–7)',
          description:
            'Pick your weapon’s current unlock level and your goal perk—such as Level 4 Elimination Broadcast (Kill Message) or Level 7 Loot Crate.',
        },
        {
          title: 'Enter Owned Materials & Paints',
          description:
            'Input any Materials (from lucky spins, crates, or Royale Pass) and Paints (from the pass, events, or dismantling) already in your inventory to clamp net needs at zero minimum.',
        },
        {
          title: 'Review Per-Level Breakdown & Optional Estimate',
          description:
            'Check step and cumulative totals across all seven levels, and optionally enter your own UC-per-material assumption if you want a rough RNG-dependent spend projection.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified 7-Level Materials + Paints Track (Not Fixed UC)',
      details:
        'Gun Lab upgrades require Materials and Paints rather than a fixed per-level UC cost. On the verified 7-level track (M416 Glacier canonical example; same pattern published for The Fool), Level 2–7 steps cost 2/3/4/5/6/7 Materials (27 total) and 25/40/55/70/80/100 Paints (370 total). Net needed = max(0, Target_Cumulative − Current_Cumulative − Owned). Published estimates for spinning to 27 materials range from ~45,000 to ~100,000 UC across sources due to RNG, so any UC projection uses your optional input and is strictly an estimate.',
      mathSnippet:
        'Needed = max(0, Cum(Target) − Cum(Current) − Owned) | Max Track = 27 Materials + 370 Paints',
    },
    faqs: [
      {
        question: 'How many Materials and Paints does Level 1 to Level 7 M416 Glacier cost?',
        answer:
          'Upgrading across the verified 7-level track from Level 1 (Basic Appearance) to Level 7 (Loot Crate) requires 27 Materials (2 + 3 + 4 + 5 + 6 + 7) and 370 Paints (25 + 40 + 55 + 70 + 80 + 100). Reaching Level 4 Elimination Broadcast (Kill Message) alone takes 9 Materials and 120 Paints.',
      },
      {
        question: 'Why does the calculator ask for Materials and Paints instead of fixed UC per level?',
        answer:
          'In-game Gun Lab upgrades consume Materials (earned from lucky spins, crates, and Royale Pass) and Paints (earned from the pass, events, and dismantling), not direct per-level UC fees. Because spin outcomes are random and published estimates for 27 materials vary from ~45,000 to ~100,000 UC, there is no fixed UC price per material.',
      },
      {
        question: 'Does every Gun Lab weapon use this exact 7-level table?',
        answer:
          'This 7-level step table is verified for standard upgradable weapons such as M416 Glacier and The Fool. Other weapon classes or special skins may use different upgrade tracks or step tables.',
      },
    ],
    proTips: [
      'Save Paints steadily from the Royale Pass, events, and dismantling duplicate items so Paints never bottleneck your Material unlocks at Levels 5–7.',
      'Targeting Level 4 (Elimination Broadcast / Kill Message) takes 9 Materials and 120 Paints—exactly one-third of the total 27 Materials needed for Level 7 Loot Crate.',
    ],
    relatedToolIds: [
      'pubg-mobile-lucky-spin-simulator',
      'pubg-mobile-uc-pack-optimizer',
      'pubg-mobile-uc-converter',
    ],
  },
  // 9. Damage / TTK Calculator (Built in Prompt 6)
  {
    id: 'pubg-mobile-damage-calculator',
    slug: 'pubg-mobile-damage-calculator',
    name: 'PUBG Mobile & BGMI Damage & TTK Calculator',
    gameId: 'pubg-mobile',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Calculate damage per hit, shots to kill, TTK, and DPS across 24 cross-verified PUBG Mobile & BGMI weapons (v4.7 / 3.8/3.9) and Lv0–Lv3 armor.',
    description:
      'Verified PUBG Mobile & BGMI damage, shots-to-kill, Time-to-Kill (TTK), and DPS calculator covering 24 cross-verified weapons (including per-pellet S686/S12K damage). Built on the verified chest/body core against a 100 HP target with Lv1 30%, Lv2 40%, and Lv3 55% armor reductions, optional 217G model-assumption head/limb toggles, single-source RPM (†) and Beryl/SLR conflict disclosures, and patch v4.7 (matrix 3.8/3.9) official-table warnings.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'damage calculator',
      'ttk',
      'shots to kill',
      'dps',
    ],
    seoTitle: 'PUBG Mobile & BGMI Damage & TTK Calculator – Shots to Kill & DPS',
    metaDescription:
      'Calculate damage per hit, shots to kill, TTK, and DPS for 24 verified PUBG Mobile & BGMI weapons (v4.7 / 3.8/3.9) across Lv0–Lv3 vests with chest core math.',
    h1: 'PUBG Mobile & BGMI Damage & TTK Calculator',
    canonicalPath: '/tools/pubg-mobile-damage-calculator',
    howToGuide: {
      overview:
        'Pick one of the 24 cross-verified weapons, choose an armor tier (Lv0–Lv3), and inspect exact chest-shot damage, shots to kill, TTK, and DPS.',
      steps: [
        {
          title: 'Select Weapon & Armor Tier (Lv0–Lv3)',
          description:
            'Choose any weapon from the 24-entry verified matrix (including S686/S12K per-pellet sliders) and toggle Lv0 (0%), Lv1 (30%), Lv2 (40%), or Lv3 (55%) protection.',
        },
        {
          title: 'Keep Chest Core or Preview Model-Assumption Zones',
          description:
            'Use Chest / Body (1.0×) as the verified core, or preview 217G head/limb model assumptions where explicitly specified.',
        },
        {
          title: 'Compare Lv0–Lv3 Output & Full Matrix',
          description:
            'Review exact damage per hit, ceil(100 / dmg) shots to kill, (shots − 1) × (60 / RPM) TTK, and DPS alongside single-source RPM (†) and conflict notes.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Chest-Core Damage, TTK & DPS Equations (v4.7 / 3.8/3.9)',
      details:
        'Against a 100 HP target with no healing: Chest Damage = Base_Damage × (1 − Vest_Reduction), where Lv1 = 30%, Lv2 = 40%, Lv3 = 55%. Shots to Kill = ceil(100 / Damage_per_Hit). TTK = (Shots − 1) × (60 / RPM) since shot 1 lands at t = 0. DPS = Damage_per_Hit × RPM / 60. Krafton publishes no official damage table; excluded single-source/conflicting weapons and falloff curves are omitted.',
      mathSnippet:
        'Shots = ceil(100 / Dmg) | TTK = (Shots − 1) × (60 / RPM) | DPS = Dmg × RPM / 60',
    },
    faqs: [
      {
        question: 'What are M416 and AKM TTK numbers against Lv2 and Lv3 vests?',
        answer:
          'Using verified chest-shot math against 100 HP: M416 (41 base, 700 RPM) deals 24.6/hit against a Lv2 vest (40% reduction), taking 5 shots in 343ms TTK (287 DPS). AKM (48 base, 600 RPM) deals 21.6/hit against a Lv3 vest (55% reduction), taking 5 shots in 400ms TTK (216 DPS).',
      },
      {
        question: 'Are headshot multipliers and distance drop-off included in the verified core?',
        answer:
          'No. Only chest/body shots and Lv1–Lv3 vest reductions (30%/40%/55%) are verified across 4+ sources. Head (2.3× AR/SMG, 2.5× bolt SR) and limb (0.60× standard, 0.95× SMG) options are clearly flagged as 217G model assumptions, and range falloff curves are excluded.',
      },
      {
        question: 'Why are some weapons not listed and why does Beryl M762 note 44 vs 46?',
        answer:
          'Only the 24 weapons where 2+ sources agree are shipped (cross-verified to v4.7; matrix labeled 3.8/3.9). Weapons with conflicting or single-source base stats (such as DP-28, MG3, M24, FAMAS, P90, pistols) are excluded. Beryl M762 ships at 44 (2+ sources) with a note that an alternate source lists 46, and SLR ships at 58 with a note that a PC guide lists 56.',
      },
    ],
    proTips: [
      'Notice TTK starts at t = 0 on the first bullet—upgrading from 5 shots to 4 shots often cuts nearly 85–100ms off real fight time.',
      'Re-verify weapon stats after major game patches because Krafton does not publish an official weapon damage spreadsheet.',
    ],
    relatedToolIds: [
      'pubg-mobile-weapon-duel',
      'pubg-mobile-sensitivity-generator',
      'pubg-mobile-kd-calculator',
    ],
  },
  // 10. Weapon Duel (Built in Prompt 6)
  {
    id: 'pubg-mobile-weapon-duel',
    slug: 'pubg-mobile-weapon-duel',
    name: 'PUBG Mobile & BGMI Weapon Duel',
    gameId: 'pubg-mobile',
    categoryId: 'calculators',
    icon: 'Swords',
    shortDescription:
      'Compare any two verified PUBG Mobile & BGMI weapons head-to-head on Lv0–Lv3 armor with side-by-side damage, shots to kill, TTK, DPS, and winner margin.',
    description:
      'Head-to-head weapon comparison tool built on the §9 cross-verified PUBG Mobile & BGMI ballistics engine (v4.7 / matrix 3.8/3.9). Pit any two of the 24 verified weapons against each other on identical Lv0–Lv3 armor, inspect chest-core damage per hit, shots to kill, TTK, and DPS side-by-side, see the faster TTK winner and exact millisecond margin across all four vest levels, and review Krafton official-table disclosures.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'weapon duel',
      'weapon comparison',
      'beryl vs m416',
      'ttk',
    ],
    seoTitle: 'PUBG Mobile & BGMI Weapon Duel – Side-by-Side TTK Comparison',
    metaDescription:
      'Compare two PUBG Mobile & BGMI weapons side-by-side across Lv0–Lv3 armor (v4.7 / 3.8/3.9) to find the faster TTK winner, time margin, shots to kill, and DPS.',
    h1: 'PUBG Mobile & BGMI Weapon Duel',
    canonicalPath: '/tools/pubg-mobile-weapon-duel',
    howToGuide: {
      overview:
        'Select Weapon A and Weapon B from the 24 verified weapons, choose Lv0–Lv3 armor, and view the faster TTK winner with exact millisecond margin.',
      steps: [
        {
          title: 'Pick Two Verified Weapons to Compare',
          description:
            'Choose any two weapons from the cross-verified table—such as Beryl M762 vs M416 or Groza vs AKM—or click a quick duel preset.',
        },
        {
          title: 'Select Shared Armor Tier (Lv0–Lv3)',
          description:
            'Test both guns against the same 100 HP target wearing No Armor (0%), Lv1 (30%), Lv2 (40%), or Lv3 (55%) protection.',
        },
        {
          title: 'Check Winner Margin & Cross-Armor Breakpoints',
          description:
            'Inspect side-by-side damage per hit, shots to kill, TTK, DPS, and the Lv0–Lv3 matrix to see if one weapon flips ahead on higher armor.',
        },
      ],
    },
    formulaExplained: {
      title: 'Head-to-Head TTK Margin Calculation (Chest Core)',
      details:
        'Both weapons evaluate against a 100 HP target on the same armor reduction (Lv0 0%, Lv1 30%, Lv2 40%, Lv3 55%). For example, on a Lv2 vest (chest): Beryl M762 deals 44 × 0.60 = 26.4 dmg (4 shots, 3 × 86.0ms = 258ms TTK), while M416 deals 41 × 0.60 = 24.6 dmg (5 shots, 4 × 85.7ms = 343ms TTK) — Beryl M762 wins by 85ms.',
      mathSnippet:
        'TTK_Margin = | TTK_A − TTK_B |  where  TTK = (ceil(100 / Dmg_per_Hit) − 1) × (60 / RPM)',
    },
    faqs: [
      {
        question: 'Does Beryl M762 beat M416 in chest-shot TTK against a Lv2 vest?',
        answer:
          'Yes. Against a Lv2 vest (40% reduction) on chest shots, Beryl M762 deals 26.4 damage per hit (4 shots to kill, 258ms TTK), beating M416 at 24.6 damage per hit (5 shots to kill, 343ms TTK) by 85ms.',
      },
      {
        question: 'Why do some weapons show N/A for TTK margin in Weapon Duel?',
        answer:
          'Weapons without a verified multi-shot cycle interval in the §9b table (S686 pump/double and Crossbow single shot) show N/A for TTK and DPS rather than using an invented reload or cycle time.',
      },
      {
        question: 'Does this duel account for bullet velocity, recoil, or range drop-off?',
        answer:
          'No. Weapon Duel compares point-blank raw TTK, shots to kill, damage per hit, and DPS only; falloff curves and effective range graphs are excluded because no uniform verified curve table exists.',
      },
    ],
    proTips: [
      'Check the all-armor (Lv0–Lv3) TTK table below the cards: weapons that tie on Lv1 vests often diverge by one full shot against Lv2 or Lv3 armor.',
      'Pair fast-TTK weapons like Beryl M762 or Groza with tuned ADS sensitivity from the Sensitivity Generator to land those first 4 chest shots reliably.',
    ],
    relatedToolIds: [
      'pubg-mobile-damage-calculator',
      'pubg-mobile-sensitivity-generator',
      'pubg-mobile-kd-calculator',
    ],
  },
  // 11. KD & Match Stats Calculator (Built in Prompt 7)
  {
    id: 'pubg-mobile-kd-calculator',
    slug: 'pubg-mobile-kd-calculator',
    name: 'PUBG Mobile & BGMI KD Calculator',
    gameId: 'pubg-mobile',
    categoryId: 'calculators',
    icon: 'Calculator',
    shortDescription:
      'Calculate PUBG Mobile & BGMI KD ratio, Win %, Headshot %, Average Damage, and exact kills needed for a target KD with zero-division safeguards.',
    description:
      'Pure match-statistics calculator for PUBG Mobile & BGMI player profiles. Computes exact KD ratio (kills / deaths, displaying total kills when deaths = 0), Win % (wins / matches × 100), Headshot % (headshots / kills × 100), Average Damage (total damage / matches), and exact additional kills needed to hit any target KD with current deaths held constant.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'kd calculator',
      'kill death ratio',
      'average damage',
      'headshot percentage',
    ],
    seoTitle: 'PUBG Mobile & BGMI KD Calculator – Ratio, Avg Damage & Target Kills',
    metaDescription:
      'Calculate PUBG Mobile & BGMI KD ratio, Win %, Headshot %, Average Damage, and additional kills needed for your target KD with zero-division handling.',
    h1: 'PUBG Mobile & BGMI KD Calculator',
    canonicalPath: '/tools/pubg-mobile-kd-calculator',
    howToGuide: {
      overview:
        'Enter your matches, wins, kills, deaths, headshots, and total damage from your in-game career or season summary, then set a Target KD goal.',
      steps: [
        {
          title: 'Enter In-Game Season Totals',
          description:
            'Input matches played, wins, total kills, total deaths, headshots, and cumulative damage dealt.',
        },
        {
          title: 'Inspect Derived Match Percentages & Averages',
          description:
            'Review exact KD ratio (kills / deaths), Win %, Headshot %, and Average Damage per match with clean zero-value guards.',
        },
        {
          title: 'Plan Target KD With Deaths Held Constant',
          description:
            'Set any Target KD (such as 5.00 KD) to see max(0, ceil(Target_KD × Deaths) − Kills) additional kills needed.',
        },
      ],
    },
    formulaExplained: {
      title: 'Verified Match Arithmetic & Target KD Kill Formula',
      details:
        'KD Ratio = kills / deaths (when deaths = 0, displays kills as the KD with a zero-deaths note). Win % = wins / matches × 100. Headshot % = headshots / kills × 100. Average Damage = total damage / matches. Kills needed for Target KD (holding deaths constant) = max(0, ceil(Target_KD × deaths) − kills). Example: 3,400 kills / 754 deaths = 4.51 KD; reaching 5.00 KD requires ceil(5.00 × 754) − 3,400 = 370 additional kills.',
      mathSnippet:
        'KD = Kills / Deaths | Target Kills Needed = max(0, ceil(Target_KD × Deaths) − Kills)',
    },
    faqs: [
      {
        question: 'How does the calculator handle 0 deaths, 0 kills, or 0 matches?',
        answer:
          'When deaths = 0, it displays your total kills as the KD ratio and adds a clear note. When matches = 0 or kills = 0, Win %, Average Damage, or Headshot % cleanly display N/A instead of NaN or Infinity.',
      },
      {
        question: 'How many kills does it take to raise a 4.51 KD (3,400 / 754) to 5.00 KD?',
        answer:
          'Holding 754 deaths constant, 5.00 × 754 = 3,770 total kills, so you need 370 additional kills without increasing deaths.',
      },
      {
        question: 'Does this tool rely on any external API or guessed seasonal formula?',
        answer:
          'No. Every output is pure arithmetic on the exact numbers you enter from your PUBG Mobile or BGMI profile.',
      },
    ],
    proTips: [
      'Early in a season when deaths are low, a single 6–8 kill win moves your KD ratio dramatically; late-season pushes (700+ deaths) require sustained damage and wins.',
      'Pair Average Damage and Headshot % tracking with Weapon Duel TTK benchmarks to identify whether finish rate or aim accuracy is limiting your KD.',
    ],
    relatedToolIds: [
      'pubg-mobile-rank-points-planner',
      'pubg-mobile-damage-calculator',
      'pubg-mobile-weapon-duel',
    ],
  },
  // 12. Rank Points Planner (Built in Prompt 7)
  {
    id: 'pubg-mobile-rank-points-planner',
    slug: 'pubg-mobile-rank-points-planner',
    name: 'PUBG Mobile & BGMI Rank Points Planner',
    gameId: 'pubg-mobile',
    categoryId: 'planners',
    icon: 'Trophy',
    shortDescription:
      'Plan RP needed, matches needed, and estimated grind hours across an editable tier table with Ace Promotion Match gates and live Top 500 Conqueror rules.',
    description:
      'Season-labelled PUBG Mobile & BGMI rank push planner from Bronze (1,000) through Ace Dominator (5,200), keeping Conqueror clearly marked as a live Top 500 per server/mode gate rather than a hard-coded RP number. Computes exact RP needed, matches needed (ceil(RP needed / user-entered avg RP)), and estimated hours from your pace while flagging Bronze/Silver source conflicts and v4.2 / Season 28+ Ace Promotion Match streaks.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'rank points',
      'ace master',
      'ace dominator',
      'conqueror',
    ],
    seoTitle: 'PUBG Mobile & BGMI Rank Points Planner – Ace, Master & Push Time',
    metaDescription:
      'Calculate matches and hours needed to hit Gold, Diamond, Crown, Ace (4,200), Ace Master (4,700), or Ace Dominator (5,200) using your average RP and editable tier floors.',
    h1: 'PUBG Mobile & BGMI Rank Points Planner',
    canonicalPath: '/tools/pubg-mobile-rank-points-planner',
    howToGuide: {
      overview:
        'Enter your current RP, pick a target tier or RP floor, enter your realistic average RP and minutes per match, and check both grind time and Ace Promotion Match gates.',
      steps: [
        {
          title: 'Enter Current RP & Select Target RP or Tier',
          description:
            'Input your current Rank Points and pick any target tier from Gold (2,200) to Ace Dominator (5,200), or edit the tier table directly.',
        },
        {
          title: 'Enter Your Personal Avg RP & Match Length',
          description:
            'Because Krafton publishes no official per-match RP formula, enter your real average RP gained per match and optional average minutes per match.',
        },
        {
          title: 'Review Matches Needed, Hours & Promotion Match Gates',
          description:
            'Inspect ceil(RP needed / avg RP), estimated hours, and the v4.2 / Season 28+ consecutive placement streaks required for Ace tiers.',
        },
      ],
    },
    formulaExplained: {
      title: 'Editable Tier Thresholds, User-Paced Match Math & Promotion Gates',
      details:
        'RP Needed = max(0, Target_RP − Current_RP). Matches Needed = ceil(RP Needed / Avg_RP_per_Match). Estimated Hours = (Matches Needed × Avg_Minutes_per_Match) / 60. Tier floors agree from Gold up (Gold 2,200 · Platinum 2,700 · Diamond 3,200 · Crown 3,700 · Ace 4,200 · Ace Master 4,700 · Ace Dominator 5,200). Bronze/Silver floors vary by source (1,000 vs 1,200 vs 1,500; 1,700 vs 1,800) and default to 1,000 / 1,700 editable values. Conqueror is Top 500 per server/mode (never hard-coded).',
      mathSnippet:
        'Matches = ceil((Target_RP − Current_RP) / Avg_RP_per_Match) | Hours = Matches × Avg_Min / 60',
    },
    faqs: [
      {
        question: 'Why does the planner not have a fixed RP number for Conqueror?',
        answer:
          'Conqueror is not unlocked at a static RP floor—it requires reaching Ace+ and placing inside the live Top 500 leaderboard for your server and mode, which rises daily throughout the season.',
      },
      {
        question: 'What are Promotion Matches for Ace, Ace Master, and Ace Dominator?',
        answer:
          'Under v4.2 / Season 28+ rules (Jan 2026 — re-verify each season), hitting the RP floor also requires a consecutive placement streak: Ace = Top 15 (Erangel) / Top 8 (Livik) × 3 matches; Ace Master = Top 12 / Top 6 × 4; Ace Dominator = Top 10 / Top 5 × 5.',
      },
      {
        question: 'How many matches is 3,450 RP to Ace (4,200 RP) at +18 RP per match?',
        answer:
          '750 RP needed ÷ 18 RP/match = ceil(41.67) = 42 matches, or 15.4 hours at 22 minutes per match (plus completing the 3-match Ace Promotion streak).',
      },
    ],
    proTips: [
      'Consistent Top 10–15 placements keep your average RP steady AND naturally prepare you for the Ace Promotion Match streak gate.',
      'Re-verify seasonal Promotion Match thresholds and Bronze/Silver floors at the start of each new ranked cycle using the editable tier table.',
    ],
    relatedToolIds: [
      'pubg-mobile-kd-calculator',
      'pubg-mobile-sensitivity-generator',
      'pubg-mobile-damage-calculator',
    ],
  },
  // 13. Lucky Spin / Crate Cost Simulator (Built in Prompt 7)
  {
    id: 'pubg-mobile-lucky-spin-simulator',
    slug: 'pubg-mobile-lucky-spin-simulator',
    name: 'PUBG Mobile & BGMI Lucky Spin Simulator',
    gameId: 'pubg-mobile',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription:
      'Simulate PUBG Mobile & BGMI Lucky Spin & crate odds, expected/median UC, hard-pity worst-case cost, first-draw discounts, and escalating spin schedules.',
    description:
      'Exact probability and UC budget simulator for user-entered PUBG Mobile & BGMI Lucky Spin and crate events. Uses verified geometric drop-rate equations (P = 1 − (1 − p)^n, expected spins = 1/p, median spins = ceil(ln 0.5 / ln(1 − p))), supports optional hard-pity spin caps, spins already done, daily 10 UC first-draw discounts alongside standard 60 UC / 600 UC 10-spin defaults, and escalating per-spin cost schedules.',
    badge: 'Live Engine',
    rating: 4.9,
    reviewsCount: 1,
    userCount: 'PUBG Mobile & BGMI',
    featured: true,
    tags: [
      'pubg mobile',
      'bgmi',
      'lucky spin',
      'crate odds',
      'uc simulator',
      'pity calculator',
    ],
    seoTitle: 'PUBG Mobile & BGMI Lucky Spin Simulator – Odds, Pity & UC Cost',
    metaDescription:
      'Calculate PUBG Mobile & BGMI Lucky Spin drop probability, expected and median UC, hard-pity worst case, first-draw discounts, and escalating spin totals.',
    h1: 'PUBG Mobile & BGMI Lucky Spin Simulator',
    canonicalPath: '/tools/pubg-mobile-lucky-spin-simulator',
    howToGuide: {
      overview:
        'Enter your event’s published spin price, drop rate %, optional hard pity spin count, spins already completed, and target spin count to evaluate exact odds and UC cost.',
      steps: [
        {
          title: 'Set Spin Cost & Optional First-Draw / Escalating Pricing',
          description:
            'Start with standard 60 UC per spin (600 UC per 10 spins), enable an optional discounted first draw (such as 10 UC), or switch to a custom escalating per-spin schedule.',
        },
        {
          title: 'Enter Drop Rate %, Pity Cap & Spins Done',
          description:
            'Input the crate’s displayed drop rate % (p), optional guarantee spin count (G), and any spins already completed in the current event.',
        },
        {
          title: 'Compare Hit Odds, Median UC & Worst-Case Budget',
          description:
            'Inspect P(≥1 drop in n spins), expected spins (1/p), 50% median spins, worst-case hard pity cost, and estimated real-money UC pack bundle price.',
        },
      ],
    },
    formulaExplained: {
      title: 'Exact Geometric Drop Odds & Spin-Cost Summation Formulas',
      details:
        'Because every Lucky Spin or crate uses event-specific odds and pity rules, all parameters are user-entered (defaulting to 60 UC/spin, 600 UC 10-spin reference). P(≥1 success in n spins) = 1 − (1 − p)^n; Expected spins (no pity) = 1 / p; Median spins = ceil(ln 0.5 / ln(1 − p)). Hard pity at spin G caps worst-case remaining spins at max(0, G − done). Escalating events sum Σ per-spin prices.',
      mathSnippet:
        'P(≥1) = 1 − (1 − p)^n | E[Spins] = 1/p | Median = ceil(ln 0.5 / ln(1 − p))',
    },
    faqs: [
      {
        question: 'At a 1% drop rate and 60 UC per spin, what do 50 spins and 100-spin pity cost?',
        answer:
          'Over 50 spins at 1% odds (no pity), P(at least one hit) = 1 − 0.99^50 = 39.50% (3,000 UC). Expected spins = 100 (6,000 UC) and 50% median = 69 spins (4,140 UC). With a 100-spin hard guarantee at 60 UC/spin, worst case is 100 spins = 6,000 UC.',
      },
      {
        question: 'How does a 10 UC first daily draw affect 10-spin cost?',
        answer:
          'When Spin 1 is discounted to 10 UC and Spins 2–10 cost 60 UC flat, 10 spins total 10 + 9 × 60 = 550 UC instead of 600 UC.',
      },
      {
        question: 'Why does the simulator ask me to enter the drop rate instead of pre-filling crates?',
        answer:
          'PUBG Mobile and BGMI Lucky Spins, Ultimate sets, and Premium Crates change drop rates, pity counters, and escalating spin prices across every event.',
      },
    ],
    proTips: [
      'Always budget for the hard-pity worst case (or 50% median if no pity exists) before starting an event spin so you do not stop partway without a reward.',
      'Take advantage of discounted ~10 UC daily first draws whenever available over multiple event days instead of spending all 60 UC pulls in one session.',
    ],
    relatedToolIds: [
      'pubg-mobile-uc-pack-optimizer',
      'pubg-mobile-gun-lab-calculator',
      'pubg-mobile-uc-converter',
    ],
  },
];
