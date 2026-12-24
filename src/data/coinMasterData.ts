/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ToolItem } from './types';

export const COIN_MASTER_TOOLS: ToolItem[] = [
  {
    id: 'cm-village-calculator',
    slug: 'cm-village-calculator',
    name: 'Village Cost Calculator',
    gameId: 'cm',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate the total coins required to complete your current or future village levels.',
    description: 'Accurately estimate village build costs in Coin Master. Plan your coin savings for "Village Master" or "Village Mania" events and see how much you need to reach higher milestones.',
    badge: 'Popular',
    rating: 4.8,
    reviewsCount: 120,
    userCount: '5.2K players',
    featured: true,
    tags: ['coin master', 'village', 'coins', 'upgrade cost', 'calculator'],
    seoTitle: 'Coin Master Village Cost Calculator – Village Build & Upgrade Costs',
    metaDescription: 'Calculate total coin requirements for Coin Master villages. Get exact costs per upgrade item and planning tips for Village Mania events.',
    h1: 'Coin Master Village Cost Calculator',
    canonicalPath: '/tools/cm-village-calculator',
    howToGuide: {
      overview: 'Input your current village level to see the estimated total cost and individual item prices.',
      steps: [
        { title: 'Current Level', description: 'Enter the level of the village you are currently building or planning.' },
        { title: 'View Costs', description: 'See the total coins required and the average cost per item (out of 25).' },
        { title: 'Plan for Events', description: 'Use the data to decide if you have enough coins to start during a discount event.' }
      ]
    },
    formulaExplained: {
      title: 'Village Cost Scaling & Log Interpolation',
      details: 'Every Coin Master village consists of 5 buildings upgraded 5 stars each (25 total upgrades). Verified milestone levels—from 3.10 Million at Village 1 up to 2.80 Billion at Village 100, 104.20 Billion at Village 200, and 620.70 Trillion at Village 500—anchor the cost curve, while intermediate villages between anchors are estimated via exponential log-interpolation and scaled by +3% per level above 500. Selecting a Village Mania discount (-20%, -30%, -50%, or -65%) multiplies the full village price by (1 - discountPct / 100), and dividing by 25 yields the average upgrade cost per star.',
      mathSnippet: 'DiscountedCost = VillageCost * (1 - DiscountPct / 100)'
    },
    faqs: [
      { question: 'How does the calculator estimate village levels between milestones?', answer: 'Fifteen verified anchor levels (such as Village 1, 10, 25, 50, 100, 150, 200, 250, 300, 400, and 500) return exact community cost tables, while levels in between are calculated using logarithmic interpolation.' },
      { question: 'How many upgrades are required to finish one Coin Master village?', answer: 'Each village contains 5 items with 5 star tiers apiece, requiring 25 individual upgrades in total. Dividing the full village price by 25 gives your average cost per star.' },
      { question: 'How much does Village Mania save when building a high-level village?', answer: 'Village Mania discounts range from 20% to 65% off build costs. At Village 100 (Royal Monkey, 2.80 Billion coins), a 20% discount reduces the full build to 2.24 Billion coins, while 50% cuts it to 1.40 Billion.' },
      { question: 'Should I upgrade items gradually or complete the whole village in one session?', answer: 'Saving enough coins to buy all 25 upgrades in one sitting during Village Mania avoids leaving partially built targets exposed to opponent attacks and costly repair fees.' }
    ],
    proTips: [
      'Never leave a partially built village overnight to avoid being raided and losing coins on repairs.',
      'Only start building once you have enough coins to complete all 25 items in one session.'
    ],
    relatedToolIds: ['cm-free-spin-links', 'cm-pet-timer']
  },
  {
    id: 'cm-free-spin-links',
    slug: 'cm-free-spin-links',
    name: 'Free Spin Links & Daily Rewards',
    gameId: 'cm',
    categoryId: 'trackers',
    icon: 'Gift',
    shortDescription: 'Get the latest verified free spin links and daily gift rewards for Coin Master.',
    description: 'A dedicated directory for daily Coin Master free spins and coin links. All links are sourced from official social media channels and verified to ensure they are safe and active.',
    badge: 'Daily Updated',
    rating: 4.9,
    reviewsCount: 520,
    userCount: '21K+ users',
    featured: true,
    tags: ['coin master', 'spins', 'links', 'free rewards', 'daily spins'],
    seoTitle: 'Coin Master Free Spin Links – Verified Daily Rewards 2026',
    metaDescription: 'Access daily verified Coin Master free spin links. Get 25, 50, and 100 free spins today with our updated link directory.',
    h1: 'Coin Master Free Spin Links & Daily Rewards',
    canonicalPath: '/tools/cm-free-spin-links',
    howToGuide: {
      overview: 'Use the official Moon Active channel directory to check Facebook, Instagram, X, and in-game rewards safely.',
      steps: [
        { title: 'Pick an Official Channel', description: 'Select Moon Active’s verified Coin Master Facebook, Instagram, or X account.' },
        { title: 'Open Official Link', description: 'Open reward links posted on official pages on the mobile device where Coin Master is installed.' },
        { title: 'Track Your Check-In', description: 'Use the daily checkboxes to keep track of which official channels you checked today.' }
      ]
    },
    formulaExplained: {
      title: 'Official Moon Active Reward Claim Flow',
      details: 'Moon Active distributes daily free spin and coin reward links directly across five official touchpoints—Coin Master’s verified Facebook page (@coinmaster), Instagram (@coinmasterofficial), X account (@CoinMasterGame), official Support Help Center, and in-game daily calendars and friend gifts. Each official social reward link typically carries 25 to 100 spins, expires roughly 48 to 72 hours after posting, and can only be redeemed once per Coin Master account without third-party scraping or login credentials.',
      mathSnippet: 'RedeemableSources = CheckedChannels / 5 (48-72h link window)'
    },
    faqs: [
      { question: 'Why are external scraped link URLs omitted from this checklist?', answer: 'Rather than hosting expired or unverified redirect links, this directory routes you straight to Moon Active’s verified Facebook, Instagram, X, and Support channels alongside a 0/5 daily check-in counter.' },
      { question: 'How long do official Coin Master free spin links stay active?', answer: 'Most daily reward links shared on Coin Master’s official social accounts remain redeemable for 48 to 72 hours before expiring.' },
      { question: 'Why do I get an "Invitation Expired" or already-claimed notice?', answer: 'That message appears if a social post passed its 48–72 hour expiration window or if your account already claimed that same Moon Active reward link earlier.' },
      { question: 'How can I tell if a Coin Master spin offer is legitimate or unsafe?', answer: 'Official Moon Active links open the Coin Master app immediately on your mobile device and never request your Facebook password, email login, or human-verification surveys.' }
    ],
    proTips: [
      'Open the links on the device where you have Coin Master installed for a seamless experience.',
      'Check back multiple times a day as new links are released at different hours.'
    ],
    relatedToolIds: ['cm-village-calculator', 'cm-event-planner']
  },
  {
    id: 'cm-card-tracker',
    slug: 'cm-card-tracker',
    name: 'Card Set Tracker & Missing Cards',
    gameId: 'cm',
    categoryId: 'trackers',
    icon: 'BookOpen',
    shortDescription: 'Track your card collection and manage missing cards to complete sets for spins.',
    description: 'Interactive card set tracker for Coin Master. Mark cards as collected, track your progress through hundreds of sets, and identify exactly which rare cards you need to complete your collection.',
    badge: 'New Tool',
    rating: 4.7,
    reviewsCount: 150,
    userCount: '3.4K players',
    featured: false,
    tags: ['coin master', 'cards', 'stickers', 'card sets', 'collection'],
    seoTitle: 'Coin Master Card Set Tracker – Track Missing Rare Cards',
    metaDescription: 'Manage your Coin Master card collection. Track missing gold cards and rare stickers to maximize your spin rewards.',
    h1: 'Coin Master Card Set Tracker',
    canonicalPath: '/tools/cm-card-tracker',
    howToGuide: {
      overview: 'Select a card set and click on cards to toggle their collection status. Your progress is saved automatically.',
      steps: [
        { title: 'Select Set', description: 'Browse or search for the set you are currently working on.' },
        { title: 'Mark Cards', description: 'Click a card to mark it as owned. The progress bar will update instantly.' },
        { title: 'Identify Gaps', description: 'Filter by "Missing" to see which cards you should request from friends or trade.' }
      ]
    },
    formulaExplained: {
      title: '62-Set Album & Completion Percentage Math',
      details: 'Coin Master’s permanent card catalog spans 62 album sets containing 9 cards each, totaling 558 card slots. Each set’s progress percentage equals round((Owned / 9) × 100), while the global header tracks overall owned cards out of 558 and completed sets out of 62. Your selections save automatically to browser localStorage under key cm-owned-cards-v2, and quick filters isolate Completed or Incomplete sets alongside keyword searches across set titles and rare card names.',
      mathSnippet: 'SetProgress% = round((OwnedInSet / 9) * 100)'
    },
    faqs: [
      { question: 'How many total permanent card sets and cards does the tracker cover?', answer: 'The tracker covers all 62 permanent Coin Master collections at 9 cards per set, giving 558 total card slots saved automatically in your browser.' },
      { question: 'Why do newer high-village sets display Card Slot placeholders alongside rare names?', answer: 'Early classic collections list all 9 confirmed card names, whereas newer sets highlight verified rare chase cards paired with numbered slots so you can still log every 9-card set accurately.' },
      { question: 'When can duplicate Gold Cards be traded with other players?', answer: 'Standard white cards can be sent to friends daily within send limits, whereas Gold Cards are locked until Moon Active activates a temporary Gold Card Trade event featuring those specific cards.' },
      { question: 'Does finishing a card set give extra spins during Set Blast?', answer: 'Yes. Claiming the 9th card of a set while a Set Blast event is active boosts the set completion spin, coin, and XP payout by roughly 30% to 100%.' }
    ],
    proTips: [
      'Join Facebook card trading groups to find players who have the duplicates you need.',
      'Keep your gold cards until a Gold Trade event for the specific set is active.'
    ],
    relatedToolIds: ['cm-free-spin-links', 'cm-event-planner']
  },
  {
    id: 'cm-event-planner',
    slug: 'cm-event-planner',
    name: 'Event Timer & Strategy Planner',
    gameId: 'cm',
    categoryId: 'trackers',
    icon: 'Clock',
    shortDescription: 'Plan your spin spending around active events like Raid Master and Village Mania.',
    description: 'Optimize your gameplay by tracking active and upcoming Coin Master events. Learn when to bet high, when to save coins, and how to maximize rewards during special seasonal events.',
    rating: 4.6,
    reviewsCount: 210,
    userCount: '4.1K players',
    tags: ['coin master', 'events', 'raids', 'timer', 'strategy'],
    seoTitle: 'Coin Master Event Timer – Raid Master & Village Mania Schedule',
    metaDescription: 'Stay updated on Coin Master events. Schedule your spins for Raid Master, Attack Master, and Village Mania for 2026.',
    h1: 'Coin Master Event Timer Planner',
    canonicalPath: '/tools/cm-event-planner',
    howToGuide: {
      overview: 'Review major Coin Master event types and pair your in-game timers with the right pets and bet sizing.',
      steps: [
        { title: 'Check In-Game Banners', description: 'Verify which event (Raid Madness, Attack Madness, Village Mania, or Set Blast) is live in your app.' },
        { title: 'Match Pet Synergy', description: 'Activate Foxy for Raid events or Tiger for Attack events before raising your multiplier.' },
        { title: 'Time Village Builds', description: 'Hold coin reserves until Village Mania appears in-game to discount upgrade costs.' }
      ]
    },
    formulaExplained: {
      title: 'Event Rotation & Spin Efficiency Method',
      details: 'Because Moon Active rotates Coin Master events dynamically by player village tier, account progress, and region rather than on a single global clock, smart planning matches each live in-game banner to its optimal resource sink. You evaluate event Return on Investment by dividing milestone spin rewards by spins spent during Raid Madness or Attack Madness, reserve coin stashes for 20%–65% Village Mania build discounts, hold 9th-card claims for +30%–100% Set Blast payouts, and pair Foxy or Tiger before raising bet multipliers.',
      mathSnippet: 'EventROI% = (RewardSpins / SpinsSpent) * 100'
    },
    faqs: [
      { question: 'Why does Coin Master not have a single global countdown for every event?', answer: 'Moon Active tailors event rotations, durations, and milestone thresholds dynamically to each account’s village tier and region, so your live in-game event banner is always the authoritative clock.' },
      { question: 'Which active pet pairs best with Raid Madness vs Attack Madness?', answer: 'Activate Foxy before spinning in Raid Madness to add a 4th dig spot and boost raid loot, and switch to Tiger during Attack Madness to multiply coin payouts on attacks.' },
      { question: 'How should I combine Village Mania and Set Blast?', answer: 'Hold your coins for a 20%–65% Village Mania discount to clear complete villages cheaply, then open chests or claim your 9th card during Set Blast for +30% to +100% extra completion spins.' },
      { question: 'What is Viking Quest used for compared to main spin events?', answer: 'Viking Quest lets you spend saved coins instead of spins across progressive wheel stages to earn large spin packs and guaranteed Gold or Joker cards.' }
    ],
    proTips: [
      'Save your spins until an event starts; spinning during "dead time" is inefficient.',
      'Combine Village Mania with a completed card set for a massive coin boost.'
    ],
    relatedToolIds: ['cm-pet-timer', 'cm-village-calculator']
  },
  {
    id: 'cm-pet-timer',
    slug: 'cm-pet-timer',
    name: 'Pet Food Timer & Cooldown Tracker',
    gameId: 'cm',
    categoryId: 'trackers',
    icon: 'PawPrint',
    shortDescription: 'Track your pet food duration and free activation cooldowns for Foxy, Tiger, and Rhino.',
    description: 'Ensure your pets are always active when you raid or attack. This tool tracks the 4-hour food duration and the 24-hour free activation cooldown for all Coin Master pets.',
    badge: 'Essential',
    rating: 4.5,
    reviewsCount: 110,
    userCount: '2.8K players',
    tags: ['coin master', 'pets', 'timer', 'cooldown', 'foxy'],
    seoTitle: 'Coin Master Pet Timer – Food Duration & Cooldown Tracker',
    metaDescription: 'Track Coin Master pet food timers and free activation cooldowns. Maximize your Foxy and Tiger bonuses.',
    h1: 'Coin Master Pet Timer',
    canonicalPath: '/tools/cm-pet-timer',
    howToGuide: {
      overview: 'Set your pet food timer when you feed a pet to receive a notification or visual warning when it expires.',
      steps: [
        { title: 'Select Pet', description: 'Choose between Foxy (Raids), Tiger (Attacks), or Rhino (Defense).' },
        { title: 'Start Timer', description: 'Input current remaining time or start a fresh 4-hour countdown.' },
        { title: 'Track Cooldown', description: 'Mark when you used your daily free 15-minute activation.' }
      ]
    },
    formulaExplained: {
      title: 'Pet Scaling Anchors & Food Cooldown Tracking',
      details: 'Each Coin Master companion scales linearly between verified milestone anchors up to its own level cap: Foxy rises from +16% at Lv 1 to +100% at Lv 100 and +119% Raid Bonus at Lv 400; Tiger climbs from +60% at Lv 1 to +300% at Lv 80, +400% at Lv 200, and +417% Attack Bonus at Lv 300; and Rhino increases its shield-down Attack Block probability from 10% at Lv 1 to 60% at Lv 49 and 70% at Lv 200. Feeding a Pet Treat starts a 4-hour (14,400s) active timer, while Daily Free activates a 15-minute buff alongside a persisted 24-hour (86,400s) cooldown.',
      mathSnippet: 'ActiveRaidOrAttack = BaseCoins * (1 + PetBonus%)'
    },
    faqs: [
      { question: 'What are the maximum levels and top bonuses for Foxy, Tiger, and Rhino?', answer: 'Foxy caps at Level 400 (+119% Raid Bonus), Tiger caps at Level 300 (+417% Attack Bonus), and Rhino caps at Level 200 (70% chance to block an incoming attack when shields are down).' },
      { question: 'Does Rhino multiply coin loot like Foxy and Tiger?', answer: 'No. Unlike Foxy (raids) and Tiger (attacks), Rhino grants a percentage chance—from 10% at Lv 1 to 70% at Lv 200—to prevent opponents from damaging your village when shields are gone.' },
      { question: 'How long do Pet Treats and Daily Free activations last?', answer: 'A standard Pet Treat keeps your selected pet awake for 4 full hours (240 minutes), whereas the free daily activation runs for 15 minutes and starts a 24-hour cooldown.' },
      { question: 'Do my countdown timers keep running if I close or refresh the browser?', answer: 'Yes. Both the active food expiration timestamp and the 24-hour Daily Free cooldown timestamp are stored in browser localStorage so your countdown stays accurate across reloads.' }
    ],
    proTips: [
      'Only feed Foxy when you have a significant amount of spins (50+) to ensure you get several raids.',
      'Rhino is best kept for defensive backup if you are holding a large coin balance.'
    ],
    relatedToolIds: ['cm-event-planner', 'cm-village-calculator']
  }
];
