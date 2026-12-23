/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ToolItem } from './gamesAndTools';

export const EXTRA_TOOLS_PART_2: ToolItem[] = [
  // ================= MINECRAFT EXPANSION (8 TOOLS) =================
  {
    id: 'minecraft-villager-trade-calculator',
    slug: 'minecraft-villager-trade-calculator',
    name: 'Minecraft Villager Trade & Cure Discount Calculator',
    gameId: 'minecraft',
    categoryId: 'planners',
    icon: 'DoorOpen',
    shortDescription: 'Calculate Emerald discounts from Zombie curing (1 discount post-1.20.2), Hero of the Village, and trade restocks.',
    description: 'Calculates villager trade discounts, maximum emerald price reductions, and workstation restock schedules following the official 1.20.2+ single-cure balance update.',
    rating: 4.94,
    reviewsCount: 310,
    userCount: '21.4K',
    tags: ['minecraft', 'villager', 'trading', 'emerald', 'curing', 'mending'],
    seoTitle: 'Minecraft Villager Trade Calculator – Cure Discounts & Restocks',
    metaDescription: 'Calculate emerald discounts from zombie villager curing and Hero of the Village buff with 1.20.2+ mechanics.',
    h1: 'Minecraft Villager Trade & Cure Discount Calculator',
    canonicalPath: '/tools/minecraft-villager-trade-calculator',
    howToGuide: {
      overview: 'Enter base trade price and curing status to see discounted emerald cost.',
      steps: [
        { title: 'Base Trade Price', description: 'Enter standard item price (e.g. 32 Emeralds for Mending or 24 Paper for an Emerald).' },
        { title: 'Curing Count', description: 'Toggle the "Cured" status (single cure maximum benefit in 1.20.2+).' },
        { title: 'Hero of the Village', description: 'Set your Hero level (1-5) to apply further economic discounts from Raid victories.' },
        { title: 'Calculate Savings', description: 'Review the final emerald cost and total savings percentage compared to the base price.' }
      ]
    },
    formulaExplained: {
      title: 'Post-1.20.2 Zombie Villager Single-Cure Math',
      details: 'One zombie cure gives 20 Major Positive gossip points (−20 Emeralds), clamped at a minimum price of 1 Emerald. Worked Examples: 1. 32-Emerald Mending book + 1 cure = max(1, 32 − 20) = 12 Emeralds (20 saved). 2. 15-Emerald Unbreaking III book + 1 cure = max(1, 15 − 20) = 1 Emerald (14 saved).',
      mathSnippet: 'FinalPrice = max(1, BasePrice - (IsCured ? 20 : 0))'
    },
    faqs: [
      { question: 'Why does curing a villager only give one discount in 1.20.2+?', answer: 'Mojang patched zombie-cure stacking in 1.20.2 so Major Positive gossip from curing no longer stacks multiple times; only one −20 Emerald discount applies per villager.' },
      { question: 'Which base emerald prices drop all the way to 1 Emerald after curing?', answer: 'Any single-slot trade with a base price of 21 Emeralds or lower drops to the hard 1-Emerald minimum after a single zombie cure.' },
      { question: 'Can Hero of the Village lower a 12-Emerald Mending trade even more?', answer: 'Yes. While curing caps at −20 Emeralds, winning a village raid adds Hero of the Village on top for an extra ~30% to ~55% temporary discount depending on level.' },
      { question: 'How many times can you buy a discounted book before it locks?', answer: 'Most enchanted book and gear trades lock after 12 purchases until the villager visits their linked lectern or workstation, up to twice per Minecraft day.' }
    ],
    proTips: ['Hero of the Village level V provides an additional 30% discount on non-cured items.'],
    relatedToolIds: ['minecraft-anvil-cost-calculator', 'minecraft-enchantment-calculator']
  },
  {
    id: 'minecraft-elytra-rocket-calculator',
    slug: 'minecraft-elytra-rocket-calculator',
    name: 'Minecraft Elytra Flight & Firework Rocket Calculator',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate firework rocket duration (Flight Duration 1/2/3), blocks travelled, and optimal 40° pitch angle.',
    description: 'Calculates maximum flight distances with Elytra glide physics, boost acceleration from Flight Duration 1/2/3 rockets, and unbreaking durability burn rates.',
    rating: 4.92,
    reviewsCount: 245,
    userCount: '16.8K',
    tags: ['minecraft', 'elytra', 'firework', 'rockets', 'flight distance', 'glide'],
    seoTitle: 'Minecraft Elytra Rocket Calculator – Flight Speed & Glide Physics',
    metaDescription: 'Calculate Elytra travel distance, firework rocket consumption, and optimal flight pitch angles in Minecraft.',
    h1: 'Minecraft Elytra Flight & Firework Rocket Calculator',
    canonicalPath: '/tools/minecraft-elytra-rocket-calculator',
    howToGuide: {
      overview: 'Input trip distance in overworld blocks to find required rockets and trip flight time.',
      steps: [
        { title: 'Distance', description: 'Enter distance in blocks to your destination (e.g., 5000 blocks to an outer End island).' },
        { title: 'Rocket Duration', description: 'Select Flight Duration 1, 2, or 3 based on your firework recipe.' },
        { title: 'Flight Pitch', description: 'Adjust your viewing angle (0° to 40°) to find the balance between speed and glide distance.' }
      ]
    },
    formulaExplained: {
      title: 'Elytra Cruising Speed & Rocket Tier Scaling',
      details: 'Estimates rocket consumption using 55, 85, and 120 blocks per rocket for Flight Durations 1, 2, and 3 at 33.5 blocks/sec cruising speed. Worked Examples: 1. 1,500 blocks at Duration 2: ceil(1,500 ÷ 85) = 18 rockets, 45s flight time, ~11 durability with Unbreaking III. 2. 5,000 blocks: 42 Duration-3 rockets vs 91 Duration-1 rockets (2m 29s flight).',
      mathSnippet: 'Rockets = ceil(Distance / TierBoost) | FlightTime = round(Distance / 33.5)'
    },
    faqs: [
      { question: 'Which firework duration is most gunpowder efficient for Elytra travel?', answer: 'Flight Duration 1 gives the most travel distance per unit of gunpowder (for example, 31 gunpowder for 5,000 blocks vs 42 gunpowder with Duration 3), though Duration 3 needs far fewer mid-air clicks.' },
      { question: 'Should Elytra boost rockets include Firework Stars?', answer: 'No. Always craft blank rockets using only 1 Paper and 1–3 Gunpowder. Firework Stars deal explosion damage directly to you each time you boost.' },
      { question: 'How fast does an Elytra lose durability during rocket flight?', answer: 'Without Unbreaking, an Elytra loses roughly 1 durability per second of flight (432 seconds max). Unbreaking III quarters that burn rate to roughly 1 durability every 4 seconds.' },
      { question: 'How much vertical or Nether distance advantage do I get?', answer: 'Flying inside the Nether above the ceiling (or cleared tunnels) covers 8 Overworld blocks per 1 Nether block flown, reducing 10,000-block Overworld trips to 1,250 Nether blocks.' }
    ],
    proTips: ['Gliding at a pitch of 0° to 10° maintains forward momentum with minimal altitude decay.'],
    relatedToolIds: ['minecraft-distance-calculator', 'minecraft-coordinate-converter']
  },
  {
    id: 'minecraft-pyramid-beacon-planner',
    slug: 'minecraft-pyramid-beacon-planner',
    name: 'Minecraft Beacon Pyramid Planner & Block Cost',
    gameId: 'minecraft',
    categoryId: 'planners',
    icon: 'Shapes',
    shortDescription: 'Calculate full pyramid mineral block requirements (164 blocks / 1,476 ingots) for 4-tier beacons.',
    description: 'Plans 1-tier, 2-tier, 3-tier, and full 4-tier beacon pyramids. Calculates exact ingots, raw ores, and block stacks needed (Iron, Gold, Emerald, Diamond, Netherite).',
    rating: 4.95,
    reviewsCount: 290,
    userCount: '19.2K',
    tags: ['minecraft', 'beacon', 'pyramid', 'iron', 'haste ii', 'netherite'],
    seoTitle: 'Minecraft Beacon Pyramid Calculator – Block Cost & Stacks',
    metaDescription: 'Calculate the mineral blocks and ingot stacks needed for full 4-tier Haste II beacons in Minecraft.',
    h1: 'Minecraft Beacon Pyramid Planner & Block Cost',
    canonicalPath: '/tools/minecraft-pyramid-beacon-planner',
    howToGuide: {
      overview: 'Choose desired pyramid tier (1 to 4) and mineral block type to get total blocks and stacks needed.',
      steps: [
        { title: 'Pyramid Tier', description: 'Select Tier 1 (9 blocks), Tier 2 (34), Tier 3 (83), or Tier 4 (164 blocks).' },
        { title: 'Mineral Type', description: 'Choose your material (Iron, Gold, Emerald, Diamond, or Netherite) to see the total ingot cost.' },
        { title: 'Inventory Breakdown', description: 'Review the total stacks and items needed to fill your shulker boxes before building.' }
      ]
    },
    formulaExplained: {
      title: 'Pyramid Layer Sums & Ingot Conversions',
      details: 'Pyramid layers add 3×3 (9) + 5×5 (25) + 7×7 (49) + 9×9 (81) = 164 blocks total. Worked Examples: 1. 4-Layer Iron Pyramid: 164 blocks (3 carry stacks) = 1,476 Iron Ingots (23 full stacks + 4) with 60-block planner range. 2. 3-Layer Netherite: 83 blocks = 747 ingots (2,988 Netherite Scrap + 2,988 Gold).',
      mathSnippet: 'Ingots = CumulativeBlocks × 9 | PlannerRange = 20 + 10 × Layers'
    },
    faqs: [
      { question: 'How many blocks and ingots does a full 4-layer beacon pyramid take?', answer: 'A 4-layer pyramid requires exactly 164 mineral blocks (2 stacks + 36 blocks), which equals 1,476 ingots or gems (23 full stacks + 4 loose items).' },
      { question: 'Does a Netherite beacon pyramid work better than Iron or Emerald?', answer: 'No. Iron, Gold, Emerald, Diamond, and Netherite blocks provide identical range and status effects—and can even be mixed inside the same pyramid.' },
      { question: 'Why does the planner show 60 blocks of range at Layer 4 instead of 50?', answer: 'This planner models range as 20 + 10 × Layers (30 / 40 / 50 / 60 blocks). Keep in mind that vanilla Java Edition beacons cap horizontal radius at 20 / 30 / 40 / 50 blocks.' },
      { question: 'Can I make the inside of a 4-layer beacon pyramid hollow?', answer: 'No. Every block inside the 3×3, 5×5, 7×7, and 9×9 layers under the beacon must be a solid mineral block, and the column directly above the beacon must stay clear or transparent.' }
    ],
    proTips: ['Iron and Emeralds are the easiest blocks to mass produce using iron golem farms or villager trading halls.'],
    relatedToolIds: ['minecraft-stack-calculator', 'minecraft-beacon-calculator']
  },
  {
    id: 'minecraft-3d-portal-linker',
    slug: 'minecraft-3d-portal-linker',
    name: 'Minecraft 3D Nether Portal Linker (X, Y, Z)',
    gameId: 'minecraft',
    categoryId: 'converters',
    icon: 'DoorOpen',
    shortDescription: 'Calculate precise 3D (X, Y, Z) portal links to prevent portal bleeding and wrong-destination exits.',
    description: 'Calculates exact portal pair matching using full 3D coordinates. Accounts for the 128-block spherical search radius in the Nether and 1024-block search in the Overworld.',
    rating: 4.96,
    reviewsCount: 340,
    userCount: '23.5K',
    tags: ['minecraft', 'nether portal', '3d coordinates', 'portal linking', 'y level'],
    seoTitle: 'Minecraft 3D Nether Portal Linker – Precise XYZ Linking',
    metaDescription: 'Calculate exact 3D coordinates (X, Y, Z) for Nether portals to eliminate accidental cross-linking and wrong spawns.',
    h1: 'Minecraft 3D Nether Portal Linker (X, Y, Z)',
    canonicalPath: '/tools/minecraft-3d-portal-linker',
    howToGuide: {
      overview: 'Enter Overworld X, Y, Z coordinates to compute the ideal Nether portal coordinates and vice-versa.',
      steps: [
        { title: 'Overworld Coords', description: 'Enter Overworld X, Y, and Z values from your F3 menu.' },
        { title: 'Dimension Mapping', description: 'Review the 8:1 horizontal scale results and identical Y-level recommendation.' },
        { title: 'Linking Radius', description: 'Ensure no other portals are within 128 blocks of your calculated Nether exit.' }
      ]
    },
    formulaExplained: {
      title: '8:1 Horizontal Scaling & Search Box Matching',
      details: 'Scales X and Z by 8 while keeping Y 1:1, then checks ±16 blocks in the Nether and ±128 blocks in the Overworld. Worked Examples: 1. Overworld (800, 70, 400) → Nether (100, 70, 50) with ±16 Nether box X:84..116, Z:34..66. 2. Overworld (-1000, 64, 605) → exact (-125, 64, 75.625), rounded (-125, 64, 76).',
      mathSnippet: 'Nether(X, Z) = Overworld(X, Z) ÷ 8 | Y_Nether = Y_Overworld'
    },
    faqs: [
      { question: 'Why does Y-level still matter if only X and Z scale by 8?', answer: 'Minecraft selects the closest valid portal inside the search box using full 3D Euclidean distance. Matching Y ensures an underground base portal does not accidentally link to a Nether roof portal at Y=120+.' },
      { question: 'What is the difference between the ±16 Nether box and ±128 Overworld box?', answer: 'When entering the Nether, the game scans ±16 blocks around your scaled X/Z target. Returning to the Overworld scans ±128 blocks horizontally around the ×8 coordinates.' },
      { question: 'How close can two Overworld portals be without bleeding into each other?', answer: 'Without manually building both paired Nether portals at exact ÷8 coordinates, portals within 128 Overworld blocks (especially if auto-generated) often hijack the same Nether exit. Manual 3D linking lets you place them much closer safely.' },
      { question: 'What should I do with fractional ÷8 coordinates like 75.625?', answer: 'Round to the nearest whole block (76) and light your portal there; being within 0.5 blocks beats almost any other nearby portal in 3D distance.' }
    ],
    proTips: ['Build your Nether portal roof at Y=120 near the bedrock ceiling for unobstructed highways.'],
    relatedToolIds: ['minecraft-nether-portal-calculator', 'minecraft-coordinate-converter']
  },
  {
    id: 'minecraft-crop-growth-timer',
    slug: 'minecraft-crop-growth-timer',
    name: 'Minecraft Crop Growth & Light Level Simulator',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'Flame',
    shortDescription: 'Calculate random tick growth probabilities for wheat, carrots, potatoes, and alternating row bonuses.',
    description: 'Calculates crop maturation times based on hydrated farmland, light level requirements (minimum 9), and the alternating crop row adjacency speed multiplier.',
    rating: 4.89,
    reviewsCount: 160,
    userCount: '11.1K',
    tags: ['minecraft', 'crops', 'farming', 'wheat', 'carrots', 'random tick'],
    seoTitle: 'Minecraft Crop Growth Calculator – Alternating Row Speed',
    metaDescription: 'Calculate crop growth rates and time to harvest in Minecraft. Simulates alternating rows and hydration bonuses.',
    h1: 'Minecraft Crop Growth & Light Level Simulator',
    canonicalPath: '/tools/minecraft-crop-growth-timer',
    howToGuide: {
      overview: 'Select crop type and planting pattern to view average minutes to fully mature.',
      steps: [
        { title: 'Crop Type', description: 'Choose Wheat, Carrots, Potatoes, or Beetroots.' },
        { title: 'Planting Pattern', description: 'Choose Alternating Rows (Fastest) or Monoculture (Slower).' },
        { title: 'Hydration Level', description: 'Set whether the soil is hydrated (water within 4 blocks) or dry.' },
        { title: 'Light Level', description: 'Ensure light is 9 or higher to prevent crops from popping out of the ground.' }
      ]
    },
    formulaExplained: {
      title: 'Estimated Random-Tick Growth & Bone Meal Formula',
      details: 'Models Poisson random-tick maturation ranges (~50–60 mins for 8-stage hydrated crops under 24/7 light, ~20–25 mins for 4-stage Beetroot, ~2× slower dry, ~25% faster alternating rows, 1.5× longer sunlight-only). Worked Examples: 1. 64 Hydrated Wheat (Monoculture): ~50–60 mins, ~171 Bone Meal, ~64 Wheat. 2. 80 Alternating Carrots: ~36–45 mins, ~280 Carrots.',
      mathSnippet: 'BoneMealNeeded = ceil(Crops × Stages / 3) | AvgYield = Crops × AvgDropPerPlant'
    },
    faqs: [
      { question: 'Why are growth times shown as estimated ranges instead of an exact countdown?', answer: 'Minecraft crops only advance when chosen by random block ticks (Poisson distribution), so individual wheat or carrot plants in the same 9×9 field finish at slightly different times.' },
      { question: 'Why do alternating rows cut growth time by roughly 25%?', answer: 'Planting identical crops next to one another horizontally or diagonally triggers a 50% growth speed penalty. Alternating strips (such as Wheat, Carrots, Wheat, Carrots) removes that penalty completely.' },
      { question: 'How many crops can one water block hydrate?', answer: 'A single water source block hydrates farmland up to 4 blocks outward in every horizontal and diagonal direction—covering an entire 9×9 grid (80 crops around 1 central water block).' },
      { question: 'How much bone meal does it take to insta-grow 64 wheat?', answer: 'Each bone meal advances 2–5 growth stages (average 3). For 64 8-stage wheat plants, expect ceil(64 × 8 ÷ 3) = 171 bone meal (~3 stacks).' }
    ],
    proTips: ['Alternating rows of Wheat and Carrots eliminates the penalty and cuts growth time in half.'],
    relatedToolIds: ['minecraft-redstone-tick-calculator', 'minecraft-stack-calculator']
  },
  {
    id: 'minecraft-firework-star-creator',
    slug: 'minecraft-firework-star-creator',
    name: 'Minecraft Firework Star & Rocket Recipe Crafter',
    gameId: 'minecraft',
    categoryId: 'generators',
    icon: 'Sparkles',
    shortDescription: 'Craft custom firework stars: shapes (Ball, Creeper, Star, Burst), fade colors, twinkle, and trail effects.',
    description: 'Interactive firework recipe planner. Previews explosive patterns and calculates required gunpowder, dyes, glowstone dust, and diamond ingredients.',
    rating: 4.93,
    reviewsCount: 205,
    userCount: '14.3K',
    tags: ['minecraft', 'fireworks', 'firework star', 'creeper', 'crafting recipe'],
    seoTitle: 'Minecraft Firework Star Generator – Recipe & Visual Preview',
    metaDescription: 'Create custom firework stars and rocket recipes in Minecraft with shape modifiers and fade colors.',
    h1: 'Minecraft Firework Star & Rocket Recipe Crafter',
    canonicalPath: '/tools/minecraft-firework-star-creator',
    howToGuide: {
      overview: 'Select star shape, primary dye colors, fade colors, and trail effects to generate the crafting grid.',
      steps: [
        { title: 'Shape Modifier', description: 'Select Small Ball (none), Large Ball (Fire Charge), Creeper Head, or Star (Gold Nugget).' },
        { title: 'Primary Colors', description: 'Add 1-8 dyes to set the initial explosion burst colors.' },
        { title: 'Fade Effects', description: 'Add dyes to set the secondary "fade-to" colors as the sparks vanish.' },
        { title: 'Twinkle & Trail', description: 'Toggle Glowstone (Twinkle) and Diamond (Trail) for high-end cinematic effects.' }
      ]
    },
    formulaExplained: {
      title: 'Firework Star Slots & 3-Rocket Crafting Totals',
      details: 'Every star takes 1 Gunpowder + 1–8 dyes + optional Shape, Twinkle (Glowstone), and Trail (Diamond) inside a 9-slot grid; 3 rockets yield from 1 Paper + 1–3 Gunpowder + 0–7 Stars. Worked Examples: 1. Default Large Ball Red/Yellow Twinkle (Flight 2, 1 Star): 3 Gunpowder, 1 Paper, 1 Fire Charge, 2 Dyes, 1 Glowstone; up to 7 damage. 2. 3-Star Creeper Fade (Flight 3): 6 Gunpowder, 3 Heads; up to 11 damage.',
      mathSnippet: 'TotalGunpowder = FlightDuration + StarCount | MaxDamage = 5 + StarCount × 2'
    },
    faqs: [
      { question: 'Why can’t I fit 8 primary dyes plus Shape, Twinkle, and Trail in one star?', answer: 'A Crafting Table only has 9 slots, and 1 slot is always taken by Gunpowder. Adding a Shape item, Glowstone Dust, and Diamond leaves room for at most 5 primary dyes unless you omit modifiers.' },
      { question: 'How much crossbow damage does a 7-star firework rocket deal?', answer: 'A firework rocket loaded with 7 Firework Stars deals up to 5 + (7 × 2) = 19 explosion damage (9.5 hearts) at the blast center when shot from a Crossbow.' },
      { question: 'Is it safe to use custom Firework Stars in Elytra rockets?', answer: 'No. Boosting an Elytra with any rocket containing 1 or more stars explodes on you for self-damage. Set Stars per Rocket to 0 for safe blank boost rockets.' },
      { question: 'Do Fade colors take up slots during the first Firework Star craft?', answer: 'No. Fade-to dyes are added in an optional second craft by combining your finished Firework Star with 1–8 dyes—separate from the initial 9-slot star recipe.' }
    ],
    proTips: ['Use Flight Duration 1 blank rockets (1 paper + 1 gunpowder) for Elytra flying to avoid self-inflicted damage.'],
    relatedToolIds: ['minecraft-elytra-rocket-calculator', 'minecraft-anvil-cost-calculator']
  },
  {
    id: 'minecraft-armor-damage-reduction-calculator',
    slug: 'minecraft-armor-damage-reduction-calculator',
    name: 'Minecraft Armor & Toughness Damage Calculator',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'Shield',
    shortDescription: 'Calculate incoming damage reduction from Armor Points (0–20), Armor Toughness, and Protection IV EPF.',
    description: 'Computes exact damage taken after factoring in armor defense points, diamond/netherite toughness penetration resistance, and Protection IV enchantment factors (EPF up to 80% cap).',
    rating: 4.96,
    reviewsCount: 320,
    userCount: '22.7K',
    tags: ['minecraft', 'armor', 'toughness', 'protection iv', 'epf', 'damage'],
    seoTitle: 'Minecraft Armor Damage Calculator – Toughness & Protection IV EPF',
    metaDescription: 'Calculate true damage reduction in Minecraft from Armor Points, Toughness, and Protection IV enchantments.',
    h1: 'Minecraft Armor & Toughness Damage Calculator',
    canonicalPath: '/tools/minecraft-armor-damage-reduction-calculator',
    howToGuide: {
      overview: 'Enter incoming attack damage, total armor defense points, toughness, and Protection levels to see final hearts lost.',
      steps: [
        { title: 'Incoming Damage', description: 'Enter raw damage points (e.g., 20 for Warden sonic boom, 49 for Charged Creeper).' },
        { title: 'Armor Points', description: 'Enter total armor chest icons (20 for full diamond/netherite, 15 for iron).' },
        { title: 'Armor Toughness', description: 'Enter toughness points (8 for Diamond, 12 for Netherite).' },
        { title: 'Protection Levels', description: 'Sum your Protection enchantments (max 16 for Prot IV on all 4 pieces).' }
      ]
    },
    formulaExplained: {
      title: 'Official Java 1.9+ Armor, Toughness & EPF Formula',
      details: 'Effective defense = min(20, max(Armor/5, Armor − Damage ÷ (2 + Toughness/4))) before multiplying by EPF × 4%. Worked Examples: 1. 10 HP vs Full Diamond (20 Armor, 8 Toughness, 0 Prot): 70.0% reduction → 3.00 HP (1.50 ♥), 7 hits to die. 2. 24 HP vs Full Prot IV Netherite (20 Armor, 12 Toughness, 16 Prot): 85.9% combined reduction → 3.39 HP (1.69 ♥), 6 hits.',
      mathSnippet: 'FinalDamage = Damage × (1 - min(20, max(Armor/5, Armor - Damage/(2 + Toughness/4))) / 25) × (1 - min(20, Prot) × 0.04)'
    },
    faqs: [
      { question: 'Why does Full Diamond block 70% instead of 80% against a 10-damage hit?', answer: 'In Java 1.9+, incoming damage pierces defense points via Damage ÷ (2 + Toughness ÷ 4). A 10 HP hit subtracts 10 ÷ 4 = 2.5 from Diamond’s 20 points, leaving 17.5 ÷ 25 = 70.0% reduction.' },
      { question: 'How does Armor Toughness differ between Iron, Diamond, and Netherite?', answer: 'Iron has 0 Toughness (divisor 2), Diamond has 8 (divisor 4), and Netherite has 12 (divisor 5)—meaning Netherite preserves far more base armor reduction against Creeper blasts and axe crits.' },
      { question: 'What is the maximum damage reduction from Protection IV alone?', answer: 'Full Protection IV across all four pieces totals 16 levels (16 EPF), blocking 16 × 4% = 64% of whatever damage remains after base armor—yielding up to 92.8% combined reduction against light hits.' },
      { question: 'Does Fire, Blast, or Projectile Protection stack past level 16 EPF?', answer: 'Yes in-game: specialized protections give 2 EPF per level up to the global 20 EPF cap (80% enchantment reduction), whereas standard Protection gives 1 EPF per level (64% max on Prot IV × 4).' }
    ],
    proTips: ['Full Protection IV armor provides 64% flat damage reduction applied after base armor calculations.'],
    relatedToolIds: ['minecraft-damage-calculator', 'minecraft-enchantment-calculator']
  },
  {
    id: 'minecraft-village-raid-calculator',
    slug: 'minecraft-village-raid-calculator',
    name: 'Minecraft Village Raid Wave & Totem Drops',
    gameId: 'minecraft',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Calculate raid mob spawns per wave (Pillagers, Vindicators, Ravagers, Evokers) and Totem drops by Bad Omen level.',
    description: 'Calculates raid difficulty waves (3 to 7 waves based on Easy/Normal/Hard) and expected Totems of Undying and emerald drops from Evokers.',
    rating: 4.91,
    reviewsCount: 195,
    userCount: '13.4K',
    tags: ['minecraft', 'raid', 'bad omen', 'evoker', 'totem of undying', 'ravager'],
    seoTitle: 'Minecraft Village Raid Calculator – Waves & Totem of Undying Drops',
    metaDescription: 'Calculate raid waves, mob counts, and Totem of Undying drop rates for Easy, Normal, and Hard difficulty raids.',
    h1: 'Minecraft Village Raid Wave & Totem Drops',
    canonicalPath: '/tools/minecraft-village-raid-calculator',
    howToGuide: {
      overview: 'Select world difficulty and Bad Omen level to view total waves and mob breakdown.',
      steps: [
        { title: 'Difficulty', description: 'Select Easy (3 waves), Normal (5 waves), or Hard (7 waves).' },
        { title: 'Bad Omen Level', description: 'Select Bad Omen I to V to calculate bonus mob spawns and loot quality.' },
        { title: 'Wave Analysis', description: 'Review the mob breakdown for each wave, specifically counting Evokers and Ravagers.' }
      ]
    },
    formulaExplained: {
      title: 'Raid Wave Scaling & Loot Expectations',
      details: 'Standard Java wave counts scale as Easy (3–5), Normal (5–7), and Hard (7–8) across Bad Omen I–V, with Hero of the Village discounting ~30%–55%. Worked Examples: 1. Normal + Bad Omen I: 5 waves, Ravagers Wave 3+, Evoker Wave 5, ~30% Hero discount. 2. Hard + Bad Omen V: 8 waves, ~3–5+ Totems (approx.), ~35–85+ Emeralds, ~55% Hero discount.',
      mathSnippet: 'HeroDiscount ≈ 30% + (BadOmenLevel − 1) × 6.25% | Totems ≈ 1 per Evoker'
    },
    faqs: [
      { question: 'How many waves does a village raid have in Java Edition?', answer: 'Standard Java scaling runs 3–5 waves on Easy, 5–7 waves on Normal, and 7–8 waves on Hard depending on your Bad Omen level (I through V).' },
      { question: 'Which raid wave do Ravagers and Evokers first appear on?', answer: 'On Normal and Hard difficulties, Ravagers enter starting in Wave 3 and Evokers join from Wave 5 onward (on Easy, Evokers only appear if Bad Omen IV–V triggers Wave 5).' },
      { question: 'Does Looting III increase Totem of Undying drops from Evokers?', answer: 'No. Every Evoker drops exactly 1 Totem of Undying regardless of Looting level, though Looting does boost emerald drops from illagers.' },
      { question: 'How long does Hero of the Village last after winning a raid?', answer: 'Completing all raid waves grants Hero of the Village matching your Bad Omen level for 40 real-world minutes (2 full in-game days).' }
    ],
    proTips: ['Trapping a raid in a water funnel allows effortless semi-automatic emerald and totem farming.'],
    relatedToolIds: ['minecraft-villager-trade-calculator', 'minecraft-damage-calculator']
  },

  // ================= ROBLOX EXPANSION (6 TOOLS) =================
  {
    id: 'robux-to-usd-calculator',
    slug: 'robux-to-usd-calculator',
    name: 'Robux to USD Calculator',
    gameId: 'roblox',
    categoryId: 'converters',
    icon: 'DollarSign',
    shortDescription: 'Two-way Robux ↔ USD converter with retail purchase tiers ($0.0125/R$), +10% Premium bonuses, and DevEx cashout rates ($0.0038/R$, 30,000 R$ minimum).',
    description: 'Real-time two-way Robux to USD and USD to Robux converter. Compare official store purchase packages ($4.99 for 400 R$ to $199.99 for 22,500 R$, plus +10% Roblox Premium bonus tiers) alongside real-world developer cashout payouts at the official $0.0038/R$ DevEx rate (30,000 Robux minimum).',
    badge: 'USD & DevEx',
    rating: 4.98,
    reviewsCount: 4240,
    userCount: '169k+ users',
    featured: true,
    tags: ['roblox', 'robux to usd', 'usd converter', 'real money', 'store tiers', 'premium bonus', 'devex', 'cashout'],
    seoTitle: 'Robux to USD Calculator – Store Rates & DevEx ($0.0038/R$) Cashout',
    metaDescription: 'Convert Robux to USD and USD to Robux instantly. Compare store purchase costs ($0.0125/R$ + 10% Premium bonus) and official DevEx cashout payouts ($0.0038/R$, 30,000 Robux minimum).',
    h1: 'Robux to USD Converter & Official DevEx Cashout Calculator',
    canonicalPath: '/tools/robux-to-usd-calculator',
    howToGuide: {
      overview: 'Convert between Robux and US Dollars in both directions to compare retail purchase prices against Developer Exchange (DevEx) payouts.',
      steps: [
        { title: 'Choose Conversion Direction', description: 'Switch between "Robux (R$) → Real USD ($)" and "Real USD ($) → Robux (R$)".' },
        { title: 'Enter Amount or Pick a Store Tier', description: 'Type any Robux balance or dollar budget, or click an official Roblox store package ($4.99 to $199.99).' },
        { title: 'Toggle Roblox Premium (+10%)', description: 'Enable the +10% Roblox Premium bonus (~88 R$/$ vs standard ~80 R$/$) to compare store package yields.' },
        { title: 'Check DevEx Rate & 30,000 R$ Minimum', description: 'View official $0.0038/R$ DevEx cashout value and verify eligibility against the 30,000 Earned Robux ($114.00 USD) minimum.' }
      ]
    },
    formulaExplained: {
      title: 'Robux Store Purchase Rate vs. Official DevEx Cashout Formula',
      details: '• Retail Store Purchase Rate: ~$0.0125 USD per Robux (~80 Robux per $1.00 USD)\n• Premium Subscriber Store Rate (+10%): ~88 Robux per $1.00 USD\n• Official Developer Exchange (DevEx) Rate: $0.0038 USD per 1 Earned Robux ($380 per 100,000 Robux)\n• DevEx Minimum Requirement: 30,000 Earned Robux ($114.00 USD)',
      mathSnippet: 'Store_USD = Robux * $0.0125 | DevEx_USD = Robux * $0.0038 (Min 30,000 R$)'
    },
    faqs: [
      { question: 'How much is 10,000 Robux in real money?', answer: 'At the baseline retail store rate ($0.0125 per Robux), 10,000 Robux equals $125.00 USD (or $99.99 USD via the 10,000 R$ bundle). Through the Developer Exchange (DevEx) program at $0.0038 per Robux, 10,000 Earned Robux equals $38.00 USD.' },
      { question: 'Is Robux worth the same when buying as when cashing out?', answer: 'No. Roblox sells Robux at ~$0.0125 each (~80 Robux per dollar), whereas the Developer Exchange (DevEx) pays creators $0.0038 per Earned Robux.' },
      { question: 'What is the minimum Robux required to DevEx?', answer: 'The minimum threshold to submit a DevEx cashout request is 30,000 Earned Robux ($114.00 USD at $0.0038/R$). Only earned Robux from game passes, developer products, and catalog sales qualify; purchased Robux is ineligible.' }
    ],
    proTips: [
      'Subscribing to Roblox Premium gives you 10% more Robux on every official store purchase tier.',
      'Only earned Robux from game monetization and avatar item sales qualify for the 30,000 Robux DevEx cashout threshold.'
    ],
    relatedToolIds: ['robux-tax-calculator', 'roblox-devex-calculator', 'roblox-group-payout-calculator']
  },
  {
    id: 'blox-fruits-trading-calculator',
    slug: 'blox-fruits-trading-calculator',
    name: 'Blox Fruits Trading Calculator',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'ShoppingCart',
    shortDescription: 'Evaluate Blox Fruits trade fairness (Kitsune, Dragon, Leopard, Dough, Buddha) with a dedicated 40% Beli difference rule evaluator.',
    description: 'Comprehensive Blox Fruits trading value calculator and 40% Beli rule evaluator. Compare Your Offer vs Their Offer across Mythical, Legendary, Rare, and Uncommon fruits using community market values and demand ratings (1–10), then verify in-game 40% Beli trade compliance on the dedicated evaluator.',
    badge: 'Update 21+',
    rating: 4.97,
    reviewsCount: 6730,
    userCount: '245k+ traders',
    featured: true,
    tags: ['roblox', 'blox fruits', 'trading', 'kitsune', 'dragon', 'leopard', 'dough', 'buddha', 'beli', '40% rule', 'trade value'],
    seoTitle: 'Blox Fruits Trading Calculator – Fruit Values & 40% Beli Rule Evaluator',
    metaDescription: 'Calculate Blox Fruits trade fairness with community values for Kitsune, Dragon, Leopard, Dough, and Buddha plus the 40% in-game Beli rule evaluator.',
    h1: 'Blox Fruits Trading Calculator & 40% Beli Rule Evaluator',
    canonicalPath: '/tools/blox-fruits-trading-calculator',
    howToGuide: {
      overview: 'Evaluate any Blox Fruits trade for market value profit (Win / Fair / Loss) and verify compliance with the mandatory 40% in-game Beli limit.',
      steps: [
        { title: 'Add Fruits to Your Offer', description: 'Select up to 4 physical fruits you are placing on the trading table.' },
        { title: 'Add Fruits to Their Offer', description: 'Select up to 4 fruits the other player is offering in return.' },
        { title: 'Review Win / Fair / Loss Verdict', description: 'Compare total community trading values and demand ratings (1–10) across both offers.' },
        { title: 'Validate the 40% Beli Rule', description: 'Use the 40% Beli Rule Evaluator section (synced with your fruits or custom Beli amounts) to confirm the gap is 40% or lower and see exact Beli adds needed.' }
      ]
    },
    formulaExplained: {
      title: 'In-Game 40% Beli Rule & Community Trading Values',
      details: '• In-Game 40% Trade Limit: |Beli_You - Beli_Them| / max(Beli_You, Beli_Them) ≤ 0.40 (equivalently, the lower side must be at least 60% of the higher side).\n• Community Trading Value: Reflects player demand, PvP viability, and grinding utility rather than raw NPC shop Beli price (e.g., Dragon Rework = 180M value, Kitsune = 125M value, Leopard = 40M value, Buddha = 8M value).',
      mathSnippet: 'Beli_Diff = |Beli_A - Beli_B| / max(Beli_A, Beli_B) <= 40% | Min_Side >= 0.60 * Max_Side'
    },
    faqs: [
      { question: 'Why does Blox Fruits say "Value difference is too high"?', answer: 'To prevent real-world trading, scamming, and alt-account transfers, the in-game trade tables block any trade whose total NPC Beli shop prices differ by more than 40%.' },
      { question: 'Why does Buddha fruit trade for much higher than its Beli price?', answer: 'Buddha costs 1,200,000 Beli in the fruit shop, but carries an ~8M trading value and 10/10 demand because Awakened Buddha is universally recognized as the fastest grinding fruit.' },
      { question: 'How do I pass the 40% Beli rule when trading high-demand fruits?', answer: 'Add low-demand Mythical or Legendary fruits with high shop Beli prices—such as Gravity (2.5M Beli) or Shadow (2.9M Beli)—as price fillers until the Beli gap drops below 40%.' }
    ],
    proTips: [
      'Low-demand Mythicals like Gravity (2.5M Beli) are ideal price adds to meet the 40% requirement without sacrificing high-demand value.',
      'Always verify physical fruit trades in the Cafe (Second Sea) or Mansion (Third Sea) safe zones.'
    ],
    relatedToolIds: ['blox-fruits-stat-calculator', 'blox-fruits-xp-calculator', 'blox-fruits-damage-calculator']
  },
  {
    id: 'roblox-group-payout-calculator',
    slug: 'roblox-group-payout-calculator',
    name: 'Roblox Group Payout Calculator',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'Users',
    shortDescription: 'Split Roblox group funds & multi-stream studio team earnings (Gamepasses, Dev Products, Commissions, Premium Payouts) into exact Robux & DevEx USD shares.',
    description: 'Complete Roblox Group Payout & Studio Team Earnings Splitter. Switch between Direct Group Funds Balance splitting or Multi-Stream Team Revenue Aggregation (Gamepasses, Developer Products, Avatar Commissions, and Premium Playtime Payouts), allocate custom percentage splits to scripters, builders, designers, and studio reserves, and preview DevEx USD payouts ($0.0038/R$) with 0% additional payout tax.',
    badge: 'Group & Team Splits',
    rating: 4.94,
    reviewsCount: 1800,
    userCount: '45k+ teams',
    featured: true,
    tags: ['roblox', 'group payout', 'team splits', 'revenue split', 'developer earnings', 'scripter', 'builder', 'studio', 'devex'],
    seoTitle: 'Roblox Group Payout Calculator – Team Earnings & Revenue Splitter',
    metaDescription: 'Split Roblox group funds and multi-source studio team earnings fairly with custom percentages, 0% payout fee math, and DevEx USD cashout values.',
    h1: 'Roblox Group Payout & Team Earnings Split Calculator',
    canonicalPath: '/tools/roblox-group-payout-calculator',
    howToGuide: {
      overview: 'Combine studio revenue streams or enter your existing group funds balance, then assign percentage splits to calculate each developer\'s exact Robux and DevEx USD payout.',
      steps: [
        { title: 'Choose Pool Mode', description: 'Select "Team Earnings Streams (Multi-Source)" to sum Gamepasses (70% Net), Dev Products, Avatar Commissions, and Premium Payouts, or "Group Funds Balance (Direct Split)" for a single pool.' },
        { title: 'Configure Team Member Splits', description: 'Edit member names/roles, add or remove contributors, and adjust percentage sliders for scripters, builders, designers, and studio reserve funds.' },
        { title: 'Review Individual Robux & DevEx USD Shares', description: 'See floored Robux payouts, DevEx USD equivalents (@ $0.0038/R$), and any rounding remainder left in group funds.' }
      ]
    },
    formulaExplained: {
      title: 'Group Payout & Studio Team Earnings Split Formulas',
      details: '• Multi-Stream Group Total = Gamepasses (70% Net) + Dev Products + Avatar Commissions + Premium Payouts\n• Member Robux Payout = floor(Total Group Robux × (Member_Percent / 100))\n• Member DevEx USD Value = Member Robux × $0.0038\n• Group Payout Fee: 0% (Roblox already deducted its 30% marketplace fee when the Robux were originally earned)',
      mathSnippet: 'Member_Share = floor(Total_Group_Robux × Split%) | DevEx_USD = Member_Share × $0.0038'
    },
    faqs: [
      { question: 'Does Roblox take a tax when sending group payouts?', answer: 'No. Group payouts have a 0% fee because the 30% Roblox marketplace tax was already deducted when the revenue was originally earned.' },
      { question: 'How do Roblox Group Recurring Payouts work?', answer: 'Roblox group owners can configure recurring percentage splits that automatically distribute incoming group revenue across designated team members.' },
      { question: 'Can team members DevEx Robux received from group payouts?', answer: 'Yes. Group payouts funded by verified game monetization or catalog earnings count as clean Earned Robux and qualify for DevEx at $0.0038 USD per Robux (minimum 30,000 Robux).' }
    ],
    proTips: [
      'New group members must wait 14 days before becoming eligible to receive group payouts due to Roblox security restrictions.',
      'Reserve 10%–20% of monthly group revenue in a Studio Reserve split for sponsorship ads, server costs, and contractor hiring.'
    ],
    relatedToolIds: ['robux-tax-calculator', 'roblox-devex-calculator', 'roblox-gamepass-revenue-calculator', 'roblox-premium-payout-calculator']
  },
  {
    id: 'roblox-sound-id-tester',
    slug: 'roblox-sound-id-tester',
    name: 'Roblox Sound ID Audio Tester & Pitch Simulator',
    gameId: 'roblox',
    categoryId: 'generators',
    icon: 'Disc3',
    shortDescription: 'Preview Roblox sound asset IDs, test playback speed, pitch shift (0.5x to 2.0x), and volume.',
    description: 'Audio testing workbench for Roblox game creators. Simulates Sound properties including SoundId, Pitch multiplier (0.5 to 2.0), Volume scaling, and Looped playback.',
    rating: 4.88,
    reviewsCount: 175,
    userCount: '12.6K',
    tags: ['roblox', 'sound id', 'audio', 'sound effects', 'pitch', 'roblox studio'],
    seoTitle: 'Roblox Sound ID Tester – Audio Preview & Pitch Calculator',
    metaDescription: 'Test and preview Roblox sound asset IDs with pitch, volume, and playback speed simulation.',
    h1: 'Roblox Sound ID Audio Tester & Pitch Simulator',
    canonicalPath: '/tools/roblox-sound-id-tester',
    howToGuide: {
      overview: 'Enter a valid numeric Roblox asset ID or use our preset sounds to test audio modulation.',
      steps: [
        { title: 'Asset ID', description: 'Enter numeric asset ID or choose a sound preset.' }
      ]
    },
    formulaExplained: {
      title: 'Roblox Audio ID Extraction & Studio Sound Snippet Rules',
      details: 'Parses raw positive digits, rbxassetid://ID strings, and roblox.com library, catalog, store/asset, marketplace/asset, or asset?id= URLs via regular expressions to output rbxassetid://ID, the Library web URL, and a 5-line Instance.new("Sound") Lua script. Format validation does not stream audio or verify Roblox asset privacy.',
      mathSnippet: 'Sound.SoundId = "rbxassetid://" .. ExtractedNumericId'
    },
    faqs: [
      { question: 'Why cannot this web tool play Roblox audio directly in my browser?', answer: 'Roblox copyright protection, CORS browser security restrictions, and creator privacy rules prevent external websites from streaming most Roblox audio files directly.' },
      { question: 'Which input formats does the Roblox Sound ID tool accept?', answer: 'It accepts raw positive numeric IDs (like 1837635620), rbxassetid://1837635620 strings, and full roblox.com/library, /catalog, /store/asset, /marketplace/asset, or /asset?id= URLs.' },
      { question: 'Does format validation confirm that a Sound ID exists or is public?', answer: 'No. The badge confirms valid numeric ID/URL syntax only—always paste the generated rbxassetid:// link or Lua snippet into Roblox Studio to verify audio playback and permissions.' },
      { question: 'Why do some public-looking sound IDs stay silent inside Roblox Studio?', answer: 'Following Roblox’s audio privacy update, private sounds only play inside experiences owned by the creator who uploaded them, while public APM and Monstercat tracks work anywhere.' }
    ],
    proTips: ['Roblox licensed APM and Monstercat libraries are free to use across any Roblox experience.'],
    relatedToolIds: ['robux-to-usd-calculator', 'roblox-gamepass-revenue-calculator']
  },
  {
    id: 'pet-sim-fusion-calculator',
    slug: 'pet-sim-fusion-calculator',
    name: 'Pet Simulator Fusion Odds & Mutation Calculator',
    gameId: 'roblox',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Calculate fusion success rates, point thresholds, and Rainbow / Shiny pet upgrade odds.',
    description: 'Calculates fusion machine output pet tiers and shiny / rainbow mutation chances in Pet Simulator 99 / X based on pet power inputs and tier points.',
    rating: 4.91,
    reviewsCount: 190,
    userCount: '13.7K',
    tags: ['roblox', 'pet simulator', 'fusion', 'huge pet', 'mutation', 'ps99'],
    seoTitle: 'Pet Simulator Fusion Calculator – Odds & Mutation Tiers',
    metaDescription: 'Calculate Pet Simulator fusion machine success chances, pet power requirements, and rainbow upgrades.',
    h1: 'Pet Simulator Fusion Odds & Mutation Calculator',
    canonicalPath: '/tools/pet-sim-fusion-calculator',
    howToGuide: {
      overview: 'Input the number of pets and their power levels to see the predicted fusion pet tier.',
      steps: [
        { title: 'Pet Power', description: 'Enter base pet power level.' },
        { title: 'Count', description: 'Select 3 to 12 pets to fuse.' }
      ]
    },
    formulaExplained: {
      title: 'Binomial Fusion Odds & Confidence Bankroll Formula',
      details: 'Using p = (In-Game UI Success %) / 100: Expected Attempts = 1 / p; Cumulative Win Chance in N Attempts = (1 - (1 - p)^N) × 100; Probability all N fail = (1 - p)^N × 100. Required attempts for 50%, 90%, or 99% confidence = ceil(ln(1 - confidence) / ln(1 - p)).',
      mathSnippet: 'WinInN = 1 - Math.pow(1 - p, N) | SafeAttempts = Math.ceil(Math.log(1 - conf) / Math.log(1 - p))'
    },
    faqs: [
      { question: 'Where do I get the fusion success percentage to enter?', answer: 'Read the percentage shown directly on the Fusion Machine screen inside Pet Simulator 99 or Pet Simulator X after placing your pets—the calculator uses your actual in-game rate rather than guessing hidden formulas.' },
      { question: 'Why is 10 attempts at a 10% rate only 65.13% instead of 100%?', answer: 'Each fusion attempt is an independent roll. The chance of failing all 10 tries is 0.90^10 = 34.87%, leaving a 1 - 0.3487 = 65.13% chance of at least one win.' },
      { question: 'How many tries do I need for 90% confidence at a 10% fusion rate?', answer: 'Solving ceil(ln(1 - 0.90) / ln(1 - 0.10)) equals 22 attempts—at 50,000 Diamonds and 3 pets per try, you should budget 1,100,000 Diamonds and 66 pets.' },
      { question: 'Can you put Huge or Titanic pets into the Fusion Machine?', answer: 'No. Standard Fusion Machines accept 3 to 12 regular, Golden, or Rainbow stat pets only and exclude Huge and Titanic pets.' }
    ],
    proTips: ['Fusing Gold pets directly provides higher fusion points than standard base pets.'],
    relatedToolIds: ['blox-fruits-trading-calculator', 'robux-to-usd-calculator']
  },

  // ================= FORTNITE EXPANSION (5 TOOLS) =================
  {
    id: 'fortnite-vbucks-usd-calculator',
    slug: 'fortnite-vbucks-usd-calculator',
    name: 'Fortnite V-Bucks to Real Currency Calculator',
    gameId: 'fortnite',
    categoryId: 'converters',
    icon: 'DollarSign',
    shortDescription: 'Calculate real-world cost for V-Bucks packs ($8.99 for 1,000, $22.99 for 2,800, $36.99 for 5,000, $89.99 for 13,500).',
    description: 'Converts Fortnite V-Bucks cosmetics, skins, and bundles into exact USD, EUR, and GBP fiat currencies based on official Epic Games regional pricing tiers.',
    rating: 4.93,
    reviewsCount: 260,
    userCount: '17.8K',
    tags: ['fortnite', 'v-bucks', 'usd', 'skins', 'battle pass', 'pricing'],
    seoTitle: 'Fortnite V-Bucks to USD Calculator – Real Skin Price Checker',
    metaDescription: 'Calculate real dollar cost for Fortnite skins and emotes based on official Epic Games V-Bucks pricing tiers.',
    h1: 'Fortnite V-Bucks to Real Currency Calculator',
    canonicalPath: '/tools/fortnite-vbucks-usd-calculator',
    howToGuide: {
      overview: 'Enter skin or bundle V-Bucks cost to see exact real money price.',
      steps: [
        { title: 'V-Bucks Price', description: 'Enter item cost (e.g. 950 for Battle Pass, 1500 for Epic Skin, 2000 for Legendary).' }
      ]
    },
    formulaExplained: {
      title: 'Average V-Bucks Exchange Rate',
      details: 'At the standard $8.99 tier, 1 V-Buck equals $0.00899 USD (~$9 per 1,000 V-Bucks). Buying the 13,500 pack reduces cost to $0.00666 per V-Buck.',
      mathSnippet: 'USD = (VBucks / 1000) * 8.99'
    },
    faqs: [
      { question: 'How much are the current official V-Bucks packs in USD?', answer: 'The converter tracks Epic\'s current four bundles: 800 V-Bucks ($8.99), 2,400 V-Bucks ($22.99), 4,500 V-Bucks ($36.99), and 12,500 V-Bucks ($89.99).' },
      { question: 'How much real money does an 800 V-Bucks Battle Pass cost?', answer: 'Buying the 800 V-Bucks bundle puts an 800 V-Bucks Battle Pass at $8.99 USD ($0.01124/V-Buck), whereas the same 800 V-Bucks equals $5.76 USD at the 12,500 bulk rate.' },
      { question: 'How much does the 12,500 V-Bucks pack save per V-Buck?', answer: 'At $89.99 for 12,500 V-Bucks ($0.00720 per V-Buck), the bulk bundle saves 36% per V-Buck compared to the base 800 V-Bucks pack ($0.01124 per V-Buck).' },
      { question: 'Can I convert custom item shop amounts like 1,500 or 2,000 V-Bucks?', answer: 'Yes. Enter any custom V-Bucks amount to see both its standard 800-pack rate and bulk 12,500-pack USD cost alongside an approximate Euro estimate.' }
    ],
    proTips: ['The 13,500 V-Buck pack offers a 25.8% discount per V-Buck compared to the base 1,000 pack.'],
    relatedToolIds: ['fortnite-battle-pass-calculator', 'fortnite-xp-calculator']
  },
  {
    id: 'fortnite-weapon-dps-calculator',
    slug: 'fortnite-weapon-dps-calculator',
    name: 'Fortnite Weapon DPS & TTK Comparison',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'Sword',
    shortDescription: 'Compare Assault Rifle, Shotgun, and SMG Damage Per Second (DPS) and time-to-kill against 250 Zero Build HP.',
    description: 'Calculates weapon DPS, headshot damage multipliers, and TTK against 100 HP, 200 HP (Build mode), and 250 HP (Zero Build with Overshield).',
    rating: 4.95,
    reviewsCount: 310,
    userCount: '21.0K',
    tags: ['fortnite', 'weapon dps', 'shotgun', 'zero build', 'ttk', 'damage'],
    seoTitle: 'Fortnite Weapon DPS Calculator – TTK & Damage Chart',
    metaDescription: 'Compare damage per second (DPS) and time to kill for Fortnite Chapter 5 weapons across Build and Zero Build.',
    h1: 'Fortnite Weapon DPS & TTK Comparison',
    canonicalPath: '/tools/fortnite-weapon-dps-calculator',
    howToGuide: {
      overview: 'Enter weapon fire rate and damage to compute sustained and burst DPS.',
      steps: [
        { title: 'Base Damage', description: 'Enter damage per shot (e.g., 28 for AR, 95 for Pump Shotgun).' },
        { title: 'Fire Rate', description: 'Enter shots per second (e.g. 5.5 for Assault Rifle).' }
      ]
    },
    formulaExplained: {
      title: 'DPS Mathematical Formula',
      details: 'DPS = DamagePerShot * FireRate. Zero Build TTK accounts for 50 Overshield + 100 Shield + 100 HP = 250 total health.',
      mathSnippet: 'DPS = Damage * FireRate'
    },
    faqs: [
      { question: 'What is the difference between raw DPS and Sustained DPS (with Reload)?', answer: 'Raw DPS equals Damage × Fire Rate for pure burst firing, whereas Sustained DPS divides total magazine damage by magazine empty time ((MagSize − 1) ÷ FireRate) plus reload duration.' },
      { question: 'Why does the TTK table show separate rows for 100, 150, 200, and 250 HP?', answer: 'Those four tiers represent unshielded HP (100), mini-shield skirmishes (150), full Build EHP (200), and full Zero Build EHP including 50 Overshield (250).' },
      { question: 'How does the comparison tool handle Weapon A vs. Weapon B?', answer: 'Enter Damage, Fire Rate, Magazine Size, Reload Time, and Headshot Multiplier for two custom weapons—or load the Assault Rifle, Rapid SMG, Pump Shotgun, or Marksman presets—to highlight the winner on every metric.' }
    ],
    proTips: ['High fire-rate SMGs (12+ shots/sec) shred Zero Build overshield in under 0.25 seconds.'],
    relatedToolIds: ['fortnite-damage-calculator', 'fortnite-level-calculator']
  },
  {
    id: 'fortnite-storm-survival-timer',
    slug: 'fortnite-storm-survival-timer',
    name: 'Fortnite Storm Phase DPS & Medkit Survival Timer',
    gameId: 'fortnite',
    categoryId: 'trackers',
    icon: 'Flame',
    shortDescription: 'Calculate seconds until elimination across Storm Circles 1–10 (1 to 10 DPS) and heal-off timing.',
    description: 'Calculates exact survival duration inside the Storm for Circles 1 through 10, heal-off Medkit usage windows (10-second channel time), and Storm Sickness activation timers.',
    rating: 4.92,
    reviewsCount: 220,
    userCount: '15.3K',
    tags: ['fortnite', 'storm', 'heal off', 'storm damage', 'survival timer', 'circle'],
    seoTitle: 'Fortnite Storm Damage Calculator – Circle DPS & Heal-Off Timer',
    metaDescription: 'Calculate survival seconds inside Fortnite storm circles 1 to 10 and optimal Medkit heal-off timing.',
    h1: 'Fortnite Storm Phase DPS & Medkit Survival Timer',
    canonicalPath: '/tools/fortnite-storm-survival-timer',
    howToGuide: {
      overview: 'Select current storm circle phase to see tick damage and max seconds of survival.',
      steps: [
        { title: 'Storm Circle Phase', description: 'Choose Phase 1 (1 DPS) up to Phase 8+ (10 DPS).' }
      ]
    },
    formulaExplained: {
      title: 'Storm Phase Damage Table',
      details: 'Phase 1–2: 1 DPS (100s survival). Phase 3–4: 2 DPS (50s). Phase 5–6: 5 DPS (20s). Phase 7+: 10 DPS (10s survival). Medkit takes 10s to pop.',
      mathSnippet: 'SurvivalSeconds = CurrentHP / StormDPS'
    },
    faqs: [
      { question: 'Do Shields or Mini Shields extend survival time inside the Storm?', answer: 'No. Storm ticks bypass Shield and Overshield completely, depleting only white Health—though the calculator still tracks optimal Shield recovery for when you exit the storm.' },
      { question: 'Can you complete a 10-second Medkit inside an 8-tick or 10-tick storm?', answer: 'No at 10 DPS (100 damage over 10s >= 100 HP cap). At 8 DPS (80 damage during the 10s cast), you can finish a Medkit only if your white HP sits strictly above 80 HP when starting the cast.' },
      { question: 'How do Bandages and optimal white-HP heals extend storm time?', answer: 'Each Bandage restores 15 white HP up to 100 HP as the storm ticks down, and total white-HP heals plus starting HP are divided by your chosen Storm DPS (1, 2, 5, 8, or 10) to compute survival seconds and run/sprint distance.' },
      { question: 'Does the built-in countdown timer drift if I switch browser tabs?', answer: 'No. The live countdown uses real wall-clock timestamps (Date.now()) so remaining seconds stay accurate even if the tab runs in the background.' }
    ],
    proTips: ['Floppers heal 40 HP in 1 second, making them the ultimate late-game storm survival item.'],
    relatedToolIds: ['fortnite-damage-calculator', 'fortnite-session-timer']
  },
  {
    id: 'fortnite-build-materials-calculator',
    slug: 'fortnite-build-materials-calculator',
    name: 'Fortnite Building Materials & Structure HP Planner',
    gameId: 'fortnite',
    categoryId: 'planners',
    icon: 'Hammer',
    shortDescription: 'Calculate Wood (150 HP), Stone (300 HP), and Metal (500 HP) wall durability and 500-mat cap building count.',
    description: 'Calculates total builds possible from 500 material cap (Competitive) or 999 cap (Casual), build completion times, and starting placement health versus fully built HP.',
    rating: 4.89,
    reviewsCount: 170,
    userCount: '11.9K',
    tags: ['fortnite', 'materials', 'wood', 'stone', 'metal', 'building', 'structure hp'],
    seoTitle: 'Fortnite Materials Calculator – Structure HP & Max Builds',
    metaDescription: 'Calculate structure health for Wood, Brick, and Metal walls and maximum builds from material caps.',
    h1: 'Fortnite Building Materials & Structure HP Planner',
    canonicalPath: '/tools/fortnite-build-materials-calculator',
    howToGuide: {
      overview: 'Input material inventory to see total build pieces and health values.',
      steps: [
        { title: 'Material Count', description: 'Enter Wood, Stone, and Metal counts.' }
      ]
    },
    formulaExplained: {
      title: 'Building Health Scaling',
      details: 'Wood: 90 initial HP, 150 max HP (4s build time). Stone: 99 initial HP, 300 max HP (12s). Metal: 110 initial HP, 500 max HP (20s).',
      mathSnippet: 'TotalBuildPieces = Floor((Wood + Stone + Metal) / 10)'
    },
    faqs: [
      { question: 'How many materials does each build piece cost in Fortnite?', answer: 'Every wall, floor, ramp, or roof piece costs 10 materials, meaning a full 500-material stack of one type builds 50 pieces and the 1,500 total carry cap builds 150 pieces.' },
      { question: 'How many materials do 1×1 Towers, Boxes, and Ramp Rushes use?', answer: 'The preset mode counts 60 mats per 1×1 Tower level (4 walls + 1 ramp + 1 floor), 50 mats per defensive Box (4 walls + 1 roof), and 30 mats per Ramp Rush tile (1 ramp + 1 wall + 1 floor).' },
      { question: 'How do the Balanced, Wood-First, and Metal-First split strategies work?', answer: 'Balanced divides pieces evenly across Wood (150 HP), Brick (400 HP), and Metal (600 HP) in 10-mat increments up to 500 each; Wood-First and Metal-First fill priority material caps first and flag any overflow beyond 1,500 total mats.' },
      { question: 'How is farming time estimated in the planner?', answer: 'Total required materials divide by your custom Harvesting Rate (default 150 mats/min) to show approximate minutes and seconds of farming needed.' }
    ],
    proTips: ['Metal is essential for late-game moving zone tarping because fully cured metal resists heavy explosives.'],
    relatedToolIds: ['fortnite-distance-calculator', 'fortnite-weapon-dps-calculator']
  },
  {
    id: 'fortnite-first-shot-bloom-calculator',
    slug: 'fortnite-first-shot-bloom-calculator',
    name: 'Fortnite First Shot Accuracy & Bloom Analyzer',
    gameId: 'fortnite',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription: 'Calculate First Shot Accuracy (FSA) reset time (0.2s to 0.4s) and crosshair spread angle penalty.',
    description: 'Analyzes weapon bloom cone expansion while standing, crouching, jumping, and moving. Computes exact delay required for 100% laser-accurate First Shot Accuracy.',
    rating: 4.91,
    reviewsCount: 185,
    userCount: '13.0K',
    tags: ['fortnite', 'bloom', 'first shot accuracy', 'fsa', 'spread', 'aim'],
    seoTitle: 'Fortnite First Shot Accuracy Calculator – FSA Reset & Bloom Spread',
    metaDescription: 'Calculate First Shot Accuracy reset delay and bullet spread cone angles across different weapon classes.',
    h1: 'Fortnite First Shot Accuracy & Bloom Analyzer',
    canonicalPath: '/tools/fortnite-first-shot-bloom-calculator',
    howToGuide: {
      overview: 'Select weapon category and movement stance to calculate bullet spread cone.',
      steps: [
        { title: 'Weapon Class', description: 'Choose Assault Rifle, Burst AR, or Pistol.' },
        { title: 'Stance', description: 'Select Crouching (tightest), Standing, or Moving.' }
      ]
    },
    formulaExplained: {
      title: 'FSA Reset Timing',
      details: 'Standing still without firing for 0.25 to 0.35 seconds collapses crosshair bloom to 0.0 degrees, guaranteeing 100% pinpoint bullet hitscan accuracy.',
      mathSnippet: 'SpreadDegrees = BaseSpread * MovementMultiplier * StanceMultiplier'
    },
    faqs: [
      { question: 'Does crouching reduce weapon bloom in Fortnite?', answer: 'Yes. Crouching reduces weapon bloom spread angle by approximately 25% to 35% across assault rifles and pistols compared to standing hip-fire.' },
      { question: 'What is First Shot Accuracy (FSA) and how does it reset?', answer: 'First Shot Accuracy guarantees 100% pinpoint accuracy (0.0° cone) on your initial shot when standing or crouching still. After firing, FSA takes 0.25 to 0.35 seconds of remaining motionless to reset.' },
      { question: 'Why does jumping cause shots to miss wildly?', answer: 'Jumping triggers a massive spread multiplier (typically 2.0x to 2.5x base spread), making the bullet cone far wider than a player torso even at point-blank range.' },
      { question: 'How is hit probability calculated from distance and cone angle?', answer: 'The bullet cone projects a spread circle at distance (spreadRadius = distance × tan(angle)). If that radius exceeds the enemy hitbox radius, hit probability drops quadratically as the ratio of target area to spread cone area.' }
    ],
    proTips: ['Tap-firing while crouched resets First Shot Accuracy between every trigger pull for 100% hit rate.'],
    relatedToolIds: ['fortnite-sensitivity-converter', 'fortnite-edpi-calculator']
  },

  // ================= POKÉMON GO EXPANSION (5 TOOLS) =================
  {
    id: 'pokemon-go-buddy-distance-calculator',
    slug: 'pokemon-go-buddy-distance-calculator',
    name: 'Pokémon GO Buddy Walking Distance & Candy Tracker',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Footprints',
    shortDescription: 'Calculate walking km needed for candies (1km, 3km, 5km, 20km) and Poffin halved walking bonus.',
    description: 'Calculates total walking kilometers required to evolve or max out your Buddy Pokémon. Accounts for Poffin halved walking distance bonus (10km Legendaries) and XL Candy drop probabilities at buddy level 31+.',
    rating: 4.96,
    reviewsCount: 380,
    userCount: '24.2K',
    tags: ['pokemon go', 'buddy distance', 'poffin', 'candy xl', 'walking distance'],
    seoTitle: 'Pokémon GO Buddy Distance Calculator – Walking & Poffin Candy',
    metaDescription: 'Calculate total kilometers needed to earn Buddy candies and XL candies with Poffin halved distance bonuses.',
    h1: 'Pokémon GO Buddy Walking Distance & Candy Tracker',
    canonicalPath: '/tools/pokemon-go-buddy-distance-calculator',
    howToGuide: {
      overview: 'Select your buddy candy distance tier and candy goal to calculate total kilometers.',
      steps: [
        { title: 'Distance Tier', description: 'Choose 1km, 3km, 5km, or 20km (Legendary/Mythical).' },
        { title: 'Poffin Status', description: 'Toggle Poffin active (cuts walking distance in half).' }
      ]
    },
    formulaExplained: {
      title: 'XL Candy Probability by Buddy Level',
      details: 'Buddies powered to Level 31+ have a ~75% chance to award an XL Candy on every walking milestone completed.',
      mathSnippet: 'EffectiveKm = IsPoffin ? (BaseKm / 2) : BaseKm'
    },
    faqs: [
      { question: 'How much does a Poffin reduce buddy distance?', answer: 'A Poffin halves the required walking distance (e.g. 20km Legendary tier becomes 10km, 5km becomes 2.5km) and keeps your buddy excited for 6 hours.' },
      { question: 'What buddy level gives the highest Candy XL drop chance?', answer: 'Powering your buddy Pokémon to Level 31 or higher maximizes the Candy XL drop chance to approximately 75% per completed distance cycle.' },
      { question: 'Is there a daily limit on walking candies in Pokémon GO?', answer: 'Yes. Niantic enforces a soft cap of approximately 40 km of registered walking candy distance per rolling 24-hour window (~80 km if excited with Poffin).' },
      { question: 'Do Mega Evolved buddies earn walking candies faster?', answer: 'Mega Evolution does not alter walking speed or candy distance, but walking any member of a previously Mega-evolved species generates 5 Mega Energy per kilometer in addition to candies.' }
    ],
    proTips: ['Leveling your buddy to Level 31+ before farming walking candies increases Candy XL drop chance significantly.'],
    relatedToolIds: ['pokemon-go-candy-calculator', 'pokemon-go-level-calculator']
  },
  {
    id: 'pokemon-go-mega-energy-calculator',
    slug: 'pokemon-go-mega-energy-calculator',
    name: 'Pokémon GO Mega Evolution Energy & Walking Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Zap',
    shortDescription: 'Calculate initial Mega Energy (100/200/300), daily rest cool-down reduction, and buddy walking energy.',
    description: 'Calculates Mega Energy required to reach Mega Level 3 (Max Level), daily cool-down reductions (3-day rest timer), and buddy walking energy generation (5 energy per km).',
    rating: 4.94,
    reviewsCount: 290,
    userCount: '18.7K',
    tags: ['pokemon go', 'mega evolution', 'mega energy', 'mega level 3', 'primal reversion'],
    seoTitle: 'Pokémon GO Mega Energy Calculator – Evolution Costs & Cooldown',
    metaDescription: 'Calculate Mega Energy requirements, walking energy yields, and cooldown days to reach Mega Level 3 in Pokémon GO.',
    h1: 'Pokémon GO Mega Evolution Energy & Walking Calculator',
    canonicalPath: '/tools/pokemon-go-mega-energy-calculator',
    howToGuide: {
      overview: 'Select Mega Pokémon tier to calculate initial unlock cost and free evolution cooldowns.',
      steps: [
        { title: 'Mega Tier', description: 'Choose Standard (200 energy), Legendary (300 energy), or Beedrill/Pidgeot (100).' }
      ]
    },
    formulaExplained: {
      title: 'Walking for Mega Energy',
      details: 'Once unlocked in your Pokédex, walking that species as your buddy yields 5 Mega Energy per kilometer walked (15 energy per 3km).',
      mathSnippet: 'EnergyPerWalk = (KmWalked / BaseBuddyKm) * (BaseBuddyKm * 5)'
    },
    faqs: [
      { question: 'Can you walk any Pokémon for Mega Energy?', answer: 'You can only earn Mega Energy by walking a Pokémon if you have already Mega Evolved at least one member of that evolutionary species family before.' },
      { question: 'How much Mega Energy do you earn per kilometer walked?', answer: 'Walking an eligible buddy awards 5 Mega Energy per kilometer (e.g., 15 energy on a 3km starter cycle, or 25 energy on a 5km cycle).' },
      { question: 'What are the perks of reaching Mega Level 3?', answer: 'Mega Level 3 (30 total mega evolutions) reduces the free rest cooldown to 3 days, grants +2 bonus catch candies, +100 catch XP, and provides a 25% increased chance of earning Candy XL on matching catches.' },
      { question: 'How much Mega Energy is awarded from Mega Raids?', answer: 'Defeating a Mega Raid Boss awards between 150 and 250 Mega Energy depending on how quickly your lobby clears the battle (under 30 seconds yields the maximum 250 energy).' }
    ],
    proTips: ['Mega Level 3 grants a +2 Candy XL bonus and +50 bonus catch XP for matching Pokémon types.'],
    relatedToolIds: ['pokemon-go-evolution-cp-calculator', 'pokemon-go-buddy-distance-calculator']
  },
  {
    id: 'pokemon-go-catch-rate-calculator',
    slug: 'pokemon-go-catch-rate-calculator',
    name: 'Pokémon GO Catch Rate & Medal Modifier Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Target',
    shortDescription: 'Calculate exact catch probability using Base Catch Rate (BCR), Platinum medals (+1.4x), Golden Razz, and Curveballs.',
    description: 'Calculates official Niantic catch percentage formula factoring in Pokéball type (1.0x / 1.5x / 2.0x), berries (Golden Razz 2.5x), throw ring size, curveball bonus (1.7x), and elemental medal tiers.',
    rating: 4.97,
    reviewsCount: 410,
    userCount: '26.4K',
    tags: ['pokemon go', 'catch rate', 'bcr', 'golden razz', 'curveball', 'platinum medal'],
    seoTitle: 'Pokémon GO Catch Rate Calculator – Ball & Berry Odds Formula',
    metaDescription: 'Calculate catch odds in Pokémon GO using official Niantic multipliers: Golden Razz, Ultra Ball, and Platinum medals.',
    h1: 'Pokémon GO Catch Rate & Medal Modifier Calculator',
    canonicalPath: '/tools/pokemon-go-catch-rate-calculator',
    howToGuide: {
      overview: 'Input Base Catch Rate (BCR) and select throw parameters to see individual and multi-throw catch odds.',
      steps: [
        { title: 'Base Catch Rate', description: 'Enter BCR (e.g. 2% for Legendaries, 20% for starters).' },
        { title: 'Ball & Berry', description: 'Choose Ultra Ball + Golden Razz Berry.' }
      ]
    },
    formulaExplained: {
      title: 'Niantic Modified Catch Probability',
      details: 'CatchChance = 1 - (1 - BCR / (2 * CPM))^Multipliers. Multipliers = Ball * Berry * Throw * Curve * Medal.',
      mathSnippet: 'TotalMultiplier = BallMult * BerryMult * CurveMult * ThrowMult * MedalMult'
    },
    faqs: [
      { question: 'What is the catch multiplier of an Excellent Curveball?', answer: 'An Excellent throw provides up to a 1.95x multiplier, and a Curveball adds 1.7x, multiplying together to approximately 3.3x over a standard straight throw.' },
      { question: 'How does the official Niantic catch rate formula work?', answer: 'Catch probability = 1 - (1 - BCR / (2 * CPM))^TotalMultiplier, where TotalMultiplier is the product of Ball, Berry, Curveball, Throw Ring, and Medal bonuses.' },
      { question: 'How much do elemental Platinum type medals boost catch rates?', answer: 'A Platinum medal grants a 1.4x catch multiplier for that type. For dual-type Pokémon, the bonus is the arithmetic average of both type medal multipliers.' },
      { question: 'What are the individual berry multipliers in Pokémon GO?', answer: 'Regular Razz Berry provides a 1.5x multiplier, Silver Pinap provides 1.8x (with +1 candy), and Golden Razz Berry provides the maximum 2.5x catch multiplier.' }
    ],
    proTips: ['Dual-type Pokémon average the multipliers of both medal types; having Platinum medals on both types yields a 1.4x bonus.'],
    relatedToolIds: ['pokemon-go-catch-cp-calculator', 'pokemon-go-raid-damage-calculator']
  },
  {
    id: 'pokemon-go-level-50-max-cp-calculator',
    slug: 'pokemon-go-level-50-max-cp-calculator',
    name: 'Pokémon GO Level 50 Max CP & Best Buddy Ranks',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Lookup Level 50 and Level 51 (Best Buddy) 100% IV (Hundo) maximum Combat Power for any species.',
    description: 'Calculates the ceiling maximum Combat Power at Level 50 (CPM 0.8403) and Level 51 Best Buddy boost (CPM 0.8453) for master league and raid team planning.',
    rating: 4.95,
    reviewsCount: 320,
    userCount: '20.6K',
    tags: ['pokemon go', 'level 50', 'best buddy', 'max cp', 'hundo', 'master league'],
    seoTitle: 'Pokémon GO Level 50 Max CP Calculator – Level 51 Best Buddy',
    metaDescription: 'Lookup maximum Level 50 and Level 51 Best Buddy 100% IV CP values for all Pokémon GO species.',
    h1: 'Pokémon GO Level 50 Max CP & Best Buddy Ranks',
    canonicalPath: '/tools/pokemon-go-level-50-max-cp-calculator',
    howToGuide: {
      overview: 'Select Pokémon species to calculate its Level 50 Hundo CP and Level 51 Best Buddy boost.',
      steps: [
        { title: 'Species', description: 'Select Pokémon from the verified species list.' }
      ]
    },
    formulaExplained: {
      title: 'Level 50 & 51 CP Formula',
      details: 'MaxCP = Floor((BaseAtk + 15) * Sqrt(BaseDef + 15) * Sqrt(BaseSta + 15) * CPM^2 / 10).',
      mathSnippet: 'Level50CP = Floor(Atk * Sqrt(Def) * Sqrt(Sta) * (0.84029999^2) / 10)'
    },
    faqs: [
      { question: 'What is the highest CP Pokémon in Pokémon GO?', answer: 'Slaking reaches the highest standard CP of 5,010 at Level 50 (5,069 at Level 51), followed by Primal Groudon and Primal Kyogre which reach 5,910 CP.' },
      { question: 'How does Best Buddy boost CP past Level 50?', answer: 'Assigning a Best Buddy (300 hearts) as your active walking partner temporarily elevates its effective level by +1.0 (to Level 51, CPM 0.8453), boosting Combat Power and stats.' },
      { question: 'How many Candy XL are required to reach Level 50?', answer: 'Powering a Pokémon from Level 40 to Level 50 requires exactly 296 Candy XL for regular and Lucky species (360 XL for Shadow Pokémon, 272 XL for Purified).' },
      { question: 'What is the CP formula at Level 50 and Level 51?', answer: 'Max CP = Math.floor((BaseAtk + 15) * Math.sqrt(BaseDef + 15) * Math.sqrt(BaseSta + 15) * CPM^2 / 10), using CPM 0.84029999 for Level 50 and 0.8453 for Level 51.' }
    ],
    proTips: ['Best Buddy boost increases your active buddy effective level by +1.0, provided it is assigned as your active walking buddy.'],
    relatedToolIds: ['pokemon-go-cp-calculator', 'pokemon-go-pvp-calculator']
  },
  {
    id: 'pokemon-go-trade-stardust-calculator',
    slug: 'pokemon-go-trade-stardust-calculator',
    name: 'Pokémon GO Trade Stardust & Friendship Cost Calculator',
    gameId: 'pokemongo',
    categoryId: 'calculators',
    icon: 'Heart',
    shortDescription: 'Calculate Stardust trade costs across Good, Great, Ultra, and Best Friends for Shinies and Legendaries.',
    description: 'Calculates exact Stardust trade costs for Standard, Regional, Unregistered, Shiny, and Legendary Pokémon trades across all 4 friendship tiers (up to 96% discount at Best Friends).',
    rating: 4.93,
    reviewsCount: 275,
    userCount: '17.3K',
    tags: ['pokemon go', 'trade stardust', 'friendship', 'best friends', 'shiny trade', 'lucky trade'],
    seoTitle: 'Pokémon GO Trade Stardust Calculator – Friendship Discount Table',
    metaDescription: 'Calculate Stardust costs for trading Shinies, Legendaries, and unregistered Dex entries in Pokémon GO.',
    h1: 'Pokémon GO Trade Stardust & Friendship Cost Calculator',
    canonicalPath: '/tools/pokemon-go-trade-stardust-calculator',
    howToGuide: {
      overview: 'Choose trade category (Standard, Shiny, Legendary) and friendship level to see stardust cost.',
      steps: [
        { title: 'Pokémon Type', description: 'Select Registered Normal, Unregistered, or Shiny/Legendary.' },
        { title: 'Friendship Level', description: 'Select Good, Great, Ultra, or Best Friends.' }
      ]
    },
    formulaExplained: {
      title: 'Trade Cost Discount Matrix',
      details: 'An unregistered Shiny or Legendary costs 1,000,000 stardust at Good Friends, 800,000 at Great, 80,000 at Ultra, and 40,000 stardust at Best Friends.',
      mathSnippet: 'StardustCost = Matrix[TradeType][FriendshipTier]'
    },
    faqs: [
      { question: 'Can you trade a Pokémon more than once in Pokémon GO?', answer: 'No. Traded Pokémon cannot be traded again to protect game economy balance and prevent stats re-rolling exploits.' },
      { question: 'How much Stardust does an unregistered Shiny trade cost across friendship levels?', answer: 'An unregistered Shiny or Legendary costs 1,000,000 Stardust at Good Friends, 800,000 at Great Friends, 80,000 at Ultra Friends, and drops 96% to 40,000 at Best Friends.' },
      { question: 'What are the benefits of a Lucky Trade?', answer: 'A Lucky Trade guarantees that both traded Pokémon become Lucky, which enforces a 12/12/12 minimum IV floor and permanently halves the Stardust cost for all subsequent power-ups.' },
      { question: 'How many Special Trades are allowed per day?', answer: 'Players are restricted to 1 Special Trade per day (covering Legendary, Shiny, or unowned Pokédex entries), though special in-game events periodically raise this cap to 2 or more.' }
    ],
    proTips: ['Lucky Trades guarantee minimum 12/12/12 IVs and halve the Stardust power-up cost for both players.'],
    relatedToolIds: ['pokemon-go-stardust-calculator', 'pokemon-go-power-up-cost-calculator']
  },

  // ================= PALWORLD EXPANSION (4 TOOLS) =================
  {
    id: 'palworld-passive-skills-stacker',
    slug: 'palworld-passive-skills-stacker',
    name: 'Palworld 4-Passive Skill Stacking Multiplier',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Award',
    shortDescription: 'Stack up to 4 passive traits (Legend + Musclehead + Ferocious + Serenity) to calculate total ATK, DEF, and Work Speed.',
    description: 'Calculates compound stat multipliers from 4 passive skill slots in Palworld. Simulates the official +85% Attack meta build (Legend + Musclehead + Ferocious + Siren/Emperor).',
    badge: 'v0.3.5 Meta',
    rating: 4.98,
    reviewsCount: 450,
    userCount: '31.2K',
    tags: ['palworld', 'passive skills', 'legend', 'musclehead', 'ferocious', 'stacking'],
    seoTitle: 'Palworld Passive Skills Stacking Calculator – 4-Trait Stat Multipliers',
    metaDescription: 'Calculate total Attack, Defense, and Work Speed multipliers when stacking 4 passive skills in Palworld.',
    h1: 'Palworld 4-Passive Skill Stacking Multiplier',
    canonicalPath: '/tools/palworld-passive-skills-stacker',
    howToGuide: {
      overview: 'Select 4 passive skills to calculate combined stat bonuses and penalties.',
      steps: [
        { title: 'Select Passives', description: 'Choose up to 4 passive skills from the dropdowns.' }
      ]
    },
    formulaExplained: {
      title: 'Additive Passive Skill Stacking',
      details: 'Attack passive traits add together: Legend (+20%) + Musclehead (+30%) + Ferocious (+20%) + Elemental Emperor (+20%) = +90% bonus Attack.',
      mathSnippet: 'TotalAttackBonus = Sum(SelectedPassiveAttackDeltas)'
    },
    faqs: [
      { question: 'Do Palworld passive skill percentages stack additively or multiplicatively?', answer: 'Percentage bonuses and penalties across your 4 passive slots add together linearly before applying as a single multiplier—for example, +20% + +30% + +20% yields +70% Attack (1.70×).' },
      { question: 'What happens if I select conflicting traits like Work Slave and Musclehead?', answer: 'The stacker flags anti-synergy warnings automatically whenever Work Slave (−30% Attack) is paired with combat Attack passives or Musclehead (−50% Work Speed) is paired with Artisan/worker traits.' },
      { question: 'Can the same passive trait be stacked twice on one Pal?', answer: 'No. Palworld enforces unique passive traits across the 4 available slots, and the stacker filters out duplicate selections automatically.' },
      { question: 'Which passive categories can I compare in this tool?', answer: 'You can pick up to 4 traits from the 15-trait subset spanning Combat (Legend, Musclehead, Ferocious, Serenity, Burly Body), Work (Artisan, Work Slave, Serious), Speed (Swift, Runner, Nimble), and Utility (Lucky, Diet Lover, Dainty Eater, Nocturnal).' }
    ],
    proTips: ['Serenity (added in Sakurajima update) reduces cooldowns by 30% alongside a +10% Attack increase, making it best-in-slot.'],
    relatedToolIds: ['palworld-breeding-calculator', 'palworld-damage-calculator']
  },
  {
    id: 'palworld-sanity-food-calculator',
    slug: 'palworld-sanity-food-calculator',
    name: 'Palworld Sanity (SAN) & Nutrition Consumption',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Heart',
    shortDescription: 'Calculate SAN drain rates, Hot Springs recovery, and optimal feeding dishes (Salad, Pizza, Jam Buns).',
    description: 'Calculates SAN depletion over time based on base work intensity (Normal, Hard Working, Brutal), and recommends optimal food items to prevent Depression, Ulcers, and Slacking.',
    rating: 4.92,
    reviewsCount: 210,
    userCount: '15.4K',
    tags: ['palworld', 'sanity', 'san', 'food nutrition', 'salad', 'pizza', 'hot springs'],
    seoTitle: 'Palworld Sanity & Food Calculator – Work SAN Drain & Dishes',
    metaDescription: 'Optimize base Pal sanity (SAN) and food nutrition to eliminate injuries, depression, and slacking workers.',
    h1: 'Palworld Sanity (SAN) & Nutrition Consumption',
    canonicalPath: '/tools/palworld-sanity-food-calculator',
    howToGuide: {
      overview: 'Choose work intensity and base Pal count to determine required hourly food and Hot Springs capacity.',
      steps: [
        { title: 'Work Intensity', description: 'Select Normal, Hard Working (+30% work speed), or Brutal.' }
      ]
    },
    formulaExplained: {
      title: 'Sanity Drain Dynamics',
      details: 'Pals consume food when hunger drops below 50%. Salad grants +84 Nutrition, +11 SAN, and +30% Work Speed for 10 minutes.',
      mathSnippet: 'HourlySaladNeeded = PalCount * 6'
    },
    faqs: [
      { question: 'Are the SAN drain and recovery numbers official datamined constants?', answer: 'No—these are labeled approximate planning rates designed to estimate net daily SAN balance: Relaxed (~1.0 SAN/hr), Normal (~2.2 SAN/hr), and Hard Work (~4.2 SAN/hr).' },
      { question: 'How does working more than 16 hours per day affect daily SAN drain?', answer: 'Shifts exceeding 16 hours apply a 1.15× night-overtime multiplier in the planner, increasing estimated daily SAN drain by 15%.' },
      { question: 'Why is Salad recommended for most mid-to-late bases?', answer: 'Salad offers solid approximate recovery (+11 SAN per meal) alongside a base Work Speed boost from Lettuce and Tomato farming, whereas Pizza (+23) and Cake (+82) handle heavier drain.' },
      { question: 'How much does enabling a Hot Spring change daily recovery?', answer: 'Enabling a Hot Spring adds an approximate +14 SAN per day on top of mealsPerDay × food SAN gain, often flipping marginal deficits into sustainable builds.' }
    ],
    proTips: ['High-Quality Hot Springs recover SAN twice as fast as basic wooden springs.'],
    relatedToolIds: ['palworld-work-speed-calculator', 'palworld-base-team-calculator']
  },
  {
    id: 'palworld-pal-soul-statue-calculator',
    slug: 'palworld-pal-soul-statue-calculator',
    name: 'Palworld Statue of Power Soul & Gold Cost Calculator',
    gameId: 'palworld',
    categoryId: 'planners',
    icon: 'Award',
    shortDescription: 'Calculate Small, Medium, and Large Pal Souls and Gold needed to enhance HP, Attack, Defense, and Work Speed to +30%.',
    description: 'Calculates total Small Pal Souls, Medium Pal Souls, Large Pal Souls, and Gold required at the Statue of Power to fully max out a Pal (+30% HP, +30% ATK, +30% DEF, +30% Work Speed).',
    rating: 4.96,
    reviewsCount: 295,
    userCount: '20.1K',
    tags: ['palworld', 'statue of power', 'pal souls', 'gold cost', 'stat enhancement'],
    seoTitle: 'Palworld Statue of Power Calculator – Souls & Gold Requirements',
    metaDescription: 'Calculate Small, Medium, and Large Pal Souls needed to max all stats at the Statue of Power in Palworld.',
    h1: 'Palworld Statue of Power Soul & Gold Cost Calculator',
    canonicalPath: '/tools/palworld-pal-soul-statue-calculator',
    howToGuide: {
      overview: 'Select current soul rank (0 to 10) and target rank to compute exact soul and gold costs.',
      steps: [
        { title: 'Target Rank', description: 'Select desired rank up to +10 (+30% stat boost).' }
      ]
    },
    formulaExplained: {
      title: 'Soul Requirement Tiers',
      details: 'Ranks 1–4 require Small Souls; Ranks 5–7 require Medium Souls; Ranks 8–10 require Large Souls. Maxing one stat requires 10 Small, 6 Medium, and 6 Large souls.',
      mathSnippet: 'AllFourStatsMax = 4 * (10 Small + 6 Medium + 6 Large Souls)'
    },
    faqs: [
      { question: 'How many total Pal Souls does it take to max one stat to Rank 20?', answer: 'Upgrading one stat from Rank 0 to Rank 20 (+60% bonus at +3% per rank) requires 52 Pal Souls: 10 Small (Ranks 1–4), 6 Medium (Ranks 5–7), 6 Large (Ranks 8–10), and 30 Giant (Ranks 11–20).' },
      { question: 'How many Pal Souls are needed to max all four stats on a Pal?', answer: 'Maxing Max HP, Attack, Defense, and Work Speed from Rank 0 to Rank 20 multiplies the single-stat cost by 4: 40 Small, 24 Medium, 24 Large, and 120 Giant Pal Souls (208 Souls total).' },
      { question: 'Are Giant Pal Souls required above Rank 10?', answer: 'Yes. Ranks 11–20 each step up using Giant Pal Souls in pairs: 1, 1, 2, 2, 3, 3, 4, 4, 5, and 5 (30 Giant Souls per stat).' },
      { question: 'Does this calculator include Lifmunk Effigies or Capture Power?', answer: 'No—Statue of Power Pal Souls enhance individual Pal combat/work stats (+3% per rank), whereas Capture Power comes from Lifmunk Effigies (+0.5 per rank up to Rank 15).' }
    ],
    proTips: ['Anubis drops Small Pal Souls, Frostallion Noct drops Medium, and Necromus/Paladius drop Large Pal Souls.'],
    relatedToolIds: ['palworld-iv-calculator', 'palworld-condensation-calculator']
  },
  {
    id: 'palworld-ranch-drop-calculator',
    slug: 'palworld-ranch-drop-calculator',
    name: 'Palworld Ranch Production & Drop Rate Calculator',
    gameId: 'palworld',
    categoryId: 'calculators',
    icon: 'Box',
    shortDescription: 'Calculate hourly yields for Gold, High Quality Cloth, Milk, Eggs, Honey, and Flame Organs from Ranch farming.',
    description: 'Calculates resource outputs from grazing Pals inside the Ranch. Factors in Pal Condensation stars (0–4 stars) and Artisan / Serious work speed multipliers.',
    rating: 4.90,
    reviewsCount: 185,
    userCount: '13.2K',
    tags: ['palworld', 'ranch', 'production', 'honey', 'high quality cloth', 'milk'],
    seoTitle: 'Palworld Ranch Calculator – Resource Production & Condensation',
    metaDescription: 'Calculate hourly Ranch resource generation for Honey, Milk, Gold, and Spheres in Palworld based on condensation stars.',
    h1: 'Palworld Ranch Production & Drop Rate Calculator',
    canonicalPath: '/tools/palworld-ranch-drop-calculator',
    howToGuide: {
      overview: 'Choose grazing Pal (e.g. Beegarde for Honey, Sibelyx for High Quality Cloth, Mozzarina for Milk) and condensation rank.',
      steps: [
        { title: 'Pal Species', description: 'Select grazing species.' },
        { title: 'Condensation Rank', description: 'Select 0 to 4 stars.' }
      ]
    },
    formulaExplained: {
      title: 'Condensation Drop Quantity Scaling',
      details: 'At 4 stars, Ranch Pals drop 2x to 3x more items per grazing cycle compared to 0 stars.',
      mathSnippet: 'HourlyYield = BaseDropRate * StarMultiplier * (1 + WorkSpeedBonus)'
    },
    faqs: [
      { question: 'How many Pals can work in a single Palworld Ranch?', answer: 'Each Ranch holds a maximum of 4 assigned grazing Pals, so the calculator accepts whole-number counts from 1 to 4 Pals per Ranch.' },
      { question: 'Why does the calculator show a Low–High yield range instead of an exact number?', answer: 'Grazing drop intervals vary by Pal animation cycles, walking paths, feeding breaks, and star rank, so the planner gives an approximate hourly low–high range multiplied by Pal count and hours (0–168).' },
      { question: 'How many Ranch Pals and items are supported in the tool?', answer: 'It covers 29 Ranch Pals across essential base resources including Chikipi (Eggs), Mozzarina (Milk), Beegarde (Honey), Lamball/Cremis/Melpaca (Wool), Sibelyx (High Quality Cloth), Mau (Gold Coins), Vixy (Arrows/Spheres), Kelpsea (Pal Fluids), and Kitsun (Flame Organs).' },
      { question: 'Can Beegarde or other multi-suitability Pals leave the Ranch?', answer: 'Yes—Pals with multiple base work suitabilities (such as Beegarde\'s Planting, Handiwork, and Transporting) may wander to other tasks unless you assign them directly or use a Monitoring Stand.' }
    ],
    proTips: ['Sibelyx produces High Quality Cloth, bypassing the expensive wool-to-cloth loom process entirely.'],
    relatedToolIds: ['palworld-condensation-calculator', 'palworld-base-team-calculator']
  }
];
