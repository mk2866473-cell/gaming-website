/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ToolItem, GameInfo } from './types';

export const EXTRA_GAMES: GameInfo[] = [
  {
    id: 'genshin',
    slug: 'genshin',
    name: 'Genshin Impact',
    shortName: 'Genshin',
    tagline: 'Wish pity, resin timer, artifact CV & ascension planners',
    description: 'Verified theorycrafting calculators for Genshin Impact travelers: 90-hard / 74-soft wish pity odds, 200 resin cap timers, artifact Crit Value (CV) roll scoring, and talent mora budgets.',
    color: 'from-cyan-950/60 to-zinc-950',
    borderColor: 'border-cyan-500/30',
    accentColor: 'text-cyan-400',
    icon: 'Compass',
    badge: '12 Tools Available'
  },
  {
    id: 'fps',
    slug: 'fps',
    name: 'FPS & Aim Esports',
    shortName: 'FPS & Aim',
    tagline: 'Universal mouse sensitivity, eDPI, FOV & reaction benchmarks',
    description: 'Esports tournament utilities: 1:1 mouse sensitivity conversion across 15+ titles, eDPI rankings, crosshair code generators, headshot percentage analytics, and millisecond reaction benchmarks.',
    color: 'from-violet-950/60 to-zinc-950',
    borderColor: 'border-violet-500/30',
    accentColor: 'text-violet-400',
    icon: 'Crosshair',
    badge: '15 Tools Available'
  }
];

