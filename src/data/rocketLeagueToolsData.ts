/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './gamesAndTools';

export const ROCKET_LEAGUE_GAME: GameInfo = {
  id: 'rocket-league',
  slug: 'rocket-league',
  name: 'Rocket League',
  shortName: 'Rocket League',
  tagline: 'MMR & rank thresholds, car hitbox classes, camera/deadzone & mechanics tools',
  description:
    'Dedicated Rocket League hub for competitive MMR & rank calculators, car hitbox comparisons, camera & controller deadzone settings, and match utilities.',
  color: 'from-sky-950/60 to-zinc-950',
  borderColor: 'border-sky-500/30',
  accentColor: 'text-sky-400',
  icon: 'Zap',
  badge: '10 Tools Available',
};

export const ROCKET_LEAGUE_TOOLS: ToolItem[] = [
  {
    id: 'rocket-league-rank-calculator',
    slug: 'rocket-league-rank-calculator',
    name: 'Rocket League Rank & MMR Calculator',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription:
      'Enter your Rocket League MMR and playlist (1v1, 2v2, 3v3, Extra Modes, Tournaments) to get your rank, division, promotion gap, and demotion buffer.',
    description:
      'Interactive Rocket League Rank & MMR Calculator. Enter your Matchmaking Rating (MMR) and select your competitive playlist (2v2 Doubles, 3v3 Standard, 1v1 Duel, Rumble, Hoops, Dropshot, Snowday, or Tournaments) to view your estimated rank and division, MMR needed for the next division or rank, demotion buffer above the previous tier, visual rank ladder, and complete MMR threshold table.',
    badge: 'MMR & Rank Ladder',
    rating: 4.98,
    reviewsCount: 92,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league rank calculator',
      'rocket league mmr thresholds',
      'rocket league mmr to rank',
      'rocket league 2v2 mmr',
      'rocket league ssl mmr',
      'rocket league division calculator'
    ],
    seoTitle: 'Rocket League Rank Calculator — MMR Thresholds, Divisions & Ladder (All Playlists)',
    metaDescription:
      'Convert Rocket League MMR to rank and division across 2v2, 3v3, 1v1, Rumble, Hoops, Dropshot, Snowday, and Tournaments with promotion gaps and demotion buffers.',
    h1: 'Rocket League Rank & MMR Calculator',
    canonicalPath: '/tools/rocket-league-rank-calculator',
    howToGuide: {
      overview:
        'Use your in-game Matchmaking Rating (MMR) from BakkesMod or a stats tracker to pinpoint your exact division progress, promotion distance, and demotion cushion.',
      steps: [
        {
          title: 'Choose Your Competitive Playlist',
          description:
            'Select 2v2 Doubles, 3v3 Standard, 1v1 Duel, Extra Modes (Rumble, Hoops, Dropshot, Snowday), or Scheduled Tournaments since each queue uses different MMR boundaries.'
        },
        {
          title: 'Enter Your Current MMR & Avg Win Gain',
          description:
            'Type your current playlist Skill Rating (MMR) and optionally adjust your average MMR per win (typically ~9 MMR once placement uncertainty settles).'
        },
        {
          title: 'Review Division Progress, Gaps & Demotion Buffer',
          description:
            'Check your current rank and division (Div I–IV), MMR remaining to promote, raw cushion above the previous rank ceiling, and estimated demotion buffer margin.'
        }
      ]
    },
    formulaExplained: {
      title: 'Rocket League MMR Division Span & Demotion Buffer Math',
      details:
        'Rank brackets map current MMR against playlist thresholds (e.g., Diamond I starts near 835 MMR in 2v2/3v3 vs ~815 in 1v1). Each rank from Bronze I to Grand Champion III is split into 4 divisions (~15–35 MMR wide). Promotion occurs upon crossing the upper threshold, while demotion generally triggers ~10–15 MMR below the rank floor (overlap grace buffer).'
    },
    faqs: [
      {
        question: 'How much MMR do you gain or lose per Rocket League match?',
        answer:
          'After completing your 10 seasonal placement matches and settling your uncertainty factor, a standard win or loss against an evenly rated team awards or deducts roughly 8 to 10 MMR. Playing against higher-rated opponents yields slightly more on a win and deducts slightly less on a loss.'
      },
      {
        question: 'Why are 1v1 and Extra Mode rank MMR thresholds lower than 2v2?',
        answer:
          'Playlists with smaller player pools or steeper MMR compression—such as 1v1 Solo Duel, Hoops, Dropshot, and Snowday—accumulate less total MMR inflation over a season. As a result, Grand Champion I starts around ~1,175 MMR in 1v1 compared to ~1,435 MMR in 2v2 Doubles.'
      },
      {
        question: 'What is the Rocket League rank demotion buffer?',
        answer:
          'Rocket League prevents instant promotion/demotion ping-ponging by applying an overlap margin (typically ~10–15 MMR below the promotion threshold). For example, if Champion I promotes at 1,075 MMR, you usually do not drop back into Diamond III until falling near ~1,060–1,063 MMR.'
      },
      {
        question: 'Are these MMR rank thresholds exact every season?',
        answer:
          'They are close estimates based on standard competitive seasons. Psyonix occasionally tweaks seasonal soft-reset formulas and rank boundaries, so exact cutoffs can shift slightly by 5–20 MMR across updates.'
      }
    ],
    proTips: [
      'When hovering near a major rank boundary like Diamond III Div IV to Champion I, track your MMR buffer: winning one extra cushion game puts you 18+ MMR clear of the demotion grace zone.',
      'Extra Modes like Rumble and Hoops let you earn Grand Champion season reward wins at significantly lower absolute MMR thresholds than 2v2 or 3v3.'
    ],
    relatedToolIds: [
      'apex-rank-distribution',
      'dota2-mmr-rank-calculator',
      'valorant-rr-calculator',
      'cs2-premier-rating-planner',
      'gaming-reaction-test'
    ]
  },
  {
    id: 'rocket-league-camera-settings',
    slug: 'rocket-league-camera-settings',
    name: 'Rocket League Camera Settings Builder & Pro Presets',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Camera',
    shortDescription:
      'Customize FOV, Distance, Height, Angle, Stiffness, Swivel & Transition Speed with live side-profile preview, copy string, and pro presets.',
    description:
      'Interactive Rocket League Camera Settings Builder & Pro Presets tool. Fine-tune Field of View (FOV), Camera Distance, Height, Angle, Stiffness, Swivel Speed, Transition Speed, Ball Cam toggle behavior, and Invert Swivel, compare against recommended competitive ranges, copy your summary string, or load community-reported RLCS pro player presets in one click.',
    badge: 'FOV · Pro Presets',
    rating: 4.98,
    reviewsCount: 84,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league camera settings',
      'rocket league pro camera settings',
      'rocket league fov distance angle',
      'zen rocket league camera settings',
      'rocket league camera stiffness guide'
    ],
    seoTitle: 'Rocket League Camera Settings Builder & Pro Presets — FOV, Distance & Stiffness',
    metaDescription:
      'Build custom Rocket League camera settings (FOV, Distance, Height, Angle, Stiffness, Swivel, Transition), preview framing live, and load pro presets.',
    h1: 'Rocket League Camera Settings Builder & Pro Presets',
    canonicalPath: '/tools/rocket-league-camera-settings',
    howToGuide: {
      overview:
        'Start from a competitive pro preset or dial in your own FOV, Distance, Height, Angle, and Stiffness to maximize aerial consistency and pitch visibility.',
      steps: [
        {
          title: 'Load a Pro Preset or Adjust Sliders',
          description:
            'Click any approximate pro player preset (such as Zen, Vatira, Firstkiller, or Daniel) or drag individual sliders for FOV, Distance, Height, Angle, Stiffness, Swivel Speed, and Transition Speed.'
        },
        {
          title: 'Check Recommended Range Alignment',
          description:
            'Verify how each slider compares against established competitive ranges (e.g. 108–110° FOV, 260–280 Distance, 90–110 Height, and 0.35–0.65 Stiffness) and inspect the side-profile framing preview.'
        },
        {
          title: 'Copy Your Settings String',
          description:
            'Use the one-click Copy Settings button to copy your exact configuration string for sharing with teammates or entering directly in Rocket League.'
        }
      ]
    },
    formulaExplained: {
      title: 'Rocket League Camera Geometry & Stiffness Scaling',
      details:
        'Effective car-to-ball visual framing combines horizontal FOV (typically 110°), camera Distance (260–280 uu behind center of mass), Height (90–110 uu), and vertical pitch Angle (-3° to -5°). Camera Stiffness (0.00–1.00) blends between a fixed-offset chase camera (1.00) and a velocity-reactive spring camera (0.00) that pulls slightly backward near Supersonic speed (2,200 uu/s).'
    },
    faqs: [
      {
        question: 'What are the most popular Rocket League pro camera settings?',
        answer:
          'The overwhelming consensus among RLCS professionals centers around FOV 110°, Distance 270, Height 100, Angle -4.0° or -5.0°, Stiffness 0.40–0.50, Swivel Speed 4.5–5.5, Transition Speed 1.10–1.30, Ball Cam Toggle, and Camera Shake disabled.'
      },
      {
        question: 'What does Camera Stiffness do in Rocket League?',
        answer:
          'Stiffness controls how tightly the camera remains locked to your selected Distance when your car boosts or accelerates toward supersonic speed. Lower stiffness (0.30–0.40) lets the camera drift further back at high speed for extra speed perception; higher stiffness (0.55–0.75) keeps aerial hits and flip resets more predictable.'
      },
      {
        question: 'Should I use Ball Cam Toggle or Hold?',
        answer:
          'Toggle mode is strongly recommended and used by almost every competitive player. Holding a button constantly for Ball Cam restricts thumb mobility for jumping, boosting, and air-rolling simultaneously.'
      },
      {
        question: 'Why do pros use 110 FOV instead of default settings?',
        answer:
          'Default Rocket League camera settings use a narrow 90° FOV and Camera Shake enabled. Raising FOV to 110° dramatically widens horizontal visibility so you can spot teammates, challengers, and mid-boost pads without panning.'
      }
    ],
    proTips: [
      'Disable Camera Shake and adjust only one setting at a time by small increments (e.g. Distance ±10 or Angle ±1°) over 5–10 matches before changing again.',
      'Lower Camera Height (90) slightly improves visibility behind the ball for ground dribbles and flicks, while Height 100–110 helps judge low 50/50 challenges.'
    ],
    relatedToolIds: [
      'rocket-league-rank-calculator',
      'apex-sensitivity-converter',
      'cod-fov-calculator',
      'valorant-crosshair-builder',
      'gaming-reaction-test'
    ]
  },
  {
    id: 'rocket-league-sensitivity-converter',
    slug: 'rocket-league-sensitivity-converter',
    name: 'Rocket League Sensitivity & Deadzone Calculator',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Sliders',
    shortDescription:
      'Analyze steering & aerial sensitivity saturation, flag controller/dodge deadzone issues, and convert equivalent settings across pads.',
    description:
      'Interactive Rocket League Sensitivity & Deadzone Calculator. Enter your Steering Sensitivity, Aerial Sensitivity, Controller Deadzone, Dodge Deadzone, and input device (Controller or Keyboard & Mouse) to analyze effective stick response, flag stick-drift or sluggish deadzone warnings, convert equivalent sensitivities when lowering deadzone, and compare against RLCS pro ranges.',
    badge: 'Sens · Deadzones',
    rating: 4.98,
    reviewsCount: 79,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league sensitivity calculator',
      'rocket league deadzone guide',
      'rocket league dodge deadzone',
      'rocket league steering sensitivity',
      'rocket league controller settings'
    ],
    seoTitle: 'Rocket League Sensitivity & Deadzone Calculator — Steering, Aerial & Dodge Tuning',
    metaDescription:
      'Calculate effective Rocket League steering and aerial stick response, check controller/dodge deadzones for drift vs sluggishness, and convert equivalent settings.',
    h1: 'Rocket League Sensitivity & Deadzone Calculator',
    canonicalPath: '/tools/rocket-league-sensitivity-converter',
    howToGuide: {
      overview:
        'Dial in responsive steering, aerial control, and clean double-jump aerials by balancing stick sensitivity against inner and dodge deadzones.',
      steps: [
        {
          title: 'Select Your Input Device & Load Current Settings',
          description:
            'Choose Controller or Keyboard & Mouse and enter your current Steering Sensitivity, Aerial Sensitivity, Controller Deadzone, and Dodge Deadzone.'
        },
        {
          title: 'Review Drift, Sluggishness & Backflip Flags',
          description:
            'Check automated warnings for deadzones that are too low (stick drift or accidental backflips) or too high (delayed turns and missed flips).'
        },
        {
          title: 'Convert Sensitivity When Switching Deadzones',
          description:
            'Use the Deadzone Equivalent Converter to find matching sensitivity values when moving from a worn stock pad to a low-deadzone or Hall-Effect controller.'
        }
      ]
    },
    formulaExplained: {
      title: 'Rocket League Analog Stick Response & Saturation Math',
      details:
        'After clearing Controller Deadzone d, Rocket League maps analog stick deflection r onto active range [0, 1] as (r − d) / (1 − d), then multiplies by Sensitivity S and clamps at 1.00. Full 100% turn or air-roll saturation occurs at stick deflection r_sat = d + (1 − d) / S. When changing deadzone from d_old to d_new, matching r_sat gives S_eq = (1 − d_new) / (r_sat − d_new).'
    },
    faqs: [
      {
        question: 'What is the best Rocket League controller deadzone?',
        answer:
          'Most competitive players use a Controller Deadzone between 0.05 and 0.10. Set it as low as possible without causing your car to steer slightly when your thumb is off the stick in free play.'
      },
      {
        question: 'Why do I accidentally backflip during fast aerials, and what Dodge Deadzone fixes it?',
        answer:
          'Accidental backflips happen when your stick is still slightly pulled back as you press jump the second time. Raising Dodge Deadzone into the 0.60–0.85 range prevents unintended flips while keeping deliberate speedflips responsive.'
      },
      {
        question: 'Should Steering and Aerial sensitivity be the same or different?',
        answer:
          'Most pros keep Steering and Aerial sensitivity identical (commonly 1.30–1.50) or set Aerial 0.10–0.20 higher so air-roll adjustments feel snappy without making ground dribbling twitchy.'
      },
      {
        question: 'Does changing Controller Deadzone change how fast my sensitivity feels?',
        answer:
          'Yes. Lowering your deadzone leaves a wider active stick span (1 − d), so the same sensitivity multiplier reaches full 100% turn slightly later unless you bump sensitivity slightly or adjust muscle memory.'
      }
    ],
    proTips: [
      'Test your Controller Deadzone in Free Play by driving forward at low speed without touching the left stick; raise deadzone by +0.01 until drift vanishes completely.',
      'If you frequently miss side-flips or speedflips on kickoff, lower Dodge Deadzone slightly from 0.85 toward 0.65–0.70.'
    ],
    relatedToolIds: [
      'rocket-league-camera-settings',
      'rocket-league-rank-calculator',
      'apex-sensitivity-converter',
      'cod-sensitivity-converter',
      'controller-tester'
    ]
  },
  {
    id: 'rocket-league-hitbox-comparison',
    slug: 'rocket-league-hitbox-comparison',
    name: 'Rocket League Hitbox Comparison & Car Lookup',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Box',
    shortDescription:
      'Compare Octane, Dominus, Plank, Breakout, Hybrid, and Merc dimensions, ground clearance, scaled overlays, and search cars by hitbox.',
    description:
      'Interactive Rocket League Hitbox Comparison tool. Inspect all 6 standardized battle-car hitbox classes (Octane, Dominus, Plank/Batmobile, Breakout, Hybrid, and Merc) side by side with exact length, width, height, and elevation in Unreal Units (uu), search by car name (Octane, Fennec, Dominus, Skyline, Batmobile, Dingo, Merc), and compare any two hitboxes visually with scaled rectangles.',
    badge: '6 Hitboxes · Visual Overlay',
    rating: 4.98,
    reviewsCount: 89,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league hitbox comparison',
      'rocket league car hitboxes',
      'octane vs dominus hitbox',
      'fennec hitbox rocket league',
      'rocket league merc hitbox',
      'rocket league breakout hitbox'
    ],
    seoTitle: 'Rocket League Hitbox Comparison — Dimensions, Elevation & Car List (All 6 Classes)',
    metaDescription:
      'Compare all 6 Rocket League hitbox classes (Octane, Dominus, Plank, Breakout, Hybrid, Merc) with exact length, width, height, elevation, visual overlays, and car lookup.',
    h1: 'Rocket League Hitbox Comparison & Car Lookup',
    canonicalPath: '/tools/rocket-league-hitbox-comparison',
    howToGuide: {
      overview:
        'Look up which standardized hitbox your favorite car uses and compare two hitbox silhouettes to scale from top-down and side profiles.',
      steps: [
        {
          title: 'Search Any Car Name or Browse Hitbox Cards',
          description:
            'Type any battle-car name (such as Fennec, Skyline, Batmobile, Dingo, or Battle Bus) into the search bar to find its exact standardized hitbox class.'
        },
        {
          title: 'Pick Two Hitboxes for Scaled Visual Comparison',
          description:
            'Select Hitbox A and Hitbox B to overlay their top-down footprints (Length × Width) and side-profile ground clearance (Height + Elevation) to scale.'
        },
        {
          title: 'Evaluate Strengths, Weaknesses & Delta Metrics',
          description:
            'Compare exact Unreal Unit differences in length, width, vertical roof height, and 50/50 challenge surface area.'
        }
      ]
    },
    formulaExplained: {
      title: 'Rocket League Standardized Hitbox Geometry (Unreal Units)',
      details:
        'Since Psyonix standardized battle-car physics, every car maps onto one of six rectangular prism collision boxes measured in Unreal Units (uu): Octane (118.01 × 84.20 × 36.16, clr 20.75), Dominus (127.93 × 83.28 × 31.30, clr 15.75), Plank (128.82 × 84.67 × 29.39, clr 12.09), Breakout (131.49 × 80.52 × 30.30, clr 11.75), Hybrid (127.02 × 82.19 × 34.16, clr 20.75), and Merc (120.72 × 84.20 × 41.66, clr 21.50).'
    },
    faqs: [
      {
        question: 'Do Octane and Fennec have the exact same hitbox in Rocket League?',
        answer:
          'Yes. Fennec shares the exact standardized Octane hitbox dimensions (118.01 × 84.20 × 36.16 uu, elevation 20.75 uu) and turning physics. Many pros prefer Fennec purely because its boxy visual bumper aligns even more closely with the rectangular collision edges.'
      },
      {
        question: 'Which Rocket League hitbox is best for 50/50 challenges vs flicks?',
        answer:
          'Merc (63.16 uu top roof) and Octane (56.91 uu top roof) excel at vertical 50/50s and bounce dribbles thanks to their taller profiles. Dominus, Plank, and Breakout are flatter and longer (127.9–131.5 uu), making them stronger for scoop flicks, air-roll power shots, and aerial reach.'
      },
      {
        question: 'Are turning speeds still different between cars with the same hitbox?',
        answer:
          'Since Psyonix standardized hitbox presets, cars inside the same class share identical rectangular dimensions and pivot offsets, though minor visual alignment differences strongly influence how players judge hit angles.'
      },
      {
        question: 'What hitbox does the Nissan Skyline or Jäger 619 use?',
        answer:
          'Both the Fast & Furious \'99 Nissan Skyline GT-R R34 and the Jäger 619 use the Hybrid hitbox (127.02 × 82.19 × 34.16 uu, 20.75 uu elevation), blending Dominus-like length with Octane-like ground clearance.'
      }
    ],
    proTips: [
      'If you love Octane 50/50 height but want extra nose length for flicks and aerial touches, test the Hybrid hitbox (Venom, Skyline, Jäger, Tygris).',
      'Try Fennec or Dingo if you miss corner touches on Octane—their flat visual edges trace the rectangular Octane collision box cleanly.'
    ],
    relatedToolIds: [
      'rocket-league-camera-settings',
      'rocket-league-sensitivity-converter',
      'rocket-league-rank-calculator',
      'apex-weapon-comparison',
      'dota2-hero-comparison'
    ]
  },
  {
    id: 'rocket-league-car-comparison',
    slug: 'rocket-league-car-comparison',
    name: 'Rocket League Car Comparison (Octane, Fennec, Dominus & More)',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Car',
    shortDescription:
      'Pick any 2 Rocket League cars (Octane, Fennec, Dominus, Batmobile, Skyline, Breakout, Merc) and compare hitboxes, handling, stat bars & pro usage.',
    description:
      'Interactive Rocket League Car Comparison tool. Search and filter 20 popular battle-cars across all 6 standardized hitboxes—including Octane, Fennec, Dominus, \'16 Batmobile, Nissan Skyline GT-R, Breakout, and Merc—to compare hitbox dimensions, visual box alignment, turning feel, dribbling/flick strengths, pro popularity notes, visual stat bars, and head-to-head verdict.',
    badge: '20 Cars · Side-by-Side',
    rating: 4.98,
    reviewsCount: 91,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league car comparison',
      'octane vs fennec rocket league',
      'fennec vs dominus',
      'best rocket league car',
      'rocket league car stats',
      'skyline vs octane'
    ],
    seoTitle: 'Rocket League Car Comparison — Octane vs Fennec, Dominus, Batmobile & All Bodies',
    metaDescription:
      'Compare any two Rocket League cars side by side: hitbox class, Unreal Unit dimensions, visual alignment, flick/50-50 stat bars, and RLCS pro usage notes.',
    h1: 'Rocket League Car Comparison',
    canonicalPath: '/tools/rocket-league-car-comparison',
    howToGuide: {
      overview:
        'Select any two Rocket League battle-cars to see whether they differ in raw hitbox physics or strictly in visual mesh alignment and nose readability.',
      steps: [
        {
          title: 'Search or Filter Cars by Hitbox Class',
          description:
            'Use the search bar or hitbox filter pills (Octane, Dominus, Plank, Breakout, Hybrid, Merc) and toggle Slot A or Slot B to assign any two cars.'
        },
        {
          title: 'Inspect Dimensions, Handling Feel & Pro Notes',
          description:
            'Compare standardized length, width, height, ground clearance, and community popularity notes for each body side by side.'
        },
        {
          title: 'Review Visual Stat Bars & Verdict',
          description:
            'Analyze relative ratings for visual box fit, 50/50 height, flick power, aerial reach, and dribble control along with an instant matchup verdict.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Cars Inside & Across Hitbox Presets Compare',
      details:
        'Cars sharing a preset (such as Octane, Fennec, and Dingo) have 0.00 uu physical difference and identical turning math—their practical difference comes from visual edge alignment (e.g., Fennec’s boxy front matching the 118.01 × 84.20 × 36.16 uu collision box closely). Cars from different presets diverge across Length (118.01–131.49 uu) and Top Roof Height (41.48–63.16 uu).'
    },
    faqs: [
      {
        question: 'Is there any hitbox or speed difference between Octane and Fennec?',
        answer:
          'No. Octane and Fennec share the exact same Octane hitbox (118.01 × 84.20 × 36.16 uu, elevation 20.75 uu), top speed, boost consumption, and turning radius. Players often feel more consistent in Fennec strictly because its squared hood and flat fenders trace the hitbox edges closely.'
      },
      {
        question: 'Why do pros mostly pick Octane, Fennec, or Dominus?',
        answer:
          'Octane and Fennec give tall 50/50 challenge height with snug dribble control, while Dominus offers an extra 9.92 uu of nose length for booming flicks and aerial redirects—all paired with clean visual edges.'
      },
      {
        question: 'What makes the Merc or \'16 Batmobile unique?',
        answer:
          'Merc holds the tallest vertical roof (63.16 uu top height) for dominating head-on 50/50s and saves, whereas \'16 Batmobile (Plank) has the widest chassis (84.67 uu) and lowest profile for explosive scoop flicks and pinches.'
      },
      {
        question: 'Does Nissan Skyline GT-R play like Octane or Dominus?',
        answer:
          'Nissan Skyline uses the Hybrid hitbox—nearly as long as Dominus (127.02 uu) while keeping Octane’s exact 20.75 uu ground clearance, making it the closest midpoint between both meta cars.'
      }
    ],
    proTips: [
      'When switching from Octane to Dominus, allow ~10–15 matches for nose-length timing on aerial double taps and lower 50/50 angles.',
      'If you love Octane physics but struggle with soft touches or powershot placement, swap to Fennec or Dingo for clearer visual corner cues.'
    ],
    relatedToolIds: [
      'rocket-league-hitbox-comparison',
      'rocket-league-camera-settings',
      'rocket-league-sensitivity-converter',
      'rocket-league-rank-calculator',
      'dota2-hero-comparison'
    ]
  },
  {
    id: 'rocket-league-boost-pad-timer',
    slug: 'rocket-league-boost-pad-timer',
    name: 'Rocket League Boost Pad Timer & Economy Guide',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Clock',
    shortDescription:
      'Interactive Rocket League boost pad timer for small pads (12 boost, 4.0s) and large orbs (100 boost, 10.0s) with countdown rings, visual alerts & economy guide.',
    description:
      'Interactive Rocket League Boost Pad Timer & Boost Economy Guide. Tap multiple large orb (100 boost, 10.0s respawn) and small pad (12 boost, 4.0s respawn) slots when collected to track live countdown rings, pause or reset individual timers, get sound-free visual respawn alerts, and master small-pad rotation lanes.',
    badge: '10s & 4s · Visual Alerts',
    rating: 4.97,
    reviewsCount: 84,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league boost pad timer',
      'rocket league boost respawn time',
      'how long does boost take to respawn rocket league',
      'small boost pad respawn time',
      'large boost orb timer',
      'rocket league boost economy'
    ],
    seoTitle: 'Rocket League Boost Pad Timer — 10s Large Orb & 4s Small Pad Respawn Tracker',
    metaDescription:
      'Track Rocket League small boost pads (12 boost, 4.0s respawn) and large orbs (100 boost, 10.0s respawn) with multi-slot countdown rings, visual alerts, and boost economy tips.',
    h1: 'Rocket League Boost Pad Timer',
    canonicalPath: '/tools/rocket-league-boost-pad-timer',
    howToGuide: {
      overview:
        'Tap any pad slot as soon as you or an opponent picks it up to track its exact 10.0-second large orb or 4.0-second small pad respawn countdown silently with visual alerts.',
      steps: [
        {
          title: 'Tap a Large Orb or Small Pad Slot When Collected',
          description:
            'Choose from 6 standard large orbs (+100 boost, 10.0s), 8 key small lane pads (+12 boost, 4.0s), or add custom slots to start live countdown rings immediately.'
        },
        {
          title: 'Pause, Resume, or Reset Individual or All Timers',
          description:
            'Pause individual slots or use Pause All / Reset All between replays, freeplay drills, or kickoff resets.'
        },
        {
          title: 'Watch Sound-Free Visual Respawn Alerts & Rotation Guide',
          description:
            'When any timer reaches 0.0s, its card pulses bright emerald and records silently in the Visual Respawn Alerts bar alongside boost-starving and small-pad lane strategies.'
        }
      ]
    },
    formulaExplained: {
      title: 'Rocket League Boost Respawn & Consumption Constants',
      details:
        'Every standard Rocket League Soccar arena places 6 Large Boost Orbs (+100 boost, exact 10.0s / 10,000 ms respawn) and 28 Small Boost Pads (+12 boost, exact 4.0s / 4,000 ms respawn). Cars spawn on kickoff with 33 boost and burn boost at ~33.3 boost/second while holding boost, meaning a full 100-boost tank empties in 3.0 seconds of continuous use.'
    },
    faqs: [
      {
        question: 'How long does a large 100 boost orb take to respawn in Rocket League?',
        answer:
          'Large corner and midfield boost orbs grant 100 boost and take exactly 10.0 seconds (10,000 ms) to respawn after being collected.'
      },
      {
        question: 'How long do small 12 boost pads take to respawn in Rocket League?',
        answer:
          'Small boost pads grant 12 boost and respawn in exactly 4.0 seconds (4,000 ms)—making them 2.5× faster to regenerate than big corner orbs.'
      },
      {
        question: 'How many total boost pads are on a standard Rocket League arena?',
        answer:
          'A standard Soccar field contains 34 boost pads total: 6 large 100-boost orbs (4 corners and 2 midfield walls) and 28 small 12-boost pads arranged along defensive, central, and offensive rotation lanes.'
      },
      {
        question: 'How much boost do you actually need to rotate or make an aerial save?',
        answer:
          'Picking up just 3 small pads gives 36 boost—enough for a double-jump aerial challenge, backpost clear, or controlled ground play without pulling you out of position for a 100 orb.'
      }
    ],
    proTips: [
      'When rotating backpost on defense, trace the 4.0-second inner small-pad spine instead of detours to corner orbs—3 small pads (+36 boost) saves goals while staying goal-side.',
      'Stealing an enemy corner orb locks out 100 boost for 10.0 seconds; time your offensive follow-up inside that 10s starve window before the defender refills.'
    ],
    relatedToolIds: [
      'rocket-league-rank-calculator',
      'rocket-league-camera-settings',
      'rocket-league-car-comparison',
      'rocket-league-hitbox-comparison',
      'apex-ring-timer'
    ]
  },
  {
    id: 'rocket-league-xp-level-calculator',
    slug: 'rocket-league-xp-level-calculator',
    name: 'Rocket League XP & Level Calculator (Rocket Pass Planner)',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Estimate XP to next Rocket League level, weekly XP/tiers gained, days to target Rocket Pass tier, and milestone dates with challenges included.',
    description:
      'Interactive Rocket League XP, Level & Rocket Pass Tier Calculator. Enter your current level, XP progress, Rocket Pass tier, daily matches, estimated average XP per match, daily win bonuses, and weekly/season challenges to calculate estimated XP to next level, weekly levels/tiers gained, days to reach your target tier or level, and a full Rocket Pass tier planner table.',
    badge: 'Est. XP · Pass Planner',
    rating: 4.97,
    reviewsCount: 79,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league xp calculator',
      'rocket league level calculator',
      'rocket pass tier calculator',
      'how much xp per level rocket league',
      'rocket league weekly xp rate',
      'rocket pass level 110 calculator'
    ],
    seoTitle: 'Rocket League XP & Level Calculator — Rocket Pass Tier & Grind Time Estimator',
    metaDescription:
      'Calculate estimated XP to your next Rocket League level, levels per week, days to target Rocket Pass tier (70, 110, 200+), and challenge pacing.',
    h1: 'Rocket League XP & Level Calculator',
    canonicalPath: '/tools/rocket-league-xp-level-calculator',
    howToGuide: {
      overview:
        'Estimate how fast your daily match volume, daily win bonuses, and weekly/season challenges level up your account and Rocket Pass.',
      steps: [
        {
          title: 'Enter Your Current Level, XP Progress & Pass Tier',
          description:
            'Input your account level, current progress toward the next level (out of ~20,000 est. XP for levels 20+), and current Rocket Pass tier along with your desired targets.'
        },
        {
          title: 'Set Daily Matches, Average Match XP & Challenges',
          description:
            'Choose an estimated match XP preset (Solo Casual, Ranked, Rocket Pass + Party, or 2XP Weekend) and configure Daily Win bonuses plus weekly/season challenges.'
        },
        {
          title: 'Review Weekly Rate & Rocket Pass Tier Planner Table',
          description:
            'Inspect estimated XP to next level, levels/tiers per week, days to target, and milestone dates for Tier 70 (Base Complete) and Tier 110 (Full Credits).'
        }
      ]
    },
    formulaExplained: {
      title: 'Rocket League Estimated XP & Rocket Pass Math',
      details:
        'From Account Level 20 onward (and across every Rocket Pass tier), each level/tier requires an estimated 20,000 XP. Total weekly XP combines (Matches/Day × Est. Avg XP + Daily Win Bonuses × ~2,000 est. XP) × 7 plus Weekly Challenges (~15,000 est. XP each), while planned Season Challenges (~15,000 est. XP each) reduce remaining net XP toward your season target.'
    },
    faqs: [
      {
        question: 'How much XP is needed per level or Rocket Pass tier in Rocket League?',
        answer:
          'Once an account reaches Level 20, every account level and Rocket Pass tier requires an estimated flat 20,000 XP. Early levels (1–19) ramp up gradually from ~1,500 XP toward 19,000 XP.'
      },
      {
        question: 'What Rocket Pass tier gives all invested Credits back?',
        answer:
          'In typical seasons, reaching Tier 110 returns the full 1,000 Credits invested in Rocket Pass Premium (with Tier 70 completing the core base items before Pro Painted tiers).'
      },
      {
        question: 'How much do Daily Win bonuses and Rocket Pass Premium speed up leveling?',
        answer:
          'Your first 3 daily wins grant substantial bonus XP (~2,000 est. XP each), and Rocket Pass Premium adds a stacking +50% to +80% XP multiplier alongside party bonuses and 2XP weekends.'
      },
      {
        question: 'Are the XP values and tier dates exact or estimates?',
        answer:
          'All XP payouts, challenge totals, and completion dates are community-reported estimates because Psyonix seasonal challenge XP, Double XP events, and match duration bonuses vary.'
      }
    ],
    proTips: [
      'Stack your 3 Daily Win bonuses every day even during short sessions—2 to 3 wins adds ~4,000–6,000 est. extra XP on top of match completion.',
      'Target Tier 110 rather than stopping at Tier 70 if you plan to roll your 1,000 Credits directly into next season’s Rocket Pass.'
    ],
    relatedToolIds: [
      'rocket-league-rank-calculator',
      'rocket-league-boost-pad-timer',
      'rocket-league-camera-settings',
      'rocket-league-car-comparison',
      'valorant-rr-calculator'
    ]
  },
  {
    id: 'rocket-league-random-car-generator',
    slug: 'rocket-league-random-car-generator',
    name: 'Rocket League Random Car & Challenge Generator',
    gameId: 'rocket-league',
    categoryId: 'generators',
    icon: 'Shuffle',
    shortDescription:
      'Spin a random Rocket League car body with hitbox, decal/paint/wheel/boost/trail combo ideas, difficulty-filtered match challenges, locks & roll history.',
    description:
      'Interactive Rocket League Random Car & Challenge Generator. Roll a random battle-car across 20 bodies and 6 hitboxes alongside curated decal, paint finish, wheel, boost, and trail preset combos plus custom match challenges (Easy, Medium, Hard). Lock individual slots, reroll single items, copy shareable combo cards, and restore past rolls from history.',
    badge: '20 Cars · Challenges',
    rating: 4.98,
    reviewsCount: 73,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league random car generator',
      'rocket league randomizer',
      'rocket league preset generator',
      'rocket league challenge generator',
      'random rocket league loadout',
      'rocket league roulette'
    ],
    seoTitle: 'Rocket League Random Car & Challenge Generator — Loadouts, Hitboxes & Rules',
    metaDescription:
      'Generate random Rocket League car bodies (with hitboxes), decal/wheel/boost/trail preset ideas, and difficulty-filtered match challenges with locks & history.',
    h1: 'Rocket League Random Car & Challenge Generator',
    canonicalPath: '/tools/rocket-league-random-car-generator',
    howToGuide: {
      overview:
        'Spin fresh Rocket League garage presets and match challenges with individual slot locks, hitbox filters, difficulty tiers, and one-click copy.',
      steps: [
        {
          title: 'Choose Hitbox & Challenge Difficulty Filters',
          description:
            'Keep Any Hitbox open across all 20 bodies or filter to Octane, Dominus, Plank, Breakout, Hybrid, or Merc, then set Challenge Difficulty (All, Easy, Medium, Hard).'
        },
        {
          title: 'Randomize Loadout & Lock Favorite Slots',
          description:
            'Click Randomize Loadout to generate a car body, color/decal/paint finish, wheels, boost, trail, and challenge rule—locking any slot you want to keep across rerolls.'
        },
        {
          title: 'Copy for Party Chat or Restore Recent Rolls',
          description:
            'Use Copy Loadout to paste the full combo into Discord or party chat, or restore any previous roll from the Recent Rolls History list.'
        }
      ]
    },
    formulaExplained: {
      title: 'How the Rocket League Loadout & Challenge Randomizer Pairs Slots',
      details:
        'Each roll samples uniformly from 20 indexed Rocket League car bodies (mapped to their standardized Octane, Dominus, Plank, Breakout, Hybrid, or Merc hitbox dimensions), 12 decal themes, 6 paint finishes, 12 pro-style wheels, 10 boosts, 8 supersonic trails, and 13 challenge rules across Easy, Medium, and Hard difficulty tiers while respecting all active slot locks.'
    },
    faqs: [
      {
        question: 'Can I lock my car body and only randomize cosmetics or challenges?',
        answer:
          'Yes. Click the Lock icon on the Car Body card (or any individual Decal, Wheel, Boost, Trail, or Challenge card) so subsequent Randomize clicks only spin the unlocked slots.'
      },
      {
        question: 'Can I restrict random car rolls to a single Rocket League hitbox?',
        answer:
          'Yes. Use the Hitbox Filter dropdown to lock random car selection to Octane, Dominus, Plank, Breakout, Hybrid, or Merc bodies while keeping cosmetics and challenges randomized.'
      },
      {
        question: 'What types of Rocket League match challenges are included?',
        answer:
          'Challenges span Easy fundamentals (Small Pads Only, Strict Backpost Anchor, Only Powershots), Medium ranked twists (Win with Merc, Crossbar Aerial, Dribble & Flick), and Hard chaos rules (Zero Boost Match, Reverse-Gear Goal, Ceiling/Reset Attempt).'
      },
      {
        question: 'Does the generator save recent rolls if I accidentally reroll past a fun combo?',
        answer:
          'Yes. Every reroll pushes the previous loadout into the Recent Rolls History panel (up to 8 recent rolls) with a one-click Restore button.'
      }
    ],
    proTips: [
      'Filter to Hard challenges for private 1v1 or 2v2 friend lobbies—locking the same challenge rule across players while randomizing car bodies creates balanced roulette matches.',
      'Use individual slot locks to discover new decal/wheel/boost pairings around your main competitive car like Fennec or Octane.'
    ],
    relatedToolIds: [
      'rocket-league-car-comparison',
      'rocket-league-hitbox-comparison',
      'rocket-league-boost-pad-timer',
      'rocket-league-camera-settings',
      'apex-random-legend-generator'
    ]
  },
  {
    id: 'rocket-league-rank-distribution',
    slug: 'rocket-league-rank-distribution',
    name: 'Rocket League Rank Distribution & Percentile Calculator',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'BarChart3',
    shortDescription:
      'Pick your playlist and rank/division or enter MMR to see estimated Top X% percentile, Bronze-to-SSL bell curve chart & rank share table.',
    description:
      'Interactive Rocket League Rank Distribution & Percentile Calculator. Select any competitive playlist (2v2, 3v3, 1v1, Rumble, Hoops, Dropshot, Snowday, Tournaments) and pick your Rank & Division or enter exact MMR to view your estimated Top X% standing, % of players outperformed, interactive Bronze-to-Supersonic Legend distribution chart, and complete rank population breakdown table.',
    badge: 'Percentiles · All Playlists',
    rating: 4.98,
    reviewsCount: 88,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league rank distribution',
      'rocket league percentile calculator',
      'what percentile is diamond in rocket league',
      'rocket league rank percentages',
      'rocket league champion percentile',
      'rocket league ssl percentage'
    ],
    seoTitle: 'Rocket League Rank Distribution & Percentile Calculator (Bronze to SSL)',
    metaDescription:
      'Check your Rocket League rank percentile (Top X%) across 2v2, 3v3, 1v1, and Extra Modes with an interactive Bronze-to-SSL distribution chart and % table.',
    h1: 'Rocket League Rank Distribution & Percentile Calculator',
    canonicalPath: '/tools/rocket-league-rank-distribution',
    howToGuide: {
      overview:
        'See where your rank or MMR sits across Rocket League’s competitive bell curve using community-estimated playlist distributions.',
      steps: [
        {
          title: 'Select Playlist & Input Mode (Pick Rank or Enter MMR)',
          description:
            'Choose 2v2 Doubles, 3v3 Standard, 1v1 Duel, Rumble, Hoops, Dropshot, Snowday, or Tournaments, then either pick your Rank & Division or type your exact MMR.'
        },
        {
          title: 'Inspect Estimated Top X% & Outperformed Share',
          description:
            'View your estimated Top X% rank percentile, percentage of ranked players below you, and MMR gap to the next tier.'
        },
        {
          title: 'Explore the Interactive Bell Curve & Rank Share Table',
          description:
            'Toggle between All 22 Ranks and 8 Tier Groups on the distribution chart or click any row in the distribution table to compare playlists.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Rank Percentiles & Cumulative Shares Are Estimated',
      details:
        'Each playlist assigns community-estimated population shares across the 22 Rocket League tiers (Bronze I through Supersonic Legend, summing to 100%). Cumulative percentile sums all ranks below your tier plus linear division progress across Divisions I–IV (or your exact MMR fraction within the bracket). Because Psyonix adjusts MMR soft resets each season, percentages represent seasonal community estimates.'
    },
    faqs: [
      {
        question: 'What rank is the average Rocket League player in 2v2 and 3v3?',
        answer:
          'Across recent competitive seasons, the median 2v2 and 3v3 population typically peaks between Gold III and Platinum II (roughly Top 50%–65% depending on playlist activity and season length).'
      },
      {
        question: 'Why is 1v1 Duel rank distribution shifted lower than 2v2 Doubles?',
        answer:
          'Because 1v1 Duel has fewer players and tighter high-MMR thresholds (GC1 starts near ~1,175 MMR vs ~1,435 in 2v2), a Platinum III or Diamond I player in 1v1 already sits in a much higher Top X% percentile than the same badge in 2v2.'
      },
      {
        question: 'What estimated percentage of players reach Grand Champion or Supersonic Legend?',
        answer:
          'In core 2v2/3v3 playlists, Grand Champion I–III combined typically covers roughly 1.2%–1.5% of ranked players, while Supersonic Legend (SSL) represents roughly the Top 0.04%.'
      },
      {
        question: 'Are these Rocket League distribution percentages exact?',
        answer:
          'No—they are community-reported seasonal estimates based on Psyonix/Epic distribution releases and tracker snapshots. Actual shares vary slightly by season, region, and playlist.'
      }
    ],
    proTips: [
      'Compare the exact same badge across 2v2 vs 1v1—Diamond I in 1v1 Duel (~Top 10%) is dramatically rarer than Diamond I in 2v2 Doubles (~Top 25%–31%).',
      'Check your exact division progress rather than just tier name: Platinum I Div I vs Platinum III Div IV spans nearly 25 percentile points.'
    ],
    relatedToolIds: [
      'rocket-league-rank-calculator',
      'rocket-league-xp-level-calculator',
      'rocket-league-camera-settings',
      'rocket-league-car-comparison',
      'apex-rank-distribution'
    ]
  },
  {
    id: 'rocket-league-shot-placement-trainer',
    slug: 'rocket-league-shot-placement-trainer',
    name: 'Rocket League Shot Placement Trainer',
    gameId: 'rocket-league',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Interactive Rocket League goal placement drill with top bins & bottom corners, reaction timer, accuracy %, streaks, difficulty levels & zone tips.',
    description:
      'Interactive Rocket League Shot Placement Trainer. React to called goal zones (Top-Left Bin, Top-Center Bar-Down, Top-Right Bin, Bottom-Left Corner, Bottom-Center 5-Hole, Bottom-Right Corner) across Easy, Medium, and Hard reaction speeds to train decision accuracy, reaction speed, hot streaks, and shooting placement mechanics.',
    badge: '6 Goal Zones · Reaction',
    rating: 4.98,
    reviewsCount: 81,
    userCount: 'RL Hub',
    featured: true,
    tags: [
      'rocket league shot placement trainer',
      'rocket league aim trainer',
      'rocket league shooting drill',
      'top bins rocket league',
      'rocket league goal placement',
      'rocket league reaction trainer'
    ],
    seoTitle: 'Rocket League Shot Placement Trainer — Top Bins, Corners & Reaction Drill',
    metaDescription:
      'Train Rocket League shot placement speed and accuracy across 6 goal zones (top bins and bottom corners) with live reaction ms, streaks, grades, and mechanics tips.',
    h1: 'Rocket League Shot Placement Trainer',
    canonicalPath: '/tools/rocket-league-shot-placement-trainer',
    howToGuide: {
      overview:
        'Sharpen your split-second goal corner selection and shot-reading reaction speed across all 6 Rocket League net zones.',
      steps: [
        {
          title: 'Pick Difficulty Level (Easy, Medium, or Hard)',
          description:
            'Select Easy (10 rounds, 2.60s window), Medium (12 rounds, 1.75s window), or Hard SSL Drills (15 rounds, 1.15s tight bullseye target).'
        },
        {
          title: 'Click the Called Goal Zone & Target Ball Rapidly',
          description:
            'When a target spawns inside a called zone (Top-Left Bin, Bar-Down, Bottom-Right Corner, etc.), click the glowing ball bullseye for +150 base points plus speed and streak bonuses.'
        },
        {
          title: 'Inspect Accuracy, Avg Reaction Time & Zone Shooting Tips',
          description:
            'Review your final accuracy %, fastest reaction ms, and rank grade, then click any zone below the net to learn when and how to shoot there in matches.'
        }
      ]
    },
    formulaExplained: {
      title: 'How Shot Placement Scoring & Grades Work',
      details:
        'Each round awards 150 base points for clicking directly inside the target ball bullseye (or 100 base points for clicking anywhere inside the correct goal zone), plus up to +100 speed bonus scaled linearly to remaining reaction time and +15 per consecutive hit streak (capped at +100). Final ranks range from Platinum up to Supersonic Legend (92%+ accuracy and <=620 ms avg reaction).'
    },
    faqs: [
      {
        question: 'Where should you aim most shots in Rocket League?',
        answer:
          'Top-left and top-right upper 90 bins force defenders into awkward backwards fast-aerials, while low bottom corners beat keepers who pre-jump early across the goal line.'
      },
      {
        question: 'What is a good reaction time in the Shot Placement Trainer?',
        answer:
          'Consistent Champion-tier scores typically land around 75%+ accuracy under 950 ms average reaction time, while Grand Champion and SSL drill grades require 85%–92%+ accuracy under 620–780 ms.'
      },
      {
        question: 'Does clicking the glowing ball inside the zone give extra points?',
        answer:
          'Yes. Clicking the ball target directly counts as a Top-Bin Bullseye worth 150 base points (plus speed and streak bonuses), whereas clicking elsewhere in the called zone awards 100 base points.'
      },
      {
        question: 'How do I hit Top-Center Bar-Down shots consistently in-game?',
        answer:
          'Time your contact right after a bounce (half-volley) or pop softly upward from underneath the ball so gravity arcs it cleanly under the crossbar above a flat-footed goalie.'
      }
    ],
    proTips: [
      'Always read the goalie’s front wheels before committing—if they cheat near-post, aim far-post Top Bin; if they pre-jump high, drive the ball low into the Bottom Corner.',
      'Warm up on Medium (1.75s) for 2 drills before switching to Hard SSL Drills (1.15s) to build clean mouse-eye zone snapping.'
    ],
    relatedToolIds: [
      'rocket-league-sensitivity-converter',
      'rocket-league-camera-settings',
      'rocket-league-boost-pad-timer',
      'rocket-league-rank-calculator',
      'rocket-league-car-comparison'
    ]
  }
];
