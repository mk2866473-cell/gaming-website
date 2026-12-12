/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameInfo, ToolItem } from './gamesAndTools';

export const APEX_GAME: GameInfo = {
  id: 'apex',
  slug: 'apex-legends',
  name: 'Apex Legends',
  shortName: 'Apex Legends',
  tagline: 'TTK math, 0.022° sensitivity & ADS FOV, Evo shield EHP & Ranked RP planners',
  description:
    'Dedicated Apex Legends hub for weapon TTK & headshot DPS calculators, mouse sensitivity & ALC converters, Evo shield armor EHP, Ranked RP entry cost math, and pack/heirloom trackers.',
  color: 'from-rose-950/60 to-zinc-950',
  borderColor: 'border-rose-500/30',
  accentColor: 'text-rose-400',
  icon: 'Crosshair',
  badge: '12 Tools Available',
};

export const APEX_TOOLS: ToolItem[] = [
  {
    id: 'apex-ranked-points-calculator',
    slug: 'apex-ranked-points-calculator',
    name: 'Apex Legends Ranked Points (RP) Calculator',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'TrendingUp',
    shortDescription:
      'Calculate exact Apex Legends Ranked Points (RP) from your rank entry cost, squad placement (#1–#20), kills/assists, participation, and games to your next rank.',
    description:
      'Interactive Apex Legends Ranked RP Calculator. Enter your current RP (Rookie through Master/Predator), squad placement, kills, assists, team participation, and Top-5 streak bonus to compute entry cost, net RP gained or lost, placement break-even thresholds, and games required to promote.',
    badge: 'Entry Cost · Climb Pace',
    rating: 4.98,
    reviewsCount: 86,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex legends rp calculator',
      'apex ranked points calculator',
      'apex entry cost by rank',
      'apex legends climb calculator',
      'apex placement kp calculator'
    ],
    seoTitle: 'Apex Legends Ranked Points (RP) Calculator — Entry Cost & Climb Pace',
    metaDescription:
      'Calculate Apex Legends Ranked RP from placement (#1–#20), kills/assists, squad participation, rank entry cost (Rookie to Master), and games to next rank.',
    h1: 'Apex Legends Ranked Points (RP) Calculator',
    canonicalPath: '/tools/apex-ranked-points-calculator',
    howToGuide: {
      overview:
        'See whether a lobby breaks even, gains RP, or loses points by pairing your current rank entry cost with squad placement and KP.',
      steps: [
        {
          title: 'Enter Your Current RP & Rank Tier',
          description:
            'Slide or type your current RP (0 to 20,000+) or pick a quick preset from Silver II through Master to load your tier’s exact match entry cost.'
        },
        {
          title: 'Set Squad Placement (#1–#20) & Kills / Assists',
          description:
            'Adjust finishing placement alongside direct Kills, Assists, teammate Participation (50% KP), and any consecutive Top-5 match streak bonus.'
        },
        {
          title: 'Review Net RP & Games to Promote',
          description:
            'Inspect your Gross vs Net RP, projected post-match division progress, exact games needed to rank up, and the #1–#16 placement break-even grid.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Ranked Points (RP) Placement, KP Scaling & Entry Cost Math',
      details:
        '• Tier Entry Costs: Rookie (0), Bronze (−20), Silver (−35), Gold (−50), Platinum (−65), Diamond (−80), Master/Predator (−100).\n• Placement RP & KP Value: Placement grants 0 RP (#14–20) up to +125 RP (#1 Champion) and directly scales each Kill/Assist from 4 RP (#14–20) to 26 RP (#1).\n• Soft Cap & Participation: First 6 combined Kills/Assists pay 100% KP value (excess KP pays 50%), teammate Participation pays 50% KP value, and Top-5 streaks add +10 to +40 bonus RP.',
      mathSnippet: 'Net RP = PlacementRP + KillAssistRP + ParticipationRP + StreakRP − EntryCost'
    },
    faqs: [
      {
        question: 'What are the entry costs per rank in Apex Legends Ranked?',
        answer:
          'Entry costs step up with each tier: Rookie (0 RP), Bronze (−20 RP), Silver (−35 RP), Gold (−50 RP), Platinum (−65 RP), Diamond (−80 RP), and Master/Predator (−100 RP).'
      },
      {
        question: 'How does placement affect Kill and Assist RP in Apex Legends?',
        answer:
          'Placement acts as a multiplier for your kills and assists: an elimination is worth just 4 RP if your squad dies in 14th–20th place, jumps to 12 RP at Top 10, 18 RP at Top 5, and peaks at 26 RP per Kill/Assist when winning 1st place.'
      },
      {
        question: 'How much RP is required for Platinum, Diamond, and Master in Apex Legends?',
        answer:
          'Bronze starts at 1,000 RP, Silver at 4,000 RP, Gold at 7,000 RP, Platinum at 10,000 RP (1,000 RP per division), Diamond at 14,000 RP, and Master at 18,000 RP.'
      },
      {
        question: 'What is Participation RP vs direct Kills and Assists?',
        answer:
          'When a squadmate eliminates an enemy you did not damage or assist directly, you still receive Participation worth 50% of the placement-adjusted Kill RP value.'
      }
    ],
    proTips: [
      'Avoid early 50/50 hot drops in Platinum and Diamond—even 3 early kills before #14 only pay +12 RP against a −65 or −80 RP entry fee.',
      'Chaining Top-5 placements builds up to +40 free bonus RP per match while multiplying your KP payout to 18–26 RP each.'
    ],
    relatedToolIds: [
      'valorant-rr-calculator',
      'lol-lp-calculator',
      'cs2-premier-rating-planner',
      'dota2-mmr-rank-calculator',
      'cod-xp-prestige-planner'
    ]
  },
  {
    id: 'apex-weapon-ttk-calculator',
    slug: 'apex-weapon-ttk-calculator',
    name: 'Apex Legends Weapon TTK & DPS Calculator',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription:
      'Compare Apex Legends weapon Time-to-Kill (TTK), Shots to Kill (STK), and DPS across all Evo Shield tiers (No Shield to Red 225 HP) with helmet and Fortified options.',
    description:
      'Interactive Apex Legends Weapon TTK Calculator. Pick any weapon and target shield level (100 to 225 HP) plus optional helmet tier and Fortified perk (−15%) to compute exact Shots to Kill (STK), body and headshot TTK, sustained DPS, one-clip damage, and sort the full all-weapons TTK & DPS comparison table.',
    badge: 'TTK · STK · All Weapons',
    rating: 4.97,
    reviewsCount: 94,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex legends ttk calculator',
      'apex weapon dps table',
      'apex shots to kill calculator',
      'apex legends weapon comparison',
      'apex evo shield ttk'
    ],
    seoTitle: 'Apex Legends Weapon TTK & DPS Calculator — Shots to Kill by Shield',
    metaDescription:
      'Calculate Apex Legends weapon TTK, shots to kill (STK), and sustained DPS for every gun across No Shield, White, Blue, Purple/Gold, and Red Evo (100–225 HP).',
    h1: 'Apex Legends Weapon TTK & DPS Calculator',
    canonicalPath: '/tools/apex-weapon-ttk-calculator',
    howToGuide: {
      overview:
        'See how fast every Apex Legends gun drops targets from 100 HP (No Shield) up to 225 HP (Red Evo) and compare body vs headshot TTK side by side.',
      steps: [
        {
          title: 'Choose a Weapon & Shield Tier',
          description:
            'Select any AR, SMG, LMG, Marksman, Shotgun, Pistol, or Sniper and set the target armor tier from No Shield (100 HP) up to Red Evo (225 HP).'
        },
        {
          title: 'Toggle Helmet & Fortified Modifiers',
          description:
            'Pick the enemy helmet rarity to scale headshot bonus damage reduction and toggle Fortified (−15% damage taken) when testing against Gibraltar, Caustic, or Newcastle.'
        },
        {
          title: 'Sort the Full All-Weapons TTK & DPS Table',
          description:
            'Filter by weapon class or click Body TTK, STK, Head TTK, RPM, or DPS column headers to rank the fastest close-range shredders and mid-range beams.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Shots to Kill (STK), Time-to-Kill (TTK) & DPS Equations',
      details:
        '• Shots to Kill: Divide target effective HP (100 to 225) by per-shot body or headshot damage (scaled by ×0.85 if Fortified), rounding up to a whole bullet.\n• Time-to-Kill (TTK): The first bullet fires at t = 0 seconds, so TTK counts the (STK − 1) firing intervals between shots: (STK − 1) × (60 ÷ RPM).\n• Sustained DPS: Body or headshot damage multiplied by shots per second (RPM ÷ 60).',
      mathSnippet: 'STK = ceil(HP / Dmg) · TTK = (STK − 1) × (60 / RPM) · DPS = Dmg × RPM / 60'
    },
    faqs: [
      {
        question: 'Why does TTK use (Shots to Kill − 1) instead of total Shots to Kill?',
        answer:
          'Because the first shot lands immediately when you pull the trigger at t = 0.00s. For example, a 3-shot kill only waits through 2 intervals between bullets before the target goes down.'
      },
      {
        question: 'How much total health does each Apex Legends Evo Shield tier give?',
        answer:
          'Every legend has 100 base health plus armor: White Evo adds 50 (150 HP), Blue Evo adds 75 (175 HP), Purple/Gold adds 100 (200 HP), and Red Evo adds 125 (225 HP).'
      },
      {
        question: 'How do Helmets and Fortified affect Apex TTK?',
        answer:
          'Helmets reduce only the bonus headshot multiplier above 1.0× (White 20%, Blue 50%, Purple/Gold 65%), while Fortified reduces all incoming body and headshot damage by 15% (×0.85).'
      },
      {
        question: 'Which Apex Legends weapon has the fastest body TTK vs Purple Armor?',
        answer:
          'Close-range SMGs like the R-99 (1,080 RPM) and C.A.R. SMG (930 RPM), along with fully ramped Energy weapons like the HAVOC and Devotion, consistently top sustained body TTK charts against 200 HP Purple shields.'
      }
    ],
    proTips: [
      'Always compare Purple (200 HP) and Red (225 HP) breakpoints—extra 25 HP often forces guns like the R-99 or Flatline to need 2 extra bullets and lose close duels if you miss.',
      'Fortified (−15% incoming damage) shifts almost every SMG and AR threshold up by 2–3 extra shots against Gibraltar, Caustic, and Newcastle.'
    ],
    relatedToolIds: [
      'apex-ranked-points-calculator',
      'valorant-ttk-calculator',
      'cs2-weapon-damage-calculator',
      'cod-ttk-calculator',
      'fortnite-weapon-dps-calculator'
    ]
  },
  {
    id: 'apex-sensitivity-converter',
    slug: 'apex-sensitivity-converter',
    name: 'Apex Legends Sensitivity Converter (CS2, Valorant, Fortnite & CoD)',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'Sliders',
    shortDescription:
      'Convert mouse sensitivity seamlessly between CS2, Valorant, Fortnite, Call of Duty, and Apex Legends (both directions) with exact cm/360° and DPI scaling.',
    description:
      'Bidirectional Apex Legends Sensitivity Converter. Transfer your muscle memory from CS2, Valorant, Fortnite, or Call of Duty into Apex Legends—or convert Apex sensitivity back out—preserving exact physical cm/360° turn distance, inches/360°, eDPI, and multi-DPI scaling.',
    badge: 'cm/360 · Bidirectional',
    rating: 4.98,
    reviewsCount: 112,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex sensitivity converter',
      'valorant to apex sensitivity',
      'cs2 to apex sensitivity',
      'apex cm per 360 calculator',
      'fortnite to apex sens'
    ],
    seoTitle: 'Apex Legends Sensitivity Converter — CS2, Valorant, Fortnite & CoD + cm/360',
    metaDescription:
      'Convert mouse sensitivity between Apex Legends and CS2, Valorant, Fortnite, or Call of Duty (bidirectional) with exact cm/360, eDPI, and DPI scaling.',
    h1: 'Apex Legends Sensitivity Converter',
    canonicalPath: '/tools/apex-sensitivity-converter',
    howToGuide: {
      overview:
        'Match your exact physical 360° mouse swipe distance across CS2, Valorant, Fortnite, Call of Duty, and Apex Legends with optional DPI changes.',
      steps: [
        {
          title: 'Select Source Game & Conversion Direction',
          description:
            'Choose CS2, Valorant, Fortnite, or Call of Duty and toggle between Game → Apex or reverse Apex → Game conversion.'
        },
        {
          title: 'Enter Sensitivity & Source / Target Mouse DPI',
          description:
            'Type your current sensitivity and mouse DPI; if you switched DPI (for instance 400 to 800 DPI), set your new Target DPI to scale automatically.'
        },
        {
          title: 'Copy Your New Sensitivity & Verify cm/360°',
          description:
            'Check your physical cm/360° distance, Apex eDPI, and the full 5-game equivalent table to keep consistent tracking across every shooter.'
        }
      ]
    },
    formulaExplained: {
      title: '0.022° Source Engine Yaw & Cross-Game cm/360° Conversion Math',
      details:
        '• Yaw Scale: Apex Legends and CS2 share 0.022° per count (1:1 sens). Valorant uses 0.070° (Apex = Valorant × 3.1818), Call of Duty uses 0.0066° (Apex = CoD × 0.30), and Fortnite uses 0.005555° per 1% slider (Apex = Fortnite% × 0.2525).\n• Physical cm/360°: 360 degrees divided by (yaw × sensitivity × DPI), multiplied by 2.54 cm/inch.',
      mathSnippet: 'TargetSens = SourceSens × (YawSrc / YawTgt) × (DPISrc / DPITgt) · cm/360 = (360 × 2.54) / (Yaw × Sens × DPI)'
    },
    faqs: [
      {
        question: 'Is CS2 sensitivity the same as Apex Legends sensitivity?',
        answer:
          'Yes. Both CS2 and Apex Legends run on Source-derived yaw values of 0.022° per mouse count, so 1.50 in CS2 equals 1.50 in Apex Legends at the same DPI and FOV.'
      },
      {
        question: 'How do I convert Valorant sensitivity to Apex Legends?',
        answer:
          'Multiply your Valorant sensitivity by 3.1818 (0.070 ÷ 0.022). For example, 0.40 Valorant sensitivity equals 1.273 in Apex Legends at the same mouse DPI.'
      },
      {
        question: 'What is a good cm/360 sensitivity for Apex Legends?',
        answer:
          'Most competitive Apex Legends players sit between 28 cm/360° and 45 cm/360° (roughly 1.1 to 1.8 sensitivity at 800 DPI), balancing close-range SMG tracking with 180° movement tech.'
      },
      {
        question: 'How do I convert Fortnite percentage sensitivity or Call of Duty sens to Apex?',
        answer:
          'Multiply Fortnite X/Y percentage sensitivity by 0.2525 (10% Fortnite ≈ 2.525 Apex), or multiply Call of Duty / Warzone sensitivity by 0.30 (5.0 CoD = 1.50 Apex).'
      }
    ],
    proTips: [
      'Because Apex has much more vertical movement and fast tracking than tactical shooters like Valorant or CS2, many players speed up their converted Apex hipfire sens by 10–15% while leaving 1× ADS at 1.0.',
      'Apex eDPI (Sensitivity × DPI) usually falls between 900 and 1,600 for top MNK pros; 1.4–1.6 at 800 DPI (1,120–1,280 eDPI) is the universal sweet spot.'
    ],
    relatedToolIds: [
      'apex-weapon-ttk-calculator',
      'apex-ranked-points-calculator',
      'valorant-sens-converter',
      'cs2-edpi-converter',
      'cod-sensitivity-converter'
    ]
  },
  {
    id: 'apex-pack-heirloom-calculator',
    slug: 'apex-pack-heirloom-calculator',
    name: 'Apex Legends Pack & Heirloom Pity Calculator',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'Gift',
    shortDescription:
      'Track your Apex Pack 500-pack Heirloom Shard pity counter, estimate lifetime free packs by Prestige/Level, calculate cumulative drop odds, and see Apex Coins/USD remaining.',
    description:
      'Interactive Apex Legends Pack & Heirloom Calculator. Enter packs opened since your last Heirloom Shard drop—or estimate them from your Prestige tier, account level, Battle Passes, and bundle purchases—to track 500-pack pity progress, cumulative pre-pity drop odds, remaining packs, and Apex Coins / USD cost.',
    badge: '500 Pity · Cost · Odds',
    rating: 4.99,
    reviewsCount: 128,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex pack calculator',
      'apex heirloom calculator',
      'apex 500 pack pity tracker',
      'how many apex packs opened',
      'apex heirloom probability'
    ],
    seoTitle: 'Apex Legends Pack & Heirloom Calculator — 500 Pity Counter & Cost',
    metaDescription:
      'Track your Apex Legends 500-pack Heirloom pity progress, estimate packs from Prestige & Level, calculate cumulative shard odds, and check remaining Coin/USD cost.',
    h1: 'Apex Legends Pack & Heirloom Pity Calculator',
    canonicalPath: '/tools/apex-pack-heirloom-calculator',
    howToGuide: {
      overview:
        'Check exactly how close your Apex Legends account sits to its guaranteed 150 Heirloom Shards on pack #500 and estimate how many free packs you already earned.',
      steps: [
        {
          title: 'Enter Packs Opened (or Use the Account Estimator)',
          description:
            'Slide your current pack counter (0–500) directly, or enter your Prestige tier, level, Battle Passes, and purchased packs and click Apply Estimated Packs.'
        },
        {
          title: 'Inspect 500-Pack Pity Progress & Cumulative Odds',
          description:
            'See your exact completion percentage toward pack #500 alongside cumulative probability models for pulling Shards early.'
        },
        {
          title: 'Review Remaining Apex Coins & Cost',
          description:
            'Check how many packs remain, exact Apex Coins required at 100 AC per pack, and USD estimates comparing bulk 11,500 AC coin packs vs standard $1/pack pricing.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Pack 500-Pity Guarantee, Level Pack Totals & Geometric Probability',
      details:
        '• Hard Pity Guarantee: You are guaranteed 150 Heirloom Shards at least once every 500 standard Apex Packs. Pulling Shards resets your pity counter to 0.\n• Account Level Free Packs: Base Lv 1–500 yields 199 free packs (19 + 140 + 40), and Prestige tiers 1–3 add up to 145 packs each (544 total level packs max).\n• Early Drop Odds: With per-pack probability p (<1%), cumulative chance across n packs is 1 − (1 − p)^n.',
      mathSnippet: 'PacksLeft = max(0, 500 − Opened) · Coins = PacksLeft × 100 AC · P(≥1 by n) = 1 − (1 − p)^n'
    },
    faqs: [
      {
        question: 'How many Apex Packs guarantee an Heirloom in Apex Legends?',
        answer:
          'Opening 500 Apex Packs without receiving Heirloom Shards guarantees 150 Heirloom Shards on your 500th pack. As soon as you receive Shards—whether on pack 12 or pack 500—the counter resets back to 0.'
      },
      {
        question: 'How many Apex Packs do you get from Level 1 to Level 500?',
        answer:
          'Reaching Base Level 500 earns 199 free Apex Packs (19 from levels 2–20, 140 from levels 22–300, and 40 from levels 305–500). Prestige Tiers 1, 2, and 3 add another 145 free packs per tier up to 544 total level packs.'
      },
      {
        question: 'Do Collection Event packs reset the 500-pack Heirloom pity counter?',
        answer:
          'No. Buying out a Collection Event milestone directly grants that event’s Heirloom or Shards without resetting your normal 500-pack Apex Pack pity timer.'
      },
      {
        question: 'What is the probability of getting Heirloom Shards before 500 packs?',
        answer:
          'Respawn only states that the base per-pack Heirloom rate is under 1%. Community estimates place the natural rate around 0.05%–0.20% per pack, meaning most players hit their first Shards between packs 300 and 500.'
      }
    ],
    proTips: [
      'Event packs that guarantee a specific Collection Event Heirloom do NOT reset your 500-pack Shard pity—only Shard drops from standard Apex Packs reset it.',
      'Reaching Prestige 3 Level 500 grants 544 completely free level-up packs—enough to guarantee at least one Heirloom purely from playtime and Battle Passes.'
    ],
    relatedToolIds: [
      'apex-ranked-points-calculator',
      'apex-weapon-ttk-calculator',
      'apex-sensitivity-converter',
      'valorant-vp-converter',
      'eafc-fc-points-calculator'
    ]
  },
  {
    id: 'apex-weapon-comparison',
    slug: 'apex-weapon-comparison',
    name: 'Apex Legends Weapon Comparison Tool (Side-by-Side Stats)',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'GitCompare',
    shortDescription:
      'Compare any two Apex Legends weapons head-to-head across body/headshot damage, RPM, DPS, TTK by Evo Shield, purple mag total damage, reload speed, and ADS strafe %.',
    description:
      'Side-by-side Apex Legends Weapon Comparison Tool. Pick any two guns—such as R-301 vs VK-47 Flatline or R-99 vs C.A.R. SMG—and compare damage per shot, RPM, sustained DPS, Body & Headshot TTK across every Evo Shield tier, mag damage capacity, tactical/empty reloads, and ADS strafe speed.',
    badge: 'Head-to-Head · 12 Stats',
    rating: 4.98,
    reviewsCount: 97,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex weapon comparison',
      'r301 vs flatline apex',
      'r99 vs car smg apex',
      'apex gun stats comparison',
      'apex legends reload strafe speed'
    ],
    seoTitle: 'Apex Legends Weapon Comparison Tool — Side-by-Side Stats & TTK',
    metaDescription:
      'Compare 2 Apex Legends weapons side by side across damage, RPM, DPS, TTK vs Evo Shields, purple mag capacity, reload times, and ADS strafe movement speed.',
    h1: 'Apex Legends Weapon Comparison Tool',
    canonicalPath: '/tools/apex-weapon-comparison',
    howToGuide: {
      overview:
        'Put any two Apex Legends guns side by side to settle loadout debates with real TTK, magazine damage, reload speed, and ADS strafe speed numbers.',
      steps: [
        {
          title: 'Select Weapon A & Weapon B (or Pick a Popular Matchup)',
          description:
            'Choose any two guns across AR, SMG, LMG, Marksman, Shotgun, Pistol, or Sniper classes—or load classic duels like R-301 vs Flatline in one click.'
        },
        {
          title: 'Set Target Evo Shield Tier',
          description:
            'Switch between No Shield (100), White (150), Blue (175), Purple (200), and Red Evo (225 HP) to recalculate Shots to Kill and TTK immediately.'
        },
        {
          title: 'Compare All 12 Combat & Handling Metrics',
          description:
            'Review emerald-highlighted winners across Damage, RPM, DPS, Body/Head TTK, Base/Purple Mag Total Damage, Tactical/Empty Reloads, and ADS Strafe %.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Side-by-Side Combat & Handling Metrics',
      details:
        '• DPS & TTK: DPS equals BodyDmg × (RPM ÷ 60), while TTK equals (ceil(TargetHP ÷ BodyDmg) − 1) × (60 ÷ RPM).\n• Mag Damage Ceiling: Base/Purple Mag Size × Body Damage measures how many targets or Red shields one magazine can down before reloading.\n• ADS Strafe Speed: Pistols/Mozambique move at 100%, SMGs/Shotguns at 85%, ARs/Marksman at 50%, LMGs at 40%, and Snipers at 35%.',
      mathSnippet: 'MagDmg = MagSize × BodyDmg · ADSMove% = ClassStrafeSpeed · TTK = (STK − 1) × (60 / RPM)'
    },
    faqs: [
      {
        question: 'Is the R-301 or VK-47 Flatline better in Apex Legends?',
        answer:
          'The R-301 fires faster (810 vs 600 RPM) with easier vertical recoil, while the VK-47 Flatline delivers higher sustained DPS (180 vs 175.5 DPS) and far higher total damage per magazine (540 vs 364 on purple mags).'
      },
      {
        question: 'Which SMG kills faster: R-99 or C.A.R. SMG?',
        answer:
          'The R-99 fires faster at 1,080 RPM (216 body DPS) compared to the C.A.R. at 930 RPM (201.5 body DPS), though the C.A.R. reloads slightly faster and accepts both Light and Heavy ammo.'
      },
      {
        question: 'Why does ADS strafe speed matter when comparing Apex weapons?',
        answer:
          'SMGs and Shotguns retain 85% movement speed while aiming down sights (and Pistols 100%), compared to just 50% on Assault Rifles—making SMGs dramatically harder to track in close-range 1v1 strafe duels.'
      },
      {
        question: 'What does Total Purple Mag Damage show?',
        answer:
          'Multiplying Purple Mag Capacity by per-bullet Body Damage shows whether you can still one-clip a 200 HP Purple or 225 HP Red Evo enemy while missing 30%–40% of your shots.'
      }
    ],
    proTips: [
      'Even when an Assault Rifle matches an SMG in raw DPS, the SMG’s 85% ADS strafe speed (vs 50% on ARs) wins way more close-range 1v1 duels.',
      'Check Base Mag Damage alongside Purple Mag Damage—guns with strong Level-0 mag damage (like Flatline 360 or Volt 285) dominate hot-drop fights without attachments.'
    ],
    relatedToolIds: [
      'apex-weapon-ttk-calculator',
      'apex-sensitivity-converter',
      'apex-ranked-points-calculator',
      'dota2-hero-comparison',
      'osrs-dps-comparison'
    ]
  },
  {
    id: 'apex-legend-team-builder',
    slug: 'apex-legend-team-builder',
    name: 'Apex Legends Team Comp & Synergy Builder',
    gameId: 'apex',
    categoryId: 'planners',
    icon: 'Users',
    shortDescription:
      'Pick 3 Apex Legends to analyze Ranked class perks (Banner Craft, Ring Console, Survey Beacon, Red Bins), ability combos, and 5-pillar squad role coverage.',
    description:
      'Interactive Apex Legends Trio Squad Synergy Builder. Draft any 3 legends across Assault, Skirmisher, Recon, Support, and Controller classes to evaluate S–C tier synergy, macro rotation, zone hold, reset sustain, combo synergies, and missing map perks.',
    badge: '3-Legend Trio · Synergy',
    rating: 4.97,
    reviewsCount: 84,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex team comp builder',
      'apex legends squad synergy',
      'best ranked trio apex legends',
      'apex role coverage planner',
      'apex legend combo calculator'
    ],
    seoTitle: 'Apex Legends Team Comp Builder — Squad Synergy & Class Perks',
    metaDescription:
      'Build your 3-Legend Apex Legends squad and check Ranked class perks, ability combos, rotation vs reset coverage, and overall S–C team synergy grade.',
    h1: 'Apex Legends Team Comp & Synergy Builder',
    canonicalPath: '/tools/apex-legend-team-builder',
    howToGuide: {
      overview:
        'Draft a 3-Legend trio for Ranked or scrims and spot missing banner crafting, ring knowledge, or rotation tools before queuing.',
      steps: [
        {
          title: 'Select 3 Legends Across Your Squad Slots',
          description:
            'Click any of the three squad slots—or load a proven Ranked/ALGS preset comp—and choose legends from Assault, Skirmisher, Recon, Support, or Controller classes.'
        },
        {
          title: 'Check Ranked Map Class Perks',
          description:
            'Verify whether your trio unlocks Support Banner Crafting, Controller Ring Console scans, Recon Survey Beacons, or Assault Red Supply Bins.'
        },
        {
          title: 'Inspect Role Coverage & Combo Warnings',
          description:
            'Review Mobility, Rotation, Sustain, Control, and Intel scores plus automatic ability combo detection and missing-utility alerts.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Trio Synergy Scoring & Ranked Class Coverage Model',
      details:
        '• 5 Squad Pillars: Evaluates Entry Mobility, Team Rotation, Reset Sustain, Zone Control, and Recon Intel using weighted specialist peaks (65% primary + 25% secondary + 10% third).\n• Class Diversity: Mixing 3 distinct legend classes maximizes map utility perks (Banner Crafting, Ring Scan, Enemy Scan, Red Bins) while avoiding duplicate overlap.',
      mathSnippet: 'PillarScore = 0.65×Top + 0.25×Mid + 0.10×Low · Grade = Avg(5 Pillars) + ClassDiversityBonus'
    },
    faqs: [
      {
        question: 'Why is having a Support Legend so important in Apex Legends Ranked?',
        answer:
          'Any Support Legend lets the entire squad craft fallen teammates’ banners at Replicators, drastically reducing negative RP matches after bad mid-game fights.'
      },
      {
        question: 'What is the best balanced 3-legend squad template in Apex?',
        answer:
          'Most high-rank squads pair one Entry/Rotation legend (Bangalore, Pathfinder, Horizon, Valkyrie), one Reset Support (Newcastle, Conduit, Lifeline, Loba), and one Zone Controller or Recon legend (Catalyst, Wattson, Bloodhound, Crypto).'
      },
      {
        question: 'What map perks do Controller and Recon legends unlock?',
        answer:
          'Controller legends scan Ring Consoles to reveal the next Safe Zone ring early plus gain bonus Evo shield armor inside the ring, while Recon legends scan Survey Beacons to ping nearby enemy squads.'
      },
      {
        question: 'Which Apex legends synergize best with Bangalore smoke?',
        answer:
          'Bloodhound, Seer, and Crypto highlight enemies cleanly inside Bangalore smoke while denying enemy aim assist and long-range poke.'
      }
    ],
    proTips: [
      'Avoid picking three legends from the same class—covering at least Support (Banner Crafting) plus either Controller (Ring Console) or Skirmisher (Rotation) dramatically raises Top-5 consistency.',
      'Pair area-denial ultimates like Fuse or Caustic with Horizon’s Black Hole or Ash’s Arc Snare to guarantee squad wipes before third parties arrive.'
    ],
    relatedToolIds: [
      'apex-ranked-points-calculator',
      'apex-weapon-comparison',
      'apex-weapon-ttk-calculator',
      'dota2-draft-simulator',
      'valorant-team-comp-analyzer'
    ]
  },
  {
    id: 'apex-ring-timer',
    slug: 'apex-ring-timer',
    name: 'Apex Legends Ring Timer & Zone Damage Guide',
    gameId: 'apex',
    categoryId: 'timers',
    icon: 'Clock',
    shortDescription:
      'Live Apex Legends Ring countdown timer with Rounds 1–6 wait/close durations, exact Ring DPS per tick, and Syringe/Medkit survival breakpoints.',
    description:
      'Interactive Apex Legends Ring Timer & Zone DPS Helper. Track Wait and Shrink durations across Rounds 1 through 6 with a live Start/Pause countdown timer, exact storm damage per 1.5s tick (2.0 to 25.0 DPS), and automatic Syringe/Medkit heal checks.',
    badge: 'Rounds 1–6 · Ring DPS',
    rating: 4.98,
    reviewsCount: 79,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex ring timer',
      'apex legends zone damage per round',
      'apex ring dps chart',
      'apex storm heal syringe medkit',
      'apex ring close timings'
    ],
    seoTitle: 'Apex Legends Ring Timer — Round Timings, Wait/Close & Zone DPS',
    metaDescription:
      'Check Apex Legends Ring Rounds 1–6 wait and close timings, Ring DPS per round (2–25 DPS), Syringe/Medkit storm heal checks, and a live countdown timer.',
    h1: 'Apex Legends Ring Timer & Zone Damage Guide',
    canonicalPath: '/tools/apex-ring-timer',
    howToGuide: {
      overview:
        'Track pre-shrink hold times, closing speeds, and storm damage across all 6 Apex Legends Ring rounds so your squad rotates before lethal damage spikes.',
      steps: [
        {
          title: 'Select Current Ring Round & Phase',
          description:
            'Click Round 1 through Round 6 and pick either the Pre-Shrink Wait timer or the active Ring Closing timer.'
        },
        {
          title: 'Run the Live Countdown Helper',
          description:
            'Press Start Timer to follow live second-by-second countdowns that automatically advance from Wait → Close → Next Round.'
        },
        {
          title: 'Check Ring DPS & Syringe / Medkit Thresholds',
          description:
            'See exact damage per 1.5s tick, total seconds to survive from 100 HP, and whether you can stick a 5s Syringe or 8s Medkit outside zone.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Ring Tick Damage, DPS & Healing Cast Windows',
      details:
        '• Ring Tick Rate: Apex Legends Ring ticks every 1.5 seconds: Round 1 (3 HP / 2.0 DPS), Round 2 (6 HP / 4.0 DPS), Round 3 (15 HP / 10.0 DPS), Round 4–5 (30 HP / 20.0 DPS), Round 6 (37.5 HP / 25.0 DPS).\n• Healing Margins: Syringes cast in 5.0s (+25 HP), Medkits in 8.0s (+100 HP), and Heat Shields speed up storm heals/revives inside their dome.',
      mathSnippet: 'RingDPS = TickDmg ÷ 1.5s · CastDmg = RingDPS × CastSec · Survive = StartHP > CastDmg'
    },
    faqs: [
      {
        question: 'How much damage does each Ring round deal in Apex Legends?',
        answer:
          'Ring ticks every 1.5 seconds: Round 1 deals 3 HP (2 DPS), Round 2 deals 6 HP (4 DPS), Round 3 deals 15 HP (10 DPS), Rounds 4 and 5 deal 30 HP (20 DPS), and Final Round 6 deals 37.5 HP (25 DPS).'
      },
      {
        question: 'When does Ring 3 kill you or prevent sticking a Medkit?',
        answer:
          'Round 3 deals 10 DPS (15 HP per 1.5s tick), meaning an 8.0-second Medkit costs 80 HP during the cast. If you start casting under ~85 HP without a Heat Shield, you will go down before finishing.'
      },
      {
        question: 'How long are the Wait and Close times for Round 1 and Round 2?',
        answer:
          'Round 1 waits 1:30 (90s) before closing over 3:20 (200s); Round 2 waits 1:30 (90s) and closes over 3:00 (180s), making both rounds very forgiving for early edge rotates.'
      },
      {
        question: 'Do Heat Shields make healing faster in the Apex Ring?',
        answer:
          'Yes. Standing inside an active Heat Shield prevents ring damage temporarily and boosts healing item use and revive speed by 50%, letting players stick Medkits safely in Rounds 3–4.'
      }
    ],
    proTips: [
      'Round 1 (2 DPS) and Round 2 (4 DPS) let you craft banners comfortably outside the zone—Syringes net positive health even without a Heat Shield.',
      'Once Round 3 begins closing (10 DPS), never drop below 85 HP before starting a Medkit without throwing a Heat Shield first.'
    ],
    relatedToolIds: [
      'apex-legend-team-builder',
      'apex-ranked-points-calculator',
      'apex-weapon-ttk-calculator',
      'dota2-roshan-timer',
      'valorant-spike-timer'
    ]
  },
  {
    id: 'apex-evo-shield-calculator',
    slug: 'apex-evo-shield-calculator',
    name: 'Apex Legends Evo Shield & Armor Upgrade Calculator',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription:
      'Calculate damage and Evo points needed per armor tier (White 0, Blue 500, Purple 1,500, Red 3,000) with a live damage tracker and team action adders.',
    description:
      'Interactive Apex Legends Evo Shield Calculator. Enter your in-game damage or track team Evo Harvesters (+350), survey beacon/ring console scans (+200), and knocks (+100) to compute remaining points to Blue (75 HP), Purple (100 HP), and Red Evo (125 HP / 225 EHP).',
    badge: 'Damage · Evo Upgrades',
    rating: 4.98,
    reviewsCount: 104,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex evo shield calculator',
      'damage needed for red armor apex',
      'apex legends evo harvester points',
      'how much damage for purple armor apex',
      'apex shield upgrade tracker'
    ],
    seoTitle: 'Apex Legends Evo Shield Calculator — Damage Needed per Tier & Tracker',
    metaDescription:
      'Track Apex Legends Evo Shield progress and damage needed for Blue (500 pts), Purple (1,500 pts), and Red Evo (3,000 pts) with quick team action buttons.',
    h1: 'Apex Legends Evo Shield & Armor Upgrade Calculator',
    canonicalPath: '/tools/apex-evo-shield-calculator',
    howToGuide: {
      overview:
        'See exactly how much combat damage or team objective points stand between your squad and their next Evo Shield tier and Level 2/3 Legend perks.',
      steps: [
        {
          title: 'Enter Current Damage or Evo Points',
          description:
            'Type your damage dealt directly into the tracker input or click quick Evo tier buttons (White, Blue, Purple, Red) to set a baseline.'
        },
        {
          title: 'Stack Team Actions (Harvesters, Bins & Consoles)',
          description:
            'Use one-click buttons to add team points from Evo Harvesters (+350), Survey/Ring Scans (+200), Enemy Knocks (+100), and Squad Wipes (+150).'
        },
        {
          title: 'Review Remaining Points & Effective HP',
          description:
            'Inspect remaining points to your next tier, total gap to Red Evo (125 Shield / 225 EHP), and perk unlocks across the full upgrade table.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Evo Point Thresholds & Team Objective Math',
      details:
        '• Tier Breakpoints: White starts at 0 pts (50 shield); Blue unlocks at 500 pts (75 shield + Lv 2 perk); Purple at 1,500 pts (100 shield + Lv 3 perk); Red at 3,000 pts (125 shield).\n• Team Evo Sources: 1 Damage dealt = 1 Evo point; Evo Harvester = +350 pts to all squadmates; Ring Console / Survey Beacon = +200 pts; Knocks = +100 pts; Squad Wipe = +150 pts.',
      mathSnippet: 'PointsLeft = max(0, TargetPoints − CurrentPoints) · EHP = 100 + ShieldHP'
    },
    faqs: [
      {
        question: 'How much damage is needed for Blue, Purple, and Red Evo in Apex Legends?',
        answer:
          'In the modern system, Blue Evo requires 500 cumulative points, Purple requires 1,500 cumulative points (+1,000 from Blue), and Red Evo requires 3,000 cumulative points (+1,500 from Purple).'
      },
      {
        question: 'How much health does each Evo Shield give?',
        answer:
          'White Evo provides 50 Shield HP (150 Total EHP), Blue provides 75 Shield HP (175 EHP), Purple provides 100 Shield HP (200 EHP), and Red Evo provides 125 Shield HP (225 EHP).'
      },
      {
        question: 'Do Evo Harvesters give points to the entire squad?',
        answer:
          'Yes. Interacting with an Evo Harvester grants 350 Evo points to every member of your squad instantly, making early-game Harvesters one of the fastest ways to reach Blue armor.'
      },
      {
        question: 'Can you swap into higher armor from dead enemies?',
        answer:
          'In modern Apex Legends, armor is tied directly to your personal legend progression level. Interacting with death boxes pulls Shield Cores to instantly replenish your shield HP, but your maximum shield capacity stays at your personal Evo tier.'
      }
    ],
    proTips: [
      'Hitting two Evo Harvesters (+700 total points) plus one scan console instantly guarantees Blue armor and Level 2 perks for your entire trio without firing a single bullet.',
      'Crossing into Red Evo gives you +25 extra Shield HP (225 total EHP), creating huge duel edges in final rings where every bullet counts.'
    ],
    relatedToolIds: [
      'apex-weapon-ttk-calculator',
      'apex-weapon-comparison',
      'apex-ranked-points-calculator',
      'apex-legend-team-builder',
      'fortnite-weapon-dps-calculator'
    ]
  },
  {
    id: 'apex-superglide-trainer',
    slug: 'apex-superglide-trainer',
    name: 'Apex Legends Superglide Trainer & Timing Tester',
    gameId: 'apex',
    categoryId: 'trainers',
    icon: 'Zap',
    shortDescription:
      'Practice Apex Legends superglide jump+crouch 1-frame input timing with live millisecond gap testing across 60, 120, 144, and 240 FPS windows.',
    description:
      'Interactive Apex Legends Superglide Trainer. Test your physical keyboard jump and crouch timing down to the tenth of a millisecond. Select your target frame rate (60 FPS = 16.7 ms, 144 FPS = 6.9 ms, 240 FPS = 4.2 ms) to measure success rate, average input delta, and frame consistency.',
    badge: '60–240 FPS · Milliseconds',
    rating: 4.99,
    reviewsCount: 142,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex superglide trainer',
      'superglide practice tool apex',
      'superglide timing 144 fps ms',
      'how to superglide apex legends',
      'jump crouch 1 frame trainer'
    ],
    seoTitle: 'Apex Legends Superglide Trainer — 1-Frame Timing Tester (60–240 FPS)',
    metaDescription:
      'Interactive Apex Legends superglide trainer. Test your jump+crouch millisecond timing across 60, 120, 144, and 240 FPS windows with live success rate stats.',
    h1: 'Apex Legends Superglide Trainer & Timing Tester',
    canonicalPath: '/tools/apex-superglide-trainer',
    howToGuide: {
      overview:
        'Train your fingers to press Jump and Crouch within the exact 1-frame window required to superglide off mantles at your monitor’s refresh rate.',
      steps: [
        {
          title: 'Select Your Monitor FPS Window (60 to 240 FPS)',
          description:
            'Pick 60 FPS (16.7 ms window), 120 FPS (8.3 ms), 144 FPS (6.9 ms), or 240 FPS (4.2 ms) to match your in-game framerate cap.'
        },
        {
          title: 'Configure Your Jump & Crouch Keybinds',
          description:
            'Set your keys to match your in-game layout (e.g. Space + C, Space + V, or Space + LeftCtrl) or use the default Space and C.'
        },
        {
          title: 'Press Jump Then Crouch to Test Frame Timing',
          description:
            'Hit your jump key followed by crouch at the exact cadence you mantle; see instant green success feedback or millisecond delta error breakdowns.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends 1-Frame Superglide Physics & Refresh Rate Math',
      details:
        '• 1-Frame Physics Window: In the Source Engine, a superglide triggers when Crouch registers exactly 1 frame after Jump during the mantle peak.\n• Millisecond Windows by FPS: 60 FPS = 16.67 ms; 120 FPS = 8.33 ms; 144 FPS = 6.94 ms; 240 FPS = 4.17 ms.\n• Input Evaluation: Success requires 0 < (t_crouch − t_jump) ≤ FrameDurationMs. Crouching before Jump or >1 frame late cancels the velocity boost.',
      mathSnippet: 'Success = 0 < (t_crouch − t_jump) ≤ (1000 / FPS) · VelocityBoost ≈ 800 u/s'
    },
    faqs: [
      {
        question: 'What is a superglide in Apex Legends?',
        answer:
          'A superglide is an advanced movement technique where you jump and crouch within a 1-frame window at the crest of climbing a ledge, propelling your legend forward at roughly 800 velocity units per second.'
      },
      {
        question: 'Why is supergliding easier at 60 FPS than 144 or 240 FPS?',
        answer:
          'Because lower frame rates have longer frame times: at 60 FPS your 1-frame window is 16.67 milliseconds wide, whereas at 144 FPS it narrows to 6.94 ms and at 240 FPS down to just 4.17 ms.'
      },
      {
        question: 'Should Jump or Crouch come first for a superglide?',
        answer:
          'Jump MUST register first, immediately followed by Crouch on the very next frame. If Crouch registers on the same frame or before Jump, the glide fails.'
      },
      {
        question: 'What keycaps or finger techniques make superglides consistent?',
        answer:
          'Most top players rest their thumb across both the Spacebar and an adjacent bottom-row key (like C or V), tilting the thumb slightly so Space activates a split-millisecond before C.'
      }
    ],
    proTips: [
      'Rest your thumb across both Space and C/V so the joint naturally rolls from Jump to Crouch in one smooth press rather than using two separate fingers.',
      'If you play at 144+ FPS, capping your framerate in autoexec or launch options (e.g. +fps_max 144) prevents frame spikes from altering your muscle memory timing.'
    ],
    relatedToolIds: [
      'apex-sensitivity-converter',
      'apex-evo-shield-calculator',
      'apex-weapon-ttk-calculator',
      'dota2-last-hit-trainer',
      'cs2-launch-options-generator'
    ]
  },
  {
    id: 'apex-random-legend-generator',
    slug: 'apex-random-legend-generator',
    name: 'Apex Legends Random Legend Picker & Challenge Generator',
    gameId: 'apex',
    categoryId: 'generators',
    icon: 'Shuffle',
    shortDescription:
      'Random Apex Legends legend selector with class filtering (Assault, Skirmisher, Recon, Support, Controller) and custom loadout/handicap match challenges.',
    description:
      'Interactive Apex Legends Random Legend Generator. Spin for a random character filtered by class—Assault, Skirmisher, Recon, Support, Controller, or all 26 legends—complete with tactical, passive, and ultimate breakdowns, plus an interactive match challenge generator pairing unique weapon constraints, combat handicaps, and victory goals.',
    badge: 'Randomizer · Challenges',
    rating: 4.97,
    reviewsCount: 91,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex random legend generator',
      'random apex legends picker',
      'apex challenge generator',
      'random legend wheel apex',
      'apex legends roulette'
    ],
    seoTitle: 'Apex Legends Random Legend Picker & Challenge Generator',
    metaDescription:
      'Spin for a random Apex Legends character filtered by class (Assault, Skirmisher, Recon, Support, Controller) with custom weapon and gameplay match challenges.',
    h1: 'Apex Legends Random Legend Picker & Challenge Generator',
    canonicalPath: '/tools/apex-random-legend-generator',
    howToGuide: {
      overview:
        'Break out of your comfort zone or spice up casual sessions by rolling a random legend and optional match challenge constraints.',
      steps: [
        {
          title: 'Filter By Legend Class (or Keep All 26)',
          description:
            'Select All Classes or narrow your spin to Assault, Skirmisher, Recon, Support, or Controller to fill your squad’s needed role.'
        },
        {
          title: 'Roll a Random Legend or Full Challenge',
          description:
            'Click "Roll Legend & Challenge" to pick a character alongside random weapon rules, combat conditions, and victory goals.'
        },
        {
          title: 'Share the Challenge with Your Squad',
          description:
            'Click "Share Challenge" to copy your randomized legend, loadout restrictions, and match milestones directly to Discord or chat.'
        }
      ]
    },
    formulaExplained: {
      title: 'Cryptographic PRNG Legend Selection & Combinatorial Challenges',
      details:
        '• Uniform Legend Distribution: Selected randomly using browser Crypto PRNG across eligible legends filtered by class.\n• Challenge Combinatorics: Combines 26 legends with 8 weapon restrictions, 8 gameplay handicaps, and 6 victory conditions for over 9,900 unique match challenge scenarios.',
      mathSnippet: 'P(Legend) = 1 / EligibleLegends · UniqueChallenges = Legends × Weapons × Rules × Goals'
    },
    faqs: [
      {
        question: 'Can I filter random legends by class like Support or Controller?',
        answer:
          'Yes. Use the class filter buttons to restrict the randomizer to Assault, Skirmisher, Recon, Support, or Controller legends when your team needs a specific class perk.'
      },
      {
        question: 'What kinds of challenges does the Apex Challenge Generator generate?',
        answer:
          'It combines a randomized legend with weapon rules (such as Shotguns & Pistols Only or Energy Only), combat conditions (like Shield Cells Only or White/Blue Armor Max), and win conditions (Top 3 with 5+ kills or 2,000+ damage).'
      },
      {
        question: 'Does this randomizer include all modern Apex Legends characters?',
        answer:
          'Yes. All 26 legends across all five classes—including recent additions like Alter, Conduit, and Ballistic—are included in the roster.'
      },
      {
        question: 'Can I re-roll just the challenge without changing my legend?',
        answer:
          'Yes. Click "Re-roll Challenge Only" to cycle weapon and handicap rules while keeping your selected legend locked.'
      }
    ],
    proTips: [
      'Use the Support filter when solo-queuing Ranked to practice playing essential Banner Crafting legends like Newcastle, Conduit, and Lifeline.',
      'Challenge runs like "Cells Only" or "Pistols Only" build elite cover-peeking discipline and high-percentage hipfire accuracy.'
    ],
    relatedToolIds: [
      'apex-legend-team-builder',
      'apex-weapon-comparison',
      'apex-ranked-points-calculator',
      'dota2-random-hero-generator',
      'lol-champion-picker'
    ]
  },
  {
    id: 'apex-crafting-planner',
    slug: 'apex-crafting-planner',
    name: 'Apex Legends Replicator Crafting Planner',
    gameId: 'apex',
    categoryId: 'planners',
    icon: 'ShoppingBag',
    shortDescription:
      'Plan Apex Legends Replicator crafting loads: calculate total material costs, shortfall or surplus, and canisters (+25) needed to craft.',
    description:
      'Interactive Apex Legends Replicator Crafting Planner. Select items and quantities—Shield Batteries, Medkits, Support Teammate Banners, Mobile Respawn Beacons, Ammo, Purple Mags, and Hop-Ups—and enter your current crafting materials to calculate total cost, remaining shortfall or surplus, craft durations, and canister / station yields required.',
    badge: 'Replicators · Materials',
    rating: 4.98,
    reviewsCount: 88,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex crafting planner',
      'apex replicator material calculator',
      'apex legends craft costs',
      'banner crafting materials apex',
      'apex canister material yield'
    ],
    seoTitle: 'Apex Legends Replicator Crafting Planner — Material Costs & Canister Calculator',
    metaDescription:
      'Calculate Apex Legends Replicator crafting costs, item quantities, shortfall/surplus, and materials/canisters needed for batteries, banners, and gear.',
    h1: 'Apex Legends Replicator Crafting Planner',
    canonicalPath: '/tools/apex-crafting-planner',
    howToGuide: {
      overview:
        'Plan your squad’s Replicator stops in advance so you know exactly how many materials and canisters you need before reaching the station.',
      steps: [
        {
          title: 'Enter Current Crafting Materials on Hand',
          description:
            'Type your current materials balance into the header input (each orange canister in the world grants +25 materials).'
        },
        {
          title: 'Select Items & Quantities to Craft',
          description:
            'Adjust quantities for Shield Batteries, Medkits, Teammate Banners, Mobile Beacons, Ammo, and weapon attachments—or load a preset like Emergency Respawn.'
        },
        {
          title: 'Review Shortfall, Surplus & Canisters Needed',
          description:
            'Check your total material cost, whether you have a surplus or deficit, and the exact count of canisters (+25) or full POI nodes (+75) needed to craft.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Crafting Economy & Canister Yield Math',
      details:
        '• Material Costs: Shield Battery (20 mats), Medkit (20 mats), Teammate Banner (30 mats), Mobile Respawn Beacon (50 mats), Ammo Restock (10 mats), Purple Mag (45 mats), Purple Stock (35 mats), Gold Hop-Up (50 mats), Backpack (75 mats).\n• Canister Yields: Each material canister awards 25 materials. A standard POI node contains 3 canisters (75 total materials).',
      mathSnippet: 'TotalCost = Σ (ItemCost × Qty) · Shortfall = max(0, TotalCost − CurrentMats) · Canisters = ceil(Shortfall / 25)'
    },
    faqs: [
      {
        question: 'How many crafting materials do you get from a canister in Apex Legends?',
        answer:
          'Each material canister in Apex Legends awards 25 crafting materials to every player in the squad who collects it. A standard replicator station area typically features 3 canisters, yielding 75 total materials.'
      },
      {
        question: 'How many materials are needed to craft Teammate Banners?',
        answer:
          'Crafting teammate banners costs 30 crafting materials and requires at least one Support class legend on the squad. Crafting recovers both expired banners in a single 5-second interaction.'
      },
      {
        question: 'How much does a Mobile Respawn Beacon or Shield Battery cost?',
        answer:
          'A Mobile Respawn Beacon costs 50 materials, while an individual Shield Battery or Medkit costs 20 materials (or 35 materials for a double battery bundle).'
      },
      {
        question: 'Does everyone on the squad share crafting materials?',
        answer:
          'When one player collects a material canister (+25), that 25 materials is credited to all three teammates. However, spending materials at a Replicator is individual.'
      }
    ],
    proTips: [
      'If you need to craft banners (30 mats) and a Mobile Respawn Beacon (50 mats) for a full team reset, you need exactly 80 materials—which requires 4 canisters (2 POI stops or 1 full station plus 1 bin).',
      'In early ring rotations, always collect canisters near Replicators even if you do not plan to craft immediately; 100 banked materials guarantees battery and ammo resets later in the match.'
    ],
    relatedToolIds: [
      'apex-evo-shield-calculator',
      'apex-ranked-points-calculator',
      'apex-legend-team-builder',
      'apex-ring-timer',
      'cs2-economy-planner'
    ]
  },
  {
    id: 'apex-rank-distribution',
    slug: 'apex-rank-distribution',
    name: 'Apex Legends Rank Distribution & Percentile Calculator',
    gameId: 'apex',
    categoryId: 'calculators',
    icon: 'BarChart3',
    shortDescription:
      'Calculate your exact Apex Legends player percentile, tier population distribution, and RP required to reach the next rank tier.',
    description:
      'Interactive Apex Legends Rank Distribution & Percentile Calculator. Select your current competitive rank (Rookie through Apex Predator) and division, or input your exact Ranked Points (RP) to calculate your worldwide player percentile, cumulative share above/below, and the exact RP gap to reach the next division or tier.',
    badge: 'Percentile · RP Tier Chart',
    rating: 4.98,
    reviewsCount: 94,
    userCount: 'Apex Hub',
    featured: true,
    tags: [
      'apex rank distribution',
      'apex legends rank percentile calculator',
      'apex rp distribution season 20',
      'apex predator cutoff',
      'apex diamond percentile',
      'apex ranked tier list'
    ],
    seoTitle: 'Apex Legends Rank Distribution & Percentile Calculator — Season 20+ RP Tier Chart',
    metaDescription:
      'Calculate your Apex Legends ranked percentile, global player distribution by tier and division, cumulative share above/below, and RP needed to climb.',
    h1: 'Apex Legends Rank Distribution & Percentile Calculator',
    canonicalPath: '/tools/apex-rank-distribution',
    howToGuide: {
      overview:
        'Benchmark your competitive standing against the global player base, calculate your exact percentile bracket, and track RP needed to rank up.',
      steps: [
        {
          title: 'Select Your Current Rank Tier & Division',
          description:
            'Click on any rank tier (Rookie through Apex Predator) and pick your exact division (IV, III, II, or I) to populate standard bracket values.'
        },
        {
          title: 'Or Enter Exact Ranked Points (RP)',
          description:
            'Input your exact RP balance from your in-game lobby. The tool dynamically resolves your division sub-progress and calculates fractional percentile standing.'
        },
        {
          title: 'Analyze Your Player Bracket Percentile',
          description:
            'Review the Top X% percentile readout to see how your rank compares against the worldwide active player base, including cumulative share above and below.'
        },
        {
          title: 'Track Next Tier RP Gap & Estimated Matches',
          description:
            'Check the required RP needed to reach both the next division and next major tier, with match estimates based on standard net RP gains.'
        }
      ]
    },
    formulaExplained: {
      title: 'Apex Legends Ranked Distribution & Percentile Formula',
      details:
        'Percentile = Sum(Population % of All Subordinate Divisions) + [Division Population % * ((Current RP - Division Min RP) / Division RP Span)]. Cumulative Share Above (Top %) = 100% - Percentile. RP to Next Tier = Max(0, Next Tier Min RP - Current RP).'
    },
    faqs: [
      {
        question: 'What percentage of players are in Platinum and Diamond?',
        answer:
          'Across modern seasons, Platinum accounts for approximately 18.4% of the ranked population (with Platinum IV holding ~7.9% alone). Diamond represents approximately 6.4% of the player base, placing Diamond IV players in the top 7.8% worldwide.'
      },
      {
        question: 'How is Apex Predator determined versus Master?',
        answer:
          'Master rank begins at 18,000 RP. Apex Predator is reserved exclusively for the top 750 players per platform who exceed the Master threshold. The RP floor for Predator fluctuates dynamically throughout the split as top players continue gaining points.'
      },
      {
        question: 'How do entry costs affect rank distribution?',
        answer:
          'Starting in Bronze (-20 RP) up to Master/Predator (-100 RP), match entry costs create natural filters. Players with negative net RP per game stagnate at division floors (e.g. Gold IV or Platinum IV), causing large population spikes at the base of each tier.'
      },
      {
        question: 'Does this distribution apply to both PC and console?',
        answer:
          'Yes, global ranked populations reflect pooled distribution across PC, PlayStation, and Xbox competitive servers, with minor variance during mid-split resets.'
      }
    ],
    proTips: [
      'Platinum IV is the most congested tier transition in Apex Legends; reaching Platinum III quickly separates you from the bottom 60% of players into the top 18%.',
      'Focus on placement consistency over early hot drops: placing top 5 with 3-4 kills yields +70 to +110 net RP even against higher entry fees, speeding up division climbs.'
    ],
    relatedToolIds: [
      'apex-ranked-points-calculator',
      'apex-weapon-ttk-calculator',
      'apex-evo-shield-calculator',
      'apex-legend-team-builder',
      'apex-crafting-planner'
    ]
  }
];