export const EXTRA_TOOLS: ToolItem[] = [
  // ================= GENSHIN IMPACT (10 TOOLS) =================
  {
    id: 'genshin-pity-calculator',
    slug: 'genshin-pity-calculator',
    name: 'Genshin Impact Wish & Pity Calculator',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Calculate 5-star wish pull odds, soft pity threshold (74+), and Primogems needed.',
    description: 'Plan your Character Event Banner pulls in Genshin Impact before spending Primogems. Enter your current pity since the last 5-star (0–89), your saved Intertwined Fates or wish budget, and whether your next 5-star is on a 50/50 coin flip or guaranteed featured. The calculator computes pulls remaining to soft pity (pull 74) and hard pity (pull 90), the Primogem shortfall needed to reach a worst-case featured guarantee, and your cumulative 5-star drop probability across your saved wishes.',
    badge: 'Patch 5.x',
    rating: 4.96,
    reviewsCount: 312,
    userCount: '19.4K',
    featured: true,
    tags: ['genshin', 'pity', 'wishes', 'primogems', 'fates', '5-star'],
    seoTitle: 'Genshin Impact Wish Pity Calculator – 50/50 & Primogem Odds',
    metaDescription: 'Calculate exact Primogem and Fate requirements for Genshin 5-star characters. Accounts for soft pity (pull 74) and 50/50 guarantee.',
    h1: 'Genshin Impact Wish & Pity Calculator',
    canonicalPath: '/tools/genshin-pity-calculator',
    howToGuide: {
      overview: 'Enter your wish history pity count, saved pulls, and 50/50 guarantee status to see soft pity distance, cumulative 5-star odds, and worst-case Primogem requirements.',
      steps: [
        { title: 'Current Pity (0–89)', description: 'Count wishes made on Character Event Banners since your most recent 5-star drop.' },
        { title: 'Saved Wishes / Fates', description: 'Enter the number of pulls you plan to spend from stored Intertwined Fates and Primogems.' },
        { title: '50/50 vs. Guaranteed Toggle', description: 'Select Guaranteed Featured if your last Character Event 5-star was a standard character, or 50/50 Coin Flip otherwise.' }
      ]
    },
    formulaExplained: {
      title: 'Soft Pity Curve & Survival Probability',
      details: 'On Character Event Banners, each wish from pull 1 through 73 carries a flat 0.6% chance of dropping a 5-star. Starting at pull 74 (soft pity), the single-pull probability jumps by +6.0% per wish until pull 90 guarantees a 5-star at 100%. Cumulative probability across upcoming pulls multiplies the chance of missing on each wish and subtracts that survival product from 100%, while worst-case Primogem budget multiplies remaining pulls to a featured guarantee by 160.',
      mathSnippet: 'P(n < 74) = 0.006; P(74 ≤ n ≤ 89) = 0.006 + 0.06 × (n − 73); P(90) = 1.0'
    },
    faqs: [
      {
        question: 'When does soft pity begin on Genshin Character Event Banners?',
        answer: 'Soft pity starts on pull 74, where the 5-star rate rises from 0.6% to 6.6% and climbs by 6% on every subsequent wish until hard pity at pull 90.'
      },
      {
        question: 'Why does my worst-case featured guarantee jump by 90 pulls on 50/50?',
        answer: 'If your next 5-star is not guaranteed, you could lose the 50/50 coin flip at pull 90 and receive a standard character, requiring up to 90 additional pulls for the featured unit.'
      },
      {
        question: 'Do already-spent pulls count toward the saved-fates drop chance?',
        answer: 'No. Your cumulative 5-star probability only multiplies the single-pull odds over your upcoming wishes from current pity + 1 up to hard pity.'
      },
      {
        question: 'Does pity carry over across patches and dual event banners?',
        answer: 'Yes. Pity count and your 50/50 guarantee state carry over indefinitely across all Character Event Wish-1 and Wish-2 banners.'
      }
    ],
    proTips: ['Most 5-star drops land between pulls 75 and 81 because soft pity compounds rapidly after pull 74.'],
    relatedToolIds: ['genshin-resin-calculator', 'genshin-artifact-cv-calculator']
  },
  {
    id: 'genshin-resin-calculator',
    slug: 'genshin-resin-calculator',
    name: 'Genshin Impact Resin Refill & Cap Timer',
    gameId: 'genshin',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription: 'Track Original Resin replenishment (1 per 8 min) up to the 200 cap with exact refill time.',
    description: 'Schedule domain runs and prevent overcapping Original Resin in Genshin Impact. Enter your current Original Resin (0–200) and a target threshold—such as 40 for a world boss, 160 for four Condensed Resin, or 200 for the full cap—to calculate the exact waiting time, local completion clock time, Condensed Resin currently craftable, and daily 180-Resin generation pace.',
    badge: 'Cap 200',
    rating: 4.93,
    reviewsCount: 240,
    userCount: '14.2K',
    tags: ['genshin', 'resin', 'condensed resin', 'timer', 'farming'],
    seoTitle: 'Genshin Resin Calculator – 200 Cap Refill Timer & Schedule',
    metaDescription: 'Accurate Genshin Impact resin recovery timer. Calculates time to cap at 200 resin and optimal condensed crafting.',
    h1: 'Genshin Impact Resin Refill & Cap Timer',
    canonicalPath: '/tools/genshin-resin-calculator',
    howToGuide: {
      overview: 'Enter your current Original Resin and desired target amount (up to the 200 cap) to see wait duration and refill clock time.',
      steps: [
        { title: 'Current Original Resin', description: 'Enter the amount shown on your map right now (0–200).' },
        { title: 'Target Resin Goal', description: 'Set 40 for a boss claim, 160 for four Condensed Resin, or 200 to check full-cap timing.' },
        { title: 'Check Condensed Capacity', description: 'Review how many Condensed Resin (40 Original Resin each) you can immediately craft before logging off.' }
      ]
    },
    formulaExplained: {
      title: 'Fixed 8-Minute Resin Regeneration',
      details: 'Original Resin restores at a flat rate of 1 point every 8 minutes, which produces 7.5 Resin per hour or 180 Resin every 24 hours. Subtracting your current count from your target goal and multiplying by 8 gives total minutes remaining, which the calculator splits into hours, minutes, and your local completion time.',
      mathSnippet: 'MinutesRemaining = (TargetResin − CurrentResin) × 8'
    },
    faqs: [
      {
        question: 'How long does it take to refill from 0 to the 200 Original Resin cap?',
        answer: 'Going from 0 to 200 Resin requires 1,600 minutes, which equals exactly 26 hours and 40 minutes at 1 Resin per 8 minutes.'
      },
      {
        question: 'How much Original Resin do you regenerate naturally in 24 hours?',
        answer: 'Because 1,440 minutes divided by 8 minutes equals 180, your account recovers 180 Original Resin per real-world day.'
      },
      {
        question: 'When should I craft Condensed Resin instead of waiting for the 200 cap?',
        answer: 'Whenever you have at least 40 Original Resin and plan to farm Artifact or Talent Domains later, crafting Condensed Resin (up to 5 held at once) stops regeneration waste before capping.'
      },
      {
        question: 'Does the 8-minute timer reset when you use Fragile or Transient Resin?',
        answer: 'Adding Fragile (+60) or Transient (+60) Resin can push your total above 200 temporarily, pausing natural 8-minute regeneration until you spend back below 200.'
      }
    ],
    proTips: ['Spending 160–180 Resin once per day keeps you safely below the 200-cap window while leaving time buffer between sessions.'],
    relatedToolIds: ['genshin-pity-calculator', 'genshin-artifact-cv-calculator']
  },
  {
    id: 'genshin-artifact-cv-calculator',
    slug: 'genshin-artifact-cv-calculator',
    name: 'Genshin Artifact Crit Value (CV) Calculator',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Calculate Crit Value (CV) for artifacts: Crit Rate × 2 + Crit DMG with tier grading.',
    description: 'Score any level +20 Genshin Impact artifact piece by its substat Crit Value (CV). Enter the artifact’s Crit Rate % and Crit DMG % substats to compute total CV, inspect each substat’s individual point contribution, and classify the piece from Decent Roll (C-Tier) up to Mythic God Roll (SSS-Tier at 50+ CV) when deciding which Flower, Feather, Sands, or Goblet deserves investment.',
    badge: 'Theorycrafting',
    rating: 4.98,
    reviewsCount: 480,
    userCount: '28.1K',
    featured: true,
    tags: ['genshin', 'artifacts', 'crit value', 'cv', 'theorycraft'],
    seoTitle: 'Genshin Artifact CV Calculator – Crit Value & Roll Quality Score',
    metaDescription: 'Calculate Crit Value (CV = CR*2 + CD) for Genshin Impact artifacts. Identifies god-roll artifacts with verified substat grading.',
    h1: 'Genshin Artifact Crit Value (CV) Calculator',
    canonicalPath: '/tools/genshin-artifact-cv-calculator',
    howToGuide: {
      overview: 'Input your artifact’s Crit Rate % and Crit DMG % substats to compute total Crit Value and its tier grade.',
      steps: [
        { title: 'Crit Rate % Substat', description: 'Enter the Crit Rate percentage rolled on the substat lines (omit Circlet main stat).' },
        { title: 'Crit DMG % Substat', description: 'Enter the Crit DMG percentage substat rolled on the piece (omit Circlet main stat).' },
        { title: 'Evaluate Tier Grade', description: 'Check whether the piece reaches A (20+), S (30+), SS (40+), or SSS (50+ CV).' }
      ]
    },
    formulaExplained: {
      title: 'Crit Value Weighting Standard',
      details: 'Because 5-star artifact substat rolls grant exactly twice as much Crit DMG (5.4%–7.8% per roll) as Crit Rate (2.7%–3.9% per roll), Crit Value equalizes both stats by doubling Crit Rate and adding Crit DMG. Total CV grades pieces into C (<20), A (20–29.9), S (30–39.9), SS (40–49.9), and SSS (50+).',
      mathSnippet: 'CV = (CritRate% × 2) + CritDMG%'
    },
    faqs: [
      {
        question: 'Should I include a Crit Circlet’s 31.1% or 62.2% main stat in Crit Value?',
        answer: 'No. Substat CV compares pieces on equal footing by counting only substats; a 31.1% Crit Rate Circlet with a 21.0% Crit DMG substat is scored as 21.0 substat CV (plus 62.2 CV from its main stat if counting total piece value).'
      },
      {
        question: 'What Crit Value thresholds define S, SS, and SSS artifacts?',
        answer: 'Pieces score C-Tier below 20 CV, A-Tier at 20–29.9 CV, S-Tier at 30–39.9 CV, SS-Tier (God Roll) at 40–49.9 CV, and SSS-Tier (Mythic God Roll) at 50+ CV.'
      },
      {
        question: 'Why does Crit Value double Crit Rate before adding Crit DMG?',
        answer: 'In Genshin’s roll tables, a max Crit Rate substat upgrade is 3.9% while a max Crit DMG upgrade is 7.8%—an exact 1:2 ratio reflected in the (CR × 2) + CD formula.'
      },
      {
        question: 'When is a lower-CV artifact still better than a higher-CV piece?',
        answer: 'If a DPS needs Energy Recharge to burst on cooldown or Elemental Mastery for reactions, useful ATK%, HP%, EM, or ER rolls can outvalue pure Crit substats.'
      }
    ],
    proTips: ['Expect 30–35 CV on good Flowers and Feathers first, since Sands, Goblets, and Circlets have rarer main stats.'],
    relatedToolIds: ['genshin-pity-calculator', 'genshin-damage-calculator']
  },
  {
    id: 'genshin-damage-calculator',
    slug: 'genshin-damage-calculator',
    name: 'Genshin Impact Damage & Defense Multiplier',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Calculate skill damage with ATK scaling, Crit DMG, enemy defense reduction, and elemental RES.',
    description: 'Simulate exact per-hit combat numbers in Genshin Impact before swapping weapons, Goblets, or team buffers. Enter Total ATK, Talent %, Flat DMG Bonus (such as Shenhe or Yun Jin buffs), Elemental/Physical DMG Bonus %, CRIT Rate, CRIT DMG, Character and Enemy Levels, DEF Reduction/Ignore, Enemy RES, and optional Vaporize/Melt with Elemental Mastery to inspect Non-Crit, Crit, and Average outgoing damage.',
    rating: 4.91,
    reviewsCount: 189,
    userCount: '11.8K',
    tags: ['genshin', 'damage', 'defense', 'res shred', 'atk'],
    seoTitle: 'Genshin Impact Damage Calculator – Skill Multipliers & DEF Shred',
    metaDescription: 'Accurate Genshin Impact damage formula calculator. Calculates outbound attack numbers against enemy level and resistances.',
    h1: 'Genshin Impact Damage & Defense Multiplier',
    canonicalPath: '/tools/genshin-damage-calculator',
    howToGuide: {
      overview: 'Configure your character’s offensive stats, enemy level/defenses, and optional Vaporize or Melt reaction to inspect the full six-step damage equation.',
      steps: [
        { title: 'Offensive Stats & Flat Buffs', description: 'Enter Total ATK, Talent %, any Flat DMG Bonus, DMG Bonus %, CRIT Rate %, and CRIT DMG %.' },
        { title: 'Enemy DEF & Piecewise RES', description: 'Set Character Level, Enemy Level, DEF Reduction/Ignore % (like Lisa A4 or Raiden C2), and Enemy RES %.' },
        { title: 'Amplifying Reaction & EM', description: 'Optionally pick Vaporize (1.5×/2.0×) or Melt (1.5×/2.0×) and enter Elemental Mastery to compare hits.' }
      ]
    },
    formulaExplained: {
      title: 'Full Outbound Combat Damage Equation',
      details: 'Final damage starts with Base DMG = (Total ATK × Talent%) + Flat DMG Bonus, then multiplies by (1 + DMG Bonus%), the level-based Enemy DEF multiplier, the three-branch Enemy RES multiplier (1 − RES/2 below 0%, 1 − RES up to 75%, or 1 / (1 + 4×RES) at 75%+), any Vaporize/Melt EM multiplier, and finally Crit (1 + CD%) or Average Crit (1 + CR% × CD%).',
      mathSnippet: 'DMG = Base × (1 + DMG%) × [(CharLv+100) / ((CharLv+100) + (EnemyLv+100)(1−DefRed)(1−DefIgn))] × ResMult × RxnMult × CritMult'
    },
    faqs: [
      {
        question: 'How does Genshin’s Enemy RES formula behave below 0% and above 75%?',
        answer: 'Between 0% and 75% RES, the multiplier is 1 − RES. Shredding RES below 0% halves effectiveness to 1 − RES/2 (so -20% RES gives 1.10×), while 75%+ RES uses 1 / (1 + 4 × RES).'
      },
      {
        question: 'What is the difference between DEF Reduction and DEF Ignore?',
        answer: 'Both reduce the enemy’s effective defense term multiplicatively via (1 − DEF Reduction%) × (1 − DEF Ignore%) rather than adding linearly, and they stack with each other.'
      },
      {
        question: 'Where do Flat DMG Bonus buffs like Shenhe or Aggravate fit in?',
        answer: 'Flat DMG Bonus is added directly to (Total ATK × Talent%) before DMG Bonus %, CRIT, Enemy DEF, Enemy RES, and amplifying reaction multipliers apply.'
      },
      {
        question: 'How does the calculator compute Average Damage?',
        answer: 'Average Damage scales non-crit damage by Expected CRIT Multiplier = 1 + (CRIT Rate% × CRIT DMG%), assuming a 1:2 Crit ratio balance.'
      }
    ],
    proTips: ['If an enemy starts at 10% RES, Viridescent Venerer (-40% RES) drops it to -30%, giving a 1.15× multiplier—a 27.8% real damage gain over 0.90×.'],
    relatedToolIds: ['genshin-artifact-cv-calculator', 'genshin-elemental-reaction-calculator']
  },
  {
    id: 'genshin-elemental-reaction-calculator',
    slug: 'genshin-elemental-reaction-calculator',
    name: 'Genshin Elemental Reaction Multiplier Calculator',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Flame',
    shortDescription: 'Calculate Vaporize, Melt, Aggravate, Spread, Hyperbloom, and Swirl damage multipliers with EM.',
    description: 'Compare all 15 Genshin Impact elemental reactions across Transformative (Hyperbloom, Burgeon, Bloom, Overloaded, Swirl, Electro-Charged, Superconduct, Shatter, Burning), Catalyze Additive (Aggravate, Spread), and Amplifying (Forward/Reverse Vaporize and Melt) formulas. Enter your trigger character’s Level (1–90), Elemental Mastery, Reaction DMG Bonus %, Enemy RES %, and optional triggering hit damage to inspect exact EM curves and level scaling.',
    rating: 4.95,
    reviewsCount: 220,
    userCount: '13.6K',
    tags: ['genshin', 'elemental reaction', 'melt', 'vaporize', 'hyperbloom', 'em'],
    seoTitle: 'Genshin Elemental Reaction Calculator – Vaporize, Melt & Hyperbloom',
    metaDescription: 'Calculate exact damage bonuses for Genshin Impact elemental reactions including Forward/Reverse Melt and Hyperbloom from EM.',
    h1: 'Genshin Elemental Reaction Multiplier Calculator',
    canonicalPath: '/tools/genshin-elemental-reaction-calculator',
    howToGuide: {
      overview: 'Choose a reaction family and specific trigger, then adjust Level (1–90), Elemental Mastery, artifact/set Reaction Bonus %, and Enemy RES %.',
      steps: [
        { title: 'Pick Reaction Family & Trigger', description: 'Select Transformative (9), Catalyze (Aggravate/Spread), or Amplifying (Vaporize/Melt).' },
        { title: 'Set Trigger Level & EM', description: 'Level strongly scales Transformative/Catalyze reactions (Lv 80 = 1077.44 vs Lv 90 = 1446.85), while EM feeds each family’s curve.' },
        { title: 'Add Reaction Bonus & Enemy RES', description: 'Include set bonuses (like 4pc Crimson Witch or Flower of Paradise Lost) and Enemy RES (such as Deepwood Memories -30%).' }
      ]
    },
    formulaExplained: {
      title: 'Three Genshin Reaction Scaling Families',
      details: 'Transformative reactions multiply the reaction base (e.g., 3.0× Hyperbloom) by the exact character Level Base DMG (1446.85 at Lv 90), (1 + 16×EM/(EM+2000) + Bonus%), and piecewise Enemy RES—ignoring ATK, DEF, and Crit. Catalyze reactions add a flat Base DMG bonus using (5×EM)/(EM+1200) before Crit and DMG%, while Amplifying reactions multiply the triggering hit using (2.78×EM)/(EM+1400).',
      mathSnippet: 'Trans = BaseMult × LvBase × (1 + 16·EM/(EM+2000) + Bonus) × RES | Amp = Hit × Base × (1 + 2.78·EM/(EM+1400) + Bonus)'
    },
    faqs: [
      {
        question: 'Why does leveling from 80 to 90 boost Hyperbloom and Swirl so much?',
        answer: 'Genshin’s exact Level Base Damage rises from 1,077.44 at Level 80 to 1,446.85 at Level 90—a +34.3% base increase before EM or Enemy RES even apply.'
      },
      {
        question: 'How do Aggravate and Spread differ from Hyperbloom in how they scale?',
        answer: 'Hyperbloom is Transformative (ignores ATK, DMG%, and Crit), whereas Aggravate (1.15×) and Spread (1.25×) add flat Base DMG that then gets multiplied by your character’s DMG Bonus %, Crit, and Enemy DEF/RES.'
      },
      {
        question: 'What is the difference between 1.5× Reverse and 2.0× Forward Vaporize/Melt?',
        answer: 'Pyro on Hydro (Vaporize) and Cryo on Pyro (Melt) are 1.5× Reverse reactions; Hydro on Pyro and Pyro on Cryo are 2.0× Forward reactions that consume more elemental gauge.'
      },
      {
        question: 'Does Elemental Mastery have a hard cap for reactions?',
        answer: 'No hard cap exists, but diminishing returns apply to every family: for Transformative reactions, 0→200 EM adds +145.5% while 500→1000 EM adds +213.3% total bonus spread across 500 EM.'
      }
    ],
    proTips: ['Always level Hyperbloom, Burgeon, Nilou Bloom, and Anemo Swirl triggers to 90 and equip 4pc Deepwood Memories on a teammate for Dendro cores.'],
    relatedToolIds: ['genshin-damage-calculator', 'genshin-pity-calculator']
  },
  {
    id: 'genshin-ascension-calculator',
    slug: 'genshin-ascension-calculator',
    name: 'Genshin Character Ascension & Mora Planner',
    gameId: 'genshin',
    categoryId: 'planners',
    icon: 'Layers',
    shortDescription: 'Calculate Hero\'s Wit EXP books, regional specialties, world boss gems, and Mora to level 90.',
    description: 'Plan every material needed to raise a Genshin Impact character between any two Ascension Phases from Phase 0 (Lv. 1–20) through Phase 6 (Lv. 80–90). Select your starting and target phases plus character Element to tally exact Ascension Mora, World Boss drops, Local Specialties, Elemental Gems by rarity, Enemy Drops, total Character EXP, Hero’s Wit books (20,000 EXP each), and leveling Mora.',
    rating: 4.89,
    reviewsCount: 165,
    userCount: '10.5K',
    tags: ['genshin', 'ascension', 'mora', 'heros wit', 'level 90'],
    seoTitle: 'Genshin Character Ascension Calculator – Mora & Hero\'s Wit',
    metaDescription: 'Plan character leveling from 1 to 90 with exact Hero\'s Wit, Ascension gemstones, and Mora requirements.',
    h1: 'Genshin Character Ascension & Mora Planner',
    canonicalPath: '/tools/genshin-ascension-calculator',
    howToGuide: {
      overview: 'Pick your character’s current Ascension Phase (0–6) and target Phase to calculate remaining materials, EXP books, and Mora.',
      steps: [
        { title: 'Current & Target Phase', description: 'Select where your character sits today (e.g., Phase 4 Lv. 60–70) and your goal (Phase 5 or Phase 6).' },
        { title: 'Character Element', description: 'Choose Pyro, Hydro, Electro, Cryo, Anemo, Geo, or Dendro to label the correct Elemental Gem family.' },
        { title: 'Check Gems & Hero’s Wit', description: 'Compare Sliver-equivalent gem craft value and separate Ascension Mora vs. Leveling Mora.' }
      ]
    },
    formulaExplained: {
      title: 'Per-Phase Ascension & Leveling Cost Summing',
      details: 'Each phase unlocked between Current Phase + 1 and Target Phase adds fixed Ascension fees (totaling 420,000 Mora across Phases 1–6), 168 Local Specialties, 46 Boss Materials, Elemental Gems (1 Sliver, 9 Fragments, 9 Chunks, 6 Gemstones = 271 Sliver equivalents), Enemy Drops, and per-phase EXP. Leveling from 1 to 90 totals 8,362,650 EXP (~419 Hero’s Wit) and 1,672,530 leveling Mora at 1 Mora per 5 EXP.',
      mathSnippet: 'LevelingMora = TotalEXP ÷ 5 | HeroWit = ceil(TotalEXP ÷ 20,000) | CombinedMora = AscensionMora + LevelingMora'
    },
    faqs: [
      {
        question: 'Do 4-star and 5-star characters have different Ascension material counts?',
        answer: 'No. Every playable 4-star and 5-star character uses identical Ascension Phase Mora, Local Specialty, World Boss, Gem, Enemy Drop, and EXP quantities (only the Traveler uses Brilliant Diamond gems).'
      },
      {
        question: 'How expensive is Phase 6 (Lv. 80–90) compared to Levels 1–80?',
        answer: 'Phase 6 alone demands 3,423,125 EXP (172 Hero’s Wit) and 684,625 leveling Mora—roughly 41% of the entire 1-to-90 EXP investment.'
      },
      {
        question: 'Which characters actually need Level 90 vs. stopping at 80/90?',
        answer: 'Always take Transformative/Catalyze triggers (Hyperbloom, Burgeon, Swirl, Aggravate/Spread) and HP- or DEF-scaling carries to 90, while pure ATK scalers can pause at Level 80 Ascended.'
      },
      {
        question: 'How does the Sliver-equivalent gem craft value work?',
        answer: 'Because 3 gems craft into 1 of the next rarity tier, 1 Fragment = 3 Slivers, 1 Chunk = 9 Slivers, and 1 Gemstone = 27 Slivers, letting you sum your inventory via alchemy conversion.'
      }
    ],
    proTips: ['Pre-farming from Phase 0 to 5 (Lv. 80) takes only 121 Hero’s Wit if you pause before the steep 80→90 push.'],
    relatedToolIds: ['genshin-talent-calculator', 'genshin-resin-calculator']
  },
  {
    id: 'genshin-talent-calculator',
    slug: 'genshin-talent-calculator',
    name: 'Genshin Impact Talent Material & Crown Calculator',
    gameId: 'genshin',
    categoryId: 'planners',
    icon: 'Award',
    shortDescription: 'Calculate Talent Books (Teaching/Guide/Philosophies), weekly boss drops, and Crowns to Level 10.',
    description: 'Budget exact Talent Books, Enemy Materials, Weekly Boss Drops, Crowns of Insight, and Mora for one, two, or all three Genshin Impact character talents between any Levels 1 and 10. Whether raising Skill and Burst to Level 9 or triple-crowning a favorite carry, the planner sums every tier step-by-step and reports total Teachings-equivalent craft value for Domain farming.',
    rating: 4.92,
    reviewsCount: 178,
    userCount: '11.2K',
    tags: ['genshin', 'talents', 'crown of insight', 'books', 'materials'],
    seoTitle: 'Genshin Talent Material Calculator – Talent Books & Crown Planner',
    metaDescription: 'Calculate talent book, weekly boss drops, and Mora costs for triple-crowning characters in Genshin Impact.',
    h1: 'Genshin Impact Talent Material & Crown Calculator',
    canonicalPath: '/tools/genshin-talent-calculator',
    howToGuide: {
      overview: 'Choose how many talents you are leveling (1, 2, or 3) along with your Current and Target Levels (1–10) to inspect your shopping list.',
      steps: [
        { title: 'Number of Talents (1–3)', description: 'Pick 1 Talent for a single priority skill, 2 Talents for Skill + Burst supports, or 3 Talents for a full-kit carry.' },
        { title: 'Current & Target Level', description: 'Select starting level and target milestone (Lv. 6, 8, 9, or 10) or tap a Quick Preset.' },
        { title: 'Check Weekly Boss & Books', description: 'Track Teachings/Guide/Philosophies counts, Weekly Boss drops (needed from Lv. 7+), and Crowns (needed at Lv. 10).' }
      ]
    },
    formulaExplained: {
      title: 'Per-Level Talent Summing & Book Craft Value',
      details: 'The calculator sums Genshin’s fixed upgrade table from Current Level + 1 through Target Level and multiplies every resource by your selected Talent count (1–3). Going 1→10 on one talent costs 1,652,500 Mora, 3 Teachings, 21 Guides, 38 Philosophies, 6/22/31 Enemy Drops, 6 Weekly Boss Drops, and 1 Crown; Teachings-equivalent equals Teachings + 3×Guide + 9×Philosophies.',
      mathSnippet: 'TotalCost = TalentCount × Sum(Level = Current+1 .. Target) | TeachingsEq = T + 3G + 9P'
    },
    faqs: [
      {
        question: 'At what talent levels do Weekly Boss drops and Crowns of Insight become required?',
        answer: 'Talent Levels 7, 8, 9, and 10 require Weekly Boss drops (1, 1, 2, and 2—6 total per talent), while only the Level 9→10 jump consumes 1 Crown of Insight.'
      },
      {
        question: 'How much Mora and how many books are saved by stopping at Level 9 instead of crowning?',
        answer: 'Level 9→10 alone costs 700,000 Mora, 16 Philosophies, 12 Rare enemy drops, 2 Weekly Boss materials, and 1 Crown per talent—roughly 42% of the total 1→10 Mora cost.'
      },
      {
        question: 'Are 4-star and 5-star talent upgrade costs identical?',
        answer: 'All book, enemy drop, Weekly Boss, and Crown counts shown here are identical for 4-star and 5-star characters; 4-star characters pay slightly lower Mora fees.'
      },
      {
        question: 'Why does the summary show Teachings Equivalent alongside separated book tiers?',
        answer: 'Domains drop mostly Teachings and Guides that you craft upward 3-for-1, so Teachings Equivalent lets you estimate total Domain resin runs before crafting.'
      }
    ],
    proTips: ['Craft higher-tier Talent Books with Xingqiu (25% refund chance) or Eula (10% double-product chance) to save substantial Domain Resin.'],
    relatedToolIds: ['genshin-ascension-calculator', 'genshin-resin-calculator']
  },
  {
    id: 'genshin-energy-recharge-calculator',
    slug: 'genshin-energy-recharge-calculator',
    name: 'Genshin Energy Recharge (ER) & Burst Threshold',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate required Energy Recharge % to cast Elemental Bursts consistently every rotation.',
    description: 'Models Elemental Burst rotation energy requirements in Genshin Impact using Burst Cost (40–90+ Energy), Same-Element and Different-Element particles caught, Neutral Favonius orbs, unscaled Flat Energy refunds, and On-Field (100%) versus Off-Field (60%) particle absorption.',
    rating: 4.94,
    reviewsCount: 204,
    userCount: '12.9K',
    tags: ['genshin', 'energy recharge', 'er', 'favonius', 'burst rotation'],
    seoTitle: 'Genshin Energy Recharge Calculator – ER Needs & Burst Rotation',
    metaDescription: 'Find your team ER requirements for seamless burst rotations. Factors in particle generation and off-field energy penalty.',
    h1: 'Genshin Energy Recharge (ER) & Burst Threshold',
    canonicalPath: '/tools/genshin-energy-recharge-calculator',
    howToGuide: {
      overview: 'Enter your character’s Elemental Burst cost, absorption position, per-rotation particles, flat energy refunds, and current ER% to check one-rotation burst readiness.',
      steps: [
        { title: 'Set Burst Cost & Position', description: 'Select Burst Cost (40, 50, 60, 70, 80, or 90 Energy) and toggle On-Field (100%) or Off-Field (60% absorption).' },
        { title: 'Enter Particles & Flat Energy', description: 'Input Same-Element particles, Different-Element particles, Neutral Orbs / Favonius procs, and unscaled Flat Energy from weapons or passives.' },
        { title: 'Compare Against Current ER%', description: 'Check Total ER% Needed, Energy per Rotation, Rotations to Burst, and the sensitivity table across particle counts.' }
      ]
    },
    formulaExplained: {
      title: 'Particle Absorption & ER Threshold Method',
      details: 'Each Elemental Particle or Neutral Orb grants a base amount of energy—3.0 for Same-Element particles, 1.0 for Different-Element particles, and 6.0 for Neutral Orbs or Favonius procs—when caught on-field, or 60% of those values (1.8, 0.6, and 3.6) when absorbed off-field. All particle base energy is summed and multiplied by your character’s Energy Recharge percentage (100% baseline plus artifact and weapon bonuses), whereas flat energy refunds such as Raiden’s Burst, Amenoma Kageuchi, or Prototype Amber are subtracted directly from the Burst Cost before dividing by particle base energy.',
      mathSnippet: 'RequiredER = Math.max(100, ((BurstCost - FlatEnergy) / TotalParticleBaseEnergy) * 100)'
    },
    faqs: [
      {
        question: 'Why does an off-field sub-DPS like Xiangling need over 200% Energy Recharge?',
        answer: 'Off-field characters absorb only 60% of each particle’s base energy (1.8 instead of 3.0 for matching Pyro particles). Combined with an 80-Energy Burst cost, Xiangling typically needs teammate battery funneling on-field, Favonius procs, or 200%+ ER to burst every rotation.'
      },
      {
        question: 'Does Energy Recharge multiply flat energy from Raiden Shogun, Venti, or Amenoma Kageuchi?',
        answer: 'No. Flat energy restoration is added directly to your Burst gauge and is completely unaffected by ER%. It lowers your ER threshold by reducing the remaining Burst Cost that particles must cover.'
      },
      {
        question: 'How much energy does one Favonius weapon proc give?',
        answer: 'A Favonius CRIT proc spawns 3 clear elemental particles (counted as 1 Neutral Orb / Favonius proc of 6.0 base energy on-field or 3.6 energy off-field in this calculator), scaled by the receiving character’s Energy Recharge.'
      },
      {
        question: 'What happens when the calculator says a setup is not reachable in one rotation?',
        answer: 'Requirements above 300% ER exceed what standard Genshin artifact sets and weapons can practically reach, meaning you need extra battery particles, funneling on-field, or a multi-rotation setup.'
      }
    ],
    proTips: ['Funneling your support’s Elemental Skill particles onto your carry before swapping boosts matching-element energy from 1.8 to 3.0 base energy per particle.'],
    relatedToolIds: ['genshin-damage-calculator', 'genshin-artifact-cv-calculator']
  },
  {
    id: 'genshin-weapon-enhancement-calculator',
    slug: 'genshin-weapon-enhancement-calculator',
    name: 'Genshin Weapon EXP & Mystic Ore Calculator',
    gameId: 'genshin',
    categoryId: 'planners',
    icon: 'Hammer',
    shortDescription: 'Calculate Mystic Enhancement Ores and Mora needed to level 3-star, 4-star, and 5-star weapons to 90.',
    description: 'Calculates weapon enhancement XP, Mystic Enhancement Ores (10,000 XP), Fine Enhancement Ores (2,000 XP), optimized mixed-ore totals, enhancement and ascension Mora, and daily blacksmith forging days for 3-star, 4-star, and 5-star weapons between any levels 1 and 90.',
    rating: 4.88,
    reviewsCount: 142,
    userCount: '9.3K',
    tags: ['genshin', 'weapon', 'mystic ore', 'enhancement', 'level 90'],
    seoTitle: 'Genshin Weapon EXP Calculator – Mystic Ore & Mora Requirements',
    metaDescription: 'Calculate Mystic Enhancement Ores and Mora required to level 3-star, 4-star, and 5-star weapons to level 90.',
    h1: 'Genshin Weapon EXP & Mystic Ore Calculator',
    canonicalPath: '/tools/genshin-weapon-enhancement-calculator',
    howToGuide: {
      overview: 'Choose weapon rarity, level range, and owned ores to compute net XP, ore counts, Mora fees, and blacksmith forging days.',
      steps: [
        { title: 'Select Weapon Rarity', description: 'Pick 5★, 4★, or 3★ weapon rarity to apply the matching EXP and ascension Mora curve.' },
        { title: 'Set Current & Target Levels', description: 'Enter Current Level (1–89) and Target Level (2–90) or tap a milestone preset like Lv.80 or Lv.90.' },
        { title: 'Deduct Owned Ores', description: 'Input Mystic Ores (10,000 XP) and Fine Ores (2,000 XP) already in your bag to check remaining ores and crafting days.' }
      ]
    },
    formulaExplained: {
      title: 'Weapon Bracket XP & Mora Calculation',
      details: 'Each weapon rarity follows seven milestone brackets (1→20, 20→40, 40→50, 50→60, 60→70, 70→80, and 80→90), totaling roughly 906,175 XP for a 5-star, 604,700 XP for a 4-star, and 291,265 XP for a 3-star weapon. The calculator finds cumulative XP between your current and target levels, subtracts owned ore XP (10,000 per Mystic Ore and 2,000 per Fine Ore), splits any remainder into Mystic Ores plus Fine Ores to minimize XP waste, and totals Mora at 1 Mora per 10 XP infused plus fixed ascension fees at crossed level caps (20, 40, 50, 60, 70, and 80).',
      mathSnippet: 'TotalMora = Math.round(RawXP / 10) + SumCrossedAscensionMora'
    },
    faqs: [
      {
        question: 'How many Mystic Enhancement Ores does a 5-star weapon need from 1 to 90?',
        answer: 'A 5-star weapon requires roughly 906,175 XP from Level 1 to 90, which equals 91 Mystic Enhancement Ores (or 90 Mystic Ores plus 4 Fine Enhancement Ores to trim overflow XP).'
      },
      {
        question: 'How much total Mora does leveling a 5-star weapon to 90 cost?',
        answer: 'It costs about 315,618 Mora total: roughly 90,618 Mora for infusing XP (1 Mora per 10 XP) plus 225,000 Mora across all six ascension phases (10k, 20k, 30k, 45k, 55k, and 65k).'
      },
      {
        question: 'What is the daily blacksmith forging cap for Mystic Enhancement Ores?',
        answer: 'All city blacksmiths share a daily crafting limit of 30 Mystic Enhancement Ores (300,000 weapon EXP) per day, meaning a full 5-star weapon takes just over 3 days of forging if starting with zero ores.'
      },
      {
        question: 'Does the Enhancement Mora fee change if I use Fine Ores instead of Mystic Ores?',
        answer: 'Enhancement costs 1 Mora per 10 XP infused regardless of ore tier, though combining Mystic Ores with Fine Ores prevents overspending 8,000 extra XP at the final level cap.'
      }
    ],
    proTips: ['Stopping a support weapon at Level 80 saves 207,875 XP (21 Mystic Ores) on 5-star weapons, though main DPS weapons still benefit from full Level 90 Base Attack scaling.'],
    relatedToolIds: ['genshin-ascension-calculator', 'genshin-resin-calculator']
  },
  {
    id: 'genshin-serenitea-pot-calculator',
    slug: 'genshin-serenitea-pot-calculator',
    name: 'Genshin Serenitea Pot Realm Currency Calculator',
    gameId: 'genshin',
    categoryId: 'planners',
    icon: 'Box',
    shortDescription: 'Calculate Realm Currency hourly generation (up to 30/hr at 20,000 Adeptal Energy) and shop value.',
    description: 'Calculates Genshin Impact Serenitea Pot Realm Currency generation across all 8 Adeptal Energy ranks (8 to 30 coins/hour), compares current versus target daily and weekly income, tracks 2,400 Jar of Riches overflow timers, and estimates hours needed for weekly Transient Resin.',
    rating: 4.87,
    reviewsCount: 135,
    userCount: '8.8K',
    tags: ['genshin', 'serenitea pot', 'realm currency', 'adeptal energy', 'transient resin'],
    seoTitle: 'Genshin Serenitea Pot Calculator – Realm Currency & Tub Timer',
    metaDescription: 'Calculate hourly Realm Currency income and storage cap fill times in Genshin Impact Serenitea Pot.',
    h1: 'Genshin Serenitea Pot Realm Currency Calculator',
    canonicalPath: '/tools/genshin-serenitea-pot-calculator',
    howToGuide: {
      overview: 'Enter your current Adeptal Energy, choose a target rank, and set your pickup interval to forecast coin income and cap timers.',
      steps: [
        { title: 'Enter Current Adeptal Energy', description: 'Type your current realm Adeptal Energy (0–50,000) or tap a quick benchmark preset (2k, 6k, 10k, or 20k).' },
        { title: 'Pick Target Rank', description: 'Select any of the 8 Adeptal Energy tiers from Humble Abode up to Luxury (20,000+ energy).' },
        { title: 'Set Collection Interval', description: 'Enter how many hours pass between Realm Currency pickups to check cap overflow and weekly coin gains.' }
      ]
    },
    formulaExplained: {
      title: 'Adeptal Rank Generation & Tub Cap Method',
      details: 'Your Serenitea Pot maps total Adeptal Energy to one of eight discrete generation tiers ranging from 8 coins per hour at Humble Abode (0–1,999 energy) up to 30 coins per hour at Luxury / Fit for a King (20,000+ energy). Multiplying that hourly rate by 24 hours, 168 hours, or your collection interval yields daily, weekly, and pickup totals—with pickup earnings capped at the Trust Rank 10 Jar of Riches limit of 2,400 coins. Dividing 2,400 (or 1,200 for weekly Transient Resin) by your hourly rate shows exact hours until overflow.',
      mathSnippet: 'PickupCoins = Math.min(2400, HourlyRate * HoursBetweenCollections)'
    },
    faqs: [
      {
        question: 'How long does it take to fill the 2,400 Realm Currency cap at max energy?',
        answer: 'At Luxury rank (20,000+ Adeptal Energy), you earn 30 Realm Currency per hour, filling the 2,400-coin Trust Rank 10 storage cap in exactly 80 hours (3 days and 8 hours).'
      },
      {
        question: 'How much weekly Realm Currency do I get at 20,000 Adeptal Energy?',
        answer: 'Generating 30 coins per hour across 168 hours yields 5,040 Realm Currency per week if you collect before the Jar of Riches overflows.'
      },
      {
        question: 'What is the best priority order in the Realm Depot shop?',
        answer: 'Buy Transient Resin first every week (1,200 coins, worth 60 Original Resin), then spend remaining coins on Sanctifying Unction/Essence (artifact EXP), Hero’s Wit, or Mora.'
      },
      {
        question: 'How do I hit 20,000 Adeptal Energy without hitting a single area’s load limit?',
        answer: 'Spread high-energy furnishings across multiple exterior island zones and inside your mansion rooms, since indoor rooms and outdoor areas maintain separate load limits.'
      }
    ],
    proTips: ['At 30 coins/hr you earn enough for weekly Transient Resin (1,200 coins) every 40 hours, leaving 3,840 weekly coins for Hero’s Wit, Mora, or Artifact EXP.'],
    relatedToolIds: ['genshin-resin-calculator', 'genshin-pity-calculator']
  },

  // ================= FPS & AIM ESPORTS (10 TOOLS) =================
  {
    id: 'universal-mouse-sensitivity-converter',
    slug: 'universal-mouse-sensitivity-converter',
    name: 'Universal Mouse Sensitivity & 1:1 Aim Converter',
    gameId: 'fps',
    categoryId: 'converters',
    icon: 'Crosshair',
    shortDescription: 'Quick cross-game hub converter to match 1:1 mouse sensitivity between Valorant, CS2, Apex, Overwatch 2, Fortnite, and R6 Siege.',
    description: 'Translate your exact 360-degree turn distance across Valorant, CS2, Apex Legends, Overwatch 2, Call of Duty, Fortnite, and Rainbow Six Siege in one pass. Pick your source shooter, dial in your current sensitivity and mouse DPI, and read matched target sensitivities alongside your physical cm/360 and eDPI so flicks feel identical when switching titles.',
    badge: 'Pro Verified',
    rating: 4.99,
    reviewsCount: 620,
    userCount: '34.5K',
    featured: true,
    tags: ['fps', 'sensitivity', 'valorant', 'cs2', 'apex', 'overwatch', 'aim'],
    seoTitle: 'Universal Mouse Sensitivity Converter – Valorant to CS2 & Apex 1:1',
    metaDescription: 'Convert mouse sensitivity between Valorant, CS2, Overwatch, Apex, and Fortnite with exact 1:1 cm/360 muscle memory matching.',
    h1: 'Universal Mouse Sensitivity & 1:1 Aim Converter',
    canonicalPath: '/tools/universal-mouse-sensitivity-converter',
    howToGuide: {
      overview: 'Choose your source game button, set your in-game sensitivity and hardware DPI, and copy the matched sensitivity for any target shooter below.',
      steps: [
        { title: 'Select Source Game', description: 'Pick Valorant (0.07° yaw), CS2/Apex (0.022°), Overwatch 2/CoD (0.0066°), Fortnite (%), or R6 Siege (0.02133°).' },
        { title: 'In-Game Sensitivity & Mouse DPI', description: 'Set your current game sensitivity slider (step 0.01) and mouse sensor DPI (e.g., 800 or 1600).' },
        { title: 'Read Target Sens & cm/360', description: 'View converted sensitivities for all five engine scales plus physical cm/360° turn distance and source eDPI.' }
      ]
    },
    formulaExplained: {
      title: 'Yaw Multiplier Conversion',
      details: 'Each shooter rotates the camera by a fixed degree angle per mouse count (yaw): Valorant uses 0.07°, CS2 and Apex Legends use 0.022°, Overwatch 2 and Call of Duty use 0.0066°, Fortnite uses 1/180° (0.005556° per 1%), and Rainbow Six Siege uses 0.02133°. Multiplying your source sensitivity by its yaw gives degrees per mouse count, and dividing by the target game yaw keeps your 360° turn distance identical.',
      mathSnippet: 'TargetSens = (SourceSens × SourceYaw) / TargetYaw | cm/360 = (360 / (SourceSens × SourceYaw × DPI)) × 2.54'
    },
    faqs: [
      {
        question: 'How do you convert Valorant sensitivity to CS2 or Apex Legends?',
        answer: 'Multiply your Valorant sensitivity by 3.1818 (which is 0.07 ÷ 0.022). For example, Valorant 0.35 converts to 1.114 in CS2 and Apex Legends while keeping the exact same cm/360.'
      },
      {
        question: 'Why does changing Mouse DPI not change the converted target sensitivity?',
        answer: 'Both the source game and target game read counts from the same mouse, so DPI cancels out in the sensitivity ratio. Entering DPI here lets the converter also calculate your physical cm/360° sweep distance and source eDPI.'
      },
      {
        question: 'Does cm/360 matching account for different Field of View (FOV) settings?',
        answer: 'No. Yaw-based cm/360 matching preserves the exact physical mousepad distance required for a 360° spin. If two games use different FOVs, tiny micro-flicks on screen can still feel slightly faster or slower even at identical cm/360.'
      },
      {
        question: 'When should I use this converter versus the standalone cm/360 calculator?',
        answer: 'Use this hub converter when moving an existing sensitivity from one FPS title to four others at once. Use the Mouse DPI to cm/360 Calculator when you want to solve backwards from a desired mousepad width in centimeters.'
      }
    ],
    proTips: ['Maintaining consistent cm/360 across all tactical and arena shooters builds permanent flick muscle memory.'],
    relatedToolIds: ['fps-valorant-edpi-benchmark', 'dpi-cm-360-calculator', 'crosshair-generator']
  },
  {
    id: 'fps-valorant-edpi-benchmark',
    slug: 'fps-valorant-edpi-benchmark',
    name: 'Valorant eDPI & Pro Sensitivity Benchmark',
    gameId: 'fps',
    categoryId: 'converters',
    icon: 'Target',
    shortDescription: 'FPS Hub quick eDPI calculator (DPI × Sensitivity) with descriptive community sensitivity tiers.',
    description: 'Compute your true Valorant effective DPI (eDPI) and physical 360-degree mousepad sweep in one step. Whether you run 400, 800, or 1600 DPI, entering your sensor DPI and Valorant in-game sensitivity reveals your standardized speed score and places it into Low Arm Aim, Community Mid Range, or High Wrist Aim reference bands.',
    rating: 4.96,
    reviewsCount: 380,
    userCount: '22.1K',
    tags: ['valorant', 'edpi', 'sensitivity', 'dpi', 'pro settings', 'vct'],
    seoTitle: 'Valorant eDPI Calculator – Quick FPS Hub Benchmark',
    metaDescription: 'Calculate your Valorant eDPI and physical cm/360 sweep distance, or open our full Valorant eDPI & cm/360 Calculator for tracked ProSettings ranges.',
    h1: 'Valorant eDPI & Pro Sensitivity Benchmark',
    canonicalPath: '/tools/fps-valorant-edpi-benchmark',
    howToGuide: {
      overview: 'Dial in your mouse sensor DPI and Valorant sensitivity slider to read your eDPI, 360° turn distance in centimeters, and community aiming style tier.',
      steps: [
        { title: 'Mouse Hardware DPI', description: 'Set your mouse DPI (100 to 3200, e.g., 400, 800, or 1600) from your mouse software.' },
        { title: 'In-Game Sensitivity', description: 'Enter your Valorant primary aim sensitivity (step 0.01, e.g., 0.32).' }
      ]
    },
    formulaExplained: {
      title: 'eDPI & cm/360 Mathematical Formula',
      details: 'Effective DPI (eDPI) multiplies hardware mouse DPI by your Valorant in-game sensitivity so players on different DPIs can compare true cursor speed directly. Physical 360° sweep distance converts that eDPI into centimeters using Valorant’s 0.07° yaw per count and 2.54 cm per inch.',
      mathSnippet: 'eDPI = Math.round(MouseDPI × InGameSens) | cm/360 = (360 / (InGameSens × 0.07 × MouseDPI)) × 2.54'
    },
    faqs: [
      {
        question: 'What is a typical Valorant eDPI range for tactical play?',
        answer: 'Most competitive Valorant players sit in the 200–350 eDPI Community Mid Range (roughly 37.3 to 65.3 cm/360). Values below 200 eDPI favor low-sensitivity arm aiming, while values above 350 eDPI lean toward wrist-dominant flicks.'
      },
      {
        question: 'Are 400 DPI × 0.64 and 1600 DPI × 0.16 identical in game?',
        answer: 'Yes in turn distance—both equal 256 eDPI and 51.0 cm/360. However, 1600 DPI delivers finer sensor step granularity and slightly lower motion-to-photon input delay when paired with a proportionally lower in-game sensitivity.'
      },
      {
        question: 'How does this FPS Hub benchmark differ from the dedicated Valorant eDPI Calculator?',
        answer: 'Both use the exact same eDPI and 0.07° yaw math. This quick FPS Hub benchmark highlights your aiming style tier and cm/360 sweep immediately, while the dedicated Valorant eDPI & cm/360 Calculator adds multi-DPI equivalent tables and ProSettings percentile breakdowns.'
      },
      {
        question: 'Does Windows pointer speed affect Valorant eDPI?',
        answer: 'No. Valorant reads raw mouse input directly from the sensor, bypassing Windows pointer sensitivity and Enhance Pointer Precision.'
      }
    ],
    proTips: ['Running 1600 DPI with lower in-game sensitivity lowers sensor latency while keeping identical eDPI and cm/360.'],
    relatedToolIds: ['valorant-edpi-calculator', 'universal-mouse-sensitivity-converter', 'headshot-percentage-calculator']
  },
  {
    id: 'crosshair-generator',
    slug: 'crosshair-generator',
    name: 'Crosshair Generator & Live Code Previewer',
    gameId: 'fps',
    categoryId: 'generators',
    icon: 'Crosshair',
    shortDescription: 'Design crosshairs with live canvas preview: inner lines, outer lines, center dot, outlines, and export code.',
    description: 'Build and preview custom FPS crosshairs against realistic sky, wall, and dark target backdrops before touching in-game menus. Tune line length, line thickness, center gap, center dot size, black outlines, T-style top-arm removal, color hex, and opacity, then export a crisp 256×256 PNG overlay or copy your exact pixel settings.',
    badge: 'Interactive',
    rating: 4.97,
    reviewsCount: 512,
    userCount: '27.8K',
    featured: true,
    tags: ['fps', 'crosshair', 'generator', 'valorant', 'cs2', 'aim'],
    seoTitle: 'Crosshair Generator – Design & Preview Crosshair Codes',
    metaDescription: 'Design and preview custom crosshairs with instant canvas rendering. Export shareable crosshair codes.',
    h1: 'Crosshair Generator & Live Code Previewer',
    canonicalPath: '/tools/crosshair-generator',
    howToGuide: {
      overview: 'Adjust line geometry, center dot, outline thickness, and color sliders on the left to inspect contrast in real time and export your settings.',
      steps: [
        { title: 'Color & Opacity', description: 'Pick a high-contrast swatch or hex color and set opacity from 10% to 100%.' },
        { title: 'Line Length, Thickness & Gap', description: 'Set arm length (0–40 px), thickness (1–12 px), and center gap (0–30 px), or toggle T-style to hide the top arm.' },
        { title: 'Center Dot & Outlines', description: 'Enable an optional center dot (1–12 px) and dark outline border (1–5 px), then copy settings or download PNG.' }
      ]
    },
    formulaExplained: {
      title: 'Crosshair Geometry Vectoring',
      details: 'The renderer places up to four rectangular arms around the screen origin (centerX, centerY) offset outward by Center Gap, plus an optional square Center Dot centered on the origin. When Outline is active, a dark backing rectangle expands each filled shape on every side by Outline Thickness so edges stay readable across bright maps.',
      mathSnippet: 'TotalSpan = 2 × (CenterGap + LineLength) + (Outline ? 2 × OutlineThickness : 0)'
    },
    faqs: [
      {
        question: 'Which crosshair colors maintain the clearest contrast across FPS maps?',
        answer: 'Bright Green (#00FF00 / #00FF88) and Cyan (#00FFFF) stand out cleanly against warm sandstone walls, dark interiors, and most character silhouettes without blending into muzzle flash.'
      },
      {
        question: 'How do I create a dot-only crosshair in this generator?',
        answer: 'Drag Line Length to 0 px, toggle Center Dot ON, and set Dot Size between 2 px and 4 px. Outlines can stay on at 1 px to keep the dot sharp on bright skyboxes.'
      },
      {
        question: 'What does T-Style mode change on the crosshair?',
        answer: 'T-Style omits the top vertical arm while keeping left, right, and bottom arms intact, opening your vertical sightline above the center point when tracking heads at long range.'
      },
      {
        question: 'Why are outlines drawn behind the fill instead of shrinking the inner lines?',
        answer: 'Padding outward by Outline Thickness preserves your exact inner gap and arm thickness in pixels while framing the crosshair in black so it never disappears on white surfaces.'
      }
    ],
    proTips: ['Smaller crosshairs (lengths 3–4, thickness 1–2, gap 1–2) allow more precise long-distance headshot alignment.'],
    relatedToolIds: ['universal-mouse-sensitivity-converter', 'headshot-percentage-calculator']
  },
  {
    id: 'valorant-economy-calculator',
    slug: 'valorant-economy-calculator',
    name: 'Valorant Economy & Credit Predictor',
    gameId: 'fps',
    categoryId: 'calculators',
    icon: 'Layers',
    shortDescription: 'Predict next round credits based on loss streaks, win bonuses (3000 creds), and plant bonuses.',
    description: 'Plan individual and 5-player Valorant round buys without guessing next-round bank totals. Enter your current credits, consecutive loss streak, expected kills, and whether your team plants the spike to see exact Win and Loss credit projections, buy-tier badges, 3-round eco paths, and the maximum safe eco spend that still guarantees a 3,900-credit rifle buy.',
    rating: 4.91,
    reviewsCount: 198,
    userCount: '13.1K',
    tags: ['valorant', 'economy', 'credits', 'buy round', 'eco', 'vandal'],
    seoTitle: 'Valorant Economy Calculator – Next Round Credit Predictor',
    metaDescription: 'Predict Valorant next round credits, loss streak scaling, and full-buy thresholds for tactical matches.',
    h1: 'Valorant Economy & Credit Predictor',
    canonicalPath: '/tools/valorant-economy-calculator',
    howToGuide: {
      overview: 'Enter your current bank, loss streak tier, expected kills, and spike plant status to check Win vs. Loss next-round credits and safe eco spending.',
      steps: [
        { title: 'Current Credits & Loss Streak', description: 'Enter starting credits (0–9,000) and select your consecutive loss bonus tier (1st = 1,900, 2nd = 2,400, 3rd+ = 2,900).' },
        { title: 'Kills & Spike Plant Bonus', description: 'Add expected round kills (+200 credits each) and toggle whether your attacking team plants the spike (+300 credits).' },
        { title: 'Read Buy Tier & Safe Spend', description: 'Compare next-round Win/Loss credit totals against the 3,900 Full Buy threshold and inspect the 5-player Team Buy view.' }
      ]
    },
    formulaExplained: {
      title: 'Valorant Credit Distribution',
      details: 'Winning a round awards a flat 3,000 credits, while losing awards 1,900 on your first loss, 2,400 on a second consecutive loss, and 2,900 on three or more consecutive losses. Every kill adds 200 credits and an attacker spike plant adds 300 credits to each teammate, with total bank capped at 9,000 credits.',
      mathSnippet: 'NextLossCredits = min(9000, CurrentCredits + LossBonus[1900/2400/2900] + Kills×200 + Plant×300)'
    },
    faqs: [
      {
        question: 'Why does the calculator use 3,900 credits as the Full Buy guideline?',
        answer: 'A primary rifle (Vandal or Phantom at 2,900 credits) plus Heavy Shields (1,000 credits) costs exactly 3,900 credits. Adding full agent abilities brings a typical complete rifle round to roughly 4,300–4,500 credits.'
      },
      {
        question: 'How is Maximum Safe Eco Spend calculated?',
        answer: 'It takes your projected next-round loss total (without extra spending) minus the 3,900 Full Buy guideline, capped by your current credits. Any leftover above 3,900 can be spent on shields, pistols, or utility without breaking next round’s rifle buy.'
      },
      {
        question: 'What is the credit cap in Valorant and how does loss streak reset?',
        answer: 'Each player can hold at most 9,000 credits at any time, so excess earnings are discarded. Winning a round immediately resets your loss bonus back down to 1,900 credits on your next defeat.'
      },
      {
        question: 'Do kills or spike plants give extra credits even if you lose the round?',
        answer: 'Yes. Kill bonuses (+200 per kill) and attacker spike plant bonuses (+300 team-wide) are added to your bank regardless of whether your team wins or loses the round.'
      }
    ],
    proTips: ['If losing gives you 2,400+ credits next round and you currently have 1,500+, you can half-buy and still full-buy next round.'],
    relatedToolIds: ['universal-mouse-sensitivity-converter', 'ttk-time-to-kill-calculator']
  },
  {
    id: 'headshot-percentage-calculator',
    slug: 'headshot-percentage-calculator',
    name: 'Headshot % & Weapon Accuracy Tracker',
    gameId: 'fps',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription: 'Calculate headshot kill percentage, hits ratio, and performance percentile rating.',
    description: 'Measure your true headshot kill percentage, body-kill split, and optional overall shot accuracy from any match or career stat line. Enter total kills and headshot kills (plus optional shots fired and shots hit) to classify your aim band from Spray to Aimbot Accusations and see the exact number of consecutive headshots required to reach the next tier.',
    rating: 4.92,
    reviewsCount: 230,
    userCount: '15.7K',
    tags: ['fps', 'headshot percentage', 'hs%', 'accuracy', 'aim'],
    seoTitle: 'Headshot % Calculator – True HS% & Accuracy Analytics',
    metaDescription: 'Calculate your true Headshot Percentage and accuracy ranking across FPS games and compare to Immortal/Radiant benchmarks.',
    h1: 'Headshot % & Weapon Accuracy Tracker',
    canonicalPath: '/tools/headshot-percentage-calculator',
    howToGuide: {
      overview: 'Enter whole-number Total Kills and Headshot Kills to compute HS%, tier progress, and optional Shot Accuracy %.',
      steps: [
        { title: 'Total Kills & Headshot Kills', description: 'Enter total eliminations (at least 1) and headshot kills (0 up to Total Kills).' },
        { title: 'Optional Shots Fired & Hit', description: 'Fill both Shots Fired and Shots Hit to compute overall bullet Accuracy % alongside HS%.' },
        { title: 'Review Tier & Next-Band Target', description: 'See your current rank band (<20% Spray up to 65%+ Aimbot Accusations) and consecutive headshots needed to level up.' }
      ]
    },
    formulaExplained: {
      title: 'Headshot Percentage & Next-Tier Math',
      details: 'Kill-based Headshot Percentage divides headshot kills by total kills and multiplies by 100, while body kills equal total kills minus headshot kills. When shots fired and shots hit are supplied, bullet accuracy divides hits by shots fired; to compute consecutive headshots needed for a higher percentage threshold p, the solver finds the smallest integer x satisfying (H + x) / (K + x) ≥ p.',
      mathSnippet: 'HS% = (HeadshotKills / TotalKills) × 100 | ConsecutiveHS = ceil((p × K − H) / (1 − p))'
    },
    faqs: [
      {
        question: 'What is the difference between kill-based HS% and hit-based HS%?',
        answer: 'Kill-based HS% (used by CS2 and this calculator’s primary input) counts the share of eliminations finished with a headshot. Hit-based HS% (used by Valorant’s post-match tracker) counts every individual headshot bullet divided by all bullets landed, which typically yields slightly lower percentages.'
      },
      {
        question: 'What are the five rank bands used in this tracker?',
        answer: 'The tracker classifies <20% as Spray, 20%–35% as Average, 35%–50% as Sharp, 50%–65% as Deadly, and 65%+ as Aimbot Accusations.'
      },
      {
        question: 'How does the calculator determine consecutive headshots needed for the next tier?',
        answer: 'Because each new headshot kill increases both your headshot count and total kills by 1, the solver evaluates (HeadshotKills + x) ÷ (TotalKills + x) ≥ TargetThreshold and rounds up to the next whole kill.'
      },
      {
        question: 'Can I calculate headshot % without entering shots fired and shots hit?',
        answer: 'Yes. Shots Fired and Shots Hit are completely optional—leave both blank to calculate HS%, body-kill split, and tier progression from kill counts alone.'
      }
    ],
    proTips: ['Keeping crosshair at chin height when clearing corners eliminates vertical mouse adjustment before shooting.'],
    relatedToolIds: ['crosshair-generator', 'ttk-time-to-kill-calculator']
  },
  {
    id: 'ttk-time-to-kill-calculator',
    slug: 'ttk-time-to-kill-calculator',
    name: 'Weapon Time-To-Kill (TTK) Comparison',
    gameId: 'fps',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Compare weapon damage, fire rate (RPM), shots-to-kill (STK), and millisecond TTK against health pools.',
    description: 'Model exact weapon Time-To-Kill in milliseconds, shots-to-kill, and sustained DPS across body-only, mixed-headshot, and all-headshot scenarios. Adjust bullet damage, fire rate in RPM or shots per second, target HP (100, 150, 200, or custom), headshot damage, headshot hit rate, and range falloff percentage to compare TTK breakpoints side by side.',
    rating: 4.94,
    reviewsCount: 265,
    userCount: '16.9K',
    tags: ['fps', 'ttk', 'time to kill', 'dps', 'rpm', 'damage'],
    seoTitle: 'Weapon TTK Calculator – Time-To-Kill & Shots-to-Kill (STK)',
    metaDescription: 'Calculate weapon Time-To-Kill (TTK in milliseconds) and shots to kill across varying armor tiers.',
    h1: 'Weapon Time-To-Kill (TTK) Comparison',
    canonicalPath: '/tools/ttk-time-to-kill-calculator',
    howToGuide: {
      overview: 'Enter weapon body damage, fire rate (RPM or shots/sec), target HP, headshot damage, HS%, and distance falloff to compare TTK scenarios.',
      steps: [
        { title: 'Body Damage & Fire Rate', description: 'Set base body damage per bullet and fire rate in RPM (or toggle to Shots/sec).' },
        { title: 'Target HP & Range Falloff', description: 'Choose a 100 / 150 / 200 HP preset or custom health, plus optional range damage falloff % (0–99.9%).' },
        { title: 'Headshot Damage & Mix %', description: 'Enable headshot damage and set your headshot hit percentage to compare Body-Only, Mixed, and 100% HS TTK.' }
      ]
    },
    formulaExplained: {
      title: 'Time-To-Kill Mathematical Formula',
      details: 'Because the first bullet hits instantly at t = 0 ms, Time-To-Kill counts only the intervals between shots: (ShotsToKill − 1) divided by shots per second (RPM ÷ 60). Damage falloff reduces both body and headshot damage by (1 − Falloff% ÷ 100), and the Mixed scenario blends weighted average damage per shot before taking the ceiling of TargetHP ÷ EffectiveDamage.',
      mathSnippet: 'STK = max(1, ceil(TargetHP / EffectiveDmg)) | TTK_ms = ((STK − 1) / (RPM / 60)) × 1000'
    },
    faqs: [
      {
        question: 'Why does a one-shot headshot weapon show 0 ms TTK?',
        answer: 'TTK measures elapsed time from the first shot hitting at t = 0 to the lethal shot landing. When Shots-To-Kill equals 1, (1 − 1) × shot interval equals 0 ms.'
      },
      {
        question: 'How does damage falloff affect TTK even when DPS drops slightly?',
        answer: 'Because Shots-To-Kill rounds up to whole bullets, even a 10% range falloff can push a weapon from 4 shots to 5 shots to kill, adding a full fire-rate interval to TTK.'
      },
      {
        question: 'How does the Mixed Headshot scenario calculate shots to kill?',
        answer: 'It computes expected damage per bullet as BodyDamage × (1 − HS%) + HeadshotDamage × HS%, then divides Target HP by that blended damage and rounds up to the next whole shot.'
      },
      {
        question: 'Can I enter fire rate as rounds per second instead of RPM?',
        answer: 'Yes. Toggle the unit button between RPM and Shots/sec (SPS) to convert automatically (RPM ÷ 60) without changing your underlying TTK output.'
      }
    ],
    proTips: ['High fire-rate weapons are significantly more forgiving if a player misses the initial burst.'],
    relatedToolIds: ['universal-mouse-sensitivity-converter', 'headshot-percentage-calculator']
  },
  {
    id: 'fov-aspect-ratio-calculator',
    slug: 'fov-aspect-ratio-calculator',
    name: 'FOV & Aspect Ratio Stretched Converter',
    gameId: 'fps',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription: 'Convert Field of View (FOV) between 4:3 Stretched, 16:9, and 16:10 with horizontal & vertical angles.',
    description: 'Convert between vertical Field of View (vFOV) and horizontal Field of View (hFOV) accurately for 16:9, 16:10, 21:9 ultrawide, 4:3, 5:4, or any custom aspect ratio. Games like Valorant, CS2, Apex Legends, and Minecraft define FOV on different axes—use this tool to lock consistent vertical framing and inspect how horizontal view widens across screens.',
    rating: 4.90,
    reviewsCount: 180,
    userCount: '12.4K',
    tags: ['fps', 'fov', 'aspect ratio', 'stretched', '4:3', '16:9'],
    seoTitle: 'FOV & Aspect Ratio Converter – 4:3 Stretched & Horizontal FOV',
    metaDescription: 'Convert Field of View between vertical and horizontal angles across 4:3 stretched and 16:9 monitors.',
    h1: 'FOV & Aspect Ratio Stretched Converter',
    canonicalPath: '/tools/fov-aspect-ratio-calculator',
    howToGuide: {
      overview: 'Pick your monitor preset (or enter a custom ratio), choose whether your source angle is Vertical or Horizontal FOV, and read the full cross-aspect table.',
      steps: [
        { title: 'Select Aspect Ratio', description: 'Pick 16:9, 16:10, 21:9, 4:3, 5:4, or Custom width:height (ratio 0.2 to 10).' },
        { title: 'Choose vFOV or hFOV Input', description: 'Select whether your known game setting is Vertical FOV or Horizontal FOV (30° to 170°).' },
        { title: 'Compare Preset Table', description: 'Read exact vFOV and hFOV pairs across every standard gaming aspect ratio simultaneously.' }
      ]
    },
    formulaExplained: {
      title: 'Trigonometric FOV Expansion',
      details: 'Because screen projection scales along tangent half-angles rather than linearly by aspect ratio, converting from Vertical FOV to Horizontal FOV takes 2 × atan(tan(vFOV ÷ 2) × (Width ÷ Height)). Reversing from Horizontal FOV solves 2 × atan(tan(hFOV ÷ 2) ÷ (Width ÷ Height)) so vertical world scale stays identical across monitors.',
      mathSnippet: 'hFOV = 2 × atan(tan(vFOV / 2) × AspectRatio) | vFOV = 2 × atan(tan(hFOV / 2) / AspectRatio)'
    },
    faqs: [
      {
        question: 'Why does 90° vertical FOV equal 121.28° horizontal on 16:9 instead of 160°?',
        answer: 'Camera projection uses the tangent of half the angle, not linear multiplication. At 90° vFOV, tan(45°) = 1.0, so 2 × atan(16/9) = 121.28° horizontally on 16:9 and 106.26° on 4:3.'
      },
      {
        question: 'Why do some CS2 players use 4:3 stretched on a 16:9 display?',
        answer: 'Rendering a 4:3 aspect ratio at fixed 90° hFOV (roughly 73.74° vFOV) and stretching it to fill 16:9 widens enemy player models horizontally by 33.3%, though horizontal crosshair motion also appears faster.'
      },
      {
        question: 'Which games use Vertical FOV vs. Horizontal FOV in their sliders?',
        answer: 'Minecraft, Battlefield, Rainbow Six Siege, and Halo Infinite use Vertical FOV sliders, whereas Overwatch 2, Call of Duty, CS2, and Valorant (locked 103°) report Horizontal FOV at 16:9.'
      },
      {
        question: 'What happens to vFOV when switching to a 21:9 ultrawide monitor?',
        answer: 'In Hor+ games that preserve Vertical FOV, your vFOV stays constant while hFOV expands horizontally—for example, 90° vFOV widens from 121.28° on 16:9 to 133.60° on 21:9.'
      }
    ],
    proTips: ['In games like CS2, 4:3 stretched also makes enemy models appear to move faster across the screen horizontally.'],
    relatedToolIds: ['universal-mouse-sensitivity-converter', 'dpi-cm-360-calculator']
  },
  {
    id: 'reaction-time-benchmark',
    slug: 'reaction-time-benchmark',
    name: 'Reaction Time Benchmark & Millisecond Tier',
    gameId: 'fps',
    categoryId: 'trackers',
    icon: 'Zap',
    shortDescription: 'Interactive millisecond click reaction benchmark with esports percentile rankings.',
    description: 'Test your raw visual reaction speed in milliseconds using a randomized 1.5–5.0 second wait window synced to browser animation frames. Click or press Spacebar the instant the test pad turns green to record your last response, session best, rolling 5-trial average, and rank tier from Keep Practicing to Pro Gamer.',
    badge: 'Live Test',
    rating: 4.97,
    reviewsCount: 750,
    userCount: '41.2K',
    featured: true,
    tags: ['fps', 'reaction time', 'benchmark', 'esports', 'aim test'],
    seoTitle: 'Gamer Reaction Time Test – Millisecond Speed Benchmark',
    metaDescription: 'Measure your visual reaction time in milliseconds. Compare your score to average human and esports pro benchmarks.',
    h1: 'Reaction Time Benchmark & Millisecond Tier',
    canonicalPath: '/tools/reaction-time-benchmark',
    howToGuide: {
      overview: 'Start a trial, hold steady during the red wait phase (1.5–5.0 seconds), and click or tap Spacebar as soon as the panel flips green.',
      steps: [
        { title: 'Start & Wait for Green', description: 'Click the test pad (or press Spacebar) to enter the randomized 1.5–5.0 s wait state.' },
        { title: 'React Without Anticipating', description: 'Click or press Spacebar immediately when green appears; clicking early triggers a Too Soon reset.' },
        { title: 'Track 5-Trial Average', description: 'Run at least five rounds to check your rolling Last-5 Avg, Best ms, and rank badge.' }
      ]
    },
    formulaExplained: {
      title: 'Frame-Synced Millisecond Timing',
      details: 'After a randomized 1,500–5,000 ms delay, the benchmark schedules the green state inside requestAnimationFrame and captures a high-resolution performance.now() timestamp on the painted frame. Reaction latency subtracts that frame timestamp from the exact instant your pointerdown or keydown event fires, then averages up to the last five valid trials.',
      mathSnippet: 'ReactionMs = round(EventNowMs − GreenFrameMs) | Last5Avg = round(Sum(Last5Trials) / Count)'
    },
    faqs: [
      {
        question: 'What scores correspond to each rank tier in this benchmark?',
        answer: 'Results under 180 ms earn Pro gamer, 180–230 ms earn Fast, 230–280 ms earn Average, and 280+ ms display Keep practicing.'
      },
      {
        question: 'Why does clicking before the screen turns green cancel the round?',
        answer: 'Triggering during the red waiting phase resets the trial as Too Soon without recording a number so lucky guesses cannot skew your Best or Last-5 average.'
      },
      {
        question: 'How much does a 144Hz or 240Hz monitor affect recorded reaction time?',
        answer: 'A 60Hz display refreshes once every 16.7 ms, adding roughly 8–16 ms of scanout delay compared to 240Hz (4.2 ms per frame). Lowering mouse polling delay and using wired peripherals also trims a few milliseconds.'
      },
      {
        question: 'Why should I judge my Last-5 Average instead of a single best run?',
        answer: 'A single 165 ms outlier can happen when a random 1.5-second delay matches your internal rhythm, whereas a 5-trial average reflects repeatable holding-angle speed.'
      }
    ],
    proTips: ['Switching from a 60Hz to a 240Hz monitor lowers displayed input latency by approximately 12–14 milliseconds.'],
    relatedToolIds: ['cps-click-speed-test', 'universal-mouse-sensitivity-converter']
  },
  {
    id: 'cps-click-speed-test',
    slug: 'cps-click-speed-test',
    name: 'CPS Click Speed Test (Clicks Per Second)',
    gameId: 'fps',
    categoryId: 'trackers',
    icon: 'Zap',
    shortDescription: 'Measure Clicks Per Second (CPS) with 5-second, 10-second timer, jitter click, and butterfly click mode.',
    description: 'Benchmark your clicking or spacebar tapping speed across 1, 5, 10, 30, or 60-second windows with per-second bucket tracking. Built for Minecraft PvP jitter and butterfly practice as well as FPS burst tapping, the counter starts on your first input, logs clicks in each individual second, and scores your run from Turtle to Godlike.',
    badge: 'Live Test',
    rating: 4.95,
    reviewsCount: 580,
    userCount: '36.8K',
    tags: ['minecraft', 'roblox', 'cps', 'click speed', 'butterfly click', 'jitter'],
    seoTitle: 'CPS Test – Clicks Per Second Speed & Technique Counter',
    metaDescription: 'Test your clicking speed in CPS (Clicks Per Second) with live counter and technique analytics.',
    h1: 'CPS Click Speed Test (Clicks Per Second)',
    canonicalPath: '/tools/cps-click-speed-test',
    howToGuide: {
      overview: 'Pick a timer duration and input mode (Mouse Click or Spacebar), then click rapidly starting on your very first press.',
      steps: [
        { title: 'Select Duration & Input Mode', description: 'Choose 1s, 5s, 10s, 30s, or 60s and switch between Mouse Click and Spacebar mode.' },
        { title: 'Burst or Sustain Clicks', description: 'The clock starts on input #1 and tallies every non-repeating click into 1-second buckets.' },
        { title: 'Inspect CPS & Per-Second Pace', description: 'Review your final CPS, peak second, session best, and rank tier from Turtle to Godlike.' }
      ]
    },
    formulaExplained: {
      title: 'CPS Calculation & Per-Second Bucketing',
      details: 'Final Clicks Per Second divides total registered clicks by the full selected timer duration, while live CPS during the run divides clicks by elapsed time. Every valid pointerdown (or non-repeat spacebar keydown) is placed into its 1-second bucket floor(elapsedMs ÷ 1000) so you can spot whether your speed fades in longer tests.',
      mathSnippet: 'FinalCPS = TotalClicks / TestDurationSeconds | BucketIndex = floor(ElapsedMs / 1000)'
    },
    faqs: [
      {
        question: 'What CPS tiers does the test assign at the end of a run?',
        answer: 'Final scores below 5 CPS rate Turtle, 5–7 CPS rate Average, 7–9 CPS rate Fast, 9–11 CPS rate Pro, and 11+ CPS rate Godlike.'
      },
      {
        question: 'Does holding down the spacebar inflate Spacebar Mode scores?',
        answer: 'No. The input filter ignores keyboard auto-repeat events (event.repeat = true), so only distinct physical key presses count toward your CPS.'
      },
      {
        question: 'Which duration should I use to benchmark Minecraft PvP vs. stamina?',
        answer: 'Use 5 seconds to test short combat trading speed with jitter or butterfly clicking, and 10 or 30 seconds to measure forearm endurance before fatigue drops your per-second click rate.'
      },
      {
        question: 'Why might high butterfly CPS trigger anti-cheat warnings on some servers?',
        answer: 'Some PvP servers flag sustained 18–20+ CPS with unnaturally uniform click intervals as potential auto-clicking, so keeping natural variance or staying within server rules matters.'
      }
    ],
    proTips: ['Butterfly clicking involves alternating index and middle fingers on a single mouse switch with low debounce time.'],
    relatedToolIds: ['reaction-time-benchmark', 'universal-mouse-sensitivity-converter']
  },
  {
    id: 'dpi-cm-360-calculator',
    slug: 'dpi-cm-360-calculator',
    name: 'Mouse DPI to cm/360 Turn Distance Calculator',
    gameId: 'fps',
    categoryId: 'converters',
    icon: 'Compass',
    shortDescription: 'Calculate exact physical mousepad distance (cm or inches) required to complete a full 360° turn.',
    description: 'Translate mouse DPI and in-game sensitivity into real physical mousepad distance (cm/360 and inches/360) plus eDPI—or work backward from a target cm/360 to find the exact sensitivity for your DPI. Built for FPS players sizing desk pads, testing new DPI steps, or matching turn speed across Valorant, CS2, Apex Legends, Overwatch 2, and custom-yaw shooters.',
    rating: 4.93,
    reviewsCount: 215,
    userCount: '14.8K',
    tags: ['fps', 'cm/360', 'mousepad', 'dpi', 'sensitivity', 'turn distance'],
    seoTitle: 'cm/360 Calculator – Physical Mousepad Distance for 360° Turn',
    metaDescription: 'Calculate the exact physical distance in centimeters or inches needed to complete a 360 rotation on your mousepad.',
    h1: 'Mouse DPI to cm/360 Turn Distance Calculator',
    canonicalPath: '/tools/dpi-cm-360-calculator',
    howToGuide: {
      overview: 'Choose forward mode (DPI + Sens → cm/360) or reverse mode (Target cm/360 → Sensitivity), select a game yaw preset, and enter your DPI.',
      steps: [
        { title: 'Pick Direction & Game Preset', description: 'Select Valorant (0.07), CS2/Apex (0.022), Overwatch 2 (0.0066), Fortnite direct cm/360, or a custom yaw.' },
        { title: 'Enter Mouse DPI & Sensitivity', description: 'Input your hardware DPI (e.g., 400, 800, 1600) and either in-game sensitivity or desired cm/360 distance.' },
        { title: 'Check eDPI & Cross-Game Equivalents', description: 'Review cm/360, inches/360, 180° swipe distance, eDPI, speed guideline tier, and matching values for other games.' }
      ]
    },
    formulaExplained: {
      title: 'Physical cm/360 & Reverse Sensitivity Geometry',
      details: 'Each mouse count rotates your camera by (Sensitivity × Yaw) degrees, so dividing 360° by (DPI × Sensitivity × Yaw) gives inches per 360° turn, and multiplying by 2.54 converts to cm/360 while eDPI = DPI × Sensitivity. Reversing the equation divides (360 × 2.54) by (Target cm/360 × DPI × Yaw) to solve the exact sensitivity for your desk space.',
      mathSnippet: 'cm/360 = (360 × 2.54) / (DPI × Sens × Yaw) | eDPI = DPI × Sens'
    },
    faqs: [
      {
        question: 'Why does the same eDPI produce different cm/360 across Valorant and CS2?',
        answer: 'eDPI (DPI × Sensitivity) only compares players inside the same engine because Valorant uses a 0.07° yaw per count whereas CS2 and Apex Legends use 0.022°—meaning 320 eDPI in Valorant equals 40.82 cm/360 while 320 eDPI in CS2 equals 129.89 cm/360.'
      },
      {
        question: 'What mousepad width should I match to my 180° and 360° turn distances?',
        answer: 'Aim for a mousepad at least as wide as your 180° turn distance plus mouse width—around 450×400 mm comfortably supports medium 30–45 cm/360 profiles without hitting desk edges.'
      },
      {
        question: 'Why does Fortnite use direct cm/360 input instead of a fixed yaw multiplier?',
        answer: 'Fortnite stores percentage sliders on a non-linear look curve rather than a single linear m_yaw degree constant, so entering your measured cm/360 lets you convert into yaw-based shooters cleanly.'
      },
      {
        question: 'Does raising DPI from 800 to 1600 change cm/360 if I halve my sensitivity?',
        answer: 'No. Doubling DPI while halving sensitivity keeps eDPI (DPI × Sensitivity) and physical cm/360 identical while delivering finer sub-pixel sensor updates.'
      }
    ],
    proTips: ['Use the Reverse mode (Target cm/360 → Sensitivity) when switching between a 400×400 mm cloth pad and a smaller desk mat.'],
    relatedToolIds: ['universal-mouse-sensitivity-converter', 'fps-valorant-edpi-benchmark']
  },
  {
    id: 'mouse-polling-rate-test',
    slug: 'mouse-polling-rate-test',
    name: 'Mouse Polling Rate Test',
    gameId: 'fps',
    categoryId: 'trackers',
    icon: 'Zap',
    shortDescription: 'Measure your mouse polling rate (125–8000 Hz) live in your browser with Current Hz, Peak Hz, Average Hz, and a 10-second live graph.',
    description: '100% client-side browser Mouse Polling Rate Test. Move your mouse in fast continuous circles to measure live Current Hz, Peak Hz, Average Hz, and a 100 ms / 10-second canvas history chart using pointerrawupdate, coalesced events, or pointermove.',
    badge: 'Live Test',
    rating: 4.97,
    reviewsCount: 410,
    userCount: '38k+ players',
    featured: true,
    tags: ['fps', 'mouse polling rate', 'hz test', '1000hz', '4000hz', '8000hz', 'mouse test'],
    seoTitle: 'Mouse Polling Rate Test – Live 125 Hz to 8000 Hz Checker',
    metaDescription: 'Test your gaming mouse polling rate (Hz) live in your browser with a rolling 500 ms window, Peak Hz, Average Hz, and real-time 10-second chart.',
    h1: 'Mouse Polling Rate Test',
    canonicalPath: '/tools/mouse-polling-rate-test',
    howToGuide: {
      overview: 'Move your mouse in fast continuous circles inside the test pad to measure real mouse report frequency over a rolling 500 ms window.',
      steps: [
        { title: 'Check Detected Event Source', description: 'The tool automatically selects pointerrawupdate first, then pointermove with getCoalescedEvents(), or plain pointermove if unsupported.' },
        { title: 'Move in Fast Continuous Circles', description: 'Keep sweeping rapidly inside the test pad so at least 20 mouse reports accumulate within the 500 ms rolling window.' },
        { title: 'Review Current, Peak, Average Hz & Chart', description: 'Inspect live Current Hz, session Peak Hz, Average Hz, and the 10-second canvas graph (1 sample per 100 ms).' }
      ]
    },
    formulaExplained: {
      title: 'Rolling 500 ms Window & Browser Polling Measurement',
      details: 'Only events with pointerType === "mouse" are counted using each event\'s own timeStamp. Reports are kept over a rolling 500 ms window; if no report arrives for more than 60 ms, the mouse has stopped and the active window resets (no reading shows until at least 20 reports are in the window). Current Hz = (N − 1) / (t_last − t_first) × 1000. Standard polling rates correspond to report intervals of 125 Hz = 8 ms, 250 Hz = 4 ms, 500 Hz = 2 ms, 1000 Hz = 1 ms, 2000 Hz = 0.5 ms, 4000 Hz = 0.25 ms, and 8000 Hz = 0.125 ms. A browser measures the reports that reach the page, not the raw USB rate, and polling rate is NOT display input lag.',
      mathSnippet: 'CurrentHz = ((N - 1) / (t_last - t_first)) * 1000; AverageHz = totalReports / totalMovingSeconds'
    },
    faqs: [
      { question: 'What are standard mouse polling rates and report intervals?', answer: 'Standard polling rates and intervals are 125 Hz (8 ms), 250 Hz (4 ms), 500 Hz (2 ms), 1000 Hz (1 ms), 2000 Hz (0.5 ms), 4000 Hz (0.25 ms), and 8000 Hz (0.125 ms).' },
      { question: 'Why does a 1000 Hz mouse sometimes read 950–1000 Hz in a browser?', answer: 'A browser measures the reports that reach the web page rather than the raw USB wire rate. Slow or small movements also send fewer reports, so reading slightly under 1000 Hz is normal.' },
      { question: 'Is mouse polling rate the same as display input lag?', answer: 'No. Polling rate is NOT display input lag. Higher polling cuts the wait before a mouse movement is reported (up to 8 ms at 125 Hz vs 1 ms at 1000 Hz), whereas display input lag comes from frame rendering and monitor scanout.' },
      { question: 'Why does the reading reset when I stop moving my mouse?', answer: 'If no mouse report arrives for more than 60 ms, the active 500 ms rolling window resets and waits until at least 20 fresh reports arrive so idle pauses never skew Current Hz.' },
      { question: 'What is the difference between pointerrawupdate, coalesced, and plain pointermove?', answer: 'pointerrawupdate delivers uncoalesced hardware movement updates directly, getCoalescedEvents() unpacks bundled reports inside pointermove, and plain pointermove alone may cap readings at your monitor\'s refresh rate.' }
    ],
    proTips: [
      'Sweep in medium-to-fast continuous circles rather than tiny slow movements so your sensor transmits reports at full cadence.',
      'Use a Chromium-based browser over HTTPS to unlock pointerrawupdate for high-polling 2000–8000 Hz mice.'
    ],
    relatedToolIds: ['true-dpi-analyzer', 'ads-sensitivity-calculator', 'cps-click-speed-test', 'reaction-time-benchmark', 'dpi-cm-360-calculator']
  },
  {
    id: 'true-dpi-analyzer',
    slug: 'true-dpi-analyzer',
    name: 'True-DPI Analyser',
    gameId: 'fps',
    categoryId: 'trackers',
    icon: 'Compass',
    shortDescription: 'Physically measure your mouse\'s real hardware DPI and sensor deviation % over a ruler-measured cm or inch distance.',
    description: '100% client-side physical DPI measurement tool. Unlike sensitivity converters such as dpi-cm-360-calculator that convert numbers you already know, True-DPI Analyser accumulates real |movementX| sensor counts while you move a ruler-measured physical distance to compute Real DPI, Deviation %, and Expected Counts.',
    badge: 'Live Test',
    rating: 4.96,
    reviewsCount: 365,
    userCount: '29k+ players',
    featured: true,
    tags: ['fps', 'true dpi', 'dpi analyzer', 'mouse dpi', 'dpi deviation', 'sensor test', 'ruler test'],
    seoTitle: 'True-DPI Analyser – Measure Real Mouse DPI & Deviation %',
    metaDescription: 'Measure your gaming mouse\'s true physical DPI and sensor deviation % against your set DPI using a real ruler and Pointer Lock unadjustedMovement.',
    h1: 'True-DPI Analyser',
    canonicalPath: '/tools/true-dpi-analyzer',
    howToGuide: {
      overview: 'Measure your real hardware DPI by sliding your mouse an exact ruler-measured distance on your desk (unlike dpi-cm-360-calculator, which only converts values you already know).',
      steps: [
        { title: 'Enter Set DPI & Physical Distance', description: 'Input the DPI set in your mouse software (e.g., 800) and a ruler distance in cm or inches (default 10 cm).' },
        { title: 'Press & Hold or Engage Pointer Lock', description: 'Either press-and-hold inside the test pad or switch to Pointer Lock (requests unadjustedMovement: true for raw counts) and slide your mouse exactly that physical distance along a ruler.' },
        { title: 'Release / Finish to View Deviation', description: 'Inspect measured |movementX| counts, Real DPI, Set DPI, Deviation %, and Expected Counts.' }
      ]
    },
    formulaExplained: {
      title: 'True-DPI Physical Measurement Formulas',
      details: 'Distance in inches = cm ÷ 2.54. Real DPI = total |movementX| counts ÷ distance in inches. Deviation % = (Real DPI − Set DPI) ÷ Set DPI × 100. Expected counts = Set DPI × distance in inches. Unlike dpi-cm-360-calculator (which converts sensitivities using a DPI number you already assume), True-DPI Analyser measures real sensor counts over a physical ruler distance. Where supported, it requests Pointer Lock with unadjustedMovement: true; otherwise turn OFF Windows "Enhance pointer precision" and any OS pointer acceleration or the reading is approximate.',
      mathSnippet: 'inches = cm / 2.54; realDpi = totalCounts / inches; deviationPct = ((realDpi - setDpi) / setDpi) * 100'
    },
    faqs: [
      { question: 'How is True-DPI Analyser different from the dpi-cm-360-calculator?', answer: 'The dpi-cm-360-calculator converts sensitivity and distance values you already know or assume. True-DPI Analyser physically measures your mouse\'s real sensor counts over a ruler-measured distance to find your actual hardware DPI and deviation %.' },
      { question: 'What is normal DPI deviation on gaming mice?', answer: 'Most optical gaming sensors vary slightly from their software label (commonly ±1% to ±5% depending on sensor model, lift-off height, and mousepad surface).' },
      { question: 'Why should Windows "Enhance pointer precision" be turned OFF?', answer: 'If Pointer Lock unadjustedMovement is unavailable and the tool reads plain movementX, Windows acceleration scales counts by cursor speed, making the measured DPI approximate.' },
      { question: 'How do 3,300 counts over 10 cm at 800 set DPI calculate?', answer: '10 cm ÷ 2.54 = 3.9370 in. Real DPI = 3,300 ÷ 3.9370 = 838.2 DPI. Deviation = (838.2 − 800) ÷ 800 × 100 = +4.77%. Expected counts = 800 × 3.9370 = 3,149.6.' },
      { question: 'Does True-DPI Analyser send any mouse data to a server?', answer: 'No. Everything runs 100% locally inside your browser with zero external API calls.' }
    ],
    proTips: [
      'Place a physical ruler straight against your mousepad edge and align the mouse edge cleanly at 0 cm and 10 cm for repeatable results.',
      'Use Pointer Lock mode with unadjustedMovement enabled whenever supported to bypass screen edges and OS acceleration.'
    ],
    relatedToolIds: ['dpi-cm-360-calculator', 'mouse-polling-rate-test', 'ads-sensitivity-calculator', 'universal-mouse-sensitivity-converter']
  },
  {
    id: 'ads-sensitivity-calculator',
    slug: 'ads-sensitivity-calculator',
    name: 'ADS / Scoped Sensitivity Calculator',
    gameId: 'fps',
    categoryId: 'calculators',
    icon: 'Crosshair',
    shortDescription: 'Calculate ADS and scoped sensitivity multipliers (0%, 75%, 100% monitor distance) across Custom FOVs, Valorant, and CS2.',
    description: 'Exact monitor-distance ADS & Scoped Sensitivity Calculator supporting 0% focal-length, 75% 4:3-edge, and 100% screen-edge scaling for Custom FOVs, all 6 Valorant zoom tiers, and CS2 zoom_sensitivity_ratio_mouse across AWP, SSG 08, AUG, and SG 553.',
    badge: 'Pro Verified',
    rating: 4.98,
    reviewsCount: 445,
    userCount: '39k+ players',
    featured: true,
    tags: ['fps', 'ads sensitivity', 'scoped sensitivity', 'monitor distance', 'valorant', 'cs2', 'zoom sensitivity'],
    seoTitle: 'ADS / Scoped Sensitivity Calculator – Monitor Distance (Valorant, CS2, Custom)',
    metaDescription: 'Calculate exact ADS and scoped sensitivity multipliers using 0%, 75%, or 100% monitor-distance scaling for Custom FOVs, Valorant, and CS2.',
    h1: 'ADS / Scoped Sensitivity Calculator',
    canonicalPath: '/tools/ads-sensitivity-calculator',
    howToGuide: {
      overview: 'Choose Valorant, CS2, or Custom FOV mode, enter your hipfire sensitivity and mouse DPI, and pick a monitor-distance coefficient (0%, 75%, or 100%).',
      steps: [
        { title: 'Select Preset or Custom Mode', description: 'Pick Valorant (locked 103° hipfire FOV, 6 zoom tiers), CS2 (4:3 90° basis, 4 scopes), or Custom FOV.' },
        { title: 'Choose Coefficient (0%, 75%, or 100%)', description: 'Select 0% for crosshair flick aim, 75% for the classic 4:3 edge middle ground, or 100% for screen-edge tracking.' },
        { title: 'Copy Scoped Multiplier & cm/360', description: 'Enter the calculated in-game ADS/Scoped multiplier or zoom_sensitivity_ratio_mouse and check your scoped cm/360.' }
      ]
    },
    formulaExplained: {
      title: 'Exact Monitor-Distance Matching Formula (0% / 75% / 100%)',
      details: 'For hipfire horizontal FOV H, scoped horizontal FOV S (same aspect basis), and coefficient c (0, 0.75, or 1): m(c) = atan(c × tan(S/2)) ÷ atan(c × tan(H/2)). At c = 0 (focal-length scaling, same feel at the crosshair), m(0) = tan(S/2) ÷ tan(H/2). At c = 1 (same distance to screen edge), m(1) = S ÷ H. Generic scoped sensitivity = hipfire sensitivity × m(c), and scoped cm/360 = hipfire cm/360 ÷ m(c), where hipfire cm/360 = 2.54 × 360 ÷ (sens × yaw × DPI). Because Valorant and CS2 pre-scale scoped aim, Valorant\'s ADS/Scoped multiplier is m(c) ÷ m(1) across its 6 zoom tiers (one slider covers several tiers, so set it for the weapon you use most), and CS2\'s zoom_sensitivity_ratio_mouse is m43(c) ÷ m43(1) using community-measured 4:3 scoped FOVs (Valve does not publish them).',
      mathSnippet: 'm(0) = tan(S/2)/tan(H/2); m(c) = atan(c*tan(S/2))/atan(c*tan(H/2)); m(1) = S/H; scopedCm360 = hipfireCm360 / m(c)'
    },
    faqs: [
      { question: 'Should I choose 0%, 75%, or 100% monitor-distance coefficient?', answer: '0% matches aim feel directly at the crosshair and suits flick aim; 100% matches mouse travel distance to the screen edge and suits tracking; 75% is the middle ground CS players know from the old 4:3 screen edge.' },
      { question: 'Why is Valorant\'s ADS / Scoped multiplier not equal to m(c)?', answer: 'Valorant already pre-scales scoped aim by S ÷ H (m(1)), so setting 1.000 in Valorant equals a 100% monitor-distance match. To get any other coefficient c, type in-game multiplier = m(c) ÷ m(1) (for example, 0.870 at 0% for 1.25× ADS or 0.747 at 0% for Operator 2.5×).' },
      { question: 'Which Valorant zoom tier should I pick if one slider covers multiple tiers?', answer: 'One Valorant slider covers several zoom tiers (1.15×, 1.25×, 1.5×, 2.5×, 3.5×, 5×), so players set it for the weapon they use most (for instance, 1.25× ADS for Vandal/Phantom or 2.5× Scoped for Operator).' },
      { question: 'What zoom_sensitivity_ratio_mouse value gives 0% focal-length scaling in CS2?', answer: 'On the 4:3 90° FOV basis, AWP & SSG 08 zoom 1 (40°) uses 0.8189 at 0% (0.9318 at 75%, 1.0000 at 100%), AUG/SG 553 uses 0.8284, SSG 08 zoom 2 uses 0.7899, and AWP zoom 2 uses 0.7874. Note that CS2 scoped FOVs are community-measured because Valve does not publish them.' },
      { question: 'How is scoped cm/360 calculated?', answer: 'First compute hipfire cm/360 = 2.54 × 360 ÷ (sens × yaw × DPI) (for example, 0.35 sens at 800 DPI with Valorant yaw 0.07 equals 46.65 cm). Dividing by m(c) gives scoped cm/360 (67.00 cm at c = 0, H = 103°, S = 82.40°).' }
    ],
    proTips: [
      'In Valorant, set your Scoped Sensitivity Multiplier to 0.870 for 1.25× rifle ADS (Vandal/Phantom) or 0.747 for 2.5× Operator zoom 1 if you prefer 0% focal-length flick consistency.',
      'In CS2, zoom_sensitivity_ratio_mouse 0.8189 matches 0% focal-length scaling on AWP & Scout first zoom (40° 4:3 FOV).'
    ],
    relatedToolIds: ['universal-mouse-sensitivity-converter', 'dpi-cm-360-calculator', 'fov-aspect-ratio-calculator', 'true-dpi-analyzer', 'mouse-polling-rate-test']
  },
  {
    id: 'genshin-primogem-wish-income-planner',
    slug: 'genshin-primogem-wish-income-planner',
    name: 'Genshin Impact Primogem & Wish Income Planner',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Sparkles',
    shortDescription: 'Project Primogems and Intertwined Fates by target date from Daily Commissions & Welkin, comparing against worst-case guarantee and average pull costs.',
    description: '100% client-side Genshin Impact savings planner. Projects Primogems and pulls affordable by a target date from Daily Commissions (60/day), Blessing of the Welkin Moon (90/day), and personal Abyss/event estimates, comparing against 100% guaranteed hard pity (180 pulls / 28,800 primos with no guarantee, 90 pulls / 14,400 with active guarantee) and statistical average pull curves (93.5 pulls).',
    badge: 'Savings Planner',
    rating: 4.97,
    reviewsCount: 388,
    userCount: '34k+ travelers',
    featured: true,
    tags: ['genshin', 'primogems', 'wishes', 'fates', 'welkin moon', 'daily commissions', 'savings planner', 'pity planner'],
    seoTitle: 'Genshin Primogem & Wish Income Planner – Daily Savings & Guarantee Calculator',
    metaDescription: 'Calculate future Primogems and wishes from Daily Commissions and Welkin Moon. Compare savings against the 180-pull worst-case guarantee and average 5-star costs.',
    h1: 'Genshin Impact Primogem & Wish Income Planner',
    canonicalPath: '/tools/genshin-primogem-wish-income-planner',
    howToGuide: {
      overview: 'Input your current Primogems, Intertwined Fates, target days, and pity status to project future pulls and determine exact dates to guarantee your next featured 5-star character.',
      steps: [
        { title: 'Enter Current Inventory & Pity', description: 'Enter current Primogems, Intertwined Fates, current banner pity (0–89), and toggle whether your next 5★ is guaranteed featured.' },
        { title: 'Set Target Days & Income Sources', description: 'Choose your target date horizon (0–365 days) and toggle Daily Commissions (60/day) and Welkin Moon (90/day).' },
        { title: 'Add Personal Estimates & Compare', description: 'Enter any custom estimates for Spiral Abyss, version events, or shop reset Fates, then review worst-case guarantee shortfall and statistical average pull costs.' }
      ]
    },
    formulaExplained: {
      title: 'Daily Income Accumulation & Character Banner Guarantee Formulas',
      details: '1 wish = 160 Primogems. Daily Commissions = 60 Primogems/day. Blessing of the Welkin Moon = 90 Primogems/day (daily drip only; one-time 300 Genesis Crystals are not counted).\n\nProjected Primogems = CurrentPrimos + (CommissionsOn ? 60 × Days : 0) + (WelkinOn ? 90 × Days : 0) + OtherIncomeEstimate.\nTotal Pulls Affordable = CurrentFates + ExtraFates + floor(ProjectedPrimogems ÷ 160); Leftover Primogems = ProjectedPrimogems mod 160.\n\nWorst-case featured guarantee = guaranteeOn ? (90 − currentPity) : (90 − currentPity) + 90 pulls (from 0 pity: 180 pulls = 28,800 Primogems with no guarantee; 90 pulls = 14,400 with guarantee).\nShortfall = max(0, WorstCasePulls − TotalPulls); Shortfall Primogems = ShortfallPulls × 160.\nDaily Rate = (CommissionsOn ? 60 : 0) + (WelkinOn ? 90 : 0); Extra Days Needed = ceil(ShortfallPrimogems ÷ DailyRate).\n\nAverage case = expected remaining pulls to next 5★ via survival sum E_next(pity) over the published soft pity curve (0.6% base for pulls < 74, +6% per pull for 74–89, 100% at 90), where expected featured pulls = guaranteeOn ? E_next : E_next + 0.5 × 62.30 pulls (≈93.5 pulls from 0 pity with no guarantee).\n\nCharacter Event banner only — the weapon banner\'s Epitomized Path is not modelled.',
      mathSnippet: 'ProjectedPrimos = CurrentPrimos + (60*Days) + (90*Days) + OtherPrimos; TotalPulls = Fates + floor(ProjectedPrimos / 160); WorstCasePulls = Guarantee ? (90 - Pity) : (180 - Pity)'
    },
    faqs: [
      { question: 'Does pity carry over?', answer: 'Yes, pity and the 50/50 guarantee carry over between Character Event banners of the same type.' },
      { question: 'Why doesn\'t this planner include the weapon banner?', answer: 'Its Epitomized Path system is not modelled here.' },
      { question: 'Why are the 300 Genesis Crystals from Welkin Moon not included?', answer: 'The 300 Genesis Crystals are a one-time purchase bonus rather than recurring daily income; this planner accounts exclusively for the 90 Primogems/day daily drip.' },
      { question: 'How many days does it take to guarantee a 5-star character from zero?', answer: 'From 0 pity with 0 saved Primogems and no guarantee (28,800 Primogems / 180 pulls), it takes 480 days on Daily Commissions alone (60/day) and 192 days with Commissions plus Welkin Moon (150/day).' },
      { question: 'What is the difference between worst-case guarantee and average case?', answer: 'Worst-case guarantee assumes losing the 50/50 and reaching 90 hard pity on both 5★s (180 pulls / 28,800 Primogems). Average case accounts for soft pity starting at pull 74 (+6% per pull), where a 5★ drops in 62.30 pulls on average, yielding an expected 93.45 pulls (≈14,951 Primogems) for the featured character.' }
    ],
    proTips: [
      'Budget with the worst case if the character is a must-have.',
      'The average case is what typically happens, not a promise.',
      'Abyss/event income varies by player, which is why it is an estimate field and never a fixed number in this tool.'
    ],
    relatedToolIds: ['genshin-pity-calculator', 'genshin-resin-calculator', 'genshin-ascension-calculator']
  },
  {
    id: 'genshin-wish-simulator',
    slug: 'genshin-wish-simulator',
    name: 'Genshin Impact Wish Simulator',
    gameId: 'genshin',
    categoryId: 'calculators',
    icon: 'Dices',
    shortDescription: 'Monte Carlo wish simulator running thousands of Character Event banner sessions using the verified soft pity curve and 50/50 rule.',
    description: 'Simulates thousands of Character Event banner pull sessions using the exact published 0.6% base rate, soft pity ramp from pull 74 (+6% per pull), hard pity 90, and 50/50 guarantee rules. Visualizes cumulative featured 5★ success rates, average pulls, and pull budget distributions.',
    badge: 'Monte Carlo',
    rating: 4.98,
    reviewsCount: 420,
    userCount: '37k+ travelers',
    featured: true,
    tags: ['genshin', 'wish simulator', 'gacha simulator', 'monte carlo', 'pity simulator', '50/50', 'primogems'],
    seoTitle: 'Genshin Impact Wish Simulator – Monte Carlo Soft Pity & 50/50 Odds',
    metaDescription: 'Simulate 1,000 to 50,000 Character Event banner wish sessions with exact soft pity math (pull 74+) and 50/50 rules to test your pull budget.',
    h1: 'Genshin Impact Wish Simulator',
    canonicalPath: '/tools/genshin-wish-simulator',
    howToGuide: {
      overview: 'Set your starting pity, guarantee status, pull budget, and number of runs (1,000, 10,000, or 50,000) to simulate thousands of wish sessions on the Character Event banner.',
      steps: [
        { title: 'Set Starting Pity & Guarantee', description: 'Enter pulls made toward your next 5★ (0–89) and toggle whether your next 5★ is guaranteed featured.' },
        { title: 'Select Pull Budget & Run Count', description: 'Choose your maximum wish budget (10–180 pulls) and select how many Monte Carlo sessions to simulate.' },
        { title: 'Run & Analyze Distribution', description: 'Click Run Simulation to inspect featured character success rate, average pulls, and the cumulative probability milestone table.' }
      ]
    },
    formulaExplained: {
      title: 'Published Soft Pity Curve & Monte Carlo Simulation Rules',
      details: 'For pull number n (1–90) since the last 5★:\n• n < 74: P(5★ on this pull) = 0.006 (0.6% base rate)\n• 74 ≤ n ≤ 89: P(5★ on this pull) = 0.006 + 0.06 × (n − 73) (rising +6% per pull: 6.6% at 74, 12.6% at 75, 42.6% at 80, 96.6% at 89)\n• n = 90: P(5★ on this pull) = 1.000 (100.0% hard pity forced)\n\nUnit checks: p(1) = 0.6% · p(73) = 0.6% · p(74) = 6.6% · p(75) = 12.6% · p(80) = 42.6% · p(89) = 96.6% · p(90) = 100%.\n\n50/50 Rule: When a 5★ drops without an active guarantee, it has a 50% chance to be the featured character. If lost, the next 5★ is 100% guaranteed featured. The curve implies one 5★ every ≈62.3 pulls (a 1.6% consolidated rate matching HoYoverse\'s published rate) and ≈93.5 pulls on average for the featured character (worst case 180 pulls / 28,800 Primogems).\n\nCharacter Event banner only — the weapon banner\'s Epitomized Path is not modelled.\nCapturing Radiance is not modelled; in-game, it slightly improves featured odds beyond the 50/50 shown here.',
      mathSnippet: 'p(n < 74) = 0.006; p(74 <= n <= 89) = 0.006 + 0.06*(n - 73); p(90) = 1.0; AvgPulls = 62.3; FeaturedAvg = 93.5'
    },
    faqs: [
      { question: 'How is this different from the Pity Calculator?', answer: 'The pity calculator computes exact odds and Primogem needs from your current pity; this simulator shows the spread of outcomes across thousands of simulated players.' },
      { question: 'Is Capturing Radiance included in this simulator?', answer: 'Capturing Radiance is not modelled; in-game, it slightly improves featured odds beyond the 50/50 shown here.' },
      { question: 'Why does soft pity make the average pulls so much lower than 90?', answer: 'Because starting at pull 74 the single-pull drop rate surges by +6% every pull (reaching 42.6% at pull 80), over 90% of all 5★ characters are obtained between pulls 74 and 82, pulling the true average down to ≈62.3 pulls per 5★ and ≈93.5 pulls for the featured character.' },
      { question: 'Why does the weapon banner not appear in this simulator?', answer: 'The weapon banner uses a distinct Epitomized Path system with differing base rates and soft pity starting points that is not modelled here.' },
      { question: 'Do past simulated runs affect future simulation rolls?', answer: 'No. Each simulated pull is an independent random draw governed solely by the current pity counter and guarantee flag, mirroring official game mechanics.' }
    ],
    proTips: [
      'Run 50,000 sessions when benchmarking tight pull budgets to minimize Monte Carlo sampling variance.',
      'A simulator shows how luck spreads out — it does not change or predict a player\'s own odds, and past pulls do not change the per-pull rates beyond the pity counter.',
      'Even with 90 pulls from zero pity on a 50/50, your featured success rate is ≈59.3%, which is why must-have characters should be budgeted with 180 pulls.'
    ],
    relatedToolIds: ['genshin-pity-calculator', 'genshin-primogem-wish-income-planner', 'genshin-resin-calculator']
  }
];
