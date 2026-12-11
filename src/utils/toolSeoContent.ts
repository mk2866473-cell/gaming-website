/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ToolItem, GameInfo, getGameById, getCategoryById, getGamePath } from '../data/gamesAndTools';

export interface ToolWorkedExample {
  title: string;
  scenario: string;
  inputValues: Record<string, string>;
  calculation: string;
  result: string;
  takeaway: string;
}

export interface ToolDeepDive {
  title: string;
  summary: string;
  paragraphs: string[];
  keyPoints: string[];
}

export interface EnhancedToolFaq {
  question: string;
  answer: string;
}

function stripMathDelimiters(text: string): string {
  return text
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/\\lfloor\s*/g, 'floor(')
    .replace(/\s*\\rfloor/g, ')')
    .replace(/\\lceil\s*/g, 'ceil(')
    .replace(/\s*\\rceil/g, ')')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\%/g, '%')
    .replace(/\s+/g, ' ')
    .trim();
}

function ensurePeriod(text: string): string {
  const t = text.trim();
  if (!t) return '';
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

function stripTrailingPeriod(text: string): string {
  return text.trim().replace(/[.]+$/, '');
}

function lowerFirst(text: string): string {
  if (!text) return '';
  if (/^[A-Z]{2}/.test(text)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function normalizeFormulaDetails(details: string): string {
  const idx = details.search(/(?:Worked Examples?:|Worked Example \d+:)/i);
  const core = idx >= 0 ? details.slice(0, idx) : details;
  const lines = core
    .split(/\n+/)
    .map(l => stripMathDelimiters(l.replace(/^[•▪◦*-]\s*/, '').trim()))
    .filter(Boolean);
  if (lines.length === 0) return '';
  let out = '';
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i];
    if (i === 0) {
      out = cur;
      continue;
    }
    const prev = lines[i - 1];
    if (prev.endsWith(':')) {
      out += ` ${cur}`;
    } else if (/[.!?]$/.test(prev)) {
      out += ` ${cur}`;
    } else {
      out += `; ${cur}`;
    }
  }
  return ensurePeriod(out);
}

function isRealWorkedExample(ex: ToolWorkedExample | undefined): ex is ToolWorkedExample {
  if (!ex) return false;
  if (ex.title === 'Example 1: Standard Casual In-Game Setup') return false;
  return Boolean(ex.scenario.trim() && ex.calculation.trim() && ex.result.trim());
}

function splitSentencesSafe(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map(s => s.trim())
    .filter(Boolean);
}

function parseEmbeddedWorkedExamples(tool: ToolItem): ToolWorkedExample[] | null {
  const details = tool.formulaExplained?.details || '';
  const matchIdx = details.search(/(?:Worked Examples?:|Worked Example \d+:)/i);
  if (matchIdx < 0) return null;

  const rawTail = stripMathDelimiters(details.slice(matchIdx));
  let chunks: string[] = [];

  if (/^Worked Example \d+:/i.test(rawTail)) {
    chunks = rawTail
      .split(/(?:^|\s+)(?:Worked\s+)?Example \d+:\s*/i)
      .map(s => s.trim())
      .filter(Boolean);
  } else if (/^Worked Examples:\s*1\.\s+/i.test(rawTail)) {
    let rest = rawTail.replace(/^Worked Examples:\s*1\.\s+/i, '').trim();
    for (let k = 2; k <= 5; k++) {
      const re = new RegExp(`(?:^|[.!?]\\s+|\\n)\\s*${k}\\.\\s+`);
      const m = re.exec(rest);
      if (!m) break;
      const before = rest.slice(0, m.index + (rest[m.index] === '.' || rest[m.index] === '!' || rest[m.index] === '?' ? 1 : 0)).trim();
      if (before) chunks.push(before);
      rest = rest.slice(m.index + m[0].length).trim();
    }
    if (rest) chunks.push(rest);
  } else {
    const single = rawTail.replace(/^Worked Examples?:\s*/i, '').trim();
    if (single) chunks = [single];
  }

  chunks = chunks.filter(c => c.length >= 12);
  if (chunks.length === 0) return null;

  const step0Title = tool.howToGuide?.steps?.[0]?.title || 'Primary Input';
  const mathSnippet = tool.formulaExplained?.mathSnippet
    ? stripMathDelimiters(tool.formulaExplained.mathSnippet)
    : '';
  const proTips = tool.proTips || [];

  return chunks.slice(0, 4).map((chunk, idx) => {
    const colonIdx = chunk.indexOf(':');
    const hasShortLabel =
      colonIdx > 2 &&
      colonIdx <= 58 &&
      !/[.!?]\s/.test(chunk.slice(0, colonIdx));

    const label = hasShortLabel ? chunk.slice(0, colonIdx).trim() : '';
    const body = (hasShortLabel ? chunk.slice(colonIdx + 1) : chunk).trim();
    const sentences = splitSentencesSafe(body);

    const rawClause = (sentences[0] || body).split(/[,=]|results in|gives|yields|reduces/i)[0].trim();
    const shortTitle = label
      ? label
      : rawClause.length <= 68
        ? rawClause
        : body.split(/[.!?]/)[0].trim().slice(0, 72).replace(/\s+\S*$/, '') || `${tool.name} Case`;

    const scenario = label
      ? sentences.length > 1
        ? `${label} — ${sentences.slice(0, -1).join(' ')}`
        : `Evaluating ${label} in ${tool.name}`
      : sentences.length > 1
        ? ensurePeriod(sentences[0])
        : `Testing ${rawClause} in ${tool.name}`;

    const arrowIdx = body.lastIndexOf('->');
    const eqIdx = body.lastIndexOf('=');
    let result = '';
    if (sentences.length > 1) {
      result = sentences[sentences.length - 1];
    } else if (arrowIdx >= 0) {
      result = body.slice(arrowIdx + 2).trim();
    } else if (eqIdx >= 0) {
      result = body.slice(eqIdx + 1).trim();
    } else {
      const outcomeMatch = body.match(/\b(?:results in|gives|yields|requires|needs|takes|totals?|equals?|reduces .*? to)\s+(.+)$/i);
      result = outcomeMatch ? outcomeMatch[1].trim() : body;
    }
    result = ensurePeriod(result);

    const inputValues: Record<string, string> = {};
    if (label) {
      inputValues[step0Title] = label;
    } else {
      inputValues[step0Title] = rawClause.length <= 68 ? rawClause : rawClause.slice(0, 68).replace(/\s+\S*$/, '');
    }
    if (mathSnippet) {
      inputValues['Formula'] = mathSnippet;
    }

    const calculation = mathSnippet && !chunk.includes('=')
      ? `${stripTrailingPeriod(chunk)} (${mathSnippet})`
      : ensurePeriod(chunk);

    const takeaway =
      proTips[idx] ||
      proTips[0] ||
      `Applies ${tool.formulaExplained.title} directly to ${label || tool.name} parameters.`;

    return {
      title: `Example ${idx + 1}: ${shortTitle}`,
      scenario: ensurePeriod(scenario),
      inputValues,
      calculation,
      result,
      takeaway: ensurePeriod(takeaway)
    };
  });
}

/**
 * Returns 3 to 5 realistic, step-by-step worked examples tailored to the tool's mechanics.
 */
export function getToolWorkedExamples(tool: ToolItem): ToolWorkedExample[] {
  const slug = tool.slug;
  const id = tool.slug;

  // 1. Minecraft Nether Portal Calculator
  if (slug === 'minecraft-nether-portal-calculator') {
    return [
      {
        title: 'Example 1: Linking Primary Overworld Base to Nether Transport Hub',
        scenario: 'A player builds their main survival castle at Overworld coordinates X = 1,280, Y = 68, Z = -640 and needs to place an exact corresponding portal in the Nether.',
        inputValues: { 'Overworld X': '1280', 'Overworld Y': '68', 'Overworld Z': '-640' },
        calculation: 'Nether X = 1280 ÷ 8 = 160. Nether Z = -640 ÷ 8 = -80. Height Y remains aligned at 68 for 3D proximity matching.',
        result: 'Nether Coordinates: X = 160, Y = 68, Z = -80',
        takeaway: 'Building the Nether portal at exactly (160, 68, -80) guarantees an unbreakable 1:1 bi-directional link without accidental cross-linking.'
      },
      {
        title: 'Example 2: Connecting a Nether Fortress Outpost Back to Overworld',
        scenario: 'A player discovers a Nether Fortress blaze spawner at Nether coordinates X = -75, Y = 54, Z = 220 and wants to create an escape exit directly to the Overworld.',
        inputValues: { 'Nether X': '-75', 'Nether Y': '54', 'Nether Z': '220' },
        calculation: 'Overworld X = -75 × 8 = -600. Overworld Z = 220 × 8 = 1760. Vertical Y matches around 64 (sea level).',
        result: 'Overworld Coordinates: X = -600, Y = 64, Z = 1760',
        takeaway: 'Light the Overworld portal at (-600, 64, 1760) before entering the Nether outpost portal to prevent spawning in a deep underground ocean.'
      },
      {
        title: 'Example 3: Safe Nether Bedrock Roof Super-Highway Portal',
        scenario: 'Connecting an Overworld mob farm at X = 320, Y = 210, Z = 480 to a Nether ceiling transit hub above the bedrock layer (Y = 128+).',
        inputValues: { 'Overworld X': '320', 'Overworld Y': '210', 'Overworld Z': '480' },
        calculation: 'Nether X = 320 ÷ 8 = 40, Nether Z = 480 ÷ 8 = 60. To avoid lower cavern portals, set Nether Y to 130 on the roof.',
        result: 'Nether Roof Coordinates: X = 40, Y = 130, Z = 60',
        takeaway: 'Because 3D Euclidean distance includes Y-values, matching the high Y-coordinate ensures the mob farm connects to the ceiling rather than subterranean caves.'
      },
      {
        title: 'Example 4: Handling Negative Coordinate Rounding Quirks',
        scenario: 'A player has Overworld coordinates with negative values at X = -15, Z = -35. Simple integer truncation leads to portal displacement.',
        inputValues: { 'Overworld X': '-15', 'Overworld Z': '-35' },
        calculation: 'Using floor division: Floor(-15 ÷ 8) = Floor(-1.875) = -2 (NOT -1). Floor(-35 ÷ 8) = Floor(-4.375) = -5 (NOT -4).',
        result: 'Correct Nether Coordinates: X = -2, Z = -5',
        takeaway: 'Always use floor division for negative Minecraft coordinates to avoid placing your portal 8 to 16 blocks off-target.'
      }
    ];
  }

  // 2. Minecraft Circle Generator
  if (slug === 'minecraft-circle-generator') {
    return [
      {
        title: 'Example 1: Medieval Lighthouse Tower Footprint (Odd Diameter)',
        scenario: 'Building a circular watchtower base with a central spiral staircase requires an odd diameter so there is an exact single-block center.',
        inputValues: { 'Diameter': '17 blocks', 'Mode': 'Hollow Outline', 'Thickness': '1 block' },
        calculation: 'Radius = 8 blocks + 1 center block. Outer cardinal endpoints extend exactly 8 blocks north, south, east, and west from the center anchor.',
        result: 'Perimeter: ~48 blocks | Center: 1 unique anchor block (X=0, Z=0)',
        takeaway: 'Odd diameter circles make beacon placements and vertical spiral stairs symmetrical with 0 offset.'
      },
      {
        title: 'Example 2: Large Nether Hub Dome or Glass Biosphere (Even Diameter)',
        scenario: 'Constructing a 32-block wide Nether transit hub designed with 2-block wide double-doors at all 4 cardinal gates.',
        inputValues: { 'Diameter': '32 blocks', 'Mode': 'Hollow Outline', 'Thickness': '1 block' },
        calculation: 'Radius = 16 blocks per quadrant. Center consists of a 2×2 block core rather than a single block.',
        result: 'Perimeter: ~96 blocks | Center Core: 4 blocks (2×2)',
        takeaway: 'Even diameter builds seamlessly integrate with double iron doors, redstone piston gates, and dual-track minecart railways.'
      },
      {
        title: 'Example 3: 3D Spherical Mega-Base Layer Slicing',
        scenario: 'Constructing a hollow glass death star / floating planet of diameter 25 blocks from the bottom layer up to the apex.',
        inputValues: { 'Diameter': '25 blocks', 'Total Layers': '25 vertical Y-levels', 'Wall Thickness': '1 block' },
        calculation: 'Bottom layer (Y=1): 3×3 circle footprint. Equator (Y=13): full 25-block diameter circle. Apex (Y=25): 3×3 roof cap.',
        result: 'Total Glass Blocks Needed: ~1,520 blocks (~24 stacks)',
        takeaway: 'Build quadrant by quadrant (NE, NW, SE, SW) on each layer before moving to the next vertical level to ensure perfect roundness.'
      },
      {
        title: 'Example 4: Elliptical / Oval Colosseum Arena',
        scenario: 'Laying out an elongated Roman colosseum fighting ring with 60 blocks length and 36 blocks width.',
        inputValues: { 'Length (Major Axis)': '60 blocks', 'Width (Minor Axis)': '36 blocks' },
        calculation: 'Formula: (x / 30)² + (z / 18)² ≤ 1. Generates smoothly stepped diagonal arcs along the long axis.',
        result: 'Perimeter: ~156 blocks | Arena Floor Area: ~1,690 blocks',
        takeaway: 'Mark the 4 extreme apex points first with temporary dirt pillars, then fill in the arc curvatures.'
      }
    ];
  }

  // 2b. Blox Fruits XP / Level Grinding Calculator
  if (slug === 'blox-fruits-xp-calculator') {
    return [
      {
        title: 'Example 1: Level 1 to Level 700 — Reaching the Second Sea',
        scenario: 'A new pirate grinds quests through the First Sea and wants to know how many stat points unlock on the road to Level 700, the Second Sea requirement.',
        inputValues: { 'Current Level': '1', 'Target Level': '700' },
        calculation: 'Levels gained = 700 - 1 = 699. Stat points gained = 699 × 3 = 2,097 points.',
        result: 'Stat Points Gained: 2,097 points | Unlocks Second Sea (Cafe, raids, trading)',
        takeaway: 'Every level grants exactly 3 stat points, so the First Sea grind alone banks over 2,000 points before you ever set sail for the Second Sea.'
      },
      {
        title: 'Example 2: Level 700 to Level 1500 — Second Sea with a 2x EXP Boost',
        scenario: 'A player at Level 700 activates a 2x EXP code and grinds Second Sea bosses and quests toward Level 1500, the Third Sea requirement.',
        inputValues: { 'Current Level': '700', 'Target Level': '1500', 'EXP Buff': '2x EXP code active' },
        calculation: 'Levels gained = 1500 - 700 = 800. Stat points gained = 800 × 3 = 2,400 points. A 2x EXP boost doubles EXP per quest and boss kill, roughly halving the grind time.',
        result: 'Stat Points Gained: 2,400 points | Unlocks Third Sea (Mansion, Race V4, Leviathan)',
        takeaway: 'Redeem 2x EXP codes in 20-minute intervals while farming bosses — the boost stacks with quest EXP, so the 800-level Second Sea stretch takes about half the playtime.'
      },
      {
        title: 'Example 3: Level 1500 to Max Level 2600 — Third Sea Buddha Grind',
        scenario: 'A Third Sea player switches to Awakened Buddha fruit to grind the final stretch from Level 1500 to the max level cap of 2600.',
        inputValues: { 'Current Level': '1500', 'Target Level': '2600', 'Fruit': 'Awakened Buddha' },
        calculation: 'Levels gained = 2600 - 1500 = 1,100. Stat points gained = 1,100 × 3 = 3,300 points. Total stat points at max level = 2600 × 3 = 7,800 points.',
        result: 'Stat Points Gained: 3,300 points | Max Stat Points at Level 2600: 7,800',
        takeaway: 'Awakened Buddha is the best grinding fruit because its transformation boosts reach and defense while you spam melee/sword M1 attacks — ideal for clearing the 1,100-level final stretch.'
      }
    ];
  }

  // 3. Minecraft XP Calculator
  if (slug === 'minecraft-xp-calculator') {
    return [
      {
        title: 'Example 1: Level 0 to Level 30 for Max Enchanting Table',
        scenario: 'A player has freshly died and needs to reach Level 30 to unlock tier-III enchantments (Fortune III, Looting III, Protection IV).',
        inputValues: { 'Current Level': '0', 'Target Level': '30' },
        calculation: 'Levels 0-16: 352 XP. Levels 17-30: 1,043 XP. Total XP Points = 1,395 points.',
        result: 'Total Experience Required: 1,395 XP Points (~88 Enderman kills with Looting III)',
        takeaway: 'Because XP costs scale quadratically, dying at Level 30 loses vastly more raw experience points than dying at Level 15.'
      },
      {
        title: 'Example 2: Avoiding the "Too Expensive!" Anvil Penalty',
        scenario: 'Combining 6 enchanted books onto a Netherite Sword without hitting the hard 40-level anvil cutoff.',
        inputValues: { 'Items': 'Sword + 6 Enchant Books', 'Prior Work Penalty': '0 uses' },
        calculation: 'Use binary tree merging: combine pairs of books first (Book 1+2, Book 3+4, Book 5+6) so each item only receives 2 prior work penalties before final merge.',
        result: 'Max Combine Cost: 22 levels (Leaves sword fully repairable)',
        takeaway: 'Linear merging (adding 1 book at a time) spikes prior work penalties to 2^n - 1, triggering "Too Expensive!" after just 5 combinations.'
      },
      {
        title: 'Example 3: Repairing Mending Gear with Mob Farm Bottles o\' Enchanting',
        scenario: 'Repairing a damaged Netherite Pickaxe missing 1,200 durability points using Bottles o\' Enchanting.',
        inputValues: { 'Missing Durability': '1,200 points', 'Mending Ratio': '2 durability per 1 XP point' },
        calculation: 'Required XP = 1,200 ÷ 2 = 600 XP points. Average XP per Bottle = 7 points. Bottles needed = 600 ÷ 7 = ~86 bottles.',
        result: '86 Bottles o\' Enchanting (~1.3 stacks)',
        takeaway: 'Hold the damaged tool in your off-hand while throwing bottles at your feet for instant 100% durability restoration.'
      }
    ];
  }

  // 3b. Minecraft Slime Chunk Finder (Java Edition)
  if (id === 'minecraft-slime-chunk-finder') {
    return [
      {
        title: 'Example 1: Checking Chunk (-8, 0) on Java Seed 0',
        scenario: 'A Java Edition player on world seed 0 checks block X = -128, Z = 0 (Chunk -8, 0) and compares it to spawn Chunk (0, 0).',
        inputValues: { 'World Seed': '0 (Java Edition)', 'Block Coords': 'X = -128, Z = 0', 'Chunk Coords': '(-8, 0)' },
        calculation: 'Chunk X = floor(-128 ÷ 16) = -8; Chunk Z = floor(0 ÷ 16) = 0. Evaluating java.util.Random(seed + chunkHash ^ 0x3ad8025fL).nextInt(10) returns 0 for Chunk (-8, 0) and non-zero for Chunk (0, 0).',
        result: 'Chunk (-8, 0) IS a Slime Chunk (Blocks X: -128 to -113, Z: 0 to 15). Chunk (0, 0) is NOT a Slime Chunk.',
        takeaway: 'Slimes will spawn inside blocks X -128..-113, Z 0..15 below Y=40 at any light level on seed 0.'
      },
      {
        title: 'Example 2: Locating a Slime Chunk Near Spawn on Java Seed 42',
        scenario: 'A player on Java Edition seed 42 enters block coordinates X = 12, Z = 104 (Chunk 0, 6) to verify if it qualifies as a slime chunk before digging a spawning room.',
        inputValues: { 'World Seed': '42 (Java Edition)', 'Block Coords': 'X = 12, Z = 104', 'Chunk Coords': '(0, 6)' },
        calculation: 'Chunk X = floor(12 ÷ 16) = 0; Chunk Z = floor(104 ÷ 16) = 6. Running the Java Edition 48-bit LCG check yields rnd.nextInt(10) == 0.',
        result: 'Chunk (0, 6) IS a Slime Chunk (Blocks X: 0 to 15, Z: 96 to 111).',
        takeaway: 'Digging out platforms below Y=40 between X 0..15 and Z 96..111 allows slimes to spawn regardless of torch placement.'
      }
    ];
  }

  // 3c. Minecraft Banner Designer
  if (id === 'minecraft-banner-designer') {
    return [
      {
        title: 'Example 1: 3-Layer Creeper Crest Banner with Full Loom Steps',
        scenario: 'Crafting a 3-layer Green Banner with a dark base fade, a Lime Creeper Charge emblem, and a crisp Black Bordure frame in Survival mode.',
        inputValues: {
          'Base Banner': 'Green Banner (6× Green Wool + 1× Stick)',
          'Layer 1': 'Base Gradient (gradient_up) + Black Dye',
          'Layer 2': 'Creeper Charge (creeper) + Lime Dye + Creeper Charge Pattern Item',
          'Layer 3': 'Bordure (border) + Black Dye'
        },
        calculation: 'Step 1 (Crafting Table): Craft Green Banner (6 Green Wool + 1 Stick). Step 2 (Loom): Green Banner + Black Dye → select Base Gradient (gradient_up). Step 3 (Loom): Banner from Step 2 + Lime Dye + Creeper Charge Banner Pattern (Paper + Creeper Head; not consumed in Java). Step 4 (Loom): Banner from Step 3 + Black Dye → select Bordure (border).',
        result: 'Finished 3-Layer Banner (uses 3 of 6 max survival layers; Creeper Charge Pattern item remains reusable)',
        takeaway: 'Because later layers paint over earlier ones, placing Base Gradient first, Creeper Charge second, and Bordure last frames the creeper clean around the edges.'
      },
      {
        title: 'Example 2: Trial Chambers Flow Banner Using Uncraftable Pattern Items',
        scenario: 'Building a Cyan Banner topped with an Indented Bordure and the Flow emblem found in trial chambers ominous vaults.',
        inputValues: {
          'Base Banner': 'Cyan Banner (6× Cyan Wool + 1× Stick)',
          'Layer 1': 'Flow (flow) + Light Blue Dye + Flow Pattern Item',
          'Layer 2': 'Bordure Indented (curly_border) + White Dye + Bordure Indented Pattern Item'
        },
        calculation: 'Craft Cyan Banner → Loom Layer 1: Cyan Banner + Light Blue Dye + Flow Pattern (obtained from trial chambers ominous vault) → Loom Layer 2: Banner + White Dye + Bordure Indented Pattern (Paper + Vines). Both Banner Pattern items remain unconsumed in Java Edition.',
        result: 'Finished 2-Layer Banner with reusable Flow and Bordure Indented Pattern items',
        takeaway: 'Even rare uncraftable patterns like Globe (8 emeralds from a master cartographer), Snout (bastion chest loot), Flow, and Guster are never consumed in the loom.'
      }
    ];
  }

  // 3c-2. Minecraft Skin Editor
  if (id === 'minecraft-skin-editor') {
    return [
      {
        title: 'Example 1: Designing a 3D Hat & Jacket on the Overlay Layer',
        scenario: 'Adding glasses and an open hoodie over an existing face and shirt without overwriting the underlying skin pixels.',
        inputValues: {
          'Model': 'Classic (4px arms)',
          'Active Target': 'Overlay Only',
          'Base UV Head Front': '(8, 8) → 8×8 px',
          'Hat UV Front': '(40, 8) → 8×8 px'
        },
        calculation: 'Paint the base skin pixels at Head Front (8..15, 8..15) and Torso Front (20..27, 20..31). Switch Active Target to "Overlay Only" and paint transparent-backed Hat Front (40..47, 8..15) and Jacket Front (20..27, 36..47); transparent pixels keep alpha = 0 so the base face shows cleanly underneath.',
        result: '2-layer 64×64 RGBA PNG with crisp alpha cutouts and raised 3D overlay geometry in WebGL and in-game.',
        takeaway: 'Keeping Base and Overlay separated lets you toggle or erase outer accessories anytime without repainting eyes or skin shading.'
      },
      {
        title: 'Example 2: Auto-Converting a Legacy 64×32 Skin PNG to 64×64',
        scenario: 'Importing a classic 64×32 PNG file saved from an older Minecraft release and exporting a modern 64×64 texture.',
        inputValues: {
          'Imported File': '64×32 RGBA PNG',
          'Right Arm Source': 'u=40, v=16 (4×12×4)',
          'Right Leg Source': 'u=0, v=16 (4×12×4)'
        },
        calculation: 'Rows 0..31 copy directly to the top half of the 64×64 canvas. Right Leg (0,16) horizontally mirrors each face into Left Leg (16,48), and Right Arm (40,16) horizontally mirrors into Left Arm (32,48), leaving all Overlay slots transparent until painted.',
        result: 'Ready-to-edit 64×64 PNG compatible with modern Java & Bedrock skin uploaders and independent left-side editing.',
        takeaway: 'After auto-conversion, you can paint asymmetrical arm patches or gloves directly on Left Arm (32,48) without affecting Right Arm.'
      }
    ];
  }

  // 3c-3. Minecraft Map Art Planner
  if (id === 'minecraft-map-art-planner') {
    return [
      {
        title: 'Example 1: Planning a 1×1 Flat Survival Map Art Blueprint',
        scenario: 'Converting a 512×512 artwork into a single survival-friendly flat 128×128 map using all 61 base map colours and Floyd–Steinberg dithering.',
        inputValues: { 'Map Size': '1×1 (128 × 128)', 'Mode': 'Flat (61 colours · 1 height)', 'Dithering': 'ON' },
        calculation: 'Image scales to 128×128 pixels = 16,384 blocks. Perceptual redmean matching + Floyd–Steinberg dithering maps each pixel to one of the 61 base MapColor IDs and sums exact stacks of 64 per block type.',
        result: '16,384 total blocks (256 stacks of 64) exported as PNG guide + CSV materials sheet',
        takeaway: 'Flat builds stay on a single Y-level over ocean or sky void, making placement far faster in survival.'
      },
      {
        title: 'Example 2: Building a 2×2 Staircase Map Wall with 183 Height-Shaded Colours',
        scenario: 'Converting a detailed portrait across 2×2 maps (256×256 pixels) using Staircase mode for smooth tonal transitions.',
        inputValues: { 'Map Size': '2×2 (256 × 256)', 'Mode': 'Staircase (183 shades)', 'Total Area': '65,536 blocks' },
        calculation: 'Each of the 61 base colours expands to 3 shades (×180/255 dark when stepped −1 lower than the north neighbour, ×220/255 flat, ×255/255 bright when stepped +1 higher than the north neighbour), yielding 65,536 total blocks (1,024 stacks of 64).',
        result: '2×2 staircase map plan (1,024 stacks of 64) with hoverable height-offset shade labels',
        takeaway: 'Remember that staircase shades depend on column elevation changes north-to-south, and in-game colours vary slightly by version and biome.'
      }
    ];
  }

  // 3c-4. Minecraft Banner & Shield Designer
  if (id === 'minecraft-banner-shield-designer') {
    return [
      {
        title: 'Example 1: Crafting an Emerald Creeper Banner & Matching Shield (3 Layers)',
        scenario: 'Designing a Green Banner with a black bottom gradient, lime Creeper Charge, and black Bordure, then converting it to both a Java 1.21+ /give command and a Shield.',
        inputValues: { 'Base Colour': 'Green (6× Wool + 1× Stick)', 'Layers': '3 / 6', 'Special Item': 'Creeper Charge Pattern' },
        calculation: 'Layer 1 applies gradient_up (Black Dye), Layer 2 applies creeper (Lime Dye + reusable Creeper Charge Pattern), Layer 3 applies border (Black Dye). Combining the finished banner with a plain Shield transfers all 3 patterns.',
        result: 'PNG export + Java /give command + 5-step survival recipe (6 Planks + 1 Iron + 6 Green Wool + 1 Stick + 3 Dyes)',
        takeaway: 'In Java Edition your Creeper Charge Pattern item is not consumed in the Loom and can be reused for your entire squad.'
      },
      {
        title: 'Example 2: Converting a 4-Layer Trial Chamber Design to Java 1.20.4 vs 1.21+ /give',
        scenario: 'Exporting a Cyan Storm banner for a modern 1.21 server versus an older 1.20.4 server.',
        inputValues: { 'Base Banner': 'cyan_banner', 'Layer Count': '3–6 Layers', 'Target': 'Shield & Banner' },
        calculation: 'Java 1.20.5+ writes [minecraft:base_color="cyan",minecraft:banner_patterns=[...]] components; Java ≤ 1.20.4 converts colour IDs to 0–15 integers and pattern IDs to short codes inside {BlockEntityTag:{...}}.',
        result: 'Ready-to-paste Banner and Shield /give commands synchronized with live SVG/PNG preview',
        takeaway: 'Note that Flow and Guster were introduced in 1.21+, so older ≤ 1.20.4 worlds require pre-1.21 patterns.'
      }
    ];
  }

  // 3c-5. Minecraft Pixel Art Planner
  if (id === 'minecraft-pixel-art-planner') {
    return [
      {
        title: 'Example 1: Planning a 64×64 Wall Mural with Concrete & Terracotta',
        scenario: 'Converting a square gaming emblem into a 64-block-wide standing wall using Concrete, Wool, and Terracotta without dithering.',
        inputValues: { 'Width': '64 blocks', 'Height (Scaled)': '64 blocks', 'Total Area': '4,096 blocks' },
        calculation: 'Total cells = 64 × 64 = 4,096 blocks = 64 stacks of 64 (or 2.370 shulker boxes). If 1,728 cells match Black Concrete, that border alone requires exactly 27 stacks of 64 (1.000 full Shulker Box).',
        result: 'Numbered 64×64 mural plan (4,096 blocks · 2.37 Shulker Boxes) with PNG guide and CSV counts',
        takeaway: 'Disabling Concrete Powder prevents gravity-affected powder blocks from appearing in standing wall blueprints.'
      },
      {
        title: 'Example 2: Scaling a Wide 256×144 Banner Mosaic with Dithering & Shulkers',
        scenario: 'Preparing materials for a 16:9 scenic backdrop across 256 blocks wide with Floyd–Steinberg dithering enabled.',
        inputValues: { 'Width': '256 blocks', 'Height (16:9)': '144 blocks', 'Dithering': 'ON' },
        calculation: 'Total blocks = 256 × 144 = 36,864 blocks = 576 stacks of 64 = 21.333 shulker boxes (21 full shulkers + 576 leftover blocks). Dithering blends sky gradients smoothly across adjacent Concrete, Concrete Powder, and Wool shades.',
        result: '36,864 blocks organized by #legend number into stacks of 64 and shulker boxes via downloadable PNG + CSV',
        takeaway: 'Pack shulker boxes directly using the exported CSV sorted from #1 most-used block downward.'
      }
    ];
  }

  // 3c-6. Image to Minecraft Skin Converter
  if (id === 'minecraft-image-to-skin-converter') {
    return [
      {
        title: 'Example 1: Converting a Frontal Character Art into a Full 64×64 Skin',
        scenario: 'Uploading a digital character artwork and projecting it onto a Classic (4px) player model.',
        inputValues: { 'Mode': 'Full Character', 'Model': 'Classic (4px)', 'Mapping': 'Character Avatar Projection' },
        calculation: 'The upper 25% of the portrait maps to Head faces (8×8×8 cuboid), the middle 35% maps to Torso (8×12×4) and arms (4×12×4), and the lower 40% maps to legs (4×12×4), with side and back samples blended smoothly.',
        result: '64×64 PNG texture ready to upload in Minecraft Launcher with seamless 3D alignment.',
        takeaway: 'Click "Open in Skin Editor" to add fine details like eye glints or custom belt buckles on the 2D pixel canvas.'
      },
      {
        title: 'Example 2: Creating a Head-Only Skin with Custom Royal Blue Hoodie',
        scenario: 'Placing a user selfie face onto a pre-styled survival outfit with matching boots and hands.',
        inputValues: { 'Mode': 'Head Only', 'Model': 'Slim (3px)', 'Outfit Color': 'Royal Blue (#2563eb)' },
        calculation: 'The face region is area-averaged onto the 8×8 front head face (x=8..15, y=8..15) and wrapped onto the remaining 5 head faces. The torso, 3px slim arms, and legs are shaded in Royal Blue with a dark belt, dark boots, and skin-toned hands.',
        result: 'Complete, stylish 64×64 skin ready for immediate play without any awkward limb distortions.',
        takeaway: 'Head Only mode is ideal for real-life photos, pets, or memes where full-body stretching would look unnatural.'
      }
    ];
  }

  // 3c-7. Minecraft Cape & Elytra Designer
  if (id === 'minecraft-cape-elytra-designer') {
    return [
      {
        title: 'Example 1: Designing a Symmetrical 10×16 Obsidian Dragon Cape',
        scenario: 'Drawing a symmetrical purple-and-black dragon emblem across the 10×16 cape back panel with horizontal mirroring enabled.',
        inputValues: { 'Cape Canvas': '10 × 16 Back Panel', 'Tool': 'Pencil with Symmetry (Mirror)', 'Palette': 'Obsidian (#0f172a) & Cyber Violet (#7c3aed)' },
        calculation: 'With symmetry enabled, placing pixels at column x mirrors to (11 - x) across the 10-pixel width. Shading the outer 1-pixel border seams in dark obsidian completes the 22×17 cape cuboid.',
        result: 'Flawlessly centered 10×16 cape emblem ready for Cape mods or Bedrock export.',
        takeaway: 'Always keep Symmetry mode checked when designing crests, shields, or wings to save half the painting time.'
      },
      {
        title: 'Example 2: Syncing Cape Emblem to Elytra & Exporting Bedrock .mcpack',
        scenario: 'Copying a completed cape design onto the 10×20 Elytra wings and exporting an installable Bedrock pack.',
        inputValues: { 'Action': 'Sync Cape → Elytra', 'Wing Dimensions': '10 × 20 pixels', 'Target Platform': 'Minecraft Bedrock Edition' },
        calculation: 'The 10×16 cape back pixels scale proportionally along Y to populate the 10×20 Elytra Outside wing panel (x=36..45, y=2..21) and underside. The pack builder bundles manifest.json (v4 UUIDs), skins.json, cape.png, and skin.png into custom-cape.mcpack.',
        result: 'Installable .mcpack file and matching 64×32 PNG with perfectly synchronized flight wings.',
        takeaway: 'Double-clicking the .mcpack imports the cape directly into Bedrock Edition Dressing Room on Windows, iOS, and Android.'
      }
    ];
  }

  // 3c-8. Minecraft Texture Pack Maker
  if (id === 'minecraft-texture-pack-maker') {
    return [
      {
        title: 'Example 1: Crafting a Short-Sword PvP Texture Pack for 1.8.9 Classic',
        scenario: 'Creating a shortened Diamond Sword sprite and customized crosshair for competitive 1.8.9 Bedwars.',
        inputValues: { 'Target Version': '1.8.9 (pack_format 1)', 'Textures Edited': 'Diamond Sword + PvP Crosshair', 'Resolution': '16 × 16' },
        calculation: 'The Diamond Sword blade is trimmed by 4 pixels on the diagonal 16×16 canvas for higher peripheral visibility. The builder sets pack_format: 1 in pack.mcmeta and saves to legacy path assets/minecraft/textures/items/diamond_sword.png and assets/minecraft/textures/gui/icons.png.',
        result: 'Ultra-lightweight 12 KB .zip resource pack ready to load in Minecraft 1.8.9.',
        takeaway: 'Because only 2 textures were customized, the zip file remains under 15 KB and all other blocks and items load vanilla defaults.'
      },
      {
        title: 'Example 2: Building a Modern 1.21.4 Aesthetic Pack with Custom Netherite & Glass',
        scenario: 'Replacing Netherite Armor and clean borderless Glass textures for Minecraft 1.21.4.',
        inputValues: { 'Target Version': '1.21.4 (pack_format 46)', 'Textures Edited': 'Glass Block + Netherite Armor Icons', 'Description': 'Clean Glass & Obsidian Netherite' },
        calculation: 'Glass is repainted with zero center streak noise for 100% transparency. pack.mcmeta sets pack_format: 46 and bundles assets/minecraft/textures/block/glass.png and item/netherite_*.png alongside a custom pack.png icon.',
        result: 'Fully compatible 1.21.4 resource pack .zip recognized immediately without "Incompatible" client warnings.',
        takeaway: 'Selecting 1.21.4 ensures pack_format 46 is written so the pack activates without any orange warning text in the game menu.'
      }
    ];
  }

  // 3c-9. Minecraft Painting Creator
  if (id === 'minecraft-painting-creator') {
    return [
      {
        title: 'Example 1: Turning a Square Portrait into a 2×2 Vanilla Painting (Skull and Roses)',
        scenario: 'Replacing the classic 2×2 Skull and Roses painting with a custom avatar at vanilla pixel density.',
        inputValues: { 'Painting Size': '2×2 Blocks (1:1)', 'Target Painting': 'Skull and Roses (skull_and_roses.png)', 'Resolution': '1× Vanilla (32 × 32 px)' },
        calculation: 'Each block equals 16×16 texture pixels, so a 2×2 painting exports as 32×32 px. Setting pack_format: 46 in pack.mcmeta places the cropped PNG at assets/minecraft/textures/painting/skull_and_roses.png inside the .zip.',
        result: 'Ready Java resource pack .zip replacing skull_and_roses.png wherever that 2×2 painting hangs in-game.',
        takeaway: 'Every player on a multiplayer server who should see your portrait needs the same resource pack installed or enabled via server.properties.'
      },
      {
        title: 'Example 2: Cropping a Wide Panorama onto the 4×2 Fighters Canvas',
        scenario: 'Fitting a wide 1920×1080 screenshot cleanly onto the 4×2 landscape Fighters painting without vertical stretching.',
        inputValues: { 'Painting Size': '4×2 Blocks (2:1)', 'Target Painting': 'Fighters (fighters.png)', 'Scale Mode': '4× HD (256 × 128 px) · Smooth Photo' },
        calculation: 'Dragging vertically centers the horizon across the 2:1 aspect frame (4 blocks wide by 2 tall). Scaling 4× exports a crisp 256×128 px texture inside assets/minecraft/textures/painting/fighters.png.',
        result: 'Distortion-free 2:1 banner painting ready to hang on wide survival base walls in Java 1.21.4.',
        takeaway: 'Cropping inside the matching 2:1 frame prevents Minecraft from stretching or squishing your original screenshot.'
      }
    ];
  }

  // 3d. Minecraft Stronghold Finder
  if (id === 'minecraft-stronghold-finder') {
    return [
      {
        title: 'Example 1: Triangulating from (0, 0) and (800, 0) Using F3 Yaw',
        scenario: 'A player throws the first Eye of Ender at (0, 0) measuring F3 yaw -53.13°, then travels east to (800, 0) and throws a second Eye measuring F3 yaw 0°.',
        inputValues: { 'Throw 1': '(0, 0), Yaw -53.13°', 'Throw 2': '(800, 0), Yaw 0°' },
        calculation: 'Ray 1 vector: dx1 = -sin(-53.13°) ≈ 0.8, dz1 = cos(-53.13°) ≈ 0.6. Ray 2 vector: dx2 = -sin(0°) = 0, dz2 = cos(0°) = 1. Intersecting (0 + t1×0.8, 0 + t1×0.6) with (800, t2) solves t1 = 1,000 blocks and t2 = 600 blocks.',
        result: 'Estimated Stronghold Starting Staircase Area: (800, 600) | Distances: 1,000 blocks from Throw 1, 600 blocks from Throw 2',
        takeaway: 'Remember that Eyes of Ender target the stronghold\'s starting staircase area, so explore outward from the staircase once you dig down at (800, 600).'
      },
      {
        title: 'Example 2: Wide-Angle Throw Targeting the First Stronghold Ring',
        scenario: 'A player throws an Eye of Ender from (0, 0) at yaw -135° (northeast) and walks 1,200 blocks east to (1200, 0), throwing a second Eye at yaw 135° (northwest).',
        inputValues: { 'Throw 1': '(0, 0), Yaw -135°', 'Throw 2': '(1200, 0), Yaw 135°' },
        calculation: 'Ray 1 points along (+0.7071, -0.7071) and Ray 2 points along (-0.7071, -0.7071), crossing at a clean 90° angle. Solving the ray intersection gives X = 600, Z = -600 (distance ~849 blocks from each throw).',
        result: 'Estimated Intersection: (600, -600) | Distance: ~849 blocks from each throw | Crossing Angle: 90°',
        takeaway: 'Throwing from locations far apart that cross at a wide angle minimizes error; in standard worlds, the 3 first-ring strongholds generate 1,280 to 2,816 blocks from spawn.'
      }
    ];
  }

  // 3e. Minecraft Pixel Art Converter
  if (id === 'minecraft-pixel-art-converter') {
    return [
      {
        title: 'Example 1: Converting a Square Emblem at 32-Block Width',
        scenario: 'A builder uploads a square 1:1 emblem and selects the 32-block grid width for a flat single-height wall or floor build.',
        inputValues: { 'Chosen Width': '32 blocks', 'Aspect Ratio': '1:1 (Square)', 'Build Type': 'Flat Art (1 block per pixel)' },
        calculation: 'Height scales proportionally to 32 blocks. Total pixels = 32 × 32 = 1,024 pixels. Every pixel maps via shortest RGB distance to one of the 16 Wool/Concrete map colours.',
        result: '32 × 32 Grid = 1,024 total Wool or Concrete blocks (16 stacks total)',
        takeaway: 'Building flat art at one height is the simplest survival construction method, requiring exactly 1 block per pixel.'
      },
      {
        title: 'Example 2: Scaling a 4:3 Landscape Painting to 64-Block Width',
        scenario: 'A builder uploads a 4:3 landscape image at the maximum 64-block grid width to compare against a full 128×128 Minecraft map.',
        inputValues: { 'Chosen Width': '64 blocks', 'Aspect Ratio': '4:3 Landscape' },
        calculation: 'Aspect-preserved height = round(64 × 3 ÷ 4) = 48 blocks. Total blocks needed = 64 × 48 = 3,072 blocks (under one-fifth of a full 128×128 = 16,384-block map).',
        result: '64 × 48 Grid = 3,072 total Wool or Concrete blocks',
        takeaway: 'Keeping aspect ratio avoids squishing your image while fitting neatly inside a single 128×128 map area.'
      }
    ];
  }

  // 3f. Minecraft Brewing Calculator
  if (id === 'minecraft-brewing-calculator') {
    return [
      {
        title: 'Example 1: Full Path for Extended Fire Resistance (8:00)',
        scenario: 'Brewing a Potion of Fire Resistance extended to 8:00 for safe Nether exploration in Java Edition.',
        inputValues: { 'Target Potion': 'Fire Resistance (Extended)', 'Modifier': 'Redstone Dust (cannot enhance with Glowstone)' },
        calculation: 'Step 1: Water Bottle + Nether Wart → Awkward Potion. Step 2: Awkward Potion + Magma Cream → Potion of Fire Resistance (3:00 base). Step 3: Potion of Fire Resistance + Redstone → Extended Fire Resistance (8:00). Optional: + Gunpowder gives Splash (8:00); + Dragon\'s Breath on Splash gives Lingering (2:00, 1/4 duration).',
        result: 'Potion of Fire Resistance — 8:00 (cannot be enhanced with Glowstone)',
        takeaway: 'Redstone and Glowstone cannot be combined on one potion, and Fire Resistance cannot be enhanced—so Redstone to 8:00 is always its strongest upgrade.'
      },
      {
        title: 'Example 2: Full Path for Potion of Weakness (No Nether Wart)',
        scenario: 'Brewing a Potion of Weakness using the unique direct Water Bottle path in Java Edition.',
        inputValues: { 'Target Potion': 'Weakness', 'Starting Bottle': 'Plain Water Bottle (NO Nether Wart)' },
        calculation: 'Step 1: Plain Water Bottle + Fermented Spider Eye → Potion of Weakness (1:30 base). Optional Step 2: + Redstone → Extended Weakness (4:00); + Gunpowder → Splash Potion of Weakness (same duration: 1:30 base or 4:00 extended). Note: Weakness cannot be enhanced with Glowstone.',
        result: 'Potion of Weakness — 1:30 base or 4:00 extended (cannot be enhanced)',
        takeaway: 'Weakness is the only potion brewed directly from a plain Water Bottle without Nether Wart.'
      }
    ];
  }

  // 3g. Minecraft RGB Gradient Text Generator
  if (id === 'minecraft-rgb-gradient-text-generator') {
    return [
      {
        title: 'Example 1: 2-Stop Red-to-Blue Gradient on "HELLO"',
        scenario: 'Generating an RGB gradient across the 5-character string "HELLO" from pure Red (#FF0000) to pure Blue (#0000FF).',
        inputValues: { 'Text': 'HELLO (n = 5)', 'Stop 1': '#FF0000', 'Stop 2': '#0000FF' },
        calculation: 'Positions t = i / 4 → 0, 0.25, 0.5, 0.75, 1. Per-character colours: H = #FF0000, E = #BF0040, L = #800080, L = #4000BF, O = #0000FF.',
        result: '&#FF0000H&#BF0040E&#800080L&#4000BFL&#0000FFO | MiniMessage: <gradient:#FF0000:#0000FF>HELLO</gradient>',
        takeaway: 'Each RGB channel rounds individually at every character step (e.g. 255 × 0.25 = 63.75 → 64 = 0x40).'
      },
      {
        title: 'Example 2: 2-Stop Orange-to-Violet Gradient on "GRADIENT" (With Space Position Note)',
        scenario: 'Interpolating 8 characters ("GRADIENT") from #FF5500 to #5500FF and exporting for chat plugins or §x legacy hex.',
        inputValues: { 'Text': 'GRADIENT (n = 8)', 'Stop 1': '#FF5500', 'Stop 2': '#5500FF' },
        calculation: 't = i / 7 yields #FF5500, #E74924, #CE3D49, #B6316D, #9E2492, #8618B6, #6D0CDB, #5500FF. Spaces in multi-word strings advance index i without receiving a colour code.',
        result: '8 interpolated stops from #FF5500 (G) to #5500FF (T)',
        takeaway: 'Adding 3–5 stops interpolates piecewise across consecutive stops while keeping the per-character <#RRGGBB>, &#, §x, and JSON formats ready to copy.'
      }
    ];
  }

  // 3h. Minecraft MOTD Generator
  if (id === 'minecraft-motd-generator') {
    return [
      {
        title: 'Example 1: Classic 2-Line server.properties MOTD (Green Bold + Yellow)',
        scenario: 'Setting Line 1 to "My Server" in Green (§a) + Bold (§l) and Line 2 to "Season 2" in Yellow (§e) for vanilla server.properties.',
        inputValues: { 'Line 1': 'My Server (Green §a + Bold §l)', 'Line 2': 'Season 2 (Yellow §e)' },
        calculation: 'Colour code is emitted before format codes (§a§l, not §l§a), lines join with literal \\n, and every § escapes to \\u00A7.',
        result: 'motd=\\u00A7a\\u00A7lMy Server\\n\\u00A7eSeason 2',
        takeaway: 'Always emit colour codes before formatting codes because any colour code resets active bold, italic, underline, strikethrough, or obfuscated styling.'
      },
      {
        title: 'Example 2: Per-Line §x Hex Gradient With Bold & Visible-Length Check',
        scenario: 'Styling Line 1 ("EMERALD REALMS") with a 2-stop #55FF55 → #5555FF gradient + Bold and Line 2 with Gray (§7) text.',
        inputValues: { 'Line 1': 'EMERALD REALMS (14 visible chars, Bold + Gradient)', 'Line 2': '1.21 Survival (13 visible chars, Gray §7)' },
        calculation: 'Each non-space character in Line 1 receives §x§R§R§G§G§B§B§l before the character; spaces count for gradient position without emitting a colour code. Both lines stay well below the 59-character wrapping warning.',
        result: 'Clean 2-line server-list MOTD with copyable server.properties, §, and & formats',
        takeaway: 'Watch the visible-character counter above 59 characters to avoid line wrapping on narrower client GUI scales.'
      }
    ];
  }

  // 3i. Minecraft Armor Trim Previewer
  if (id === 'minecraft-armor-trim-previewer') {
    return [
      {
        title: 'Example 1: Full 4-Piece Silence + Amethyst Armor Trim Set Cost',
        scenario: 'Applying the Silence trim pattern with Amethyst Shard (#9A5CC6) across Helmet, Chestplate, Leggings, and Boots starting from 1 found Silence template.',
        inputValues: { 'Starting Templates': '1 Silence Template', 'Target Pieces': '4 (Full Set)', 'Matching Block': 'Cobbled Deepslate' },
        calculation: 'Each duplication craft uses 7 Diamonds + 1 Template (top-middle) + 1 Cobbled Deepslate (centre) → 2 Templates (net +1 template). Starting from 1 template, a full 4-piece set needs 3 duplication crafts = 21 Diamonds + 3 Cobbled Deepslate, plus 4 Amethyst Shards at the Smithing Table.',
        result: '3 duplication crafts = 21 diamonds + 3 Cobbled Deepslate (+ 4 Amethyst Shards)',
        takeaway: 'Duplication costs zero XP at the Smithing Table, preserves enchantments/durability/names, and trims are cosmetic only.'
      },
      {
        title: 'Example 2: Resin Brick Bolt Trim on a Turtle Shell Helmet',
        scenario: 'Previewing the Bolt pattern with Resin Brick (#FC7812) on a Turtle Shell (which counts as a helmet for armor trims).',
        inputValues: { 'Piece': 'Helmet (Turtle Shell)', 'Pattern': 'Bolt (Matching Block: Block of Copper)', 'Material': 'Resin Brick (#FC7812)' },
        calculation: 'Applying one Bolt trim on a Smithing Table consumes 1 Bolt Smithing Template + 1 Resin Brick with zero XP cost. If duplicating first, 7 Diamonds + 1 Bolt Template + 1 Block of Copper yields 2 templates.',
        result: '1 of 198 combinations per piece (18 patterns × 11 materials)',
        takeaway: 'In-game trims use a shaded palette (darker when the trim material matches the armour material), whereas this tool renders a stylised preview.'
      }
    ];
  }

  // 3j. Minecraft Shield Designer
  if (id === 'minecraft-shield-designer') {
    return [
      {
        title: 'Example 1: One Patterned 3-Layer Shield Crafted From Scratch',
        scenario: 'Crafting a Green Shield with 3 Loom layers (Base Gradient Black, Creeper Charge Lime, Bordure Black) from base ingredients.',
        inputValues: { 'Base Shield': '6 Planks + 1 Iron Ingot', 'Base Banner': '6 Green Wool + 1 Stick', 'Loom Layers': '3 Layers (3 Dyes + Creeper Charge Pattern)' },
        calculation: 'Step 1: 6 Wool + 1 Stick → Banner. Step 2: 3 Loom layers → 3 Dyes (+ reusable Creeper Charge pattern item). Step 3: 6 Planks + 1 Iron Ingot → Plain Shield. Step 4: Combine Shield + Banner.',
        result: '6 planks + 1 iron ingot + 6 wool + 1 stick + 3 dyes',
        takeaway: 'Combining consumes the banner, preserves shield durability and enchantments, and cannot be washed in a cauldron or repainted.'
      },
      {
        title: 'Example 2: Max 6-Layer Bastion Shield & Resolution Difference',
        scenario: 'Applying the maximum 6 Survival Loom layers onto a shield and inspecting how it differs from a wall banner.',
        inputValues: { 'Layers': '6 (Survival Maximum)', 'Special Patterns': 'Snout (piglin) + Bordure Indented (curly_border)' },
        calculation: 'Total from scratch: 6 Planks + 1 Iron Ingot + 6 Wool + 1 Stick + 6 Dyes (plus reusable Snout and Bordure Indented Banner Pattern items).',
        result: '6 planks + 1 iron ingot + 6 wool + 1 stick + 6 dyes',
        takeaway: 'Shields render patterns at half the resolution of banners, so bold borders, crosses, and emblems read clearest in-game.'
      }
    ];
  }

  // 3k. Minecraft Potion Effect Duration Converter
  if (id === 'minecraft-potion-duration-converter') {
    return [
      {
        title: 'Example 1: Fire Resistance (Redstone Extended, 480 s) Across All 4 Delivery Forms',
        scenario: 'Converting a Redstone-extended Potion of Fire Resistance (8:00 = 480 seconds) into Splash, Lingering, and Tipped Arrow durations.',
        inputValues: { 'Potion': 'Fire Resistance (Extended)', 'Base Duration': '480 s (8:00)', 'Tick Rate': '20 ticks/sec' },
        calculation: 'Drinkable/Splash (×1.0) = 480 × 20 = 9,600 ticks (480 s). Lingering (×1/4) = 9,600 ÷ 4 = 2,400 ticks (120 s / 2:00). Tipped Arrow (×1/8) = 9,600 ÷ 8 = 1,200 ticks (60 s / 1:00).',
        result: 'Drink/Splash: 480 s (9,600 ticks) · Lingering: 120 s (2,400 ticks) · Arrow: 60 s (1,200 ticks)',
        takeaway: 'Redstone and Glowstone are mutually exclusive—Fire Resistance has no Level II variant.'
      },
      {
        title: 'Example 2: Regeneration Base (45 s) Tipped Arrow Tick Flooring',
        scenario: 'Calculating exact duration when 45 seconds is divided by 8 for Tipped Arrows of Regeneration.',
        inputValues: { 'Potion': 'Regeneration (Base)', 'Base Duration': '45 s (0:45)', 'Arrow Multiplier': '×1/8' },
        calculation: 'Drinkable/Splash = 900 ticks (45 s). Lingering = floor(45 × 20 × 0.25) = 225 ticks (11.25 s). Tipped Arrow = floor(45 × 20 × 0.125) = floor(112.5) = 112 ticks → 112 ÷ 20 = 5.6 s.',
        result: 'Drink/Splash: 45 s (900 ticks) · Lingering: 11.25 s (225 ticks) · Arrow: 5.6 s (112 ticks)',
        takeaway: 'Fractional ticks always round down (minimum 1 tick), making Regeneration tipped arrows 5.6 s rather than 5.625 s.'
      }
    ];
  }

  // 3l. Minecraft Block Gradient Generator
  if (id === 'minecraft-block-gradient-generator') {
    return [
      {
        title: 'Example 1: 5-Step White Concrete to Black Concrete Gradient',
        scenario: 'Generating a 5-block transition from White Concrete (#CFD5D6) to Black Concrete (#080A0F) using the 45 common blocks palette.',
        inputValues: { 'Start Block': 'White Concrete (#CFD5D6)', 'End Block': 'Black Concrete (#080A0F)', 'Steps': '5' },
        calculation: 'Targets: Step 2 = 157,162,164 (closest unused: Smooth Stone #A0A0A0), Step 3 = 108,112,114 (closest unused: Tuff #6F6F69), Step 4 = 58,61,65 (closest unused: Gray Concrete #373A3E).',
        result: 'White Concrete → Smooth Stone → Tuff → Gray Concrete → Black Concrete',
        takeaway: 'Endpoints stay exact while interior steps match unique unused blocks from the 45 common blocks palette by Euclidean RGB distance.'
      },
      {
        title: 'Example 2: Warm Wood & Terracotta Wall Gradient (4 Steps)',
        scenario: 'Building a 4-step warm facade from Sand (#DBD0A4) to Dark Oak Planks (#442C15) using average texture colours.',
        inputValues: { 'Start Block': 'Sand (#DBD0A4)', 'End Block': 'Dark Oak Planks (#442C15)', 'Steps': '4' },
        calculation: 'Interpolates per RGB channel at t = 1/3 and 2/3, selecting the nearest unused blocks across wood planks, terracotta, and stone.',
        result: '4 unique palette blocks with hex swatches & copyable text list',
        takeaway: 'Keep steps between 3 and 20; colours are average texture colours across the 45 common blocks.'
      }
    ];
  }

  // 4a. Robux to USD Converter (store purchase vs DevEx — 30% marketplace tax stays in robux-tax-calculator only)
  if (id === 'robux-to-usd-calculator') {
    return [
      {
        title: 'Example 1: Comparing Store Purchase Value vs DevEx Cashout for 10,000 Robux',
        scenario: 'A player compares what 10,000 Robux costs to buy in USD at the baseline store rate versus what 10,000 Earned Robux pays out via Developer Exchange.',
        inputValues: { 'Robux Amount': '10,000 R$', 'Store Rate': '$0.0125/R$ (~80 R$/$)', 'DevEx Rate': '$0.0038/R$' },
        calculation: 'Store Value = 10,000 × $0.0125 = $125.00 USD (or $99.99 via the official 10,000 R$ bundle). DevEx Value = 10,000 × $0.0038 = $38.00 USD.',
        result: 'Store Purchase Value: $125.00 USD | DevEx Cashout Equivalent: $38.00 USD',
        takeaway: 'Store rates and DevEx cashout rates are very different—note also that 10,000 R$ is below the 30,000 Robux minimum required to submit a DevEx request.'
      },
      {
        title: 'Example 2: Converting a $20 USD Budget to Robux with Premium (+10% Bonus)',
        scenario: 'A Roblox player budgets $20.00 USD and compares how many Robux they receive at the standard baseline rate (~80 R$/$) versus with an active Roblox Premium membership (+10% bonus, ~88 R$/$).',
        inputValues: { 'Direction': 'USD → Robux', 'Budget': '$20.00 USD', 'Premium Bonus': '+10%' },
        calculation: 'Standard = $20 × 80 = 1,600 R$. With Premium (+10%) = $20 × 88 = 1,760 R$. (Official $19.99 package gives 1,700 R$ standard or 1,870 R$ with Premium.)',
        result: 'Standard: ~1,600 R$ | Premium (+10%): ~1,760 R$',
        takeaway: 'Holding Roblox Premium grants 10% extra Robux across store purchases and lowers your effective cost per Robux.'
      },
      {
        title: 'Example 3: Reaching the 30,000 Robux DevEx Cashout Minimum (50,000 R$ Payout)',
        scenario: 'A studio developer checks whether 50,000 Earned Robux clears the 30,000 Robux DevEx minimum and calculates the USD payout.',
        inputValues: { 'Earned Balance': '50,000 R$', 'DevEx Minimum': '30,000 R$ ($114.00)', 'DevEx Rate': '$0.0038/R$' },
        calculation: '50,000 >= 30,000 minimum threshold (Eligible). USD Payout = 50,000 × $0.0038 = $190.00 USD.',
        result: 'Eligible for DevEx · Payout: $190.00 USD',
        takeaway: 'Every 30,000 Earned Robux yields at least $114.00 USD, and every 100,000 Earned Robux cashes out to $380.00 USD.'
      }
    ];
  }

  // 4a2. Roblox Limited Resale Split Calculator (resale-only 50/10/10/30 split)
  if (id === 'roblox-limited-resale-split-calculator') {
    return [
      {
        title: 'Example 1: Standard Community Limited Resale at 10,000 Robux',
        scenario: 'A Premium reseller sells a community-created Limited item for 10,000 Robux where the original creator is a different player.',
        inputValues: { 'Resale Price': '10,000 R$', 'Original Creator Reselling': 'OFF' },
        calculation: 'Reseller (50%) = 5,000 R$ · Original Creator (10%) = 1,000 R$ · Seller-Affiliate (10%) = 1,000 R$ · Roblox (30%) = 3,000 R$.',
        result: 'Reseller: 5,000 R$ | Creator: 1,000 R$ | Affiliate: 1,000 R$ | Roblox: 3,000 R$',
        takeaway: 'Only Roblox Premium members can resell community Limiteds, and purchased items can be held up to 30 days before resale.'
      },
      {
        title: 'Example 2: Original Creator Reselling Their Own Limited at 10,000 Robux',
        scenario: 'The original creator turns ON the self-resale toggle and resells a copy of their own community Limited for 10,000 Robux.',
        inputValues: { 'Resale Price': '10,000 R$', 'Original Creator Reselling': 'ON (60% Total)' },
        calculation: 'Reseller (50% = 5,000 R$) + Original Creator (10% = 1,000 R$) = 6,000 R$ kept; Seller-Affiliate gets 1,000 R$ and Roblox gets 3,000 R$.',
        result: '6,000 R$ Kept (60%) | Affiliate: 1,000 R$ | Roblox: 3,000 R$',
        takeaway: 'Original creators collect both the 50% reseller share and 10% creator commission when reselling their own community Limited.'
      }
    ];
  }

  // 4b. Blox Fruits Trading Calculator & 40% Rule Evaluator
  if (id === 'blox-fruits-trading-calculator') {
    return [
      {
        title: 'Example 1: Evaluating Dough + Buddha vs T-Rex (Market Value & 40% Beli Rule)',
        scenario: 'A trader offers Dough (25M trading value, 2.8M Beli) + Buddha (8M trading value, 1.2M Beli) for T-Rex (20M trading value, 2.7M Beli).',
        inputValues: { 'Your Offer': 'Dough + Buddha (33M val, 4.0M Beli)', 'Their Offer': 'T-Rex (20M val, 2.7M Beli)' },
        calculation: 'Trading Value Diff = 20M - 33M = -13M (Massive Loss in market value). Beli Gap = (4.0M - 2.7M) / 4.0M = 32.5% (≤ 40%, trade allowed in-game).',
        result: 'Verdict: Massive Loss (-13M Val) | 40% Beli Rule: Passed (32.5% gap)',
        takeaway: 'Even when an in-game trade table accepts the Beli gap (32.5% ≤ 40%), community trading values protect you from overpaying.'
      },
      {
        title: 'Example 2: Fixing a Blocked Trade Over the 40% Beli Limit',
        scenario: 'Offering Leopard (40M value, 5.0M Beli) for Dough (25M value, 2.8M Beli) triggers "Value difference is too high".',
        inputValues: { 'Your Beli': '5,000,000 Beli (Leopard)', 'Their Beli': '2,800,000 Beli (Dough)' },
        calculation: 'Beli Gap = (5.0M - 2.8M) / 5.0M = 44.0% (> 40%, blocked). Min required on their side = 5.0M × 0.60 = 3.0M Beli → needs +200,000 Beli filler (e.g. Gravity 2.5M or Magma 850k).',
        result: 'Blocked at 44.0% → Adding Magma (850k Beli) brings their side to 3.65M Beli (27.0% gap, Allowed)',
        takeaway: 'Use the 40% Beli Rule Evaluator to find the exact minimum Beli filler needed before walking to the trading chairs.'
      },
      {
        title: 'Example 3: Upgrading Kitsune + Gravity for Dragon (Rework)',
        scenario: 'Checking a high-tier Mythical trade: Kitsune (125M value, 8.0M Beli) + Gravity (2.5M value, 2.5M Beli) for Dragon (Rework) (180M value, 10.0M Beli).',
        inputValues: { 'Your Offer': '127.5M Value · 10.5M Beli', 'Their Offer': '180M Value · 10.0M Beli' },
        calculation: 'Value Gain = 180M - 127.5M = +52.5M (Massive Win). Beli Gap = (10.5M - 10.0M) / 10.5M = 4.8% (well under 40%).',
        result: 'Massive Win (+52.5M Value) · 40% Beli Rule Passed (4.8%)',
        takeaway: 'Adding Gravity stabilizes Beli requirements while barely affecting overall Mythical market trade balance.'
      }
    ];
  }

  // 4c. Blox Fruits Stat Calculator & Reset Planner
  if (id === 'blox-fruits-stat-calculator') {
    return [
      {
        title: 'Example 1: Max Level 2,600 Fruit Main Build (7,800 Points)',
        scenario: 'A max-level pirate allocates all 7,800 stat points into Melee, Defense, and Blox Fruit for maximum PvP survivability and fruit combo damage.',
        inputValues: { 'Player Level': '2,600 (7,800 Points)', 'Melee': '2,600', 'Defense': '2,600', 'Blox Fruit': '2,600' },
        calculation: 'HP = 100 + (2,600 × 5) = 13,100 HP. Energy = 100 + (2,600 × 5) = 13,100 Energy. Remaining points = 7,800 - 7,800 = 0.',
        result: '13,100 HP | 13,100 Energy | Max 2,600 Blox Fruit Damage',
        takeaway: 'Investing equally into Melee, Defense, and one primary offense stat maximizes damage without sacrificing health or stamina.'
      },
      {
        title: 'Example 2: Planning a Stat Reset — Plokster NPC vs Shop Refund',
        scenario: 'A Sword Main player wants to respec all 7,800 stat points into a Gun Main build after unlocking new Third Sea weapons.',
        inputValues: { 'Option A': 'Plokster NPC (Second Sea Cafe / Third Sea Floating Turtle)', 'Option B': 'In-Game Shop', 'Option C': 'Promo Codes' },
        calculation: 'Plokster charges 2,500 Fragments; Shop Stat Refund costs 75 Robux; active developer codes cost 0.',
        result: 'Best Free-to-Play Option: 2,500 Fragments at Plokster NPC (or 0 cost if a Stat Reset code is active)',
        takeaway: 'Keep at least 2,500 Fragments banked from Sea Events or Raids so you can switch between Fruit, Sword, and Gun builds anytime.'
      },
      {
        title: 'Example 3: Balanced 5-Stat Hybrid Split at Level 2,600',
        scenario: 'Testing a 5-way Hybrid Split distribution across all 5 attributes before locking in an experimental PvP loadout.',
        inputValues: { 'Total Pool': '7,800 Points', 'Attributes': '5 (Melee, Defense, Sword, Gun, Fruit)' },
        calculation: 'Per-Attribute Allocation = floor(7,800 / 5) = 1,560 points each. HP = 100 + (1,560 × 5) = 7,900 HP; Energy = 7,900.',
        result: '1,560 in all 5 stats | 7,900 HP | 7,900 Energy',
        takeaway: 'Hybrid splits spread damage thin—compare your 7,900 HP against a 13,100 HP Meta Main before entering competitive Bounty hunting.'
      }
    ];
  }

  // 4d. Roblox Group Payout & Studio Team Earnings Calculator
  if (id === 'roblox-group-payout-calculator') {
    return [
      {
        title: 'Example 1: Splitting Multi-Stream Studio Team Earnings (500,000 R$ Pool)',
        scenario: 'A Roblox development studio earns 250,000 R$ from Gamepasses (70% Net), 150,000 R$ from Dev Products, 30,000 R$ from Avatar Commissions, and 70,000 R$ from Premium Playtime Payouts.',
        inputValues: { 'Total Pool': '500,000 Net R$', 'Splits': '40% / 30% / 15% / 15%' },
        calculation: 'Lead Dev (40%) = 200,000 R$ ($760.00 DevEx USD); Lead Builder (30%) = 150,000 R$ ($570.00 USD); UI/VFX (15%) = 75,000 R$ ($285.00 USD); Studio Reserve (15%) = 75,000 R$ ($285.00 USD).',
        result: '500,000 Net R$ Distributed | $1,900.00 Total DevEx USD (0% extra group payout tax)',
        takeaway: 'Group payouts carry a 0% additional fee because the 30% Roblox marketplace cut was already taken when each stream was earned.'
      },
      {
        title: 'Example 2: Direct Group Funds Payout Split with 14-Day Eligibility Check',
        scenario: 'Distributing 100,000 R$ sitting in Group Funds across 3 equal collaborators (33% each) and checking remainder.',
        inputValues: { 'Group Funds Pool': '100,000 R$', '3 Members': '33% each (99% allocated)' },
        calculation: 'Per Member = floor(100,000 × 0.33) = 33,000 R$ ($125.40 DevEx USD — above 30k DevEx minimum). Remainder left in group = 1,000 R$.',
        result: '33,000 R$ ($125.40 USD) per member | 1,000 R$ unallocated remainder',
        takeaway: 'Remember that newly joined group members must wait 14 days before Roblox allows sending them group payouts.'
      }
    ];
  }

  // 4e. Blox Fruits Mastery Calculator
  if (id === 'blox-fruits-mastery-calculator') {
    return [
      {
        title: 'Example 1: Grinding Mastery 300 to 400 (Unlocking Phoenix Raid Host Requirement)',
        scenario: 'A player at Mastery 300 on Phoenix wants to reach Mastery 400 (required to host Phoenix raids) by defeating Cake Queen (~2,200,000 mastery XP per kill).',
        inputValues: { 'Current Mastery': '300', 'Target Mastery': '400', 'Farming Source': 'Cake Queen (~2,200,000 XP/kill)' },
        calculation: 'Summing ceil(L^2.26 + 69) from L = 300 through L = 399 yields 56,551,080 Mastery XP. At 1x (no gamepass): ceil(56,551,080 ÷ 2,200,000) = 26 kills. With 2x Mastery gamepass (4,400,000 XP/kill): ceil(56,551,080 ÷ 4,400,000) = 13 kills.',
        result: '56,551,080 XP Needed | 26 Cake Queen kills (1x) or 13 kills (2x Mastery)',
        takeaway: 'Remember that 2x EXP boosts do NOT affect mastery XP — only the 2x Mastery gamepass (and up to ×2.70 max with party hat + enchant) speeds up mastery.'
      },
      {
        title: 'Example 2: Full Mastery Grind from 0 to Max 600 Using Cocoa Warriors',
        scenario: 'Estimating cumulative mastery XP from 0 to max 600 and kills on Cocoa Warriors / Chocolate Bar Battlers (~100,000 mastery XP per kill).',
        inputValues: { 'Current Mastery': '0', 'Target Mastery': '600', 'Farming Source': 'Cocoa Warriors / Chocolate Bar Battlers (~100,000 XP/kill)' },
        calculation: 'Total cumulative XP from 0 to 600 ≈ 348.7 million XP (348,679,743 exact). At ~100,000 XP/kill without gamepass ≈ 3,487 kills; with 2x Mastery (~200,000 XP/kill) ≈ 1,744 kills.',
        result: 'Total XP (0 → 600) ≈ 348.7M XP | ~3,487 kills (1x) or ~1,744 kills (2x Mastery)',
        takeaway: 'Mastery scales steeply toward 600, and fishing rods are capped separately at 100 mastery.'
      }
    ];
  }

  // 4f. Blox Fruits Awakening Calculator
  if (id === 'blox-fruits-awakening-calculator') {
    return [
      {
        title: 'Example 1: Completing Dough Awakening After Unlocking Z and F',
        scenario: 'A player has already awakened Dough Z (500 fragments) and F (2,000 fragments) and wants to know how many fragments remain for X, C, Tap, and V.',
        inputValues: { 'Fruit': 'Dough (18,500 Total)', 'Already Awakened': 'Z (500) + F (2,000) = 2,500' },
        calculation: 'Remaining moves: X (3,000) + C (4,000) + Tap (4,000) + V (5,000) = 16,000 fragments still needed. Total = 2,500 + 16,000 = 18,500 (not 23,500 as some sites wrongly state).',
        result: '16,000 Fragments Still Needed (of 18,500 Total)',
        takeaway: 'Dough raids require an Advanced Microchip (1,000 fragments or a physical fruit worth $1,000,000+) and support up to 4 players per raid.'
      },
      {
        title: 'Example 2: Standard Raid Fruit (Buddha / Light / Magma) vs Quake vs Lightning',
        scenario: 'Comparing the fragment cost of a Standard-pattern raid fruit (14,500), Quake (4 moves, 17,000), and Lightning\'s separate Admin Panel upgrades.',
        inputValues: { 'Standard Raid Fruit': 'Z 500, F 2k, X 3k, C 4k, V 5k', 'Quake': 'Z 1k, X 3k, C 5k, V 8k', 'Lightning': 'Admin Panel (4 upgrades)' },
        calculation: 'Standard fruit = 14,500 fragments; Quake = 17,000 fragments; Lightning Admin Panel = 1,500 + 3,000 + 6,000 + 11,000 = 21,500 fragments (+ Volt Capsule ×4, Electric Wing ×13, Angel Wings ×3, and 500 mastery).',
        result: 'Standard = 14,500 f | Quake = 17,000 f | Lightning Admin Panel = 21,500 f',
        takeaway: 'Awakening all 11 raid fruits costs 172,800 fragments total, while Lightning (formerly Rumble) no longer awakens in raids.'
      }
    ];
  }

  // 4g. Blox Fruits Race V4 Progress Calculator
  if (id === 'blox-fruits-race-v4-calculator') {
    return [
      {
        title: 'Example 1: Finishing Trial 3 & Planning Trial 4 Awakening Purchases',
        scenario: 'A player has completed Trial 1 (1,000), Trial 2 (1,500), and all 3 Trial 3 purchases (2,000 + 2,250 + 2,500) at the Ancient One and wants to check the remaining Trial 4 cost.',
        inputValues: { 'Purchases Done': '5 / 10 (After Trial 3)', 'Trial 4 Purchases Left': '3,000 + 3,250 + 3,500 + 3,750 + 4,000' },
        calculation: 'Fragments Spent = 1,000 + 1,500 + 6,750 = 9,250 fragments (27 V4 activations completed: 3 + 5 + 4 + 5 + 10). Remaining Trial 4 = 17,500 fragments and 50 activations (8 + 9 + 10 + 11 + 12). Total per race = 26,750 fragments and 77 activations.',
        result: '9,250 Spent | 17,500 Fragments & 50 Activations Still Needed',
        takeaway: 'Trial 4 accounts for more than half of both the fragments (17,500 / 26,750) and the V4 activations (50 / 77) needed per race.'
      },
      {
        title: 'Example 2: Awakening All 7 Races (Human, Rabbit, Shark, Angel, Ghoul, Cyborg, Draco)',
        scenario: 'Budgeting total fragments across all 7 races in the Temple of Time.',
        inputValues: { 'Cost Per Race': '26,750 fragments (10 purchases)', 'Races': '7 races total' },
        calculation: 'Total across all 7 races = 26,750 × 7 = 187,250 fragments. Each race has 5 gears, finishes awakening in 4 trials, and unlocks the Ancient Clock for gear switching on a 5th trial.',
        result: '187,250 Total Fragments Across All 7 Races',
        takeaway: 'Knowing the 187,250 total lets you pair Trial completions with efficient 1,000-fragment raid runs.'
      }
    ];
  }

  // 4h. Blox Fruits Raid Rewards & Fragment Farming Calculator
  if (id === 'blox-fruits-raid-calculator') {
    return [
      {
        title: 'Example 1: Raid Fragment Rewards at 100s vs 200s Remaining',
        scenario: 'Comparing fragments earned when clearing a raid with 100 seconds remaining versus clearing rapidly with 200 seconds remaining.',
        inputValues: { 'Formula': 'min(1,000, 300 + 4.5 × seconds)', 'Run A': '100 seconds left', 'Run B': '200 seconds left' },
        calculation: 'Run A: 300 + (4.5 × 100) = 750 fragments. Run B: 300 + (4.5 × 200) = 1,200 → capped at 1,000 fragments (cap starts around 156+ seconds remaining).',
        result: '100s left = 750 fragments | 200s left = 1,000 fragments (cap)',
        takeaway: 'Any clear with 156+ seconds left earns the full 1,000-fragment cap, plus ~$62,000–$72,000 Beli from enemy drops depending on theme.'
      },
      {
        title: 'Example 2: Farming 14,500 Fragments for a Standard Awakening at 750/Raid',
        scenario: 'Calculating how many raids are required to reach a 14,500-fragment awakening target while averaging 100 seconds remaining (750 fragments per raid).',
        inputValues: { 'Fragment Target': '14,500', 'Avg. Speed': '100 seconds left (750 fragments/raid)' },
        calculation: 'Raids Needed = ceil(14,500 ÷ 750) = ceil(19.333) = 20 raids. Total earned = 20 × 750 = 15,000 fragments.',
        result: '20 Raids Needed (500 leftover fragments)',
        takeaway: 'Speeding up your clear to 156+ seconds left (1,000 fragments/raid) drops a 14,500-fragment grind from 20 raids down to 15.'
      }
    ];
  }

  // 4i. Blox Fruits Fighting Style Cost Calculator
  if (id === 'blox-fruits-fighting-style-calculator') {
    return [
      {
        title: 'Example 1: Full Chain From Nothing Owned to Godhuman',
        scenario: 'A player who owns none of the purchasable fighting styles plans the total currency needed to unlock every prerequisite style up to Godhuman.',
        inputValues: { 'Owned Styles': 'None', 'Target Style': 'Godhuman' },
        calculation: 'V1 Beli ($150,000 + $500,000 + $750,000 = $1,400,000) + Superhuman ($3,000,000) + Death Step ($2,500,000) + Sharkman Karate ($2,500,000) + Electric Claw ($3,000,000) + Dragon Talon ($3,000,000) + Godhuman ($5,000,000) = $20,400,000 Beli. Fragments: Dragon Breath (1,500) + five V2/Godhuman unlocks (5 × 5,000 = 25,000) = 26,500 fragments.',
        result: '$20,400,000 Beli + 26,500 Fragments',
        takeaway: 'In addition to currency, Godhuman requires 400 mastery on all 9 non-Combat/Sanguine styles plus 20 Fish Tail, 20 Magma Ore, 10 Mystic Droplet, and 10 Dragon Scale.'
      },
      {
        title: 'Example 2: Finishing Godhuman After Owning All V1 Styles & Superhuman',
        scenario: 'A player already owns Dark Step, Electric, Water Kung Fu, Dragon Breath, and Superhuman and wants to compute the remaining cost for the four V2 styles and Godhuman.',
        inputValues: { 'Owned': 'All 4 V1 Styles + Superhuman', 'Target Style': 'Godhuman' },
        calculation: 'Remaining Beli: Death Step ($2,500,000) + Sharkman Karate ($2,500,000) + Electric Claw ($3,000,000) + Dragon Talon ($3,000,000) + Godhuman ($5,000,000) = $16,000,000 Beli. Remaining Fragments: 5 × 5,000 = 25,000 fragments.',
        result: '$16,000,000 Beli + 25,000 Fragments Still Needed',
        takeaway: 'Every V2 style and Godhuman each cost 5,000 fragments, totaling 25,000 fragments once Dragon Breath is owned.'
      }
    ];
  }

  // 4j. Blox Fruits Gacha Cost Calculator
  if (id === 'blox-fruits-gacha-calculator') {
    return [
      {
        title: 'Example 1: Single Roll at Level 1,000 (Standard vs Premium ×0.8)',
        scenario: 'Comparing what Zioles charges for 1 random physical fruit roll at player level 1,000 with and without Premium/Plus.',
        inputValues: { 'Player Level': '1,000', 'Rolls': '1' },
        calculation: 'Standard = 25,000 + 150 × (1,000 − 1) = 25,000 + 149,850 = 174,850 Beli. With Premium (×0.8) = 174,850 × 0.8 = 139,880 Beli.',
        result: 'Standard: 174,850 Beli | Premium: 139,880 Beli',
        takeaway: 'Premium saves 34,970 Beli per roll at level 1,000; exact gacha odds are not officially published.'
      },
      {
        title: 'Example 2: Budgeting 5 Rolls at Level 2,600 (With 2-Hour Cooldown)',
        scenario: 'Planning Beli for 5 consecutive Zioles rolls at level 2,600 without Premium.',
        inputValues: { 'Player Level': '2,600', 'Premium': 'No', 'Rolls': '5' },
        calculation: 'Per Roll = 25,000 + 150 × (2,600 − 1) = 414,850 Beli. Five rolls = 5 × 414,850 = 2,074,250 Beli (with 2-hour cooldown between rolls).',
        result: '2,074,250 Beli Total (414,850 Beli per roll)',
        takeaway: 'Always confirm you are at least level 50 before visiting Zioles, and pace rolls around the 2-hour cooldown.'
      }
    ];
  }

  // 4k. Blox Fruits Fruit Spawn Timer
  if (id === 'blox-fruits-fruit-spawn-timer') {
    return [
      {
        title: 'Example 1: Tracking a Weekday Fruit Spawn & 20-Min Despawn Window',
        scenario: 'A fruit spawns on a Wednesday in Third Sea (34 spawn points) and the player taps "A Fruit Just Spawned" right away.',
        inputValues: { 'Schedule': 'Weekday (60 min)', 'Sea': 'Third Sea (34 spawn points)' },
        calculation: 'Next-spawn countdown starts at 60:00 while the current fruit despawn timer starts at 20:00. Once picked up ("I Picked One Up"), only the next-spawn timer continues toward 00:00.',
        result: 'Next Spawn in 60:00 | Uncollected Despawn in 20:00',
        takeaway: 'Act immediately when a spawn notification appears — uncollected fruits vanish after 20 minutes.'
      },
      {
        title: 'Example 2: Faster 45-Minute Weekend Spawn Cycle in Second Sea',
        scenario: 'Hunting natural spawns on a weekend in Second Sea (28 spawn points).',
        inputValues: { 'Schedule': 'Weekend (45 min)', 'Sea': 'Second Sea (28 spawn points)' },
        calculation: 'Weekend interval shortens the spawn countdown from 60:00 to 45:00 while keeping the uncollected despawn limit at 20:00.',
        result: 'Next Spawn in 45:00 | Despawn Limit Remains 20:00',
        takeaway: 'The Fruit Notifier gamepass costs 2,700 Robux, and the Fruit Dealer\'s stock rotates every 4 hours (00/04/08/12/16/20 UTC) on all servers.'
      }
    ];
  }

  // 4l. Roblox Username Generator
  if (id === 'roblox-username-generator') {
    return [
      {
        title: 'Example 1: Generating 12-Character Aesthetic Names With One Underscore',
        scenario: 'A player selects the Aesthetic style, sets the length slider to 12, toggles "Allow one underscore" ON, and leaves keyword empty.',
        inputValues: { 'Style': 'Aesthetic', 'Length': '12 characters', 'Underscore': 'Allowed (max 1, non-edge)' },
        calculation: 'Every candidate combines built-in Aesthetic words, ensures 3–20 characters, uses only letters/numbers plus at most one middle underscore (never position 0 or 11), and strips all other symbols.',
        result: '20 Roblox-valid 12-character username ideas ready to copy',
        takeaway: 'Availability is not checked — try the name in Roblox to see if it is free.'
      },
      {
        title: 'Example 2: Compact 5-Character OG/Short Keyword Mix Without Underscores',
        scenario: 'A user enters the keyword "Vex", chooses OG/Short style, sets length to 5, and turns "Allow one underscore" OFF.',
        inputValues: { 'Keyword': 'Vex', 'Style': 'OG/Short', 'Length': '5 characters', 'Underscore': 'OFF' },
        calculation: 'Sanitizes keyword to alphanumeric ("Vex"), appends 2-character short tags to meet length 5, and produces 20 distinct letter-and-number names.',
        result: '20 compact 5-character alphanumeric ideas',
        takeaway: 'Keep names between 3 and 20 characters and never place underscores at the start or end.'
      }
    ];
  }

  // 4m. Roblox Display Name & Bio Font Generator
  if (id === 'roblox-font-generator') {
    return [
      {
        title: 'Example 1: Converting "Shadow Knight" Into Bold, Script & Bubble Styles',
        scenario: 'A player customizes their Roblox Display Name with stylized Unicode lettering.',
        inputValues: { 'Input Text': 'Shadow Knight' },
        calculation: 'Client-side mapper converts every letter into Bold (𝐒𝐡𝐚𝐝𝐨𝐰 𝐊𝐧𝐢𝐠𝐡𝐭), Script (𝒮𝒽𝒶𝒹ℴ𝓌 𝒦𝓃𝒾ℊ𝒽𝓉), and Bubble (Ⓢⓗⓐⓓⓞⓦ Ⓚⓝⓘⓖⓗⓣ) while keeping the space unchanged.',
        result: '11 copy-ready stylized variants generated locally',
        takeaway: 'These styled fonts are for display names and bios; regular usernames only allow letters, numbers and one underscore.'
      },
      {
        title: 'Example 2: Preserving Unmapped Symbols & Numbers in Small Caps',
        scenario: 'Converting a Roblox profile bio snippet containing symbols like "Builder | 2026!" using Small Caps.',
        inputValues: { 'Input Text': 'Builder | 2026!' },
        calculation: 'Lowercase letters map to Unicode Small Caps (ʙᴜɪʟᴅᴇʀ) while "B", spaces, "|", "2026", and "!" remain unchanged where no Small Caps glyph exists.',
        result: 'Bᴜɪʟᴅᴇʀ | 2026! copied cleanly to clipboard',
        takeaway: 'Characters a style cannot map stay unchanged so your bio never displays broken boxes.'
      }
    ];
  }

  // 4n. Roblox UGC Creator Royalty Calculator
  if (id === 'roblox-ugc-calculator') {
    return [
      {
        title: 'Example 1: 100 Robux UGC Item Sold in Marketplace vs Your Own Experience',
        scenario: 'Comparing what an item creator earns on 1 sale of a 100 Robux UGC accessory in the Avatar Shop Marketplace versus inside their own experience.',
        inputValues: { 'Item Price': '100 Robux', 'Sales Quantity': '1 sale' },
        calculation: 'Marketplace (base 30%): 100 × 30% = 30 Robux. Own Experience (30% creator + 40% experience owner): 100 × 70% = 70 Robux.',
        result: 'Marketplace: 30 Robux | Own Experience: 70 Robux',
        takeaway: 'Selling your own UGC items inside your own game more than doubles your payout per sale (from 30% to 70%), subject to the 30-day escrow hold.'
      },
      {
        title: 'Example 2: Selling 1,000 Units at 100 Robux Inside Your Own Experience (+ DevEx Estimate)',
        scenario: 'Budgeting total creator royalties and estimated DevEx USD payout for 1,000 sales of a 100 Robux item sold in your own game.',
        inputValues: { 'Item Price': '100 Robux', 'Sales': '1,000', 'Location': 'Own Experience (70%)' },
        calculation: 'Creator Earnings = 70 × 1,000 = 70,000 Robux (held in 30-day escrow). Estimated DevEx USD = 70,000 × $0.0038 = $266.00 USD estimate (above 30,000 Robux DevEx minimum).',
        result: '70,000 Robux | ~$266.00 USD (Estimate Only)',
        takeaway: 'DevEx USD outputs are estimates only and require full DevEx eligibility plus at least 30,000 Earned Robux.'
      }
    ];
  }

  // 4o. Roblox Game Revenue Estimator
  if (id === 'roblox-game-revenue-estimator') {
    return [
      {
        title: 'Example 1: Estimating Revenue at 10,000 Visits/Day (1% Buyers, 100 R$ Avg)',
        scenario: 'Projecting daily and 30-day gamepass/dev-product revenue estimates for an experience averaging 10,000 daily visits.',
        inputValues: { 'Visits/Day': '10,000', 'Buyers %': '1%', 'Avg Spend': '100 Robux' },
        calculation: 'Buyers/Day Estimate = 10,000 × 1% = 100 buyers. Gross Robux/Day Estimate = 100 × 100 = 10,000 R$. Creator 70% Share/Day Estimate = 10,000 × 0.70 = 7,000 R$/day (210,000 R$ per 30 days; DevEx estimate ~$26.60/day or ~$798.00 per 30 days).',
        result: 'Estimated Gross: 10,000 R$/day | Estimated 70% Share: 7,000 R$/day (210,000 R$/30 days)',
        takeaway: 'All outputs are estimates (real earnings vary), and DevEx payouts at $0.0038/Robux require DevEx eligibility plus the 30,000 Robux minimum.'
      },
      {
        title: 'Example 2: Checking the 30,000 Robux DevEx Threshold at 5,000 Visits/Day',
        scenario: 'Estimating whether a smaller game averaging 5,000 visits/day, 0.5% buyer conversion, and 80 R$ average spend clears the 30,000 Robux DevEx minimum over 30 days.',
        inputValues: { 'Visits/Day': '5,000', 'Buyers %': '0.5%', 'Avg Spend': '80 Robux' },
        calculation: 'Buyers/Day Estimate = 25. Gross Estimate = 25 × 80 = 2,000 R$/day. 70% Share Estimate = 1,400 R$/day × 30 = 42,000 Robux over 30 days (~$159.60 DevEx USD estimate).',
        result: 'Estimated 42,000 R$ / 30 Days (~$159.60 USD Estimate)',
        takeaway: 'Every result is an estimate — monitor live Creator Hub analytics because real conversion and pricing vary.'
      }
    ];
  }

  // 4p. Roblox Shirt & Pants Template Maker
  if (id === 'roblox-shirt-template-maker') {
    return [
      {
        title: 'Example 1: Exporting a Classic Shirt Template at Official 585 × 559 px',
        scenario: 'A designer uploads a jacket texture, selects Classic Shirt mode, aligns the front graphic over the Front torso region guide, and exports.',
        inputValues: { 'Mode': 'Classic Shirt', 'Canvas Size': '585 × 559 px', 'Guide Labels in PNG': 'OFF' },
        calculation: 'Local HTML5 Canvas composites the positioned graphic onto an exact 585 × 559 px PNG with semi-transparent Front, Back, Top, Bottom, and Side guides toggled off for upload.',
        result: 'Upload-ready 585 × 559 px Classic Shirt PNG',
        takeaway: 'Always verify the exported PNG measures exactly 585 × 559 pixels before submitting to Roblox.'
      },
      {
        title: 'Example 2: Mapping Fabric to Classic Pants Regions (Same 585 × 559 px Canvas)',
        scenario: 'Switching to Classic Pants keeps the exact 585 × 559 pixel template dimensions while relabeling limb guides to pants regions.',
        inputValues: { 'Mode': 'Classic Pants', 'Clip to Guides': 'ON', 'Dimensions': '585 × 559 px' },
        calculation: 'Canvas clips the scaled texture cleanly inside the Front, Back, Top, Bottom, and Side clothing template blocks on the 585 × 559 layout.',
        result: 'Clean 585 × 559 px Classic Pants PNG',
        takeaway: 'Everything processes locally in your browser — your artwork is never uploaded to any server.'
      }
    ];
  }

  // 4p-2. Roblox Shirt & Pants Template Maker (Full UV Paint + Panel Logo Studio)
  if (id === 'roblox-shirt-pants-template-maker') {
    return [
      {
        title: 'Example 1: Painting a Custom Hoodie & Stamping a Chest Logo on Torso Front',
        scenario: 'A creator paints hoodie fabric across Torso (231, 74, 128×128) and Arms, then places a custom emblem solely onto the Torso Front panel.',
        inputValues: { 'Mode': 'Shirt (Torso + Arms)', 'Target Panel': 'Torso — Front (128×128)', 'Export': '585 × 559 px PNG' },
        calculation: 'Brush strokes and Fill Bucket recolor the UV panels locally, the uploaded emblem clips cleanly inside the 128×128 Torso Front rectangle, and the Front/Back blocky preview updates in real time.',
        result: 'Upload-ready 585 × 559 px Classic Shirt PNG with crisp chest artwork',
        takeaway: 'Test your exported PNG free inside Roblox Studio on an R6/R15 dummy before paying the 80 Robux upload fee on Creator Dashboard.'
      },
      {
        title: 'Example 2: Designing Classic Pants with Waistband & Leg Trim',
        scenario: 'Switching to Pants highlights the lower torso waist band plus both legs so belt loops align smoothly into the upper leg UV panels.',
        inputValues: { 'Mode': 'Pants (Waist + Legs)', 'Canvas Bounds': '585 × 559 px (18 Faces)', 'Publishing Rules': '80 R$ upload + 10 R$ advance' },
        calculation: 'Waist artwork sits in the lower half of Torso Front/Back/Left/Right and Torso Down while leg panels wrap both legs; exporting writes a clean 585 × 559 PNG without guide outlines.',
        result: 'Ready-to-test 585 × 559 px Classic Pants PNG',
        takeaway: 'Selling classic clothing on Roblox Marketplace requires ID verification (or linked parent account), 2-step verification, and Plus/Premium.'
      }
    ];
  }

  // 4p-3. Roblox Classic T-Shirt Maker (512x512 Front Graphic & Safe Area)
  if (id === 'roblox-classic-t-shirt-maker') {
    return [
      {
        title: 'Example 1: Fitting a Transparent Logo Inside the Front Torso Safe Area',
        scenario: 'A creator uploads a 1024×768 clan badge PNG with alpha transparency, clicks Fit Safe Box, and exports with Transparent PNG background.',
        inputValues: { 'Scale': '75% (Fit Safe Box)', 'Background Fill': 'Transparent Alpha', 'Output': '512 × 512 px PNG' },
        calculation: 'Scaling to 75% fits the longest edge inside the centered 384 × 384 safe box with 64 px outer margins so torso bevels never cut off the crest edges.',
        result: 'Clean 512 × 512 px transparent Classic T-Shirt PNG (guide lines excluded)',
        takeaway: 'Keep all essential lettering and emblems inside the cyan safe-area box before uploading to Roblox Creator Dashboard.'
      },
      {
        title: 'Example 2: Adding a Solid Shirt Backdrop Behind a Cropped Icon',
        scenario: 'A creator drops a sticker with uneven edges, toggles Solid Fill (#1e293b Charcoal), adjusts Y offset to +12 px for chest placement, and checks the avatar preview.',
        inputValues: { 'Background Fill': 'Solid (#1e293b)', 'Offset': 'X: 0 px, Y: +12 px', 'Output': '512 × 512 px PNG' },
        calculation: 'Solid #1e293b fills the full 512 × 512 canvas behind the scaled sticker while the avatar preview checks chest alignment over a matching torso shirt.',
        result: 'Cohesive 512 × 512 px graphic tee ready for Roblox Studio or Creator Dashboard',
        takeaway: 'If you need sleeves, collar seams, or back artwork wrapped around the torso, switch to the 585 × 559 Roblox Shirt & Pants Template Maker.'
      }
    ];
  }

  // 4q. Roblox Game Icon & Thumbnail Resizer
  if (id === 'roblox-thumbnail-resizer') {
    return [
      {
        title: 'Example 1: Cropping a Square 512 × 512 px Experience Icon',
        scenario: 'A developer uploads a wide render, picks the Icon (512×512) preset, zooms to 120%, and checks the Roblox home grid mock.',
        inputValues: { 'Preset': 'Experience Icon (1:1)', 'Target Resolution': '512 × 512 px', 'Format': 'PNG' },
        calculation: 'Canvas scales the cover image to fill 512 × 512 px cleanly, renders a live discovery tile preview, and exports an exact 512 × 512 PNG.',
        result: 'Exact 512 × 512 px Square Experience Icon',
        takeaway: 'Roblox Creator Hub requires square experience icons to be at least 512 × 512 px.'
      },
      {
        title: 'Example 2: Exporting a 1920 × 1080 px (16:9) Game Thumbnail',
        scenario: 'Preparing one of up to 10 experience gallery images/videos in ideal 16:9 HD format.',
        inputValues: { 'Preset': 'Experience Thumbnail (16:9)', 'Target Resolution': '1920 × 1080 px', 'Format': 'JPG' },
        calculation: 'Canvas crops the positioned frame to 1920 × 1080 px (16:9) locally in the browser and downloads a compressed JPG.',
        result: 'Exact 1920 × 1080 px (16:9) Experience Thumbnail',
        takeaway: 'Use up to 10 images/videos per experience gallery at 1920 × 1080 px for sharp widescreen presentation.'
      }
    ];
  }

  // 4q-2. Perler Bead Pattern Maker
  if (id === 'perler-bead-pattern-maker') {
    return [
      {
        title: 'Example 1: Single 1×1 Square Pegboard (29×29) Sprite in Perler Beads',
        scenario: 'A crafter uploads a clean game sprite, chooses Perler palette on a 1×1 pegboard with dithering OFF, and inspects the counted shopping list.',
        inputValues: { 'Brand': 'Perler (P-codes)', 'Pegboards': '1×1 (29×29)', 'Dithering': 'OFF' },
        calculation: 'Total grid cells = 29 × 29 = 841 beads. Perceptual Lab matching maps every pixel cleanly to solid Perler colours (e.g. P01 White, P05 Red, P18 Black), and the shopping list sums to 841.',
        result: '841-bead pattern + printable PNG & PDF shopping list',
        takeaway: 'Add a ~10% spare margin per colour before ordering bags so dropped or cracked beads never stall a build.'
      },
      {
        title: 'Example 2: Multi-Board 2×2 Photo Portrait (58×58) in Artkal with Dithering',
        scenario: 'Converting a detailed portrait across 4 interlocking pegboards (2×2 = 58×58) using Artkal S-series beads with Floyd–Steinberg dithering ON.',
        inputValues: { 'Brand': 'Artkal (S-codes)', 'Pegboards': '2×2 (58×58 = 4 boards)', 'Dithering': 'ON' },
        calculation: 'Total grid cells = 58 × 58 = 3,364 beads. Floyd–Steinberg error diffusion blends facial highlights across Artkal S01, S24 Skin, S90 Apricot, and S22 Caramel while cyan seam lines mark the 4 pegboard quadrants.',
        result: '3,364-bead multi-page PDF with quadrant seams and numbered legend',
        takeaway: 'Keep Number Key ON for multi-board portraits so closely shaded skin tones stay easy to distinguish under room lighting.'
      }
    ];
  }

  // 4q-3. Cross Stitch Pattern Maker
  if (id === 'cross-stitch-pattern-maker') {
    return [
      {
        title: 'Example 1: 70-Stitch Floral Motif on 14-Count Aida (16 DMC Colours)',
        scenario: 'A stitcher uploads a botanical graphic at 70 stitches wide (70×70 = 4,900 stitches) capped at 16 DMC colours with dithering OFF.',
        inputValues: { 'Chart Grid': '70 × 70 stitches', 'Max DMC Colours': '16', 'Fabric Count': '14-count Aida' },
        calculation: 'Finished size = 70 ÷ 14 = 5.0" × 5.0" (12.7 × 12.7 cm). Dominant background DMC Blanc / B5200 stitches (~2,100) require 2 skeins (`ceil(2100/1500)`), while 15 motif shades each need 1 skein; all 4,900 stitches sum cleanly.',
        result: '5.0" × 5.0" counted symbol chart with 16 unique symbols + printable PDF',
        takeaway: 'Add 2–3 inches of blank Aida around all four sides before cutting your fabric for a hoop or frame.'
      },
      {
        title: 'Example 2: Detailed 120-Stitch Landscape on 18-Count Aida (36 DMC Colours + Dithering)',
        scenario: 'Converting a scenic photo at 120 × 90 stitches with 36 DMC shades and Floyd–Steinberg dithering ON for smooth sky gradients.',
        inputValues: { 'Chart Grid': '120 × 90 stitches (10,800 total)', 'Max DMC Colours': '36', 'Fabric Count': '18-count Aida' },
        calculation: 'Finished size on 18-ct Aida = 120 ÷ 18 = 6.7" wide × 90 ÷ 18 = 5.0" tall. All 10,800 stitches assign 1:1 to 36 distinct symbols and DMC numbers (such as 336 Navy, 519 Sky Blue, 3346 Hunter Green).',
        result: '6.7" × 5.0" high-detail chart + multi-page PDF symbol legend & thread list',
        takeaway: 'Remember that full cross-stitches only are charted—add manual backstitching afterward if crisp text or sharp outlines are desired.'
      }
    ];
  }

  // 4q-4. Gaming Clan/Guild Logo Maker
  if (id === 'gaming-clan-logo-maker') {
    return [
      {
        title: 'Example 1: Competitive Discord & YouTube Crest (Transparent 1024×1024 PNG)',
        scenario: 'A team leader selects the Winged Crest frame, Wolf mascot at 105% scale, Cyber Violet colours, and exports a transparent PNG for Discord banners and YouTube thumbnails.',
        inputValues: { 'Frame & Icon': 'Winged Crest + Wolf (105%)', 'Text & Font': 'APEX VANGUARD (Arena Condensed)', 'Background': 'Transparent Alpha' },
        calculation: 'Canvas renders 5 layered geometric paths mathematically at 1024×1024 px with bold 14% dark text stroke around the clan ribbon and clean alpha transparency outside the shield contour.',
        result: '1024×1024 Transparent PNG ready for overlays, banners, and transparent watermarks',
        takeaway: 'Keep transparent exports handy for video thumbnails and stream alerts while exporting a matching solid dark PNG for round profile avatars.'
      },
      {
        title: 'Example 2: Circular Avatar Badge for Guild WhatsApp & Team Profiles',
        scenario: 'Customizing an Octagon Arena shield with the Crown icon, Crimson Fury palette, and a solid #12080a background for sharp round-crop visibility.',
        inputValues: { 'Frame & Icon': 'Octagon + Crown (100%)', 'Text & Tagline': 'IRON CROWN · EST. 2026', 'Background': 'Solid #12080a' },
        calculation: 'Circular avatar check verifies the outer rim sits comfortably inside the round profile safe ring while high-contrast #fef2f2 lettering remains readable down to 64×64 px.',
        result: '1024×1024 Solid-BG PNG calibrated for Discord, WhatsApp, Steam, and YouTube icons',
        takeaway: 'Shorter 1–2 word guild names scale larger inside the slanted banner ribbon for unmistakable small-screen legibility.'
      }
    ];
  }

  // Dota 2 MMR & Rank Calculator
  if (id === 'dota2-mmr-rank-calculator') {
    return [
      {
        title: 'Example 1: Climbing from Crusader 5 (2,250 MMR) to Archon 1 (2,310 MMR) at 56% Win Rate',
        scenario: 'A core player calibrates at 2,250 MMR (Crusader 5, 48% progress to Archon) and forecasts the climb to Archon 1 (2,310 MMR) with a steady 56% ranked win rate at ±25 MMR per match.',
        inputValues: { 'Current MMR': '2,250 MMR (Crusader 5)', 'Target Goal': '2,310 MMR (Archon 1)', 'Win Rate': '56%', 'Solo Delta': '±25 MMR' },
        calculation: 'Net MMR/game = 25 × (2 × 0.56 - 1) = +3.0 MMR. Gap = 60 MMR. Net unanswered wins needed = ceil(60 / 25) = 3 wins. Total matches = ceil(60 / 3.0) = 20 games (11 wins, 9 losses). Total playtime at ~38 min/game = 12.7 hours.',
        result: '20 matches (11W–9L) · ~12.7 hours of ranked play to reach Archon 1',
        takeaway: 'A modest 56% win rate achieves a +3.0 net MMR per match, promoting you within 20 ranked games.'
      },
      {
        title: 'Example 2: Legend 5 to Ancient 1 (3,696 to 3,850 MMR) at 60% Ranked Win Rate',
        scenario: 'An offlaner climbing from 3,696 MMR (Legend 5) into Ancient 1 (3,850 MMR) maintains an aggressive 60% win rate on a refined 3-hero comfort pool.',
        inputValues: { 'Current MMR': '3,696 MMR (Legend 5)', 'Target Goal': '3,850 MMR (Ancient 1)', 'Win Rate': '60%', 'Solo Delta': '±25 MMR' },
        calculation: 'Net MMR/game = 25 × (2 × 0.60 - 1) = +5.0 MMR. Gap = 154 MMR (1 full star bracket). Net wins = ceil(154 / 25) = 7 wins. Total matches = ceil(154 / 5.0) = 31 games (19 wins, 12 losses). Estimated playtime = 31 × 38 min = ~19.6 hours.',
        result: '31 matches (19W–12L) · ~19.6 hours to hit Ancient 1 (top 8.9% globally)',
        takeaway: 'A 60% win rate yields +5.0 net MMR per game, cutting the games required for a full medal division down to ~31 matches.'
      }
    ];
  }

  // Dota 2 Hero Counter Picker
  if (id === 'dota2-hero-counter-picker') {
    return [
      {
        title: 'Example 1: Countering an Illusion Swarm Lineup (Phantom Lancer + Chaos Knight)',
        scenario: 'The enemy team drafts Phantom Lancer as safe-lane carry and Chaos Knight as mid. The drafter enters both heroes into the picker to identify optimal offlane and carry counter-picks.',
        inputValues: { 'Enemy 1': 'Phantom Lancer (Carry)', 'Enemy 2': 'Chaos Knight (Carry/Mid)', 'Draft Slots': '2 Selected' },
        calculation: 'Earthshaker receives +8.0 pts (Echo Slam releases quadratic echo waves off every illusion, hard countering both). Sven receives +8.0 pts (God\'s Strength + Great Cleave wipes illusion swarms in 2 hits). Medusa receives +8.0 pts (Stone Gaze instantly destroys Phantasm illusions and petrifies PL swarms).',
        result: 'Top Recommendations: Earthshaker (Offlane/Support), Sven (Carry), Medusa (Carry)',
        takeaway: 'Illusion swarms are countered by quadratic AoE damage and Cleave mechanics that turn high unit counts into immense self-damage.'
      },
      {
        title: 'Example 2: Countering Heavy Sustain & Passive Evasion (Huskar + Bristleback + PA)',
        scenario: 'Facing a high-sustain, passive-heavy enemy draft consisting of Huskar, Bristleback, and Phantom Assassin across their core roles.',
        inputValues: { 'Enemy 1': 'Huskar (Mid)', 'Enemy 2': 'Bristleback (Offlane)', 'Enemy 3': 'Phantom Assassin (Carry)' },
        calculation: 'Viper receives +12.0 pts with a triple hard-counter: Nethertoxin Break turns off Berserker\'s Blood (Huskar), Bristleback & Warpath (Bristleback), and Blur evasion & Coup de Grace crits (PA). Ancient Apparition scores +7.0 pts (Ice Blast completely negates Huskar and Bristleback healing). Axe scores +6.5 pts (Call pierces BKB + Counter Helix pure damage ignores PA evasion).',
        result: 'Top Recommendations: Viper (Mid/Offlane), Ancient Apparition (Support), Axe (Offlane)',
        takeaway: 'Mechanical counters like Break and 100% healing negation completely neutralize enemy passive scaling and high health sustain.'
      }
    ];
  }

  // Dota 2 Captain's Mode Draft Simulator
  if (id === 'dota2-draft-simulator') {
    return [
      {
        title: 'Example 1: First-Pick Radiant Draft (Securing Premier Meta Core + Teamfight Initiation)',
        scenario: 'Drafting as Radiant with First Pick advantage, banning out early hard-disables and building a cohesive 5v5 team around high teamfight initiation.',
        inputValues: { 'Faction': 'Radiant (1st Pick)', 'Phase 1 Bans': 'Enigma, Doom, Viper, Earthshaker', 'Phase 1 Pick': 'Faceless Void (Carry)' },
        calculation: 'Radiant claims priority pick Faceless Void. In Phase 2, Radiant adds Invoker (Cataclysm Chrono combo) and Tidehunter (Ravage initiation), reaching 85/100 teamfight initiation and 90/100 crowd control.',
        result: 'Draft Edge: Radiant (+6.5 net counter advantage) with a Mid-to-Late Game Timing power spike',
        takeaway: 'First-pick Radiant guarantees securing premier meta anchors while crafting devastating teamfight synergy combos.'
      },
      {
        title: 'Example 2: Second-Pick Dire Draft (Exploiting Double-Pick & Phase 3 Last-Pick Core)',
        scenario: 'Drafting as Dire to leverage the simultaneous 2nd & 3rd picks in Phase 1 and the uncounterable 24th final pick in Phase 3 against an enemy magic draft.',
        inputValues: { 'Faction': 'Dire (2nd Pick)', 'Phase 1 Double-Pick': 'Crystal Maiden + Centaur Warrunner', 'Phase 3 Last Pick': 'Anti-Mage' },
        calculation: 'Radiant commits to Medusa and Zeus in Phase 2. Dire exploits the Phase 3 final counter-pick with Anti-Mage, completely neutralizing Medusa\'s Mana Shield and Zeus\'s high-mana pool with Mana Void (+10.5 matchup score).',
        result: 'Draft Edge: Dire (+8.0 net advantage) with 95/100 Physical DPS and Late-Game Hypercarry advantage',
        takeaway: 'Second-pick Dire yields immense strategic value when holding the final core pick to execute a devastating mechanical counter.'
      }
    ];
  }

  // Dota 2 Item Build Planner
  if (id === 'dota2-item-build-planner') {
    return [
      {
        title: 'Example 1: Level 20 Carry Farming Loadout (Juggernaut at 620 GPM)',
        scenario: 'Planning a standard Battle Fury + Manta + BKB core transition into Butterfly and Satanic for a Level 20 Juggernaut averaging 620 GPM.',
        inputValues: { 'Hero & Level': 'Juggernaut (Lvl 20)', 'Early Items (Sold later)': 'Quelling Blade (100g) + Magic Wand (450g)', 'Active 6-Slot Core': 'Power Treads, Battle Fury, Manta Style, BKB, Butterfly, Satanic', 'Target Pace': '620 GPM' },
        calculation: 'Total Gold Spent = 100 + 450 + 1,400 + 4,100 + 4,650 + 4,050 + 5,450 + 5,050 = 25,250g. Active Loadout Value = 24,700g. Power Treads + Battle Fury completes around 8:58 (6,050g - 600g ÷ 620 GPM). Combined Level 20 + Item stats deliver ~3,040 HP, 34+ Armor (~9,200 Phys EHP), 330+ Attack Damage, and 35% Evasion.',
        result: '25,250g Total Build · 8:58 Battle Fury ETA · ~9,200 Physical EHP',
        takeaway: 'Toggling early lane items to Sold gives accurate 6-slot late-game combat stats while tracking true cumulative gold timing.'
      },
      {
        title: 'Example 2: Level 18 Offlane Blink Initiator (Axe at 490 GPM)',
        scenario: 'Evaluating an Axe initiation timing with Phase Boots, Blink Dagger, Blade Mail, Black King Bar, Aghanim\'s Shard, and Shiva\'s Guard.',
        inputValues: { 'Hero & Level': 'Axe (Lvl 18)', 'Early Item (Sold)': 'Bracer (505g)', 'Core Timeline': 'Phase Boots (1,500g) → Blink (2,250g) → Blade Mail (2,100g) → BKB (4,050g) → Shard (1,400g) → Shiva\'s (5,175g)' },
        calculation: 'Blink Dagger completion hits at 4,255g cumulative cost (~7:27 at 490 GPM after 600 starting gold). Adding Blade Mail (+7 Armor), Phase Boots (+4 Armor), and Shiva\'s Guard (+15 Armor) pushes Armor above 35 (~68% physical reduction), scaling effective physical HP well past 9,000 EHP.',
        result: '16,980g Total Build · 7:27 Blink Timing · 35+ Armor & High Phys EHP',
        takeaway: 'Prioritizing Blink Dagger + Blade Mail before heavy 5,000g luxury armor maximizes mid-game Berserker\'s Call kill pressure.'
      }
    ];
  }

  // 4q5. Dota 2 Damage & Armor Calculator
  if (id === 'dota2-damage-calculator') {
    return [
      {
        title: 'Example 1: Carry Physical Burst vs Armored Offlaner (Desolator + AC vs Shiva\'s Guard)',
        scenario: 'Evaluating 280 raw physical attack damage against a 2,400 HP defender with 12 base armor before and after equipping Desolator (-6 armor), Assault Cuirass (-5 armor), and Shiva\'s Guard (+15 armor).',
        inputValues: { 'Raw Attack': '280 Physical', 'Defender Base': '2,400 HP · 12 Armor', 'Attacker Items': 'Desolator (-6) + Assault Cuirass (-5)', 'Defender Item': 'Shiva\'s Guard (+15 Armor)' },
        calculation: 'Without Items: 12 Armor reduces physical damage by 41.9% (162.8 damage per hit; 4,128 Physical EHP; 15 hits to kill). With Items: Net Armor = 12 + 15 − 11 = 16 Armor (49.0% reduction → 142.9 damage per hit; 4,704 Physical EHP; 17 hits to kill).',
        result: 'Without Items: 162.8 dmg (15 hits) | With Items: 142.9 dmg (17 hits)',
        takeaway: 'Every +1 Armor adds exactly +6% base HP to Effective Physical HP, while armor shred directly strips that linear EHP gain.'
      },
      {
        title: 'Example 2: Mid Magic Nuke vs Multiplicative Magic Resistance (Kaya vs Eternal Shroud)',
        scenario: 'Measuring an 850-damage magic nuke against a 2,000 HP target with 25% base magic resistance when comparing no items against Kaya (+10% Spell Amp) vs Eternal Shroud (+25% Magic Res).',
        inputValues: { 'Raw Spell Damage': '850 Magic', 'Defender Base': '2,000 HP · 25% Magic Res', 'Attacker Item': 'Kaya (+10% Spell Amp)', 'Defender Item': 'Eternal Shroud (+25% Magic Res)' },
        calculation: 'Without Items: 850 × (1 − 0.25) = 637.5 magic damage (2,667 Magic EHP; 4 casts to kill). With Items: Amplified spell = 850 × 1.10 = 935 raw; Defender Magic Res = 1 − (0.75 × 0.75) = 43.75%; Post-mitigation = 935 × 0.5625 = 525.9 damage (3,556 Magic EHP; 4 casts).',
        result: 'Without Items: 637.5 dmg | With Items: 525.9 dmg (43.8% Magic Res)',
        takeaway: 'Magic resistance stacks multiplicatively rather than additively—two 25% resistance layers yield 43.75%, not 50%.'
      }
    ];
  }

  // 4q6. Dota 2 Attribute & Derived Stats Calculator
  if (id === 'dota2-attribute-stats-calculator') {
    return [
      {
        title: 'Example 1: Strength Core Scaling to Level 25 with Heart & Power Treads (Axe)',
        scenario: 'Calculating total Health, HP regen, Armor, and Attack Damage for a Level 25 Axe with Power Treads (+10 STR) and Heart of Tarrasque (+40 STR, +250 HP).',
        inputValues: { 'Hero': 'Axe (Level 25)', 'Base & Growth': '25 Base STR + (24 × 2.8 STR/lvl) = 92.2 Natural STR', 'Equipped Items': 'Power Treads (+10 STR) + Heart of Tarrasque (+40 STR, +250 HP)', 'Primary Attribute': 'Strength' },
        calculation: 'Total Strength = 92.2 + 50 = 142.2 STR. Max HP = 120 (base) + (142.2 × 22) + 250 (Heart flat) = 3,500 HP. HP Regen = 2.5 (base) + (142.2 × 0.1) = +16.72 HP/s. Base Armor + Agility Armor (68 AGI ÷ 6 = 11.3) = 10.3 Armor (38.2% phys reduction, ~5,660 Phys EHP). Primary Damage from STR = +142 Attack Damage.',
        result: '142 STR · 3,500 Max HP · +16.7 HP/s regen · ~5,660 Physical EHP · +142 Attack Damage',
        takeaway: 'Each +1 Strength yields +22 Max HP and +0.1 HP/s regen, plus +1 full Attack Damage for Strength-primary heroes.'
      },
      {
        title: 'Example 2: Universal Hero Stat Conversion with Eye of Skadi (Abaddon)',
        scenario: 'Comparing how an all-stats item like Eye of Skadi (+22 STR, +22 AGI, +22 INT) benefits a Universal hero versus a traditional single-attribute core.',
        inputValues: { 'Hero': 'Abaddon (Universal)', 'Item': 'Eye of Skadi (+22 all stats, +220 HP, +220 Mana)', 'Total Added Attributes': '66 stats (22 STR + 22 AGI + 22 INT)' },
        calculation: 'Universal Damage = 66 total stats × 0.7 = +46.2 Attack Damage. Health bonus = (22 × 22) + 220 = +704 HP. Mana bonus = (22 × 12) + 220 = +484 Mana. Armor bonus = 22 ÷ 6 = +3.67 Armor. Attack Speed = +22 AS. Magic Resistance bonus = +2.2%.',
        result: '+46.2 Attack Damage · +704 HP · +484 Mana · +3.67 Armor · +22 Attack Speed',
        takeaway: 'Universal heroes convert every attribute point into +0.7 Attack Damage, making all-stat items 40% more offensive than on single-stat heroes while preserving full defensive scaling.'
      }
    ];
  }

  // 4q7. Dota 2 Roshan & Aegis Timer
  if (id === 'dota2-roshan-timer') {
    return [
      {
        title: 'Example 1: First Roshan Slain at 22:15 (Aegis Expiry & 8–11 Min Window)',
        scenario: 'Your carry kills the 1st Roshan at match clock 22:15 and picks up the Aegis of the Immortal immediately.',
        inputValues: { 'Roshan Death Clock': '22:15', 'Kill Number': '1st Roshan', 'Drops': 'Aegis of the Immortal' },
        calculation: 'Aegis Expiry = 22:15 + 5:00 = 27:15 match time. Minimum Respawn Window Opens = 22:15 + 8:00 = 30:15 (Daytime → Radiant Bottom-Right Pit). Latest Guaranteed Respawn = 22:15 + 11:00 = 33:15.',
        result: '27:15 aegis | 30:15 - 33:15 rosh',
        takeaway: 'Force high-ground or outer tower sieges before 27:15 while Aegis is live, then place vision around the Radiant pit prior to 30:15.'
      },
      {
        title: 'Example 2: Third Roshan Slain at 36:40 (Cheese & Refresher Shard Window)',
        scenario: 'Your team secures the 3rd Roshan at 36:40 during Nighttime, picking up Aegis, Cheese, and Refresher Shard.',
        inputValues: { 'Roshan Death Clock': '36:40', 'Kill Number': '3rd+ Roshan', 'Drops': 'Aegis + Cheese + Refresher Shard' },
        calculation: 'Aegis Expiry = 36:40 + 5:00 = 41:40. Earliest Next Roshan Spawn = 36:40 + 8:00 = 44:40 (Nighttime at 44:40 → Dire Top-Left Pit until 45:00 Day switch). Latest Guaranteed Spawn = 36:40 + 11:00 = 47:40.',
        result: '41:40 aegis | 44:40 - 47:40 rosh',
        takeaway: 'With Cheese (2,500 HP / 1,500 Mana) and Refresher Shard enabling double ultimates, coordinate your push before 41:40 Aegis expiry.'
      }
    ];
  }

  // 4q8. Dota 2 Buyback Cost & Cooldown Calculator
  if (id === 'dota2-buyback-calculator') {
    return [
      {
        title: 'Example 1: Level 25 Late-Game Carry (26,000 Net Worth Buyback Reserve)',
        scenario: 'A Level 25 carry holding 2,900 current gold (950 reliable gold) wants to verify whether they can buy an item component or must save for buyback before pushing high ground.',
        inputValues: { 'Hero Level': 'Level 25 (100s Base Respawn)', 'Net Worth': '26,000 gold', 'Current / Reliable Gold': '2,900g / 950g' },
        calculation: 'Buyback Cost = 200 + (26,000 ÷ 13) = 2,200 gold. Unreliable Death Loss Cap = 26,000 ÷ 40 = 650 gold. Gold Remaining After Death = 2,900 − 650 = 2,250 gold. Surplus Above Buyback = 2,250 − 2,200 = +50 gold spare. Cooldown = 8:00 (480s). Next Death w/ Penalty = 125s.',
        result: '2,200g Buyback Cost · 8:00 CD · 2,850g Safe Reserve (+50g spare)',
        takeaway: 'With only +50g above safe reserve, spending 300g on anything puts buyback at risk if caught and killed first.'
      },
      {
        title: 'Example 2: Level 15 Mid Core (12,500 Net Worth Mid-Game Skirmish)',
        scenario: 'Evaluating buyback cost, respawn penalty, and death gold loss for a Level 15 midlaner defending a Tier 2 Roshan contest.',
        inputValues: { 'Hero Level': 'Level 15 (50s Base Respawn)', 'Net Worth': '12,500 gold', 'Current / Reliable Gold': '1,650g / 550g' },
        calculation: 'Buyback Cost = 200 + (12,500 ÷ 13) = 1,162 gold. Max Death Gold Loss = 12,500 ÷ 40 = 312 gold. Gold Remaining After Death = 1,650 − 312 = 1,338 gold (+176g surplus). Next Death Respawn = 50s + 25s = 75s.',
        result: '1,162g Buyback Cost · 8:00 CD · 1,474g Safe Reserve (+176g spare)',
        takeaway: 'Mid-game cores save 50 seconds immediately on buyback, but must respect the 8:00 cooldown and 75-second next death timer.'
      }
    ];
  }

  // 4q9. Dota 2 XP & Level Calculator
  if (id === 'dota2-xp-level-calculator') {
    return [
      {
        title: 'Example 1: Solo Midlaner Pushing Level 5 → Level 6 Ultimate Timing',
        scenario: 'A Level 5 solo mid hero sitting at 25% XP bar progress wants to know how many creep waves remain to hit Level 6 (2,400 cumulative XP) uncontested.',
        inputValues: { 'Current Level': 'Level 5 (1,680 base XP + 25% of 720 span = 1,860 XP)', 'Target Level': 'Level 6 (2,400 XP)', 'Sharing': 'Solo (100% XP)' },
        calculation: 'XP Needed = 2,400 − 1,860 = 540 XP. One standard wave (3 × 57 Melee + 69 Ranged) yields 240 XP. Waves Needed = ceil(540 ÷ 240) = 3 standard waves (2 full waves leave 60 XP remaining, reached on the very next Melee or Ranged creep).',
        result: '540 XP Needed · 3 Standard Waves (2 full waves + 1 creep)',
        takeaway: 'Securing the 69 XP Ranged Creep on waves 6 and 7 guarantees a fast Level 6 power spike ahead of the opponent.'
      },
      {
        title: 'Example 2: Under-leveled Support Jumping via 2nd Tome or 14:00 Wisdom Rune',
        scenario: 'A Level 4 support at 40% bar progress (1,320 total XP) evaluates whether the 2nd Tome of Knowledge (20:00) or a 14:00 Wisdom Rune grants Level 6 immediately.',
        inputValues: { 'Current Total XP': '1,320 XP (Level 4 @ 40%)', '2nd Tome Value': '700 + 135 = +835 XP', '14:00 Wisdom Value': '2 × 280 = +560 XP' },
        calculation: 'With 14:00 Wisdom Rune: 1,320 + 560 = 1,880 total XP → Jumps immediately to Level 5 (1,680 threshold) with 200/720 toward Level 6. With 2nd Tome of Knowledge (+835 XP): 1,320 + 835 = 2,155 XP → Level 5 at 66% toward Level 6 (just 245 XP shy).',
        result: '14:00 Wisdom = Level 5 (1,880 XP) · 2nd Tome = Level 5 (2,155 XP)',
        takeaway: 'Combined Wisdom Rune team value (560 × 2 = 1,120 total team XP) helps lagging supports unlock critical Level 6 ultimates.'
      }
    ];
  }

  // 4q10. Dota 2 Last-Hit Timing Trainer
  if (id === 'dota2-last-hit-trainer') {
    return [
      {
        title: 'Example 1: Standard Melee Carry vs Quelling Blade Carry on Melee Creep',
        scenario: 'Timing a last hit on a 550 HP Melee Creep draining at 115 HP/sec with base 58 Attack Damage versus equipping Quelling Blade (66 Attack Damage).',
        inputValues: { 'Creep': 'Melee Creep (550 Max HP, ~38g)', 'Drain Speed': '115 HP/sec', 'Without vs With Quelling': '58 Dmg vs 66 Dmg' },
        calculation: 'Without Quelling Blade: Lethal window lasts 58 ÷ 115 = 0.50 seconds (504ms) before death. With Quelling Blade (+8 melee damage → 66 Dmg): Lethal window widens to 66 ÷ 115 = 0.57 seconds (574ms), giving an extra +70ms edge over enemy denies.',
        result: '504ms base window → 574ms w/ Quelling Blade (+38g secured)',
        takeaway: 'Higher base damage directly expands your lethal timing window in milliseconds and lowers early miss rate.'
      },
      {
        title: 'Example 2: Ranged Support Projectile Lead Timing on Ranged Creep (140ms Flight)',
        scenario: 'Landing a last hit on a 300 HP Ranged Creep draining at 95 HP/sec using a 48-damage ranged attack with a 140ms projectile travel delay.',
        inputValues: { 'Creep': 'Ranged Creep (300 Max HP, ~48g)', 'Drain Speed': '95 HP/sec', 'Support Attack': '48 Dmg · 140ms flight delay' },
        calculation: 'During 0.14s projectile flight, allied creeps deal 95 × 0.14 = 13.3 damage. Initiating your swing at ~55 HP lets the projectile land when the creep is at 55 − 13.3 = 41.7 HP (safely inside ≤48 Dmg lethal range), whereas waiting until 10 HP causes the projectile to miss after death.',
        result: 'Initiate swing around 55 HP → Lands at ~42 HP (+48g secured)',
        takeaway: 'Always account for projectile flight time on ranged heroes—fire just ahead of the lethal threshold when wave DPS is fast.'
      }
    ];
  }

  // 4q11. Dota 2 Observer & Sentry Ward Timer
  if (id === 'dota2-ward-timer') {
    return [
      {
        title: 'Example 1: Roshan Pit Vision Cycle Placed at 21:00 (Expiry & Re-Ward Alert)',
        scenario: 'A Position 5 support places an Observer Ward and Sentry Ward outside the River Roshan cliff at 21:00 to cover the upcoming Roshan spawn window.',
        inputValues: { 'Observer Lifespan': '6:00 (360s)', 'Sentry Lifespan': '7:00 (420s)', 'Placed Match Time': '21:00' },
        calculation: 'Observer Expiry = 21:00 + 6:00 = 27:00 (30s warning triggers at 26:30). Sentry True Sight Expiry = 21:00 + 7:00 = 28:00 (30s warning triggers at 27:30). Enemy deward value at 22:00 = 100 + (2 × 22) = 144g.',
        result: 'Obs expires 27:00 (warn 26:30) · Sentry expires 28:00 · 144g Deward Value',
        takeaway: 'Knowing the 30-second expiry warning prevents your team from fighting blind around Roshan right as cliff vision drops.'
      },
      {
        title: 'Example 2: Mid-Game Deward Profit Calculation at Minute 20:00',
        scenario: 'Using a 50g Sentry Ward on Radiant Triangle Highground at 20:00 reveals and destroys 1 enemy Observer Ward and 1 enemy Sentry Ward.',
        inputValues: { 'Match Minute': '20:00', 'Sentry Cost': '50g', 'Destroyed': '1 Enemy Observer + 1 Enemy Sentry' },
        calculation: 'Observer Deward Gold = 100 + (2 × 20) = 140g. Observer Deward XP = 50 + (4 × 20) = 130 XP. Sentry Destroyed = 0g / 0 XP. Net Gold Profit = 140g − 50g = +90g net gold + 130 XP.',
        result: '+140g Bounty (+90g Net Profit) · +130 XP to True Sight Owner',
        takeaway: 'Dewarding a single Observer Ward past 15:00 always yields substantial net gold profit on top of denying enemy map vision.'
      }
    ];
  }

  // 4q12. Dota 2 Creep Stack & Pull Timer
  if (id === 'dota2-creep-stack-timer') {
    return [
      {
        title: 'Example 1: Triple-Stacking Radiant Triangle Ancients (Base :54 → 3× Stack :52)',
        scenario: 'A Radiant support has already stacked the Triangle Ancient camp twice (2× creeps currently inside) and wants to execute a 3× stack at 4:52 before rotating to secure mid rune.',
        inputValues: { 'Camp': 'Radiant Triangle Ancients (Base :54)', 'Existing Stacks': '2× Creeps Inside', 'Avg Payout': '174g · 310 XP per stack' },
        calculation: 'Base Pull Second = :54. Multi-Stack Adjustment = −1s per prior stack (−2s for 2× existing) → Pull at 4:52 (:52). Walk straight North until :00 so all Granite Golems exit the spawn box. Cleared 3× payout = ~522g / ~930 XP + 104g Stacker Bonus (30%).',
        result: 'Pull at 4:52 (:52) · ~522g Total Payout (+104g Stacker Bonus)',
        takeaway: 'Subtracting 1 second per existing stack prevents crowded Ancient creeps from blocking their own spawn box at :00.'
      },
      {
        title: 'Example 2: Stacked Small Camp Full Lane Pull at 2:47 vs Single Pull Double-Wave Trap',
        scenario: 'On Safe Lane, your carry is trapped near the enemy tower at 1:45. You stack the Small Camp at 1:55, then pull the allied lane wave at 2:47.',
        inputValues: { 'Small Camp Stack': '1:55 → 2× Stacked at 2:00', 'Lane Pull Second': '2:47 (:17 / :47 Window)', 'Goal': 'Deny 100% Allied Wave' },
        calculation: 'A single unstacked Small Camp kills only ~2 melee creeps, sending the survivors forward to form a double wave. By stacking at 1:55 first and pulling the 2:30 lane wave at 2:47, the 2× neutral creeps kill all 4 allied creeps cleanly before 3:00.',
        result: 'Pull at 2:47 into 2× Camp → 100% Wave Denied (~124g Neutral Farm)',
        takeaway: 'Always stack or half-pull (:18–:19 / :48–:49) instead of blind single-pulling when resetting safe-lane equilibrium.'
      }
    ];
  }

  // 4q13. Dota 2 Comeback & Kill Streak Gold Calculator
  if (id === 'dota2-comeback-gold-calculator') {
    return [
      {
        title: 'Example 1: Shutting Down a 6-Kill Rank 1 Carry While Trailing −14,000g (2-Hero Gank)',
        scenario: 'Your team is behind 38,000g to 52,000g (−14k deficit) and smokes as a duo to kill the Level 18 enemy carry (17,500g NW, Rank 1, Unstoppable 6-kill streak).',
        inputValues: { 'Team NW': '38k vs 52k (−14k Behind)', 'Victim': 'Lv 18 · 17.5k NW · Rank 1 (1.2×)', 'Streak & Allies': '6 Kills · 2 Allied Heroes' },
        calculation: 'Base Kill Gold = 125 + (18 × 8) = 269g. Unstoppable (6) Streak Bonus = +280g. AoE Base (2 allies) = +117g. Deficit Comeback Bonus (26.9% deficit × 17.5k NW scale × 1.2 Rank) ≈ +176g per hero. Killer earns ~842g; Assist earns ~293g; Victim loses 17,500 ÷ 40 = 438g.',
        result: '842g to Killer · 1,135g Team Gain · +1,573g Total Net Worth Swing',
        takeaway: 'A clean 2-hero smoke kill on the enemy Rank 1 carry swings over 1,500g net worth instantly when trailing.'
      },
      {
        title: 'Example 2: Solo Kill While Leading +12,000g Ahead vs Trailing −22,000g Behind',
        scenario: 'Comparing killing an enemy Level 15 Pos 3 (10,500g NW, 3-kill spree) when ahead by +12k vs killing a Level 24 Rank 1 core (26,000g NW, Beyond Godlike) when behind by −22k.',
        inputValues: { 'Leading Team': '49k vs 37k (0% Comeback)', 'Trailing Team': '46k vs 68k (32.4% Deficit)' },
        calculation: 'While leading (+12k), Comeback Factor = 0%, so killer collects Base (245g) + Spree (115g) + AoE (~103g) = ~463g total. While behind −22k against a Beyond Godlike carry, Comeback + Streak pushes total team bounty past 2,100g+ across 3 allies.',
        result: '~463g Ahead vs 2,100g+ Team Bounty Behind (4.5× Impact)',
        takeaway: 'Rubberband bounties punish careless dives by the leading carry far harder than mistakes from the trailing team.'
      }
    ];
  }

  // 4q14. Dota 2 Random Hero & Challenge Generator
  if (id === 'dota2-random-hero-generator') {
    return [
      {
        title: 'Example 1: Rolling a Random Universal Support with a Spicy Objective',
        scenario: 'A Position 4 player wants to expand their hero puddle without sabotaging lane assignments, filtering strictly for Universal + Support heroes plus Spicy gameplay challenges.',
        inputValues: { 'Attribute Filter': 'Universal', 'Role Filter': 'Support', 'Challenge Tier': 'Spicy' },
        calculation: 'Pool filters down to Universal Support picks (such as Abaddon, Dark Willow, Snapfire, Techies, Vengeful Spirit, or Windranger). Rolling selects Vengeful Spirit and pairs a role-matched Spicy goal: "Wisdom Rune Thief — Steal at least one enemy Wisdom Rune at 7:00, 14:00, or 21:00."',
        result: 'Rolled: Vengeful Spirit (Universal · Support) + "Wisdom Rune Thief"',
        takeaway: 'Filtering by Role + Attribute lets you practice fresh heroes while fitting your team’s draft.'
      },
      {
        title: 'Example 2: Generating a Balanced 5-Stack Unranked Party Draft',
        scenario: 'Five friends want an All-Random Captain’s experience where every player receives a unique hero tailored cleanly to Positions 1 through 5.',
        inputValues: { 'Mode': 'Roll Full 5-Stack (Pos 1–5)', 'Attribute': 'All Attributes', 'Duplicate Rule': 'Zero Repeats' },
        calculation: 'Generator sequentially samples 1 unique Carry (e.g., Juggernaut), 1 Mid (e.g., Puck), 1 Offlaner (e.g., Mars), and 2 Supports (e.g., Lion & Phoenix) without repeating hero IDs.',
        result: '5 Unique Picks Assigned Pos 1→5 Ready to Copy Into Team Chat',
        takeaway: 'Using role-slotted 5-stack generation gives random nights real lane synergy instead of five melee carries.'
      }
    ];
  }

  // 4q15. Dota 2 Hero Stats & Role Comparison
  if (id === 'dota2-hero-comparison') {
    return [
      {
        title: 'Example 1: Level 1 Lane Trade Comparison — Juggernaut vs Phantom Assassin',
        scenario: 'Evaluating Level 1 CS and right-click trade power between Juggernaut (1.4 BAT, 34 AGI) and Phantom Assassin (1.7 BAT, 23 AGI) before buying starting items.',
        inputValues: { 'Hero A': 'Juggernaut (Lv 1)', 'Hero B': 'Phantom Assassin (Lv 1)', 'Base Stat Focus': 'BAT · Armor · DPS' },
        calculation: 'Juggernaut starts with 560 HP, 6.2 Armor (27.1% phys reduction → 768 Phys EHP), 50 Attack Damage, and 0.96 attacks/sec (1.4 BAT → 48 DPS). PA starts with 538 HP, 4.8 Armor, 53 Attack Damage, and 0.72 attacks/sec (1.7 BAT → 38.2 DPS).',
        result: 'Juggernaut +9.8 Base DPS Edge & +1.4 Armor Lead at Level 1',
        takeaway: 'Lower Base Attack Time (1.4 BAT) and higher starting Agility give Juggernaut a sharp Level 1 trading edge despite slightly lower per-hit damage.'
      },
      {
        title: 'Example 2: Level 18 Core Scaling — Anti-Mage vs Medusa EHP & Attributes',
        scenario: 'Comparing Level 18 natural stat scaling between Anti-Mage (+2.8 AGI/lvl, 1.4 BAT) and Medusa (0 STR, +3.4 AGI/lvl, +3.7 INT/lvl).',
        inputValues: { 'Comparison Level': 'Level 18 (17 Level-Ups)', 'Anti-Mage': '1.4 BAT · STR 19 + 1.6/lvl', 'Medusa': '0 STR · +3.7 INT/lvl Mana Shield' },
        calculation: 'At Level 18, Anti-Mage hits 71.6 AGI (10.9 Armor) and 1.23 attacks/sec, whereas Medusa hits 79.8 AGI (12.3 Armor) and 89.9 INT (1,199 base Mana for Mana Shield absorption despite having only 120 raw HP).',
        result: 'Medusa +1.4 Armor & 1,199 Mana Pool vs Anti-Mage 1.4 BAT Attack Speed',
        takeaway: 'Scaling comparisons reveal why Medusa scales off massive Intelligence + Agility while Anti-Mage’s 1.4 BAT shreds mana shields fast once Manta Style completes.'
      }
    ];
  }

  // 4r. Roblox Studs to Meters & Feet Converter
  if (id === 'roblox-studs-converter') {
    return [
      {
        title: 'Example 1: Converting 100 Studs to Metres, Feet & Inches',
        scenario: 'A level designer measures a 100-stud bridge in Roblox Studio and checks its real-world size using the official 1 stud = 0.28 m standard.',
        inputValues: { 'Input': '100 studs', 'Official Scale': '1 stud = 0.28 m (28 cm)' },
        calculation: 'Metres = 100 × 0.28 = 28 m. Centimetres = 2,800 cm. Feet = 28 ÷ 0.3048 = 91.86 ft. Inches = 28 ÷ 0.0254 = 1,102.36 in.',
        result: '100 studs = 28 metres (91.86 ft)',
        takeaway: '100 studs equals exactly 28 metres under Roblox Creator Hub\'s official units.'
      },
      {
        title: 'Example 2: Converting 10 Metres Back to Studs & Checking 3.57 Studs/s Speed',
        scenario: 'Sizing a 10-metre hallway back into Roblox studs and converting the 1 m/s = 3.57 studs/s benchmark into km/h.',
        inputValues: { 'Length Input': '10 metres', 'Speed Input': '3.57 studs/s (1 m/s)' },
        calculation: 'Studs = 10 ÷ 0.28 = 35.71 studs. Speed = 3.57 × 0.28 = 1.00 m/s = 3.60 km/h (at 1 m/s = 3.57 studs/s).',
        result: '10 metres = 35.71 studs | 3.57 studs/s = 3.6 km/h',
        takeaway: 'The engine lets creators define their own scale, but 0.28 m is Roblox\'s official conversion.'
      }
    ];
  }

  // 4s. Roblox BrickColor Picker & RGB Converter
  if (id === 'roblox-brickcolor-picker') {
    return [
      {
        title: 'Example 1: Matching Custom RGB (255, 0, 191) / #FF00BF to Hot pink',
        scenario: 'A builder pastes #FF00BF from an external palette into the converter to find the exact matching BrickColor.',
        inputValues: { 'Hex Input': '#FF00BF', 'RGB Input': '255, 0, 191' },
        calculation: 'Distance check across all 208 official BrickColors finds Δ = 0.00 exact match on Hot pink (Code 1032, RGB 255,0,191, #FF00BF).',
        result: 'Exact Match: Hot pink (Code 1032 | #FF00BF)',
        takeaway: 'Use BrickColor.new("Hot pink") or BrickColor.new(1032) directly in Roblox Studio Luau scripts.'
      },
      {
        title: 'Example 2: Looking Up Dark UI Colors Like Really black (1003)',
        scenario: 'Searching the 208-color grid for the darkest official BrickColor swatch instead of default Black (26, #1B2A35).',
        inputValues: { 'Search Query': '1003 or black' },
        calculation: 'Palette highlights Really black (Code 1003, RGB 17,17,17, #111111) alongside Black (Code 26, RGB 27,42,53, #1B2A35).',
        result: 'Really black = Code 1003 | RGB(17,17,17) | #111111',
        takeaway: 'Classic Black (26) has a cool navy tint (#1B2A35), whereas Really black (1003) is neutral dark gray-black (#111111).'
      }
    ];
  }

  // 4t. Pet Simulator 99 Mastery XP Calculator
  if (id === 'ps99-mastery-calculator') {
    return [
      {
        title: 'Example 1: Eggs Mastery (L1, 0 XP → L50)',
        scenario: 'A player recently completed Rebirth 4, unlocking Mastery, and wants to reach Level 50 in Eggs Mastery to unlock faster auto-hatch speed.',
        inputValues: { 'Mastery Track': 'Eggs Mastery', 'Current Level': '1', 'Current XP': '0', 'Target Level': '50', 'Farming Method': 'Normal Egg (0.4 XP)' },
        calculation: 'Cumulative XP to L50 = 101,333 XP. Current XP = 0. XP needed = 101,333. Actions = ceil(101,333 ÷ 0.4) = 253,333 normal eggs.',
        result: '101,333 XP needed | 253,333 Normal Eggs',
        takeaway: 'Reaching Level 50 Eggs Mastery unlocks faster egg hatching speed and increased hatch luck with 253,333 eggs hatched.'
      },
      {
        title: 'Example 2: Fishing Mastery (L1, 0 XP → L99)',
        scenario: 'A player aims to max out Fishing Mastery from scratch using regular fishing casts.',
        inputValues: { 'Mastery Track': 'Fishing Mastery', 'Current Level': '1', 'Current XP': '0', 'Target Level': '99', 'Farming Method': 'Fishing Cast (25 XP)' },
        calculation: 'Cumulative XP to L99 = 13,034,431 XP. Current XP = 0. Actions = ceil(13,034,431 ÷ 25) = 521,378 casts.',
        result: '13,034,431 XP needed | 521,378 Fishing Casts',
        takeaway: 'Maxing Fishing Mastery from Level 1 takes 521,378 casts (13,034,431 XP ÷ 25 XP per cast).'
      },
      {
        title: 'Example 3: Superior Mini Chests (L1 → L99)',
        scenario: 'An endgame player breaks naturally spawning Superior Mini Chests in final zones to level up mastery.',
        inputValues: { 'Mastery Track': 'Superior Mini Chests', 'Current Level': '1', 'Target Level': '99', 'Farming Method': 'Superior Mini Chest (3,000 XP)' },
        calculation: 'Cumulative XP to L99 = 13,034,431 XP. Actions = ceil(13,034,431 ÷ 3,000) = 4,345 chests.',
        result: '13,034,431 XP needed | 4,345 Superior Mini Chests',
        takeaway: 'Breaking 4,345 Superior Mini Chests maxes out the track to Level 99, doubling item drops and bonus gems.'
      }
    ];
  }

  // 4u. Pet Simulator 99 Golden & Rainbow Upgrade Calculator
  if (id === 'ps99-golden-rainbow-calculator') {
    return [
      {
        title: 'Example 1: Baseline 100 Normal Pets Conversion',
        scenario: 'A player opens 100 identical normal pets and wants to know how many gold and rainbow pets they can craft with zero mastery discounts.',
        inputValues: { 'Normal Pets Owned': '100', 'Gold Pets Owned': '0', 'Pets Mastery': 'None (10:1)' },
        calculation: 'Golden Machine: 100 ÷ 10 = 10 gold pets (0 normal leftover). Rainbow Machine: 10 ÷ 10 = 1 rainbow pet (0 gold leftover).',
        result: '10 Gold Pets → 1 Rainbow Pet (0 pets leftover)',
        takeaway: 'Without mastery perks, 100 normal pets convert into 10 gold pets and then 1 rainbow pet at zero diamond cost.'
      },
      {
        title: 'Example 2: Partial Inventory (25 Normal Pets)',
        scenario: 'A player has 25 normal pets and wants to craft gold pets and see what is needed for their first rainbow pet.',
        inputValues: { 'Normal Pets Owned': '25', 'Gold Pets Owned': '0', 'Pets Mastery': 'None (10:1)' },
        calculation: 'Golden Machine: 25 ÷ 10 = 2 gold pets with 5 normal leftover. Next rainbow needs: 10 - 2 = 8 gold pets = 80 normal - 5 leftover = 75 normal pets still needed.',
        result: '2 Gold Pets crafted (5 normal leftover) | 75 Normal Pets needed for next Rainbow',
        takeaway: 'Converting 25 normal pets leaves 5 normal pets in inventory, requiring 75 more normal pets to craft the first rainbow pet.'
      },
      {
        title: 'Example 3: Pets Mastery 99 Discount (64 Normal Pets)',
        scenario: 'An endgame player with maxed Level 99 Pets Mastery crafts pets with the -2 input discount active on both machines.',
        inputValues: { 'Normal Pets Owned': '64', 'Gold Pets Owned': '0', 'Pets Mastery': 'Level 99 (-2 both / 8:1)' },
        calculation: 'Golden Machine (8:1): 64 ÷ 8 = 8 gold pets (0 leftover). Rainbow Machine (8:1): 8 ÷ 8 = 1 rainbow pet (0 leftover).',
        result: '8 Gold Pets → 1 Rainbow Pet (0 pets leftover)',
        takeaway: 'Pets Mastery 99 reduces input requirements from 100 down to 64 normal pets per rainbow pet (8 normal per gold, 8 gold per rainbow).'
      }
    ];
  }

  // 4v. Blox Fruits Title & Achievement Tracker
  if (id === 'blox-fruits-title-tracker') {
    return [
      {
        title: 'Example 1: Unlocking PvP Title #022 Pirate Hunter',
        scenario: 'A player grinding bounty in the Second Sea hits 5M+ bounty or honor and visits the Titles Specialist to equip their title.',
        inputValues: { 'Title Name': 'Pirate Hunter', 'Title Number': '#022', 'Category': 'PvP', 'Requirement': '5M+ bounty or honor' },
        calculation: 'Requirement verified: 5M+ bounty or honor in Second Sea or Third Sea. Visit Titles Specialist in Cafe basement (Second Sea) or Mansion right entrance (Third Sea).',
        result: 'Title #022 "Pirate Hunter" Unlocked & Available to Equip',
        takeaway: 'Pirate Hunter unlocks at 5M+ bounty or honor in the Second Sea or Third Sea, and is equipped via the Titles Specialist.'
      },
      {
        title: 'Example 2: Checking Unobtainable Title #040 Thunder God',
        scenario: 'A player checking their awakening achievements wonders why Rumble Awakening title #040 Thunder God cannot be unlocked.',
        inputValues: { 'Title Name': 'Thunder God', 'Title Number': '#040', 'Category': 'Awakening', 'Status': 'UNOBTAINABLE' },
        calculation: 'Update 27 removed Rumble raids from Blox Fruits. The Thunder God title cannot be earned by modern players.',
        result: 'Marked as UNOBTAINABLE (Update 27 removed Rumble raids)',
        takeaway: 'The tracker clearly flags Thunder God as unobtainable so players do not waste fragments attempting to unlock a retired title.'
      },
      {
        title: 'Example 3: Sea 1 Obtainment Rule & Exception (Class S)',
        scenario: 'A player in the First Sea completes Advanced Combat and checks if they receive a title before entering Second Sea.',
        inputValues: { 'Title Name': 'Class S', 'Title Number': '#107', 'Sea Completed': 'First Sea', 'Requirement': 'Advanced Combat' },
        calculation: 'Standard rule: First Sea requirements grant no titles. Exception: Class S and legacy I Was There can be unlocked from First Sea conditions.',
        result: 'Title #107 "Class S" Unlocked as First Sea Exception',
        takeaway: 'Except for Class S and the I Was There event, all other title requirements must be finished in the Second Sea or Third Sea to count.'
      }
    ];
  }

  // 4w. GTA Online Nightclub Profit Calculator
  if (id === 'gta-online-nightclub-profit-calculator') {
    return [
      {
        title: 'Example 1: 10 Active Hours with Top 5 Technicians & Equipment Upgrade (5 Floors)',
        scenario: 'A player owns 5 warehouse floors and the Equipment Upgrade, assigning all 5 technicians to South American Imports, Pharmaceutical Research, Cash Creation, Cargo and Shipments, and Sporting Goods for 10 active hours (600 minutes).',
        inputValues: {
          'Floors': '5',
          'Equipment Upgrade': 'ON',
          'Active Session': '10 hours (600 min)',
          'Technicians (5)': 'Coke, Meth, Cash, Cargo, Sporting'
        },
        calculation: 'Units: Coke floor(600/120)=5 ($135,000) + Meth floor(600/60)=10 ($114,750) + Cash floor(600/30)=20 ($94,500) + Cargo floor(600/70)=8 ($80,000) + Sporting floor(600/40)=15 ($75,000). Gross = $499,250. Tony\'s cut = min(0.10 × $499,250, $100,000) = $49,925. Net = $499,250 − $49,925 = $449,325.',
        result: 'Gross: $499,250 | Tony\'s Cut: $49,925 | Net: $449,325',
        takeaway: 'With Equipment Upgrade active, those 5 businesses produce $50,496 of stock per active hour until storage limits are reached.'
      },
      {
        title: 'Example 2: Full Top-5 Capacity Reaching Tony\'s $100,000 Cap',
        scenario: 'Running the same 5 upgraded technicians across 5 floors long enough to max out all 5 assigned goods types (e.g., 10,000 minutes).',
        inputValues: {
          'Floors': '5',
          'Equipment Upgrade': 'ON',
          'Active Minutes': '10,000 min',
          'Technicians (5)': 'Coke, Meth, Cash, Cargo, Sporting'
        },
        calculation: 'Max units (5 floors): 10 Coke ($270,000) + 20 Meth ($229,500) + 40 Cash ($189,000) + 50 Cargo ($500,000) + 100 Sporting ($500,000). Gross = $1,688,500. Tony\'s cut = min(0.10 × $1,688,500, $100,000) = $100,000 cap. Net = $1,588,500.',
        result: 'Gross: $1,688,500 | Tony\'s Cut: $100,000 (Capped) | Net: $1,588,500',
        takeaway: 'Any gross sale above $1,000,000 hits Tony\'s $100,000 cap, reducing his effective cut below 10%.'
      }
    ];
  }

  // 4x. GTA Online Acid Lab Profit Calculator
  if (id === 'gta-online-acid-lab-profit-calculator') {
    return [
      {
        title: 'Example 1: Full 160-Unit Batch (Equipment Upgrade + Named Product, Bought Supplies)',
        scenario: 'A player owns the $250,000 Equipment Upgrade, has named their Acid (+5% value), buys all supplies at $600 per supply unit, and produces a full 160-unit batch.',
        inputValues: {
          'Equipment Upgrade': 'ON (90s/unit, 1 supply/unit)',
          'Product Named': 'ON ($2,199/unit)',
          'Units': '160',
          'Supplies': 'Bought ($600/unit)'
        },
        calculation: 'Revenue = 160 × $2,199 = $351,840. Supply cost = 160 × 1 × $600 = $96,000. Net profit = $351,840 − $96,000 = $255,840. Production time = (160 × 90) ÷ 60 = 240 minutes (4 hours). Net/hour = $255,840 ÷ 4 = $63,960.',
        result: 'Revenue: $351,840 | Supply Cost: $96,000 | Net: $255,840 ($63,960/hr)',
        takeaway: 'Upgrading and naming your Acid Lab turns 240 minutes of online production into $255,840 net profit even when buying every resupply.'
      },
      {
        title: 'Example 2: Standard Lab (No Upgrade, Unnamed, Bought Supplies)',
        scenario: 'Before completing 10 Fooligan Jobs for the Equipment Upgrade, a player runs a full 160-unit batch on a standard Acid Lab using bought supplies.',
        inputValues: {
          'Equipment Upgrade': 'OFF (135s/unit, 2 supplies/unit)',
          'Product Named': 'OFF ($1,485/unit)',
          'Units': '160',
          'Supplies': 'Bought ($600/unit)'
        },
        calculation: 'Revenue = 160 × $1,485 = $237,600. Supply cost = 160 × 2 × $600 = $192,000. Net profit = $237,600 − $192,000 = $45,600. Production time = (160 × 135) ÷ 60 = 360 minutes (6 hours). Net/hour = $45,600 ÷ 6 = $7,600.',
        result: 'Revenue: $237,600 | Supply Cost: $192,000 | Net: $45,600 ($7,600/hr)',
        takeaway: 'Without the Equipment Upgrade, buying supplies consumes 2 supply units per Acid unit and reduces net profit to $7,600/hr.'
      }
    ];
  }

  // 4y. GTA Online Cayo Perico Payout Calculator
  if (id === 'gta-online-cayo-perico-payout-calculator') {
    return [
      {
        title: 'Example 1: Solo Hard Pink Diamond Repeat Run with 2 Cocaine Stacks & Elite',
        scenario: 'A solo player runs Cayo Perico on Hard mode with Pink Diamond ($1,001,000), 2 Cocaine stacks ($180,225 each, +0% bonus), $50,000 office safe, and Elite Challenge on a repeat run.',
        inputValues: {
          'Crew': '1 Player (100% cut)',
          'Target & Difficulty': 'Pink Diamond (Hard, $1,001,000)',
          'Secondary Loot': '2× Cocaine ($360,450, +0% bonus)',
          'Office Safe': '$50,000',
          'Elite Challenge': 'ON (+$100,000 Hard)'
        },
        calculation: 'Gross = $1,001,000 + $360,450 + $50,000 = $1,411,450. Fencing fee = floor($1,411,450 × 10%) = $141,145. Pavel\'s cut = floor($1,411,450 × 2%) = $28,229. Total fees = $169,374. Net = $1,242,076. With Hard Elite (+$100,000) = $1,342,076. Profit after $100,000 setup fee = $1,242,076.',
        result: 'Gross: $1,411,450 | Fees: $169,374 | Payout w/ Elite: $1,342,076 | After Setup: $1,242,076',
        takeaway: 'On Hard mode, the $100,000 Elite Challenge bonus offsets the $100,000 repeat-run setup fee.'
      },
      {
        title: 'Example 2: 2 Players Hard Sinsimito Tequila with 8 Cash Stacks (+20% Bonus) & 85/15 Split',
        scenario: 'Two players run Cayo Perico on Hard mode with Sinsimito Tequila ($440,000), 4 Cash stacks each (8 total = $583,200 base), $50,000 office safe, 85/15 cuts, and Elite Challenge on a repeat run.',
        inputValues: {
          'Crew & Cuts': '2 Players (85% Host / 15% Player 2)',
          'Target & Difficulty': 'Sinsimito Tequila (Hard, $440,000)',
          'Secondary Loot': '8× Cash ($583,200 base + 20% = $699,840)',
          'Office Safe': '$50,000',
          'Elite Challenge': 'ON (+$100,000 each)'
        },
        calculation: 'Gross = $440,000 + $699,840 + $50,000 = $1,189,840. Fencing fee = floor($1,189,840 × 10%) = $118,984. Pavel\'s cut = floor($1,189,840 × 2%) = $23,796. Net = $1,047,060. Before Elite: Host = floor($1,047,060 × 85%) = $890,001; Player 2 = floor($1,047,060 × 15%) = $157,059. With Elite: $990,001 / $257,059. Host after $100,000 setup fee = $890,001.',
        result: 'Gross: $1,189,840 | Net: $1,047,060 | Final: Host $890,001 / P2 $257,059',
        takeaway: 'Sinsimito Tequila applies a +20% bonus to all secondary loot stacks on repeat runs, increasing 8 Cash stacks from $583,200 to $699,840.'
      }
    ];
  }

  // 4z. GTA Online Heist Split Calculator
  if (id === 'gta-online-heist-split-calculator') {
    return [
      {
        title: 'Example 1: The Pacific Standard Job (Hard, 4 Players, 40/20/20/20 Split)',
        scenario: 'A 4-player crew completes The Pacific Standard Job on Hard difficulty ($1,875,000 gross, $25,000 setup cost) with a 40/20/20/20 cut split and no Elite bonus.',
        inputValues: {
          'Heist': 'The Pacific Standard Job (Original)',
          'Difficulty': 'Hard ($1,875,000)',
          'Setup Cost': '$25,000 (Host only)',
          'Cuts': '40% / 20% / 20% / 20%'
        },
        calculation: 'Deductions = $0. Net = $1,875,000. Host gross share = floor($1,875,000 × 40%) = $750,000; after $25,000 setup = $725,000. Each crew member = floor($1,875,000 × 20%) = $375,000.',
        result: 'Host: $725,000 ($750,000 before setup) | Crew: $375,000 each',
        takeaway: 'Original Heists have zero percentage NPC cuts; only the host pays the upfront setup cost from their final share.'
      },
      {
        title: 'Example 2: Diamond Casino Heist (Gold, Normal, 2 Players, 85/15 Split)',
        scenario: 'Two players clear Gold on Normal ($1,809,500 gross, $25,000 setup) with Lester (5%), Gunman Karl Abolaji (5%), Driver Karim Denz (5%), and Hacker Avi Schwartzman (10%), split 85/15 without Elite.',
        inputValues: {
          'Heist': 'Diamond Casino Heist (Gold, Normal)',
          'NPC Crew': 'Lester 5% + Abolaji 5% + Denz 5% + Schwartzman 10%',
          'Setup Cost': '$25,000 (Host only)',
          'Cuts': '85% Host / 15% Player 2'
        },
        calculation: 'Lester = $90,475, Gunman = $90,475, Driver = $90,475, Hacker = $180,950 (Total deductions = $452,375). Net = $1,809,500 − $452,375 = $1,357,125. Host share = floor($1,357,125 × 85%) = $1,153,556; after $25,000 setup = $1,128,556. Player 2 = floor($1,357,125 × 15%) = $203,568. Unallocated remainder = $1.',
        result: 'Net: $1,357,125 | Host: $1,128,556 | P2: $203,568 | Remainder: $1',
        takeaway: 'Every NPC deduction and player share is floored to whole dollars, leaving a $1 rounding remainder on odd net totals.'
      }
    ];
  }

  // 4z1. GTA Online Business ROI / Payback Calculator
  if (id === 'gta-online-business-roi-calculator') {
    return [
      {
        title: 'Example 1: Acid Lab — Upgraded & Named at 2 Active Hours per Day',
        scenario: 'A player installs the Acid Lab ($750,000), buys the Equipment Upgrade ($250,000), names their product ($63,960/hour net), has $0 other costs, and plays 2 active hours per day.',
        inputValues: {
          'Business Preset': 'Acid Lab — Upgraded & Named',
          'Setup Cost': '$750,000 + $250,000 = $1,000,000',
          'Net / Active Hour': '$63,960/hour',
          'Play Pace': '2 hours/day'
        },
        calculation: 'Total Setup = $1,000,000. Payback Hours = $1,000,000 ÷ $63,960 = 15.6 hours. Payback Days = 15.6 ÷ 2 = 7.8 days. Weekly Profit = $63,960 × 2 × 7 = $895,440.',
        result: 'Setup: $1,000,000 | Payback: 15.6 hours (7.8 days) | Weekly Profit: $895,440',
        takeaway: 'Because production businesses only earn while in an active session, playing 2 active hours/day pays off the Upgraded & Named Acid Lab in under 8 real days.'
      },
      {
        title: 'Example 2: Nightclub (Elysian Island) & Bunker (Paleto Forest, Equipment + Staff)',
        scenario: 'Compare a Nightclub preset at Elysian Island ($1,080,000 + $1,425,000 + $878,000) earning $45,446/hour net against a Bunker at Paleto Forest ($1,165,000 + $1,155,000 + $598,500) earning $57,857/hour net.',
        inputValues: {
          'Nightclub Setup': '$3,383,000 ($45,446/hr net)',
          'Bunker Setup': '$2,918,500 ($57,857/hr net)',
          'Other Costs': '$0'
        },
        calculation: 'Nightclub Payback = $3,383,000 ÷ $45,446 = 74.4 active hours. Bunker Payback = $2,918,500 ÷ $57,857 = 50.4 active hours.',
        result: 'Nightclub: $3,383,000 / 74.4 hours | Bunker: $2,918,500 / 50.4 hours',
        takeaway: 'Total setup cost includes location plus required upgrades and technicians; lower-cost locations pay back sooner at the same hourly rate.'
      }
    ];
  }

  // 4z2. GTA Online Cooldown Planner
  if (id === 'gta-online-cooldown-planner') {
    return [
      {
        title: 'Example 1: Solo Cayo Perico Heist Finale Finished at 14:00',
        scenario: 'A solo player finishes the Cayo Perico Heist finale at 14:00 and wants to know the exact clock time it is ready again.',
        inputValues: {
          'Activity': 'Cayo Perico Heist (solo finale)',
          'Cooldown Length': '144 minutes',
          'Finished Time': '14:00'
        },
        calculation: '14:00 + 144 minutes (2 hours 24 minutes) = 16:24.',
        result: 'Ready Again: 16:24',
        takeaway: 'Solo Cayo Perico finales trigger a 144-minute wait compared to 48 minutes for crew finales.'
      },
      {
        title: 'Example 2: Payphone Hit, Security Contract & Fooligan Job Finished at 14:00',
        scenario: 'Check the exact unlock times for shorter cooldown activities completed at 14:00.',
        inputValues: {
          'Payphone Hit': '10 minutes',
          'Security Contract': '5 minutes',
          'Fooligan Job': '48 minutes'
        },
        calculation: 'Payphone Hit: 14:00 + 10m = 14:10. Security Contract: 14:00 + 5m = 14:05. Fooligan Job: 14:00 + 48m = 14:48.',
        result: 'Payphone Hit: 14:10 | Security Contract: 14:05 | Fooligan Job: 14:48',
        takeaway: 'Chaining 5-minute Security Contracts and 10-minute Payphone Hits fills the gap during 48-minute or 144-minute cooldowns.'
      }
    ];
  }

  // 4z2b. GTA Online Bunker Profit Calculator
  if (id === 'gta-online-bunker-profit-calculator') {
    return [
      {
        title: 'Example 1: Full 100-Unit Upgraded Bunker Sold to Los Santos (Bought Supplies)',
        scenario: 'A player owns Equipment + Staff Upgrades ($1,155,000 + $598,500), buys supplies ($3,750/unit), and sells a full 100 units to Los Santos (×1.5).',
        inputValues: {
          'Stock Units': '100',
          'Upgrades': 'Equipment + Staff ON ($7,000 local)',
          'Destination': 'Los Santos (×1.5 = $10,500/unit)',
          'Supplies': 'Bought ($3,750/unit)'
        },
        calculation: 'Gross = 100 × $10,500 = $1,050,000. Supply cost = 100 × $3,750 = $375,000. Net = $1,050,000 − $375,000 = $675,000. Production = 100 × 7 = 700 minutes. Net/hour = round($675,000 ÷ (700 ÷ 60)) = $57,857. Vehicles = 2–4 (depends on vehicle type drawn).',
        result: 'Gross: $1,050,000 | Net: $675,000 | 700 min | $57,857/hr | 2–4 vehicles',
        takeaway: 'Upgrading both Equipment and Staff turns a 100-unit Bunker into $57,857/hour net versus $22,500/hour unupgraded.'
      },
      {
        title: 'Example 2: Solo-Safe 25 Units Upgraded Bunker Sold Local (Stolen Supplies)',
        scenario: 'Selling 25 units from an upgraded Bunker locally using stolen supplies ($0 cost) to guarantee a single delivery vehicle.',
        inputValues: {
          'Stock Units': '25',
          'Upgrades': 'Equipment + Staff ON ($7,000/unit)',
          'Destination': 'Local (×1.0)',
          'Supplies': 'Stolen ($0)'
        },
        calculation: 'Gross = 25 × $7,000 = $175,000. Supply cost = $0. Net = $175,000. Production = 25 × 7 = 175 minutes. Units ≤ 25 → Delivery vehicles = 1 (guaranteed).',
        result: 'Gross: $175,000 | Net: $175,000 | 175 min | Vehicles: 1 (guaranteed)',
        takeaway: 'Keeping Bunker stock at 25 units or fewer guarantees 1 delivery vehicle.'
      }
    ];
  }

  // 4z2c. GTA Online MC Businesses Profit Calculator
  if (id === 'gta-online-mc-business-profit-calculator') {
    return [
      {
        title: 'Example 1: Full Upgraded Cocaine Lockup Sold Far (Bought Supplies)',
        scenario: 'Running Cocaine Lockup at 100% stock (10 units) with Equipment + Staff Upgrades, Far sale (×1.5), and bought supplies ($187,500 full stock).',
        inputValues: {
          'Business': 'Cocaine Lockup (10 units cap)',
          'Upgrades': 'Equipment + Staff ON ($35,000 local)',
          'Destination': 'Far (×1.5 = $52,500/unit)',
          'Supplies': 'Bought ($187,500)'
        },
        calculation: 'Gross = 10 × $52,500 = $525,000. Supply cost = $187,500. Net = $525,000 − $187,500 = $337,500. Production = 10 × 30 = 300 minutes (5 hrs). Net/hour = $337,500 ÷ 5 = $67,500.',
        result: 'Gross: $525,000 | Net: $337,500 | 300 min | $67,500/hr',
        takeaway: 'Cocaine Lockup is the highest-earning MC Business at $67,500/hour net with upgrades.'
      },
      {
        title: 'Example 2: Unupgraded Counterfeit Cash Factory (100% Far, Bought Supplies)',
        scenario: 'Checking what happens when buying $300,000 of supplies for a base Counterfeit Cash Factory without Equipment or Staff upgrades.',
        inputValues: {
          'Business': 'Counterfeit Cash Factory (40 units cap)',
          'Upgrades': 'OFF ($4,725 local)',
          'Destination': 'Far (×1.5 = $7,087.50/unit)',
          'Supplies': 'Bought ($300,000 full stock)'
        },
        calculation: 'Gross = 40 × $7,087.50 = $283,500. Supply cost = $300,000. Net = $283,500 − $300,000 = −$16,500.',
        result: 'Gross: $283,500 | Supply Cost: $300,000 | Net: −$16,500',
        takeaway: 'Buying supplies on unupgraded Counterfeit Cash loses money (−$16,500) even on a Far sale.'
      }
    ];
  }

  // 4z2d. GTA Online Special Cargo Crate Value Calculator
  if (id === 'gta-online-special-cargo-crate-value-calculator') {
    return [
      {
        title: 'Example 1: Full Large Warehouse (111 Crates) — 3-Crate vs 1-Crate Sourcing',
        scenario: 'Selling a full 111-crate Large CEO warehouse at the maximum $20,000/crate tier and comparing 3-crate sourcing vs 1-crate sourcing.',
        inputValues: {
          'Warehouse': 'Large (111 Crates)',
          'Per-Crate Value': '$20,000',
          'Gross Sale': '$2,220,000',
          'Delivery Trucks (Land)': '3 trucks'
        },
        calculation: '3-crate sourcing: 37 × $18,000 = $666,000 sourcing → Net = $2,220,000 − $666,000 = $1,554,000. 1-crate sourcing: 111 × $2,000 = $222,000 sourcing → Net = $2,220,000 − $222,000 = $1,998,000.',
        result: '3-Crate Net: $1,554,000 | 1-Crate Net: $1,998,000 | 3 Trucks',
        takeaway: 'Full Large sales pay $20,000 per crate compared to $10,000 for a single crate.'
      },
      {
        title: 'Example 2: Medium (42 Crates) & Small (16 Crates) with 3-Crate Sourcing',
        scenario: 'Comparing full Medium and Small warehouses sourced with 3-crate missions (note Small 16 crates leaves 1 crate remainder at $2,000).',
        inputValues: {
          'Medium': '42 crates ($17,500/crate)',
          'Small': '16 crates ($15,000/crate)',
          'Sourcing': '3-crate missions'
        },
        calculation: 'Medium: Gross = 42 × $17,500 = $735,000; Sourcing = 14 × $18,000 = $252,000; Net = $483,000 (3 trucks). Small: Gross = 16 × $15,000 = $240,000; Sourcing = 5 × $18,000 + $2,000 = $92,000; Net = $148,000 (2 trucks).',
        result: 'Medium: $483,000 net (3 trucks) | Small: $148,000 net (2 trucks)',
        takeaway: 'Per-crate rates climb significantly from Small ($15,000) to Medium ($17,500) to Large ($20,000).'
      }
    ];
  }

  // 4z2e. GTA Online Hangar Air Freight Cargo Calculator
  if (id === 'gta-online-hangar-cargo-calculator') {
    return [
      {
        title: 'Example 1: Full 50-Crate Tier 1 Stockpile (Narcotics / Chemicals / Medical Supplies)',
        scenario: 'Filling all 50 Hangar crate slots with one Tier 1 cargo type ($30,000 base/crate, +35% per 25 crates) with $0 sourcing cost.',
        inputValues: {
          'Tier 1 Crates': '50 (Single Cargo Type)',
          'Stockpile Bonus': '+70% (2 × 35%)',
          'Base Rate': '$30,000/crate'
        },
        calculation: 'Gross = 50 × $30,000 × 1.70 = $2,550,000. Ron\'s cut (5%) = $127,500. Net = $2,550,000 − $127,500 = $2,422,500.',
        result: 'Gross: $2,550,000 | Ron\'s Cut: $127,500 | Net: $2,422,500',
        takeaway: 'Keeping all 50 crates in one Tier 1 cargo type unlocks the top +70% bonus for $2,422,500 net.'
      },
      {
        title: 'Example 2: Mixed Hangar — 25 Tier 1 + 25 Tier 3 Crates',
        scenario: 'Holding 25 crates of a Tier 1 type (+35%) alongside 25 crates of a Tier 3 type (+25% = 5 × 5%).',
        inputValues: {
          'Tier 1': '25 crates (+35% bonus)',
          'Tier 3': '25 crates (+25% bonus)',
          'Sourcing Cost': '$0 (stolen)'
        },
        calculation: 'Tier 1 Gross = 25 × $30,000 × 1.35 = $1,012,500. Tier 3 Gross = 25 × $30,000 × 1.25 = $937,500. Total Gross = $1,950,000. Ron\'s cut (5%) = $97,500. Net = $1,852,500.',
        result: 'Gross: $1,950,000 | Ron\'s Cut: $97,500 | Net: $1,852,500',
        takeaway: 'Splitting between Tier 1 and Tier 3 lowers total net from $2,422,500 to $1,852,500 because stockpile bonuses require crates of the same type.'
      }
    ];
  }

  // 4z2f. GTA Online Vehicle Cargo (Import/Export) Calculator
  if (id === 'gta-online-vehicle-cargo-calculator') {
    return [
      {
        title: 'Example 1: Mixed 4-Car Specialist Dealer Sale (2 Top + 1 Mid + 1 Standard)',
        scenario: 'Selling 2 Top Range, 1 Mid Range, and 1 Standard Range vehicle together via Specialist Dealer with $0 stolen sourcing cost.',
        inputValues: {
          'Cars': '2 Top + 1 Mid + 1 Standard',
          'Sale Mode': 'Specialist Dealer',
          'Sourcing Cost': '$0 (stolen)'
        },
        calculation: 'Top: 2 × ($100,000 − $20,000) = $200,000 gross, $40,000 mod cost, $160,000 net. Mid: 1 × ($62,500 − $12,500) = $62,500 gross, $12,500 mod cost, $50,000 net. Standard: 1 × ($37,500 − $7,500) = $37,500 gross, $7,500 mod cost, $30,000 net. Total = $300,000 gross − $60,000 mod costs = $240,000 net.',
        result: 'Total Gross: $300,000 | Mod Costs: $60,000 | Total Net: $240,000',
        takeaway: 'Every Specialist Dealer sale nets $80,000 per Top car, $50,000 per Mid car, and $30,000 per Standard car when delivered undamaged.'
      },
      {
        title: 'Example 2: 4-Car Collection Sale (4 Top Range Cars)',
        scenario: 'Exporting a 4-car Top Range collection (such as Birds of Paradise, Molten Metal, Hip to be Square, or Shades of Blue).',
        inputValues: {
          'Cars': '4 Top Range',
          'Sale Mode': 'Collection Sale (4 Cars)',
          'Modification Cost': '$0'
        },
        calculation: 'Car value at Specialist net = 4 × ($100,000 − $20,000) = $320,000. 4-car collection bonus = +$50,000. Modification costs = $0. Total Net = $320,000 + $50,000 = $370,000.',
        result: 'Car Value: $320,000 | Collection Bonus: $50,000 | Mod Costs: $0 | Total Net: $370,000',
        takeaway: 'Collection sales waive modification fees completely and add a $20,000 / $35,000 / $50,000 bonus on top of Specialist net values.'
      }
    ];
  }

  // 4z2g. Mouse Polling Rate Test
  if (id === 'mouse-polling-rate-test') {
    return [
      {
        title: 'Example 1: Measuring a 1000 Hz Gaming Mouse Over a 500 ms Rolling Window',
        scenario: 'Sweeping a 1000 Hz mouse in continuous circles inside the test pad so 501 mouse reports spaced 1 ms apart fill the 500 ms window.',
        inputValues: {
          'Window Span': '500 ms',
          'Reports (N)': '501 reports (1 ms apart)',
          'Event Source': 'pointerrawupdate / coalesced'
        },
        calculation: 'Current Hz = (501 − 1) / (500 − 0) × 1000 = 500 / 500 × 1000 = 1,000 Hz. Wait before movement is reported drops to 1 ms max (compared to 8 ms at 125 Hz).',
        result: 'Current Hz: 1,000 Hz (1.00 ms average interval)',
        takeaway: 'Readings between 950 and 1,000 Hz are normal in a browser because browsers measure reports delivered to the page rather than raw USB packets.'
      },
      {
        title: 'Example 2: Comparing 125 Hz Office Mouse vs 4000 Hz / 8000 Hz Wireless & Wired Mice',
        scenario: 'Testing a standard 125 Hz office mouse (8 ms spacing) versus high-speed 4000 Hz (0.25 ms) and 8000 Hz (0.125 ms) mice.',
        inputValues: {
          '125 Hz (8 ms)': '63 reports over 496 ms',
          '4000 Hz (0.25 ms)': '2,001 reports over 500 ms',
          '8000 Hz (0.125 ms)': '4,001 reports over 500 ms'
        },
        calculation: '125 Hz: (63 − 1) / 496 × 1000 = 125 Hz. 4000 Hz: 2000 / 500 × 1000 = 4,000 Hz. 8000 Hz: 4000 / 500 × 1000 = 8,000 Hz.',
        result: '125 Hz (8 ms) vs 4,000 Hz (0.25 ms) vs 8,000 Hz (0.125 ms)',
        takeaway: 'Higher polling reduces report wait time, but polling rate is NOT display input lag.'
      }
    ];
  }

  // 4z2h. True-DPI Analyser
  if (id === 'true-dpi-analyzer') {
    return [
      {
        title: 'Example 1: 3,300 Counts Over 10 cm at 800 Set DPI',
        scenario: 'Moving a mouse rated at 800 DPI across an exact 10 cm ruler distance while recording 3,300 raw |movementX| counts.',
        inputValues: {
          'Measured Counts': '3,300',
          'Physical Distance': '10 cm (3.9370 in)',
          'Set DPI': '800'
        },
        calculation: 'Inches = 10 ÷ 2.54 = 3.9370 in. Real DPI = 3,300 ÷ 3.9370 = 838.2 DPI. Deviation = (838.2 − 800) ÷ 800 × 100 = +4.77%. Expected = 800 × 3.9370 = 3,149.6.',
        result: 'Real DPI: 838.2 | Deviation: +4.77% | Expected: 3,149.6 counts',
        takeaway: 'A +4.77% positive DPI deviation means your actual cm/360 is slightly faster than your mouse software claims.'
      },
      {
        title: 'Example 2: Near-Zero Deviation at 400 DPI Over 5 cm (787 Counts)',
        scenario: 'Testing a 400 DPI profile across a 5 cm ruler sweep that accumulates 787 counts.',
        inputValues: {
          'Measured Counts': '787',
          'Physical Distance': '5 cm (1.9685 in)',
          'Set DPI': '400'
        },
        calculation: 'Inches = 5 ÷ 2.54 = 1.9685 in. Real DPI = 787 ÷ 1.9685 = 399.8 DPI. Deviation = (399.8 − 400) ÷ 400 × 100 = −0.05%.',
        result: 'Real DPI: 399.8 | Deviation: −0.05% | Expected: 787.4 counts',
        takeaway: 'Unlike dpi-cm-360-calculator (which converts values you already know), True-DPI Analyser verifies your actual physical sensor accuracy.'
      }
    ];
  }

  // 4z2i. ADS / Scoped Sensitivity Calculator
  if (id === 'ads-sensitivity-calculator') {
    return [
      {
        title: 'Example 1: Custom Mode (H = 103°, S = 82.40°, Hipfire Sens 0.5)',
        scenario: 'Converting a 0.5 hipfire sensitivity from 103° FOV to 82.40° ADS FOV across 0%, 75%, and 100% monitor-distance coefficients.',
        inputValues: {
          'Hipfire Sens': '0.5',
          'Hipfire / Scoped FOV': '103° → 82.40°',
          'Coefficients': '0% / 75% / 100%'
        },
        calculation: '0%: m(0) = tan(41.20°)/tan(51.50°) = 0.6964 → scoped sens 0.3482. 75%: m(0.75) = atan(0.75·tan(41.20°))/atan(0.75·tan(51.50°)) = 0.7685 → scoped sens 0.3842. 100%: m(1) = 82.40/103 = 0.8000 → scoped sens 0.4000.',
        result: '0%: 0.3482 | 75%: 0.3842 | 100%: 0.4000',
        takeaway: 'At 0.35 sens / 800 DPI (Valorant yaw 0.07), hipfire is 46.65 cm/360 and 0% scoped is 67.00 cm/360.'
      },
      {
        title: 'Example 2: Valorant Multiplier & CS2 zoom_sensitivity_ratio_mouse (0% vs 75% vs 100%)',
        scenario: 'Finding the exact in-game multiplier for Valorant (pre-scaled from 103°) and CS2 (pre-scaled on 90° 4:3 basis).',
        inputValues: {
          'Valorant 1.25× ADS / 2.5× Op': 'm(c) ÷ m(1)',
          'CS2 AWP Zoom 1 (40°)': 'm43(c) ÷ m43(1)'
        },
        calculation: 'Valorant 1.25× ADS: 0% = 0.870, 75% = 0.961, 100% = 1.000. Operator 2.5×: 0% = 0.747, 75% = 0.909, 100% = 1.000. CS2 AWP Zoom 1: 0% = 0.8189, 75% = 0.9318, 100% = 1.0000.',
        result: 'Valorant: 0.870 (1.25×) / 0.747 (2.5×) | CS2 AWP z1: 0.8189',
        takeaway: 'Valorant and CS2 pre-scale scoped aim, so 1.0 corresponds to 100% monitor distance while 0% uses ~0.747–0.870 in Valorant and 0.8189 in CS2.'
      }
    ];
  }

  // 4z2j. Genshin Impact Primogem & Wish Income Planner
  if (id === 'genshin-primogem-wish-income-planner') {
    return [
      {
        title: 'Example 1: 42-Day Patch Savings (0 Primos, 0 Fates, Commissions Only, No Guarantee)',
        scenario: 'A free-to-play traveler starts at 0 Primogems, 0 Fates, and 0 pity, saving across a 42-day version cycle with Daily Commissions active (60/day).',
        inputValues: {
          'Current Primos & Fates': '0 Primos, 0 Fates',
          'Days Until Target': '42 days (1 Patch)',
          'Daily Income': 'Commissions ON (60/day), Welkin OFF',
          'Pity & Guarantee': 'Pity 0, No Guarantee (50/50)'
        },
        calculation: 'Projected Primos = 60 × 42 = 2,520 Primogems. Total pulls = floor(2,520 ÷ 160) = 15 pulls. Leftover = 2,520 mod 160 = 120 Primogems. Worst-case needed = 180 pulls (28,800 Primos). Shortfall = 180 − 15 = 165 pulls (26,400 Primos). Extra days needed at 60/day = ceil(26,400 ÷ 60) = 440 days.',
        result: 'Projected: 2,520 Primos (15 pulls, 120 leftover) | Shortfall: 165 pulls (26,400 Primos) | Extra Days: 440',
        takeaway: 'Commissions alone provide 15 pulls per patch. To guarantee a featured 5★ from zero (180 pulls / 28,800 Primos) without events requires 480 total days.'
      },
      {
        title: 'Example 2: Patch Savings with Welkin Moon & Event Income (3,200 Saved, 5 Fates)',
        scenario: 'A traveler with 3,200 saved Primogems, 5 Fates, Welkin Moon active, and a 1,600 Primogem event/Abyss estimate prepares for an upcoming banner in 42 days.',
        inputValues: {
          'Current Primos & Fates': '3,200 Primos, 5 Fates',
          'Days Until Target': '42 days',
          'Daily Income': 'Commissions ON (60/day) + Welkin ON (90/day)',
          'Other Estimates': '1,600 Primos event estimate, 0 extra Fates'
        },
        calculation: 'Projected Primos = 3,200 + (60 × 42) + (90 × 42) + 1,600 = 3,200 + 2,520 + 3,780 + 1,600 = 11,100 Primogems. Pulls from Primos = floor(11,100 ÷ 160) = 69 pulls. Total pulls = 5 + 69 = 74 pulls. Leftover = 11,100 mod 160 = 60 Primogems. Worst-case needed = 180 pulls. Shortfall = 180 − 74 = 106 pulls (16,960 Primos). Extra days at 150/day = ceil(16,960 ÷ 150) = 114 days.',
        result: 'Projected: 11,100 Primos (74 pulls, 60 leftover) | Shortfall: 106 pulls (16,960 Primos) | Extra Days: 114',
        takeaway: 'With 74 pulls, the traveler reaches the soft pity threshold (pull 74) where 5★ probabilities surge, even though 106 pulls remain for a 100% worst-case guarantee.'
      }
    ];
  }

  // 4z2k. Genshin Impact Wish Simulator
  if (id === 'genshin-wish-simulator') {
    return [
      {
        title: 'Example 1: 90-Pull Budget from Zero Pity (50/50 Coin Flip)',
        scenario: 'A player saves 90 pulls (14,400 Primogems) for a featured Character Event banner starting from 0 pity with no guarantee active.',
        inputValues: {
          'Pull Budget': '90 pulls (14,400 Primos)',
          'Starting Pity': '0',
          'Guarantee Status': 'Off (50/50)',
          'Runs': '10,000'
        },
        calculation: 'Soft pity activates at pull 74, surging drop rate by +6% per pull until pull 90 guarantees a 5★ (100% of runs get at least one 5★ by pull 90). If the 50/50 is won, the featured character is acquired immediately; if lost, 90 pulls are exhausted.',
        result: 'Featured Success Rate: ≈59.3% | Any 5★ Rate: 100.0% | Avg Pulls to First 5★: ≈62.3 pulls',
        takeaway: 'Even though 90 pulls guarantee a 5-star, you only have a ≈59.3% chance to get the featured character because the 50/50 can be lost.'
      },
      {
        title: 'Example 2: 180-Pull Worst-Case Guarantee Benchmark',
        scenario: 'A player commits 180 pulls (28,800 Primogems) to guarantee a must-have promotional character from 0 pity without an active guarantee.',
        inputValues: {
          'Pull Budget': '180 pulls (28,800 Primos)',
          'Starting Pity': '0',
          'Guarantee Status': 'Off (50/50)',
          'Runs': '50,000'
        },
        calculation: 'Even if the first 5★ is a standard character at hard pity 90, the second 5★ is guaranteed featured by pull 180. The average pulls across all 50,000 runs converges to ≈93.5 pulls (≈14,951 Primogems) due to soft pity.',
        result: 'Featured Success Rate: 100.0% | Avg Pulls to Featured: ≈93.5 pulls (≈14,951 Primos)',
        takeaway: '180 pulls is the mathematical absolute maximum. Over 99% of players obtain their featured character well before pull 165.'
      }
    ];
  }

  // 4z2l. Honkai: Star Rail Warp Simulator
  if (id === 'honkai-star-rail-warp-simulator') {
    return [
      {
        title: 'Example 1: Character Event Warp Soft Pity Loss Into Guaranteed Featured',
        scenario: 'A Trailblazer begins from 0 pity with no guarantee on Character Event Warp, runs 8 Warp x10 batches, loses the 50/50 at warp 78, and keeps warping until the guaranteed Featured 5-star drops at warp 76 of the next cycle.',
        inputValues: {
          'Banner Type': 'Character Event Warp (50/50)',
          '1st 5★ Drop': 'Standard 5★ Character at Warp 78 (30.6% soft pity rate)',
          '2nd 5★ Drop': 'Featured 5★ Character at Warp 76 (Guaranteed, 18.6% rate)'
        },
        calculation: 'Total Warps = 78 + 76 = 154 warps (26 warps fewer than the 180-warp hard-pity worst case). Stellar Jade spent = 154 × 160 = 24,640 Stellar Jade, with at least fifteen 4-star drops guaranteed across the 154 warps.',
        result: '154 Warps Used · 24,640 Stellar Jade Spent · Featured 5★ Guaranteed',
        takeaway: 'Soft pity starting at warp 74 (+6%/warp) makes losing a 50/50 cost roughly 24,000–25,600 Stellar Jade on average instead of the 28,800 Jade (180-warp) worst-case ceiling.'
      }
    ];
  }

  // 4z2m. Honkai: Star Rail Pity & Warp Calculator
  if (id === 'honkai-star-rail-pity-calculator') {
    return [
      {
        title: 'Example 1: Targeting E0 Character at 20 Pity (No Guarantee) with 120 Warps',
        scenario: 'A Trailblazer has 20 Character Event pity, no Featured guarantee (50/50 active), 14,400 Stellar Jade, and 30 Star Rail Special Passes while aiming for 1 copy (E0) of a featured 5-star character.',
        inputValues: {
          'Banner & Target': 'Character Event Warp · E0 (1 copy)',
          'Starting State': '20 pity · Guarantee Off (50/50)',
          'Owned Resources': '14,400 Stellar Jade + 30 Passes = 120 warps'
        },
        calculation: 'Available warps = 30 + floor(14,400 / 160) = 120 warps. Guaranteed worst case = (90 − 20) + 90 = 160 warps (25,600 Jade eq.), which is 40 warps more than currently owned. Across 10,000 Monte Carlo trials with soft pity starting at warp 74 (+6%/warp), 120 warps wins the 50/50 early or hits soft pity within ~65% of runs.',
        result: '120 Available Warps · 160 Worst-Case Warps (40 short of 100% guarantee)',
        takeaway: 'Even when 120 warps clears the first soft-pity cycle comfortably, saving another 40 warps eliminates the risk of missing the banner after a 50/50 loss.'
      }
    ];
  }

  // 4z2n. Honkai: Star Rail Stellar Jade Planner
  if (id === 'honkai-star-rail-stellar-jade-planner') {
    return [
      {
        title: 'Example 1: One Full 42-Day Patch Savings With Monthly Card & Endgame Income',
        scenario: 'A player starts a 42-day patch with 14,500 Stellar Jade, earns 60/day from Daily Training, activates the Express Supply Pass (+90/day), and estimates 100/day average from events and endgame modes.',
        inputValues: {
          'Current Jade & Horizon': '14,500 Stellar Jade · 42 days',
          'Daily Sources': '60 Daily + 90 Monthly Card + 100 Other = 250 Jade/day',
          'Guarantee Benchmarks': '25,600 LC (160 warps) · 28,800 Character (180 warps)'
        },
        calculation: 'Projected earned Jade = 42 × (60 + 90 + 100) = 10,500 Stellar Jade. Total Jade = 14,500 + 10,500 = 25,000 Stellar Jade. Total warps = 25,000 / 160 = 156.25 warps (156 full warps, 40 Jade left).',
        result: '25,000 Total Jade · 156 Warps (600 Jade short of 25,600 LC · 3,800 short of 28,800 Char)',
        takeaway: 'At 250 Jade/day, 3 more days cover the 25,600 Light Cone guarantee and 16 more days secure the 28,800 Character guarantee.'
      }
    ];
  }

  // 4z2o. Honkai: Star Rail Speed & Action Value Calculator
  if (id === 'honkai-star-rail-speed-calculator') {
    return [
      {
        title: 'Example 1: 134 SPD With 40% First-Action Advance & Target 62.50 AV Check',
        scenario: 'A unit has 134 SPD with a 40% battle-start Action Advance effect, and the player also checks how much SPD is needed to hit a 62.50 Action Value turn cadence.',
        inputValues: {
          'Character SPD': '134 SPD',
          'First-Action Advance': '40%',
          'Target Action Value': '62.50 AV'
        },
        calculation: 'Standard AV = 10,000 / 134 = 74.63 AV. Turn 1 AV with 40% advance = 74.63 × (1 − 0.40) = 44.78 AV (saving 29.85 AV on the opener). Required SPD for 62.50 AV = 10,000 / 62.50 = 160.00 SPD (26.00 SPD higher than 134).',
        result: '74.63 Standard AV · 44.78 First AV · 160.00 SPD required for 62.50 AV',
        takeaway: 'A 40% opener advance drops Turn 1 to 44.78 AV, while standard 134 SPD still clears two turns inside Cycle 0 (149.25 ≤ 150 AV).'
      }
    ];
  }

  // 4z2p. Honkai: Star Rail Damage Calculator
  if (id === 'honkai-star-rail-damage-calculator') {
    return [
      {
        title: 'Example 1: Lv 80 Attacker vs Lv 90 Unbroken Enemy With 20% DEF Reduction',
        scenario: 'A manual build has 3,000 ATK, 200% Skill multiplier, 50% DMG Boost, 80% CRIT Rate, and 150% CRIT DMG attacking a Lv 90 unbroken enemy with 20% RES and 20% DEF reduction (0% DEF ignore).',
        inputValues: {
          'Attacker Stats': '3,000 ATK · 200% Skill · 50% DMG Boost · 80% CR / 150% CD · Lv 80',
          'Enemy Stats': 'Lv 90 · 20% RES · 20% DEF Reduction · 0% DEF Ignore',
          'Toughness State': 'Not Weakness-Broken (0.9×)'
        },
        calculation: 'Base DMG = 3,000 × 2.0 = 6,000; DMG Boost = 1.50; DEF mult = (80+80) / ((90+80)×0.80×1.00 + 80+80) = 160 / (136 + 160) = 0.54054; RES mult = 1 − 0.20 = 0.80; Toughness = 0.90. Non-Crit = 6,000 × 1.5 × 0.54054 × 0.8 × 0.9 = 3,502.7. Crit = 3,502.7 × 2.50 = 8,756.8. Average (CRIT_avg = 1 + 0.80×1.50 = 2.20) = 7,705.9.',
        result: 'Non-Crit: 3,502.7 · Crit: 8,756.8 · Average: 7,705.9',
        takeaway: 'Breaking the target\'s Weakness bar lifts Toughness from 0.9 to 1.0 (+11.1% total damage across Non-Crit, Crit, and Average hits).'
      }
    ];
  }

  // 4z2q. Honkai: Star Rail Relic Scorer
  if (id === 'honkai-star-rail-relic-scorer') {
    return [
      {
        title: 'Example 1: Scoring a 9-Roll 4-Liner +15 Relic (CRIT Rate, CRIT DMG, SPD, ATK%)',
        scenario: 'A Trailblazer levels a 4-line 5★ relic to +15 and finishes with CRIT Rate 9.72%, CRIT DMG 19.44%, SPD 5.2, and ATK% 4.75%.',
        inputValues: {
          'CRIT Rate (max 3.24%)': '9.72% (3.00 max rolls · wt 1.00×)',
          'CRIT DMG (max 6.48%)': '19.44% (3.00 max rolls · wt 1.00×)',
          'SPD (max 2.6) & ATK% (max 4.75%)': '5.2 SPD (2.00 rolls · wt 0.80×) · 4.75% ATK% (1.00 roll · wt 0.65×)'
        },
        calculation: 'Total max-roll equivalents = 3.00 + 3.00 + 2.00 + 1.00 = 9.00 / 9 rolls (full 4-liner ceiling). Weighted points = (3.00×1.00 + 3.00×1.00 + 2.00×0.80 + 1.00×0.65) × (100 / 9) = 8.25 × 11.111 = 91.7 / 100. CRIT Value = 2 × 9.72 + 19.44 = 38.88 CV.',
        result: 'Relic Score: 91.7 / 100 (SSS) · 9.00 / 9 Max Rolls · 38.9 CV',
        takeaway: 'All 9 rolls landed cleanly at max benchmark values across top-weighted CRIT, SPD, and ATK% substats.'
      }
    ];
  }

  // 4z2r. Pokémon Catch Rate Calculator
  if (id === 'pokemon-catch-rate-calculator') {
    return [
      {
        title: 'Example 1: Catch Rate 3 Rare Encounter at 1% HP + Sleep With Ultra Ball',
        scenario: 'A trainer lowers a catch-rate-3 target to 1% remaining HP, applies Sleep (2.5× status bonus), and throws Ultra Balls (2× ball bonus) with 451+ Pokédex species caught (2× crit multiplier) and no low-level bonus.',
        inputValues: {
          'Species Base Catch Rate': '3 (Legendary/Rare preset)',
          'Remaining HP & Status': '1% HP · Sleep (2.5×)',
          'Poké Ball & Budget': 'Ultra Ball (2×) · 10 Throws'
        },
        calculation: 'HP factor = (300 − 2×1) / 300 = 298 / 300. Modified catch rate a = (298 / 300) × 3 × 2 × 2.5 = 14.90. Shake value b = 65536 / (255 / 14.90)^(3/16) = 38,579. Catch chance per throw p = (14.90 / 255)^0.75 = 11.79%. Within 10 throws = 1 − (1 − 0.1179)^10 = 71.49%. Expected balls = 1 / 0.1179 = 8.5 balls.',
        result: '11.79% / Throw · 71.49% Within 10 · 8.5 Expected · 19 / 24 Balls (90% / 95%)',
        takeaway: 'Dropping HP to 1% and inflicting Sleep multiplies capture efficiency several times over, while switching to Timer Ball (4× at 10+ turns) lifts per-throw odds even higher.'
      }
    ];
  }

  // 4z2s. Pokémon Damage Calculator
  if (id === 'pokemon-damage-calculator') {
    return [
      {
        title: 'Example 1: Lv 50 Fire Physical STAB vs 2× Target in Sun (Non-Burned)',
        scenario: 'A Level 50 attacker uses an 80-Power Physical Fire move with 150 Attack and STAB (1.5×) against a defender with 100 Defense, 175 Max HP, 2× type effectiveness, and Sun active (1.5× Fire boost).',
        inputValues: {
          'Attacker & Move': 'Lv 50 · Power 80 · Physical Fire · 150 Atk · STAB 1.5×',
          'Defender & Field': '100 Def · 175 Max HP · 2× Effective · Sun (1.5×)'
        },
        calculation: 'Base = floor(floor(floor(2×50/5 + 2) × 80 × 150 / 100) / 50) + 2 = floor(2640 / 50) + 2 = 54. Modifiers: Spread 1.0 × Weather 1.5 × Crit 1.0 × Roll (0.85..1.00) × STAB 1.5 × Type 2.0 × Burn 1.0 = 4.5× on 1.00 roll. Min roll (0.85): floor(54 × 4.5 × 0.85) = 206 HP (117.7%). Max roll (1.00): 243 HP (138.9%).',
        result: '206 – 243 Damage (117.7% – 138.9%) · Guaranteed OHKO (16/16 rolls)',
        takeaway: 'Sun (1.5×) combined with STAB (1.5×) and a 2× weakness guarantees an OHKO on 175 HP with room to spare even on the 0.85 minimum roll.'
      }
    ];
  }

  // 4z2t. Pokémon Stat Calculator
  if (id === 'pokemon-stat-calculator') {
    return [
      {
        title: 'Example 1: Level 50 Adamant (+Atk, −SpA) Build With 252 Atk / 252 Spe / 4 HP EVs',
        scenario: 'A trainer enters Base Stats 80 HP / 100 Atk / 80 Def / 80 SpA / 80 SpD / 100 Spe at Level 50 with all 31 IVs, Adamant nature (+Atk 1.1×, −SpA 0.9×), and a 4 HP / 252 Atk / 252 Spe EV spread (508 of 510 EVs).',
        inputValues: {
          'Level & Nature': 'Level 50 · Adamant (+Atk, −SpA)',
          'IVs & EVs': 'All 31 IVs · 4 HP / 252 Atk / 252 Spe (508 total)'
        },
        calculation: 'HP = floor(((2×80 + 31 + 1) × 50) / 100) + 50 + 10 = 96 + 60 = 156. Attack = floor((floor(((2×100 + 31 + 63) × 50) / 100) + 5) × 1.1) = floor(152 × 1.1) = 167 (min 94 – max 167). Sp. Atk = floor(100 × 0.9) = 90. Speed = 152.',
        result: '156 HP · 167 Atk · 100 Def · 90 SpA · 100 SpD · 152 Spe',
        takeaway: 'Investing 252 EVs plus a boosting 1.1× Nature pushes Base 100 Attack from 120 neutral 0-EV up to 167 at Level 50.'
      }
    ];
  }

  // 4z2u. Pokémon Type Effectiveness Calculator
  if (id === 'pokemon-type-effectiveness-calculator') {
    return [
      {
        title: 'Example 1: Steel / Fairy Defender Across All 18 Attacking Types',
        scenario: 'A trainer evaluates the dual typing Steel / Fairy under the Gen 6–9 18×18 type chart.',
        inputValues: {
          'Defender Primary Type': 'Steel',
          'Defender Secondary Type': 'Fairy'
        },
        calculation: 'Steel is weak (2×) to Fire, Fighting, Ground and resists Normal, Grass, Ice, Flying, Psychic, Bug, Rock, Dragon, Steel, Fairy with Poison 0× immunity. Fairy adds resistance to Fighting, Bug, Dark and immunity to Dragon while introducing Poison (cancelled by Steel 0×) and Steel (1×). Multiplying gives 0 types at 4×; Fire and Ground at 2×; Water, Electric, Fighting, Ghost, Steel at 1×; Normal, Grass, Ice, Flying, Psychic, Rock, Dark, Fairy at 0.5×; Bug at 0.25×; Poison and Dragon at 0×.',
        result: '2× (2) · 1× (5) · 0.5× (8) · 0.25× (1) · 0× (2) = 18 Total Types',
        takeaway: 'Steel neutralizes Fairy\'s Poison weakness completely while Fairy converts Steel\'s Fighting weakness to 1× neutral.'
      }
    ];
  }

  // 4z2v. Pokémon Team Type Coverage Checker
  if (id === 'pokemon-team-type-coverage-checker') {
    return [
      {
        title: 'Example 1: Auditing Fire/Flying + Water/Ground + Steel/Fairy + Dragon Core',
        scenario: 'A four-slot core mixes Slot 1 (Fire/Flying), Slot 2 (Water/Ground), Slot 3 (Steel/Fairy), and Slot 4 (Dragon) with Slots 5–6 left empty.',
        inputValues: {
          'Active Slots': '4 Active Slots (2 Empty)',
          'Goal': 'Check shared ×2/×4 weaknesses & unresisted attackers'
        },
        calculation: 'Across the 4 active slots, Ice hits Slot 1 (1×), Slot 2 (1×), Slot 3 (0.5×), and Slot 4 (2×); Rock hits Slot 1 (4×), Slot 2 (0.5×), Slot 3 (0.5×), and Slot 4 (1×); Electric hits Slot 1 (2×), Slot 2 (0×), Slot 3 (1×), and Slot 4 (0.5×); Grass hits Slot 2 for 4× while Slots 1, 3, and 4 resist it.',
        result: '2 Double Weaknesses (Rock ×4 on Slot 1, Grass ×4 on Slot 2) · 0 Unresisted Types',
        takeaway: 'Pairing Ground and Steel immunities or resistances patches the ×4 Rock and ×2 Electric threats exposed on Slot 1.'
      }
    ];
  }

  // 4z2w. Pokémon Shiny Odds Calculator
  if (id === 'pokemon-shiny-odds-calculator') {
    return [
      {
        title: 'Example 1: Masuda Method + Shiny Charm Confidence Targets',
        scenario: 'A breeder hatches eggs using a foreign parent (Masuda Method) while holding the Shiny Charm.',
        inputValues: {
          'Hunting Method': 'Masuda Method',
          'Shiny Charm': 'Enabled (8 Rolls Total)',
          'Base Rate': '1 / 4,096 per roll'
        },
        calculation: 'Per-egg probability uses p = 1 − (4095 / 4096)^8 ≈ 0.00195146 (0.1951%, or 1 in 512.44). Solving ceil(ln(1 − conf) / ln(1 − p)) gives ceil(ln(0.5) / ln(1 − p)) = 355 eggs for 50% confidence and ceil(ln(0.1) / ln(1 − p)) = 1,179 eggs for 90% confidence.',
        result: '0.1951% Per Egg (1 in 512.44) · 355 Eggs (50%) · 1,179 Eggs (90%)',
        takeaway: 'Even at 8 rolls per egg, budgeting for 90% confidence requires more than double the 1-in-512 average rate.'
      }
    ];
  }

  // 4z2x. Pokémon EV Calculator
  if (id === 'pokemon-ev-calculator') {
    return [
      {
        title: 'Example 1: Minimum EVs to Hit 150 at Level 50 (Base 100, 31 IV, 1.1× Nature)',
        scenario: 'A trainer already allocated 256 EVs across other stats and needs at least 150 in a 1.1× Nature-boosted non-HP stat.',
        inputValues: {
          'Stat Type': 'Non-HP (Atk/Def/SpA/SpD/Spe)',
          'Base / IV / Level': 'Base 100 · 31 IV · Lv 50',
          'Nature & Other EVs': '1.1× Nature · 256 Other EVs',
          'Target Stat': '150'
        },
        calculation: 'Scanning EVs in steps of 4 from 0 to 252 finds EV = 128 yields floor((floor(((200 + 31 + 32) × 50) / 100) + 5) × 1.1) = floor(136 × 1.1) = 149, while EV = 132 yields floor(137 × 1.1) = 150. Total spread EVs = 132 + 256 = 388 ≤ 510.',
        result: 'Minimum Required EV = 132 EVs · Resulting Stat = 150 (122 EVs Free)',
        takeaway: 'Investing 132 EVs reaches the exact 150 benchmark without exceeding the 510 cap or wasting extra EV points.'
      }
    ];
  }

  // 4z2y. Pokémon Experience Calculator
  if (id === 'pokemon-experience-calculator') {
    return [
      {
        title: 'Example 1: Medium Slow Growth From Level 50 to Level 100',
        scenario: 'A trainer wants to raise a starter Pokémon in the Medium Slow EXP group from Level 50 to Level 100.',
        inputValues: {
          'Growth Group': 'Medium Slow',
          'Current Level': '50',
          'Target Level': '100'
        },
        calculation: 'Medium Slow uses floor(6n³/5 − 15n² + 100n − 140). At n = 50, total EXP = 150,000 − 37,500 + 5,000 − 140 = 117,360. At n = 100, total EXP = 1,200,000 − 150,000 + 10,000 − 140 = 1,059,860. Difference = 1,059,860 − 117,360 = 942,500 EXP.',
        result: 'EXP Needed = 942,500 (Lv 50: 117,360 → Lv 100: 1,059,860)',
        takeaway: 'Almost 89% of a Medium Slow Pokémon\'s Level 100 total EXP happens in the second half from Level 50 to 100.'
      }
    ];
  }

  // 4z3. GTA 6 Cheat Code Finder
  if (id === 'gta-6-cheat-code-finder') {
    return [
      {
        title: 'Example 1: Activating the $250,000 Cash Cheat',
        scenario: 'A player finishes the Grand Theft Auto VI main story and wants to test the $250,000 cash cheat without risking their clean story save.',
        inputValues: {
          'Cheat Name': '$250,000 (Player)',
          'Unlock Requirement': 'Finish the story',
          'D-Pad Sequence': 'Up, Right, Down, Left, Up, Left, Down, Right (↑ → ↓ ← ↑ ← ↓ →)'
        },
        calculation: 'Make a clean save first, open the phone (Up), hold L1/LB + press R1/RB, then enter ↑ → ↓ ← ↑ ← ↓ →.',
        result: '$250,000 added instantly (trophies/achievements and saving disabled for the rest of the session)',
        takeaway: 'Saving is disabled while any cheat is active, so cash from the $250,000 cheat cannot be carried into a normal save.'
      },
      {
        title: 'Example 2: Checking Unconfirmed vs Undiscovered Cheats',
        scenario: 'A player filters by Filters or searches "tank" to see which cheat inputs are verified versus still locked behind challenges.',
        inputValues: {
          'Videotape (Filters)': 'Complete 50 activities with your partner',
          'Hauners Rhino Tank (Vehicle)': 'Complete all survival challenges'
        },
        calculation: 'Videotape shows ↓ ↓ ↑ → → ↑ ← ← → ↓ with the "Unconfirmed — reported by one source so far" note; Hauners Rhino Tank shows "Input not yet discovered".',
        result: 'Verified: 19 | Unconfirmed: 2 | Not yet discovered: 40 (61 total)',
        takeaway: 'Every cheat remains locked until the story credits roll and its specific unlock challenge is completed.'
      }
    ];
  }

  // 4z4. Palworld Passive Inheritance Odds Calculator
  if (id === 'palworld-passive-inheritance-calculator') {
    return [
      {
        title: 'Example 1: Clean 4-Passive Breeding Pool (Extras Allowed, No Cake)',
        scenario: 'Breeding two parents that together have 4 unique desired passives (2+2, 3+1, or 4+0 split) without a Special Cake.',
        inputValues: {
          'Pool P': '4 unique passives',
          'Desired D': '4 passives',
          'Mode & Cake': 'Extras allowed · Special Cake OFF'
        },
        calculation: 'Only k = 4 inherits all 4 passives: 0.10 × C(0,0) / C(4,4) = 0.10 = 10.00%. Expected eggs = ceil(1 / 0.10) = 10 eggs; 90% chance = ceil(ln(0.10) / ln(0.90)) = 22 eggs.',
        result: '10.00% per egg (10 expected eggs · 22 eggs for 90% chance)',
        takeaway: 'Using a Special Cake on the same clean Pool 4 locks inheritance to 4 from the pool, raising odds to 100.00% (1 egg).'
      },
      {
        title: 'Example 2: Extra Unwanted Passive in the Pool (Pool 5 vs Pool 8)',
        scenario: 'Adding just one extra unwanted passive to the parent pool (Pool 5) or having 8 unique passives (Pool 8) while wanting 4 passives.',
        inputValues: {
          'Pool 5 / Want 4': 'Extras allowed · Special Cake OFF',
          'Pool 8 / Want 4': 'Extras allowed · Special Cake OFF'
        },
        calculation: 'Pool 5: 0.10 × 1 / C(5,4) = 0.10 / 5 = 2.00% (50 eggs). Pool 8: 0.10 × 1 / C(8,4) = 0.10 / 70 = 0.14% (700 eggs).',
        result: 'Pool 5: 2.00% (50 eggs) · Pool 8: 0.14% (700 eggs)',
        takeaway: 'With Special Cake ON, Pool 5 / Want 4 rises to 20.00% (5 eggs) and Pool 8 / Want 4 rises to 1.43% (70 eggs).'
      }
    ];
  }

  // 4z5. Palworld Egg Incubation Time Calculator
  if (id === 'palworld-egg-incubation-calculator') {
    return [
      {
        title: 'Example 1: Normal World (Setting 1 h) Across All Egg Sizes at 0% Bonus',
        scenario: 'Comparing Regular (rarity 1–4), Large (rarity 5–7), and Huge (rarity 8–20) eggs in a fresh Palworld 1.0 Normal world with no temperature speed bonus.',
        inputValues: {
          'World Setting': 'Normal (1 h)',
          'Speed Bonus': '0%',
          'Size Divisors': 'Regular ÷12 · Large ÷2 · Huge ÷1'
        },
        calculation: 'Regular = 1 × 3,600 ÷ 12 = 300 s (5m 0s). Large = 1 × 3,600 ÷ 2 = 1,800 s (30m 0s). Huge = 1 × 3,600 ÷ 1 = 3,600 s (1h 0m).',
        result: 'Regular: 5m 0s · Large: 30m 0s · Huge: 1h 0m',
        takeaway: 'Palworld 1.0 halved new-world Normal and Hard defaults to 1 h and 2 h, while Casual/Easy is 0.5 h (2m 30s / 15m / 30m).'
      },
      {
        title: 'Example 2: Classic Dedicated Server (72 h) with Comfort Speed Bonus',
        scenario: 'Hatching a Huge egg with +100% temperature bonus and a Regular egg with +50% temperature bonus on an older 72 h dedicated server.',
        inputValues: {
          'World Setting': 'Dedicated server default (72 h)',
          'Huge Egg Speed': '+100%',
          'Regular Egg Speed': '+50%'
        },
        calculation: 'Huge (+100%) = 72 × 3,600 ÷ 1 ÷ 2 = 129,600 s (36h 0m / 1d 12h). Regular (+50%) = 72 × 3,600 ÷ 12 ÷ 1.5 = 14,400 s (4h 0m).',
        result: 'Huge (+100%): 36h 0m (1d 12h) · Regular (+50%): 4h 0m',
        takeaway: 'Keeping the incubator at a comfortable temperature for the egg\'s element at +100% cuts hatch time in half; setting PalEggDefaultHatchingTime to 0 hatches instantly.'
      }
    ];
  }

  // 4. Roblox Robux Tax / DevEx / Developer Earnings Calculators (per-slug unique ex1)
  if (slug === 'robux-tax-calculator') {
    return [
      {
        title: 'Example 1: Setting Gamepass Price to Receive Exactly 100 Robux',
        scenario: 'A Roblox developer wants to earn exactly 100 net Robux after Roblox deducts the mandatory 30% marketplace fee.',
        inputValues: { 'Desired Net Earnings': '100 R$', 'Roblox Marketplace Tax': '30%' },
        calculation: 'Gross Price = Desired Net ÷ (1 - 0.30) = 100 ÷ 0.70 = 142.85 -> Rounded up = 143 Robux.',
        result: 'List Price: 143 Robux (You receive 100 Robux, Roblox fee is 43 Robux)',
        takeaway: 'If you priced it at 130 Robux, you would only receive 91 Robux due to 30% tax on the gross total.'
      },
      {
        title: 'Example 2: Selling a 500 R$ Developer Product After 30% Fee',
        scenario: 'A creator prices an in-experience Developer Product at 500 Robux and checks net creator proceeds.',
        inputValues: { 'Listed Price': '500 R$', 'Creator Share': '70%' },
        calculation: 'Net Robux = floor(500 × 0.70) = 350 Robux. Marketplace Fee = 500 − 350 = 150 Robux.',
        result: 'Net Creator Earnings: 350 Robux (150 R$ Marketplace Fee)',
        takeaway: 'Every Roblox gamepass and developer product retains 70% for the creator, floored to the nearest whole Robux.'
      }
    ];
  }

  if (slug === 'roblox-devex-calculator') {
    return [
      {
        title: 'Example 1: Cashing Out 50,000 Earned Robux via DevEx',
        scenario: 'A creator meets the 30,000 Robux minimum DevEx threshold and submits an exchange request for 50,000 earned Robux.',
        inputValues: { 'Earned Robux': '50,000 R$', 'Official DevEx Rate': '$0.0038 USD per Robux' },
        calculation: 'Gross DevEx Payout = 50,000 × $0.0038 = $190.00 USD.',
        result: 'Gross Cash Payout: $190.00 USD (Before local W-9 / W-8BEN tax)',
        takeaway: 'DevEx requires 13+ age verification, government ID, and clean Earned Robux from gamepasses or UGC sales.'
      },
      {
        title: 'Example 2: Checking the 30,000 Robux Minimum DevEx Threshold',
        scenario: 'An emerging developer checks the exact USD value of Roblox’s 30,000 Earned Robux minimum DevEx cash-out tier.',
        inputValues: { 'Minimum Threshold': '30,000 R$', 'DevEx Multiplier': '$0.0038/R$' },
        calculation: 'Minimum Payout = 30,000 × $0.0038 = $114.00 USD.',
        result: 'Minimum Eligible DevEx Cashout: $114.00 USD',
        takeaway: 'Robux purchased directly or received from limited trading cannot be submitted through DevEx.'
      }
    ];
  }

  if (slug === 'roblox-gamepass-revenue-calculator') {
    return [
      {
        title: 'Example 1: Monthly Gamepass Revenue from 1,200 VIP Pass Sales',
        scenario: 'An experience sells 1,200 VIP gamepasses in a month at 250 Robux each.',
        inputValues: { 'Monthly Sales': '1,200 units', 'Gamepass Price': '250 R$' },
        calculation: 'Gross Revenue = 1,200 × 250 = 300,000 R$. Net Revenue (70%) = 300,000 × 0.70 = 210,000 Robux ($798.00 USD at $0.0038/R$).',
        result: 'Net Creator Earnings: 210,000 R$ (~$798.00 USD DevEx)',
        takeaway: 'Offering tiered passes (e.g., 250 R$ VIP + 99 R$ Trail Pass) lifts average revenue per paying visitor.'
      },
      {
        title: 'Example 2: Projecting Visitor Conversion at 10,000 Daily Visits',
        scenario: 'An experience averages 10,000 daily visits with a 1.5% gamepass conversion rate on a 149 R$ pass.',
        inputValues: { 'Daily Visits': '10,000', 'Conversion Rate': '1.5%', 'Pass Price': '149 R$' },
        calculation: 'Monthly Sales = 10,000 × 30 × 0.015 = 4,500 sales. Net per sale = floor(149 × 0.70) = 104 R$. Monthly Net = 4,500 × 104 = 468,000 R$.',
        result: 'Monthly Net: 468,000 R$ (~$1,778.40 USD DevEx)',
        takeaway: 'Floor rounding on individual gamepass prices affects high-volume totals—149 R$ yields 104 R$, whereas 150 R$ yields 105 R$.'
      }
    ];
  }

  // 5. Fortnite XP / Battle Pass / Level / XP Required Calculators (per-slug unique ex1, zero eDPI)
  if (slug === 'fortnite-xp-calculator') {
    return [
      {
        title: 'Example 1: Level 1 to Level 100 Battle Pass Daily Target Pacing',
        scenario: 'A player starts a new 70-day Fortnite season and wants to reach Level 100 for all Battle Pass cosmetics before season end.',
        inputValues: { 'Target Level': '100', 'Days Remaining': '70 days', 'XP per Level': '80,000 XP' },
        calculation: 'Total XP Required = (100 - 1) × 80,000 = 7,920,000 XP. Daily Target = 7,920,000 ÷ 70 = 113,142 XP per day (~1.4 levels daily).',
        result: 'Daily XP Target: 113,143 XP (Completing 3 Daily Match Quests + 20 mins Creative)',
        takeaway: 'Achieving the 3 Daily Match Quests awards 60,000 XP instantly, leaving only 53,000 XP from regular battle royale or creative play.'
      },
      {
        title: 'Example 2: Reaching Level 200 for All Bonus Super Styles',
        scenario: 'A dedicated player wants the glowing Super Level Styles at Level 200 with 30 days left in the season while currently at Level 95.',
        inputValues: { 'Current Level': '95', 'Target Level': '200', 'Days Left': '30 days' },
        calculation: 'Remaining Levels = 105 levels. XP needed = 105 × 80,000 = 8,400,000 XP. Daily pacing = 8,400,000 ÷ 30 = 280,000 XP per day (3.5 levels/day).',
        result: 'Daily XP Target: 280,000 XP / day',
        takeaway: 'Utilize LEGO Fortnite sandbox AFK XP and Fortnite Festival jam stages to earn up to 400,000 passive XP per day.'
      },
      {
        title: 'Example 3: Planning the Final 10 Levels of the Season',
        scenario: 'A player is at Level 90 and wants to reach Level 100 before the season ends.',
        inputValues: { 'Current Level': '90', 'Target Level': '100', 'XP per Level': '80,000', 'Daily XP Earned': '50,000' },
        calculation: 'Levels remaining = 100 − 90 = 10. Total XP needed = 10 × 80,000 = 800,000 XP. Days needed = 800,000 ÷ 50,000 = 16 days.',
        result: '800,000 XP total — about 16 days at 50,000 XP per day',
        takeaway: 'Work backwards from the season end date: if fewer than 16 days remain, add XP sources (Creative maps, LEGO/Festival passive XP) or the target level will be missed.'
      }
    ];
  }

  if (slug === 'fortnite-battle-pass-calculator') {
    return [
      {
        title: 'Example 1: Mid-Season Battle Pass Pacing Toward Level 200 Super Styles',
        scenario: 'A player is at Level 95 with 30 days left in a 75-day Fortnite season and checks their daily level pacing for Level 200.',
        inputValues: { 'Current Level': '95', 'Target Level': '200', 'Days Remaining': '30 of 75 days' },
        calculation: 'Expected Level Today = (45 ÷ 75) × 200 = Level 120 (25 levels behind). Required Daily Pace = (200 − 95) ÷ 30 = 3.5 levels/day (280,000 XP/day).',
        result: 'Behind Pace by 25 Levels · Need 3.5 Levels / Day (280,000 XP)',
        takeaway: 'Stack Weekly Quests alongside daily Creative XP caps whenever your current level trails Expected Level Today.'
      },
      {
        title: 'Example 2: Checking Standard Tier 100 Trajectory on Day 25',
        scenario: 'A casual player at Level 40 checks whether they are on track for Level 100 on Day 25 of a 75-day season.',
        inputValues: { 'Current Level': '40', 'Target Level': '100', 'Season Progress': 'Day 25 of 75' },
        calculation: 'Expected Level Today = (25 ÷ 75) × 100 = 33.3. Remaining Pace = (100 − 40) ÷ 50 = 1.2 levels/day (96,000 XP/day).',
        result: 'Ahead by 6.7 Levels · Only 1.2 Levels / Day Needed',
        takeaway: 'Staying above the linear season line early prevents late-season grind pressure.'
      }
    ];
  }

  if (slug === 'fortnite-level-calculator') {
    return [
      {
        title: 'Example 1: Converting 4,425,000 Total Season XP into Exact Level',
        scenario: 'A player checks their exact Fortnite season level, remainder progress, and Battle Stars earned from 4,425,000 cumulative XP.',
        inputValues: { 'Total Season XP': '4,425,000 XP', 'XP Per Level': '80,000 XP' },
        calculation: 'Current Level = floor(4,425,000 ÷ 80,000) + 1 = 55 + 1 = Level 56. Remainder = 4,425,000 mod 80,000 = 25,000 XP (31.25% to Lv 57); XP to Next = 55,000 XP; Battle Stars = 55 × 5 = 275.',
        result: 'Level 56 (31.25%) · 55,000 XP to Lv 57 · 275 Battle Stars',
        takeaway: 'Every 80,000 XP milestone adds +1 season level and +5 Battle Stars uniformly from Level 1 to Level 1000.'
      },
      {
        title: 'Example 2: Verifying Level 101 & Battle Star Total at 8,000,000 XP',
        scenario: 'Checking cumulative rank progress once a player crosses 8,000,000 season XP.',
        inputValues: { 'Total Season XP': '8,000,000 XP', 'XP Per Level': '80,000 XP' },
        calculation: 'Level = floor(8,000,000 ÷ 80,000) + 1 = 100 + 1 = Level 101. Remainder = 0 XP. Battle Stars unlocked = 100 × 5 = 500 Stars.',
        result: 'Level 101 · 80,000 XP to Lv 102 · 500 Battle Stars',
        takeaway: 'Crossing 7,920,000 XP reaches Level 100 (all main Battle Pass pages), while 8,000,000 XP begins Bonus Rewards.'
      }
    ];
  }

  if (slug === 'fortnite-xp-required-calculator') {
    return [
      {
        title: 'Example 1: Calculating Exact XP & Matches from Level 50 to Level 100',
        scenario: 'A player at Level 50 wants to know how many Battle Royale matches or Creative hours are needed to reach Level 100.',
        inputValues: { 'Start Level': '50', 'End Level': '100', 'XP Per Level': '80,000 XP' },
        calculation: 'Delta XP = (100 − 50) × 80,000 = 4,000,000 XP. BR Matches (~15k XP/match) = ceil(4,000,000 ÷ 15,000) = 267 matches. Creative Hours = 4,000,000 ÷ 240,000 = 16.67 hours.',
        result: '4,000,000 XP Needed (~267 BR Matches or 16.7 Creative Hours)',
        takeaway: 'Combining Story and Weekly quests (25k–40k XP each) sharply cuts the raw match count required.'
      },
      {
        title: 'Example 2: Bridging the Final 25 Levels (175 → 200)',
        scenario: 'Estimating the remaining grind between Level 175 and the Level 200 Super Styles cap.',
        inputValues: { 'Start Level': '175', 'End Level': '200' },
        calculation: 'Delta XP = (200 − 175) × 80,000 = 2,000,000 XP. Equivalent to ceil(2,000,000 ÷ 15,000) = 134 matches or 8.33 Creative hours.',
        result: '2,000,000 XP Needed (~134 BR Matches or 8.3 Creative Hours)',
        takeaway: 'Use daily 400k Creative XP resets across 5 days to clear the final 25 levels without burnout.'
      }
    ];
  }

  // 5b. Fortnite eDPI & Pro Sensitivity Calculator (exact slug only)
  if (slug === 'fortnite-edpi-calculator') {
    return [
      {
        title: 'Example 1: Matching Pro Player eDPI with Custom Mouse DPI',
        scenario: 'A player has an 800 DPI mouse and wants to match professional player Peterbot\'s 48 eDPI setting.',
        inputValues: { 'Mouse Hardware DPI': '800 DPI', 'Target eDPI': '48.0' },
        calculation: 'In-Game Sensitivity = Target eDPI ÷ Hardware DPI = 48.0 ÷ 800 = 0.060 (6.0% in Fortnite settings).',
        result: 'Fortnite In-Game Sensitivity: 6.0% (X and Y Axis)',
        takeaway: 'Standardizing your eDPI between 40 and 64 provides the ideal balance between shotgun flick speed and assault rifle tracking accuracy.'
      },
      {
        title: 'Example 2: Checking Aggressive Box-Fight Sensitivity (Clix Benchmark)',
        scenario: 'A player running 800 DPI with 8.5% in-game X/Y sensitivity compares their effective DPI against FNCS aggressive benchmark settings.',
        inputValues: { 'Mouse Hardware DPI': '800 DPI', 'In-Game Sensitivity': '8.5%' },
        calculation: 'eDPI = 800 × (8.5 ÷ 100) × 10 = 68.0 eDPI (matches Clix\'s 8.5% @ 800 DPI benchmark).',
        result: 'Effective DPI: 68.0 eDPI (Upper-Meta Hybrid Aim)',
        takeaway: 'Higher eDPI values between 60 and 75 accelerate fast 180-degree edit turns while staying within the 45–75 pro meta window.'
      }
    ];
  }

  // 6a. Pokémon GO Evolution XP Planner (500 XP flat, 30-min Lucky Egg, loop, no level curves)
  if (slug === 'pokemon-go-evolution-xp-planner') {
    return [
      {
        title: 'Example 1: 80 Pokémon, 500 Candy, Cost 12 (Transfer OFF)',
        scenario: 'Planning a mass evolution session with 80 unevolved Pokémon, 500 candy on hand, 12 candy cost per evolution, and transfer optimisation OFF at 30 seconds per evolution.',
        inputValues: { 'Unevolved Pokémon': '80', 'Candy on Hand': '500', 'Candy Cost': '12', 'Transfer Toggle': 'OFF' },
        calculation: 'Iterative loop runs 45 evolutions leaving 5 candy. At 500 XP base: 22,500 XP (no egg), 45,000 XP (Lucky Egg 2×), 90,000 XP (Lucky Egg 2× + Event ×2); ceil(45 / 60) = 1 Lucky Egg.',
        result: '45 Evolutions | 5 Candy Left | 45,000 XP (Egg) | 1 Lucky Egg',
        takeaway: 'Every evolution refunds 1 candy immediately, allowing 45 evolutions instead of floor(500 / 12) = 41.'
      },
      {
        title: 'Example 2: 80 Pokémon, 500 Candy, Cost 12 (Transfer ON)',
        scenario: 'Enabling transfer optimisation so each evolved Pokémon is transferred for +1 additional candy (net 10 candy per evolution after initial 12 cost).',
        inputValues: { 'Unevolved Pokémon': '80', 'Candy on Hand': '500', 'Candy Cost': '12', 'Transfer Toggle': 'ON' },
        calculation: 'Iterative loop reaches 49 evolutions with 10 candy left; with Lucky Egg ON (×2), total XP = 49 × 500 × 2 = 49,000 XP.',
        result: '49 Evolutions | 10 Candy Left | 49,000 XP (Lucky Egg)',
        takeaway: 'Transferring evolved Pokémon stretches 500 candy to 4 extra evolutions (+4,000 XP with a Lucky Egg).'
      }
    ];
  }

  // 6b. Wuthering Waves Damage Calculator (manual inputs only, community estimate)
  if (slug === 'wuwa-damage-calculator') {
    return [
      {
        title: 'Example 1: Matched Level 90 Resonator vs Level 90 Enemy (10% RES)',
        scenario: 'Estimating damage with 2,000 Total ATK, 300% Skill Multiplier, 40% DMG Bonus, 20% Deepen, 70% CRIT Rate, 250% CRIT DMG, 0% DEF Ignore, and 10% Enemy RES.',
        inputValues: { 'ATK / Skill%': '2,000 / 300%', 'DMG% / Deepen%': '40% / 20%', 'CRIT': '70% / 250%', 'Lv / RES': '90 vs 90 / 10%' },
        calculation: 'Enemy DEF = 8×90+792 = 1,512; DEF mod = 1520 / (1520 + 1512) = 0.501319; RES mod = 0.90; Expected CRIT factor = 1 + 0.70 × (2.5 − 1) = 2.05.',
        result: 'Non-Crit: 4,547.97 | Crit Hit: 11,369.92 | Expected: 9,323.34',
        takeaway: 'Community estimate — Kuro Games has not published an official damage formula. Results are approximations.'
      }
    ];
  }

  // 6b2. Wuthering Waves Convene Simulator
  if (slug === 'wuwa-convene-simulator') {
    return [
      {
        title: 'Example 1: Losing 50/50 on Featured Resonator Convene vs 100% Weapon Guarantee',
        scenario: 'A Rover starts at 0 pity on Featured Resonator Convene, pulls a Standard 5-star Resonator at pull 71 under the estimated soft pity ramp, and continues to pull 73 of the next cycle for the guaranteed Featured 5-star Resonator.',
        inputValues: {
          'Banner Mode': 'Featured Resonator Convene (50/50)',
          '1st 5★ Drop': 'Standard 5-star Resonator at Pull 71',
          '2nd 5★ Drop': 'Featured 5-star Resonator at Pull 73 (Guaranteed)'
        },
        calculation: 'Total Convenes = 71 + 73 = 144 pulls (below the 160-pull worst case). Total Astrite spent = 144 × 160 = 23,040 Astrite (144 Radiant Tides). By comparison, Featured Weapon Convene is 100% guaranteed within 80 pulls (12,800 Astrite max).',
        result: '144 Convenes · 23,040 Astrite Spent · Featured 5★ Obtained',
        takeaway: 'Losing the 50/50 on Featured Resonator Convene sets your guarantee flag until the next 5-star drops (capped at 160 pulls), while Featured Weapon Convene skips the 50/50 completely (80 pulls max).'
      }
    ];
  }

  // 6c. ZZZ Agent Damage Calculator (manual inputs, direct/standard DMG only)
  if (slug === 'zzz-agent-damage-calculator') {
    return [
      {
        title: 'Example 1: Level 60 Agent Stun-Window Direct Attack',
        scenario: 'Evaluating a Level 60 Agent (Level Factor 794) with 3,000 ATK, 200% Skill, 50% DMG Bonus, 60% CRIT Rate, 150% CRIT DMG, 10% DMG Taken Increase, and 150% Stunned Multiplier against a 794 DEF, 20% RES enemy.',
        inputValues: { 'ATK / Skill%': '3,000 / 200%', 'DMG% / CRIT': '50% / 60% / 150%', 'Enemy DEF / RES': '794 / 20%', 'DMG Taken / Stun': '+10% / 150%' },
        calculation: 'Base = 6,000; DMG Bonus = 1.5; DEF Mult = 794 / (794 + 794) = 0.5; RES Mult = 0.8; DMG Taken = 1.1; Stunned = 1.5; Average CRIT Mult = 1.9.',
        result: 'Average DMG: 11,286 | Non-Crit: 5,940 | Crit Hit: 14,850',
        takeaway: 'Applies direct / standard Zenless Zone Zero damage multipliers across non-crit, crit hit, and average expected damage.'
      }
    ];
  }

  // 6c2. ZZZ Signal Search Simulator
  if (slug === 'zzz-signal-search-simulator') {
    return [
      {
        title: 'Example 1: Losing 50/50 on Exclusive Channel vs 75/25 Guarantee on W-Engine Channel',
        scenario: 'A Proxy starts at 0 pity on Exclusive Channel, hits a Standard S-Rank Agent at search 77 under the community-estimated soft pity ramp (+6 pts/pull from 74), and continues to search 79 of the next cycle for the guaranteed Featured S-Rank Agent.',
        inputValues: {
          'Channel Mode': 'Exclusive Channel (50/50)',
          '1st S-Rank Drop': 'Standard S-Rank Agent at Search 77',
          '2nd S-Rank Drop': 'Featured S-Rank Agent at Search 79 (Guaranteed)'
        },
        calculation: 'Total Searches = 77 + 79 = 156 searches (within the 180-search worst case). Total Polychrome spent = 156 × 160 = 24,960 Polychrome (156 Encrypted Master Tapes). Separately, W-Engine Channel tracks its own 80-pity counter with a 75/25 split (160 searches / 25,600 Polychrome worst case).',
        result: '156 Searches · 24,960 Polychrome Spent · Featured S-Rank Obtained',
        takeaway: 'Losing the 50/50 on Exclusive Channel activates a guarantee for your next S-Rank within that channel family, while W-Engine Channel maintains an independent 75/25 pity counter.'
      }
    ];
  }

  // 6c3. OSRS Skill XP Calculator
  if (slug === 'osrs-skill-xp-calculator') {
    return [
      {
        title: 'Example 1: Planning Level 70 (737,627 XP) to Level 99 (13,034,431 XP) at 100,000 XP/hr',
        scenario: 'A player starts at Level 70 Attack (737,627 XP) targeting Level 99 (13,034,431 XP) using user-entered rates of 120 XP per action and 100,000 XP per hour.',
        inputValues: {
          'Skill': 'Attack (shared 23-skill curve)',
          'Current XP': '737,627 (Level 70)',
          'Target Level': '99 (13,034,431 XP)',
          'User-Entered Rates': '120 XP/action · 100,000 XP/hr'
        },
        calculation: 'XP Remaining = 13,034,431 − 737,627 = 12,296,804 XP. XP to Level 71 = 814,445 − 737,627 = 76,818 XP. Actions = ceil(12,296,804 ÷ 120) = 102,474 actions. Hours = 12,296,804 ÷ 100,000 = 122.97 hours.',
        result: '12,296,804 XP Remaining · 102,474 Actions · 122.97 Hours',
        takeaway: 'Because Level 92 (6,517,253 XP) is half of Level 99 (13,034,431 XP), hitting Level 70 still leaves roughly 94.3% of the total XP grind ahead.'
      }
    ];
  }

  if (slug === 'osrs-combat-level-calculator') {
    return [
      {
        title: 'Example 1: Mid-Game Melee Account Checking Next Combat Level XP',
        scenario: 'Evaluating Attack 70, Strength 75, Defence 70, Hitpoints 74, Prayer 52, Ranged 60, and Magic 65.',
        inputValues: {
          'Base Stats': 'Defence 70 · Hitpoints 74 · Prayer 52',
          'Melee Stats': 'Attack 70 · Strength 75',
          'Ranged / Magic': 'Ranged 60 · Magic 65'
        },
        calculation: 'Base = 0.25 × (70 + 74 + floor(52/2)) = 0.25 × 170 = 42.50. Melee = 0.325 × (70 + 75) = 47.125. Ranged = 0.325 × 90 = 29.25. Magic = 0.325 × 97 = 31.525. Raw = 42.50 + 47.125 = 89.625 → Combat 89.',
        result: 'Combat Level 89 · Dominant Style: Melee · +2 Attack (or +2 Prayer) reaches Combat 90',
        takeaway: 'Comparing exact XP deltas across all 7 skills reveals whether a Prayer, Defence, or Melee upgrade reaches the next integer combat level for the least XP.'
      }
    ];
  }

  if (slug === 'osrs-max-hit-calculator') {
    return [
      {
        title: 'Example 1: Maxed Melee Worked Check (99 Str, Super Strength, Piety, Aggressive, +128 Bonus)',
        scenario: 'Computing Effective Strength E and Base Max Hit under the +8 convention with Strength 99, Super strength, Piety, Aggressive stance, and +128 Strength bonus.',
        inputValues: {
          'Strength Level': '99',
          'Potion & Prayer': 'Super strength (+19 → 118) · Piety (×1.23 → floor 145)',
          'Stance & Gear Bonus': 'Aggressive (+3) · +128 Strength bonus'
        },
        calculation: 'Boosted = 99 + 5 + floor(0.15 × 99) = 118. After Prayer = floor(118 × 1.23) = 145. Effective Strength E = 145 + 3 + 8 = 156. MaxHit = floor((156 × (128 + 64) + 320) / 640) = floor(30,272 / 640) = 47.',
        result: 'Effective Strength E = 156 · Melee Max Hit = 47',
        takeaway: 'Every +8 constant in Effective Strength adds directly before gear scaling; entering an optional special multiplier (e.g., 1.375) scales the 47 base hit to 64.'
      }
    ];
  }

  if (slug === 'osrs-dps-calculator') {
    return [
      {
        title: 'Example 1 (Melee): 99 Atk/Str (Super Combat, Piety, Aggressive, 4-Tick) vs Target Defence 100 (+50)',
        scenario: 'Evaluating Melee DPS against a 250 HP user-entered target with Attack 99, Strength 99, +120 Attack bonus, +128 Strength bonus, 4-tick attack speed, Defence 100, and +50 Defence bonus.',
        inputValues: {
          'Player Stats & Buffs': 'Atk 99 · Str 99 · Super combat (+19) · Piety (×1.23) · Aggressive',
          'Gear & Speed': '+120 Atk · +128 Str · 4 ticks (2.4s)',
          'User Target Stats': 'Defence 100 · Defence Bonus +50 · 250 HP'
        },
        calculation: 'E_att = floor(118×1.23) + 0 + 8 = 153 → A = 153 × (120+64) = 28,152. E_str = 156 → MaxHit = 47. D = (100+9) × (50+64) = 12,426. HitChance = 77.93%. DPS = (0.7793 × 47) / (2 × 0.6 × 4) = 7.630.',
        result: 'Max Hit: 47 · Hit Chance: 77.93% · DPS: 7.630 · TTK: 32.76s',
        takeaway: 'Every +1 Attack roll advantage when A > D raises Hit Chance smoothly, while lowering attack speed ticks increases DPS inversely.'
      },
      {
        title: 'Example 2 (D1 Ranged): 99 Ranged, Ranging Potion, Rigour, Accurate, +49 Str / +100 Atk (4-Tick)',
        scenario: 'Evaluating Ranged DPS with Ranging potion (+13 → 112), Rigour (1.23 Str / 1.20 Atk), Accurate (+3), +49 Ranged Strength, +100 Ranged Attack, and 4-tick speed against Target Defence 100 / +50 Ranged Defence.',
        inputValues: {
          'Player Setup': '99 Ranged · Ranging (+13 → 112) · Rigour · Accurate (+3)',
          'Gear & Speed': '+100 Ranged Atk · +49 Ranged Str · 4 ticks',
          'Target Stats': 'Defence 100 · Ranged Defence +50'
        },
        calculation: 'EffStr = 148 → MaxHit = 26. EffAtt = floor(112×1.20) + 3 + 8 = 145 → A = 145 × 164 = 23,780. D = 109 × 114 = 12,426. HitChance = 1 − 12,428 / (2×23,781) = 73.87% (73.9%). DPS = (0.7387 × 26) / (2 × 0.6 × 4) = 4.001.',
        result: 'Max Hit: 26 · Hit Chance: 73.9% (73.87%) · DPS: 4.00',
        takeaway: 'Rigour applies 1.23 to Ranged Strength and 1.20 to Ranged Attack; crossbows keep base speed on Rapid unless explicitly overridden.'
      },
      {
        title: 'Example 3 (D2 PvM Magic): 99 Magic, Augury, Fire Surge (+23% Dmg), +50 Atk vs NPC Magic 150 (+100)',
        scenario: 'Evaluating PvM Magic DPS with 99 Magic (no boost), Augury (×1.25 Atk, +4% Dmg), +19% verified gear (+23% total), Fire Surge (base 24, 5 ticks), and +50 Magic Attack against an NPC with Magic 150 and +100 Magic Defence.',
        inputValues: {
          'Player Setup': '99 Magic · Augury (×1.25) · +50 Magic Atk · +23% Total Dmg',
          'Spell & Speed': 'Fire Surge (24 base) · 5 ticks',
          'Target PvM Stats': 'NPC Magic 150 · NPC Magic Defence +100'
        },
        calculation: 'MaxHit = floor(24 × 1.23) = 29. EffMagic = floor(99 × 1.25) + 0 + 8 = 131 → A = 131 × 114 = 14,934. D = (150 + 9) × (100 + 64) = 26,076. HitChance = 14,934 / (2 × 26,077) = 28.63% (28.6%). DPS = (0.2863 × 29) / (2 × 0.6 × 5) = 1.384.',
        result: 'Max Hit: 29 · Hit Chance: 28.6% (28.63%) · DPS: 1.38',
        takeaway: 'In PvM Magic, NPC Defence level is irrelevant — only the target’s Magic level and Magic Defence bonus set Defence Roll D.'
      }
    ];
  }

  if (slug === 'osrs-prayer-calculator') {
    return [
      {
        title: 'Example 1: Level 1 to Level 99 at a Gilded Altar (Dragon vs Superior Dragon Bones)',
        scenario: 'Comparing total bones required from Level 1 (0 XP) to Level 99 (13,034,431 XP) at a Gilded Altar with both burners lit (3.5×).',
        inputValues: {
          'XP Range': 'Level 1 (0 XP) → Level 99 (13,034,431 XP)',
          'Method': 'Gilded Altar (both burners, 3.5×)',
          'Bones Compared': 'Dragon bones (252 XP) vs Superior dragon bones (525 XP, req 70 Prayer)'
        },
        calculation: 'Dragon bones = ceil(13,034,431 ÷ 252) = 51,724 bones. Superior dragon bones = ceil(13,034,431 ÷ 525) = 24,828 bones (~24,800; Level 70 required).',
        result: '51,724 Dragon bones · 24,828 Superior dragon bones (Gilded Altar)',
        takeaway: 'Using Chaos Altar (3.5× with 50% bone-save, ~504 XP per Dragon bone) halves expected bone consumption to 25,862 Dragon bones.'
      }
    ];
  }

  if (slug === 'osrs-slayer-points-calculator') {
    return [
      {
        title: 'Example 1: Fresh Streak With Duradel (Tasks 1–10)',
        scenario: 'Starting from 0 completed tasks with Duradel (15 base points) and projecting 10 tasks to hit the first ×5 milestone.',
        inputValues: {
          'Slayer Master': 'Duradel (15 base points)',
          'Current Streak': '0 (next task is #1)',
          'Upcoming Tasks': '10'
        },
        calculation: 'Tasks #1–4 = 0 pts each. Tasks #5–9 = 5 × 15 = 75 pts. Task #10 (10th milestone ×5) = 15 × 5 = 75 pts. Total = 150 points over 10 tasks.',
        result: '150 Total Points over 10 Tasks · 0 + 75 + 75 = 150',
        takeaway: 'Clearing tasks 1–4 pays 0 points, after which every 10th, 50th, 100th, 250th, and 1000th task applies the largest milestone multiplier.'
      }
    ];
  }

  if (slug === 'osrs-drop-rate-calculator') {
    return [
      {
        title: 'Example 1: 1/512 Drop Rate Across 512 Kills',
        scenario: 'Checking cumulative drop probability, dry chance, and expected kills for a 1/512 drop rate after 512 completed kills.',
        inputValues: {
          'Drop Rate': '1 in 512 (p = 1/512)',
          'Kills Already Done': '512',
          'Next N Kills': '512'
        },
        calculation: 'Chance by now = 1 − (511/512)^512 = 63.25% (~63.3%). Dry chance = (511/512)^512 = 36.75%. Expected kills = 1/p = 512.',
        result: '63.25% Chance to Have Drop · 36.75% Dry Chance · Expected 512 Kills',
        takeaway: 'Reaching the 1/p mark gives roughly a 63.3% chance to have seen the drop, while future kills still retain independent 1/512 odds.'
      }
    ];
  }

  if (slug === 'osrs-pet-chance-calculator') {
    return [
      {
        title: 'Example 1: 1/5,000 Pet Rate Over 5,000 Actions',
        scenario: 'Evaluating pet unlock probability, expected actions, and dry chance after 5,000 rolls at a user-entered 1/5,000 rate.',
        inputValues: {
          'Pet Rate': '1 in 5,000 (p = 1/5,000)',
          'Actions Done': '5,000',
          'Next N Actions': '5,000'
        },
        calculation: 'Chance of pet by now = 1 − (4999/5000)^5000 = 63.22% (~63.2%). Dry chance = (4999/5000)^5000 = 36.78%. Expected actions = 1/p = 5,000.',
        result: '63.22% (~63.2%) Pet Chance · 36.78% Dry Chance · Expected 5,000 Actions',
        takeaway: 'Because pet rolls have no bad-luck mitigation, going 5,000 actions dry still leaves expected remaining actions at 5,000.'
      }
    ];
  }

  if (slug === 'osrs-herblore-calculator') {
    return [
      {
        title: 'Example 1: 10,000 XP Remaining Using Prayer Potions (87.5 XP)',
        scenario: 'Calculating exact Prayer potions needed to cover 10,000 remaining Herblore XP (XP awarded only when adding Snape grass to Ranarr potion unf).',
        inputValues: {
          'XP Remaining': '10,000 XP',
          'Potion': 'Prayer potion (Lv 38 · 87.5 XP)',
          'Base + Secondary': 'Ranarr weed (unf) + Snape grass'
        },
        calculation: '10,000 ÷ 87.5 = 114.29 → ceil(114.29) = 115 Prayer potions (making the Ranarr unfinished potions gives 0 XP).',
        result: '115 Prayer potions required',
        takeaway: 'Unfinished potions yield 0 XP; Herblore XP is granted only when combining the secondary ingredient.'
      },
      {
        title: 'Example 2: Level 66 to Level 81 Using Super Defence (150 XP)',
        scenario: 'Training from Level 66 (496,254 XP) to Level 81 (2,192,818 XP) using Super defence potions (Cadantine unf + White berries, 150 XP).',
        inputValues: {
          'Level Range': 'Level 66 (496,254 XP) → Level 81 (2,192,818 XP)',
          'XP Delta': '1,696,564 XP',
          'Potion': 'Super defence (Lv 66 · 150 XP)'
        },
        calculation: '2,192,818 − 496,254 = 1,696,564 XP ÷ 150 = 11,310.43 → ceil(11,310.43) = 11,311 Super defence potions.',
        result: '1,696,564 XP Remaining · 11,311 Super defence potions',
        takeaway: 'All level deltas reuse the exact Batch-1 1–99 cumulative XP table with zero hardcoded GE prices.'
      }
    ];
  }

  if (slug === 'osrs-construction-calculator') {
    return [
      {
        title: 'Example 1: Level 33 to Level 52 Using Oak Larders (480 XP)',
        scenario: 'Training from Level 33 (18,247 XP) to Level 52 (123,660 XP) by building Oak larders (8 Oak planks each, no nails required).',
        inputValues: {
          'Level Range': 'Level 33 (18,247 XP) → Level 52 (123,660 XP)',
          'XP Delta': '105,413 XP',
          'Build': 'Oak larder (Lv 33 · 480 XP · 8 Oak planks)'
        },
        calculation: '123,660 − 18,247 = 105,413 XP ÷ 480 = 219.61 → ceil(219.61) = 220 oak larders; planks = 220 × 8 = 1,760 oak planks.',
        result: '105,413 XP Remaining · 220 Oak larders · 1,760 Oak planks',
        takeaway: 'Oak, teak, and mahogany builds require zero nails; only regular plank builds require "at least" nail counts (~2× assumed for bending).'
      },
      {
        title: 'Example 2: Level 52 to Level 77 Using Mahogany Tables (840 XP)',
        scenario: 'Training from Level 52 (123,660 XP) to Level 77 (1,475,581 XP) by building Mahogany tables (6 Mahogany planks each).',
        inputValues: {
          'Level Range': 'Level 52 (123,660 XP) → Level 77 (1,475,581 XP)',
          'XP Delta': '1,351,921 XP',
          'Build': 'Mahogany table (Lv 52 · 840 XP · 6 Mahogany planks)'
        },
        calculation: '1,475,581 − 123,660 = 1,351,921 XP ÷ 840 = 1,609.43 → ceil(1,609.43) = 1,610 mahogany tables; planks = 1,610 × 6 = 9,660 mahogany planks.',
        result: '1,351,921 XP Remaining · 1,610 Mahogany tables · 9,660 Mahogany planks',
        takeaway: 'All GP inputs are strictly optional and user-entered—zero Grand Exchange prices are embedded.'
      }
    ];
  }

  if (slug === 'osrs-runecrafting-calculator') {
    return [
      {
        title: 'Example 1: 10,000 XP Remaining Using Nature Runes (9 XP/Essence)',
        scenario: 'Calculating pure essence needed for 10,000 XP at the Nature altar and comparing rune output below Level 91 vs at Level 91+.',
        inputValues: {
          'XP Remaining': '10,000 XP',
          'Rune': 'Nature rune (Lv 44 · 9 XP per essence)',
          '2× Threshold': 'Level 91'
        },
        calculation: '10,000 ÷ 9 = 1,111.11 → ceil(1,111.11) = 1,112 pure essence. Runes out: 1,112 below Lv 91, or 2,224 at Lv 91+; XP remains 9 XP/essence.',
        result: '1,112 Pure essence (1,112 runes <Lv 91; 2,224 runes ≥Lv 91)',
        takeaway: 'Multiple runes never increase Runecraft XP—standard altar XP is strictly per essence used.'
      },
      {
        title: 'Example 2: Level 1 to Level 99 on Air Runes & GOTR Lv 50 Bonus',
        scenario: 'Checking total essence from Level 1 (0 XP) to Level 99 (13,034,431 XP) on Air runes (5 XP) alongside the GOTR end-of-game bonus at Level 50.',
        inputValues: {
          'Level 1 → 99': '13,034,431 XP ÷ 5 XP (Air rune)',
          'GOTR Level': 'Level 50 (≥300 total energy)'
        },
        calculation: 'Air essence: 13,034,431 ÷ 5 = 2,606,886.2 → 2,606,887 essence. GOTR end-of-game bonus at Lv 50 = 45 × 50 = 2,250 XP/game.',
        result: '2,606,887 Air essence · 2,250 GOTR bonus XP/game at Lv 50',
        takeaway: 'Guardians of the Rift requires Level 27 Runecraft and Temple of the Eye, granting 45 × Runecraft level at ≥300 total energy.'
      }
    ];
  }

  if (slug === 'osrs-wintertodt-calculator') {
    return [
      {
        title: 'Example 1: Firemaking 50 — Roots Only (12,800 FM XP & 2.05 Rolls)',
        scenario: 'Lighting 1 brazier and feeding 50 bruma roots at Level 50 Firemaking with no Pyromancer outfit.',
        inputValues: {
          'Firemaking Level': '50',
          'Actions': 'Light 1 brazier (25 pts) + Feed 50 roots (500 pts)',
          'Total Points': '525 pts (≥500 unlocks 100×50 subdue)'
        },
        calculation: 'Action XP = (1 × 6 × 50) + (50 × 3 × 50) = 300 + 7,500 = 7,800 XP. Subdue XP = 100 × 50 = 5,000 XP. Total = 12,800 FM XP. Rolls = 2 guaranteed + (25 ÷ 5) = 5% chance of a 3rd roll.',
        result: '12,800 FM XP · 2 Guaranteed Rolls + 5% Chance of 3rd',
        takeaway: '500 points yields 2 Reward Cart rolls, and every 5 leftover points adds a 1% chance of an extra roll.'
      },
      {
        title: 'Example 2: Firemaking 99 — Kindling (25,542 FM XP & 3.05 Rolls)',
        scenario: 'Lighting 1 brazier and feeding 40 bruma kindling at Level 99 Firemaking.',
        inputValues: {
          'Firemaking Level': '99',
          'Actions': 'Light 1 brazier (25 pts) + Feed 40 kindling (1,000 pts)',
          'Total Points': '1,025 pts (≥500 unlocks 100×99 subdue)'
        },
        calculation: 'Action XP = (1 × 6 × 99) + (40 × 3.8 × 99) = 594 + 15,048 = 15,642 XP. Subdue XP = 100 × 99 = 9,900 XP. Total = 25,542 FM XP. Rolls = 3 guaranteed + (25 ÷ 5) = 5% chance of a 4th roll.',
        result: '25,542 FM XP · 3 Guaranteed Rolls + 5% Chance of 4th',
        takeaway: 'Fletching kindling gives 0 points directly (0.6 × Fletching XP) but increases feeding points from 10 to 25 and FM XP from 3× to 3.8×.'
      }
    ];
  }

  if (slug === 'osrs-ranged-max-hit-calculator') {
    return [
      {
        title: 'Example 1 (R1 Worked Check): 99 Ranged, Ranging Potion, Rigour, Accurate, +49 Ranged Str',
        scenario: 'Computing Effective Ranged Strength and Ranged Max Hit with Level 99 Ranged, Ranging potion (+13), Rigour (×1.23 Str), Accurate (+3), No Void, and +49 Equipment Ranged Strength.',
        inputValues: {
          'Ranged & Potion': '99 + 13 (4 + floor(99×0.10)) = 112',
          'Prayer & Stance': 'Rigour (×1.23 Str / ×1.20 Atk) · Accurate (+3)',
          'Equipment Bonus': '+49 Ranged Strength · +100 Ranged Attack'
        },
        calculation: 'After prayer Str = floor(112 × 1.23) = 137. EffStr = 137 + 3 + 8 = 148. MaxHit = floor(0.5 + 148 × (49 + 64) / 640) = floor(0.5 + 26.13125) = 26.',
        result: 'Effective Ranged Strength = 148 · Ranged Max Hit = 26',
        takeaway: 'Void (1.10 / 1.125) scales inside EffStr before the floor, while Slayer/Salve (mutually exclusive) and DHCB/Crystal/Tbow multiply Base Max Hit afterwards.'
      }
    ];
  }

  if (slug === 'osrs-magic-max-hit-calculator') {
    return [
      {
        title: 'Example 1 (M1 Worked Check): Fire Surge (Base 24) With +23% Total Magic Damage',
        scenario: 'Computing Magic Max Hit for Fire Surge (base max hit 24) with +23% total Magic Damage (e.g., Augury +4% + 19% verified gear).',
        inputValues: {
          'Spell': 'Fire Surge (Base Max Hit = 24)',
          'Total Magic Damage %': '+23% (Augury +4% + 19% gear)'
        },
        calculation: 'MaxHit = floor(24 × (1 + 23 / 100)) = floor(24 × 1.23) = floor(29.52) = 29.',
        result: 'Fire Surge Magic Max Hit = 29',
        takeaway: 'Occult necklace (5% vs 10%) and Elite Void Mage (2.5% vs 5%) are left in the Custom Verified Gear Dmg % field due to source conflicts.'
      },
      {
        title: 'Example 2 (M2 Worked Check): Trident of the Swamp at 99 Visible Magic (+10% Damage)',
        scenario: 'Evaluating Trident of the swamp at 99 visible Magic level with +10% total Magic Damage (e.g., Tormented bracelet +5%, Imbued god cape +2%, 1 Ancestral +2%, +1% custom).',
        inputValues: {
          'Visible Magic Level': '99 (no boost)',
          'Powered Staff': 'Trident of the swamp (floor(L/3) − 2 = 31)',
          'Total Magic Damage %': '+10%'
        },
        calculation: 'Base = floor(99 / 3) − 2 = 31. MaxHit = floor(31 × 1.10) = floor(34.1) = 34.',
        result: 'Trident of the Swamp Max Hit = 34',
        takeaway: 'All powered staves scale directly from visible Magic level (including Imbued/Saturated heart or Forgotten brew boosts).'
      }
    ];
  }

  if (slug === 'osrs-dps-comparison') {
    return [
      {
        title: 'Example 1: Ranged Loadout A (4.00 DPS) vs Magic Loadout B (1.38 DPS) on 1,000 HP Target',
        scenario: 'Comparing Ranged Setup A (Max Hit 26, Hit Chance 73.9%, 4.00 DPS) against Magic Setup B (Max Hit 29, Hit Chance 28.6%, 1.38 DPS) against a shared 1,000 HP target.',
        inputValues: {
          'Loadout A (Ranged)': 'Max Hit 26 · Hit Chance 73.9% · 4.00 DPS',
          'Loadout B (Magic)': 'Max Hit 29 · Hit Chance 28.6% · 1.38 DPS',
          'Shared Target HP': '1,000 HP'
        },
        calculation: 'TTK A = 1,000 ÷ 4.00 = 250.0s. TTK B = 1,000 ÷ 1.38 = 724.6s. ΔDPS = +2.62 (+189.9% for A). Time saved = 724.6 − 250.0 = 474.6s per kill.',
        result: 'Loadout A Wins · ΔDPS +2.62 (+189.9%) · Saves 474.6s / Kill',
        takeaway: 'Comparing cross-style loadouts against shared target Defence/Magic rolls prevents misleading single-style comparisons.'
      }
    ];
  }

  if (slug === 'osrs-ge-tax-calculator') {
    return [
      {
        title: 'Example 1: 10M Sale, 300M Cap Check, 99 gp & 49 gp Floor Checks (2% Rate)',
        scenario: 'Evaluating seller-paid 2% Grand Exchange tax across four benchmark sale prices.',
        inputValues: {
          '10,000,000 gp': 'floor(10,000,000 × 0.02)',
          '300,000,000 gp': 'Exceeds 250,000,000 gp cap threshold',
          '99 gp vs 49 gp': 'Whole-gp floor rounding per item'
        },
        calculation: '10M → 200,000 tax (net 9,800,000). 300M → capped at 5,000,000 (net 295,000,000). 99 gp → floor(1.98) = 1 gp tax (net 98). 49 gp → floor(0.98) = 0 gp tax (net 49).',
        result: '10M: 200k tax · 300M: 5M cap · 99 gp: 1 gp tax · 49 gp: 0 gp tax',
        takeaway: 'Under the 2% tax rate effective 29 May 2025, zero tax below 50 gp is a floor artefact rather than a <100 gp exemption.'
      }
    ];
  }

  if (slug === 'osrs-drop-simulator') {
    return [
      {
        title: 'Example 1: 1/512 and 1/5,000 Monte Carlo Cross-Checks vs Exact Batch-1 Math',
        scenario: 'Verifying simulated geometric drop distributions (10,000 runs) against closed-form exact Batch-1 formulas for 1/512, 1/5,000, and 1/100.',
        inputValues: {
          '1/512 Rate': 'Expected 512 · Exact Median ceil(ln 0.5 / ln(511/512))',
          '1/5,000 Rate': 'Expected 5,000 · Check within 1× (5k) and dry at 2× (10k)',
          '1/100 (10,000 runs)': 'Within 100 kills & >5× expected (>500 kills)'
        },
        calculation: '1/512: Exact Expected = 512, Exact Median = 355 kills, P(≤512) ≈ 63.25%. 1/5,000: P(≤5,000) ≈ 63.21%, P(dry at 10,000) ≈ 13.53%. 1/100: P(≤100) ≈ 63.4%, >5× (>500) ≈ 0.99^500 ≈ 0.66%.',
        result: '1/512 Median = 355 · 1/5,000 Dry@2× = 13.53% · 1/100 >5× = 0.66%',
        takeaway: 'Every simulated estimate converges cleanly to the exact Batch-1 geometric formulas as simulation runs scale to 10,000 or 100,000.'
      }
    ];
  }

  if (slug === 'osrs-quest-requirements-checker') {
    return [
      {
        title: 'Example 1: Dragon Slayer II Unboostable Requirements & 192 Quests Integrity',
        scenario: 'Testing player eligibility for Dragon Slayer II with base 70 stats (Magic 74, Smithing 69, 200+ QP) and validating the 192 quests / 357 QP dataset.',
        inputValues: {
          'Player Stats': 'Base 70s across all skills except Magic 74, Smithing 69 · QP 250',
          'Boost Preference': 'Allow Boosts (+5 where boostable) enabled',
          'Dragon Slayer II Requirements': 'Magic 75, Smithing 70, Mining 68, Crafting 62, Agility 60, Thieving 60, Con 50, HP 50 · QP 200 · All unboostable'
        },
        calculation: 'Despite enabling +5 boosts, Dragon Slayer II strictly enforces unboostable flags: Magic 74 fails the 75 requirement (gap of 1); Smithing 69 fails the 70 requirement (gap of 1). Player meets Mining 68, Crafting 62, Agility 60, Thieving 60, Con 50, HP 50, and 200 QP gate. Across the entire game, 192 quests total 357 QP (25 F2P / 47 QP + 167 members / 310 QP).',
        result: 'DS2 Status: Blocked by 2 Unboostable Skills (Magic 74/75 & Smithing 69/70) · Dataset: 192 Quests / 357 QP Verified',
        takeaway: 'Grandmaster quests require true base levels for critical thresholds; unboostable requirements are never bypassed by spicy stews or potions.'
      }
    ];
  }

  if (slug === 'osrs-farming-planner') {
    return [
      {
        title: 'Example 1: Guaranteed Minimum Snapdragon vs 99 Ranarr Run Yield Estimates',
        scenario: 'Verifying minimum guaranteed Snapdragon patch yield and 9-patch Level 99 Ranarr run XP and herb yield estimates.',
        inputValues: {
          'Minimum Snapdragon': '1 patch · Farming 62 · Ultracompost (6 harvest lives) · Worst case (0 saves)',
          'Ranarr 99 Run': '9 patches · Farming 99 · Ultracompost + Magic secateurs (≈8.6 herbs/patch estimate)'
        },
        calculation: 'Snapdragon: 3 base + 3 ultra = 6 guaranteed lives → minimum 6 herbs. XP = 87.5 plant + 6 × 98.5 harvest = 87.5 + 591 = 678.5 XP minimum per patch. Ranarr Run: per patch XP = 27 + 8.6 × 30.5 = 289.3 XP → run total = 9 × 289.3 = 2,603.7 XP; expected herbs = 9 × 8.6 = 77.4 herbs (estimates, before disease losses).',
        result: 'Snapdragon Min = 678.5 XP (6 herbs) · Ranarr 99 Run ≈ 2,603.7 XP (77.4 herbs)',
        takeaway: 'Ultracompost guarantees at least 6 herbs per patch; realistic yield averages (~8.6 for Ranarr at 99) are labeled as estimates before disease losses.'
      }
    ];
  }

  if (slug === 'osrs-farming-tick-timer') {
    return [
      {
        title: 'Example 1: Magic Tree (8h) and Fruit Tree (16h) Simultaneous Planting',
        scenario: 'Synchronizing crop growth across 40m and 160m tick intervals from a shared 08:00 planting timestamp.',
        inputValues: {
          'Herbs': '4 stages × 20 min = 80 min minimum',
          'Magic Tree': '12 stages × 40 min = 480 min (8 hours)',
          'Apple Fruit Tree': '6 stages × 160 min = 960 min (16 hours)',
          'Planting Time': '08:00 (zero offset)'
        },
        calculation: 'Magic tree takes 8h minimum: 08:00 + 8h = 16:00. Apple fruit tree takes 16h minimum: 08:00 + 16h = 00:00 next day (exactly 2× the Magic tree duration). Herbs take 80 min: 08:00 + 80m = 09:20.',
        result: 'Herbs Ready = 09:20 · Magic Tree = 16:00 · Fruit Tree = 00:00 Next Day',
        takeaway: 'Growth ticks operate on global cycles with player-specific offsets up to ~30 minutes; results represent earliest ready minimum grow times.'
      }
    ];
  }

  if (slug === 'osrs-birdhouse-calculator') {
    return [
      {
        title: 'Example 1: Magic 4-Spot Run & Redwood 6 Runs/Day Under Post-19-Aug-2026 XP',
        scenario: 'Verifying post-rebalance Hunter XP, Crafting XP, supply consumption, and average 50-minute fill spacing.',
        inputValues: {
          'Magic Run (4 houses)': 'Hunter 74 / Crafting 75 · 4 Magic logs · 40 low-level seeds',
          'Redwood Daily (6 runs/day)': 'Hunter 89 / Crafting 90 · 6 runs/day (4 houses each) · 24 Redwood logs'
        },
        calculation: 'Magic run: Hunter XP = 4 × 969 = 3,876 XP/run; Crafting XP = 4 × 50 = 200 XP/run; supplies = 4 magic logs + 40 seeds (0 net clockworks consumed). Redwood 6 runs/day: Hunter XP = 6 × (4 × 1,200) = 28,800 XP/day; 24 logs/day; 240 seeds/day; spanning 5 intervals of 50 min = 250 min = 4h 10m average spacing.',
        result: 'Magic Run = 3,876 Hunter / 200 Crafting XP · Redwood Daily = 28,800 XP (4h 10m spacing)',
        takeaway: 'Hunter XP reflects the verified 19 August 2026 rebalance; clockworks are returned upon dismantling so only 4 are ever needed.'
      }
    ];
  }

  if (slug === 'osrs-raid-purple-chance-calculator') {
    return [
      {
        title: 'Example 1: Tombs of Amascut at RL 300 (4.44%) & RL 400 (10.00%)',
        scenario: 'Evaluating ToA team purple chance using post-subtraction points (after the 5,000-point-per-player deduction).',
        inputValues: {
          'Case A': 'RL 300 · 20,000 team points (post-subtraction)',
          'Case B': 'RL 400 · 37,000 team points (post-subtraction)'
        },
        calculation: 'RL 300: ScaledRL = 300 → 10,500 − 20×300 = 4,500 pts/1% → 20,000 ÷ 4,500 = 4.44%. RL 400: ScaledRL = 310 + (400−310)/3 = 340 → 10,500 − 20×340 = 3,700 pts/1% → 37,000 ÷ 3,700 = 10.00%.',
        result: 'RL 300 = 4.44% · RL 400 = 10.00%',
        takeaway: 'ToA caps team purple chance at 55% with at most 1 unique per raid; always confirm whether your points figure is pre- or post-5,000 subtraction.'
      },
      {
        title: 'Example 2: Chambers of Xeric 30,000 Team Points & ToB Deathless Normal',
        scenario: 'Comparing CoX purple rate at 30,000 team points with deathless Normal Mode Theatre of Blood (4-player team).',
        inputValues: {
          'CoX': '30,000 team points (8,676 pts per 1%)',
          'ToB': '4-player Normal Mode (1/9.1 base, 0 deaths, 0 skips)'
        },
        calculation: 'CoX = 30,000 ÷ 8,676 = 3.46% team purple chance. ToB Max Score = 18×4 + 14 = 86; Team Score = 86 → 1/9.1 × (86/86) = 10.99%.',
        result: 'CoX = 3.46% · ToB Deathless Normal = 10.99%',
        takeaway: 'CoX supports up to 6 rolls (570,000 points per roll capped at 65.7%); ToB scales down via the calculator-model −4/death and −3/skipped-room rules.'
      }
    ];
  }

  // 6d. BG3 Character Build Planner (Point Buy + Multiclass Fixed HP + Spell DC)
  if (slug === 'bg3-character-build-planner') {
    return [
      {
        title: 'Example 1: Fighter 5 / Wizard 3 Multiclass Build',
        scenario: 'Allocating 27 ability points (STR 8, DEX 14, CON 14, INT 15, WIS 12, CHA 8) with +2 INT (17, +3) and +1 DEX (15, +2), starting as Fighter 5 then multiclassing Wizard 3.',
        inputValues: { 'Point Buy': '8/14/14/15/12/8 (27 pts)', 'Bonuses': '+2 INT, +1 DEX', 'Classes': 'Fighter 5 (Start) / Wizard 3', 'Casting Class': 'Wizard (INT)' },
        calculation: 'Starting Fighter Lv1 = 10 + 2 = 12 HP; +4 Fighter levels = 4×(6+2) = 32 HP; +3 Wizard levels = 3×(4+2) = 18 HP. Total level 8 gives +3 Proficiency.',
        result: 'Total HP: 62 | Proficiency: +3 | Wizard Save DC: 14 | Spell Attack: +6',
        takeaway: 'Starting as a d10 Fighter before taking Wizard levels maximizes base Level 1 HP while retaining full Wizard Spell Save DC scaling off INT.'
      }
    ];
  }

  // 6e. Enshrouded Skill Point Budget & Respec Calculator
  if (slug === 'enshrouded-skill-point-budget-calculator') {
    return [
      {
        title: 'Example 1: Mid-Game Character Budget & Flame Altar Respec',
        scenario: 'Evaluating a Level 30 Flameborn who has cleared 20 Shroud Roots and 6 Elixir Wells with 80 skill points currently spent.',
        inputValues: { 'Level': '30 (58 pts)', 'Shroud Roots': '20 (20 pts)', 'Elixir Wells': '6 (18 pts)', 'Spent': '80 pts' },
        calculation: 'Points earned = 2×(30 − 1) + 20 + 3×6 = 58 + 20 + 18 = 96; unspent = 96 − 80 = 16; still earnable = 212 − 96 = 116; respec cost = 1 Rune × 80.',
        result: '96 Earned | 16 Unspent | 116 Still Earnable | 80 Runes Respec Cost',
        takeaway: 'Respecs take place at any Flame Altar and charge 1 Rune per spent skill point regardless of how many points remain unspent.'
      }
    ];
  }

  // 6f. Lethal Company Next Quota Predictor
  if (slug === 'lethal-company-next-quota-predictor') {
    return [
      {
        title: 'Example 1: Projecting Quota #2 & #3 from $130 Starting Quota',
        scenario: 'Completing Quota #1 ($130) and projecting the next two quota targets across Baseline (×1.0), Low (×0.5), and High (×1.5).',
        inputValues: { 'Starting Quota': '$130', 'Quota Completed': '#1', 'Cycles': '2+' },
        calculation: 'Step 1 (#2): floor(130 + 100×(1 + 0²/16)×RNG) → Low 180, Baseline 230, High 280. Step 2 (#3 from 230): floor(230 + 100×(1 + 1²/16)×RNG) → Low 283, Baseline 336, High 389.',
        result: 'Quota #2: 230 (180–280) | Quota #3: 336 (283–389)',
        takeaway: 'In game the increase is randomised by roughly ±50% with ship furniture luck nudges, making the 0.5–1.5 band a planning range rather than a guarantee.'
      }
    ];
  }

  // 6g. Starfield Outpost Manufacturing Chain Calculator
  if (slug === 'starfield-outpost-manufacturing-calculator') {
    return [
      {
        title: 'Example 1: Recursive Rollup for 1 × Aldumite Drilling Rig',
        scenario: 'Crafting 1 Tier 4 Aldumite Drilling Rig and rolling up all Tier 1–3 intermediate sub-components into raw resources and storage containers.',
        inputValues: { 'Output': '1 × Aldumite Drilling Rig', 'Intermediates': '7 sub-components', 'Container Cap': '300 mass / container' },
        calculation: 'Expands into Aldumite 4, Caesium 2, Tungsten 3, Lubricant 2, Aluminum 2, Copper 2, Beryllium 1, Lithium 2, Europium 4, Neodymium 3, Nickel 1, Cobalt 1, Tetrafluorides 1, Ionic Liquids 1.',
        result: '29 Raw Units | 25.1 Total Mass | 14 Containers (1 per raw)',
        takeaway: 'Every raw resource sits well within a single 300-mass container at 1 unit, while bulk Tier 4 crafting highlights heavy Aldumite (1.9) and Europium (1.0) loads.'
      }
    ];
  }

  // 6. Pokémon GO Tools (per-slug unique ex1 matching each tool's actual mechanic)
  if (slug === 'pokemon-go-cp-calculator') {
    return [
      {
        title: 'Example 1: Computing Level 50 CP for a 15/15/14 Rayquaza',
        scenario: 'Calculating exact Combat Power at Level 50 for Rayquaza (284 Atk, 170 Def, 216 HP) with 15/15/14 IVs.',
        inputValues: { 'Base Stats': 'Rayquaza (284 / 170 / 216)', 'IVs': '15 / 15 / 14', 'Level': '50 (CPM 0.84029)' },
        calculation: 'CP = floor((299 × sqrt(185) × sqrt(230) × 0.84029^2) / 10) = 4,324 CP.',
        result: 'Max CP at Level 50: 4,324 CP',
        takeaway: 'Attack contributes linearly while Defense and Stamina enter under square roots, making Attack IV weighted twice as heavily in CP.'
      }
    ];
  }

  if (slug === 'pokemon-go-iv-calculator') {
    return [
      {
        title: 'Example 1: Appraising a 15/15/14 (97.8%) Legendary Appraisal',
        scenario: 'Evaluating Individual Values (44 out of 45 IV points) on a raid-caught Rayquaza versus a 15/15/15 hundo.',
        inputValues: { 'IV Spread': '15 Atk · 15 Def · 14 Sta', 'Total IV Points': '44 / 45' },
        calculation: 'IV Percentage = (15 + 15 + 14) ÷ 45 = 97.78% (Stat Product 98.2% at Level 50).',
        result: '97.8% IV Appraisal (Only 1 HP behind a 100% Hundo)',
        takeaway: 'A 15/15/14 spread often functions as an effective hundo when Stamina rounds to the exact same HP integer.'
      }
    ];
  }

  if (slug === 'pokemon-go-evolution-cp-calculator') {
    return [
      {
        title: 'Example 1: Projecting Evolved CP for an 850 CP Dragonair → Dragonite',
        scenario: 'Estimating final Combat Power after evolving a Level 25 Dragonair into Dragonite at the same Pokémon Level.',
        inputValues: { 'Pre-Evolution': 'Dragonair (850 CP)', 'Target Evolution': 'Dragonite (263 Atk, 198 Def, 209 HP)' },
        calculation: 'Evolution preserves Pokémon Level and IVs while replacing Base Stats: multiplier ~2.12× elevates 850 CP Dragonair to ~2,705 CP Dragonite.',
        result: 'Projected Dragonite CP: ~2,705 CP (Same Level & IVs)',
        takeaway: 'Check post-evolution CP before evolving if you want the evolved form to remain under the 1,500 Great League or 2,500 Ultra League cap.'
      }
    ];
  }

  if (slug === 'pokemon-go-level-calculator') {
    return [
      {
        title: 'Example 1: Identifying Exact Level from 4,000 Stardust Power-Up Cost',
        scenario: 'Matching a Pokémon whose next power-up costs 4,000 Stardust and 3 Candy alongside its observed CP and HP.',
        inputValues: { 'Power-Up Cost': '4,000 Stardust · 3 Candy', 'Arc Position': 'Level 25–26.5 bracket' },
        calculation: 'A 4,000 Stardust tier spans half-levels 25.0 through 26.5; testing CPM = 0.667934 at Level 25 matches the exact CP/HP pair.',
        result: 'Confirmed Pokémon Level: 25.0 (CPM 0.667934)',
        takeaway: 'Using exact Stardust tier brackets narrows candidate levels down to just 4 half-levels.'
      }
    ];
  }

  if (slug === 'pokemon-go-stardust-calculator') {
    return [
      {
        title: 'Example 1: Stardust Budget from Level 20 to Level 40 (Normal vs Lucky)',
        scenario: 'Budgeting total Stardust to power up a raid-caught Mewtwo from Level 20 to Level 40.',
        inputValues: { 'Start Level': '20', 'Target Level': '40', 'Trade Status': 'Standard vs Lucky' },
        calculation: '40 half-level power-ups sum to 225,000 Stardust standard, or ceil(225,000 × 0.5) = 112,500 Stardust if Lucky.',
        result: '225,000 Stardust Standard · 112,500 Stardust Lucky',
        takeaway: 'Lucky trades halve the Stardust bill from 225k to 112.5k, saving massive resources on Master League legendaries.'
      }
    ];
  }

  if (slug === 'pokemon-go-candy-calculator') {
    return [
      {
        title: 'Example 1: Candy & Candy XL Totals from Level 20 to Level 50',
        scenario: 'Calculating both Regular Candy (Lv 20→40) and Candy XL (Lv 40→50) needed to max a Raid Boss.',
        inputValues: { 'Level Range': '20 → 50', 'Shadow / Purified?': 'Standard Pokémon' },
        calculation: 'Lv 20→40 requires 248 Regular Candy across 40 power-ups; Lv 40→50 requires 296 Candy XL across 20 power-ups.',
        result: '248 Regular Candy + 296 Candy XL (Total 60 Power-Ups)',
        takeaway: 'Purified Pokémon gain a 10% Candy discount, while Shadow Pokémon cost +20% more Candy and Candy XL.'
      }
    ];
  }

  if (slug === 'pokemon-go-power-up-cost-calculator') {
    return [
      {
        title: 'Example 1: Combined Power-Up Cost from Level 25 to Level 50',
        scenario: 'Computing the full Stardust, Candy, and Candy XL package for a weather-boosted Level 25 catch going to Level 50.',
        inputValues: { 'Start Level': '25 (Weather Boosted)', 'Target Level': '50', 'Power-Ups': '50 half-levels' },
        calculation: 'Lv 25→40 = 194,000 Stardust + 220 Candy; Lv 40→50 = 250,000 Stardust + 296 Candy XL. Combined = 444,000 Stardust + 220 Candy + 296 XL.',
        result: '444,000 Stardust · 220 Candy · 296 Candy XL',
        takeaway: 'Weather-boosted catches start at Level 25 instead of Level 20, immediately saving 31,000 Stardust and 28 Regular Candy.'
      }
    ];
  }

  if (slug === 'pokemon-go-pvp-calculator') {
    return [
      {
        title: 'Example 1: Optimizing a Great League (1,500 CP Cap) Swampert',
        scenario: 'Choosing between a 15/15/15 Swampert and a 0/14/14 Swampert for competitive GO Battle League Great League.',
        inputValues: { 'Candidate A': '15/15/15 (Reaches 1498 CP at Level 13.5)', 'Candidate B': '0/14/14 (Reaches 1498 CP at Level 19)' },
        calculation: 'Candidate B powers up 5.5 half-levels higher because Attack contributes twice as heavily to CP, delivering +12% more total bulk (Atk × Def × HP stat product).',
        result: 'Optimal Pick: 0/14/14 (Rank #1 Great League Stat Product)',
        takeaway: 'In CP-capped leagues (Great 1500 & Ultra 2500), low Attack with high Defense and Stamina maximizes total stat product.'
      }
    ];
  }

  if (slug === 'pokemon-go-catch-cp-calculator') {
    return [
      {
        title: 'Example 1: 5-Star Raid Hundo Catch CP for Level 20 vs Level 25 Rayquaza',
        scenario: 'Checking the 100% IV (15/15/15) catch CP range for Rayquaza after a 5-Star Raid under normal vs windy weather.',
        inputValues: { 'Boss': 'Rayquaza (284 / 170 / 216)', 'IV Floor': '10/10/10 to 15/15/15' },
        calculation: 'At Level 20 (CPM 0.5974): 15/15/15 = 2,191 CP (10/10/10 = 2,102 CP). At Level 25 Weather Boost (CPM 0.667934): 15/15/15 = 2,739 CP (15/15/14 = ~2,730 CP).',
        result: 'Lv 20 Hundo: 2,191 CP · Lv 25 Boosted Hundo: 2,739 CP',
        takeaway: 'Raid encounters enforce a 10/10/10 IV floor, so seeing the exact Level 20 or 25 ceiling immediately identifies a 100% catch.'
      }
    ];
  }

  if (slug === 'pokemon-go-level-50-max-cp-calculator') {
    return [
      {
        title: 'Example 1: Level 50 Max CP vs Best Buddy Level 51 Boost',
        scenario: 'Comparing Level 50 maximum Combat Power against the +1 Level Best Buddy ribbon boost (Level 51) for a 15/15/15 Mewtwo.',
        inputValues: { 'Species': 'Mewtwo (300 Atk, 182 Def, 214 HP)', 'IVs': '15 / 15 / 15' },
        calculation: 'Level 50 (CPM 0.84029999): floor((315 × sqrt(197) × sqrt(229) × 0.8403^2) / 10) = 4,724 CP. Level 51 (CPM 0.8453): 4,780 CP.',
        result: 'Level 50 Max: 4,724 CP · Best Buddy Lv 51: 4,780 CP',
        takeaway: 'Best Buddy raises CPM from 0.8403 to 0.8453 while active as your buddy, giving Master League leads crucial mirror-match CMP tie wins.'
      }
    ];
  }

  // 7. Palworld Breeding / Reverse Breeding / Path Finder / Condensation (per-slug unique ex1)
  if (slug === 'palworld-breeding-calculator') {
    return [
      {
        title: 'Example 1: Breeding Anubis Early Game via Cross-Species Pairing',
        scenario: 'A Level 19 player pairs Relaxaurus and Sparkit to obtain Anubis (Breeding Power 570) without fighting the Level 47 Alpha boss.',
        inputValues: { 'Parent 1': 'Relaxaurus (Power 280)', 'Parent 2': 'Sparkit (Power 860)' },
        calculation: 'Offspring Power = floor((280 + 860 + 1) / 2) = floor(1141 / 2) = 570. The Pal closest to CombiRank 570 is Anubis.',
        result: 'Target Offspring: Anubis (Tier 4 Handiwork & Tier 3 Mining)',
        takeaway: 'Cross-species breeding unlocks late-game Tier 4 base workers dozens of levels early.'
      },
      {
        title: 'Example 2: Fixed Special Combo Override (Suzaku + Relaxaurus)',
        scenario: 'Testing a unique fixed breeding recipe that bypasses CombiRank numerical averaging.',
        inputValues: { 'Parent A': 'Suzaku', 'Parent B': 'Relaxaurus' },
        calculation: 'Fixed special-combo table overrides standard CombiRank math whenever this exact pair is placed in the Breeding Farm.',
        result: 'Guaranteed Special Offspring: Astegon',
        takeaway: 'Certain endgame Pals (such as Frostallion Noct or Astegon) require exact special recipes checked before CombiRank averaging.'
      }
    ];
  }

  if (slug === 'palworld-reverse-breeding-calculator') {
    return [
      {
        title: 'Example 1: Finding All Parent Combos That Hatch Anubis (Power 570)',
        scenario: 'Searching backwards from desired target Anubis (CombiRank 570) to find accessible early-game parents.',
        inputValues: { 'Target Pal': 'Anubis (CombiRank 570)', 'Target Sum Range': 'Power_A + Power_B ≈ 1,140' },
        calculation: 'Pairs whose average rounds to 570 include Relaxaurus (280) + Sparkit (860) → 570 and Penking (520) + Bushi (640) → 580 (closest available rank = Anubis).',
        result: 'Top Accessible Pairs: Relaxaurus + Sparkit or Penking + Bushi',
        takeaway: 'Reverse lookup lets you choose parents you already captured in low-level Sealed Realms.'
      }
    ];
  }

  if (slug === 'palworld-breeding-path-finder') {
    return [
      {
        title: 'Example 1: Multi-Step Passive Chain for a 4-Trait Combat Jetragon',
        scenario: 'Planning a 2+2 breeding chain to combine Legend (+20% Atk/Def), Musclehead (+30% Atk), Ferocious (+20% Atk), and Swift (+30% Speed).',
        inputValues: { 'Parent A': 'Legend + Musclehead (2 passives)', 'Parent B': 'Ferocious + Swift (2 passives)' },
        calculation: 'A 2+2 passive pairing has a ~10.4% probability per egg of inheriting all 4 target traits without random filler mutations.',
        result: 'Expected Cakes Needed: ~10 to 14 Cakes on average',
        takeaway: 'Keep parent passive pools completely clean of unwanted red or neutral traits to avoid diluting the 4-slot inheritance roll.'
      }
    ];
  }

  if (slug === 'palworld-condensation-calculator') {
    return [
      {
        title: 'Example 1: Condensing an Artisan Frostallion from 0-Star to 4-Star',
        scenario: 'Calculating total duplicate sacrifice Pals required across all four Pal Essence Condenser tiers.',
        inputValues: { '1-Star': '4 duplicates', '2-Star': '16 duplicates', '3-Star': '32 duplicates', '4-Star': '64 duplicates' },
        calculation: 'Total Sacrifices = 4 + 16 + 32 + 64 = 116 identical Pals (plus 1 base Pal = 117 total).',
        result: '116 Duplicate Pals Required for Full 4-Star Max',
        takeaway: 'Reaching 4-star condensation adds +1 to every Partner Skill rank and raises Work Suitabilities (e.g., Level 4 → Level 5).'
      }
    ];
  }

  // Grow a Garden tools (exact slugs)
  if (slug === 'grow-a-garden-crop-value-calculator') {
    return [
      {
        title: 'Example 1: Gold Carrot with Shocked & Frozen Mutations',
        scenario: 'A player harvests a 0.55 kg Gold Carrot with Shocked and Frozen environmental mutations and no friend boost.',
        inputValues: { 'Crop': 'Carrot (20 Sheckles, 0.275kg)', 'Actual Weight': '0.55 kg', 'Variant': 'Gold (x20)', 'Mutations': 'Shocked (x100) + Frozen (x10)' },
        calculation: 'Base (20) × WeightFactor ((0.55/0.275)^2 = 4.0) × Variant (20) × EnvBracket [1 + (Shocked: 99) + (Frozen: 9) = 109] × FriendBoost (1.0) × Qty (1) = 20 × 4 × 20 × 109 = 174,400 Sheckles.',
        result: '174,400 Sheckles',
        takeaway: 'Because weight scaling is quadratic, doubling the actual weight yields a 4x multiplier, which scales exponentially with high-tier mutation brackets.'
      },
      {
        title: 'Example 2: Rainbow Carrot with Celestial Mutation',
        scenario: 'A player harvests a 0.275 kg base-weight Rainbow Carrot with the Celestial environmental mutation.',
        inputValues: { 'Crop': 'Carrot (20 Sheckles, 0.275kg)', 'Actual Weight': '0.275 kg', 'Variant': 'Rainbow (x50)', 'Mutations': 'Celestial (x120)' },
        calculation: 'Base (20) × WeightFactor (1.0) × Variant (50) × EnvBracket [1 + (Celestial: 119) = 120] × Qty (1) = 20 × 1.0 × 50 × 120 = 120,000 Sheckles.',
        result: '120,000 Sheckles',
        takeaway: 'Rainbow variant (x50) multiplies the entire environmental bracket sum, producing 120,000 Sheckles on base weight alone.'
      }
    ];
  }
  if (slug === 'grow-a-garden-mutation-calculator') {
    return [
      {
        title: 'Example 1: Stacking Rainbow Variant with Shocked & Celestial Mutations',
        scenario: 'Calculating total multiplier for Rainbow variant with Shocked and Celestial mutations.',
        inputValues: { 'Variant': 'Rainbow (x50)', 'Mutations': 'Shocked (x100), Celestial (x120)' },
        calculation: 'Variant (Rainbow x50) × Bracket [1 + (Shocked: 100−1 = 99) + (Celestial: 120−1 = 119)] = 50 × [1 + 99 + 119] = 50 × 219 = x10,950.',
        result: 'Combined Multiplier = x10,950',
        takeaway: 'Environmental mutations add inside the bracket (99 + 119 = 218), while Rainbow multiplies the total bracket sum by 50.'
      },
      {
        title: 'Example 2: Stacking Gold Variant with Dawnbound (Sunflower Only)',
        scenario: 'Calculating multiplier for Gold variant Sunflower with Dawnbound mutation.',
        inputValues: { 'Variant': 'Gold (x20)', 'Mutation': 'Dawnbound (x150)' },
        calculation: 'Variant (Gold x20) × Bracket [1 + (Dawnbound: 150−1 = 149)] = 20 × 150 = x3,000.',
        result: 'Combined Multiplier = x3,000',
        takeaway: 'Dawnbound provides a +149 bracket term, making it the highest single environmental mutation for Sunflowers.'
      }
    ];
  }
  if (slug === 'grow-a-garden-pet-age-weight-calculator') {
    return [
      {
        title: 'Example 1: Forward & Milestone Scaling from 2.2 kg Hatch Weight',
        scenario: 'A player hatches a 2.2 kg Age-1 pet and checks projected weights at Age 100 and the Age 500 cap.',
        inputValues: { 'Mode': 'Forward', 'Hatch Weight': '2.2 kg', 'Target Ages': '100 and 500' },
        calculation: 'Age 100 = (2.2 / 11) × (100 + 10) = 0.2 × 110 = 22.0 kg. Age 500 = (2.2 / 11) × (500 + 10) = 0.2 × 510 = 102.0 kg.',
        result: 'Age 100: 22.0 kg | Age 500: 102.0 kg',
        takeaway: 'Each age adds exactly 1/11 of Age-1 hatch weight (+0.200 kg per age on a 2.2 kg hatch pet), with roughly ±2% wiki estimate tolerance.'
      },
      {
        title: 'Example 2: Reverse Hatch Weight & Age 50 Projection',
        scenario: 'Solving Age-1 hatch weight from a 22.0 kg pet at Age 100, and forward-projecting a 5.5 kg hatch pet to Age 50.',
        inputValues: { 'Reverse Input': '22.0 kg at Age 100', 'Forward Input': '5.5 kg Hatch at Age 50' },
        calculation: 'Reverse = 22.0 × 11 / (100 + 10) = 2.2 kg hatch weight. Forward Age 50 = (5.5 / 11) × (50 + 10) = 30.0 kg.',
        result: 'Reverse Hatch Weight: 2.2 kg | 5.5 kg at Age 50: 30.0 kg',
        takeaway: 'Use Reverse mode to inspect true Age-1 hatch size on leveled pets before trading.'
      }
    ];
  }
  if (slug === 'monopoly-go-dice-goal-calculator') {
    return [
      {
        title: 'Example 1: Saving Toward a 2,000 Dice Goal at 300 Dice/Day',
        scenario: 'A player has 500 dice on hand, sets a 2,000 dice goal, and enters 300 dice earned per day.',
        inputValues: { 'Dice on Hand': '500', 'Dice Goal': '2,000', 'Dice Earned / Day': '300' },
        calculation: 'Shortfall = max(2,000 − 500, 0) = 1,500 dice. Days to goal = ceil(1,500 / 300) = 5 days.',
        result: 'Shortfall: 1,500 dice | Days to Goal: 5 days',
        takeaway: 'Because every number comes from your inputs, updating your daily earn rate refreshes the target date instantly.'
      },
      {
        title: 'Example 2: Goal Already Met (2,500 Dice on Hand vs 2,000 Goal)',
        scenario: 'A player already holds 2,500 dice for a 2,000 dice target.',
        inputValues: { 'Dice on Hand': '2,500', 'Dice Goal': '2,000', 'Dice Earned / Day': '300' },
        calculation: 'Shortfall = max(2,000 − 2,500, 0) = 0 dice. Days to goal = 0 days.',
        result: 'Shortfall: 0 | Days: 0 (Goal already met)',
        takeaway: 'Whenever dice on hand reaches or exceeds your goal, the calculator reports Goal already met.'
      }
    ];
  }
  if (slug === 'esports-prize-pool-split-calculator') {
    return [
      {
        title: 'Example 1: $100,000 Prize Pool with 1st Place at 50%, 20% Org Cut & 5 Players',
        scenario: 'Splitting a $100,000 prize pool where 1st place takes 50%, the organization takes a 20% cut, and 5 players split equally.',
        inputValues: { 'Total Pool': '$100,000', '1st Place Share': '50%', 'Org Cut': '20%', 'Team Size': '5 players' },
        calculation: 'Gross = $100,000 × 50% = $50,000. After Org Cut = $50,000 × (1 − 0.20) = $40,000. Per Player = $40,000 / 5 = $8,000.',
        result: 'Gross: $50,000 | After Org Cut: $40,000 | Per Player: $8,000',
        takeaway: 'Organization cut is applied before dividing equally among the players on the roster.'
      },
      {
        title: 'Example 2: Direct Roster Split with 0% Organization Cut',
        scenario: 'Calculating 2nd place (25% example default) on a $100,000 pool for a 5-player unsigned team with 0% org cut.',
        inputValues: { 'Total Pool': '$100,000', '2nd Place Share': '25%', 'Org Cut': '0%', 'Team Size': '5 players' },
        calculation: 'Gross = $100,000 × 25% = $25,000. After Org Cut = $25,000 × 1.00 = $25,000. Per Player = $25,000 / 5 = $5,000.',
        result: 'Gross: $25,000 | After Org Cut: $25,000 | Per Player: $5,000',
        takeaway: 'Placement rows are editable example defaults—add, rename, or remove rows for any tournament format.'
      }
    ];
  }
  if (slug === 'grow-a-garden-egg-hatching-calculator') {
    return [
      {
        title: 'Example 1: Bug Egg Hatching for Dragonfly (1.0% Rate)',
        scenario: 'A player wants a Dragonfly from Bug Eggs (1.0% hatch rate) and needs 50% and 90% cumulative confidence thresholds.',
        inputValues: { 'Egg': 'Bug Egg (50,000,000 Sheckles)', 'Pet': 'Dragonfly (1.0%)' },
        calculation: '50% chance = Ceil(Ln(1−0.50) / Ln(1−0.01)) = 69 eggs. 90% chance = Ceil(Ln(1−0.90) / Ln(0.99)) = 230 eggs. Expected average (1/p) = 100 eggs.',
        result: '69 eggs for 50%, 230 eggs for 90%, expected 100 eggs',
        takeaway: 'To reach a 50% cumulative chance at a 1% Dragonfly, you need 69 Bug Eggs (3.45 Billion Sheckles).'
      },
      {
        title: 'Example 2: Legendary Egg Hatching for Turtle (2.13% Rate)',
        scenario: 'A player wants a Turtle from Legendary Eggs (2.13% hatch rate).',
        inputValues: { 'Egg': 'Legendary Egg (3,000,000 Sheckles)', 'Pet': 'Turtle (2.13%)' },
        calculation: '50% chance = Ceil(Ln(1−0.50) / Ln(1−0.0213)) = 33 eggs.',
        result: '33 eggs for 50% chance (99,000,000 Sheckles)',
        takeaway: 'Hatching 33 Legendary Eggs gives a >50% probability of obtaining at least one Turtle.'
      }
    ];
  }
  if (slug === 'grow-a-garden-trade-calculator') {
    return [
      {
        title: 'Example 1: Gold Carrot & Rare Pet for Legendary Cow',
        scenario: 'Offering Gold Carrot (174,400 Sheckles) + Orange Tabby (600,000 Sheckles) = 774,400 Sheckles, receiving a Cow (800,000 Sheckles).',
        inputValues: { 'Your Offer': '774,400 Sheckles', 'Their Offer': '800,000 Sheckles' },
        calculation: 'Value Difference = 800,000 − 774,400 = +25,600 Sheckles (+3.3%). Their offer is higher than your offer.',
        result: 'Win (Big W for You!)',
        takeaway: 'Since 800,000 Sheckles is >1.05x of 774,400 Sheckles (or higher value), this trade is a net win for you.'
      },
      {
        title: 'Example 2: Equal Sheckle Value Trade',
        scenario: 'Offering items worth 50,000,000 Sheckles and receiving items worth 50,000,000 Sheckles.',
        inputValues: { 'Your Offer': '50,000,000 Sheckles', 'Their Offer': '50,000,000 Sheckles' },
        calculation: 'Value Difference = 0 Sheckles. Their total is within ±5% of your total.',
        result: 'Fair Trade (Balanced)',
        takeaway: 'Equal value trades are evaluated as Fair Trade.'
      }
    ];
  }
  if (slug === 'grow-a-garden-stock-timer') {
    return [
      {
        title: 'Example 1: Tracking Seed & Gear Shop Restock Boundaries',
        scenario: 'Monitoring Seed Shop and Gear Shop restocks on the 5-minute clock boundary (:00, :05, :10, :15, etc.).',
        inputValues: { 'Cycle': '5 minutes', 'Current Time': '8:02:15 AM' },
        calculation: 'Remaining time = 300 seconds − (135 seconds) = 165 seconds (2m 45s). Next restock at 8:05:00 AM.',
        result: 'Restock in 02m 45s',
        takeaway: 'Seed and Gear shops refresh every 5 minutes on the dot.'
      },
      {
        title: 'Example 2: Tracking Pet Egg Shop Restock Boundary',
        scenario: 'Monitoring Pet Egg Shop restocks on the 30-minute clock boundary (:00, :30).',
        inputValues: { 'Cycle': '30 minutes', 'Current Time': '8:12:00 AM' },
        calculation: 'Remaining time = 1800 seconds − (720 seconds) = 1080 seconds (18m 00s). Next restock at 8:30:00 AM.',
        result: 'Restock in 18m 00s',
        takeaway: 'Head to the Pet Egg Shop 30 seconds before the 30-minute mark to claim fresh eggs.'
      }
    ];
  }

  if (slug === 'pubg-mobile-sensitivity-generator') {
    return [
      {
        title: 'Example 1: §1a Community Preset Default Profile (6.5″ · 90 FPS · 4 Fingers · Always On)',
        scenario: 'Generating the baseline PUBG Mobile & BGMI profile for a standard 6.5″ phone at 90 FPS with 4-finger claw, Gyroscope Always On, Balanced playstyle, and full 6x zoom.',
        inputValues: {
          'Screen & FPS': '6.5″ · 90 FPS',
          'Layout & Mode': '4 Fingers · Always On · Balanced',
          '6x Zoom Setting': 'Full 6x Magnification',
        },
        calculation: 'Exact §1a Community Preset starting values: TPP No Scope (Cam 120%, ADS 100%, Gyro 300%, ADS Gyro 300%), Red Dot (Cam 55%, ADS 52%, Gyro 290%, ADS Gyro 290%), 3x (Cam 25%, ADS 26%, Gyro 230%, ADS Gyro 230%), 6x (Cam 12%, ADS 14%, Gyro 110%, ADS Gyro 115%), 8x (Cam 9%, ADS 11%, Gyro 85%, ADS Gyro 90%).',
        result: 'Red Dot ADS = 52% · 8x Gyro = 85% · Free Look Presets Active',
        takeaway: 'Starting values are labeled as a Community Preset (not official Krafton defaults); upload your entered layout in-game via Settings → Sensitivity → Cloud Management → Search Method.'
      },
      {
        title: 'Example 2: Larger 6.7″ Display at 60 FPS With Gyroscope Enabled',
        scenario: 'Adapting the Community Preset via the builder’s interpolation model to a 6.7″ phone running at 60 FPS with Gyroscope Always On.',
        inputValues: {
          'Screen & FPS': '6.7″ · 60 FPS',
          'Layout & Mode': '4 Fingers · Always On · Balanced',
        },
        calculation: 'Screen factor = 0.996, Camera/ADS FPS factor = 0.966, Gyro FPS factor = 0.988. Red Dot Cam = round(55 × 0.966 × 0.996) = 53%; 3x Cam = round(25 × 0.966 × 0.996) = 24%; 3x ADS = round(26 × 0.966 × 0.996) = 25%; 8x ADS Gyro = round(90 × 0.988) = 89%.',
        result: 'Red Dot Cam = 53% · 3x Cam = 24% · 3x ADS = 25% · 8x ADS Gyro = 89%',
        takeaway: 'Per-input multipliers are a builder’s interpolation model reflecting sourced FPS behavior (111 @40 FPS → 114 @60 FPS → 118 @90 FPS).'
      },
      {
        title: 'Example 3: §1b Sanity Range Clamping & Flagging Verification',
        scenario: 'Verifying §1b range enforcement when high multipliers (small 4.7″ screen, 120 FPS, 2 fingers, or Gyroscope Off +25% ADS rule of thumb) push a scope cell past its verified sanity range.',
        inputValues: {
          'Test Case': '4.7″ · 120 FPS · 2 Fingers · Gyro Off (+25% ADS)',
          '§1b 4x ADS Band': '20–30%',
        },
        calculation: 'Raw 4x ADS = round(21 × 1.025 × 1.036 × 1.04 × 1.25) = 29% (within 20–30%), while raw Red Dot ADS = 71% exceeds the §1b Red Dot ADS band (50–70%) and clamps cleanly to 70% with a visible clamp flag.',
        result: 'Out-of-Range Raw Values Clamped & Flagged to §1b Bounds',
        takeaway: 'Clamping prevents extreme outliers from exceeding §1b bounds or system caps (1–300% Camera/ADS, 1–400% Gyroscope), and every clamped cell displays raw → clamped percentages.'
      }
    ];
  }

  if (slug === 'pubg-mobile-sensitivity-converter') {
    return [
      {
        title: 'Example 1: Compact 6.1″ Phone to Large 6.9″ Phone (Camera 125%)',
        scenario: 'Converting a 125% TPP Camera sensitivity from a compact 6.1″ phone to a larger 6.9″ phone at matching 90 FPS.',
        inputValues: {
          'Source Device': '6.1″ Phone · 90 FPS',
          'Target Device': '6.9″ Phone · 90 FPS',
          'Source Camera': '125%',
        },
        calculation: 'Damped inverse diagonal scaling factor = 0.8957 (pure inverse 6.1/6.9 = 0.8841 would give 110.5%; community damped factor gives 125 × 0.8957 = 111.96%).',
        result: 'Target Camera Sensitivity = 112%',
        takeaway: 'Matches the published 125% (6.1″) → 112% (6.9″) community phone conversion anchor cleanly.'
      },
      {
        title: 'Example 2: Baseline 6.7″ Phone to 11″ Tablet (Red Dot ADS 52%)',
        scenario: 'Transferring a baseline 6.7″ phone Red Dot ADS setting (52%) onto an 11″ iPad Air/Pro class tablet.',
        inputValues: {
          'Source Device': '6.7″ Baseline Phone (×1.00)',
          'Target Device': '11″ Tablet (×0.78 anchor midpoint)',
          'Source Red Dot ADS': '52%',
        },
        calculation: 'Touch anchor factor for 10.9–11″ tablets spans ×0.75–0.80 (midpoint ×0.78). 52 × 0.78 = 40.56%.',
        result: 'Target Red Dot ADS = 41%',
        takeaway: 'Preserves physical swipe travel across the larger tablet glass; keep the phone-only §1b clamp off so tablet reductions are not pushed up.'
      },
      {
        title: 'Example 3: 6.1″ Phone Gyroscope (400%) to 11″ Tablet (Conflicting Sources)',
        scenario: 'Testing gyroscope conversion from a 6.1″ phone running 400% Red Dot Gyro onto an 11″ tablet.',
        inputValues: {
          'Source Device & Gyro': '6.1″ Phone · 400% Gyro',
          'Target Device': '11″ Tablet',
          'Strategy': '217G Worked Table (×0.88) vs. Touch Damped Default',
        },
        calculation: 'At 217G’s ×0.88 worked factor: 400 × 0.88 = 352% (217G published table rounds to 353%; 380 → 334/335, 350 → 308/309, 285 → 251, 220 → 194, 140 → 123, 85 → 75).',
        result: 'Target Gyro = 352% (×0.88) — Always Adjust to Taste',
        takeaway: '217G prose mentions +15% gyro while its worked table decreases by ×0.88 and gamingsensi uses ×0.90; no +15% boost is ever hard-coded.'
      }
    ];
  }

  if (slug === 'pubg-mobile-emulator-sensitivity-converter') {
    return [
      {
        title: 'Example 1: Standard 800 DPI GameLoop Pro Baseline',
        scenario: 'Setting up PUBG Mobile & BGMI on the official GameLoop emulator using a common 800 DPI gaming mouse.',
        inputValues: {
          'Emulator & DPI': 'GameLoop · 800 DPI',
          'Free Look & Camera TPP': '100% Free Look · 85% Camera TPP',
        },
        calculation: 'Reads directly from the editable single-source pro-settings preset table: Red Dot/Holo = 36%, 2x = 32%, 3x = 28%, 4x = 22%, 6x = 18%, 8x = 12%.',
        result: 'Red Dot ADS = 36% (Inside Corroborating 35–40% Range)',
        takeaway: '800 DPI Red Dot ADS (36%) aligns with the second guide’s overlapping 35–40% baseline without needing an unverified mobile conversion formula.'
      },
      {
        title: 'Example 2: Switching From 400 DPI to 800 DPI (Empirical vs. Strict Halving)',
        scenario: 'Comparing what happens when a GameLoop player raises mouse DPI from 400 DPI to 800 DPI on Red Dot / Holo.',
        inputValues: {
          '400 DPI Red Dot Preset': '42%',
          '800 DPI Red Dot Preset': '36%',
        },
        calculation: 'Strict inverse-DPI halving (42 ÷ 2) would yield 21%, whereas the verified empirical preset table specifies 36%.',
        result: 'Uses Empirical Table Value 36% (Not 21%)',
        takeaway: 'Doubling DPI roughly lowers needed sliders in general, but pro emulator settings are non-linear—present the empirical table as-is.'
      },
      {
        title: 'Example 3: Higher-Speed 1200 DPI Sniping & 4x Control',
        scenario: 'Inspecting mid- and long-range scope values on GameLoop at 1200 DPI.',
        inputValues: {
          'Mouse DPI': '1200 DPI',
          'Scopes Inspected': '4x · 6x · 8x',
        },
        calculation: 'Reads directly from the verified 1200 DPI column: Red Dot = 28%, 2x = 24%, 3x = 20%, 4x = 16%, 6x = 12% (verify Full 6x vs. Zoomed 3x), 8x = 8%.',
        result: '1200 DPI 4x ADS = 16% · 6x = 12% · 8x = 8%',
        takeaway: 'Upload edited values in-game via Settings → Sensitivity → Cloud Management → Search Method.'
      }
    ];
  }

  if (slug === 'pubg-mobile-nickname-generator') {
    return [
      {
        title: 'Example 1: Styling "Shadow" (6 Chars) With a 4-Char Prefix + 2-Char Suffix',
        scenario: 'Adding an ornate wing frame to a 6-character base name "Shadow" while checking the 16-character limit and UTF-16 unit count.',
        inputValues: {
          'Base Name': 'Shadow (6 chars)',
          'Prefix & Suffix Frame': '꧁༺★『 (4 chars) + 』༻ (2 chars)',
        },
        calculation: 'Total Unicode characters = 4 (prefix) + 6 (Shadow) + 2 (suffix) = 12 characters. In Clean Plain Text or Small Caps, UTF-16 units = 12; in Unicode Serif Bold, UTF-16 units = 4 + 12 + 2 = 18 units (wide-glyph warning surfaced).',
        result: '12 / 16 Characters — Within Limit (Watch UTF-16 Units on Astral Styles)',
        takeaway: 'Everything counts toward the unofficial 16-character cap; checking both counts protects your Rename Card.'
      },
      {
        title: 'Example 2: Over-Limit Pre-Spend Warning on 17+ Character Result',
        scenario: 'Combining a longer base name (e.g. "NightShadow" = 11 chars) with a 4-char prefix + 2-char suffix before attempting an in-game rename.',
        inputValues: {
          'Base Name': 'NightShadow (11 chars)',
          'Frame': '4-char prefix + 2-char suffix (6 chars)',
        },
        calculation: 'Total length = 4 + 11 + 2 = 17 characters, exceeding the 16-character maximum by 1 character.',
        result: 'Flagged: OVER 16-CHAR LIMIT (17 / 16 Chars) Before Spending Rename Card',
        takeaway: 'Never risk burning a Rename Card (180 UC in Shop → Treasures; first free from Level 10 Growth / Progress Mission; once per day limit) on a 17+ char result.'
      },
      {
        title: 'Example 3: Replacing Normal ASCII Spaces With the Invisible-Space Glyph',
        scenario: 'Formatting a two-word nickname ("Night Wolf") when normal spaces are rejected by PUBG Mobile & BGMI.',
        inputValues: {
          'Input Text': 'Night Wolf (contains normal space)',
          'Spacing Workaround': 'Invisible Space Glyph ㅤ (U+3164)',
        },
        calculation: 'Normal ASCII space is replaced by 1 invisible-space glyph: "NightㅤWolf" = 10 characters total (10 UTF-16 units in plain text).',
        result: 'Valid Spacing Workaround (10 / 16 Chars · No Normal Spaces)',
        takeaway: 'The invisible-space glyph (U+3164) satisfies the space restriction while counting cleanly as 1 character.'
      }
    ];
  }

  if (slug === 'pubg-mobile-clan-name-generator') {
    return [
      {
        title: 'Example 1: Formatting a Compact Clan Tag Frame Within 16 Characters',
        scenario: 'Pairing a 3-character generic clan tag (IVG) with a 6-character player name (Shadow) using the TAG丨Name divider.',
        inputValues: {
          'Clan Tag': 'IVG (3 chars)',
          'Divider & Player Name': '丨 (1 char) + Shadow (6 chars)',
        },
        calculation: 'Total tagged name length = 3 + 1 + 6 = 10 characters (10 UTF-16 units in Plain/Small Caps, 19 UTF-16 units in astral bold styles).',
        result: 'IVG丨Shadow = 10 / 16 Chars (Tag Display Rule Checked)',
        takeaway: 'Shows both character count and UTF-16 units while leaving separate clan-name limits unstated because no second-source confirmation exists.'
      },
      {
        title: 'Example 2: Styling a Ready-Made Builder-Written Clan Name With Invisible Spacing',
        scenario: 'Picking "Iron Vanguard" from the builder-written Tactical & Recon list and preparing a space-free styled variant.',
        inputValues: {
          'Selected Clan Name': 'Iron Vanguard',
          'Spacing Rule': 'Normal ASCII space → ㅤ (U+3164)',
        },
        calculation: 'Applies the shared §5 Unicode style engine across 10 styles and computes exact char count (13 chars) and UTF-16 unit count for wide-glyph awareness.',
        result: '13 / 16 Tag Display Check + Wide-Glyph & Rename Card Notes',
        takeaway: 'Uses generic builder-written clan lists without stating unverified clan-specific character limits.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-uc-converter') {
    return [
      {
        title: 'Example 1: Global USD 660 UC Pack Rate',
        scenario: 'Converting the mid-tier 600 + 60 = 660 UC global pack ($9.99) to unit UC cost.',
        inputValues: {
          Ladder: 'Global PUBG Mobile (USD)',
          Pack: '600 Base + 60 Bonus = 660 Total UC',
          'Pack Price': '$9.99',
        },
        calculation: 'Unit rate = $9.99 / 660 Total UC = $0.01513636…',
        result: '$0.01514 per UC',
        takeaway: 'Comparing on Total UC (Base + Bonus) shows the true savings of the 60 bonus UC over the entry $0.99 pack ($0.01650/UC).'
      },
      {
        title: 'Example 2: BGMI India INR 660 UC Official Channel Rate',
        scenario: 'Evaluating the 600 + 60 = 660 UC pack at the verified BGMI official top-up channel price of ₹750.',
        inputValues: {
          Ladder: 'BGMI India (INR)',
          Pack: '600 Base + 60 Bonus = 660 Total UC',
          'Pack Price': '₹750',
        },
        calculation: 'Unit rate = ₹750 / 660 Total UC = ₹1.13636… (BGMI UC cannot transfer to global PUBG Mobile accounts).',
        result: '₹1.136 per UC',
        takeaway: 'If your in-app Play Store or App Store shows ₹899 for 660 UC, edit that row directly to recalculate your exact store cost.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-uc-pack-optimizer') {
    return [
      {
        title: 'Example 1: Cheapest Bundle for 720 UC (Royale Pass Elite Lv 1–100)',
        scenario: 'Finding the minimum-cost Global USD pack combination to reach the current A-series 720 UC Royale Pass Elite tier.',
        inputValues: {
          'Target UC': '720 UC',
          Ladder: 'Global PUBG Mobile (USD)',
          Preset: 'Royale Pass — Elite (Lv 1–100)',
        },
        calculation: '1 × 660 UC ($9.99) + 1 × 60 UC ($0.99) = 720 Total UC for $10.98 ($0.01525/UC). Single overshooting 1,800 UC pack would cost $24.99.',
        result: '$10.98 Total ($0.01525/UC · 0 Leftover UC)',
        takeaway: 'Completing Elite Lv 1–100 also returns up to 720 UC, avoiding unnecessary overspend on the 1,800 UC pack.'
      },
      {
        title: 'Example 2: Cheapest Bundle for 1,920 UC (Elite Pass Plus)',
        scenario: 'Optimizing top-up packs for the current A-series 1,920 UC Elite Pass Plus preset.',
        inputValues: {
          'Target UC': '1,920 UC',
          Ladder: 'Global PUBG Mobile (USD)',
          Preset: 'Royale Pass — Elite Pass Plus',
        },
        calculation: '1 × 1,800 UC ($24.99) + 2 × 60 UC ($1.98) = 1,920 Total UC for $26.97 ($0.01405/UC), compared to $49.99 for a single 3,850 UC pack.',
        result: '$26.97 Total ($0.01405/UC · Saves $23.02 vs. 3,850 Pack)',
        takeaway: 'Combining the 1,800 UC pack with two 60 UC packs hits 1,920 UC exactly without paying for extra unused UC.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-gun-lab-calculator') {
    return [
      {
        title: 'Example 1: Level 1 → Level 4 (Elimination Broadcast / Kill Message)',
        scenario: 'Planning the upgrade path from Level 1 Basic Appearance to Level 4 Elimination Broadcast (Kill Message) with 0 owned Materials and Paints.',
        inputValues: {
          'Current Level': 'Lv 1 (Basic Appearance)',
          'Target Level': 'Lv 4 (Elimination Broadcast (Kill Message))',
          'Owned Inventory': '0 Materials · 0 Paints',
        },
        calculation: 'Materials: 2 (Lv 2) + 3 (Lv 3) + 4 (Lv 4) = 9. Paints: 25 (Lv 2) + 40 (Lv 3) + 55 (Lv 4) = 120.',
        result: '9 Materials · 120 Paints Needed',
        takeaway: 'Level 4 unlocks the Kill Message for 9 Materials and 120 Paints—an achievable mid-track milestone before high-tier costs escalate.'
      },
      {
        title: 'Example 2: Level 1 → Level 7 (Full Max Track to Loot Crate) & Level 5 → Level 7',
        scenario: 'Comparing the full 7-level standard upgrade track (M416 Glacier canonical pattern) against finishing from Level 5 On-Hit Effect.',
        inputValues: {
          'Full Track (Lv 1 → Lv 7)': '0 owned Materials · 0 owned Paints',
          'Finish Max (Lv 5 → Lv 7)': 'Lv 5 (14M / 190P already applied)',
        },
        calculation: 'Lv 1 → Lv 7 = 2+3+4+5+6+7 = 27 Materials and 25+40+55+70+80+100 = 370 Paints. Lv 5 → Lv 7 = 6+7 = 13 Materials and 80+100 = 180 Paints.',
        result: '27M / 370P (Lv 1→7) · 13M / 180P (Lv 5→7)',
        takeaway: 'Levels 6 and 7 alone account for 13 of the 27 Materials (nearly half the track) and 180 of the 370 Paints.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-damage-calculator') {
    return [
      {
        title: 'Example 1: M416 vs Lv2 Vest (Chest Shots)',
        scenario: 'Evaluating M416 chest shots (41 base damage, 700 RPM / 85.7ms interval) against a 100 HP target wearing a Lv2 vest (40% reduction).',
        inputValues: {
          Weapon: 'M416 (41 Base Dmg · 700 RPM)',
          Armor: 'Lv2 Vest (-40%)',
          'Hit Zone': 'Chest (Verified Core)',
        },
        calculation: '41 × 0.60 = 24.6/hit → ceil(100 / 24.6) = 5 shots → TTK = 4 × 85.7ms = 343ms; DPS = 24.6 × 700 / 60 = 287.',
        result: '24.6 Dmg/Hit · 5 Shots · 343ms TTK · 287 DPS',
        takeaway: 'Because 4 hits deal 98.4 damage, M416 stops 1.6 HP short of a 4-shot kill against Lv2 armor.'
      },
      {
        title: 'Example 2: AKM & Kar98k vs Lv3 Vest (Chest Shots)',
        scenario: 'Comparing AKM (48 base, 600 RPM) and Kar98k (79 base, 1.9s cycle) chest hits against a Lv3 vest (55% reduction).',
        inputValues: {
          'AKM vs Lv3': '48 Base · 600 RPM (100ms)',
          'Kar98k vs Lv3': '79 Base · 1.9s bolt cycle',
        },
        calculation: 'AKM: 48 × 0.45 = 21.6/hit → 5 shots → 4 × 100ms = 400ms (216 DPS). Kar98k: 79 × 0.45 = 35.55 (35.6) → 3 shots → 2 × 1.9s = 3.8s.',
        result: 'AKM: 21.6/hit · 5 shots · 400ms | Kar98k: 35.6/hit · 3 shots · 3.8s',
        takeaway: 'Lv3 vests force bolt-action SRs into 3 chest shots (3.8s TTK on Kar98k), underscoring why headshots matter for sniper rifles.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-weapon-duel') {
    return [
      {
        title: 'Example 1: Beryl M762 vs M416 on Lv2 Vest (Chest Shots)',
        scenario: 'Head-to-head chest TTK duel on a Lv2 vest (40% reduction) between Beryl M762 (44 base, 698 RPM) and M416 (41 base, 700 RPM).',
        inputValues: {
          'Weapon A': 'Beryl M762 (44 Dmg · 698 RPM)',
          'Weapon B': 'M416 (41 Dmg · 700 RPM)',
          Armor: 'Lv2 Vest (-40% · Chest Core)',
        },
        calculation: 'Beryl: 44 × 0.60 = 26.4/hit → 4 shots → 3 × 86.0ms = 258ms TTK. M416: 41 × 0.60 = 24.6/hit → 5 shots → 4 × 85.7ms = 343ms TTK.',
        result: 'Beryl M762 wins by 85ms (258ms vs 343ms)',
        takeaway: 'Crossing the 25-damage threshold per Lv2 chest hit lets Beryl kill in 4 bullets instead of 5, creating an 85ms lead.'
      },
      {
        title: 'Example 2: Groza vs AKM on Lv2 Vest (Chest Shots)',
        scenario: 'Comparing airdrop 7.62 AR Groza (48 base, 750 RPM) against AKM (48 base, 600 RPM) on Lv2 armor.',
        inputValues: {
          'Weapon A': 'Groza (48 Dmg · 750 RPM)',
          'Weapon B': 'AKM (48 Dmg · 600 RPM)',
          Armor: 'Lv2 Vest (-40% · Chest Core)',
        },
        calculation: 'Both deal 48 × 0.60 = 28.8/hit (4 shots to kill). Groza TTK = 3 × 80ms = 240ms; AKM TTK = 3 × 100ms = 300ms.',
        result: 'Groza wins by 60ms (240ms vs 300ms)',
        takeaway: 'With identical base damage, Groza’s faster fire rate saves 20ms per bullet interval after shot 1.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-kd-calculator') {
    return [
      {
        title: 'Example 1: Computing KD Ratio, Win %, Headshot % & Avg Damage',
        scenario: 'Evaluating a player profile with 850 matches, 96 wins, 3,400 kills, 754 deaths, 1,020 headshots, and 512,350 total damage.',
        inputValues: {
          'Matches / Wins': '850 matches · 96 wins',
          'Kills / Deaths': '3,400 kills · 754 deaths',
          'Headshots / Damage': '1,020 headshots · 512,350 damage',
        },
        calculation: 'KD = 3400 / 754 = 4.51; Win % = 96 / 850 × 100 = 11.29%; Headshot % = 1020 / 3400 × 100 = 30.00%; Avg Damage = 512350 / 850 = 602.8.',
        result: '4.51 KD · 11.29% Win · 30.00% HS · 602.8 Avg Dmg',
        takeaway: 'When deaths = 0, the calculator safely displays kills as KD instead of failing on division by zero.'
      },
      {
        title: 'Example 2: Additional Kills Needed for 5.00 Target KD',
        scenario: 'Finding how many additional kills are needed to raise 3,400 / 754 (4.51 KD) to 5.00 KD with deaths held constant.',
        inputValues: {
          'Current Kills / Deaths': '3,400 kills · 754 deaths',
          'Target KD': '5.00',
        },
        calculation: 'Total required kills = ceil(5.00 × 754) = 3,770. Additional kills needed = 3,770 − 3,400 = 370.',
        result: '+370 More Kills Needed',
        takeaway: 'Holding deaths constant shows the exact kill deficit needed cleanly without guessing win survival variance.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-rank-points-planner') {
    return [
      {
        title: 'Example 1: Diamond (3,450 RP) to Ace (4,200 RP) at +18 RP/Match',
        scenario: 'Planning a rank push from 3,450 RP to Ace (4,200 RP) averaging +18 RP and 22 minutes per match.',
        inputValues: {
          'Current → Target RP': '3,450 → 4,200 (Ace)',
          'Avg RP / Match': '+18 RP',
          'Avg Match Time': '22 min',
        },
        calculation: 'RP Needed = 4,200 − 3,450 = 750 RP. Matches = ceil(750 / 18) = 42. Hours = (42 × 22) / 60 = 15.4 hours.',
        result: '750 RP · 42 Matches · 15.4 Hours (+ Ace Promotion Gate)',
        takeaway: 'Reaching 4,200 RP also requires completing the Ace Promotion Match streak (Top 15 Erangel / Top 8 Livik × 3).'
      },
      {
        title: 'Example 2: Crown V (3,700 RP) to Ace Master (4,700 RP) at +25 RP/Match',
        scenario: 'Calculating exact match volume from Crown V (3,700 RP) to Ace Master (4,700 RP) at +25 RP per match.',
        inputValues: {
          'Current → Target RP': '3,700 → 4,700 (Ace Master)',
          'Avg RP / Match': '+25 RP',
        },
        calculation: 'RP Needed = 4,700 − 3,700 = 1,000 RP. Matches = ceil(1,000 / 25) = 40 matches exactly.',
        result: '1,000 RP · 40 Matches (+ Ace & Ace Master Gates)',
        takeaway: 'Because Conqueror is a live Top 500 server/mode leaderboard gate, no static RP number is hard-coded for Conqueror.'
      }
    ];
  }

  if (tool.id === 'pubg-mobile-lucky-spin-simulator') {
    return [
      {
        title: 'Example 1: 1% Drop Rate, 50 Spins (No Pity) & 100-Spin Pity at 60 UC/Spin',
        scenario: 'Simulating a 60 UC/spin event with 1% odds across 50 planned spins vs. a 100-spin hard guarantee.',
        inputValues: {
          'Drop Rate / Cost': '1% (0.01) · 60 UC/spin',
          'Planned / Pity': '50 spins · Optional 100-spin hard pity',
        },
        calculation: 'P(≥1 in 50) = 1 − 0.99^50 = 39.50%; Expected = 1/0.01 = 100 spins (6,000 UC); Median = ceil(ln 0.5 / ln 0.99) = 69 spins (4,140 UC); Hard pity = 100 spins (6,000 UC).',
        result: '39.50% at 50 Spins · 69 Median (4,140 UC) · 100 Pity (6,000 UC)',
        takeaway: 'Even at 50 spins (3,000 UC), more than 60% of players will miss a 1% drop without hitting pity.'
      },
      {
        title: 'Example 2: 10 UC First Daily Draw + Flat 60 UC for 10 Spins',
        scenario: 'Summing spin costs when the first draw is discounted to 10 UC followed by 9 spins at 60 UC each.',
        inputValues: {
          '1st Draw / Regular': '10 UC first · 60 UC spins 2–10',
          'Spin Count': '10 spins',
        },
        calculation: 'Total Cost = 10 + (9 × 60) = 10 + 540 = 550 UC (saving 50 UC vs 600 UC standard 10-spin bundle).',
        result: '550 UC Total for 10 Spins',
        takeaway: 'Supports both discounted-first-draw flat ladders and fully custom escalating per-spin schedules.'
      }
    ];
  }

  if (tool.gameId === 'pubg-mobile' && tool.badge === 'Scheduled') {
    return [];
  }

  if (slug === 'free-fire-sensitivity-generator') {
    return [
      {
        title: 'Example 1: §1a Community Preset Default Profile (6.5″ · 60 FPS · 3 Fingers · Balanced)',
        scenario: 'Generating the OB44 0–200 sensitivity baseline on a standard 6.5″ phone at 60 FPS with 3-finger layout and Balanced playstyle.',
        inputValues: {
          'RAM & Baseline': '§1a Community Reference (6.5″ · 60 FPS)',
          'Layout & Style': '3 Fingers · Balanced · Fire Button 49%',
        },
        calculation: 'Equals §1a Community Preset verbatim: General 180, Red Dot 172, 2x 160, 4x 145, Sniper 90, Free Look 75, Fire Button 49%. No gyroscope setting exists in Free Fire.',
        result: 'General 180 · Red Dot 172 · 2x 160 · 4x 145 · Sniper 90 · Free Look 75 · Fire Button 49%',
        takeaway: 'Starting baselines are labeled COMMUNITY PRESET (no official Garena defaults), and sliders save per-device.'
      },
      {
        title: 'Example 2: §1c 2–3 GB RAM Tier Midpoints vs. §1b Sanity Bounds',
        scenario: 'Selecting the 2–3 GB low-end RAM tier (Android DPI ~390–460) under Balanced playstyle.',
        inputValues: {
          'RAM Tier': '2–3 GB RAM (Android DPI ~390–460)',
          'Playstyle': 'Balanced',
        },
        calculation: 'Raw §1c midpoints (half-up): General (190+196)/2 = 193; Red Dot (186+192)/2 = 189; 2x (182+188)/2 = 185; 4x (175+180)/2 = 177.5 → 178; Sniper (110+115)/2 = 112.5 → 113; Free Look (86+90)/2 = 88. With §1b bounds enabled, out-of-range outputs clamp cleanly (e.g. 4x 178 → 145) and display clamp flags.',
        result: '§1c Midpoints: 193 / 189 / 185 / 178 / 113 / 88 (DPI ~390–460)',
        takeaway: 'Lower-RAM devices scale higher to offset touch latency and lower frame pacing, while §1b clamping protects controllability.'
      },
      {
        title: 'Example 3: §1b Sanity Bounds Verification (4x = 165 Clamped & Flagged)',
        scenario: 'Checking an out-of-range 4x Scope value of 165 against the verified §1b 4x sanity band (120–145).',
        inputValues: {
          'Scope & Raw Input': '4x Scope = 165',
          '§1b 4x Sanity Range': '120–145 (System Cap 0–200)',
        },
        calculation: '165 exceeds the §1b 4x ceiling of 145, so it clamps to 145 and raises an explicit clamp flag.',
        result: 'Clamped: 165 → 145 (§1b 120–145)',
        takeaway: 'Every generated or tuned slider stays inside [0, 200] and verified §1b sanity ranges.'
      }
    ];
  }

  if (slug === 'free-fire-headshot-sensitivity-tuner') {
    return [
      {
        title: 'Example 1: Drag Flies Over the Head (Red Dot 172 → 167)',
        scenario: 'Your upward headshot drag overshoots the enemy head while using the §1a Red Dot baseline of 172.',
        inputValues: {
          'Active Slider': 'Red Dot = 172',
          'Observed Symptom': 'Drag flies over the head (−5 on that scope)',
        },
        calculation: '172 − 5 = 167 (within §1b Red Dot sanity range 160–185).',
        result: 'Red Dot = 167',
        takeaway: 'Lowering the active optic by 5 keeps the crosshair locked onto the head hitbox instead of sailing above.'
      },
      {
        title: 'Example 2: Drag Stops at the Chest (General 180 → 185 & Red Dot 172 → 177)',
        scenario: 'Your drag shot stalls on body/chest armor instead of climbing to the head.',
        inputValues: {
          'Active Sliders': 'General = 180 · Red Dot = 172',
          'Observed Symptom': 'Drag stops at the chest (+5 on General & Red Dot)',
        },
        calculation: 'General: 180 + 5 = 185 (within 170–190); Red Dot: 172 + 5 = 177 (within 160–185).',
        result: 'General = 185 · Red Dot = 177',
        takeaway: 'Boosting General and Red Dot by +5 gives vertical thumb drags enough speed to break chest lock.'
      }
    ];
  }

  if (tool.id === 'free-fire-sensitivity-scale-converter') {
    return [
      {
        title: 'Example 1: Pre-OB44 General 95 & 50 → OB44 (0–200) Scale',
        scenario: 'Converting legacy 0–100 General values across the verified redgame/Trucoman piecewise-linear curve (approximation / builder’s model).',
        inputValues: {
          'Direction': '0–100 (Pre-OB44) → 0–200 (OB44+)',
          'General (Anchor)': '95 (Old)',
          'General (Mid)': '50 (Old)',
        },
        calculation: 'Anchor (95, 185) maps 95 → 185 directly. Below 95, segment [0, 0] → [95, 185] scales 50 × (185 / 95) = 97.37 → 97 (flagged below §1b 170–190 band).',
        result: '95 → 185 · 50 → 97 (builder’s piecewise approximation)',
        takeaway: 'OB44 mapping is non-linear per slider rather than a flat 2× multiplier—and outputs below §1b sanity ranges are flagged so players can inspect before copying.'
      },
      {
        title: 'Example 2: Free Look 85 → 120 (Non-Linear Compression) & Reverse Check',
        scenario: 'Preventing the common 2× mistake on Free Look (where 85 × 2 = 170 overshoots in-game) and verifying exact round-trip inverse mapping.',
        inputValues: {
          'Free Look (Old)': '85',
          'Reverse General (New)': '185 and 200',
        },
        calculation: 'Free Look hits published anchor (85, 120) directly (NOT 170). Reversing General along [0,0]→[95,185]→[100,200] returns 185 → 95 and 200 → 100.',
        result: 'Free Look 85 → 120 · General 185 → 95 & 200 → 100',
        takeaway: 'Using per-slider published anchors keeps Free Look controllable after OB44 while guaranteeing exact inverse conversion back to 0–100.'
      }
    ];
  }

  if (tool.id === 'free-fire-device-sensitivity-converter') {
    return [
      {
        title: 'Example 1: Screen Size Shift at Fixed 120 FPS (6.1″ → 6.7″)',
        scenario: 'Upgrading from iPhone 14 Pro / 15 (6.1″, 120 FPS) to iPhone 14 Pro Max / 15 Plus (6.7″, 120 FPS) while preserving physical thumb drag distance.',
        inputValues: {
          'Source Device': '6.1″ · 120 FPS · General 170',
          'Target Device': '6.7″ · 120 FPS',
          'Screen Delta': '+0.6″ diagonal',
        },
        calculation: 'Larger screen requires lower slider to keep cm/360° feel steady: 170 + ((6.7 − 6.1) / 0.6) × (−6) = 170 − 6 = 164 (community model).',
        result: 'General = 164 (Screen Δ −6, FPS Δ 0)',
        takeaway: 'Moving up +0.6″ in display size reduces General by 6 points at matched refresh rate (6.1″ 170 → 6.7″ 164 matches published §4 iPhone anchors).'
      },
      {
        title: 'Example 2: Combined Size + FPS Shift (120 FPS → 60 FPS)',
        scenario: 'Testing General 170 on 6.1″/120 FPS moving to 6.7″/60 FPS, and Red Dot 162 moving from 120 FPS to 60 FPS on the same 6.1″ screen.',
        inputValues: {
          'Case A (General)': '170 on 6.1″ 120 FPS → 6.7″ 60 FPS',
          'Case B (Red Dot)': '162 on 6.1″ 120 FPS → 6.1″ 60 FPS',
        },
        calculation: 'Case A: 170 − 6 (size) + 15 (FPS drop 120→60) = 179 (within ±1 of published 178 anchor). Case B: 162 + 0 (size) + 14 (FPS drop) = 176.',
        result: 'General = 179 · Red Dot = 176',
        takeaway: 'Dropping from 120 FPS to 60 FPS offsets display-size reductions by boosting General (+15) and Red Dot (+14) to counter frame-time drag sluggishness.'
      }
    ];
  }

  if (tool.id === 'free-fire-evo-gun-token-calculator') {
    return [
      {
        title: 'Example 1: Classic Full Max Path (L1 → L7)',
        scenario: 'Maxing a standard 7-level Evo gun from Level 1 to Level 7 with zero spare tokens at the editable 10💎/token Universal Evo rate.',
        inputValues: {
          'Upgrade Path': 'L1 (0 spent) → L7',
          'Inventory Owned': '0 tokens',
          'Rate (Editable)': '10💎 per token',
        },
        calculation: '30 + 60 + 120 + 240 + 400 + 600 = 1,450 tokens × 10💎 = 14,500💎.',
        result: '1,450 tokens · 14,500💎',
        takeaway: 'The 14,500💎 L1→L7 token benchmark aligns closely with the ~16,000💎 MP40 "Predatory Cobra" L7 sanity anchor (token cost only, excluding Evo Vault unlock spins).'
      },
      {
        title: 'Example 2: Mid-Track Upgrade (L4 → L7) & Newer Gun L8 Track (L5 → L8)',
        scenario: 'Finishing a Level 4 gun (210 cumulative tokens already spent) to L7, or pushing a newer Level 5 gun (450 spent) to the 700-token L8 tier.',
        inputValues: {
          'Case A': 'Current L4 (210 spent) → L7',
          'Case B': 'Current L5 (450 spent) → L8 (Newer Evo)',
        },
        calculation: 'Case A: 1,450 − 210 = 1,240 tokens × 10💎 = 12,400💎. Case B: 2,150 − 450 = 1,700 tokens (400 + 600 + 700) × 10💎 = 17,000💎.',
        result: 'L4→L7: 1,240 tokens (12,400💎) · L5→L8: 1,700 tokens (17,000💎)',
        takeaway: 'Subtracted cumulative tokens at your current level (and any spare inventory tokens, clamped at 0) show the exact remaining token and diamond requirement.'
      }
    ];
  }

  if (tool.id === 'free-fire-diamonds-money-converter') {
    return [
      {
        title: 'Example 1: Standard USD Pack Conversions & Per-100💎 Rates',
        scenario: 'Checking cost and unit rate across entry (100💎), mid (310💎), and max top-up tiers (5,600💎) on the editable USD ladder.',
        inputValues: {
          'Ladder': 'USD ($) §6a Dated Reference Defaults',
          'Amounts': '100💎 · 310💎 · 5,600💎',
        },
        calculation: '100💎 → $0.99 ($0.99 / 100💎); 310💎 → $2.99; 5,600💎 → $49.99 (49.99 / 56 = $0.89 per 100💎).',
        result: '100💎 = $0.99 ($0.99/100💎) · 310💎 = $2.99 · 5,600💎 = $49.99 ($0.89/100💎)',
        takeaway: 'Stepping up from 100💎 to 5,600💎 lowers unit spend from $0.99 to $0.89 per 100 diamonds.'
      },
      {
        title: 'Example 2: INR Top-Tier Conversion (5,600💎 → ₹4,000)',
        scenario: 'Pricing 5,600 diamonds on the editable INR ladder to inspect rupees per diamond.',
        inputValues: {
          'Ladder': 'INR (₹) §6a Dated Reference Defaults',
          'Diamonds': '5,600💎',
        },
        calculation: '1 × 5,600💎 pack = ₹4,000; per-diamond rate = 4,000 ÷ 5,600 = ₹0.71 per 💎.',
        result: '5,600💎 → ₹4,000 (₹0.71 per 💎)',
        takeaway: 'Every pack row remains editable if regional App Store, Google Play, or bonus-diamond promos change.'
      }
    ];
  }

  if (tool.id === 'free-fire-diamond-cost-calculator') {
    return [
      {
        title: 'Example 1: Booyah Pass Premium Plus (899💎 USD) & Evo L1→L7 Tokens (14,500💎 USD)',
        scenario: 'Pricing verified §6b item goals using the cheapest pack bundle on the USD ladder.',
        inputValues: {
          'Goal A': 'Booyah Pass Premium Plus — 899💎 (USD)',
          'Goal B': 'Evo Gun L1→L7 Tokens (10💎 default) — 14,500💎 (USD)',
        },
        calculation: 'Goal A: 520 + 310 + 100 = 930💎 ($4.99 + $2.99 + $0.99 = $8.97), leftover 31💎. Goal B: 2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 = $130.95, leftover 40💎.',
        result: '899💎 → $8.97 (31💎 left) · 14,500💎 → $130.95 (40💎 left)',
        takeaway: 'Preset goals keep Booyah Pass and Evo token totals synced with Prompt 3 without manual math.'
      },
      {
        title: 'Example 2: Name Change Card (390💎) in INR',
        scenario: 'Reaching the 390💎 §6b Name Change Card goal at minimum INR store spend.',
        inputValues: {
          'Ladder': 'INR (₹)',
          'Preset': 'Name Change Card (390💎)',
        },
        calculation: '310 (₹250) + 100 (₹80) = 410💎 for ₹330; leftover = 410 − 390 = 20💎.',
        result: '310 + 100 = 410💎 · ₹330 (leftover 20💎)',
        takeaway: 'Buying 310 + 100 saves ₹70 versus the single 520💎 (₹400) pack while covering the full 390💎 cost.'
      }
    ];
  }

  if (tool.id === 'free-fire-diamond-pack-optimizer') {
    return [
      {
        title: 'Example 1: INR 800💎 & USD 399💎 Minimum-Spend Bundles',
        scenario: 'Minimising spend while keeping leftover diamonds as small as possible across §6a packs.',
        inputValues: {
          'Target A': '800💎 (INR)',
          'Target B': '399💎 (USD)',
        },
        calculation: 'Target A: 520 (₹400) + 3×100 (₹240) = 820💎 for ₹640, leftover 20💎. Target B: 310 ($2.99) + 100 ($0.99) = 410💎 for $3.98, leftover 11💎.',
        result: 'INR 800 → ₹640 (820💎, 20 left) · USD 399 → $3.98 (410💎, 11 left)',
        takeaway: 'Splitting under the next jump pack avoids paying ₹800 for 1,060💎 when 800💎 is your target.'
      },
      {
        title: 'Example 2: Large Evo Target 14,500💎 (USD)',
        scenario: 'Bundling official packs cleanly for a full L1→L7 Evo Gun token budget (14,500💎).',
        inputValues: {
          'Ladder': 'USD ($)',
          'Target': '14,500💎',
        },
        calculation: '2×5,600 ($99.98) + 2,180 ($19.99) + 1,060 ($9.99) + 100 ($0.99) = 14,540💎 for $130.95; leftover = 40💎.',
        result: '2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 · $130.95 (40💎 left)',
        takeaway: 'Multi-pack combination hits 14,540💎 within 40 diamonds of goal at $0.90 per 100💎.'
      }
    ];
  }

  if (tool.id === 'free-fire-nickname-generator') {
    return [
      {
        title: 'Example 1: Standard Text + Frame & Wide Bold 12-Unit Boundary',
        scenario: 'Comparing 1-unit standard characters against 2-unit wide astral bold glyphs inside the 12 stored UTF-16 unit limit.',
        inputValues: {
          'Case A': '"Shadow" (6) + 2-unit prefix + 2-unit suffix',
          'Case B': '5 bold letters (5 × 2 = 10) + 2-unit frame',
        },
        calculation: 'Case A: 6 + 2 + 2 = 10 stored units (valid, ≤ 12). Case B: 10 + 2 = 12 stored units (exact limit); adding 1 more letter pushes it to 13+ units (flagged over limit).',
        result: 'Case A = 10/12 valid · Case B = 12/12 exact limit (+1 letter → Over Limit)',
        takeaway: 'Check the UTF-16 stored unit count—never just visual characters—before spending a 390💎 Name Change Card.'
      },
      {
        title: 'Example 2: Invisible Spacing With U+3164 ("Dark" + U+3164 + ★)',
        scenario: 'Adding clean spacing in Free Fire names where normal ASCII spaces fail validation.',
        inputValues: {
          'Invalid Input': '"Dark ★" (normal ASCII space)',
          'Fixed Input': '"Darkㅤ★" (U+3164 Hangul filler)',
        },
        calculation: 'Normal space fails immediately (flagged invalid with U+3164 suggested). Replacing with U+3164 gives 4 + 1 + 1 = 6 characters / 6 stored units (valid).',
        result: 'Darkㅤ★ = 6 valid units · Normal spaces flagged with one-click U+3164 fix',
        takeaway: 'Always use the U+3164 Hangul filler (1 unit) rather than normal spaces to prevent rejection.'
      }
    ];
  }

  if (tool.id === 'free-fire-guild-name-generator') {
    return [
      {
        title: 'Example 1: Bracketed Guild Tag + Standard Guild Name Within 12 Units',
        scenario: 'Formatting a generic squad tag and guild name within Free Fire’s verified 3–12 character / 12-unit limit.',
        inputValues: {
          'Guild Tag': 'IV (2 units)',
          'Guild Name': 'Vanguard (8 units)',
          'Frame': '『TAG』Name (+2 units)',
        },
        calculation: '2 + 8 + 2 = 12 stored UTF-16 units (valid at cap; avoids unverified 20/25-char dissenting claims).',
        result: '『IV』Vanguard = 12 / 12 stored units (Valid)',
        takeaway: 'Keep tags short (2 chars) so styled guild tags + names remain under 12 stored units before spending 500💎 in the Guild Store.'
      }
    ];
  }

  if (tool.id === 'free-fire-damage-ttk-calculator') {
    return [
      {
        title: 'Example 1: AK 61 HP / 560 RPM vs Lv0 and Lv2 Vest (50% Preset)',
        scenario: 'Comparing shots-to-kill, time-to-kill, and burst DPS for an unarmored target versus Level 2 armor under the calculators.games model.',
        inputValues: {
          'Weapon': 'AK (61 HP base damage, 560 RPM, 0% AP)',
          'Target': '200 HP, Level 0 vs Level 2 vest (50% reduction preset)',
        },
        calculation: 'Interval = 60 / 560 = 0.1071s. No vest: dmg = 61, shots = ceil(200 / 61) = 4, TTK = (4 − 1) × 0.1071s = 0.32s, DPS = 61 × 560 / 60 = 569. Lv2 vest (50%): dmg = 30.5, shots = ceil(200 / 30.5) = 7, TTK = (7 − 1) × 0.1071s = 0.64s.',
        result: 'No Vest: 4 shots, 0.32s TTK, 569 DPS · Lv2 Vest (50%): 7 shots, 0.64s TTK, 285 DPS',
        takeaway: 'Level 2 armor doubles TTK from 0.32s to 0.64s by forcing 3 extra hits; interval math counts 0s for the first bullet.'
      },
      {
        title: 'Example 2: NKB Armor Penetration Interaction (50 Damage vs Lv3 Vest with 77% AP)',
        scenario: 'Testing the verified NKB AP formula where weapon armor penetration multiplicatively reduces enemy vest mitigation.',
        inputValues: {
          'Base Hit': '50 damage',
          'Enemy Vest': 'Level 3 vest (55% baseline reduction under NKB model)',
          'Weapon AP': '77% armor penetration',
        },
        calculation: 'Net vest mitigation = baseVest × (1 − AP) = 55% × (1 − 0.77) = 12.65%. Net damage per hit = 50 × (1 − 0.1265) = 43.675 ≈ 43.7 HP.',
        result: 'Net Vest Mitigation = 12.65% (down from 55%) · Damage per Hit = 43.7 HP',
        takeaway: '77% armor penetration bypasses over three-quarters of Level 3 vest resistance, restoring damage from 22.5 to 43.7 per hit.'
      }
    ];
  }

  if (tool.id === 'free-fire-weapon-comparison') {
    return [
      {
        title: 'Example 1: AK (61 dmg, 560 RPM) vs M4A1 (53 dmg, 560 RPM) on 200 HP Target',
        scenario: 'Head-to-head TTK duel under identical no-vest combat conditions demonstrating the burst DPS tie-breaker.',
        inputValues: {
          'Weapon A': 'AK (61 base damage, 560 RPM, DPS 569)',
          'Weapon B': 'M4A1 (53 base damage, 560 RPM, DPS 495)',
          'Target': '200 HP, No Vest',
        },
        calculation: 'Both weapons fire at 560 RPM (0.1071s interval). AK: ceil(200 / 61) = 4 shots, TTK = 3 × 0.1071 = 0.32s. M4A1: ceil(200 / 53) = 4 shots, TTK = 3 × 0.1071 = 0.32s. With matching 0.32s TTK, AK wins on higher burst DPS (569 vs 495).',
        result: 'Tie TTK (0.32s) → AK Wins on Burst DPS (569 vs 495 DPS, +74 DPS margin)',
        takeaway: 'Higher single-bullet damage provides vital overkill margin and secures the duel win even when base TTK cycles match.'
      },
      {
        title: 'Example 2: In-Game Stat-Bar Ratings (0–100) vs Real HP Combat Damage',
        scenario: 'Comparing official §11c 0–100 rating bars against real combat HP damage anchors to prevent false comparisons.',
        inputValues: {
          'AK Rating': 'Damage: 61, Range: 72, RoF: 56, Mag: 30',
          'MP40 Rating': 'Damage: 48, Range: 22, RoF: 83, Mag: 20',
          'Distinction': 'Developer 0–100 index vs actual HP loss in Battle Royale',
        },
        calculation: 'In-game armory stat bars are relative 0–100 indices rather than raw hitpoint damage or cyclical RPM. Combat duels compute verified HP ballistics, while the stat ratings table provides developer-intended weapon role comparisons.',
        result: '0–100 Scale = Class Archetype Rating · Combat Engine = Exact Hitpoint Damage & RPM',
        takeaway: 'Never mistake a 61 damage stat-bar rating for guaranteed 61 HP damage in non-standard modes or custom rooms.'
      }
    ];
  }

  if (tool.id === 'free-fire-kd-stats-calculator') {
    return [
      {
        title: 'Example 1: Career Snapshot & Target 5.0 KD Projection (500 Matches)',
        scenario: 'Evaluating current KD ratio, Booyah Win %, Headshot %, and exact kills needed to reach a 5.00 KD without adding deaths.',
        inputValues: {
          'Career Totals': '500 Matches, 2,150 Kills, 480 Deaths, 62 Booyahs, 860 Headshots',
          'Target Goal': '5.00 KD (holding 480 deaths constant)',
        },
        calculation: 'KD = 2,150 / 480 = 4.479 → 4.48. Win % = (62 / 500) × 100 = 12.4%. Headshot % = (860 / 2,150) × 100 = 40.0%. Target Total Kills = ceil(5.0 × 480) = 2,400 → Extra Kills Needed = 2,400 − 2,150 = 250 kills.',
        result: 'KD: 4.48 · Win %: 12.4% · Headshot %: 40.0% · +250 Kills Needed for 5.00 KD',
        takeaway: 'Holding deaths constant shows the exact pure-kill gap; every additional death increases the required kills by +5 to maintain a 5.00 KD.'
      },
      {
        title: 'Example 2: Zero-Deaths Edge Case (18 Kills, 0 Deaths)',
        scenario: 'Handling fresh season placements where a player has recorded eliminations with zero recorded deaths.',
        inputValues: {
          'Session Totals': '3 Matches, 18 Kills, 0 Deaths, 3 Booyahs',
        },
        calculation: 'Because dividing by 0 deaths is mathematically undefined, Free Fire displays total kills (18.00) directly as the KD ratio until the first death occurs.',
        result: 'KD Displayed: 18.00 (Equals Total Kills while Deaths = 0)',
        takeaway: 'Early undefeated streaks display inflated KD equal to raw eliminations; target-kill projections activate once at least 1 death is logged.'
      }
    ];
  }

  if (tool.id === 'free-fire-evo-vault-spin-simulator') {
    return [
      {
        title: 'Example 1: Evo Vault 50-Spin Guarantee — Singles vs Optimal 10+1 Bundles',
        scenario: 'Comparing worst-case 50-spin pity diamond cost when buying single spins versus mixing 11-spin bundles.',
        inputValues: {
          'Event Structure': '20💎 single spin, 200💎 10+1 (11-spin) bundle, 50-spin guarantee',
          'Combined Option': 'Evo Gun L1→L7 upgrade at 1,450 tokens × 10💎 = 14,500💎',
        },
        calculation: 'Singles only: 50 × 20💎 = 1,000💎 (combined with L1→L7 = 15,500💎). Optimal bundle mix: 4 × 11-spin bundles (44 spins @ 800💎) + 6 singles (120💎) = 920💎 worst case (saving 80💎; combined with L1→L7 = 15,420💎). On regional 5-spin @ 90💎 servers: 10 bundles = 900💎.',
        result: 'Singles: 1,000💎 (15,500💎 w/ L7) · 10+1 Bundles: 920💎 (15,420💎 w/ L7)',
        takeaway: 'Buying four 10+1 bundles plus six singles cuts guaranteed unlock cost by 80💎 before funding Evo upgrade tokens.'
      },
      {
        title: 'Example 2: User-Entered 2% Drop Rate Over 50 Spins (No Pity)',
        scenario: 'Calculating cumulative hit probability and expected spend for an illustrative 2% rate without a guarantee.',
        inputValues: {
          'User Drop Rate': '2.0% per spin (user-entered; Garena publishes no official Evo Vault odds)',
          'Spin Budget': '50 spins @ 20💎/spin',
        },
        calculation: 'P(≥1 in 50) = 1 − (1 − 0.02)^50 = 1 − 0.98^50 ≈ 63.58%. Expected spins (no pity) = 1 / 0.02 = 50 spins (1,000💎 singles).',
        result: '63.58% Chance in 50 Spins · Expected Mean = 50 Spins (1,000💎)',
        takeaway: 'Without a hard pity cap, even hitting the exact mathematical average of 50 spins still leaves a 36.42% miss chance.'
      }
    ];
  }

  if (tool.id === 'free-fire-rank-push-planner') {
    return [
      {
        title: 'Example 1: Diamond II (2,850 RP) to Heroic (3,200 RP) & Diamond I–IV Checks',
        scenario: 'Planning matches and hours required to reach the Heroic threshold at +22 average RP per 12-minute BR Ranked match.',
        inputValues: {
          'Current / Target': '2,850 RP (Diamond II) → 3,200 RP (Heroic)',
          'Player Pace': '+22 avg RP/match, 12 minutes/match',
        },
        calculation: 'RP needed = 3,200 − 2,850 = 350 RP. Matches needed = ceil(350 / 22) = 16 matches. Estimated time = 16 × 12 = 192 minutes = 3.20 hours (crossing Diamond III @ 2,900 and Diamond IV @ 3,050).',
        result: '350 RP Needed · 16 Matches · 192 Minutes (3.2 Hours)',
        takeaway: 'Heroic starts at 3,200 RP as a single division using Heroic Stars—entering 3,199 RP places you in Diamond IV (1 point below Heroic).'
      },
      {
        title: 'Example 2: Heroic Stars (5,400 RP) to Master (6,000 RP) Push',
        scenario: 'Projecting the final climb from mid-Heroic to the static Master floor before entering the live Top 300 Grandmaster leaderboard.',
        inputValues: {
          'Current / Target': '5,400 RP (Heroic) → 6,000 RP (Master)',
          'Player Pace': '+18 avg RP/match',
        },
        calculation: 'RP needed = 6,000 − 5,400 = 600 RP. Matches needed = ceil(600 / 18) = 34 matches.',
        result: '600 RP Needed · 34 Matches to Reach Master (6,000+ RP)',
        takeaway: 'Master (6,000 RP) is the highest static threshold; Grandmaster has no fixed RP floor and dynamically tracks the Top 300 players in your region.'
      }
    ];
  }

  if (tool.gameId === 'free-fire' && tool.badge === 'Scheduled') {
    return [];
  }

  if (tool.id === 'lol-rp-to-usd-converter') {
    return [
      {
        title: 'Example 1: 1,820 RP Legendary Skin (Cheapest NA Bundle Mix)',
        scenario: 'Finding the minimum USD cost across the six verified NA RP bundles (reference prices set 19 Aug 2022) to cover an 1,820 RP Legendary skin.',
        inputValues: {
          'Goal Tier': 'Legendary Skin — 1,820 RP',
          'NA Bundles': '$4.99 (575 RP) + $10.99 (1,380 RP) vs $21.99 (2,800 RP)',
        },
        calculation: '575 + 1,380 = 1,955 RP for $4.99 + $10.99 = $15.98 total. Leftover = 1,955 − 1,820 = 135 RP. Buying a single $21.99 (2,800 RP) pack costs $6.01 more.',
        result: '$15.98 Total (575 + 1,380 = 1,955 RP · 135 RP Leftover)',
        takeaway: 'Combining the $4.99 and $10.99 bundles beats both a single $21.99 bundle and two $10.99 bundles ($21.98).'
      },
      {
        title: 'Example 2: 1,350 RP Epic Skin (Single NA Bundle & Minimum Leftover)',
        scenario: 'Pricing a 1,350 RP Epic skin using the cheapest NA bundle reaching 1,350 RP.',
        inputValues: {
          'Goal Tier': 'Epic Skin — 1,350 RP',
          'NA Bundle': '1 × $10.99 (1,380 RP)',
        },
        calculation: '1 × 1,380 RP = 1,380 RP for $10.99 (125.57 RP per $). Leftover = 1,380 − 1,350 = 30 RP.',
        result: '$10.99 Total (1 × 1,380 RP · 30 RP Leftover)',
        takeaway: 'A single $10.99 pack covers 1,350 RP cleanly with only 30 RP remaining.'
      }
    ];
  }

  if (tool.id === 'lol-lp-calculator') {
    return [
      {
        title: 'Example 1: Gold II (50 LP) → Platinum IV at +20 / −20 LP and 55% Win Rate',
        scenario: 'Calculating total LP distance, expected LP per match, and games needed across division boundaries without promotion series.',
        inputValues: {
          'Current → Target': 'Gold II (50 LP) → Platinum IV (0 LP)',
          'Pace Inputs': '+20 LP win / −20 LP loss · 55% win rate · 30 min/game',
        },
        calculation: 'LP distance = (100 − 50) to finish Gold II + 100 for Gold I = 150 net LP. Net LP/game = (0.55 × 20) − (0.45 × 20) = 11 − 9 = +2.0 LP/game. Games = ceil(150 / 2) = 75 games (37.5 hours).',
        result: '150 Net LP · +2 LP/Game · 75 Games (37.5 Hours)',
        takeaway: 'LP overflow carries straight into the next division with zero promotion series between Gold I and Platinum IV.'
      },
      {
        title: 'Example 2: Break-Even Win Rate Check (+20 / −20 LP at 50% Win Rate)',
        scenario: 'Testing whether a higher tier can be reached when your win rate matches the break-even threshold.',
        inputValues: {
          'Pace Inputs': '+20 LP win / −20 LP loss · 50% win rate',
        },
        calculation: 'Break-even win rate = 20 / (20 + 20) × 100 = 50%. At 50% win rate, net LP/game = (0.50 × 20) − (0.50 × 20) = 0 LP/game.',
        result: 'Unreachable at 50% Win Rate (Net 0 LP/Game · Break-Even = 50%)',
        takeaway: 'A climb requires strictly exceeding your break-even win rate rather than relying on predicted MMR changes.'
      }
    ];
  }

  if (tool.id === 'lol-rank-decay-calculator') {
    return [
      {
        title: 'Example 1: Diamond II (60 LP, Full 28-Day Bank) Decay Timeline',
        scenario: 'Tracking exact day-by-day decay progression after stopping play with a full Diamond bank.',
        inputValues: {
          'Tier & LP': 'Diamond II · 60 LP · 28 Banked Days (Max)',
          'Rules': '1 banked day consumed/night · −50 LP per decay day',
        },
        calculation: 'Days 1–28 consume the 28 banked days. First −50 LP decay strikes on Day 29 (leaving 10 LP); second −50 LP decay strikes on Day 30, wiping out the full 60 LP and triggering demotion per division rules.',
        result: 'First Decay: Day 29 (−50 LP) · 60 LP Gone: Day 30 (2 Decay Days)',
        takeaway: 'Every banked day protects one night, so LP drops begin on day (banked days + 1).'
      },
      {
        title: 'Example 2: Refilling Partial Banks in Master vs Diamond',
        scenario: 'Computing exact ranked games needed to top up a partial decay bank back to its cap.',
        inputValues: {
          'Master Example': '4 Banked Days (Max 14 · +1 day/game)',
          'Diamond Example': '7 Banked Days (Max 28 · +7 days/game)',
        },
        calculation: 'Master refill = ceil((14 − 4) / 1) = 10 games. Diamond refill = ceil((28 − 7) / 7) = 3 games.',
        result: 'Master (4d) = 10 Games to Full · Diamond (7d) = 3 Games to Full',
        takeaway: 'Master+ refills at 1 day per game (max 14), while Diamond grants a full week of protection per game (max 28).'
      }
    ];
  }

  if (tool.id === 'lol-champion-mastery-calculator') {
    return [
      {
        title: 'Example 1: Fresh Champion to Mastery Level 10 (Title Unlock)',
        scenario: 'Tracking total Mastery Points, Marks of Mastery, and Season Milestones needed from Level 1 to Level 10.',
        inputValues: {
          'Start': 'Mastery Level 1 · 0 MP · 0 Marks',
          'Target': 'Mastery Level 10 (Champion Title)',
        },
        calculation: 'Cumulative Lv 10 thresholds require 75,600 MP and 7 Marks. Milestones I–IV provide 1 + 1 + 2 + 2 = 6 Marks total, leaving 1 remaining Mark from a Milestone V repeat (two S− or better games).',
        result: '75,600 MP + 7 Marks (Milestones I–IV = 6 Marks + 1 Milestone V Repeat)',
        takeaway: 'Points never decay and keep banking even if your Mark milestone is still in progress.'
      },
      {
        title: 'Example 2: Mastery Level 5 (21,600 MP, 1 Mark) to Level 7',
        scenario: 'Computing remaining Mastery Points and Marks from an existing Level 5 champion.',
        inputValues: {
          'Current': 'Mastery Level 5 · 21,600 MP · 1 Mark earned',
          'Target': 'Mastery Level 7 (42,600 cum MP · 3 cum Marks)',
        },
        calculation: 'MP needed = 42,600 − 21,600 = 21,000 MP. Marks needed = 3 cumulative − 1 earned = 2 more Marks (10,000 MP + 1 Mark for Lv 6, plus 11,000 MP + 1 Mark for Lv 7).',
        result: '21,000 MP Needed · 2 More Marks Needed',
        takeaway: 'Mastery 6 adds 10,000 MP and Mastery 7–10 add 11,000 MP apiece.'
      }
    ];
  }

  if (tool.id === 'lol-account-level-calculator') {
    return [
      {
        title: 'Example 1: Fresh Account to Level 30 at Riot 50% Win Rate (185.5 XP/Game)',
        scenario: 'Estimating games and hours from 0 XP using Riot’s 30-minute match averages (~204 win / ~167 loss).',
        inputValues: {
          'XP Target': '39,936 Total XP (Level 1 → Level 30)',
          'Pace': '185.5 XP/game · 30 min/game',
        },
        calculation: 'Games needed = ceil(39,936 / 185.5) = ceil(215.29) = 216 games. At 30 minutes per match, 216 × 30 / 60 = 108 hours.',
        result: '216 Games (~108 Hours)',
        takeaway: 'Roughly half of the 39,936 XP climb happens after Level 22 as earn rates taper to 80%.'
      },
      {
        title: 'Example 2: Fresh Account at 200 XP per Game Benchmark',
        scenario: 'Calculating exact games required from 0 XP at an average pace of 200 XP per match.',
        inputValues: {
          'XP Remaining': '39,936 XP (0 XP earned)',
          'Average XP/Game': '200 XP',
        },
        calculation: 'Games needed = ceil(39,936 / 200) = ceil(199.68) = 200 games.',
        result: '200 Games to Level 30',
        takeaway: 'Level 30 alone accounts for 2,688 XP, and Ranked also requires 20 owned champions plus 10 Swiftplay/Normal Draft games.'
      }
    ];
  }

  if (tool.id === 'lol-ability-haste-calculator') {
    return [
      {
        title: 'Example 1: 10s Ability at 100 AH & Reverse 40% CDR Check',
        scenario: 'Converting Ability Haste to cooldown seconds and solving AH needed for a target 40% CDR.',
        inputValues: {
          'Mode A': '10s Base CD · 100 Ability Haste',
          'Mode B': 'Target Effective CDR = 40%',
        },
        calculation: 'Mode A: 10 × 100 / (100 + 100) = 5.00s (50.0% effective CDR). Mode B: 100 × 40 / (100 − 40) = 66.7 → 67 AH needed.',
        result: '5.00s (50% CDR) · 67 AH for 40% CDR',
        takeaway: 'Every +100 AH adds +100% cast frequency while capping at 500 AH (83.3% CDR).'
      },
      {
        title: 'Example 2: Flash (300s) with Cosmic Insight & Lucidity Boots',
        scenario: 'Applying Data Dragon 26.23 summoner haste presets using the §5/§11 haste formula.',
        inputValues: {
          'Flash + Cosmic Insight (+18)': '300 × 100 / 118',
          'Flash + Cosmic Insight (+18) + Lucidity (+10)': '300 × 100 / 128',
        },
        calculation: 'With Cosmic Insight alone: 300 × 100 / 118 = 254.2s → 254s. Stacking Ionian Boots of Lucidity (+10 = 28 haste): 300 × 100 / 128 = 234.4s → 234s.',
        result: '254s (Cosmic Insight) · 234s (Cosmic Insight + Lucidity)',
        takeaway: 'Exhaust, Ghost, Cleanse, and Heal all use a 240s base cooldown in Data Dragon 26.23.'
      }
    ];
  }

  if (tool.id === 'lol-damage-calculator') {
    return [
      {
        title: 'Example 1: 500 Raw Physical vs 200 Armor & 2,000 HP EHP',
        scenario: 'Computing damage mitigation at 200 Armor and Effective HP at 100 Armor.',
        inputValues: {
          'Hit Check': '500 Raw Physical Damage vs 200 Armor',
          'EHP Check': '2,000 HP with 100 Armor',
        },
        calculation: 'Damage = 500 × 100 / (100 + 200) = 166.7 damage (200 / 300 × 100 = 66.7% reduction). EHP = 2,000 × (1 + 100 / 100) = 4,000 Effective HP vs physical.',
        result: '166.7 Damage (66.7% Reduction) · 4,000 Effective HP',
        takeaway: 'Armor/MR reduction % scales with diminishing returns, while Effective HP grows linearly by +100% HP per +100 resistance.'
      },
      {
        title: 'Example 2: 500 Raw Damage vs Negative Resistance (−20 Armor)',
        scenario: 'Applying Riot’s negative-resistance formula when Armor drops below zero.',
        inputValues: {
          'Raw Damage': '500 Physical',
          'Target Armor': '−20',
        },
        calculation: 'Multiplier = 2 − 100 / (100 − (−20)) = 2 − 100 / 120 = 1.1667. Post-mitigation damage = 500 × 1.1667 = 583.3 damage.',
        result: '583.3 Damage (+16.7% Amplification)',
        takeaway: 'Percentage and flat penetration apply in standard order (% first, then flat) on positive armor, while negative armor uses 2 − 100/(100 − R).'
      }
    ];
  }

  if (tool.id === 'lol-movement-speed-calculator') {
    return [
      {
        title: 'Example 1: Wiki Raw 600 MS & Mid-Band Raw 450 MS Soft Caps',
        scenario: 'Applying League’s 415 (80%) and 490 (50%) soft-cap brackets to high speed buffs.',
        inputValues: {
          'Wiki Benchmark': '600 Raw MS (> 490 Band)',
          'Mid Band': '450 Raw MS (415–490 Band)',
        },
        calculation: '600 Raw: (600 − 490) × 0.5 + (490 − 415) × 0.8 + 415 = 55 + 60 + 415 = 530 Final MS (or 600 × 0.5 + 230). 450 Raw: 450 × 0.8 + 83 = 443 Final MS.',
        result: '600 Raw → 530 Final MS · 450 Raw → 443 Final MS',
        takeaway: 'Speed stays unpenalized up to 415, loses 20% efficiency between 415–490, and loses 50% efficiency past 490.'
      },
      {
        title: 'Example 2: 340 Base MS Under a 40% Slow (< 220 Floor Dampening)',
        scenario: 'Calculating floor dampening when slows push Raw Movement Speed below 220.',
        inputValues: {
          'Base MS': '340 (0 flat, 0% buffs)',
          'Strongest Slow': '40% (0% Slow Resist)',
        },
        calculation: 'Raw MS = 340 × (1 − 0.40) = 204 (< 220). Final MS = 110 + 204 × 0.5 = 212.',
        result: 'Raw 204 MS → 212 Final MS',
        takeaway: 'Only the strongest slow applies, Slow Resist shrinks it multiplicatively, and <220 dampening lifts heavy slows.'
      }
    ];
  }

  if (tool.id === 'lol-objective-timer') {
    return [
      {
        title: 'Example 1: Elemental Drake at 7:30 & 4th Drake Elder Trigger at 22:10',
        scenario: 'Tracking Season 16 Drake respawns and Dragon Soul → Elder transition on Standard Summoner’s Rift.',
        inputValues: {
          'Drake Kill': '7:30 (5:00 Respawn)',
          '4th Drake Kill': '22:10 (6:00 Elder Delay)',
        },
        calculation: '7:30 + 5:00 = 12:30 for the next Elemental Drake. Once a team claims its 4th drake at 22:10, Elder Dragon spawns at 22:10 + 6:00 = 28:10.',
        result: 'Next Drake: 12:30 · Elder Dragon: 28:10',
        takeaway: 'Dragon Soul requires 4 Elemental Drakes on one team and locks Elemental Drakes for the rest of the match.'
      },
      {
        title: 'Example 2: Baron Nashor at 26:00 & One-Time Despawn Windows',
        scenario: 'Calculating Season 16 Baron respawn and checking Voidgrubs/Rift Herald cutoff clocks.',
        inputValues: {
          'Baron Kill': '26:00 (20:00 First Spawn · 6:00 Respawn)',
          'Cutoff Check': 'Voidgrubs 14:45 · Rift Herald 19:45',
        },
        calculation: 'Baron killed at 26:00 + 6:00 = 32:00 next spawn. Past 14:45 and 19:45 respectively, Voidgrubs and Rift Herald show Despawned / Gone with no respawn.',
        result: 'Baron: 32:00 · Grubs/Herald: Gone After Cutoff',
        takeaway: 'Baron awards 100g killer + 150g per teammate + 650 XP team-wide (matched by Elder Dragon).'
      }
    ];
  }

  if (tool.id === 'lol-jungle-timer') {
    return [
      {
        title: 'Example 1: Buff Camp (3:00) & Small Camp (4:00) Respawn Clocks',
        scenario: 'Adding Season 16 camp respawn durations on Standard Summoner’s Rift.',
        inputValues: {
          'Blue / Red Buff Cleared': '3:00 (5:00 Respawn)',
          'Small Camp Cleared': '4:00 (2:15 Respawn)',
        },
        calculation: 'Buff camp: 3:00 + 5:00 = 8:00 respawn. Small camp (Wolves, Raptors, Gromp, or Krugs): 4:00 + 2:15 = 6:15 respawn.',
        result: 'Buff Up: 8:00 · Small Camp Up: 6:15',
        takeaway: 'Season 16 (26.1+) first spawns are 0:55 for buffs/Wolves/Raptors and 1:07 for Gromp/Krugs.'
      },
      {
        title: 'Example 2: Scuttle Crab Killed at 3:30 (2:30 Respawn)',
        scenario: 'Tracking river Scuttle Crab respawns alongside §16 Smite upgrade stages.',
        inputValues: {
          'Scuttler Killed': '3:30 (First Spawn 2:55 · Respawn 2:30)',
          'Smite Stages': '600 → 1,000 (15 treats) → 1,400 (35 stacks)',
        },
        calculation: 'Scuttle Crab killed at 3:30 + 2:30 = 6:00 next river spawn.',
        result: 'Next Scuttler: 6:00',
        takeaway: 'Evolving your 450g jungle pet at 15 treats raises Smite from 600 to 1,000 true damage.'
      }
    ];
  }

  if (tool.id === 'lol-summoner-spell-timer') {
    return [
      {
        title: 'Example 1: Flash Cast at 10:00 with No Haste vs +18 / +28 Haste',
        scenario: 'Tracking when an enemy’s 300s Flash returns across Summoner Spell Haste combinations.',
        inputValues: {
          'Base Flash (10:00)': '300s (0 Summoner Haste)',
          'Cosmic Insight / +Lucidity': '+18 Haste vs +28 Haste',
        },
        calculation: '0 haste: 10:00 + 300s = 15:00. Cosmic Insight (+18): 300 × 100 / 118 = 254s (14:14). Cosmic Insight + Lucidity (+28): 300 × 100 / 128 = 234s (13:54).',
        result: '15:00 (300s) · 14:14 (254s) · 13:54 (234s)',
        takeaway: 'Cosmic Insight (+18) and Ionian Boots of Lucidity (+10) cut 46s and 66s off Flash.'
      },
      {
        title: 'Example 2: Data Dragon 26.23 240s Spells (Exhaust / Ghost / Cleanse / Heal)',
        scenario: 'Timing 240-second enemy defensive and combat spells with Lucidity Boots (+10 haste).',
        inputValues: {
          'Spell Base CD': '240s (Heal / Exhaust / Ghost / Cleanse)',
          'Summoner Haste': '+10 (Ionian Boots of Lucidity)',
        },
        calculation: 'Adjusted CD = round(240 × 100 / (100 + 10)) = 218s (3:38 cooldown window).',
        result: '218s Adjusted Cooldown (3:38)',
        takeaway: 'Base Teleport is 300s, while Unleashed Teleport accepts only an optional user-entered value.'
      }
    ];
  }

  if (tool.id === 'lol-blue-essence-planner') {
    return [
      {
        title: 'Example 1: Fixed Tiers Total (238,875 BE) & Cheapest 20-Champ Ranked Minimum (5,850 BE)',
        scenario: 'Summing the halved patch 25.05 fixed BE tiers and finding the cheapest path to 20 owned champions.',
        inputValues: {
          'Fixed Tiers': '17×225 + 62×675 + 16×1,575 + 70×2,400',
          'Ranked Minimum (20)': 'Cheapest 20 champions from 0 owned',
        },
        calculation: 'Fixed tiers = 3,825 + 41,850 + 25,200 + 168,000 = 238,875 BE (+ 3,150 BE per current new release). Cheapest 20 for Ranked = 17×225 + 3×675 = 3,825 + 2,025 = 5,850 BE.',
        result: '238,875 BE Fixed Tiers · 5,850 BE Ranked 20 Min',
        takeaway: 'Upgrading a shard costs 60% of the tier price (save 40% vs store), while disenchanting yields 40%.'
      },
      {
        title: 'Example 2: Shard Upgrade vs Disenchant Efficiency (2,400 & 675 Tiers)',
        scenario: 'Comparing shard upgrade costs (60%) and surplus disenchant yields (40%) under current §8 rules.',
        inputValues: {
          '2,400 BE Tier Shard': 'Upgrade vs Disenchant',
          '675 BE Tier Shard': 'Upgrade vs Disenchant',
        },
        calculation: '2,400 tier: upgrade = 2,400 × 60% = 1,440 BE; disenchant = 2,400 × 40% = 960 BE. 675 tier: upgrade = 675 × 60% = 405 BE; disenchant = 675 × 40% = 270 BE.',
        result: '2,400: 1,440 Up / 960 Dis · 675: 405 Up / 270 Dis',
        takeaway: 'Always upgrade matching shards first before disenchanting duplicates toward remaining champions.'
      }
    ];
  }

  if (tool.id === 'lol-battle-pass-planner') {
    return [
      {
        title: 'Example 1: Full 48-Milestone Season 3 Pass (24,000 BXP vs 4,560 RP Skip Cost)',
        scenario: 'Comparing total BXP required from milestone 0 to 48 against buying every level with RP.',
        inputValues: {
          'Pass Track': 'Milestone 0 → 48 · 500 BXP/milestone',
          'Level Skip Price': '95 RP per level vs 1,650 RP Base Pass',
        },
        calculation: 'Total BXP = 48 × 500 = 24,000 BXP. Buying all 48 levels = 48 × 95 = 4,560 RP—far higher than the 1,650 RP pass itself.',
        result: '24,000 BXP · 4,560 RP Level-Skip Cost',
        takeaway: 'Because milestone BXP varies by Act (500 Season 3 vs 400 Pandemonium Act I), edit the milestone BXP box to match the live Act.'
      },
      {
        title: 'Example 2: Milestone 20 at 800 BXP/Game (18 Games or 2,660 RP)',
        scenario: 'Projecting remaining games and level-skip cost partway through a 500-BXP Act.',
        inputValues: {
          'Current Progress': 'Milestone 20 / 48 (14,000 BXP remaining)',
          'Avg Pace': '800 BXP per game',
        },
        calculation: 'Games needed = ceil(14,000 / 800) = 18 games. Buying the remaining 28 levels instead = 28 × 95 = 2,660 RP.',
        result: '18 Games Remaining · 2,660 RP if Bought',
        takeaway: 'Playing 18 games saves 2,660 RP in skip fees while still earning free chests and repeatables.'
      }
    ];
  }

  if (tool.id === 'lol-hextech-chest-simulator') {
    return [
      {
        title: 'Example 1: Expected Drops Across 10 Free Per-Act Chests',
        scenario: 'Computing Riot’s March 2026 published expectations across 10 Hextech Chests (8 Pass + 2 Honor).',
        inputValues: {
          'Chests Opened': '10 Hextech Chests',
          'Published Odds': 'Skin 50% · Champ 25% · Bonus Chest 10%',
        },
        calculation: 'Expected Skin Shards = 10 × 50% = 5. Expected Champion Shards = 10 × 25% = 2.5. P(at least one bonus chest in 10) = 1 − 0.9^10 ≈ 65.1%.',
        result: '5 Skin Shards · 2.5 Champ Shards · 65.1% Bonus Chest Chance',
        takeaway: 'Triggered 10% bonus chests cascade with their own key and can trigger extra rolls too.'
      },
      {
        title: 'Example 2: 10 Single Chest+Keys (1,950 RP) vs 11-Pack Bundle (1,950 RP)',
        scenario: 'Comparing single-chest store cost against the 11-chest bundle price.',
        inputValues: {
          'Single Purchase': '10 × 195 RP (Chest + Key)',
          'Bundle Purchase': '11 Chests + Keys Pack',
        },
        calculation: '10 × 195 RP = 1,950 RP, which equals the exact 1,950 RP price of the 11-pack bundle.',
        result: '1,950 RP for 10 Single = 1,950 RP for 11-Pack',
        takeaway: 'Never buy 10 individual Chest + Key bundles—the 11-pack gives the 11th chest + key free.'
      }
    ];
  }

  if (tool.id === 'lol-cs-calculator') {
    return [
      {
        title: 'Example 1: 95 CS at 10:00 vs 120 Max Spawned Minions (Season 16)',
        scenario: 'Evaluating CS/min and efficiency % under the Patch 26.1+ 0:30 wave spawn schedule.',
        inputValues: {
          'Game Time': '10:00 (19 waves, 0:30 → 9:30)',
          'Player CS': '95 CS',
        },
        calculation: '19 waves × 6 + 6 cannons (waves 3/6/9/12/15/18) = 120 CS spawned. CS/min = 95 / 10 = 9.5; Efficiency = 95 / 120 = 79.2% of spawned max.',
        result: '9.5 CS/min · 79.2% of 120 Spawned Max',
        takeaway: 'Theoretical max CS counts total minions spawned before lane travel time under Season 16 timings.'
      },
      {
        title: 'Example 2: Minion, Turret Plate & Level-10 Kill Gold Breakdown',
        scenario: 'Adding 60 melee, 30 caster, and 5 base cannons alongside 3 early outer turret plates and a level-10 kill.',
        inputValues: {
          'CS Split': '60 melee (20g) + 30 caster (14g) + 5 cannon (50g base)',
          'Combat & Plates': '3 plates (<11:00 @ 120g) · Level-10 kill / First Blood Lv1–6',
        },
        calculation: 'CS gold = 60×20 + 30×14 + 5×50 = 1,200 + 420 + 250 = 1,870g. Plates = 3×120 = 360g. Level-10 kill = 300 + 4×10 = 340g; Lv1–6 First Blood = 300 + 100 = 400g.',
        result: '1,870g CS · 360g Plates · 340g Lv10 Kill / 400g FB',
        takeaway: 'Outer turret plates decay −10g/min starting at 11:00 (floor 80g at 15:00), while inner and inhibitor plates stay 120g.'
      }
    ];
  }

  if (tool.id === 'lol-win-rate-calculator') {
    return [
      {
        title: 'Example 1: Reaching 60.0% Win Rate from 120 Wins / 100 Losses',
        scenario: 'Finding the exact consecutive win streak required to raise a 54.5% record to 60.0%.',
        inputValues: {
          'Current Record': '120 Wins / 100 Losses (220 Games · 54.5%)',
          'Target Win Rate': '60.0%',
        },
        calculation: 'x = ceil((0.60 × 220 − 120) / (1 − 0.60)) = ceil(12 / 0.40) = 30 consecutive wins → (120 + 30) / (220 + 30) = 150 / 250 = 60.0%.',
        result: '30 Wins in a Row (150W / 100L = 60.0%)',
        takeaway: 'Inverted loss-drop math uses the exact same ratio to check how many straight losses lower you below a floor.'
      },
      {
        title: 'Example 2: Standard 8/3/11 KDA & KP% vs 8/0/11 Perfect KDA',
        scenario: 'Computing KDA and Kill Participation with 25 team kills, plus clean zero-death handling.',
        inputValues: {
          'Line A': '8 / 3 / 11 (25 Team Kills)',
          'Line B': '8 / 0 / 11 (Zero Deaths)',
        },
        calculation: 'Line A: KDA = (8 + 11) / 3 = 6.33; KP% = 19 / 25 = 76.0%. Line B (0 deaths): displays 8 + 11 = 19 with “Perfect — no deaths”.',
        result: '6.33 KDA · 76.0% KP% | 19 Perfect KDA',
        takeaway: 'Avoiding zero-division errors keeps undefeated games cleanly comparable alongside standard KDA lines.'
      }
    ];
  }

  if (tool.id === 'lol-role-quest-calculator') {
    return [
      {
        title: 'Example 1: Top Lane Season 16 Progress (510 / 1,200 Points)',
        scenario: 'Scoring Top Lane quest progress from own-lane farm, plates, and champion takedowns.',
        inputValues: {
          'Role': 'Top Lane (Threshold: 1,200 pts)',
          'Stats': '100 own-lane CS · 4 own-lane plates · 10 takedowns',
        },
        calculation: '100 × 2 (own lane) = 200 + 4 × 40 (own-lane plates) = 160 + 10 × 15 (takedowns) = 150 → 510 total points (510 / 1,200 = 42.5%, 690 remaining).',
        result: '510 Points (42.5% · 690 Remaining)',
        takeaway: 'Farming and breaking plates in your assigned lane applies the ×2 multiplier over out-of-lane activity.'
      },
      {
        title: 'Example 2: Jungle 35 Pet Stacks Quest Completion',
        scenario: 'Verifying the lowered Patch 26.1 Jungle Role Quest stack requirement and rewards.',
        inputValues: {
          'Role': 'Jungle (Threshold: 35 Pet Stacks)',
          'Old vs Season 16': '40 Pre-26.1 → 35 Season 16',
        },
        calculation: '35 / 35 pet stacks = 100.0% (Complete, 0 remaining), unlocking +4% MS in jungle/river (+8% out of combat) and +10g/+10 XP per large monster.',
        result: '35 Stacks = Quest Complete (100%)',
        takeaway: 'Thresholds and weights live in one editable Season 16 config object for future patch adjustments.'
      }
    ];
  }

  if (tool.id === 'lol-honor-calculator') {
    return [
      {
        title: 'Example 1: Honor 3 Baseline (20 Hours per Chest) vs Honor 5 (2 Hours per Chest)',
        scenario: 'Comparing playtime required to unlock a 1,200-point Honor Objective chest from 0 points.',
        inputValues: {
          'Honor 3 Rate': '1 pt/min (Starting level baseline)',
          'Honor 5 Rate': '10 pts/min (Top standing rate)',
        },
        calculation: 'Honor 3: 1,200 pts ÷ 1 pt/min = 1,200 minutes = 20.0 hours (~40 games at 30 min); both chests = 2,400 minutes = 40.0 hours (~80 games). Honor 5: 1,200 ÷ 10 = 120 minutes = 2.0 hours (~4 games at 30 min); both chests = 240 minutes = 4.0 hours (~8 games).',
        result: 'H3: 20.0h (1 Chest) / 40.0h (Both) | H5: 2.0h (1 Chest) / 4.0h (Both)',
        takeaway: 'Honor 5 cuts chest grind time by 90% (10× faster point generation) while granting Three Honors skins and recall.'
      },
      {
        title: 'Example 2: Honor 4 with 600 Points Banked (5 Hours to Next Chest)',
        scenario: 'Projecting remaining playtime for an Honor 4 player halfway through an objective.',
        inputValues: {
          'Honor Level': 'Honor 4 (2 pts/min)',
          'Points Banked': '600 / 1,200 points (600 points remaining)',
        },
        calculation: '600 points remaining ÷ 2 pts/min = 300 minutes = 5.0 hours (~10 games at 30 min average).',
        result: '300 Minutes = 5.0 Hours (~10 Games)',
        takeaway: 'Honor 1 and 2 earn 0 pts/min with progress paused, no all-chat access, and ineligibility for seasonal ranked rewards.'
      }
    ];
  }

  if (tool.id === 'lol-dodge-penalty-checker') {
    return [
      {
        title: 'Example 1: Ranked Gold Player Second Dodge in 24 Hours (−15 LP & 30m Lockout)',
        scenario: 'Evaluating the penalty for a second dodge made within a rolling 24-hour window.',
        inputValues: {
          'Queue': 'Ranked Solo/Duo (Gold)',
          'Previous Dodges': '1 dodge earlier today (next is 2nd dodge / Tier 2)',
        },
        calculation: 'Tier 2 penalty: −15 LP and 30-minute queue lockout. Dodge LP loss cannot trigger division demotion (enters negative LP down to −100 cap).',
        result: 'Tier 2: −15 LP · 30-Minute Lockout · No Demotion',
        takeaway: 'Penalty tiers drop by 1 tier for every 24 hours elapsed without a dodge across all shared queues.'
      },
      {
        title: 'Example 2: Master+ First Dodge (−20 LP + MMR) vs ARAM First Dodge (15m Lockout)',
        scenario: 'Contrasting elite ranked queue penalties with casual ARAM queue consequences.',
        inputValues: {
          'Line A': 'Master+ Ranked Solo/Duo (1st dodge)',
          'Line B': 'ARAM Howling Abyss (1st dodge)',
        },
        calculation: 'Line A (Master+): −20 LP, 6-minute lockout, and MMR is directly affected (since Patch 26.1). Line B (ARAM): 0 LP, 15-minute lockout, and forfeits Blessed Card (bonus champion option).',
        result: 'Master+: −20 LP + MMR Impact | ARAM: 15m Lockout + Blessed Card Lost',
        takeaway: 'Failing or declining a ready check escalates into the exact same penalty tiers (first offence = warning only).'
      }
    ];
  }

  if (tool.id === 'lol-random-champion-generator') {
    return [
      {
        title: 'Example 1: Mid Lane Constrained Draw (100% Mid-Tagged Champion)',
        scenario: 'Restricting the generator pool to Mid lane champions for single animated rolls.',
        inputValues: {
          'Role Filter': 'Mid Lane',
          'Complexity': 'Any Difficulty',
          'Draw Mode': 'Single Roll'
        },
        calculation: 'Filters shared roster strictly to champions with the Mid role tag; draws 1 pick uniformly from the eligible subset.',
        result: 'Guaranteed Mid-Tagged Champion Draw',
        takeaway: 'Lane role filtering ensures zero off-role champions appear in roll results.'
      },
      {
        title: 'Example 2: Bench Mode 5 Distinct Mid Champions (ARAM / Drafting)',
        scenario: 'Drawing 5 non-repeating champions for team drafting or ARAM bench swaps.',
        inputValues: {
          'Role Filter': 'Mid Lane',
          'Draw Mode': 'Roll 5 (Bench Mode)',
          'Selection Logic': 'Sample without replacement'
        },
        calculation: 'Extracts 5 distinct champions from the Mid-tagged pool without replacement.',
        result: '5 Unique Mid-Tagged Champions (Zero Duplicates)',
        takeaway: 'Bench mode ensures every champion in the 5-pick array is distinct.'
      }
    ];
  }

  if (tool.id === 'lol-champion-quiz') {
    return [
      {
        title: 'Example 1: Aggressive Mechanical Mid Player Archetype Profiling',
        scenario: 'Answering questions with high aggression, flashy combos, and early-game snowball options.',
        inputValues: {
          'Preferred Lane': 'Mid Lane',
          'Combat Mentality': 'High Aggression & Bloodthirsty',
          'Mechanical APM': 'High APM & Flashy Combos',
          'Power Curve': 'Early Game Snowball (Minutes 1–15)'
        },
        calculation: 'Weights aggregate into the Lethal Burst Assassin and Skirmisher archetypes; cross-matches against Mid lane roster.',
        result: 'Primary Archetype: Lethal Burst Assassin (Top 3: Ekko, LeBlanc, Akshan)',
        takeaway: 'Every recommended champion displays a verified archetype reason with zero tier rankings or patch win rates.'
      },
      {
        title: 'Example 2: Patient Late-Game Ranged Carry Profiling',
        scenario: 'Answering with patient scaling, precision spacing, and late-game teamfight carry priorities.',
        inputValues: {
          'Preferred Lane': 'Bot Lane (ADC / Marksman)',
          'Combat Mentality': 'Patient & Late-Game Scaling',
          'Damage Delivery': 'Relentless Sustained DPS',
          'Macro Focus': '5v5 Front-to-Back Teamfighting'
        },
        calculation: 'Weights aggregate heavily into the Sustained Ranged Marksman archetype; filters eligible Bot lane marksmen.',
        result: 'Primary Archetype: Sustained Ranged Marksman (Top 3: Jinx, Kog\'Maw, Aphelios)',
        takeaway: 'Matches core playstyle instincts to champion kit designs for enduring champion mains.'
      }
    ];
  }

  if (tool.id === 'lol-name-generator') {
    return [
      {
        title: 'Example 1: Dark & Edgy Thematic Generation with Custom Keyword',
        scenario: 'Generating dark-themed names with an optional embedded keyword.',
        inputValues: {
          'Thematic Style': 'Dark & Edgy',
          'Custom Keyword': 'Wolf',
          'Batch Count': '12 Names'
        },
        calculation: 'Blends keyword into curated dark prefixes, roots, and suffixes; evaluates exact string lengths.',
        result: 'Thematic Handles Generated with Exact Plain Character Counts',
        takeaway: 'Character counts reflect pure string length without stating or implying official in-game limits.'
      },
      {
        title: 'Example 2: One-Word Clean Handle Generation',
        scenario: 'Generating high-impact single vocabulary words for minimalist aesthetics.',
        inputValues: {
          'Thematic Style': 'One-Word Clean',
          'Keyword': 'None',
          'Length Preference': 'Short'
        },
        calculation: 'Selects sleek single vocabulary roots and attaches string length counters.',
        result: 'Single-Word Handles (e.g., Zenith [6 chars], Cipher [6 chars])',
        takeaway: 'Features one-tap clipboard copy and session bookmarking for favorite handle concepts.'
      }
    ];
  }

  if (tool.gameId === 'league-of-legends' && tool.badge === 'Scheduled') {
    return [];
  }

  if (tool.id === 'valorant-vp-to-usd-converter') {
    return [
      {
        title: 'Example 1: 1,775 VP Premium Skin (Cheapest Pack Mix Beats $19.99)',
        scenario: 'Finding the lowest USD total across the six verified US VP packs (checked 1 Dec 2026) for a 1,775 VP Premium Edition skin.',
        inputValues: {
          'Goal Tier': 'Premium Skin — 1,775 VP',
          'US Packs': '4 × $4.99 (475 VP) vs 1 × $19.99 (2,050 VP)',
        },
        calculation: '4 × 475 VP = 1,900 VP for 4 × $4.99 = $19.96 total (125 VP leftover), beating a single $19.99 pack (2,050 VP) by $0.03.',
        result: '$19.96 Total (4 × 475 = 1,900 VP · 125 VP Leftover)',
        takeaway: 'Exact DP optimization also resolves 2,475 VP (2×1,000 + 475 = $24.97) and 7,100 VP (2×2,050 + 3×1,000 = $69.95) with zero leftover VP.'
      },
      {
        title: 'Example 2: 10,000 VP Goal & Night Market Offer Savings (§1 & §16)',
        scenario: 'Combining multi-pack optimization for 10,000 VP alongside a two-slot Night Market calculation (1,775 VP @ 30% off + 875 VP @ 10% off).',
        inputValues: {
          '10,000 VP Goal': '1 × 5,350 ($49.99) + 1 × 3,650 ($34.99) + 1 × 1,000 ($9.99)',
          'Night Market Offers': '1,775 VP @ 30% off & 875 VP @ 10% off',
        },
        calculation: '10,000 VP = 5,350 + 3,650 + 1,000 = $94.97 exact (beats 11,000 VP @ $99.99 by $5.02). Night Market: round(1,775 × 0.70) = 1,243 VP (−532 VP) and round(875 × 0.90) = 788 VP (−87 VP), totaling 2,031 VP pay and 619 VP saved.',
        result: '$94.97 for 10,000 VP Exact · 619 VP Saved in Night Market',
        takeaway: 'In reverse budget mode, $20.00 buys one $19.99 pack for 2,050 VP with $0.01 unspent.'
      }
    ];
  }

  if (tool.id === 'valorant-rr-calculator') {
    return [
      {
        title: 'Example 1: Silver 2 (40 RR) to Gold 1 at +20 / −15 RR and 55% Win Rate',
        scenario: 'Climbing two 100-RR divisions (Silver 2 at 40 RR through Silver 3 into Gold 1) with user-entered gain/loss pacing.',
        inputValues: {
          'Start → Target': 'Silver 2 (40 RR) → Gold 1 (0 RR entry)',
          'User Pacing': '+20 Win / −15 Loss · 55% Win Rate',
        },
        calculation: 'Net RR distance = (100 − 40) + 100 = 160 RR. Net RR/game = (0.55 × 20) − (0.45 × 15) = 11.00 − 6.75 = +4.25 RR/game. Games needed = ceil(160 / 4.25) = 38 games.',
        result: '160 Net RR · +4.25 RR/Game · 38 Games',
        takeaway: 'In actual match play, promoting at 100 RR carries forward into the next tier at ≥10 RR; entering Gold 1 grants 2 Rank Shields.'
      },
      {
        title: 'Example 2: Break-Even Win Rate Guardrail (+20 / −15 → 42.9%)',
        scenario: 'Checking the minimum win rate required before expected RR per game turns positive at +20 win / −15 loss.',
        inputValues: {
          'Avg Gain / Loss': '+20 RR Win / −15 RR Loss',
          'Win Rate Tested': '42.9% vs 55.0%',
        },
        calculation: 'Break-even win rate = 15 / (20 + 15) = 15 / 35 = 42.857% (42.9%). At or below break-even, net RR per game is ≤ 0, triggering the "Unreachable at current win rate" guardrail.',
        result: 'Break-Even = 42.9% WR (Unreachable at or below 42.9%)',
        takeaway: 'Any win rate strictly above 42.9% yields positive expected RR/game; below it, no positive game count can reach the target rank.'
      }
    ];
  }

  if (tool.id === 'valorant-account-level-calculator') {
    return [
      {
        title: 'Example 1: Level 17 with 2,000 / 5,000 AP at 4,000 AP/Day (§3 Worked Check)',
        scenario: 'Calculating remaining Account Points and calendar days to unlock Competitive mode (Level 20) mid-grind.',
        inputValues: {
          'Current Progress': 'Account Level 17 · 2,000 / 5,000 AP',
          'User Pace': '4,000 AP / day (Toward Level 20)',
        },
        calculation: 'AP remaining = (20 − 17) × 5,000 − 2,000 = 15,000 − 2,000 = 13,000 AP. Estimated days = ceil(13,000 / 4,000) = 4 days.',
        result: '13,000 AP Remaining · 4 Days to Level 20',
        takeaway: 'During Levels 16–20, community-measured VALORANT Wiki estimates put First-Win-of-Day around 2,000 AP plus ~20 AP/match min and ~100 AP/win.'
      },
      {
        title: 'Example 2: Fresh Level 1 Account (0 AP) to Level 20 Competitive Unlock',
        scenario: 'Measuring the full baseline AP required from a brand-new account to Competitive queue eligibility.',
        inputValues: {
          'Start → Target': 'Level 1 (0 AP) → Level 20 Competitive Unlock',
          'Fixed Requirement': '5,000 AP per level',
        },
        calculation: 'Total AP = (20 − 1) × 5,000 − 0 = 19 × 5,000 = 95,000 AP.',
        result: '95,000 Total AP Required (Level 1 → 20)',
        takeaway: 'Account Points never reset (except shard transfers), while Custom games earn 0 AP.'
      }
    ];
  }

  if (tool.id === 'valorant-sensitivity-converter') {
    return [
      {
        title: 'Example 1: Valorant 0.35 @ 800 DPI to CS2, Overwatch 2 & 1600 DPI',
        scenario: 'Converting a 0.35 @ 800 DPI Valorant setup across yaw constants and higher mouse DPI while preserving identical cm/360.',
        inputValues: {
          'Source Setup': 'Valorant 0.35 @ 800 DPI (Yaw 0.07)',
          'Targets': 'CS2 (0.022), Overwatch 2 (0.0066), Valorant @ 1600 DPI',
        },
        calculation: 'CS2 = 0.35 × (0.07 ÷ 0.022) = 1.114 (1.11 at 2 d.p.). Overwatch 2 = 0.35 × (0.07 ÷ 0.0066) = 3.712 (3.71 at 2 d.p.). At 1600 DPI in Valorant = 0.35 × (800 ÷ 1600) = 0.175. Physical distance stays identical at 46.7 cm/360.',
        result: 'CS2: 1.114 · OW2: 3.712 · 1600 DPI Val: 0.175 (46.7 cm/360)',
        takeaway: 'CS2, CS:GO, Apex Legends, and TF2 share the 0.022° yaw and convert 1:1 between themselves at equal DPI.'
      },
      {
        title: 'Example 2: Reverse Conversion (CS2 1.11 @ 800 DPI → Valorant)',
        scenario: 'Importing a CS2 sensitivity directly back into Valorant at equal 800 DPI.',
        inputValues: {
          'Source Setup': 'CS2 1.11 @ 800 DPI (Yaw 0.022)',
          'Target': 'Valorant @ 800 DPI (Yaw 0.07)',
        },
        calculation: 'Valorant = 1.11 × (0.022 ÷ 0.07) = 0.349 (3 d.p.), matching identical before-and-after cm/360 distance.',
        result: 'Valorant Sensitivity: 0.349 (Identical Source & Target cm/360)',
        takeaway: 'Matching yaw ratio preserves physical 360° turn travel across every desktop title in the §4 yaw suite.'
      }
    ];
  }

  if (tool.id === 'valorant-edpi-calculator') {
    return [
      {
        title: 'Example 1: 800 DPI × 0.35 vs 800 DPI × 0.40 Turn Distance (§4 Worked Checks)',
        scenario: 'Computing effective DPI and physical mousepad turn distance for two common 800 DPI Valorant sensitivities.',
        inputValues: {
          'Setup A': '800 DPI × 0.35 Valorant Sensitivity',
          'Setup B': '800 DPI × 0.40 Valorant Sensitivity',
        },
        calculation: 'Setup A: eDPI = 800 × 0.35 = 280; cm/360 = 360 ÷ (0.07 × 0.35 × 800) × 2.54 = 46.7 cm. Setup B: eDPI = 800 × 0.40 = 320; cm/360 = 40.8 cm.',
        result: '280 eDPI = 46.7 cm/360 · 320 eDPI = 40.8 cm/360',
        takeaway: 'Against 100 tracked pros (ProSettings via SteamDB, 1 Dec 2026: median 60.5 cm/360, middle half 46.7–72.9 cm/360), 46.7 cm sits at the lower edge while 40.8 cm is below the middle half.'
      },
      {
        title: 'Example 2: Cross-DPI Equivalence (400 / 800 / 1600 DPI)',
        scenario: 'Matching the 46.7 cm/360 lower bound and 60.5 cm/360 tracked median across standard DPI steps.',
        inputValues: {
          '46.7 cm/360': '400 / 800 / 1600 DPI',
          '60.5 cm/360': '400 / 800 / 1600 DPI',
        },
        calculation: 'Sens = 360 × 2.54 ÷ (0.07 × DPI × cm/360): 46.7 cm gives 0.699 / 0.350 / 0.175; 60.5 cm gives 0.540 / 0.270 / 0.135.',
        result: '800 DPI: 0.350 (46.7 cm) · 0.270 (60.5 cm) · 0.224 (72.9 cm)',
        takeaway: 'Doubling DPI halves the required sensitivity to preserve identical cm/360.'
      }
    ];
  }

  if (tool.id === 'valorant-crosshair-builder') {
    return [
      {
        title: 'Example 1: Classic Cyan Plus Round-Trip Parse & Export (§5 Worked Check)',
        scenario: 'Importing a semicolon-delimited Valorant code into the live canvas and re-exporting without emitting default keys.',
        inputValues: {
          'Profile Code': '0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0',
          'Decoded Rules': 'Cyan (5), Outlines Off, Inner 1–4–2–2, Firing Error Off, Outer Off',
        },
        calculation: 'Parses P section non-defaults (c=5, h=0, 0l=4, 0o=2, 0a=1, 0f=0, 1b=0), renders on canvas, and re-exports the exact identical string.',
        result: '0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0 (Exact Round-Trip)',
        takeaway: 'Any unmentioned keys stay at game defaults (such as 0.8-6-2-3 inner lines when omitted) and are never emitted into the serialized code.'
      },
      {
        title: 'Example 2: Game Default (0) & Custom RRGGBBFF Hex Serialization',
        scenario: 'Verifying full-default export behavior vs selecting Custom colour (8) with opaque red FF0000FF.',
        inputValues: {
          'All Defaults': 'Inner 0.8–6–2–3 · Outer 0.35–2–2–10 · White (0)',
          'Custom Hex': 'Colour = 8 (Custom) · Hex = FF0000FF',
        },
        calculation: 'Full defaults omit general, P, A, and S sections to produce strictly "0"; selecting Custom FF0000FF writes c;8 and u;FF0000FF inside section P.',
        result: 'Defaults → "0" · Custom Red → P contains c;8 & u;FF0000FF',
        takeaway: 'Import in-game via Settings → Crosshair → Import Profile Code (up to 15 saved profiles).'
      }
    ];
  }

  if (tool.id === 'valorant-economy-planner') {
    return [
      {
        title: 'Example 1: Pistol Round Win → Round 2 Force/Bonus Loss & 3-Loss Eco Progression',
        scenario: 'Tracking R1 Ghost buy (800 → 300) through Win + 1 kill (3,500), then R2 Spectre + Light Armor loss (3,400), alongside a pure 3-loss zero-buy trajectory.',
        inputValues: {
          'R1 → R2 Script': '800 - 500 (Ghost) = 300; +3,000 Win +200 Kill = 3,500; R2 -1,600 (Spectre) -400 (Light) +1,900 Loss = 3,400',
          'Pure 3-Loss Streak': '800 → +1,900 = 2,700 → +2,400 = 5,100 → +2,900 = 8,000 (0 buys, 0 kills, no plant)',
        },
        calculation: 'Each round computes min(9,000, credits - buy + income), resetting loss streak to 0 on win and climbing +1,900 → +2,400 → +2,900 on consecutive losses.',
        result: 'Script R3 Start: 3,400 Credits · Pure 3-Loss Eco: 8,000 Credits',
        takeaway: 'Every +200 kill or +300 attacker Spike plant shifts round thresholds directly—for example, Plant + 1st Loss pays +2,200 total.'
      },
      {
        title: 'Example 2: Full-Buy Agent Utility, Survivor Exception & 9,000 Credit Cap',
        scenario: 'Comparing agent-specific Full-Buy guidance (2,900 Rifle + 1,000 Heavy Armor + utility), the +1,000 loss-survivor rule, and the 9,000 cap.',
        inputValues: {
          'Full Buy (Sova / Skye)': 'Sova: 2,900 + 1,000 + 700 = 4,600 · Skye: 2,900 + 1,000 + 950 = 4,850',
          'Survivor & Cap Checks': 'Survive 1st Loss (no plant): +1,000 (streak 0 → 1) · Cap: 8,500 + 3,700 = 12,200 → 9,000',
        },
        calculation: 'Surviving a lost round grants +1,000 instead of the loss bonus while advancing loss streak so the next regular loss pays +2,400; earnings past 9,000 clamp cleanly to 9,000.',
        result: 'Sova 4,600 / Skye 4,850 · Survivor +1,000 (Streak 1) · Max 9,000',
        takeaway: 'Buy-type calls (Full Buy / Force / Eco) are planner guidance built on patch 13.11 (Dec 2026) §7/§8 pricing.'
      }
    ];
  }

  if (tool.id === 'valorant-spike-timer') {
    return [
      {
        title: 'Example 1: Half-Defuse Checkpoint at 33.5s & Exact 45.0s Resume',
        scenario: 'Starting a defuse at 30.0s post-plant (15.0s left, 2/s beep phase), releasing at 33.5s once banked, and resuming at 41.5s.',
        inputValues: {
          'Start & Release': 'Defuse started 30.0s post-plant → held 3.5s → released at 33.5s post-plant',
          'Second-Player Resume': '3.5s banked · 3.5s remaining · resumed at 41.5s post-plant',
        },
        calculation: 'Holding 3.5s banks the halfway checkpoint so remaining defuse drops from 7.0s to 3.5s. Resuming at 41.5s finishes at 41.5 + 3.5 = 45.0s.',
        result: '3.5s Remaining · Exact Detonation Cutoff: 41.5s (Full Safe Cutoff: 38.0s)',
        takeaway: 'Visual & device-audio beep stages step cleanly through 1/s (25s left), 2/s (15s left), 4/s (7s left), and 7/s (3s left).'
      },
      {
        title: 'Example 2: Verified §9 Round, Plant & Post-Round Timings',
        scenario: 'Tracking full round pacing from barrier drop through plant channel, detonation countdown, and post-round cleanup.',
        inputValues: {
          'Pre-Plant & Plant': 'Round Timer = 100.0s · Plant Channel = 4.0s',
          'Detonation & Post': 'Detonation = 45.0s · Post-Round = 7.0s · Full Defuse = 7.0s',
        },
        calculation: 'Last safe unbanked defuse start equals 45.0 − 7.0 = 38.0s post-plant; last safe banked half-defuse finish equals 45.0 − 3.5 = 41.5s.',
        result: '38.0s Full Cutoff · 41.5s Half Cutoff · 4 Beep Stages (1/s → 7/s)',
        takeaway: 'Switch between the 45.0s Spike clock and the 100s / 4s / 7s secondary clock using the same shared timer engine.'
      }
    ];
  }

  if (tool.id === 'valorant-ultimate-point-tracker') {
    return [
      {
        title: 'Example 1: Killjoy (9 Pts) Midway Projection at 2 Points/Round',
        scenario: 'Tracking Killjoy Lockdown (9 pts) after 2 kills (+2), 1 death (+1), and 1 Ult Orb pickup (+1).',
        inputValues: {
          'Agent & Events': 'Killjoy (9 pts) · 2 Kills + 1 Death + 1 Orb = 4 Points Earned',
          'User Pace': 'Average 2.0 Points / Round',
        },
        calculation: 'Remaining points = 9 − 4 = 5 points. Estimated rounds = ceil(5 ÷ 2.0) = 3 more rounds.',
        result: '4 / 9 Earned · 5 Remaining · 3 More Rounds to Lockdown',
        takeaway: 'Most maps spawn 2 fixed Ult Orbs per round, letting high-cost controllers and sentinels accelerate 9-point ultimates.'
      },
      {
        title: 'Example 2: Sage (7 Pts in Patch 13.11) Ready & Ult Reset',
        scenario: 'Carrying 6 banked points on Sage Resurrection across rounds/halves, logging 1 death (+1), then casting ult.',
        inputValues: {
          'Agent & Banked': 'Sage (7 pts in patch 13.11 — not 8) · 6 Banked Points + 1 Death',
          'Spend Flow': 'Tap Ult Used after reaching 7 / 7 Ready',
        },
        calculation: '6 + 1 = 7 points (0 remaining → Resurrection Ready). Points persist across New Round and New Half until Ult Used resets counter to 0.',
        result: '7 / 7 Ultimate Ready → Resets to 0 on Ult Used',
        takeaway: 'Special rule (patch 13.09): killing a Clove who activated Not Dead Yet grants +1 ult point, and completed half-defuses grant +1 to the defuser.'
      }
    ];
  }

  if (tool.id === 'valorant-battle-pass-planner') {
    return [
      {
        title: 'Example 1: Tier 30 → Tier 50 Pace at 5 Matches/Day (13–7 Win Avg)',
        scenario: 'Climbing from Tier 30 (362,500 cumulative XP) to Tier 50 (980,000 cumulative XP) with 5 games/day and 4,000 daily checkpoint XP.',
        inputValues: {
          'Remaining XP & Match': '980,000 − 362,500 = 617,500 XP · 13–7 Win = 20×100 + 13×200 = 4,600 XP',
          'Daily Income': '5 × 4,600 + 4,000 Daily Checkpoints = 27,000 XP/day (0 weekly input)',
        },
        calculation: 'Days needed = ceil(617,500 ÷ 27,000) = 23 days. Buying Tiers 31–50 outright at the editable 300 VP rate = 20 × 300 = 6,000 VP.',
        result: '617,500 XP Left · 23 Days Needed · 6,000 VP Buyout (Editable Tier Price)',
        takeaway: 'With Premium Pass (+3%), a 13–7 win increases from 4,600 to 4,738 XP (non-retroactive).'
      },
      {
        title: 'Example 2: Tier Thresholds (2, 50 & Epilogue) and Full-Pass Total',
        scenario: 'Checking individual tier formulas (750n + 500 for Tiers 2–50) and the 5 Epilogue tiers.',
        inputValues: {
          'Tier Formula': 'Tier 2 = 750(2) + 500 = 2,000 XP · Tier 50 = 750(50) + 500 = 38,000 XP',
          'Epilogue (51–55)': '5 × 36,500 = 182,500 XP added on top of 980,000 XP main pass',
        },
        calculation: 'Total pass XP = 980,000 (Tiers 1–50) + 182,500 (Epilogue 51–55) = 1,162,500 XP.',
        result: 'Tier 2: 2,000 · Tier 50: 38,000 · Full Pass: 1,162,500 XP',
        takeaway: 'Weekly mission XP is not published by Riot and is entered directly by the user; Spike Rush (≈1,000) and Deathmatch (≈900) are secondary-source estimates only.'
      }
    ];
  }

  if (tool.id === 'valorant-radianite-planner') {
    return [
      {
        title: 'Example 1: 3 Upgrade Levels + 1 Variant (45 RP) vs Full 4 Levels + 1 Variant (55 RP)',
        scenario: 'Optimising 20 / 40 / 80 RP pack bundles when purchasing Radianite with Valorant Points.',
        inputValues: {
          'Case A (3 Levels + 1 Var)': '3 × 10 + 15 = 45 RP needed (0 balance, 0 pass RP)',
          'Case B (4 Levels + 1 Var)': '4 × 10 + 15 = 55 RP needed (0 balance, 0 pass RP)',
        },
        calculation: 'Buying 40 RP (2,800 VP) + 20 RP (1,600 VP) yields 60 RP for 4,400 VP—beating a single 80 RP pack (4,800 VP) in both cases.',
        result: '4,400 VP (40 + 20 RP) · Leftover: 15 RP (for 45 RP) or 5 RP (for 55 RP)',
        takeaway: 'Variants (15 RP) unlock only after all skin upgrade levels are unlocked; the §1 VP solver also shows the cheapest USD pack combo for 4,400 VP.'
      },
      {
        title: 'Example 2: Covering 45 RP Upgrades with 60 Free-Track Battle Pass RP',
        scenario: 'Accounting for free Battle Pass RP (60 RP/Act) or banked balance before buying VP packs.',
        inputValues: {
          'Wanted vs Banked': '45 RP Wanted (3 Levels + 1 Variant) · 60 Free-Track RP Banked',
          'Pass Yields (§12)': 'Free Track = 60 RP/Act · Premium Track = +100 RP (160 Total)',
        },
        calculation: 'Net RP to buy = max(0, 45 − 60) = 0 RP, leaving 15 unspent RP in balance.',
        result: '0 RP Purchased · 0 VP Spent · 15 RP Remaining',
        takeaway: 'One 1,000 VP Premium Battle Pass yields 160 RP total per Act, offering far lower VP-per-RP cost than direct store RP bundles.'
      }
    ];
  }

  if (tool.id === 'valorant-kingdom-credits-planner') {
    return [
      {
        title: 'Example 1: Unlocking an 8,000 KC Agent (Checkpoints Only vs +2 Daily Matches)',
        scenario: 'Comparing days needed from 0 KC using checkpoints alone vs adding two 13–11 round-based matches per day.',
        inputValues: {
          'Checkpoints Only': '4 checkpoints × 150 KC = 600 KC/day · Target = 8,000 KC',
          '+2 Matches (13–11)': 'Match KC = 13×4 + 24×2 = 100 KC → 600 + 200 = 800 KC/day',
        },
        calculation: 'Checkpoints alone require ceil(8,000 ÷ 600) = 14 days; adding two 100-KC matches/day lowers it to ceil(8,000 ÷ 800) = 10 days.',
        result: 'Checkpoints Only: 14 Days · With 2 Matches/Day: 10 Days',
        takeaway: 'Daily checkpoint steps progress 1/round won in round-based modes or 2/match in Spike Rush, TDM, and Escalation (0 in Deathmatch).'
      },
      {
        title: 'Example 2: 10,000 KC Cap Overflow Alert & 28-Day Launch Rules',
        scenario: 'Starting at 9,600 KC while earning 800 KC/day, plus checking unlock options for brand-new vs older agents.',
        inputValues: {
          'Cap Overflow Test': 'Balance = 9,600 KC · Daily Income = 800 KC/day · Cap = 10,000 KC',
          'Unlock Rules (§13)': 'Standard: 8,000 KC / 1,000 VP / Token · Launch (≤28d): 200k XP or VP only',
        },
        calculation: '9,600 + 800 = 10,400 KC crosses the 10,000 cap on Day 1, wasting 400 KC unless spent before earning.',
        result: 'Cap Warning Triggered on Day 1 (400 KC Wasted)',
        takeaway: 'Agent Gear Tier 5 costs 2,000 KC, while Basic Training awards 2 Free Agent Tokens for non-launch agents.'
      }
    ];
  }

  if (tool.id === 'valorant-damage-calculator') {
    return [
      {
        title: 'Example 1: 40 Damage/Shot vs Heavy Armor (50 Pool, 66% Absorb) & 100 HP',
        scenario: 'Tracking exact shield depletion, HP split, and overkill waste at 40 user-entered damage per shot.',
        inputValues: {
          'Heavy Armor Inputs': '40 Dmg/Shot · 100 Base HP · 50 Shield Pool @ 66% Absorb',
          'Shot Progression': 'Shot 1: S 50→23.6, HP 100→86.4 · Shot 2: S→0, HP→70.0 · Shot 3: 30.0 · Shot 4: 0',
        },
        calculation: 'Shot 1 puts 26.4 into shield and 13.6 into HP; Shot 2 breaks remaining 23.6 shield and deals 16.4 to HP. Total effective HP = 150.',
        result: '4 Shots to Kill · 150 Effective HP · 10 Overkill Damage Wasted',
        takeaway: 'Even though Light Armor (125 eff. HP) also takes 4 shots at 40 dmg, Heavy Armor leaves less overkill margin (10 vs 35).'
      },
      {
        title: 'Example 2: Light Armor vs Regen Shield vs No Armor at 40 Damage/Shot',
        scenario: 'Comparing all four §14 shield types side-by-side at identical user-entered per-shot damage.',
        inputValues: {
          'Light (25 / 66%) & Regen (50 / 100%)': 'Light breaks Shot 1 (HP→85.0, 4 shots) · Regen Shot 1: S→10, HP 100; Shot 2: HP→70 (4 shots)',
          'No Armor (0 Pool)': 'No shield absorption → 100→60→20→0 (3 shots = 120 ≥ 100)',
        },
        calculation: 'Total effective HP equals Base HP + Pool (100 / 125 / 150 / 150); Regen Shield regeneration is excluded (rate unverified).',
        result: 'No Armor: 3 Shots · Light / Regen / Heavy: 4 Shots Each @ 40 Dmg',
        takeaway: 'Enter any custom damage-per-shot figure to evaluate exact shield breakpoints without relying on hardcoded weapon stats.'
      }
    ];
  }

  if (tool.id === 'valorant-win-rate-calculator') {
    return [
      {
        title: 'Example 1: Solving Consecutive Wins from 120W / 100L to 60% Win Rate',
        scenario: 'Climbing from 54.5% (120 wins out of 220 games) up to a 60.0% win rate target.',
        inputValues: {
          'Current Record': '120 Wins · 100 Losses (220 Games = 54.5%)',
          'Target Rate': '60.0% (T = 0.60)',
        },
        calculation: 'x = ceil((0.60 × 220 − 120) / (1 − 0.60)) = ceil(12 / 0.4) = 30; Check: (120 + 30) / (220 + 30) = 150 / 250 = 60.0%.',
        result: '30 Consecutive Wins Needed → 150W / 250 Games (60.0%)',
        takeaway: 'When your current win rate already equals or exceeds your target, consecutive wins needed immediately drops to 0.'
      },
      {
        title: 'Example 2: KDA (Including Perfect Zero-Death Line), KP% & Headshot %',
        scenario: 'Evaluating an 8/3/11 match with 25 team kills and 45 headshots out of 180 total shots.',
        inputValues: {
          'Match Stat Line': '8 Kills · 3 Deaths (or 0 for Perfect) · 11 Assists · 25 Team Kills',
          'Shot Accuracy': '45 Headshots · 180 Total Shots',
        },
        calculation: 'KDA = (8 + 11) / 3 = 6.33 (or 19 with "perfect — no deaths" at 0 deaths); KP = 19 / 25 = 76.0%; HS% = 45 / 180 = 25.0%.',
        result: 'KDA: 6.33 (or 19 Perfect) · 76.0% KP · 25.0% Headshot Rate',
        takeaway: 'Every zero-denominator case is handled safely without divide-by-zero errors or unverified combat formulas.'
      }
    ];
  }

  if (tool.id === 'valorant-random-agent-generator') {
    return [
      {
        title: 'Example 1: Filtering Strictly to Sentinel (7 §15 Agents) in 5-Player Team Mode',
        scenario: 'Rolling 5 distinct Sentinel agents for a themed custom lobby or warmup challenge.',
        inputValues: {
          'Role Filter': 'Sentinel (Sage, Cypher, Killjoy, Chamber, Deadlock, Vyse, Veto)',
          'Mode': 'Roll 5 (Distinct Team Mode)',
        },
        calculation: 'Shuffles the 7 §15 Sentinel names uniformly without replacement and takes the first 5 unique picks.',
        result: '5 Distinct Sentinel-Tagged Agents (Zero Duplicates)',
        takeaway: 'Every Valorant role in §15 holds at least 7 agents, so 5-player draws always stay distinct without repeats.'
      },
      {
        title: 'Example 2: Single Rerolls with Exclude Already-Shown Enabled',
        scenario: 'Cycling through Initiator picks (7 agents) one at a time without seeing duplicates.',
        inputValues: {
          'Role Filter': 'Initiator (Sova, Breach, Skye, KAY/O, Fade, Gekko, Tejo)',
          'Exclusion Mode': 'Exclude already-shown active',
        },
        calculation: 'Removes each rolled agent ID from the active candidate pool until all 7 Initiators appear or the pool resets.',
        result: 'Exhausts All 7 Filtered Initiators Before Resetting',
        takeaway: 'Cards show strictly agent name and role without invented stats, ability prices, or tier labels.'
      }
    ];
  }

  if (tool.id === 'valorant-agent-quiz') {
    return [
      {
        title: 'Example 1: Aggressive Entry & Fast-Tempo Mechanical Path',
        scenario: 'Selecting first-contact aggression, fast movement mechanics, and direct duel answers across all 9 questions.',
        inputValues: {
          'Quiz Tendency': 'Lead the Charge · High Tempo · Fast Inputs · First-Through-Choke',
          'Combat Approach': 'Self-Reliant Duels · Minimal Info Needed · Isolate 1v1s',
        },
        calculation: 'Maximizes Aggressive Entry and Fast-Tempo Mechanical weights to rank §15 Duelist archetypes highest.',
        result: 'Aggressive Entry Shortlist (3 Duelist Mains + Archetype Reasons)',
        takeaway: 'Recommendations reflect pure playstyle fit and qualitative reasons with zero agent stats or tier labels.'
      },
      {
        title: 'Example 2: Patient Site Anchor & Flank Control Path',
        scenario: 'Choosing calm angle holds, site stalling, recon scouting, and methodical defense setups.',
        inputValues: {
          'Quiz Tendency': 'Lock Down Sites · Anchor Retakes · Watch Flanks',
          'Combat Approach': 'Full Scouting · Safe Post-Plant Clock Control',
        },
        calculation: 'Weights Site Anchor and Recon & Flank Control to surface disciplined Sentinel and Controller/Initiator fits.',
        result: '3 Anchored Control Recommendations + Retake Quiz Flow',
        takeaway: 'Retake anytime or use Previous to test how tweaking one or two preferences shifts your top-3 shortlist.'
      }
    ];
  }

  if (tool.id === 'valorant-name-generator') {
    return [
      {
        title: 'Example 1: Custom Keyword Blending with Plain Character Counts',
        scenario: 'Generating Dark / Edgy handles incorporating a user keyword like "Vex" and verifying exact character lengths.',
        inputValues: {
          'Style Category': 'Dark / Edgy · Optional Keyword: Vex · Length Feel: Any',
          'Counter Output': 'Plain String Length (name.length) Displayed Per Handle',
        },
        calculation: 'Blends generic nocturnal prefixes and roots with "Vex" and reports each handle’s exact charCount = handle.length.',
        result: '12 Generic Handles · Exact Character Count Matching String Length',
        takeaway: 'Length Feel (Short/Long) is purely a stylistic filter without claiming or implying official name-length limits.'
      },
      {
        title: 'Example 2: Compact Pro-Style Handles for Crisp Scoreboards',
        scenario: 'Switching to Pro-Style with Short length feel to browse clean lowercase handles.',
        inputValues: {
          'Style Category': 'Pro-Style (Generic Syllables Only) · Length Feel: Short',
          'Batch Action': 'One-Tap Copy & Saved Favorites Drawer',
        },
        calculation: 'Prioritizes concise invented phonetic handles ≤ 9 characters while excluding real pro player, streamer, or team names.',
        result: 'Clean Minimalist Generic Tags with One-Tap Clipboard Copy',
        takeaway: 'Save top candidates with the heart button across multiple style tabs before copying your final pick.'
      }
    ];
  }

  if (tool.gameId === 'valorant' && tool.badge === 'Scheduled') {
    return [];
  }

  if (tool.id === 'cs2-crosshair-builder') {
    return [
      {
        title: 'Example 1: Classic Static Cyan Crosshair Round-Trip Export (§5 Worked Check 1)',
        scenario: 'Importing the 44-character Valve base-57 share code CS2YzM7EJwGv3sYsU4qmobJcPLZhFjKhr5q4Wb99W5xkPG into the builder, adjusting sightline preview, and exporting without byte divergence.',
        inputValues: {
          'Valve Share Code': 'CS2YzM7EJwGv3sYsU4qmobJcPLZhFjKhr5q4Wb99W5xkPG',
          'Decoded Variables': 'Style 4 (Classic Static) · RGBA(0, 255, 255, 255) · Length 6 · Thickness 1 · Gap 3 · Outline Full(0, 0, 0, 220)'
        },
        calculation: 'Decodes 32-byte binary payload, verifies byte 0 checksum = sum(bytes 1..31) % 256, maps bitfields and color channels, and re-encodes via base-57 lowest-digit-first.',
        result: 'CS2YzM7EJwGv3sYsU4qmobJcPLZhFjKhr5q4Wb99W5xkPG (100% Byte-Identical Round-Trip)',
        takeaway: 'Share codes decode directly into live SVG canvas geometry and export 25 matching autoexec console variables.'
      },
      {
        title: 'Example 2: Valve Default Green Dynamic Crosshair Round-Trip (§5 Worked Check 2)',
        scenario: 'Verifying Valve CS2 default crosshair share code CSpb9t3x5NtrX5fWaENsr8vusEtwpiURjzqauLkOiYHMqF with dynamic spread limit and follow recoil enabled.',
        inputValues: {
          'Valve Default Code': 'CSpb9t3x5NtrX5fWaENsr8vusEtwpiURjzqauLkOiYHMqF',
          'Active Attributes': 'Style 7 (Dynamic Quad) · Recoil ON · Length 8 · Thickness 2 · Gap 4 · Splitdist 3'
        },
        calculation: 'Parses recoil bitflag (0x20), splitdistance (3), and spread limit (255) from bytes 17-18, maintaining full game engine compatibility.',
        result: 'CSpb9t3x5NtrX5fWaENsr8vusEtwpiURjzqauLkOiYHMqF (100% Byte-Identical Round-Trip)',
        takeaway: 'Dynamic styles expand with weapon firing inaccuracy and climb with active recoil spray patterns.'
      },
      {
        title: 'Example 3: Deprecated Legacy CS:GO Codes & Tamper Checksum Validation',
        scenario: 'Handling legacy CSGO- hyphenated codes and modified payload characters.',
        inputValues: {
          'Legacy String': 'CSGO-7rP3u-k2WvO-bFqLw-nE6t8-m4Y9Q (CS:GO Retired Format)',
          'Tampered String': 'CS2YzM7EJwGv3sYsU4qmobJcPLZhFjKhr5q4Wb99W5xkPH (Modified Byte)'
        },
        calculation: 'Detects CSGO- prefix and halts with legacy migration notice; detects checksum mismatch on single-character tampering without applying corrupted coordinates.',
        result: 'Legacy Rejection Notice / Checksum Mismatch Alert',
        takeaway: 'Protects user settings from corrupted or deprecated imports with instant validation.'
      }
    ];
  }

  if (tool.id === 'cs2-sensitivity-converter') {
    return [
      {
        title: 'Example 1: Valorant to CS2 Sensitivity Conversion (§2 Worked Check 2)',
        scenario: 'Converting Valorant sensitivity 0.35 at 800 DPI to Counter-Strike 2 while confirming identical physical mousepad swipe distance.',
        inputValues: {
          'Origin Game': 'Valorant (Yaw: 0.070°)',
          'Origin Settings': 'Sensitivity: 0.35 · DPI: 800',
          'Target Game': 'Counter-Strike 2 (Yaw: 0.022°)',
          'Target DPI': '800 DPI (Same Hardware Sensor)'
        },
        calculation: 'Sens_CS2 = 0.35 × (0.070 / 0.022) × (800 / 800) = 0.35 × 3.181818 = 1.1136... → 1.11. Physical distance = 360 / (0.070 × 0.35 × 800) × 2.54 = 46.65 cm/360 on both sides.',
        result: 'CS2 Sensitivity: 1.11 · cm/360: 46.65 cm (Identical on both sides)',
        takeaway: 'Because yaw ratio is 3.1818, CS2 sensitivity is approximately 3.18× your Valorant sensitivity at equal DPI.'
      },
      {
        title: 'Example 2: CS2 to Valorant & Overwatch 2 Multi-Game Conversion (§2 Worked Check 3)',
        scenario: 'Converting a CS2 player profile (sens 1.5 at 400 DPI, 600 eDPI, 69.27 cm/360) across Riot and Blizzard game engines.',
        inputValues: {
          'CS2 Profile': 'Sensitivity: 1.5 · DPI: 400 (600 eDPI)',
          'Valorant Conversion': 'Sens = 1.5 × (0.022 / 0.070) = 0.4714 → 0.47',
          'Overwatch 2 Conversion': 'Sens = 1.5 × (0.022 / 0.0066) = 1.5 × (10/3) = 5.000 → 5.00'
        },
        calculation: 'Both target games produce exactly 69.27 cm/360, maintaining 100% muscle memory consistency for 180-degree swipes and crosshair placement.',
        result: 'Valorant: 0.47 · Overwatch 2: 5.00 · cm/360: 69.27 cm Preserved',
        takeaway: 'CS2 sensitivity maps 1:1 with Apex Legends and TF2, while Overwatch 2 is exactly 10/3 (3.333×) CS2 sensitivity.'
      },
      {
        title: 'Example 3: DPI-Change Helper for Sensor Resolution Upgrades (§2 Worked Check 4)',
        scenario: 'Upgrading mouse sensor from 800 DPI to 1600 DPI while keeping CS2 1.0 aim speed completely unchanged.',
        inputValues: {
          'Current Profile': 'CS2 Sens: 1.0 · DPI: 800 (800 eDPI · 51.95 cm/360)',
          'New Hardware DPI': '1600 DPI'
        },
        calculation: 'New Sens = 1.0 × (800 / 1600) = 0.50. Resulting eDPI = 1600 × 0.50 = 800. Physical distance = 41,563.64 / 800 = 51.95 cm/360.',
        result: 'New Sensitivity: 0.50 @ 1600 DPI · cm/360: 51.95 cm Unchanged',
        takeaway: 'Doubling hardware DPI requires halving in-game sensitivity to preserve physical swipe distance.'
      }
    ];
  }

  if (tool.id === 'cs2-edpi-calculator') {
    return [
      {
        title: 'Example 1: Standard 800 DPI vs 400 DPI Parity (§2 Worked Check 1)',
        scenario: 'Comparing 800 DPI @ 1.0 sens against 400 DPI @ 2.0 sens to verify normalized eDPI and physical swipe distance.',
        inputValues: {
          'Profile A': '800 DPI × 1.0 Sensitivity',
          'Profile B': '400 DPI × 2.0 Sensitivity'
        },
        calculation: 'eDPI_A = 800 × 1.0 = 800. eDPI_B = 400 × 2.0 = 800. cm/360 = 41,563.64 / 800 = 51.95 cm/360 (shows ≈ 52.0 cm). Inches/360 = 51.95 / 2.54 = 20.45 in.',
        result: 'eDPI: 800 · cm/360: 51.95 cm (shows ≈ 52.0 cm)',
        takeaway: 'Both setups produce identical crosshair rotation per inch of mouse movement despite different hardware DPIs.'
      },
      {
        title: 'Example 2: 1,000 eDPI Fast Entry Fragger Profile (§2 Worked Check 1c)',
        scenario: 'Calculating physical distance for an aggressive rifler profile of 800 DPI × 1.25 sensitivity.',
        inputValues: {
          'Hardware DPI': '800 DPI',
          'In-Game Sens': '1.25'
        },
        calculation: 'eDPI = 800 × 1.25 = 1,000. cm/360 = 41,563.64 / 1,000 = 41.56 cm/360. Inches/360 = 41.56 / 2.54 = 16.36 in.',
        result: 'eDPI: 1,000 · cm/360: 41.56 cm',
        takeaway: 'At 1,000 eDPI, a full 360-degree rotation requires 41.56 cm, sitting near the aggressive edge of the pro distribution.'
      },
      {
        title: 'Example 3: ProSettings Benchmark Context (§2 Verified Pro Reference)',
        scenario: 'Evaluating a player setting against the 100-pro CS2 benchmark dataset (ProSettings, Dec 2026).',
        inputValues: {
          'Sample Size': '100 CS2 Professional Players (Dec 2026 via SteamDB)',
          'Pro Median': '832 eDPI (51.7 cm/360)',
          'Middle 50% (IQR)': '42.2 cm to 54.7 cm/360',
          'Common DPIs': '800 DPI (48%), 400 DPI (45%)'
        },
        calculation: 'Measures user deviation from the 51.7 cm median and identifies if aim speed falls within the 42.2–54.7 cm/360 interquartile range.',
        result: 'Pro Median: 832 eDPI · 51.7 cm/360 (Reference only, not a target)',
        takeaway: 'Over 93% of tracked pros utilize 400 or 800 DPI, prioritizing sensor reliability and consistent arm/wrist coordination.'
      }
    ];
  }

  if (tool.id === 'cs2-viewmodel-generator') {
    return [
      {
        title: 'Example 1: Community "Pro" Preset + Right Hand (§3 Worked Check 1a)',
        scenario: 'Applying the community pro configuration (68 / 2.5 / 0 / -1.5) with right-hand preference (cl_prefer_lefthanded 0) and generating the semicolon-delimited console string.',
        inputValues: {
          'viewmodel_fov': '68 (Allowed 54–68)',
          'viewmodel_offset_x': '2.5 (Allowed -2.5 to 2.5)',
          'viewmodel_offset_y': '0 (Allowed -2 to 2)',
          'viewmodel_offset_z': '-1.5 (Allowed -2 to 2)',
          'Weapon Hand': 'Right Hand (cl_prefer_lefthanded 0)'
        },
        calculation: 'Validates all coordinates against Source 2 bounds and formats them into a single semicolon-joined command string.',
        result: 'viewmodel_fov 68; viewmodel_offset_x 2.5; viewmodel_offset_y 0; viewmodel_offset_z -1.5; cl_prefer_lefthanded 0',
        takeaway: 'Remember that viewmodels are purely visual and CS:GO\'s cl_righthand does not exist in CS2.'
      },
      {
        title: 'Example 2: Official Desktop Preset & Out-of-Range Input Clamping (§3 Worked Check 1b)',
        scenario: 'Testing the official Desktop preset (60 / 1 / 1 / -1) and passing an out-of-range fov input of 90.',
        inputValues: {
          'Desktop Preset': 'viewmodel_presetpos 1 → 60 / 1 / 1 / -1',
          'Out-of-Range Test': 'Input viewmodel_fov = 90'
        },
        calculation: 'Input 90 exceeds the verified CS2 ceiling (68), so the engine clamp snaps it to 68 and displays a visible clamp notice.',
        result: 'Desktop: 60 / 1 / 1 / -1 · FOV 90 → Clamped to 68',
        takeaway: 'The Couch preset was deprecated by Valve on 25 Apr 2024 and is excluded from presets.'
      }
    ];
  }

  if (tool.id === 'cs2-fov-calculator') {
    return [
      {
        title: 'Example 1: 1280×960 (4:3) Stretched onto 16:9 Monitor (§10 Worked Check 2a)',
        scenario: 'Running 1280×960 render resolution stretched across a 16:9 widescreen monitor (used by 53% of CS2 pros, Nov 2026).',
        inputValues: {
          'Render Resolution': '1280×960 (4:3 Aspect Ratio)',
          'Display Mode': 'Stretched to 16:9 Monitor'
        },
        calculation: 'hFOV = 2 × atan(tan(45°) × ((4/3) ÷ (4/3))) = 90.00°. Model width factor = (16/9) ÷ (4/3) = 1.3333 (33.3% wider horizontal models).',
        result: 'Aspect 4:3 · hFOV 90.00° · Model Width Factor 1.3333',
        takeaway: 'Render hFOV stays fixed at 90.00° even when stretched across a 16:9 screen.'
      },
      {
        title: 'Example 2: Native 1920×1080 (16:9), 1680×1050 (16:10), & 2560×1080 (21:9) (§10 Worked Check 2b)',
        scenario: 'Comparing native widescreen horizontal FOV across 16:9, 16:10, and 21:9 ultrawide aspect ratios.',
        inputValues: {
          '1920×1080 (16:9)': 'Native Mode · Factor 1.0',
          '1680×1050 (16:10)': '16:10 Aspect',
          '2560×1080 (21:9)': '21:9 Ultrawide'
        },
        calculation: 'Applies Hor+ projection formula hFOV = 2 × atan(tan(45°) × (aspect ÷ (4/3))) across each ratio.',
        result: '1920×1080: 106.26° (factor 1.0) · 1680×1050: 100.39° · 21:9: 120.51°',
        takeaway: 'Wider render aspect ratios add peripheral visibility while Black Bars preserves a 1.0 width factor.'
      }
    ];
  }

  if (tool.id === 'cs2-economy-planner') {
    return [
      {
        title: 'Example 1: T-Side Pistol Loss → Round 3 Buy Win → Round 4 Step-Down Loss (§5 Worked Check 1)',
        scenario: 'Tracking a 4-round T-side sequence showing how the loss counter starts at 1 ($1,900) and steps down by 1 on a win rather than resetting to $1,400.',
        inputValues: {
          'R1 ($800, Ctr 1)': 'Buy Kevlar ($650) → $150 left → Loss (+$1,900) → R2: $2,050 (Ctr 2)',
          'R2 ($2,050, Ctr 2)': 'Save ($0) → Loss (+$2,400) → R3: $4,450 (Ctr 3)',
          'R3 ($4,450, Ctr 3)': 'Buy AK+Helmet+Smoke+Flash ($4,200) → Win (+$3,250) → R4: $3,500 (Ctr 2)',
          'R4 ($3,500, Ctr 2)': 'Save ($0) → Loss (+$2,400, step-down!) → R5: $5,900'
        },
        calculation: 'After R3 win, counter drops from 3 to 2 (not 0), so R4 loss pays $2,400 instead of $1,400.',
        result: 'R2 $2,050 → R3 $4,450 → R4 $3,500 → R5 $5,900',
        takeaway: 'Every win steps the loss counter down by 1 rung (min 0); consecutive losses raise it by 1 (max 4).'
      },
      {
        title: 'Example 2: T Plant-on-Loss ($600 + $300) & CT Team Kill Bonus (§5 Worked Checks 2–3)',
        scenario: 'Calculating T bomb-planted loss income (counter 1) and CT +$50 per-T elimination bonus (counter 0, 3 kills).',
        inputValues: {
          'T Non-Planter ($800, Ctr 1)': '$800 + $1,900 Loss + $600 Plant Team Bonus',
          'T Planter ($800, Ctr 1)': '$800 + $1,900 Loss + $600 Team + $300 Planter',
          'CT Loss (Ctr 0, 3 Kills)': '$1,400 Loss + (3 × $50 CT Kill Bonus)'
        },
        calculation: 'Valve cut the T plant-loss bonus to +$600 on 23 May 2024; since 15 Jul 2025, CTs receive +$50 per T eliminated by any CT teammate.',
        result: 'T Non-Planter: $3,300 · T Planter: $3,600 · CT Income: $1,550',
        takeaway: 'Use the CT Team Kills stepper and Planter checkbox to match live competitive payouts exactly.'
      },
      {
        title: 'Example 3: $16,000 Money Cap & Overtime / Buy-Call Benchmarks (§5 Worked Checks 4–6)',
        scenario: 'Verifying the $16,000 cash ceiling, $10,000 Overtime reset, and T/CT Full vs Force vs Eco thresholds.',
        inputValues: {
          'Cap Check': '$15,800 + $3,500 Defusal Win (non-defuser)',
          'Overtime Reset': 'Overtime ($10,000) button',
          'Buy Thresholds': 'T $4,600 Full / $2,450 Force · CT $5,300 Full / $2,600 Force'
        },
        calculation: 'min($16,000, $15,800 + $3,500) = $16,000. Buy calls classify T $4,600 / CT $5,300 as Full buy, $3,000 T as Force, and $1,500 T as Eco / save.',
        result: 'Cap: $16,000 · OT: $10,000 · Full/Force/Eco Guidance',
        takeaway: 'Overtime (MR3) always sets starting money to $10,000 regardless of prior round cash.'
      }
    ];
  }

  if (tool.id === 'cs2-premier-rating-planner') {
    return [
      {
        title: 'Example 1: Climbing Light Blue (8,450) to Blue Boundary (10,000) (§6 Worked Checks 1–2)',
        scenario: 'Planning the climb from 8,450 (Light Blue #8cc6ff) to 10,000 (Blue #6a7dff) with user-entered +110 win gain, −90 defeat loss, 55% win rate, and 35 min/match.',
        inputValues: {
          'Current → Target': '8,450 (Light Blue #8cc6ff) → 10,000 (Blue #6a7dff)',
          'Points Needed': '1,550 points needed',
          'User Projected ±': '+110 gain / −90 loss · 55% win rate · 35 min/match'
        },
        calculation: 'Net = 0.55 × 110 − 0.45 × 90 = 60.5 − 40.5 = +20.0 / match. Matches = ceil(1,550 ÷ 20.0) = 78 matches. Hours = (78 × 35) ÷ 60 = 45.5 hours. Wins-only = ceil(1,550 ÷ 110) = 15 wins.',
        result: '+20.0 net/match · 78 matches · 45.5 hours · 15 wins-only',
        takeaway: 'Promotion matches trigger at the 10,000-point Blue colour boundary.'
      },
      {
        title: 'Example 2: Break-Even Win Rate (+120 / −80) & Non-Climbing Case (§6 Worked Checks 3 & 5)',
        scenario: 'Evaluating break-even rate at +120/−80 and checking non-climbing behavior when +100/−100 is paired with a 45% win rate.',
        inputValues: {
          'Break-Even (+120 / −80)': '80 ÷ (120 + 80) = 40.0%',
          'Non-Climbing (+100 / −100, 45% WR)': 'Net = 0.45 × 100 − 0.55 × 100 = −10.0 / match'
        },
        calculation: 'Because net (−10.0) is ≤ 0, no match count is computed; the tool alerts that at least 50.0% wins are required to climb.',
        result: '+120/−80 Break-Even: 40.0% · 45% WR @ +100/−100: Does not climb (needs ≥ 50.0%)',
        takeaway: 'Never guess rating formulas — always copy the ± points displayed in your Premier lobby.'
      }
    ];
  }

  if (tool.id === 'cs2-launch-options-generator') {
    return [
      {
        title: 'Example 1: Competitive 1080p Autoexec Launch String (§7 Worked Check 1)',
        scenario: 'Enabling developer console, fullscreen mode, forced 1920×1080 resolution, and autoexec.cfg loading in Steam Launch Options.',
        inputValues: {
          'Startup Flags': 'Console (-console), Display (-fullscreen), Resolution (1920×1080)',
          'Console Load': '+exec autoexec.cfg',
          'Optional Renderer': 'Vulkan (-vulkan)'
        },
        calculation: 'Options assemble in Steam order: -console -fullscreen -w 1920 -h 1080 +exec autoexec.cfg. Enabling Vulkan inserts -vulkan right after resolution.',
        result: '-console -fullscreen -w 1920 -h 1080 +exec autoexec.cfg',
        takeaway: 'Dead flags like -novid and -tickrate 128 and unconfirmed flags like -high and -threads are never emitted.'
      },
      {
        title: 'Example 2: Cleaning Legacy CS:GO Launch Options',
        scenario: 'Auditing an old Steam launch string containing -novid -tickrate 128 -d3d9ex +cl_forcepreload 1 -high -threads 8.',
        inputValues: {
          'Dead in CS2': '-tickrate 128, -novid, -d3d9ex, +cl_forcepreload 1, -noaafonts, -processheap',
          'Unconfirmed': '-threads <n>, -high, -mainthreadpriority <n>'
        },
        calculation: 'Sub-tick replaced fixed tickrate, CS2 has no intro video or DX9 path, and cl_forcepreload was removed — leaving all 6 dead flags non-functional.',
        result: 'Strip all dead CS:GO flags; keep only verified Source 2 options.',
        takeaway: 'Minimal launch strings prevent unnecessary startup resets and avoid Trust Factor warnings unless -allow_third_party_software is required.'
      }
    ];
  }

  if (tool.id === 'cs2-bind-generator') {
    return [
      {
        title: 'Example 1: Direct Smoke (C) & HE Grenade (V) Slot Binds (§8 Worked Check 2)',
        scenario: 'Binding Smoke Grenade to C and HE Grenade to V for instant single-key utility pulls on official servers.',
        inputValues: {
          'Smoke Grenade': 'Key c → slot8',
          'HE Grenade': 'Key v → slot6',
          'Scroll Jump': 'mwheeldown → +jump'
        },
        calculation: 'Single-action slot binds follow bind "<key>" "<command>": bind "c" "slot8", bind "v" "slot6", and bind "mwheeldown" "+jump".',
        result: 'bind "c" "slot8" · bind "v" "slot6"',
        takeaway: 'Single-action binds work on official Valve servers and should be saved in game/csgo/cfg/autoexec.cfg.'
      },
      {
        title: 'Example 2: Multi-Item Rifle Buy Bind & Jump-Throw Guardrail (§8 Worked Checks 3–4)',
        scenario: 'Creating a one-key T rifle loadout (AK-47 + Kevlar & Helmet + Flashbang) while keeping the combined autoexec official-server legal.',
        inputValues: {
          'Buy Items': 'ak47 ($2,700) + vesthelm ($1,000) + flashbang ($200)',
          'Practice-Only Toggle': 'Unchecked (official-server mode)'
        },
        calculation: 'Total loadout cost = $2,700 + $1,000 + $200 = $3,900. Commands chain with semicolons inside bind "kp_1" "buy ak47; buy vesthelm; buy flashbang". Multi-input jump-throw aliases remain excluded unless practice-only binds are ticked.',
        result: 'bind "kp_1" "buy ak47; buy vesthelm; buy flashbang" ($3,900)',
        takeaway: 'CS2\'s built-in jump-throw is already consistent without a bind (hold attack, then jump).'
      }
    ];
  }

  if (tool.id === 'cs2-practice-config-generator') {
    return [
      {
        title: 'Example 1: Grenade Lineups Minimal Config (§9 Worked Check 1)',
        scenario: 'Selecting only Grenade practice + Infinite ammo (mode 1) + Buy anywhere + Bots off for smoke lineup sessions.',
        inputValues: {
          'Modules': 'Grenade practice, Infinite ammo (1), Buy anywhere, Bots off',
          'Rethrow Key / Trail': 'n / 8 seconds (max)'
        },
        calculation: 'Emits sv_cheats 1 first, followed by bot_kick, mp_buy_anywhere 1, sv_infinite_ammo 1, ammo_grenade_limit_total 5, sv_grenade_trajectory_prac_pipreview 1, sv_grenade_trajectory_prac_trailtime 8, cl_grenadepreview 1, and bind "n" "sv_rethrow_last_grenade".',
        result: '100% verified Source 2 practice.cfg (zero legacy CS:GO trajectory commands)',
        takeaway: 'Save into game/csgo/cfg/practice.cfg and load with exec practice.'
      },
      {
        title: 'Example 2: Aim & Impact Feedback Lab (Mode 2 Reloads + sv_showimpacts)',
        scenario: 'Practicing AK-47 spray control with infinite reserve ammo (requiring reloads) and 10-second bullet impact markers.',
        inputValues: {
          'Infinite Ammo': 'sv_infinite_ammo 2',
          'Impacts': 'sv_showimpacts 1 · sv_showimpacts_time 10'
        },
        calculation: 'sv_cheats 1 unlocks sv_infinite_ammo 2 and sv_showimpacts 1, rendering client/server hitboxes for 10 seconds while keeping magazine reload discipline.',
        result: 'Spray & recoil lab config ready to exec',
        takeaway: 'Use sv_infinite_ammo 1 for non-stop utility throws and mode 2 when practicing reload timing.'
      }
    ];
  }

  if (tool.id === 'cs2-bomb-timer') {
    return [
      {
        title: 'Example 1: Kit Defuse at T+20.0 s (§11 Worked Check 2)',
        scenario: 'C4 planted at T+0.0 s; CT with a 5.0 s Defuse Kit begins defusing at T+20.0 s elapsed.',
        inputValues: {
          'Plant / Kit': '40.0 s fuse · Kit ON (5.0 s defuse)',
          'Defuse Start': 'T+20.0 s elapsed (20.0 s remaining)'
        },
        calculation: 'Completion time = T+20.0 s + 5.0 s = T+25.0 s. Remaining fuse = 40.0 − 25.0 = 15.0 s.',
        result: 'Defused at T+25 — 15 s to spare',
        takeaway: 'With a kit, the last safe start is 35.0 s elapsed (5.0 s remaining).'
      },
      {
        title: 'Example 2: No-Kit Too-Late Cutoff & Non-Banking Interrupt (§11 Worked Checks 3–4)',
        scenario: 'Testing a no-kit defuse started at T+36.0 s and an interrupted 4.0 s defuse.',
        inputValues: {
          'No-Kit Start @ T+36.0 s': '10.0 s defuse required · Cutoff 30.0 s',
          'Interrupt @ 4.0 s': 'STOP — interrupted pressed'
        },
        calculation: 'T+36.0 + 10.0 = T+46.0 s (> 40.0 s detonation), flagging Too Late immediately at start. Interrupting at 4.0 s resets progress straight to 0.0 s because CS2 does not bank defuse progress.',
        result: 'T+36 No-Kit: Too Late · Interrupt: Progress resets to 0',
        takeaway: 'Round pre-plant clock runs 1:55 (115 s) and planting takes 3.2 s before the 40.0 s timer starts.'
      }
    ];
  }

  if (tool.id === 'cs2-damage-calculator') {
    return [
      {
        title: 'Example 1: Chest vs Kevlar, Unarmored, Head ×4, Stomach & Legs (§12 Worked Checks 1–2)',
        scenario: 'User-entered at-range base damage 36, armor penetration 77.5%, and head multiplier ×4 across hitboxes and armor states.',
        inputValues: {
          'Inputs': 'Base 36 · Pen 77.5% (×0.775 direct) · Head ×4',
          'Targets': 'Chest vs Kevlar, Unarmored Chest, Head vs Helmet, Stomach vs Kevlar, Legs'
        },
        calculation: 'Chest vs Kevlar: floor(36 × 1 × 0.775) = 27 → 4 shots (73, 46, 19, 0). Unarmored chest: 36 → 3 shots (64, 28, 0). Head vs Helmet: floor(36 × 4 × 0.775) = 111 → 1 shot. Stomach vs Kevlar: floor(36 × 1.25 × 0.775) = 34 → 3 shots (66, 32, 0). Legs (never armored): floor(36 × 0.75) = 27 → 4 shots.',
        result: 'Chest/Armor: 27 (4) · Head/Helm: 111 (1) · Stomach/Armor: 34 (3) · Legs: 27 (4)',
        takeaway: 'Never halve armor penetration % again — 77.5% already includes the ×0.5 factor.'
      },
      {
        title: 'Example 2: Custom Low-Penetration Chest Test (§12 Worked Check 3)',
        scenario: 'Evaluating base damage 30 with 50% armor penetration against an armored chest.',
        inputValues: {
          'Base Damage / Pen %': '30 base · 50% pen',
          'Hitbox / Armor': 'Chest & arms (×1) vs Kevlar'
        },
        calculation: 'Per-shot damage = floor(30 × 1 × 0.50) = 15. Shots to kill 100 HP = ceil(100 ÷ 15) = 7 shots.',
        result: '15 per shot → 7 shots (HP: 85, 70, 55, 40, 25, 10, 0)',
        takeaway: 'Armor reduction stays at full value while any armor remains; enter at-range base damage directly.'
      }
    ];
  }

  if (tool.id === 'cs2-trade-up-calculator') {
    return [
      {
        title: 'Example 1: Normalised Float & Split Collection Odds (§13 Worked Checks 4–5)',
        scenario: 'Five inputs at float 0.10 (range 0.00–0.50) plus five inputs at float 0.50 (range 0.00–1.00), split 7 inputs from Collection A (2 next-rarity skins) and 3 inputs from Collection B (1 next-rarity skin).',
        inputValues: {
          'Inputs': '5× (0.10 in 0.00–0.50 → n=0.20) + 5× (0.50 in 0.00–1.00 → n=0.50)',
          'Collections': 'A: 7/10 inputs, 2 skins (0.06–0.80) · B: 3/10 inputs, 1 skin'
        },
        calculation: 'Average normalised = (5×0.20 + 5×0.50) ÷ 10 = 0.35. Collection A output = 0.06 + 0.35 × (0.80 − 0.06) = 0.319 (Field-Tested). Odds: A = (7÷10)÷2 = 35% per skin (70% total); B = (3÷10)÷1 = 30% (100% sum).',
        result: 'Avg norm: 0.35 · Output: 0.319 (Field-Tested) · 35% / 30% (100%)',
        takeaway: 'Always use normalised float interpolation instead of raw float averaging.'
      },
      {
        title: 'Example 2: 5-Input Covert Mode & Target-Wear Helper (§13 Worked Check 6)',
        scenario: 'Running a 5-Covert-input contract (since 22 Oct 2025) with average normalised 0.10 targeting an output range of 0.00–0.63, plus checking Factory New on a 0.18 minimum output.',
        inputValues: {
          'Covert Mode (5 inputs)': 'Avg norm 0.10 · Range 0.00–0.63',
          'Target Helper': 'Range min 0.18 → Target Factory New (< 0.07)'
        },
        calculation: 'Covert output = 0.00 + 0.10 × (0.63 − 0.00) = 0.063 (Factory New < 0.07). For range minimum 0.18, no input floats can produce < 0.07, so Factory New is reported impossible.',
        result: '0.063 (Factory New) · 0.18 min FN check: Impossible',
        takeaway: 'All floats, ranges, counts, and optional prices are strictly user-entered.'
      }
    ];
  }

  if (tool.id === 'cs2-win-rate-calculator') {
    return [
      {
        title: 'Example 1: Career Win Rate & Straight-Wins Target (§14 Worked Check 1)',
        scenario: 'Evaluating 137 wins out of 260 games toward a 55% win rate goal, compared with a player already at 60%.',
        inputValues: {
          'Record': '137 wins / 260 total games (Target 55%)',
          'Already Met': '156 wins / 260 games (60.0% vs 55% target)'
        },
        calculation: 'Win Rate = 137 ÷ 260 × 100 = 52.7%. Wins needed = ceil((0.55 × 260 − 137) ÷ (1 − 0.55)) = ceil(6 ÷ 0.45) = 14 straight wins. At 60.0% current vs 55% target, straight wins needed = 0.',
        result: '52.7% → 14 straight wins needed · 60% vs 55% → 0 wins needed',
        takeaway: 'Straight-win streak requirements assume every remaining match in the sequence is a win.'
      },
      {
        title: 'Example 2: KDA, Zero-Death Case, HS%, ADR & Kill Participation (§14 Worked Checks 2–3)',
        scenario: 'Scoring an 18 K / 6 A / 14 D match line (9 headshot kills, 1,940 damage across 24 rounds, 62 team kills) alongside a 20 K / 5 A / 0 D deathless map.',
        inputValues: {
          'Standard Match': '18 K · 6 A · 14 D · 9 HS · 1,940 DMG · 24 rds · 62 team K',
          'No-Death Match': '20 K · 5 A · 0 D'
        },
        calculation: 'KDA = (18 + 6) ÷ 14 = 1.71. Deathless KDA = 20 + 5 = 25 ("perfect — no deaths"). HS% = 9 ÷ 18 × 100 = 50.0%. ADR = 1,940 ÷ 24 = 80.8. Kill Participation = 24 ÷ 62 × 100 = 38.7%.',
        result: '1.71 KDA (0D: 25) · 50.0% HS · 80.8 ADR · 38.7% KP',
        takeaway: 'All match metrics are computed directly from user-entered numbers with clean 0-death protection.'
      }
    ];
  }

  if (tool.id === 'cs2-random-map-generator') {
    return [
      {
        title: 'Example 1: Uniform Pick & Exhaustive No-Repeat Cycle (§15 Worked Check 4)',
        scenario: 'Rolling across the default 7-map Active Duty pool — Premier Season 5 (Dec 2026) with no-repeat cycling enabled.',
        inputValues: {
          'Default Active Duty Pool': 'Ancient, Anubis, Cache, Dust II, Inferno, Mirage, Nuke',
          'Optional Custom Additions': 'Train, Overpass, Vertigo'
        },
        calculation: 'Each enabled map carries a uniform 1 ÷ N chance (14.29% each across the 7 Active Duty maps). With no-repeat mode active, all 7 maps are picked once before the pool resets.',
        result: '7-Map Cycle Guaranteed With Zero Repeats Until Exhausted',
        takeaway: 'Toggle custom defusal additions (Train, Overpass, Vertigo) whenever running custom 10-mans or scrims.'
      }
    ];
  }

  if (tool.id === 'cs2-role-quiz') {
    return [
      {
        title: 'Example 1: Opening-Duel Focus vs Scoped AWP Focus (§16 Worked Check 5)',
        scenario: 'Comparing two complete quiz passes: consistently choosing opening-duels / first-contact options versus consistently choosing AWP / long-angle options.',
        inputValues: {
          'Pass A': 'Opening duels & first contact across 9 questions',
          'Pass B': 'Scoped picks & long sightlines across 9 questions'
        },
        calculation: 'Pass A scores Entry Fragger first ("takes opening duels, first contact") ahead of Support Rifler or Lurker runner-ups. Pass B scores AWPer first ("scoped picks, holds long angles").',
        result: 'Pass A → Entry Fragger · Pass B → AWPer (Plus Runner-Up Fit)',
        takeaway: 'Because CS2 has no agents, the quiz evaluates pure tactical playstyle habits with zero stats or meta claims.'
      }
    ];
  }

  if (tool.id === 'cs2-name-generator') {
    return [
      {
        title: 'Example 1: Generating Clean, Pro-Style & One-Word Tags With Plain Character Counts (§16)',
        scenario: 'Generating 12-tag batches across Clean, Pro-style, and One-word categories with optional keyword blending.',
        inputValues: {
          'Styles Available': 'Clean, Edgy, Funny, Pro-style, One-word',
          'Optional Keyword': 'Ace (or blank)'
        },
        calculation: 'Builds unique tags from curated CS2-flavoured word banks and reports exact plain character counts (for example, "CrispTap" → 8 chars, "SilentPeek" → 10 chars) for click-to-copy.',
        result: 'Instant Click-to-Copy Tags + Plain Character Counts',
        takeaway: 'No platform character limit is claimed—plain counts simply show scoreboard compactness.'
      }
    ];
  }

  if (tool.gameId === 'cs2' && tool.badge === 'Scheduled') {
    return [];
  }

  if (tool.id === 'cod-sensitivity-converter') {
    return [
      {
        title: 'Example 1: Valorant 0.35 @ 800 DPI → Call of Duty & CS2 1.0 → CoD (§1 Worked Checks 1–2)',
        scenario: 'Converting Valorant and CS2 mouse setups to Call of Duty (BO7, MW4, Warzone) at 800 DPI while verifying identical cm/360 on both sides.',
        inputValues: {
          'Valorant Input': '0.35 @ 800 DPI (yaw 0.07)',
          'CS2 Input': '1.0 @ 800 DPI (yaw 0.022)'
        },
        calculation: 'Val → CoD = 0.35 × (0.07 ÷ 0.0066) = 3.7121 → 3.71; cm/360 = 914.4 ÷ (0.07 × 0.35 × 800) = 46.65 cm on both sides. CS2 1.0 → CoD = 1.0 × (0.022 ÷ 0.0066) = 3.3333 → 3.33.',
        result: 'Val 0.35 → CoD 3.71 (46.65 cm/360 both sides) · CS2 1.0 → CoD 3.33',
        takeaway: 'BO7, MW4, and Warzone all share yaw 0.0066, so the converted sensitivity carries directly across all three titles.'
      },
      {
        title: 'Example 2: CoD 6.0 → CS2 / Valorant & 800 → 1600 DPI Change (§1 Worked Checks 3–4)',
        scenario: 'Converting Call of Duty 6.0 @ 800 DPI out to CS2 and Valorant, plus rescaling CoD 5.0 @ 800 DPI when upgrading to 1600 DPI.',
        inputValues: {
          'CoD Outbound': '6.0 @ 800 DPI → CS2 / Valorant',
          'DPI Switch': 'CoD 5.0 @ 800 DPI → 1600 DPI'
        },
        calculation: 'CoD 6.0 → CS2 = 6.0 × (0.0066 ÷ 0.022) = 1.80; Valorant = 6.0 × (0.0066 ÷ 0.07) = 0.5657 → 0.57. CoD 5.0 @ 800 DPI gives cm/360 = 138,545.45 ÷ (800 × 5.0) = 34.64 cm; @ 1600 DPI = 5.0 × (800 ÷ 1600) = 2.50 with cm/360 unchanged at 34.64 cm.',
        result: 'CoD 6.0 → CS2 1.80 & Val 0.57 · DPI Switch → CoD 2.50 (34.64 cm/360)',
        takeaway: 'Controller stick sensitivity (0–20) drives response curves rather than linear yaw and cannot be numerically converted.'
      }
    ];
  }

  if (tool.id === 'cod-edpi-calculator') {
    return [
      {
        title: 'Example 1: 800 DPI × 5.0 vs 800 DPI × 2.0 & Descriptive Bands (§1 Worked Check 1)',
        scenario: 'Computing headline cm/360, eDPI, and descriptive UI speed bands for two distinct Call of Duty mouse setups.',
        inputValues: {
          'Setup A': '800 DPI × Sens 5.0 (4,000 eDPI)',
          'Setup B': '800 DPI × Sens 2.0 (1,600 eDPI)'
        },
        calculation: 'Setup A: cm/360 = 138,545.45 ÷ 4,000 = 34.64 cm (Descriptive Band: Fast, 25–35 cm/360). Setup B: cm/360 = 138,545.45 ÷ 1,600 = 86.59 cm (Descriptive Band: Very slow, 70–100 cm/360).',
        result: '800 × 5.0 → 34.64 cm (Fast) · 800 × 2.0 → 86.59 cm (Very slow)',
        takeaway: 'Descriptive speed bands are UI categories only—never sensitivity recommendations or pro player benchmarks.'
      },
      {
        title: 'Example 2: Same 34.64 cm/360 Across 400 / 800 / 1600 / 3200 DPI (§1 Worked Check 2)',
        scenario: 'Finding equivalent Call of Duty in-game sensitivities across common hardware DPI steps to preserve 34.64 cm/360.',
        inputValues: {
          'Target Turn Distance': '34.64 cm/360 (4,000 eDPI)',
          'DPI Steps': '400, 800, 1600, 3200 DPI'
        },
        calculation: 'Dividing 4,000 eDPI by each DPI step gives 4000 ÷ 400 = 10.0, 4000 ÷ 800 = 5.0, 4000 ÷ 1600 = 2.5, and 4000 ÷ 3200 = 1.25—all producing 34.64 cm/360.',
        result: '@400 → 10.0 · @800 → 5.0 · @1600 → 2.5 · @3200 → 1.25',
        takeaway: 'Higher sensor DPI requires proportionally lower in-game sensitivity to hold the exact same 360° turn distance.'
      }
    ];
  }

  if (tool.id === 'cod-ads-sensitivity-calculator') {
    return [
      {
        title: 'Example 1: Base 5.0 With 0.80 Low-Zoom vs 1.00 Multiplier (§1 Worked Check 3)',
        scenario: 'Computing effective ADS sensitivity and resulting ADS cm/360 at 800 DPI for a 0.80 Low-Zoom multiplier compared against 1.00.',
        inputValues: {
          'Base Setup': 'Sens 5.0 @ 800 DPI (34.64 cm hipfire)',
          'ADS Multipliers': 'Low-Zoom 0.80 vs Default 1.00'
        },
        calculation: 'At 0.80 Low-Zoom: Effective ADS Sens = 5.0 × 0.80 = 4.0, yielding ADS cm/360 = 138,545.45 ÷ (800 × 4.0) = 43.30 cm. At 1.00: Effective ADS Sens = 5.0 and cm/360 = 34.64 cm (identical to hipfire).',
        result: '0.80 Low-Zoom → 4.0 sens (43.30 cm/360) · 1.00 → Identical to Hipfire',
        takeaway: 'Call of Duty exposes Low-Zoom and High-Zoom sliders without displaying cm/360—and this calculator relies strictly on your multipliers rather than per-weapon optic zoom values.'
      },
      {
        title: 'Example 2: Separate Low-Zoom & High-Zoom Tuning Without Optic Assumptions',
        scenario: 'Checking both ADS zoom brackets side by side at 800 DPI.',
        inputValues: {
          'Base Sensitivity': '5.0 @ 800 DPI',
          'Low / High Multipliers': '0.85 Low-Zoom / 0.70 High-Zoom'
        },
        calculation: 'Low-Zoom Effective = 5.0 × 0.85 = 4.25 (40.75 cm/360); High-Zoom Effective = 5.0 × 0.70 = 3.50 (49.48 cm/360).',
        result: 'Low-Zoom 40.75 cm/360 · High-Zoom 49.48 cm/360',
        takeaway: 'Per-weapon optic zoom levels are never hardcoded—each readout stems directly from your entered multipliers.'
      }
    ];
  }

  if (tool.id === 'cod-sensitivity-finder') {
    return [
      {
        title: 'Example 1: In-Band Sampling at 800 DPI in Balanced Band (35–50 cm/360) (§1 Worked Check 1)',
        scenario: 'Generating random Call of Duty mouse sensitivities bounded strictly within Balanced (35–50 cm/360) at 800 DPI.',
        inputValues: {
          'Selected Band': 'Balanced (35–50 cm/360)',
          'Mouse DPI': '800 DPI'
        },
        calculation: 'Sens_Min = 138,545.45 ÷ (800 × 50) = 3.46; Sens_Max = 138,545.45 ÷ (800 × 35) = 4.95. Every generated sensitivity lands between 3.46 and 4.95 and produces a physical turn distance between 35.00 and 50.00 cm/360 with zero silent clamping.',
        result: 'CoD Sens in [3.46, 4.95] · cm/360 in [35.00, 50.00]',
        takeaway: 'Sensitivities are generated directly from band boundary math rather than blind random picking followed by clamping.'
      },
      {
        title: 'Example 2: Cross-Game Equivalents in CS2 & Valorant at Matching DPI',
        scenario: 'Translating generated Call of Duty sensitivity into CS2 and Valorant to keep identical mousepad turn distance.',
        inputValues: {
          'Generated CoD Sens': '4.18 @ 800 DPI (41.42 cm/360)',
          'Engines': 'CS2 (yaw 0.022) & Valorant (yaw 0.07)'
        },
        calculation: 'CS2 = 4.18 × (0.0066 ÷ 0.022) = 1.254 → 1.25. Valorant = 4.18 × (0.0066 ÷ 0.07) = 0.3941 → 0.39. Both yield 41.42 cm/360 at 800 DPI.',
        result: 'CS2 1.25 · Valorant 0.39 (All 41.42 cm/360)',
        takeaway: 'Controller 0–20 stick settings drive response curves rather than linear yaw and have no valid numeric mouse conversion.'
      }
    ];
  }

  if (tool.id === 'cod-fov-calculator') {
    return [
      {
        title: 'Example 1: Hor+ Scaling on Ultrawide Displays (Slider 103 on 21:9 & 32:9) (§2 Worked Check 2)',
        scenario: 'Computing true horizontal and vertical FOV on ultrawide monitors for popular competitive slider 103.',
        inputValues: {
          'CoD Slider': '103 (16:9 Reference)',
          'Aspect Ratios': '21:9 (Ultrawide) & 32:9 (Super-Ultrawide)'
        },
        calculation: 'Vertical FOV = 2 × atan( tan(103° ÷ 2) ÷ (16/9) ) = 70.53°. On 21:9: True H-FOV = 2 × atan( tan(70.53° ÷ 2) × (21/9) ) = 117.56°. On 32:9: 2 × atan( tan(70.53° ÷ 2) × (32/9) ) = 136.62°. On 4:3 with slider 90: True H-FOV = 73.74°.',
        result: 'Slider 103 → Vertical 70.53° · 21:9 H-FOV 117.56° · 32:9 H-FOV 136.62°',
        takeaway: 'Call of Duty Hor+ scaling locks vertical FOV while expanding peripheral view on wider screens.'
      },
      {
        title: 'Example 2: Cross-Game View Matcher & Out-of-Range Handling (§2 Worked Check 3)',
        scenario: 'Matching CS2 default view (73.74° vertical) and testing a high 100° vertical FOV against Call of Duty’s 60–120 slider limits.',
        inputValues: {
          'Case A (CS2 Match)': 'Target Vertical 73.74°',
          'Case B (Out of Range)': 'Target Vertical 100.00°'
        },
        calculation: 'Case A: Matching Slider = 2 × atan( tan(73.74° ÷ 2) × (16/9) ) = 106.26 (nearest in-game integer 106). Case B: Target 100° requires slider 129.44, which exceeds max limit 120; tool reports it cannot be matched exactly.',
        result: 'CS2 Default → Slider 106.26 (Nearest 106) · 100° Target → Reports Cannot Match Exactly (> 120)',
        takeaway: 'Affected ADS scales views dynamically with your FOV setting, whereas Independent zooms to fixed optic values.'
      }
    ];
  }

  if (tool.id === 'cod-ttk-calculator') {
    return [
      {
        title: 'Example 1: Core MP & Warzone TTK Breakpoints (§3 Worked Checks 1–4)',
        scenario: 'Computing exact shots-to-kill and TTK across Core Multiplayer (100 HP) and Warzone armor plate thresholds (150, 250, and 300 HP).',
        inputValues: {
          'Check 1 (Core MP)': '35 dmg, 750 RPM vs 100 HP',
          'Check 2 (WZ 3 Plates)': '40 dmg, 600 RPM vs 300 HP',
          'Check 3 (WZ Spawn 2 Plates)': '34 dmg, 800 RPM vs 250 HP',
          'Check 4 (WZ 0 Plates)': '45 dmg, 900 RPM vs 150 HP'
        },
        calculation: 'Check 1: STK = ceil(100 ÷ 35) = 3 shots; TTK = (3 − 1) × (60,000 ÷ 750) = 2 × 80 = 160 ms. Check 2: STK = ceil(300 ÷ 40) = 8 shots; TTK = 7 × 100 = 700 ms. Check 3: STK = ceil(250 ÷ 34) = 8 shots; TTK = 7 × 75 = 525 ms. Check 4: STK = ceil(150 ÷ 45) = 4 shots; TTK = 3 × 66.67 = 200 ms.',
        result: 'Check 1 → 3 shots (160 ms) · Check 2 → 8 shots (700 ms) · Check 3 → 8 shots (525 ms) · Check 4 → 4 shots (200 ms)',
        takeaway: 'Because the first bullet leaves the barrel at t = 0 ms, an elimination requiring N shots only incurs (N − 1) cyclic delays.'
      },
      {
        title: 'Example 2: Shotgun Pellet Aggregation & Burst Delay Scaling (§3 Worked Check 5)',
        scenario: 'Modeling shotgun multi-pellet spread and burst-fire cyclic delays.',
        inputValues: {
          'Shotgun Setup': '8 pellets × 12 dmg all hitting vs 250 HP (300 RPM)',
          'Burst Setup': '3-round burst with 150 ms delay'
        },
        calculation: 'Shotgun: Effective damage per trigger pull = 8 × 12 = 96 dmg. Shots to kill = ceil(250 ÷ 96) = 3 shots (96 + 96 + 96 = 288 dmg). Burst mode adds one user-entered burst delay per completed burst boundary crossed.',
        result: 'Shotgun 8 × 12 dmg → 3 shots to kill vs 250 HP (Warzone spawn armor)',
        takeaway: 'Damage falloff is per-weapon and per-range; users enter the exact damage for their intended engagement distance.'
      }
    ];
  }

  if (tool.id === 'cod-xp-prestige-planner') {
    return [
      {
        title: 'Example 1: Fresh Account to Prestige 1 & Prestige 2 to 5 (§4 Worked Checks 1–2)',
        scenario: 'Calculating remaining XP and match pacing for early Prestige progression using verified BO7 milestone totals.',
        inputValues: {
          'Check 1 (Fresh → P1)': '0 XP to Prestige 1 (1,153,000 XP) at 25,000 XP/match',
          'Check 2 (P2 → P5)': 'Prestige 2 complete (2,306,000 XP) to Prestige 5 (5,765,000 XP) at 30,000 XP/match'
        },
        calculation: 'Check 1: Remaining XP = 1,153,000 − 0 = 1,153,000 XP; Matches = ceil(1,153,000 ÷ 25,000) = ceil(46.12) = 47 matches. Check 2: Remaining XP = 5,765,000 − 2,306,000 = 3,459,000 XP; Matches = ceil(3,459,000 ÷ 30,000) = ceil(115.3) = 116 matches.',
        result: 'Check 1 → 1,153,000 XP remaining (47 matches) · Check 2 → 3,459,000 XP remaining (116 matches)',
        takeaway: 'Every one of the 10 Prestige cycles costs exactly 1,153,000 XP (levels 1–55).'
      },
      {
        title: 'Example 2: Prestige Master Flat Curves & High-Level Milestones (§4 Worked Checks 3–4)',
        scenario: 'Calculating Prestige Master level-ups and verifying the flat 48,000 XP per level identity.',
        inputValues: {
          'Check 3 (PM Entry → Level 1,000)': 'Prestige Master (12,683,000 XP) to Level 1,000 (57,995,000 XP)',
          'Check 4 (PM Level 200 → 500)': 'Level 200 (19,595,000 XP) to Level 500 (33,995,000 XP)'
        },
        calculation: 'Check 3: Total XP = 57,995,000 − 12,683,000 = 45,312,000 XP (= 944 flat levels × 48,000 XP). Check 4: Total XP = 33,995,000 − 19,595,000 = 14,400,000 XP (= 300 levels × 48,000 XP).',
        result: 'Check 3 → 45,312,000 XP (satisfies 944 × 48,000 identity) · Check 4 → 14,400,000 XP',
        takeaway: 'After Prestige Master unlocks at 12,683,000 XP (end of 11th cycle), the curve flattens completely: each level from 56 to 1,000 costs exactly 48,000 XP.'
      }
    ];
  }

  if (tool.id === 'cod-battle-pass-planner') {
    return [
      {
        title: 'Example 1: Mid-Season Pacing & Battle Pass Bundle Tier Skips (§5 Worked Checks 1–2)',
        scenario: 'Computing remaining token needs, playtime hours, and calendar days for mid-tier progress and bundle skips.',
        inputValues: {
          'Check 1 (Tier 35 → 100)': 'Tier 35 to 100, 0 skips, 45 min/token, 120 min/day (2 h/day), 30 season days left',
          'Check 2 (Bundle from Tier 0)': 'Tier 0 to 100, 20 skips owned (Bundle), 45 min/token'
        },
        calculation: 'Check 1: Tokens Needed = 100 − 35 − 0 = 65 tokens; Playtime = 65 × 45 min = 2,925 min = 48.75 hours; Calendar Days = ceil(2,925 ÷ 120) = 25 days (On pace with 5-day safety margin against 30 days left). Check 2: Tokens Needed = 100 − 0 − 20 = 80 tokens; Playtime = 80 × 45 min = 3,600 min = 60.0 hours.',
        result: 'Check 1 → 65 tokens (48.75 hours, 25 days, On Pace) · Check 2 → 80 tokens (60.0 hours)',
        takeaway: 'The 2,400 CP Battle Pass Bundle reduces token requirements by 20 tokens (saving 15 hours of playtime at 45 min/token).'
      },
      {
        title: 'Example 2: Completed Pass State & Token Deficit Recovery (§5 Worked Check 3)',
        scenario: 'Handling completed Battle Pass verification and calculating daily adjustments when behind pace.',
        inputValues: {
          'Check 3 (Tier 100 Complete)': 'Current tier 100, target tier 100',
          'Deficit Recovery Scenario': '40 tokens needed with 10 season days left at 45 min/token'
        },
        calculation: 'Check 3: Tokens Needed = max(0, 100 − 100) = 0 tokens; Verdict = Pass Complete! Deficit Recovery: Total Time = 40 × 45 = 1,800 min (30 hours); Required Daily Pace = ceil(1,800 ÷ 10) = 180 min/day (3 h/day).',
        result: 'Check 3 → 0 tokens ("Pass Complete") · Deficit Recovery → 180 min/day required',
        takeaway: 'When behind pace, increasing daily playtime to the computed threshold ensures full Battle Pass completion without spending real cash on individual tier skips.'
      }
    ];
  }

  if (tool.id === 'cod-points-calculator') {
    return [
      {
        title: 'Example 1: Official Pack Solutions & Battle Pass Targets (§6 Worked Checks 1–4)',
        scenario: 'Solving the cheapest pack combinations for exact Battle Pass, Bundle, and mid-tier store targets.',
        inputValues: {
          'Check 1 (1,100 CP)': 'Target 1,100 CP (Base Battle Pass)',
          'Check 2 (2,400 CP)': 'Target 2,400 CP (Battle Pass Bundle)',
          'Check 3 (3,000 CP)': 'Target 3,000 CP (Mastercraft Weapon Bundle)',
          'Check 4 (5,000 CP)': 'Target 5,000 CP (Heavy Cosmetic Bundle)'
        },
        calculation: 'Check 1: Single 1,100 CP pack ($9.99, leftover 0 CP). Check 2: Single 2,400 CP pack ($19.99, leftover 0 CP). Check 3: 1 × 2,400 CP ($19.99) + 3 × 200 CP (3 × $1.99 = $5.97) = $25.96 (leftover 0 CP, 4 packs total). Check 4: Single 5,000 CP pack ($39.99, leftover 0 CP).',
        result: '1,100 CP → $9.99 · 2,400 CP → $19.99 · 3,000 CP → $25.96 (leftover 0) · 5,000 CP → $39.99',
        takeaway: 'For 3,000 CP, combining 2,400 CP with 3 × 200 CP saves money over higher tier packs while leaving exactly 0 leftover points.'
      },
      {
        title: 'Example 2: Multi-Pack Optimization & 10,000 CP Breakpoint (§6 Worked Checks 5–6)',
        scenario: 'Optimizing larger CP orders and avoiding the expensive $99.99 single pack trap.',
        inputValues: {
          'Check 5 (6,100 CP)': 'Target 6,100 CP',
          'Check 6 (10,000 CP)': 'Target 10,000 CP'
        },
        calculation: 'Check 5: 1 × 5,000 CP ($39.99) + 1 × 1,100 CP ($9.99) = $49.98 (6,100 CP received, leftover 0 CP). Check 6: 2 × 5,000 CP (2 × $39.99) or 1 × 9,500 CP + 1 × 500 CP ($74.99 + $4.99) = $79.98 total (NOT $99.99 single 13,000 pack, saving $20.01).',
        result: '6,100 CP → $49.98 (leftover 0) · 10,000 CP → $79.98 (NOT $99.99, saving $20.01)',
        takeaway: 'Purchasing 10,000 CP via two 5,000 packs costs $79.98, yielding exact points and saving $20.01 over the 13,000 CP pack.'
      }
    ];
  }

  if (tool.id === 'cod-zombies-upgrade-planner') {
    return [
      {
        title: 'Example 1: Mid-Game Loadout & Mystery Box Rolls (§7 Worked Checks 1–2)',
        scenario: 'Budgeting PaP I + II, early scaling perks, and Arsenal rarity upgrades in Black Ops 7 Zombies standard mode.',
        inputValues: {
          'Check 1 (PaP + Perks + Box)': 'PaP I (5k) + PaP II (15k) on one weapon + first 3 perks + 2 Mystery Box rolls',
          'Check 2 (Arsenal Legendary + Mod)': 'Common → Legendary rarity upgrade + 1 Ammo Mod on one weapon'
        },
        calculation: 'Check 1: PaP I (5,000) + PaP II (15,000) = 20,000 Essence; First 3 perks = 2,500 + 3,000 + 3,500 = 9,000 Essence; 2 Box rolls = 2 × 950 = 1,900 Essence. Total = 20,000 + 9,000 + 1,900 = 30,900 Essence, 0 Salvage. Check 2: Common → Legendary = 750 + 2,000 + 4,500 + 9,500 = 16,750 Salvage; Ammo Mod = 500 Salvage. Total = 16,750 + 500 = 17,250 Salvage.',
        result: 'Check 1 → 30,900 Essence, 0 Salvage · Check 2 → 17,250 Salvage (16,750 rarity + 500 Ammo Mod)',
        takeaway: 'Perks scale sequentially (+500 per perk) while Arsenal rarities consume Salvage independently from Essence.'
      },
      {
        title: 'Example 2: All 13 Perks & Dual PaP III Full Loadouts (§7 Worked Check 3)',
        scenario: 'Calculating maximum high-round milestone costs in Black Ops 7 round-based Zombies, standard mode.',
        inputValues: {
          'Check 3A (All 13 Perks)': 'All 13 Perk-a-Colas on scaling ladder (2,500 base + 500 per step)',
          'Check 3B (Both Weapons PaP III)': 'Two weapons upgraded to Pack-a-Punch Tier III'
        },
        calculation: 'Check 3A: Sum of 13 perks = 2,500 + 3,000 + 3,500 + 4,000 + 4,500 + 5,000 + 5,500 + 6,000 + 6,500 + 7,000 + 7,500 + 8,000 + 8,500 = 71,500 Essence. Check 3B: PaP Tier III costs 50,000 per weapon (5,000 + 15,000 + 30,000). Two weapons = 50,000 × 2 = 100,000 Essence.',
        result: 'Check 3A → 71,500 Essence (All 13 Perks) · Check 3B → 100,000 Essence (Both PaP III)',
        takeaway: 'Maxing both weapons and all 13 perks requires 171,500 Essence total across your match.'
      }
    ];
  }

  if (tool.id === 'cod-zombies-essence-estimator') {
    return [
      {
        title: 'Example 1: Zombie Kill Projections for Essence & Salvage (§7 Worked Check 4)',
        scenario: 'Determining exact eliminations needed to afford mid-game Pack-a-Punch and Arsenal weapon upgrades.',
        inputValues: {
          'Check 4A (30,900 Essence)': 'Target 30,900 Essence at average rate of 90 Essence per kill',
          'Check 4B (16,750 Salvage)': 'Target 16,750 Salvage at average rate of 25 Salvage per kill'
        },
        calculation: 'Check 4A: Kills Needed = ceil(30,900 ÷ 90) = ceil(343.33) = 344 kills. Check 4B: Kills Needed = ceil(16,750 ÷ 25) = ceil(670.0) = 670 kills.',
        result: 'Check 4A → 344 kills needed (30,900 Essence) · Check 4B → 670 kills needed (16,750 Salvage)',
        takeaway: 'Because headshots award bonus Essence and Salvage drop rates vary, entering your actual in-game averages delivers exact mathematical targets.'
      },
      {
        title: 'Example 2: Round Pacing & High-Round Preparation',
        scenario: 'Projecting rounds needed to afford PaP III and dual weapon loadouts from round earnings.',
        inputValues: {
          'Essence Round Pacing': '50,000 Essence (PaP III) at 3,500 Essence per round',
          'Salvage Round Pacing': '17,250 Salvage (Legendary + Mod) at 800 Salvage per round'
        },
        calculation: 'Essence Rounds = ceil(50,000 ÷ 3,500) = ceil(14.28) = 15 rounds. Salvage Rounds = ceil(17,250 ÷ 800) = ceil(21.56) = 22 rounds.',
        result: 'PaP III → 15 rounds needed · Legendary Weapon + Ammo Mod → 22 rounds needed',
        takeaway: 'Planning rounds allows squads to anticipate exact exfil or boss fight readiness windows.'
      }
    ];
  }

  if (tool.id === 'cod-random-loadout-generator') {
    return [
      {
        title: 'Example 1: Full Multiplayer & Warzone Loadout Roll (§9 Category Pools)',
        scenario: 'Generating a complete 5-slot loadout strictly from generic weapon categories and equipment archetypes.',
        inputValues: {
          'Mode Preset': 'Warzone',
          'Challenge Rule': 'Use first ground-loot weapon of rolled category on drop'
        },
        calculation: 'Samples uniformly across 7 Primary categories, 4 Secondary categories, 6 Lethal archetypes, 6 Tactical archetypes, and 4 generic Wildcard concepts — zero named game items emitted.',
        result: 'e.g. SMG · Handgun · Sticky grenade · Smoke · "Two primaries"',
        takeaway: 'Every slot receives exactly one verified category or generic archetype, and per-slot reroll swaps only that chosen slot.'
      },
      {
        title: 'Example 2: Zombies Mode Pool Adjustment (§9 Mode Framing)',
        scenario: 'Switching mode preset to Zombies to adapt loadout slots for survival rounds.',
        inputValues: {
          'Mode Preset': 'Zombies',
          'Pool Rule': 'Wildcard slot dropped; Primary framed as Starting Weapon Category'
        },
        calculation: 'Removes the Wildcard slot from active generation and frames Slot 1 as Starting Weapon Category paired with a Backup Secondary Category.',
        result: 'e.g. Shotgun (Starting) · Melee (Backup) · Thermite · Stim',
        takeaway: 'Mode presets cleanly adapt slot pools without hardcoding seasonal weapons or map-specific perks.'
      }
    ];
  }

  if (tool.id === 'cod-win-rate-kd-calculator') {
    return [
      {
        title: 'Example 1: Win Rate %, Target Streak & SPM (§8 Worked Check 2)',
        scenario: 'Evaluating career match win rate, consecutive wins needed to reach 60%, and Score Per Minute.',
        inputValues: {
          'Matches': '342 wins / 640 games (Target: 60%)',
          'Score & Time': '8,450 total score in 12 minutes played'
        },
        calculation: 'Win Rate = 342 ÷ 640 × 100 = 53.4375% (53.4%). Wins in a row = ceil((0.60 × 640 − 342) ÷ (1 − 0.60)) = ceil(42 ÷ 0.40) = 105 straight wins. SPM = 8,450 ÷ 12 = 704.17 (704.2).',
        result: '53.4% Win Rate · 105 straight wins to 60% · 704.2 SPM',
        takeaway: 'Large career match histories require sustained win streaks to shift overall Win Rate %.'
      },
      {
        title: 'Example 2: K/D Ratio, Target K/D & Zero-Deaths Guard (§8 Worked Check 2)',
        scenario: 'Computing K/D ratio and kills needed to reach 1.50 K/D assuming zero further deaths.',
        inputValues: {
          'Combat Record': '1,250 kills / 980 deaths (Target K/D: 1.50)',
          'Edge Case': '45 kills / 0 deaths'
        },
        calculation: 'K/D = 1,250 ÷ 980 = 1.2755 (1.28). Kills to 1.50 K/D = ceil(1.50 × 980 − 1,250) = ceil(1,470 − 1,250) = 220 kills (assuming no further deaths). With 0 deaths, calculator displays 45 kills with "perfect — no deaths".',
        result: '1.28 K/D · 220 kills needed for 1.50 K/D · Zero deaths safely handled',
        takeaway: 'Always factor assists via KDA alongside pure final-blow K/D when tracking match impact.'
      }
    ];
  }

  if (tool.id === 'cod-name-generator') {
    return [
      {
        title: 'Example 1: Military Style Name Batch with Plain Character Counts',
        scenario: 'Generating Military-style Call of Duty display name ideas with an optional keyword blended in.',
        inputValues: {
          'Style': 'Military',
          'Optional Keyword': 'Bravo',
          'Batch Size': '12 names'
        },
        calculation: 'Shuffles curated Military prefixes and roots alongside the keyword "Bravo" and reports exact string length for each item (e.g. "VanguardBravo" = 13 chars, "BravoActual" = 11 chars).',
        result: '12 unique Military handles with exact plain char counts and one-click copy',
        takeaway: 'Exact plain character counts help you compare visual compactness without making claims about official in-game limits.'
      },
      {
        title: 'Example 2: 2–5 Character Clan Tag Batch in Stealth Style',
        scenario: 'Rolling companion clan tags synchronized with Stealth style word lists.',
        inputValues: {
          'Style': 'Stealth',
          'Tag Length Rule': 'Strictly 2 to 5 characters'
        },
        calculation: 'Samples from curated Stealth clan tags (e.g. "SHD" = 3 chars, "VEIL" = 4 chars, "GHOST" = 5 chars) while filtering out any tag from the immediately preceding roll.',
        result: '8 crisp 2–5 char clan tags with zero empty strings or back-to-back repeats',
        takeaway: 'Dedicated 2–5 character clan tag filtering keeps squad tags clean and instantly copyable.'
      }
    ];
  }

  if (tool.id === 'cod-playstyle-quiz') {
    return [
      {
        title: 'Example 1: Patient Long-Lane Answer Path → Sniper Archetype',
        scenario: 'Selecting long-range sightlines, patient overwatch picks, and wide-lane control across all 9 questions.',
        inputValues: {
          'Preference': 'Long lanes, distant sightlines, and patient picks',
          'Questions Answered': '9 of 9'
        },
        calculation: 'Long-lane and patience answers consistently accumulate Sniper weights, ranking Sniper #1 ahead of the runner-up archetype.',
        result: 'Top Archetype: Sniper ("Long lanes, picks, patience") + Runner-Up match',
        takeaway: 'Every completed run outputs both a primary playstyle description and a runner-up archetype.'
      },
      {
        title: 'Example 2: Hill & Flag Pressure Path → Objective Slayer Archetype',
        scenario: 'Selecting Hardpoint hill presence, Domination flag contests, and objective-first instincts.',
        inputValues: {
          'Preference': 'Playing the hill/flag/dom point under pressure while still fragging',
          'Questions Answered': '9 of 9'
        },
        calculation: 'Contested-point and objective-pressure selections elevate Objective Slayer into the top slot with a secondary runner-up archetype.',
        result: 'Top Archetype: Objective Slayer + Runner-Up match',
        takeaway: 'Clicking Retake Quiz clears all selections and resets question progress cleanly back to Question 1.'
      }
    ];
  }

  if (tool.gameId === 'cod' && tool.badge === 'Scheduled') {
    return [];
  }

  if (tool.id === 'eafc-chemistry-calculator') {
    return [
      {
        title: 'Example 1: 3-League Hybrid XI Without Manager → 26 / 33',
        scenario:
          '11 in-position Regular slots across Premier League (7 players), Bundesliga (2), and LaLiga (2) with clubs Arsenal (3), Liverpool (2), Bayern (2), and nations France (4), England (2), Spain (2), Brazil (2), Germany (1).',
        inputValues: {
          'Clubs': 'Arsenal (3 → +1), Liverpool (2 → +1), Bayern (2 → +1)',
          'Nations': 'France (4 → +1), England/Spain/Brazil (2 each → +1)',
          'Leagues': 'Premier League (7 → +2), Bundesliga (2 → 0), LaLiga (2 → 0)',
          'Manager': 'None',
        },
        calculation:
          'Player points sum Club + Nation + League capped at 3: [3, 3, 3, 1, 3, 3, 1, 2, 1, 3, 3].',
        result: '26 / 33 Team Chemistry',
        takeaway:
          'Even at 7 Premier League players (+2 league), each club or nation link lifts slots cleanly to 3/3.',
      },
      {
        title: 'Example 2: Replacing Slot 9 with a French ICON → 31 / 33',
        scenario:
          'Replace the 9th slot (Barcelona · LaLiga · Spain) with an in-position French ICON card (no club, +1 to every league, +1 France nation).',
        inputValues: {
          'Slot 9': 'ICON · No Club · All Leagues (+1) · France',
          'League Totals': 'Premier League 7+1=8 (+3), Bundesliga 2+1=3 (+1), LaLiga 1+1=2 (0)',
          'Nation Totals': 'France 4+1=5 (+2), Spain 1 (0)',
        },
        calculation:
          'ICON earns 3/3 in position, bumps Bundesliga to 3 (+1) and France to 5 (+2): [3, 3, 3, 2, 3, 3, 2, 3, 3, 3, 3].',
        result: '31 / 33 Team Chemistry (+5 team gain)',
        takeaway:
          'A single ICON applies +1 simultaneously to every active league in your starting XI.',
      },
      {
        title: 'Example 3: Out-of-Position Slot + Manager League Breakpoint',
        scenario:
          'Slot 4 (Real Madrid · LaLiga · France) moves out of position while adding a Premier League / England manager; or in a 1-Scotland variant, adding a Premier League manager raises PL from 7 (+2) to 8 (+3).',
        inputValues: {
          'Out-of-Pos Slot 4': '0 chemistry personally (still counts toward LaLiga & France)',
          'Manager Bonus': '+1 to matching League count, +1 to matching Nation count',
        },
        calculation:
          'Out-of-position Slot 4 drops from 1 to 0 (26 → 25 total) without breaking France=4 (+1) for teammates. In the Scotland variant (25/33), a Premier League manager pushes PL 7→8 (+3), lifting Slot 6 from 2 to 3 (25 → 26).',
        result: 'Slot 4 = 0/3 (Team 25/33); PL Manager lifts 7→8 (+3)',
        takeaway:
          'Out-of-position cards still supply full link counts to teammates, and a manager bridges exact league/nation count thresholds.',
      },
    ];
  }

  if (tool.id === 'eafc-chemistry-style-picker') {
    return [
      {
        title: 'Example 1: Striker Wanting PAC + SHO → Hunter (Exact) & Hawk (Spread)',
        scenario: 'Outfield Striker filtering for both Pace (PAC) and Shooting (SHO).',
        inputValues: {
          'Position Group': 'Striker (Outfield Pool)',
          'Target Categories': 'PAC + SHO',
        },
        calculation:
          'Filter all 19 outfield styles containing both PAC and SHO, sorted by fewest categories first: Hunter (2: PAC · SHO), Hawk (3: PAC · SHO · PHY), Basic (all 6).',
        result: 'Hunter (concentrated, exact 2-cat match); Hawk (spread alternative adding PHY)',
        takeaway:
          '2-category styles concentrate the boost into your exact pair, while 3-category spread styles add one extra category.',
      },
      {
        title: 'Example 2: Defender Wanting PAC + DEF → Shadow (Exact) & Anchor (Spread)',
        scenario: 'Outfield Defender filtering for both Pace (PAC) and Defending (DEF).',
        inputValues: {
          'Position Group': 'Defender (Outfield Pool)',
          'Target Categories': 'PAC + DEF',
        },
        calculation:
          'Filter all 19 outfield styles containing both PAC and DEF: Shadow (2: PAC · DEF), Anchor (3: PAC · DEF · PHY), Basic (all 6).',
        result: 'Shadow (concentrated exact match); Anchor (spread alternative adding PHY)',
        takeaway:
          'Shadow focuses strictly on PAC and DEF; Anchor spreads across PAC, DEF, and PHY.',
      },
      {
        title: 'Example 3: Goalkeeper Wanting Reflexes + Speed + Chemistry 2 Scaling',
        scenario:
          'Goalkeeper filtering for Reflexes and Speed, checking the 3/6/9 boost scaling model at 2 chemistry.',
        inputValues: {
          'Position Group': 'Goalkeeper (GK Pool)',
          'Target Categories': 'Reflexes + Speed',
          'Current Chemistry': '2',
        },
        calculation:
          'GK styles containing both Reflexes and Speed: Cat (3: Reflexes · Speed · Positioning) and Shield (3: Kicking · Reflexes · Speed), plus GK Basic (all 6). At 2 chemistry under 3/6/9 scaling: +9-class gains +6, +6-class gains +4, +3-class gains +2.',
        result: 'Cat & Shield (both 3-cat spread); at 2 chem: +9-class → +6, +3-class → +2',
        takeaway:
          'Chemistry 2 delivers 2/3 of each attribute class boost, while attributes always cap at 99.',
      },
    ];
  }

  if (tool.id === 'eafc-sbc-squad-rating-calculator') {
    return [
      {
        title: 'Example 1: Mixed 11-Slot Ratings → SUM 911, CF 8.27 → Squad Rating 83',
        scenario: 'Evaluating ratings 85, 85, 85, 84, 83, 83, 83, 82, 81, 81, 79.',
        inputValues: {
          'Ratings (11)': '85, 85, 85, 84, 83, 83, 83, 82, 81, 81, 79',
          'SUM': '911',
          'Unrounded Average': '911 ÷ 11 = 82.82 (82.818...)',
        },
        calculation:
          'CF = 3×(85−82.818) + (84−82.818) + 3×(83−82.818) = 8.2727 (8.27). floor((911 + 8.2727) ÷ 11) = floor(83.570) = 83.',
        result: 'Squad Rating: 83 (SUM 911 · Avg 82.82 · CF 8.27)',
        takeaway:
          'Keep Average unrounded during Correction Factor addition so the floored result matches in-game SBC checks.',
      },
      {
        title: 'Example 2: Flat Eleven 84s vs Top-Heavy Three 88s + Eight 83s',
        scenario:
          'Comparing a flat squad of eleven 84s against a top-heavy squad of three 88s and eight 83s.',
        inputValues: {
          'Flat Squad': '11 × 84 (SUM 924, Avg 84.00)',
          'Top-Heavy Squad': '3 × 88 + 8 × 83 (SUM 928, Avg 84.36)',
        },
        calculation:
          'Flat eleven 84s have CF = 0 → floor(924 ÷ 11) = 84. Top-heavy squad gives CF = 3 × (88 − 84.3636) = 10.91 → floor((928 + 10.91) ÷ 11) = floor(85.36) = 85.',
        result: 'Flat 11×84 → 84 (CF 0) vs Top-Heavy 3×88 + 8×83 → 85 (CF 10.91)',
        takeaway:
          'Top-heavy squads earn extra rating lift from CF because slots below average never subtract from CF.',
      },
      {
        title: 'Example 3: 10+1 Gap Solver (Nine 84s + One 86, Target 85 → 89+)',
        scenario:
          'Ten ratings entered (nine 84s and one 86) aiming for Min. Team Rating 85.',
        inputValues: {
          '10 Entered Ratings': '84, 84, 84, 84, 84, 84, 84, 84, 84, 86',
          'Target Squad Rating': '85',
        },
        calculation:
          'Testing every 11th rating 45–99: an 88 yields floor((930 + 4.91) ÷ 11) = 84, while an 89 yields floor((931 + 5.73) ÷ 11) = 85.',
        result: 'Minimum 11th player rating: 89 or higher (88 gives 84)',
        takeaway:
          'Always verify the exact breakpoint against the floored formula rather than guessing from a raw average.',
      },
    ];
  }

  if (tool.id === 'eafc-fc-points-calculator') {
    return [
      {
        title: 'Example 1: Premium Season Pass (1,000 FP) — List ($9.90) vs EA Play ($8.90)',
        scenario: 'Buying exactly 1,000 FC Points compared against the single nearest 1,050 FP pack.',
        inputValues: {
          'Target': '1,000 FP (Premium Season Pass)',
          'List Price Mix': '10 × 100 FP ($0.99 each)',
          'EA Play Mix': '10 × 100 FP ($0.89 each)',
        },
        calculation:
          'Optimal mix pays $9.90 (List) or $8.90 (EA Play) with 0 leftover FP, beating the single 1,050 FP pack ($9.99 List / $8.99 EA Play with 50 leftover).',
        result: '$9.90 List ($8.90 EA Play), 0 leftover',
        takeaway:
          'Also note 300 FP optimizes cleanly to 3 × 100 FP = $2.97 with 0 leftover.',
      },
      {
        title: 'Example 2: 10,000 FP Optimal Combination → $87.85 (Saves $12.14)',
        scenario: 'Reaching 10,000 FP without overbuying the single 12,000 FP pack ($99.99).',
        inputValues: {
          'Target': '10,000 FP (List Prices)',
          'Pack Mix': '1 × 5,900 ($49.99) + 1 × 2,800 ($24.99) + 13 × 100 ($12.87)',
        },
        calculation:
          '5,900 + 2,800 + 1,300 = 10,000 FP exact (0 leftover). $49.99 + $24.99 + $12.87 = $87.85 vs $99.99 for a single 12,000 FP pack.',
        result: '$87.85 (0 leftover FP)',
        takeaway:
          'Combining 5,900, 2,800, and 100 FP packs avoids overpaying $12.14 for 2,000 unneeded points.',
      },
      {
        title: 'Example 3: Exact Single-Pack Milestones (2,800 / 5,900 / 12,000 FP)',
        scenario: 'Evaluating exact single-pack targets across List and EA Play pricing.',
        inputValues: {
          'Single Targets': '2,800 FP, 5,900 FP, 12,000 FP',
          'EA Play Check': '5,900 FP in EA Play mode',
        },
        calculation:
          '2,800 FP = $24.99 single pack; 5,900 FP = $49.99 List / $44.99 EA Play single pack; 12,000 FP = $99.99 List / $89.99 EA Play single pack.',
        result: '2,800 → $24.99 · 5,900 → $49.99 ($44.99 EA Play) · 12,000 → $99.99',
        takeaway:
          'EA Play mode runs strictly over the 7 packs with verified EA Play prices (18,500 FP excluded).',
      },
    ];
  }

  if (tool.id === 'eafc-season-pass-planner') {
    return [
      {
        title: 'Example 1: Fresh Pass to Level 30 (Standard Track)',
        scenario: 'Starting at Level 0 with 0 SP progress aiming to finish all 30 levels.',
        inputValues: {
          'Current State': 'Level 0, 0 SP progress',
          'Target': 'Level 30 (30 × 1,000 SP)',
          'Boosts': 'None subtracted yet (full grind)',
        },
        calculation:
          '30,000 target SP − 0 current SP = 30,000 SP required across the 30-level ladder.',
        result: '30,000 SP to earn',
        takeaway:
          'Note: Buying the Premium Pass (1,000 FP or 500,000 UT Coins) grants 0 instant levels, though unclaimed Level 11 & 25 boosts reduce remaining climb once eligible.',
      },
      {
        title: 'Example 2: Level 11 + 400 Progress at 800 SP/Day → 24 Days',
        scenario: 'Tracking remaining climb mid-pass using your own entered daily earn pace.',
        inputValues: {
          'Current State': 'Level 11 + 400 progress (11,400 SP)',
          'Target': 'Level 30 (30,000 SP)',
          'Daily Pace': '800 SP/day (user input)',
        },
        calculation:
          '30,000 − (11 × 1,000 + 400) = 18,600 SP left. ceil(18,600 / 800) = 24 days.',
        result: '18,600 SP remaining · 24 days needed',
        takeaway:
          'Because you are already past Level 11, only an unclaimed Level 25 boost (if Premium) could further reduce that total.',
      },
      {
        title: 'Example 3: Level 8 → 30 with Premium & Both Boosts Unclaimed → 17,000 SP',
        scenario: 'Climbing from Level 8 to Level 30 while holding Premium Pass with Level 11 & 25 boosts unclaimed.',
        inputValues: {
          'Current State': 'Level 8, 0 progress (8,000 SP)',
          'Premium Boosts': 'Level 11 (2,500 SP) + Level 25 (2,500 SP) unclaimed',
        },
        calculation:
          'Raw remaining = 30,000 − 8,000 = 22,000 SP. Both boosts fall inside (8 < 11 < 30 and 8 < 25 < 30), subtracting 5,000 SP total → 17,000 SP to earn. (At Level 30: 0 SP left — Pass Complete.)',
        result: '17,000 SP to earn (Level 30 = 0 / Pass Complete)',
        takeaway:
          'Boosts are subtracted only when both unclaimed and strictly inside your remaining climb window.',
      },
    ];
  }

  if (tool.id === 'eafc-champions-planner') {
    return [
      {
        title: 'Example 1: 7 Wins (Champions IV) vs 8 Wins (Champions III) & 15 Wins (Elite I)',
        scenario: 'Comparing reward breakpoints across the 15-match FUT Champions Finals ladder.',
        inputValues: {
          '7 Wins': 'Champions IV',
          '8 Wins (+1 Win)': 'Champions III',
          '15 Wins (Max)': 'Elite I',
        },
        calculation:
          '7 wins pays 10,000 coins, 75 Champions Tokens (Seasons 1–2), and 350 CQP back. Reaching 8 wins upgrades to Champions III (15,000 coins, 90 tokens, 400 CQP back — +5,000 coins, +15 tokens, +50 CQP). 15 wins hits Elite I: 250,000 coins, 450 tokens, and 1,000 CQP back (full re-qualification).',
        result: '7W: 10k / 75T / 350 CQP · 8W: +5k / +15T / +50 CQP · 15W: 250k / 450T / 1,000 CQP',
        takeaway:
          'Every rank from 2 wins upward returns CQP; 15 wins returns all 1,000 CQP on its own.',
      },
      {
        title: 'Example 2: Re-Qualification Check — 640 CQP + 9W vs 300 CQP + 6W',
        scenario: 'Testing whether banked Rivals/Squad Battles CQP plus Finals CQP back meets 1,000 CQP.',
        inputValues: {
          'Case A': '640 banked CQP + 9-win finish (450 CQP back)',
          'Case B': '300 banked CQP + 6-win finish (300 CQP back)',
        },
        calculation:
          'Case A: 640 + 450 = 1,090 CQP → max(0, 1,000 − 1,090) = 0 more needed (90 surplus). Case B: 300 + 300 = 600 CQP → max(0, 1,000 − 600) = 400 still needed.',
        result: 'Case A: 0 more needed · Case B: 400 CQP still needed',
        takeaway:
          'Qualification requires 1,000 CQP from Division Rivals & Squad Battles with no minimum division.',
      },
      {
        title: 'Example 3: Live Run — 9 Matches Played, 5 Wins',
        scenario: 'Projecting ceiling and floor mid-run out of 15 Finals matches.',
        inputValues: {
          'Progress': '5 wins in 9 matches (4 losses, 6 remaining)',
        },
        calculation:
          'Best possible = 5 + 6 = 11 wins (Elite V: 50,000 coins, 165 tokens Seasons 1–2, 600 CQP back). Worst possible = 5 wins (Contender I: 2,500 coins, 50 tokens, 200 CQP back).',
        result: 'Best: 11 wins (Elite V) · Worst: 5 wins (Contender I)',
        takeaway:
          'One more win guarantees Champions V (6 wins) and unlocks the +100 CQP jump from 200 to 300 CQP back.',
      },
    ];
  }

  if (tool.id === 'eafc-skill-moves-finder') {
    return [
      {
        title: 'Example 1: Cumulative Unlocked Counts (1★ → 6, 3★ → 22, 4★ → 27, 5★ → 34)',
        scenario: 'Filtering the 34 core moves (verified Dec 2026) by player star rating.',
        inputValues: {
          '1★ Rating': '6 moves (1★ only)',
          '3★ Rating': '22 moves (1★ 6 + 2★ 10 + 3★ 6)',
          '4★ / 5★': '27 moves at 4★ · All 34 moves at 5★',
        },
        calculation:
          'Your card’s star rating unlocks its tier and everything below: 6 (1★) + 10 (2★) = 16 (2★) + 6 (3★) = 22 (3★) + 5 (4★) = 27 (4★) + 7 (5★) = 34 core moves total.',
        result: '1★: 6 · 3★: 22 · 4★: 27 · 5★: all 34',
        takeaway:
          '5-star players unlock every move on the 34-move verified core list.',
      },
      {
        title: 'Example 2: Tier Gating Check — Ball Roll (2★) vs Elastico (5★)',
        scenario: 'Checking which cards can perform Ball Roll and Elastico.',
        inputValues: {
          'Ball Roll': '2★ tier (Hold RS left or right)',
          'Elastico': '5★ tier (Rotate RS half-circle right through back to left)',
        },
        calculation:
          'Ball Roll belongs to the 2★ tier so it appears for ratings 2–5 and NOT for rating 1. Elastico belongs to 5★ so it appears ONLY for rating 5.',
        result: 'Ball Roll: 2–5★ · Elastico: 5★ only',
        takeaway:
          '2★ already covers staples like Ball Roll, Stepover, and Drag Back.',
      },
      {
        title: 'Example 3: Platform Translation — Ball Juggle (standing)',
        scenario: 'Rendering a stored neutral input on PlayStation vs Xbox.',
        inputValues: {
          'Move': 'Ball Juggle (standing) — 1★',
          'PlayStation': 'Hold L2 + tap R1',
          'Xbox': 'Hold LT + tap RB',
        },
        calculation:
          'Neutral modifier mapping converts L1 → LB, L2 → LT, R1 → RB, R3 → right-stick click while keeping RS (right stick) and LS (left stick) identical.',
        result: 'Xbox: LT + tap RB · PlayStation: L2 + tap R1',
        takeaway:
          'Switch the platform toggle anytime to read every combo in your console’s native button names.',
      },
    ];
  }

  if (tool.id === 'eafc-player-comparison') {
    return [
      {
        title: 'Example 1: Per-Stat Deltas — PAC 91 vs 87 & SHO 88 vs 90',
        scenario: 'Comparing user-entered face stats between Player A and Player B.',
        inputValues: {
          'Player A': 'PAC 91, SHO 88',
          'Player B': 'PAC 87, SHO 90',
        },
        calculation:
          'PAC delta: 91 − 87 = +4 to Player A (A +4). SHO delta: 90 − 88 = +2 to Player B (B +2).',
        result: 'PAC: A +4 · SHO: B +2',
        takeaway:
          'Each of the 9 fields highlights the higher number without asserting an overall card verdict.',
      },
      {
        title: 'Example 2: 9-Category Tally & 6 Face-Stat Average',
        scenario: 'Summing OVR, 6 face stats, Skill Moves, and Weak Foot across Player A and Player B.',
        inputValues: {
          'Face Stats (A)': '91 + 88 + 82 + 89 + 42 + 76 = 468 (78.0 avg)',
          'Face Stats (B)': '87 + 90 + 84 + 88 + 45 + 78 = 472 (78.7 avg)',
        },
        calculation:
          'Across 9 compared fields (including OVR 88 tie and SM 4★ tie), A wins 3 (PAC, DRI, WF), B wins 4 (SHO, PAS, DEF, PHY), and 2 tie — even though B leads face-stat sum by +4.',
        result: 'Tally: 3 A / 4 B / 2 Ties · Face Sum: 468 vs 472',
        takeaway:
          'Which card fits your squad better depends on your formation and in-match role.',
      },
    ];
  }

  if (tool.id === 'eafc-win-rate-calculator') {
    return [
      {
        title: 'Example 1: 88 W, 21 D, 41 L → Win Rate 58.7%, PPG 1.90, Total 285 pts',
        scenario: 'Evaluating a 150-match record under 3 / 1 / 0 points scoring.',
        inputValues: {
          'Record': '88 Wins, 21 Draws, 41 Losses (150 Games)',
        },
        calculation:
          'Win rate = 88 ÷ 150 × 100 = 58.7%. Total points = (3 × 88) + 21 = 285. Points per game = 285 ÷ 150 = 1.90 PPG.',
        result: '58.7% Win Rate · 1.90 PPG · 285 Total Points',
        takeaway:
          'Draws still earn 1 point each for PPG and total points while counting as non-wins in Win Rate %.',
      },
      {
        title: 'Example 2: Target Win-Rate Streak — 88/150 to 65% → 28 Straight Wins',
        scenario: 'Finding how many consecutive wins are required to climb from 58.7% to 65.0%.',
        inputValues: {
          'Current': '88 Wins in 150 Games',
          'Target': '65% (0.65)',
        },
        calculation:
          'ceil((0.65 × 150 − 88) ÷ (1 − 0.65)) = ceil(9.5 ÷ 0.35) = ceil(27.14) = 28 consecutive wins.',
        result: '28 wins in a row needed',
        takeaway:
          'If your current win rate is already at or above your target, the streak needed drops to 0.',
      },
      {
        title: 'Example 3: Last 5 Form (W-W-D-L-W) → 10 Points & PPG Projection',
        scenario: 'Scoring recent 5-match form and projecting remaining matches.',
        inputValues: {
          'Form': 'W-W-D-L-W (3W, 1D, 1L)',
          'Projection': '1.90 PPG × 10 games remaining + 285 current',
        },
        calculation:
          'Form points = (3 × 3) + 1 = 10 pts out of 15. Projected total points = (1.90 × 10) + 285 = 304.0 projected points.',
        result: 'Form: 10 points · Projection: 304.0 pts over 160 games',
        takeaway:
          'The projection module clearly assumes your current PPG pace holds over remaining games.',
      },
    ];
  }

  if (tool.id === 'eafc-random-squad-builder') {
    return [
      {
        title: 'Example 1: 10 Verified Formations → Always 11 Positions',
        scenario: 'Rolling or locking any formation shape from the verified 10-formation set.',
        inputValues: {
          'Formations': '4-2-1-3, 4-3-1-2, 4-4-1-1, 4-1-2-1-2 Narrow, 4-2-3-1 Wide, 4-3-3 Holding, 4-4-2 Flat, 4-3-2-1, 4-2-2-2, 4-3-3 (4)',
        },
        calculation:
          'Every shape deals 1 GK + 10 outfield slots = 11 starting positions (such as GK, LB, LCB, RCB, RB, LCDM, RCDM, CAM, LW, ST, RW in 4-2-1-3).',
        result: '11 positions per formation across all 10 formations',
        takeaway:
          'No formation is ranked or labelled ahead of another; test any built squad out of 33 in the Chemistry Calculator.',
      },
      {
        title: 'Example 2: Spine Threshold Briefs — League Spine +3 vs Nation Spine +2',
        scenario: 'Using verified chemistry thresholds to size spine assignments.',
        inputValues: {
          'League Spine +3': 'League threshold for +3 chemistry points',
          'Nation Spine +2': 'Nation threshold for +2 chemistry points',
        },
        calculation:
          'Verified thresholds: League counts 3 / 5 / 8 players (+1/+2/+3) → League spine +3 reads 8 players. Nation counts 2 / 5 / 8 players (+1/+2/+3) → Nation spine +2 reads 5 players.',
        result: 'League spine +3: 8 players · Nation spine +2: 5 players',
        takeaway:
          'Pairs cleanly with Same Club Pair, ICON-or-Hero Wildcard, and Free Pick slots.',
      },
    ];
  }

  if (tool.id === 'eafc-evolution-tracker') {
    return [
      {
        title: 'Example 1: Evolution with 3 of 7 Objectives Ticked → 43%',
        scenario: 'Tracking a user-entered Evolution card with a 7-step objective list.',
        inputValues: {
          'Completed Objectives': '3 ticked',
          'Total Objectives': '7 rows',
        },
        calculation:
          '3 ÷ 7 × 100 = 42.857%, rounded to the nearest integer percent = 43% complete.',
        result: '43% (3/7 objectives complete)',
        takeaway:
          'Top summary cards aggregate completed/total objectives across every Evolution you add.',
      },
    ];
  }

  if (tool.id === 'eafc-name-generator') {
    return [
      {
        title: 'Example 1: Exact Plain Character Counts Across Club Names & Gamertags',
        scenario: 'Generating a duplicate-free batch in Classic FC or Street style.',
        inputValues: {
          'Style': 'Classic FC / Street / Funny / Sweaty/Pro / One-word',
          'Targets': 'FUT Club Names + Player Nicknames/Gamertags',
        },
        calculation:
          'A Club Name like "Northgate Rovers" reports 16 chars (16 characters); a Gamertag like "TempoTrigger" reports 12 chars (12 characters), with every card checked via Set uniqueness.',
        result: 'Zero batch duplicates · Exact plain string char counts',
        takeaway:
          'Character counts reflect string length only and make no claim about official in-game name-length limits.',
      },
    ];
  }

  if (tool.id === 'eafc-playstyle-quiz') {
    return [
      {
        title: 'Example 1: Possession-Oriented Path → Possession Controller',
        scenario: 'Selecting the most possession-focused response on all 9 questions.',
        inputValues: {
          'Choices': 'Short triangles, settling turnover rhythm, patient arc passing',
        },
        calculation:
          'Possession Controller accumulates 27 weighted points across Q1–Q9 ahead of the runner-up (Defensive Anchor).',
        result: 'Main: Possession Controller · Runner-Up: Defensive Anchor',
        takeaway:
          'Results describe pitch playstyle archetypes only — zero stats, meta, or formation claims.',
      },
      {
        title: 'Example 2: Skill-Oriented Path → Skill Showman',
        scenario: 'Selecting the most skill-focused response on attacking and 1v1 questions.',
        inputValues: {
          'Choices': 'Chaining right-stick moves, breaking lines with flair',
        },
        calculation:
          'Skill Showman leads the ranked 6-archetype tally and pairs with its runner-up; clicking Retake resets to Question 1 with all answers cleared.',
        result: 'Main: Skill Showman + 1 Runner-Up · Full Retake Reset',
        takeaway:
          'Use Retake Quiz anytime to clear every answer and explore another match style.',
      },
    ];
  }

  if (tool.gameId === 'eafc' && tool.badge === 'Scheduled') {
    return [];
  }

  if (tool.id === 'mouse-dpi-analyzer') {
    return [
      {
        title: 'Worked Check 1: 8-Inch Drag at 800 DPI',
        scenario: 'A player aligns their optical gaming mouse against an 8-inch ruler mark and performs one smooth horizontal stroke in Pointer Lock.',
        inputValues: {
          'Physical Distance': '8 inches',
          'Counts Recorded': '6,400 counts',
          'Configured DPI': '800 DPI'
        },
        calculation:
          'Measured DPI = 6,400 counts ÷ 8 inches = 800 DPI. Deviation = ((800 - 800) / 800) × 100 = 0.0%.',
        result: 'Measured True DPI: 800 DPI · Deviation: 0.0%',
        takeaway:
          'Exact 800 DPI sensor output matches manufacturer specifications with zero sensor deviation.'
      },
      {
        title: 'Worked Check 2: 20-Centimeter Drag at 1,600 DPI',
        scenario: 'A player tests a 1,600 DPI mouse using a metric ruler across 20 centimeters (7.874 inches).',
        inputValues: {
          'Physical Distance': '20 cm (7.8740 in)',
          'Counts Recorded': '12,600 counts',
          'Configured DPI': '1,600 DPI'
        },
        calculation:
          'Inches = 20 ÷ 2.54 = 7.8740 in. Measured DPI = round((12,600 ÷ 7.8740) / 10) × 10 = round(1,600.2 / 10) × 10 = 1,600 DPI.',
        result: 'Measured True DPI: 1,600 DPI · Deviation: 0.0%',
        takeaway:
          '12,600 counts over 20 centimeters translates to exactly 1,600 true optical DPI.'
      },
      {
        title: 'Worked Check 3: Compensated Sensitivity for Positive Sensor Deviation',
        scenario: 'A mouse configured to 800 DPI records 6,720 counts over 8 inches (840 measured DPI, +5.0% deviation). Current in-game sensitivity is 0.500.',
        inputValues: {
          'Configured DPI': '800 DPI',
          'Measured DPI': '840 DPI (+5.0% deviation)',
          'Current In-Game Sens': '0.500'
        },
        calculation:
          'Deviation = ((840 - 800) / 800) × 100 = +5.0%. Compensated Sensitivity = 0.500 × (800 ÷ 840) = 0.47619... → 0.476.',
        result: 'Compensated Sensitivity: 0.476 (matches original 800 DPI cm/360 turn)',
        takeaway:
          'Lowering in-game sensitivity from 0.500 to 0.476 preserves exact physical muscle memory despite the +5.0% optical sensor lens tolerance.'
      }
    ];
  }

  if (tool.id === 'cps-test') {
    return [
      {
        title: 'Worked Check 1: 5-Second Click Speed Run',
        scenario: 'A user starts the 5-second CPS test on their first pointerdown click inside the pad and registers 42 clicks before the countdown ends.',
        inputValues: {
          'Total Clicks': '42 clicks',
          'Test Duration': '5 seconds',
          'Event Trigger': 'pointerdown'
        },
        calculation: 'CPS = 42 clicks ÷ 5 seconds = 8.4 CPS.',
        result: '8.4 CPS (42 clicks in 5s)',
        takeaway: 'CPS measures raw click rate over the selected window and does not represent an overall gaming skill grade.'
      },
      {
        title: 'Worked Check 2: 10-Second Sustained Pacing Run',
        scenario: 'A user clicks steadily for a 10-second run and reaches 60 total clicks when the timer finishes.',
        inputValues: {
          'Total Clicks': '60 clicks',
          'Test Duration': '10 seconds',
          'Event Trigger': 'pointerdown'
        },
        calculation: 'CPS = 60 clicks ÷ 10 seconds = 6.0 CPS.',
        result: '6.0 CPS (60 clicks in 10s)',
        takeaway: 'Longer windows (10s, 30s, or 60s) naturally produce lower averages than 1s or 5s bursts due to finger fatigue.'
      }
    ];
  }

  if (tool.id === 'double-click-test') {
    return [
      {
        title: 'Worked Check 1: Classifying 32 ms, 65 ms, and 120 ms Inter-Click Gaps',
        scenario: 'Four consecutive clicks on the Left Mouse Button zone produce three inter-click gaps: 32 ms, 65 ms, and 120 ms.',
        inputValues: {
          'Button Zone': 'Left Button',
          'Recorded Gaps': '32 ms, 65 ms, 120 ms'
        },
        calculation:
          '32 ms < 50 ms → 1 flagged (suspected chatter). 65 ms is between 50–80 ms → 1 grey-zone. 120 ms > 80 ms → 1 normal. Minimum gap = min(32, 65, 120) = 32 ms.',
        result: '1 flagged, 1 grey-zone, 1 normal · Smallest gap: 32 ms',
        takeaway:
          'Seeing repeated sub-50 ms gaps while clicking normally suggests electrical switch bounce, though the thresholds are a timing heuristic rather than a formal hardware diagnosis.'
      }
    ];
  }

  if (tool.id === 'polling-rate-test') {
    return [
      {
        title: 'Worked Check 1: Average Report Gap to Standard Polling Rate (Hz)',
        scenario: 'Fast circular mouse sweeps yield three distinct average inter-report gaps across separate mouse polling settings: 1.00 ms, 8.00 ms, and 2.00 ms.',
        inputValues: {
          'Sample Gaps': '1.00 ms · 8.00 ms · 2.00 ms',
          'Formula': 'Hz = 1,000 ÷ average gap (ms)'
        },
        calculation:
          '1,000 ÷ 1.00 ms = 1,000 Hz · 1,000 ÷ 8.00 ms = 125 Hz · 1,000 ÷ 2.00 ms = 500 Hz.',
        result: '1,000 Hz (1.00 ms) · 125 Hz (8.00 ms) · 500 Hz (2.00 ms)',
        takeaway:
          'Browser readings reliably match standard 125–1,000 Hz mice. Above 1,000 Hz, browser event coarsening makes measured values a lower bound rather than exact 4,000 or 8,000 Hz confirmation.'
      }
    ];
  }

  if (tool.id === 'reaction-time-test') {
    return [
      {
        title: 'Worked Check 1: Five Valid Visual Reaction Rounds vs. Online Median',
        scenario: 'A player completes five consecutive visual reaction rounds on desktop with response times of 250 ms, 262 ms, 240 ms, 255 ms, and 248 ms.',
        inputValues: {
          'Recorded Rounds': '250, 262, 240, 255, 248 ms',
          'Online Reference': '273 ms median (Human Benchmark)'
        },
        calculation:
          'Sum = 250 + 262 + 240 + 255 + 248 = 1,255 ms → Average = 1,255 ÷ 5 = 251 ms. Sorted = [240, 248, 250, 255, 262] → Median = 250 ms, Best = 240 ms.',
        result: 'Average: 251 ms · Median: 250 ms · Best: 240 ms (23 ms faster than 273 ms online median)',
        takeaway:
          'A computer typically adds 10–50 ms of input and display lag, so compare web results only against online tests measured the same way.'
      },
      {
        title: 'Worked Check 2: Anticipation Exclusion (< 100 ms)',
        scenario: 'During the same session, an early guess lands 92 ms after the pad turns green.',
        inputValues: {
          'Early Round': '92 ms',
          'Anticipation Floor': '< 100 ms'
        },
        calculation:
          'Because genuine simple visual reaction bottoms out around 100–120 ms, the 92 ms click is flagged as anticipation and excluded from session average (251 ms), median (250 ms), and best (240 ms).',
        result: '92 ms flagged as anticipation (excluded from stats)',
        takeaway:
          'Excluding sub-100 ms rounds prevents accidental or predictive clicks from skewing your visual reaction summary.'
      }
    ];
  }

  if (tool.id === 'keyboard-ghosting-test') {
    return [
      {
        title: 'Worked Check 1: Holding W, A, S, D, and Space Together',
        scenario: 'A user presses and holds W, A, S, D, and Space simultaneously on the visual keyboard.',
        inputValues: {
          'Held Keys': 'KeyW, KeyA, KeyS, KeyD, Space',
          'Formula': 'SimultaneousKeys = ActiveKeyCodes.size'
        },
        calculation:
          'Each pressed key adds its unique KeyboardEvent.code to the active Set on keydown (auto-repeat ignored). With all five keys held together, ActiveKeyCodes.size = 5.',
        result: '5 keys simultaneously (all five keys lit)',
        takeaway:
          'If pressing an extra key while holding a chord never lights up, that is ghosting or matrix blocking in the switch matrix rather than a software fault, and USB HID boot 6KRO vs. NKRO are distinct product classes without pass/fail grades.'
      }
    ];
  }

  if (tool.id === 'keyboard-tester') {
    return [
      {
        title: 'Worked Check 1: Repeated Presses Counted Once in Tested Set',
        scenario: 'While checking a repaired keyboard switch, the user presses the Space key three consecutive times and checks the tested counter.',
        inputValues: {
          'Key Presses': 'Space × 3 (3 keydown events)',
          'Tested Tracking': 'Set of tested physical codes'
        },
        calculation:
          'The first press adds "Space" to the tested Set (count increments from 0 to 1). The second and third presses see "Space" already in the Set, so the tested counter stays at 1 while the press-history line logs each Space [Space] press.',
        result: 'Tested counter increments once (counts Space once after 3 presses)',
        takeaway:
          'Deduplicating tested keys ensures you accurately track every physical switch on a new or repaired keyboard without double-counting.'
      }
    ];
  }

  if (tool.id === 'monitor-hz-test') {
    return [
      {
        title: 'Worked Check 1: 288 Frames in 2.000 Seconds (144 Hz)',
        scenario: 'The rolling 2.000-second requestAnimationFrame loop logs 288 presented frame intervals while the browser tab is active.',
        inputValues: {
          'Frames Counted': '288 frames',
          'Elapsed Window': '2.000 seconds',
          'Formulas': 'Hz = frames ÷ s · Frame time = 1,000 ÷ Hz'
        },
        calculation:
          'Measured Hz = 288 ÷ 2.000 = 144 Hz. Frame time = 1,000 ÷ 144 = 6.9444... → 6.94 ms.',
        result: '144 Hz · Frame time: 6.94 ms',
        takeaway:
          'Matches the 144 Hz = 6.94 ms rung on the 7-rung standard ladder while reflecting the actual refresh rate currently rendered by the browser.'
      },
      {
        title: 'Worked Check 2: 120 Frames in 2.000 Seconds (60 Hz)',
        scenario: 'A laptop or newly connected monitor renders 120 frames across a 2.000-second rolling window.',
        inputValues: {
          'Frames Counted': '120 frames',
          'Elapsed Window': '2.000 seconds'
        },
        calculation:
          'Measured Hz = 120 ÷ 2.000 = 60 Hz. Frame time = 1,000 ÷ 60 = 16.666... → 16.67 ms.',
        result: '60 Hz · Frame time: 16.67 ms',
        takeaway:
          'If your monitor supports a higher refresh rate than 60 Hz, verify that the higher rate is active in OS display settings and supported by your display cable.'
      }
    ];
  }

  if (tool.id === 'frame-skipping-test') {
    return [
      {
        title: 'Worked Check 1: Sequential Advance & 1.5× Median Delta Threshold',
        scenario: 'During a browser run with a 16.67 ms median rAF delta (~60 Hz), consecutive frame deltas stay near 16.67 ms except two scheduling spikes at 28.00 ms and 33.40 ms.',
        inputValues: {
          'Median Frame Delta': '16.67 ms',
          'Irregular Threshold': '1.5 × 16.67 = 25.00 ms'
        },
        calculation:
          'Any frame delta strictly greater than 1.5 × median (25.00 ms) is counted: 28.00 ms and 33.40 ms exceed 25.00 ms → 2 irregular frames detected by the browser.',
        result: '2 irregular frames detected by the browser (observation only)',
        takeaway:
          'Irregular browser deltas help spot tab scheduling hiccups, while inspecting the 60-cell sequence grid visually (looking for skipped or duplicated cells) remains the primary frame-skipping check.'
      }
    ];
  }

  if (tool.id === 'dead-pixel-test') {
    return [
      {
        title: 'Worked Check 1: Six-Colour Full-Screen Inspection Cycle',
        scenario: 'Starting at Black (#000000), the user clicks through all six verified full-screen colour fields and then clicks once more on Mid-Grey (#808080).',
        inputValues: {
          'Colour Order': '1. Black, 2. White, 3. Red (#FF0000), 4. Green (#00FF00), 5. Blue (#0000FF), 6. Mid-Grey (#808080)'
        },
        calculation:
          'Next index = (current + 1) mod 6. Stepping from index 5 (Mid-Grey) wraps back cleanly to index 0 (Black).',
        result: '6 verified colours in exact order; wraps Mid-Grey → Black',
        takeaway:
          'Dead pixels remain black across every colour, stuck pixels glow the wrong colour on at least one, and mid-grey reveals faint burn-in best. This test detects issues only and does not repair pixels.'
      }
    ];
  }

  if (tool.id === 'mic-test') {
    return [
      {
        title: 'Worked Check 1: Converting Digital Waveform RMS to Relative dBFS',
        scenario: 'During live voice capture, the AnalyserNode frame measures an RMS amplitude of 0.50 in one frame, 0.25 in a softer frame, and 0 during digital silence.',
        inputValues: {
          'RMS Samples': '0.5 · 0.25 · 0 (silence)',
          'Formula': 'dBFS = 20 × log₁₀(RMS)'
        },
        calculation:
          '20 × log₁₀(0.5) = −6.02 dBFS · 20 × log₁₀(0.25) = −12.04 dBFS · 20 × log₁₀(0) = −∞ (rendered as "—" at meter floor, never a finite fake number).',
        result: 'RMS 0.5 → −6.02 dBFS · RMS 0.25 → −12.04 dBFS · Silence → −∞ ("—")',
        takeaway:
          'dBFS measures uncalibrated relative level against the 0 dBFS digital ceiling—not dB SPL—and all microphone audio remains local on your device.'
      }
    ];
  }

  if (tool.id === 'camera-test') {
    return [
      {
        title: 'Worked Check: Strict Track getSettings() Readout & Frame-Counter Fallback',
        scenario: 'When a video stream starts, the readout panel copies width, height, frameRate, and label directly from MediaStreamTrack.getSettings() alongside the 2-second delivered-frame count, or prints "not reported" if the browser omits a field.',
        inputValues: {
          'Track Settings A': '1280 × 720 at 30 Hz (Integrated Camera)',
          'Track Settings B': 'Empty getSettings() object & blank label'
        },
        calculation:
          'Case A maps directly to "1280 × 720" and "30 fps" plus counted delivered frames over 2s. Case B returns "not reported" for label, resolution, and reported frame rate without guessing or upscaling.',
        result: 'Reported stream → exact browser values · Omitted stream field → "not reported"',
        takeaway:
          'The preview shows what your webcam is actually delivering to the browser right now—which can be lower than the box specification if the browser negotiated less—and video is never uploaded or stored.'
      }
    ];
  }

  if (tool.id === 'speaker-test') {
    return [
      {
        title: 'Worked Check: StereoPanner Values (−1 / 0 / +1) & 20 Hz–20,000 Hz Sweep',
        scenario: 'Checking stereo channel balance with the 440 Hz (A4) reference tone pattern followed by the ~10-second continuous sine sweep from 20 Hz to 20,000 Hz.',
        inputValues: {
          'Channel Routing': 'Left · Centre · Right at 440 Hz (A4)',
          'Frequency Sweep': '20 Hz → 20,000 Hz over 10 seconds'
        },
        calculation:
          'Left sets StereoPanner.pan = −1 at 440 Hz, Centre sets pan = 0, Right sets pan = +1. Exponential sweep: f(t) = 20 × (20,000 / 20)^(t / 10) → t = 0s: 20 Hz, t = 5s: 632 Hz, t = 10s: 20,000 Hz (strictly monotonically rising).',
        result: 'Left = −1, Centre = 0, Right = +1 at 440 Hz · Sweep rises monotonically from 20 Hz to 20,000 Hz',
        takeaway:
          '20 Hz–20 kHz is the conventional range of human hearing; because speakers and headphones have different physical limits, where a sweep disappears reflects your device rather than a fault.'
      }
    ];
  }

  if (tool.id === 'game-compatibility-checker') {
    return [
      {
        title: 'Worked Check 1: RAM Meets Recommended While Storage Is Below Minimum',
        scenario: 'Your PC has 16 GB RAM and 40 GB free storage; the store page lists 8 GB minimum RAM, 16 GB recommended RAM, and 70 GB required storage.',
        inputValues: {
          'Your PC Specs': '16 GB RAM · 40 GB free storage (CPU/GPU About the same)',
          'Store-Page Requirements': 'Min RAM 8 GB · Rec RAM 16 GB · Required storage 70 GB'
        },
        calculation:
          'RAM: 16 GB >= 16 GB recommended → Meets recommended. Free Storage: 40 GB < 70 GB required → Below minimum. Overall verdict = weakest part across CPU, GPU, RAM, and storage.',
        result: 'Overall Verdict: "Below minimum — the game may not run"',
        takeaway:
          'This compares specs on paper — it is not a benchmark and cannot promise performance; always read the game’s own store-page requirements.'
      }
    ];
  }

  if (tool.id === 'game-storage-planner') {
    return [
      {
        title: 'Worked Check 2: Library Fits Within 900 GB Free Space',
        scenario: 'You enter 900 GB of free drive space and copy four store-page install sizes: 85 GB, 120 GB, 95 GB, and 150 GB.',
        inputValues: {
          'Drive Free Space': '900 GB',
          'Entered Game Sizes': '85 GB + 120 GB + 95 GB + 150 GB'
        },
        calculation:
          'Total needed = 85 + 120 + 95 + 150 = 450 GB. Since 450 GB <= 900 GB, the list fits cleanly. Space left = 900 − 450 = 450 GB.',
        result: 'Total 450 GB · Verdict: Fits · Space left: 450 GB',
        takeaway:
          'Entered sizes always sort largest-first (150 GB, 120 GB, 95 GB, 85 GB) so you immediately see what takes the most room.'
      },
      {
        title: 'Worked Check 3: Shortfall on 300 GB Free Space & Largest-First Removal Helper',
        scenario: 'The exact same four sizes (85 + 120 + 95 + 150 = 450 GB) are checked against 300 GB of free drive space.',
        inputValues: {
          'Drive Free Space': '300 GB',
          'Total Needed': '450 GB (shortfall = 450 − 300 = 150 GB)'
        },
        calculation:
          'Sorted largest-first: 150 GB, 120 GB, 95 GB, 85 GB. Walking from the top of the largest-first list, removing the single 150 GB entry frees 150 GB — covering the 150 GB shortfall cleanly.',
        result: 'Shortfall 150 GB · Remove at least: the 150 GB game',
        takeaway:
          'Remember that drive labels use decimal GB (1,000,000,000 bytes) while Windows shows binary GiB (1,073,741,824 bytes), so a 1,000 GB drive displays ≈ 931 GiB.'
      }
    ];
  }

  if (tool.id === 'download-time-calculator') {
    return [
      {
        title: 'Worked Check 1: SI vs. IEC Download Duration & Line Efficiency',
        scenario: 'Evaluating 4.7 GB, 80 GB, 100 GB (SI), and 1 GiB (IEC) downloads across 100 Mbps and 500 Mbps connections at 100%, 95%, and 90% efficiency.',
        inputValues: {
          'Formula': 'Time (s) = (Bytes × 8) ÷ (Speed_bps × Efficiency)',
          'Test Cases': '4.7 GB @ 100 Mbps (100%) · 80 GB @ 100 Mbps (100% / 90%) · 100 GB @ 500 Mbps (95%) · 1 GiB @ 100 Mbps'
        },
        calculation:
          '4.7 GB @ 100 Mbps, 100% = 376 s (6 min 16 s) · 80 GB @ 100 Mbps = 1 h 46 min 40 s (100%) / ≈ 1 h 58 min 31 s (90%) · 100 GB @ 500 Mbps, 95% = ≈ 28 min 4 s · 1 GiB @ 100 Mbps, 100% = 85.9 s (vs 80.0 s for 1 GB).',
        result: '6 min 16 s · 1 h 46 min 40 s / 1 h 58 min 31 s · 28 min 4 s · 85.9 s vs 80.0 s',
        takeaway:
          'Because 1 byte = 8 bits and Mbps is decimal, 100 Mbps equals 12.5 MB/s theoretical max before framing overhead.'
      },
      {
        title: 'Worked Check 2: Speed-Needed Mode for an 80 GB Deadline',
        scenario: 'Finding the connection speed needed to finish an 80 GB (SI) transfer within a 1-hour (3,600 s) deadline assuming default 90% sustained efficiency.',
        inputValues: {
          'File Size & Deadline': '80 GB (80,000,000,000 B) in 1 hour (3,600 s)',
          'Efficiency': '90% sustained throughput'
        },
        calculation:
          'Required_bps = (80,000,000,000 × 8) ÷ (3,600 × 0.90) = 640,000,000,000 ÷ 3,240 = 197,530,864 bit/s.',
        result: 'Required Nominal Speed ≈ 197.5 Mbps',
        takeaway:
          'TCP/IPv4-over-Ethernet framing alone costs ≈ 5.1% and real-world connections sustain roughly 90–95% of their headline Mbps.'
      }
    ];
  }

  if (tool.id === 'fov-converter') {
    return [
      {
        title: 'Worked Check 3: Exact Tangent FOV & Hor+ Rescaling Across Aspect Ratios',
        scenario: 'Converting horizontal FOV angles at 16:9 (103°, 110°) and 4:3 (90°) into vertical FOV and Hor+ horizontal widths across 16:10, 16:9, and 21:9.',
        inputValues: {
          '16:9 Inputs': '103° hFOV · 110° hFOV',
          '4:3 Input': '90° hFOV (AR = 1.3333)'
        },
        calculation:
          'At 16:9: 103° hFOV → vFOV = 70.53°; 110° hFOV → vFOV = 77.55°. At 4:3: 90° hFOV → vFOV = 73.74°, rescaling Hor+ to 100.39° (16:10), 106.26° (16:9), and 120.51° (21:9).',
        result: '70.53° · 77.55° · 73.74° vertical -> 100.39° / 106.26° / 120.51° Hor+',
        takeaway:
          'Never convert FOV with a simple linear ratio; camera frustums scale by half-angle tangents computed in radians.'
      }
    ];
  }

  if (tool.id === 'gamepad-tester') {
    return [
      {
        title: 'Worked Check 3: Raw Analog Trigger Readout (0.75 Unmodified)',
        scenario: 'Pressing an analog trigger three-quarters down reports value = 0.75 from the browser Gamepad API.',
        inputValues: {
          'API Button Value': '0.75 (0.00–1.00 raw range)',
          'Axis Range': '−1.00 to +1.00 per stick axis'
        },
        calculation:
          'Values are read directly from navigator.getGamepads() via requestAnimationFrame and formatted verbatim without rescaling, smoothing, or curve correction.',
        result: 'Displayed trigger value: 0.75',
        takeaway:
          'Use this raw readout to verify every button, trigger, and stick axis registers before a match or after servicing a controller.'
      }
    ];
  }

  if (tool.id === 'stick-drift-test') {
    return [
      {
        title: 'Worked Check 1: Resting Axes (0.120, −0.050) Magnitude & Reference Line',
        scenario: 'After leaving a stick untouched for 2 seconds, the Gamepad API reports resting x = 0.120 and y = −0.050.',
        inputValues: {
          'Resting Coordinates': 'x = 0.120 · y = −0.050',
          'Formula': 'Rest Magnitude = √(x² + y²)'
        },
        calculation:
          '√(0.120² + (−0.050)²) = √(0.0144 + 0.0025) = √0.0169 = 0.1300 → 0.130. Compared against the default 0.10 threshold: 0.130 > 0.10 (above threshold). With the slider set to 0.15: 0.130 <= 0.15 (below threshold).',
        result: 'Rest Magnitude = 0.130 · Above 0.10 default / Below 0.15 threshold',
        takeaway:
          'Thresholds in this tool are user-set reference lines only (no official threshold exists) so you can choose a game deadzone larger than the offset.'
      },
      {
        title: 'Worked Check 2: Centered Resting Axes (0.000, 0.000)',
        scenario: 'When an untouched stick centers directly at the origin over the 2-second hold window, reported axes are x = 0.000 and y = 0.000.',
        inputValues: {
          'Resting Coordinates': 'x = 0.000 · y = 0.000',
          'Slider Range': '0.02 to 0.30 reference line'
        },
        calculation:
          '√(0.000² + 0.000²) = 0.000, which remains below every selectable reference threshold (0.02–0.30).',
        result: 'Rest Magnitude = 0.000 · No flag at any threshold',
        takeaway:
          'Sticks and games differ, so no pass/fail verdict is printed—the measured offset number itself is the result.'
      }
    ];
  }

  if (tool.id === 'controller-vibration-test') {
    return [
      {
        title: 'Worked Check 1: Weak vs. Strong Dual-Rumble Motor Isolation',
        scenario: 'Confirming both asymmetric rumble motors separately on a controller that exposes gamepad.vibrationActuator.playEffect.',
        inputValues: {
          'Weak Motor Button': 'weakMagnitude = 1.0 · strongMagnitude = 0.0 · duration = 500 ms',
          'Strong Motor Button': 'weakMagnitude = 0.0 · strongMagnitude = 1.0 · duration = 500 ms',
          'Both / Pulse Pattern': '1.0 / 1.0 for 500 ms, or three 150 ms pulses (120 ms gaps)'
        },
        calculation:
          'Each button passes explicit magnitude and millisecond duration parameters to playEffect(\'dual-rumble\', { startDelay: 0, duration: 500, weakMagnitude, strongMagnitude }).',
        result: 'Weak motor: 1.0 / 0.0 / 500 ms · Strong motor: 0.0 / 1.0 / 500 ms',
        takeaway:
          'Isolating each motor catches a dead weak motor that standard game menus hide behind combined rumble.'
      },
      {
        title: 'Worked Check 2: Controller Without Exposed Vibration Actuator',
        scenario: 'A connected controller or browser setup does not expose gamepad.vibrationActuator.playEffect.',
        inputValues: {
          'API Check': 'typeof gamepad.vibrationActuator?.playEffect === \'function\' → false'
        },
        calculation:
          'Instead of faking rumble animations or timers, all pattern buttons stay disabled and the honest notice renders.',
        result: 'Notice shown: "This controller/browser does not expose vibration to web pages"',
        takeaway:
          'Vibration support depends on the controller and browser; the tool reports hardware capabilities truthfully.'
      }
    ];
  }

  if (tool.id === 'aim-trainer') {
    return [
      {
        title: 'Worked Check 1: 45 Hits and 5 Misses in a 30s Session',
        scenario: 'A player completes a 30-second Precision or Flick session clicking 50 times total with 45 hits and 5 misses.',
        inputValues: {
          'Hits': '45',
          'Misses': '5',
          'Total Clicks': '45 + 5 = 50'
        },
        calculation:
          'Accuracy = hits ÷ (hits + misses) × 100 = 45 ÷ 50 × 100 = 90.0%. Average hit time = total elapsed target time ÷ 45.',
        result: 'Accuracy = 90.0% · Personal session stats only',
        takeaway:
          'Accuracy reflects your own click precision without any external player percentile or rank labels.'
      },
      {
        title: 'Worked Check 2: Zero-Click Session Guard',
        scenario: 'A 30s or 60s timer ends with 0 hits and 0 misses registered inside the arena.',
        inputValues: {
          'Hits': '0',
          'Misses': '0',
          'Total Clicks': '0'
        },
        calculation:
          'Because hits + misses = 0, dividing 0 ÷ 0 is undefined—the accuracy and hit-time fields cleanly return "—".',
        result: 'Accuracy = "—" · Avg Hit Time = "—"',
        takeaway:
          'Clean guard handling prevents NaN outputs when no target clicks occur.'
      }
    ];
  }

  // 7b. Parse embedded worked examples directly from tool.formulaExplained.details when available
  const embedded = parseEmbeddedWorkedExamples(tool);
  if (embedded && embedded.length > 0) {
    return embedded;
  }

  // 8. Tool-specific derived fallback (built directly from the tool's own game, formula, steps, and FAQ data)
  const game = getGameById(tool.gameId);
  const gameName = game?.name || tool.gameId;
  const formulaTitle = tool.formulaExplained?.title || tool.name;
  const formulaDetails = normalizeFormulaDetails(tool.formulaExplained?.details || tool.shortDescription);
  const mathSnippet = tool.formulaExplained?.mathSnippet
    ? stripMathDelimiters(tool.formulaExplained.mathSnippet)
    : '';
  const steps = tool.howToGuide?.steps || [];
  const stepInputs: Record<string, string> = {};
  steps.slice(0, 3).forEach((s) => {
    stepInputs[s.title] = stripTrailingPeriod(stripMathDelimiters(s.description)).slice(0, 72);
  });
  if (mathSnippet) {
    stepInputs['Formula'] = mathSnippet.slice(0, 72);
  }
  const primaryFaq = tool.faqs?.[0];
  const primaryTip = tool.proTips?.[0];

  const derivedExamples: ToolWorkedExample[] = [
    {
      title: `${tool.name} — ${formulaTitle}`,
      scenario: ensurePeriod(stripMathDelimiters(tool.howToGuide?.overview || tool.shortDescription)),
      inputValues: Object.keys(stepInputs).length > 0 ? stepInputs : { Game: gameName, Tool: tool.name },
      calculation: ensurePeriod(formulaDetails || tool.shortDescription),
      result: ensurePeriod(stripMathDelimiters(tool.shortDescription)),
      takeaway: ensurePeriod(stripMathDelimiters(primaryTip || primaryFaq?.answer || tool.description))
    }
  ];

  if (primaryFaq) {
    derivedExamples.push({
      title: `${gameName} Reference Case — ${stripTrailingPeriod(stripMathDelimiters(primaryFaq.question))}`,
      scenario: ensurePeriod(stripMathDelimiters(primaryFaq.question)),
      inputValues: { Game: gameName, Mechanic: formulaTitle },
      calculation: ensurePeriod(stripMathDelimiters(primaryFaq.answer)),
      result: ensurePeriod(stripMathDelimiters(primaryFaq.answer)),
      takeaway: ensurePeriod(stripMathDelimiters(tool.proTips?.[1] || primaryTip || tool.howToGuide?.overview || tool.shortDescription))
    });
  }

  return derivedExamples;
}

/**
 * Returns an in-depth 200-300 word technical mechanics guide for the tool.
 */
export function getToolDeepDive(tool: ToolItem): ToolDeepDive {
  if (tool.id === 'minecraft-slime-chunk-finder') {
    return {
      title: 'How Minecraft Java Edition Slime Chunks Work',
      summary: 'Exact Java Edition java.util.Random seeding mechanics, Y-level spawning rules, and Bedrock Edition differences.',
      paragraphs: [
        'In Minecraft Java Edition, slime chunks are determined pseudo-randomly from your 64-bit world seed and the 16×16 chunk coordinates (chunkX, chunkZ). The game hashes the chunk coordinates with 32-bit int and 64-bit long arithmetic, adds your world seed, XORs the result with 0x3ad8025fL, and initializes java.util.Random. If rnd.nextInt(10) returns 0, the chunk is a slime chunk — meaning about 1 in 10 chunks qualifies.',
        'Inside a confirmed slime chunk, slimes can spawn below Y=40 at any light level. Because block-to-chunk conversion uses floor division (floor(coord ÷ 16)), negative coordinates shift one chunk further negative when not evenly divisible by 16 (for example, block -1 lies in chunk -1 covering blocks -16 to -1).',
        'Outside slime chunks, slimes can also spawn naturally in swamp and mangrove swamp biomes between Y=51 and Y=69 at light level 7 or lower. Swamp slime spawns follow the moon phase: they occur most often on a full moon and never on a new moon. Note that this calculator applies only to Java Edition — in Bedrock Edition, slime chunks do not depend on the world seed and remain in the same chunk locations across every world.'
      ],
      keyPoints: [
        'Java Edition Seed Formula: Implements exact 32-bit integer overflow (Math.imul), 64-bit BigInt longs, and the 48-bit java.util.Random LCG.',
        'Verified Slime Spawning Rules: Below Y=40 at any light level in slime chunks; Y=51–69 at light level ≤ 7 in swamps (most on full moon, never on new moon).',
        'Java vs Bedrock Difference: Java Edition slime chunks depend on the world seed (~1 in 10 chunks); Bedrock Edition slime chunks are identical in every world regardless of seed.'
      ]
    };
  }

  if (tool.id === 'minecraft-banner-designer') {
    return {
      title: 'How Minecraft Survival Banners & Loom Layers Work',
      summary: 'Understanding the 6-layer survival loom limit, 16 dye colours, and reusable Banner Pattern items in Java Edition.',
      paragraphs: [
        'In Minecraft Survival mode, banners start from a single base banner crafted using 6 matching wool blocks and 1 stick in any of the 16 dye colours (White, Orange, Magenta, Light Blue, Yellow, Lime, Pink, Gray, Light Gray, Cyan, Purple, Blue, Brown, Green, Red, and Black). You can then stack up to 6 pattern layers on top using a Loom.',
        'Out of the 42 supported patterns, 32 shapes — including stripes, halves, diagonals, cantons, chevrons, roundels, lozenges, bordures, and gradients — require only dye in the loom. The remaining 10 special patterns require a Banner Pattern item alongside your dye: 6 are craftable with Paper (Bordure Indented, Field Masoned, Flower Charge, Creeper Charge, Skull Charge, and Thing), while 4 must be traded or looted (Globe from a master cartographer villager for 8 emeralds, Snout from bastion remnant chests, Guster from trial chambers vaults, and Flow from trial chambers ominous vaults).',
        'In Minecraft Java Edition, Banner Pattern items are not consumed when applied in the Loom. Only the dye is used up per layer, meaning your crafted or looted pattern items can be kept and reused across every banner you build.'
      ],
      keyPoints: [
        'Maximum 6 Layers in Survival: Build banners layer-by-layer up to the 6-layer Loom cap using any of the 16 dye colours.',
        'Craftable vs Uncraftable Pattern Items: 6 pattern items craft with Paper; Globe (8 emeralds, master cartographer), Snout (bastion loot), Flow (ominous vault), and Guster (vault) are not craftable.',
        'Reusable in Java Edition: Banner Pattern items are never consumed by the Loom in Java Edition.'
      ]
    };
  }

  if (tool.id === 'minecraft-skin-editor') {
    return {
      title: 'Understanding the Minecraft 64×64 Skin UV Map & Layer System',
      summary: 'How pixel coordinates map onto Head, Torso, Classic/Slim Arms, Legs, and transparent Overlay boxes inside a 64×64 PNG.',
      paragraphs: [
        'Every modern Minecraft player skin is an exact 64×64 pixel RGBA PNG image. Rather than projecting a photo arbitrarily, Minecraft folds the 64×64 sheet around six rectangular boxes (Head 8×8×8, Torso 8×12×4, Right/Left Arms 4×12×4 or 3×12×4, and Right/Left Legs 4×12×4). Each cuboid unfolds into six faces arranged in a cross-like UV strip: Top and Bottom across the upper strip, and Right, Front, Left, and Back across the lower strip.',
        'The 64×64 layout divides into two visual layers stored in separate UV rectangles on the same image: the Base layer (Head at 0,0; Right Leg at 0,16; Torso at 16,16; Right Arm at 40,16; Left Leg at 16,48; Left Arm at 32,48) and the alpha-transparent Overlay layer (Hat at 32,0; Right Pants at 0,32; Jacket at 16,32; Right Sleeve at 40,32; Left Pants at 0,48; Left Sleeve at 48,48). In 3D rendering, Overlay boxes sit slightly outside Base boxes so transparent pixels reveal the Base skin below.',
        'Because arm width differs between Classic (4px front/back width, 16px UV box width) and Slim (3px front/back width, 14px UV box width), switching models updates both the UV region overlays and the WebGL arm geometry live. Importing, painting, 3D previewing, and exporting run strictly inside your browser with zero file uploads.'
      ],
      keyPoints: [
        'Complete 64×64 Two-Layer UV Atlas: Independent left/right limbs plus Hat, Jacket, Sleeve, and Pants overlays with alpha transparency.',
        'Classic (4px) & Slim (3px) Geometry Sync: Both the 2D UV face boundaries and the live WebGL 3D character arms adapt instantaneously.',
        'Legacy 64×32 Auto-Upgrade & Local Privacy: Older 64×32 PNG skins auto-convert locally in browser memory; nothing is ever sent to a server.'
      ]
    };
  }

  if (tool.id === 'minecraft-map-art-planner') {
    return {
      title: 'How Minecraft 128×128 Map Colours, Staircase Height Shading & Stacks Math Work',
      summary: 'Converting images locally to 1×1–4×4 Minecraft map blueprints using the 61 base MapColor IDs, Flat vs Staircase shades, and stacks of 64.',
      paragraphs: [
        'Each filled Minecraft map covers a 128 × 128 block grid aligned to a global grid, requiring exactly 16,384 surface blocks (256 stacks of 64) per single 1×1 map and scaling up to 262,144 blocks (4,096 stacks) for a 4×4 mural. Every block placed highest in a column contributes one pixel on the map using Minecraft\'s fixed 61 base MapColor entries.',
        'In Flat mode, all blocks sit at the exact same Y-level, producing 61 crisp colours (matching the standard ×220/255 mid-tone map multiplier). Switching to Staircase mode unlocks 3 brightness shades per base colour (183 shades total) because Minecraft darkens a pixel (×180/255) when it sits lower than the block directly north of it and brightens it (×255/255) when it sits higher than the block directly north of it.',
        'Everything runs strictly inside your browser: your image is quantized locally with optional Floyd–Steinberg dithering, previewed on a zoomable coordinate grid, totaled in blocks and stacks of 64, and exported directly as a combined PNG blueprint guide or CSV materials spreadsheet. In-game colours still vary slightly depending on Minecraft version, biome tinting on grass/foliage/water, and height shading.'
      ],
      keyPoints: [
        'Exact Grid Scaling: 1×1 = 128×128 (16,384 blocks / 256 stacks); supports up to 4×4 (512×512 = 262,144 blocks).',
        'Flat (~61) vs Staircase (~183): Staircase shades come strictly from north-to-south Y-height steps along each column.',
        'Browser-Only PNG & CSV Export: Download a full grid + legend PNG guide and a stacks-of-64 CSV shopping list locally.'
      ]
    };
  }

  if (tool.id === 'minecraft-banner-shield-designer') {
    return {
      title: 'How Minecraft Banner Layers, Shield Transfer & /give Commands Work',
      summary: 'Stack up to 6 survival Loom pattern layers across 42 patterns & 16 dyes, preview Banner and Shield views together, and export PNG + /give + Loom recipes.',
      paragraphs: [
        'In Minecraft Survival mode, every banner begins from 6 matching wool blocks and 1 stick, supporting up to 6 stacked pattern layers applied inside a Loom. Out of the 42 standard patterns, 32 geometric shapes (stripes, crosses, halves, triangles, roundel, lozenge, border, and gradients) require only dye, whereas 10 special patterns also require a Banner Pattern item (6 craftable with Paper and 4 obtained exclusively by villager trading or vault/bastion looting).',
        'To carry a custom emblem into combat, craft an unpatterned Shield (6 wooden planks + 1 iron ingot) and place both the shield and finished banner together inside any Crafting Grid. The banner is consumed and all up to 6 pattern layers map across the front face of the shield without affecting durability or enchantments.',
        'Because this studio tracks a single unified layer stack, toggling between Banner View and Shield View previews the exact same layers across both proportions, and your PNG download, ordered survival Loom recipe, and copyable Java /give commands (both 1.20.5+ data components and legacy ≤ 1.20.4 BlockEntityTag NBT) update instantaneously in the browser.'
      ],
      keyPoints: [
        'Strict 6-Layer Survival Cap: Add, edit, reorder, and delete up to 6 Loom pattern layers with live Banner/Shield preview.',
        'Synchronized Outputs: One unified design generates your PNG download, step-by-step survival Loom guide, and Banner + Shield /give commands.',
        'Java vs Bedrock Clarity: Supports both modern 1.20.5+ components and legacy ≤ 1.20.4 NBT while noting Bedrock /give limitations.'
      ]
    };
  }

  if (tool.id === 'minecraft-pixel-art-planner') {
    return {
      title: 'Planning Wall & Floor Pixel Art Murals: Block Palettes, Gravity & Shulker Math',
      summary: 'Match any image locally to buildable Concrete, Wool, Concrete Powder, and Terracotta blocks with numbered build grids, stack/shulker totals, and PNG/CSV exports.',
      paragraphs: [
        'Unlike top-down Map Art—which restricts builds to 128×128 chunks and Minecraft’s 61 fixed MapColor shades—direct Minecraft Pixel Art murals are built for players to view straight on a wall or across a plaza floor using actual full-block textures. Each cell corresponds 1-for-1 to a placed block scaled proportionally from your chosen width (16 to 512 blocks).',
        'Choosing the right flat-colour block family determines both visual fidelity and buildability: Concrete offers smooth, ultra-clean flat tones without texture noise or fire vulnerability; Wool fills bright highlight hues; Terracotta provides irreplaceable warm, shaded, and skin tones; and Concrete Powder introduces lighter pastel midtones when supported on flat floors (remembering that powder falls under gravity on walls).',
        'Every conversion executes strictly in your browser with zero uploads, assigning each used block a numbered legend badge (#1, #2, …) across a zoomable build grid and converting quantities simultaneously into single blocks, stacks of 64, and Shulker Boxes of 1,728 (27 × 64) for one-click PNG Guide or CSV export.'
      ],
      keyPoints: [
        '16 to 512 Blocks Wide: Proportional auto-height keeps murals clean across small room walls and massive 512-wide monuments.',
        'True Buildable-Block Palette: Toggle Concrete, Concrete Powder, Wool, Terracotta, and smooth solid blocks with optional Floyd–Steinberg dithering.',
        'Instant Survival Packing List: Tracks single blocks, stacks of 64, and Shulker Boxes (1,728 blocks) with combined PNG + CSV exports.'
      ]
    };
  }

  if (tool.id === 'minecraft-image-to-skin-converter') {
    return {
      title: 'Understanding Photo Downsampling, 64×64 UV Projection & the Skin Editor Workflow',
      summary: 'How our in-browser converter maps high-resolution photos onto the 64×64 Minecraft player skin UV layout, and why pairing it with the Skin Editor yields the best results.',
      paragraphs: [
        'Every Minecraft player skin is strictly formatted as a 64 × 64 pixel RGBA image. On a standard 64×64 texture, the player’s head front face measures just 8 × 8 pixels—a total of 64 discrete color squares. When converting a high-resolution 1080p or 4K photo, our engine uses area-averaged downsampling to calculate the true perceived color for every blocky pixel, preventing noisy single-pixel artifacts.',
        'In Full Character mode, the converter intelligently slices the character into anatomical proportions: the upper 25% maps onto the head cuboid (top hair, front face, chin, and ears), the middle 35% covers the torso and arms, and the lower 40% forms the legs. In Head Only mode, the face is cleanly framed on the head while the body receives a polished survival outfit in your chosen hue with shaded folds, cuffs, and boots.',
        'Because automatic algorithmic conversion is intended as a rapid initial draft, our workflow pairs directly with the interactive Minecraft Skin Editor. Transferring your converted skin into the editor lets you sharpen eye pupils, clean up stray edge colors, and paint 3D jacket or hat overlays with full undo/redo control.'
      ],
      keyPoints: [
        'Strict 64×64 Skin Boundary: Understand that every Minecraft face is 8×8 pixels, requiring intelligent downsampling for clean colors.',
        'Full vs Head Only Modes: Choose proportional character projection for illustrations or Head Only with styled outfits for portraits.',
        'Seamless Companion Pipeline: Click Open in Skin Editor to refine pupils, hair highlights, and overlays pixel by pixel.'
      ]
    };
  }

  if (tool.id === 'minecraft-cape-elytra-designer') {
    return {
      title: 'The 64×32 Cape Texture Standard: Cape Panels, Elytra Flight Wings & Bedrock Packs',
      summary: 'A technical breakdown of Minecraft’s official 64×32 cape UV format, how Elytra inherits cape patterns, and how to use capes across Java and Bedrock.',
      paragraphs: [
        'Minecraft capes utilize a strict 64 × 32 pixel RGBA texture format. Unlike standard skins, the cape texture is divided cleanly into two halves: the left half (x=0..22, y=0..17) represents the rectangular cape cuboid (10 blocks wide, 16 blocks tall, and 1 block thick), while the right half (x=34..58, y=0..22) contains the aerodynamic Elytra wing cuboid (10 wide, 20 tall, 2 thick).',
        'The most critical section of the entire texture is the Cape Back panel located at x=1..10, y=1..16. This 10 × 16 pixel grid is what every other player sees when viewing your character from behind. Surrounding 1-pixel strips form the top shoulder seam, bottom hem, and side edges. In flight, Minecraft dynamically pulls from the right-hand wing panels, mirroring the outside texture across both left and right wings.',
        'In unmodded vanilla Java Edition, capes are strictly bound to player UUIDs and Mojang account credentials. To wear custom capes in Java, players rely on free cape mods like MinecraftCapes, CustomSkinLoader, or OptiFine, or insert the texture into a custom resource pack under assets/minecraft/textures/entity/elytra.png. In Bedrock Edition, our generator packages the cape directly into an official .mcpack skin pack, making custom capes accessible on PC, mobile, and console.'
      ],
      keyPoints: [
        '10×16 Primary Canvas: The cape back panel (x=1..10, y=1..16) is the exact visible drape seen during gameplay.',
        'Integrated Elytra UV: The right half of the 64×32 image drives flight wings with 10×20 aerodynamic surfaces.',
        'Full Platform Coverage: Use 64×32 PNG with Java cape mods / Elytra resource packs, or open the .mcpack in Bedrock.'
      ]
    };
  }

  if (tool.id === 'minecraft-texture-pack-maker') {
    return {
      title: 'How Minecraft Java Resource Packs Work: pack_format, Folder Hierarchies & Layer Fallbacks',
      summary: 'A complete guide to Java resource pack structure, mcmeta version numbers, folder naming conventions, and the zero-bloat fallback engine.',
      paragraphs: [
        'Every Minecraft Java Edition resource pack is an organized directory or .zip archive anchored by two root files: pack.mcmeta and pack.png. The pack.mcmeta JSON file informs Minecraft of the pack’s human-readable description and its pack_format integer. Minecraft strictly checks pack_format against the running client version (for example, 46 for 1.21.4, 34 for 1.21, 22 for 1.20.4, 6 for 1.16, and 1 for 1.8.9) to alert players if folder structures or sprite formats differ.',
        'Minecraft handles textures hierarchically under assets/minecraft/textures/. Since the 1.13 "Flattening", textures are sorted into singular folders (item/ and block/), whereas versions 1.12.2 and older used plural names (items/ and blocks/). Our generator automatically switches these paths based on your selected version, ensuring your files never load as missing purple-and-black checkerboards.',
        'Crucially, Minecraft employs an automatic fallback system. Resource packs operate as visual overrides over vanilla assets: when Minecraft looks up a texture, it first checks your active resource packs from top to bottom, and if a texture is omitted, it seamlessly renders the default vanilla asset. This means you only need to include the exact textures you modified, keeping your exported .zip lightweight, clean, and instant to download.'
      ],
      keyPoints: [
        'Targeted pack_format Integers: Automatically sets exact format values from 1 (1.8.9) to 46 (1.21.4) to eliminate client mismatch warnings.',
        'Automatic Path Adaptation: Handles singular (1.13+ item/block) vs legacy plural (<=1.12 items/blocks) directory routing.',
        'Zero Bloat Fallback: Only includes your modified textures—omitted assets automatically fall back to vanilla Minecraft defaults.'
      ]
    };
  }

  if (tool.id === 'minecraft-painting-creator') {
    return {
      title: 'Minecraft Java Painting Textures: Block Ratios, File Paths & Multiplayer Sharing',
      summary: 'How Minecraft maps painting dimensions onto 16×16 pixel multiples, why cropping preserves aspect ratios, and how resource pack overrides work in Java Edition.',
      paragraphs: [
        'Since Java Edition 1.14, Minecraft stores every painting as an individual PNG image inside assets/minecraft/textures/painting/<name>.png rather than one combined kz.png sprite sheet. Each block a painting spans in the world corresponds to a 16 × 16 pixel grid by default—meaning a 1×1 painting (such as Kebab or Aztec) uses 16×16 pixels, a 2×2 painting (like Skull and Roses or Wither) uses 32×32 pixels, and the massive 4×4 Pointer or Burning Skull canvases use 64×64 pixels.',
        'Because Minecraft maps the entire texture file directly onto the painting’s rectangular wooden frame, matching the block aspect ratio before exporting is essential. Uploading a vertical phone photo straight into a 2×1 or 4×2 landscape painting causes severe horizontal stretching unless it is cropped to 2:1 first. Cropping interactively with zoom and drag positioning lets you compose your artwork across exact block boundaries before packaging.',
        'Resource packs act strictly as client-side visual replacements: replacing fighters.png updates every 4×2 Fighters painting across your world, while leaving all other paintings vanilla. If you play on a multiplayer server or Realm, friends will still see the original vanilla painting unless they install your .zip resource pack locally or the server pushes it as a server resource pack.'
      ],
      keyPoints: [
        '7 Classic Block Ratios: Supports 1×1 (16×16), 1×2 (16×32), 2×1 (32×16), 2×2 (32×32), 4×2 (64×32), 4×3 (64×48), and 4×4 (64×64).',
        'Exact Texture Routing: Packages pack.mcmeta (current pack_format 46 for Java 1.21.4) alongside assets/minecraft/textures/painting/<id>.png.',
        'Java Edition Sharing: Only replaces the chosen vanilla painting wherever placed; every player who wants to see it needs the pack installed.'
      ]
    };
  }

  if (tool.id === 'minecraft-stronghold-finder') {
    return {
      title: 'How Eye of Ender Triangulation & Stronghold Rings Work',
      summary: 'Using Minecraft Java Edition F3 yaw geometry and ring distribution rules to pinpoint stronghold starting staircases.',
      paragraphs: [
        'In Minecraft Java Edition, 128 strongholds generate across 8 concentric rings centered around world spawn. The first ring contains 3 strongholds located between 1,280 and 2,816 blocks from spawn. Rather than wandering endlessly throwing Eyes of Ender, you can triangulate a stronghold\'s coordinates with just two well-spaced throws.',
        'Minecraft\'s horizontal F3 facing angle (yaw) maps directly onto world coordinates via the unit direction vector dx = -sin(yaw in radians) and dz = cos(yaw in radians), where yaw 0 faces south (+Z) and yaw -90 faces east (+X). By aiming cleanly at each hovering Eye of Ender and recording both throws\' positions and yaw values, the intersection of the two rays reveals the target coordinate.',
        'Because Eyes of Ender fly toward the stronghold\'s starting staircase area rather than the End portal room itself, triangulation guides you directly to the staircase entrance. Your estimate improves significantly when the two throw points are far apart and cross at a wide angle; if two throws are nearly parallel, move perpendicular to your first throw and try again.'
      ],
      keyPoints: [
        'Java Edition Ray Math: Direction vector dx = -sin(yaw_rad), dz = cos(yaw_rad) intersects two F3 throw rays cleanly.',
        '128 Strongholds in 8 Rings: First ring holds 3 strongholds between 1,280 and 2,816 blocks out.',
        'Accuracy & Target: Eyes target the starting staircase area (not the portal room); wide crossing angles and spaced-out throws yield the best accuracy.'
      ]
    };
  }

  if (tool.id === 'minecraft-pixel-art-converter') {
    return {
      title: 'How Minecraft Pixel Art & Map Colour Matching Works',
      summary: 'Browser-local image resizing, 16-colour RGB distance matching, and survival material budgeting.',
      paragraphs: [
        'The Minecraft Pixel Art Converter processes your entire image locally in your browser without uploading anything to a server. After choosing a target width (16, 32, 48, or 64 blocks), the converter preserves your image\'s aspect ratio and samples every pixel.',
        'Each pixel is matched by simple RGB distance to the 16 dye map colours for Wool and Concrete: White (#FFFFFF), Orange (#D87F33), Magenta (#B24CD8), Light Blue (#6699D8), Yellow (#E5E533), Lime (#7FCC19), Pink (#F27FA5), Gray (#4C4C4C), Light Gray (#999999), Cyan (#4C7F99), Purple (#7F3FB2), Blue (#334CB2), Brown (#664C33), Green (#667F33), Red (#993333), and Black (#191919).',
        'A full 1:1 Minecraft map covers 128 × 128 blocks (16,384 blocks in total). For survival builders, flat art—placing all blocks at one single height—is the simplest build style, and the tool\'s material list assumes exactly one block per pixel.'
      ],
      keyPoints: [
        '100% Client-Side: All image scaling and pixel matching runs in your browser.',
        'Exact 16 Map Dye Colours: Maps every pixel via RGB distance to the 16 Wool/Concrete map colours.',
        'Full Map & Flat Art Reference: Full maps are 128×128 (16,384 blocks); flat single-height builds are the simplest and use 1 block per pixel.'
      ]
    };
  }

  if (tool.id === 'minecraft-brewing-calculator') {
    return {
      title: 'How Java Edition Potion Brewing Paths & Modifiers Work',
      summary: 'Verified Java Edition base recipes, Nether Wart vs plain Water Bottle paths, Redstone/Glowstone limits, and 1.21 potions.',
      paragraphs: [
        'Nearly every Minecraft Java Edition potion begins by brewing Nether Wart into Water Bottles to create an Awkward Potion, then adding the primary potion ingredient (or applying a Fermented Spider Eye to corrupt an existing potion such as Night Vision into Invisibility, Healing/Poison into Harming, or Swiftness/Leaping into Slowness). Weakness is the sole exception: it is brewed directly by adding a Fermented Spider Eye into a plain Water Bottle with no Nether Wart.',
        'Once brewed, eligible potions can be upgraded with either Redstone (extended duration) or Glowstone (enhanced level II+ potency), though Redstone and Glowstone can never be combined on a single potion. Several potions—including the four 1.21 potions Oozing (Slime Block), Weaving (Cobweb), Infestation (Stone), and Wind Charging (Breeze Rod)—cannot be extended or enhanced at all.',
        'To change how a potion is delivered, add Gunpowder to brew a Splash potion at the exact same duration as its drinkable form. Adding Dragon\'s Breath to a Splash potion converts it into a Lingering potion lasting 1/4 of the drinkable duration.'
      ],
      keyPoints: [
        'Unique Weakness Path: Fermented Spider Eye directly into a plain Water Bottle (no Nether Wart).',
        'Mutually Exclusive Upgrades: Redstone and Glowstone cannot be combined on the same potion.',
        'Splash & Lingering Math: Gunpowder keeps the same duration; Dragon\'s Breath cuts duration to 1/4 of drink duration.'
      ]
    };
  }

  if (tool.id === 'minecraft-rgb-gradient-text-generator') {
    return {
      title: 'How Minecraft RGB Gradients, MiniMessage & §x Hex Codes Work',
      summary: 'Per-character linear RGB interpolation across 2–5 colour stops, whitespace positioning, and formatting code order.',
      paragraphs: [
        'For any text of n characters, each character at index i receives an interpolation factor t = i / (n − 1) (or t = 0 when n = 1). Each colour channel is computed via round(start + (end − start) × t), producing exact hex values across 2-stop fades or piecewise across consecutive stops when using 3 to 5 colours.',
        'Spaces are included when counting character index i and total length n so gradients cross word boundaries evenly, but spaces never receive redundant colour codes in &#RRGGBB, §x, MiniMessage, or JSON chat-component outputs.',
        'When Bold or Italic toggles are active, style codes (&l / &o or §l / §o) are placed immediately after the character colour code because Minecraft resets formatting whenever a new colour code is read. MiniMessage provides both the per-character <#RRGGBB> form for all 2–5 stops and the compact <gradient:#START:#END>text</gradient> tag for 2-stop gradients.'
      ],
      keyPoints: [
        'Exact Interpolation Formula: t = i / (n − 1) (n = 1 → t = 0) with rounded R, G, and B channels per character.',
        'Space Handling: Spaces advance the gradient index without emitting colour codes.',
        'Four Ready-to-Copy Outputs: &#RRGGBB, §x§R§R§G§G§B§B, MiniMessage (<#RRGGBB> & 2-stop <gradient>), and JSON chat-component array.'
      ]
    };
  }

  if (tool.id === 'minecraft-motd-generator') {
    return {
      title: 'How Minecraft Server MOTD Formatting & server.properties Escaping Work',
      summary: '16 legacy colour codes, colour-before-format ordering, literal \\n line breaks, and \\u00A7 escaping for server.properties.',
      paragraphs: [
        'Minecraft Multiplayer server list entries display up to two MOTD lines styled with the 16 legacy colour codes (§0 Black through §f White) or, on supported server software and proxies, per-character §x§R§R§G§G§B§B hex gradients. Formatting toggles cover Bold (§l), Italic (§o), Underline (§n), Strikethrough (§m), and Obfuscated (§k).',
        'Because every Minecraft colour code resets active formatting flags, the colour code must always appear before any formatting codes (for example §a§lMy Server rather than §l§aMy Server). Line 1 and Line 2 are joined with a literal \\n separator.',
        'Vanilla server.properties requires non-ASCII section signs to be escaped as \\u00A7 (producing motd=\\u00A7a\\u00A7lMy Server\\n\\u00A7eSeason 2), while Spigot, Paper, Velocity, and MOTD plugins typically accept § or & codes directly. Each line includes a live visible-character counter with a wrapping warning past 59 visible characters.'
      ],
      keyPoints: [
        'Colour Before Format Rule: Emits §0–§f or §x hex codes ahead of §l, §o, §n, §m, and §k so styles are never cleared.',
        'Three Copyable Formats: Escaped server.properties (motd=\\u00A7...), raw § form, and plugin & form joined with literal \\n.',
        'Visible Character Guidance: Live counter warns past 59 visible characters without enforcing a hard cutoff.'
      ]
    };
  }

  if (tool.id === 'minecraft-armor-trim-previewer') {
    return {
      title: 'How Java 1.21.x Armor Trims, Shading & Duplication Work',
      summary: '18 trim patterns × 11 materials (198 combinations per piece), Smithing Table rules, and 7-diamond template duplication.',
      paragraphs: [
        'Minecraft Java 1.21.x features 18 armor trim patterns (Sentry, Vex, Wild, Coast, Dune, Wayfinder, Raiser, Shaper, Host, Ward, Silence, Tide, Snout, Rib, Eye, Spire, Flow, Bolt) and 11 trim materials from Iron Ingot (#ECECEC) to Resin Brick (#FC7812), yielding 198 combinations per armour piece across Helmet (including Turtle Shell), Chestplate, Leggings, and Boots.',
        'This previewer shows a stylised armour-piece silhouette using each material\'s display colour, not a pixel-exact in-game texture render. In-game trims apply a shaded palette that becomes darker whenever the trim material matches the base armour material.',
        'Applying a trim on a Smithing Table combines Template + Armour Piece + Trim Material with zero XP cost; the template and material are consumed while enchantments, durability, and custom names remain intact, and trims are cosmetic only. Duplicating a template on a Crafting Table takes 7 Diamonds + 1 Template (top-middle) + 1 Matching Block (centre) → 2 Templates (net +1), so a full 4-piece set starting from 1 template needs 3 duplication crafts = 21 diamonds + 3 matching blocks.'
      ],
      keyPoints: [
        '198 Combinations Per Piece: 18 trim patterns × 11 trim materials across Helmet (incl. Turtle Shell), Chestplate, Leggings, and Boots.',
        'Cosmetic & Zero XP: Consumes template + material at a Smithing Table while keeping enchantments, durability, and custom names.',
        '4-Piece Set Cost (From 1 Template): 3 duplication crafts = 21 diamonds + 3 matching blocks (each craft is net +1 template).'
      ]
    };
  }

  if (tool.id === 'minecraft-shield-designer') {
    return {
      title: 'How Minecraft Patterned Shields & Loom Banner Transfer Work',
      summary: 'Reusing all 16 dye colours and 42 Loom patterns (up to 6 layers) with shield proportions, half-resolution notice, and crafting rules.',
      paragraphs: [
        'To craft a patterned shield in Minecraft, start by making a banner from 6 wool of one colour + 1 stick, then add up to 6 pattern layers in a Loom (1 dye per layer; the 10 special patterns also need their banner-pattern item). Separately, craft a shield from 6 planks + 1 iron ingot.',
        'Combine the shield + banner in a crafting grid: the banner is consumed, the shield must have no pre-existing pattern, and durability and enchantments stay unchanged. Once patterned, a shield cannot be repainted or washed in a cauldron.',
        'Shields render patterns at half the resolution of banners, so the in-game result looks slightly different from a full-height wall banner. One patterned shield from scratch with 3 layers costs 6 planks + 1 iron ingot + 6 wool + 1 stick + 3 dyes.'
      ],
      keyPoints: [
        'Exact 4-Step Craft: Banner (6 wool + 1 stick) → Loom layers (max 6) → Shield (6 planks + 1 iron ingot) → Combine in crafting grid.',
        'Permanent Pattern: Banner is consumed; shield must be unpatterned; cannot be repainted or washed in a cauldron; durability & enchantments stay unchanged.',
        'Half-Resolution Rendering: Shields render patterns at half the resolution of banners.'
      ]
    };
  }

  if (tool.id === 'minecraft-potion-duration-converter') {
    return {
      title: 'How Minecraft Java Edition Potion Multipliers & Ticks Work',
      summary: 'Exact Java Edition duration conversions across Drinkable (×1.0), Splash (×1.0), Lingering (×1/4), and Tipped Arrows (×1/8, min 1 tick).',
      paragraphs: [
        'In Minecraft Java Edition, status effect lengths run at 20 game ticks per second. Splash potions keep the exact same ×1.0 duration as drinkable potions, Lingering potions cut duration to ×1/4, and Tipped Arrows cut duration to ×1/8 with a minimum of 1 tick.',
        'Because effect timers are stored as integer ticks, any fractional tick after multiplying is floored via resultTicks = floor(durationSeconds × 20 × multiplier) and converted back with resultTicks ÷ 20. Redstone (extended duration) and Glowstone (Level II) are mutually exclusive—only valid variants exist per potion, and Slowness Level II corresponds to Slowness IV (20 s).',
        'Instant effects (Healing and Harming) have no timed duration: in Java Edition, their lingering clouds apply at 1/2 potency while tipped arrows apply at full strength. For full brewing recipes, check our Minecraft Brewing Calculator.'
      ],
      keyPoints: [
        'Exact Delivery Multipliers: Drinkable ×1.0, Splash ×1.0 (same as drinkable), Lingering ×1/4, Tipped Arrow ×1/8 (min 1 tick).',
        '20 Ticks = 1 Second: Durations floor to whole game ticks before displaying mm:ss, decimal seconds, and ticks.',
        '19 Java Presets + Custom Mode: Includes Base, Redstone-extended, Glowstone Level II, Instant effects, and custom seconds.'
      ]
    };
  }

  if (tool.id === 'minecraft-block-gradient-generator') {
    return {
      title: 'How Minecraft Block Gradient Interpolation Works',
      summary: 'Generating 3–20 block gradients across 45 common blocks using average texture colours and Euclidean RGB distance.',
      paragraphs: [
        'This generator works from a curated palette of 45 common Minecraft blocks rather than the entire game block list, using each block’s average texture colour as its RGB reference point.',
        'For a gradient of N steps (3–20) between Start block A and End block B, step 1 is always Start block A and step N is always End block B. Each interior step i computes target RGB channels via round(A + (B − A) × i / (steps − 1)) and selects the closest unused palette block by Euclidean RGB distance.',
        'Whenever two unused palette blocks have identical Euclidean distance to a step’s target colour, the generator resolves the tie by choosing whichever block appears earliest in the 45-block palette order.'
      ],
      keyPoints: [
        '45 Common Blocks: Uses average texture colours across concrete, wool, stone, deepslate, wood planks, and mineral blocks.',
        'Unique Interior Matching: Endpoints stay locked while each middle step chooses the nearest unused palette block.',
        '3–20 Steps & Copyable Strip: Displays connected swatches, hex codes, target RGBs, and a ready-to-copy block sequence.'
      ]
    };
  }

  if (tool.id === 'robux-to-usd-calculator') {
    return {
      title: 'How Robux to USD & DevEx Exchange Rates Work',
      summary: 'Comparing standard retail purchase pricing ($0.0125/R$ + 10% Premium bonus) with the official Developer Exchange rate ($0.0038/R$, 30,000 R$ minimum).',
      paragraphs: [
        'Robux carries two distinct real-world USD exchange rates depending on whether you are buying Robux from the Roblox store or cashing out Earned Robux as a creator. On the retail store side, packages average ~$0.0125 USD per Robux (~80 Robux per $1.00 USD), ranging from $4.99 for 400 R$ up to $199.99 for 22,500 R$. Active Roblox Premium subscribers receive a +10% Robux bonus (~88 Robux per $1.00 USD) across purchase bundles.',
        'On the developer side, the official Developer Exchange (DevEx) program converts eligible Earned Robux into real money at $0.0038 USD per Robux ($114.00 USD at the 30,000 Robux minimum, and $380.00 USD per 100,000 Earned Robux).',
        'To qualify for DevEx payouts, your account must hold at least 30,000 Earned Robux acquired legitimately through game monetization (game passes, developer products, premium payouts) or catalog sales, meet the 13+ age requirement, and maintain verified Tipalti payout credentials.'
      ],
      keyPoints: [
        'Two-Way Conversion: Convert Robux → USD and USD → Robux with +10% Roblox Premium bundle toggling.',
        'Dual Rate Clarity: Displays retail store value (~$0.0125/R$, ~80 R$/$) alongside official DevEx cashout value ($0.0038/R$).',
        '30,000 Robux DevEx Minimum: Real-time eligibility check highlights the $114.00 USD minimum cashout threshold.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-trading-calculator') {
    return {
      title: 'How Blox Fruits Market Values & the 40% Beli Rule Work',
      summary: 'Understanding community trading demand values vs NPC Beli prices and the mandatory 40% in-game trade table difference limit.',
      paragraphs: [
        'Every trade in Blox Fruits must pass two separate checks: first, the game server enforces the mandatory 40% Beli difference rule based on each fruit\'s NPC shop Beli price; second, experienced traders compare community market trading values (such as 180M for Dragon Rework, 125M for Kitsune, 40M for Leopard, 25M for Dough, and 8M for Buddha).',
        'In-game trade tables evaluate |Beli_You - Beli_Them| / max(Beli_You, Beli_Them) <= 40%. Equivalently, the lower-priced side must equal at least 60% of the higher-priced side\'s total Beli, or the game blocks the trade with "Value difference is too high."',
        'Because popular grinding and PvP fruits like Buddha (1.2M Beli, 8M trade value) trade far above their NPC shop cost, players routinely include high-Beli, low-demand fruits such as Gravity (2.5M Beli) or Shadow (2.9M Beli) to satisfy the 40% Beli limit without skewing real trade equity.'
      ],
      keyPoints: [
        '4v4 Fruit Value Comparison: Track total trading value, average demand (1–10), and Win / Fair / Loss assessment.',
        'Dedicated 40% Beli Rule Evaluator: Automatically checks your fruit trade OR tests custom Beli sums against the 60% minimum threshold.',
        'Exact Filler Calculation: Immediately shows the exact Beli needed on the lower side to unlock blocked trades.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-stat-calculator') {
    return {
      title: 'How Blox Fruits Stat Points, Pools & Stat Resets Work',
      summary: 'Level 2,600 stat cap math (7,800 points), 13,100 HP & Energy formulas, and Plokster vs Robux stat reset options.',
      paragraphs: [
        'In Blox Fruits, every level grants exactly 3 stat points, giving players a total budget of 7,800 stat points at the Level 2,600 cap (with a maximum of 2,600 points per individual attribute). Because both Defense (5 HP per point) and Melee (5 Energy per point) are essential for survivability and stamina—capping at 13,100 HP and 13,100 Energy—competitive builds typically max Melee, Defense, and one primary damage stat (Blox Fruit, Sword, or Gun).',
        'Whenever you switch fighting styles or want to transition from grinding (such as Awakened Buddha Sword/Melee) into PvP Fruit Main combos, you can refund all allocated points via three in-game methods: speaking to the Plokster NPC in the Cafe (Second Sea) or Floating Turtle (Third Sea) for 2,500 Fragments, buying a Stat Refund in the Shop for 75 Robux, or redeeming free developer Stat Reset codes.'
      ],
      keyPoints: [
        'Max Level 2,600 Budget: 7,800 total stat points (3 points per level; max 2,600 per stat attribute).',
        'Health & Energy Pools: HP = 100 + Defense × 5 (13,100 Max) and Energy = 100 + Melee × 5 (13,100 Max).',
        'Stat Reset Costs: 2,500 Fragments at Plokster NPC, 75 Robux in the Shop, or 0 cost with active Stat Reset codes.'
      ]
    };
  }

  if (tool.id === 'roblox-group-payout-calculator') {
    return {
      title: 'How Roblox Group Payouts & Team Earnings Splits Work',
      summary: 'Combining multi-stream studio revenue or direct group funds, 0% group payout fee rules, DevEx eligibility, and the 14-day member wait.',
      paragraphs: [
        'Roblox studios distribute game earnings using Group Payouts, allowing owners to split either an existing Group Funds balance or combined monthly creator revenue streams—Gamepasses (70% Net), Developer Products, Avatar Commissions (40%), and Engagement-Based Premium Payouts—across scripters, builders, designers, and studio reserve funds.',
        'Because Roblox already deducts its 30% marketplace fee when players purchase passes or products in your experience, sending Group Payouts carries a 0% additional tax. Payouts funded by verified experience or catalog earnings remain clean Earned Robux, eligible for Developer Exchange (DevEx) at $0.0038 USD per Robux once a developer reaches the 30,000 Robux minimum. Keep in mind that newly added group members must wait 14 days before they are eligible to receive payouts.'
      ],
      keyPoints: [
        'Dual Pool Modes: Split a direct Group Funds balance or aggregate Gamepasses, Dev Products, Commissions, and Premium Payouts.',
        '0% Additional Payout Fee: Group payouts avoid double taxation and preserve DevEx eligibility ($0.0038/R$).',
        '14-Day Eligibility & Studio Reserve: New group members wait 14 days for payouts; reserving 10%–20% covers ads and upkeep.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-mastery-calculator') {
    return {
      title: 'How Blox Fruits Mastery XP & Multipliers Work',
      summary: 'Exact ceil(L^2.26 + 69) level formula, 0 → 600 total (~348.7M XP), farming sources, and why 2x EXP does not boost mastery.',
      paragraphs: [
        'In Blox Fruits, mastery is a separate XP system from your character\'s player level and applies individually to fruits, swords, guns, and fighting styles up to a maximum mastery of 600 (fishing rods are capped separately at 100). Each step from mastery level L to L+1 requires ceil(L^2.26 + 69) mastery XP, meaning cumulative XP from 0 to 600 totals approximately 348.7 million XP — and climbing just from 300 to 400 takes 56,551,080 XP.',
        'A common mistake among players is popping 2x EXP codes to level mastery faster: 2x EXP does NOT affect mastery XP. Only the 2x Mastery gamepass doubles mastery XP gains per kill, and stacking gamepass + party hat + enchant reaches the maximum combined ×2.70 multiplier. For grinding, Cake Queen yields approximately 2,200,000 mastery XP per kill (highest), while Cocoa Warriors and Chocolate Bar Battlers give roughly 100,000 mastery XP per kill.'
      ],
      keyPoints: [
        'Exact Formula: Level L → L+1 costs ceil(L^2.26 + 69) XP (300 → 400 = 56,551,080 XP; 0 → 600 ≈ 348.7 million XP).',
        'Separate XP System: 2x EXP boosts do NOT affect mastery XP — only 2x Mastery (×2.00) and up to ×2.70 combined (gamepass + party hat + enchant) boost mastery.',
        'Max Mastery Caps & Sources: Max 600 mastery (fishing rods cap at 100); Cake Queen (~2,200,000 XP/kill) and Cocoa Warriors / Chocolate Bar Battlers (~100,000 XP/kill).'
      ]
    };
  }

  if (tool.id === 'blox-fruits-awakening-calculator') {
    return {
      title: 'How Blox Fruits Raid Awakenings, Microchips & Lightning Upgrades Work',
      summary: 'Verified fragment totals across all 11 raid fruits (172,800 total), microchip entry rules, and Lightning\'s Admin Panel upgrade path.',
      paragraphs: [
        'Eleven fruits awaken through Blox Fruits raids for a combined total of 172,800 fragments. Seven standard-pattern fruits (Flame, Ice, Light, Dark, Magma, Buddha, and Sand) each cost 14,500 fragments (Z 500, F 2,000, X 3,000, C 4,000, V 5,000). Quake has 4 moves totaling 17,000 (Z 1,000, X 3,000, C 5,000, V 8,000), Spider totals 17,300 (Z 800, F 2,500, X 3,500, C 4,500, V 6,000), and Dough and Phoenix each cost 18,500 fragments (Z 500, F 2,000, X 3,000, C 4,000, Tap 4,000, V 5,000 — note that some sites wrongly list Dough as 23,500, but 18,500 is correct).',
        'Raids allow up to 4 players maximum. A Basic Microchip costs $100,000 Beli or any physical fruit, while an Advanced Microchip (for Phoenix and Dough raids only) costs 1,000 fragments or a physical fruit worth $1,000,000+, and hosting a Phoenix raid requires 400+ mastery on Phoenix. Separately, Lightning (formerly Rumble) no longer awakens in raids: it upgrades via the Admin Panel across 4 tiers totaling 21,500 fragments (1,500 / 3,000 / 6,000 / 11,000) plus Volt Capsule ×4, Electric Wing ×13, Angel Wings ×3, and 500 mastery.'
      ],
      keyPoints: [
        'All 11 Raid Fruits = 172,800 Fragments: Standard ×7 (14,500 each), Quake (17,000), Spider (17,300), Dough (18,500), Phoenix (18,500).',
        'Raid Microchips & Limits: Max 4 players per raid; Basic = $100,000 Beli or any physical fruit; Advanced (Phoenix/Dough) = 1,000 fragments or $1,000,000+ physical fruit; Phoenix host requires 400+ mastery.',
        'Lightning Admin Panel (Not a Raid): 21,500 fragments (1,500 / 3,000 / 6,000 / 11,000) + Volt Capsule ×4, Electric Wing ×13, Angel Wings ×3, and 500 mastery.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-race-v4-calculator') {
    return {
      title: 'How Blox Fruits Race V4 Awakening & Ancient One Purchases Work',
      summary: 'Temple of Time trial progression, the 10-step 26,750-fragment training ladder, 77 V4 activations, and Ancient Clock gear switching.',
      paragraphs: [
        'Race V4 awakening takes place at the Ancient One in the Temple of Time across all 7 races: Human, Rabbit, Shark, Angel, Ghoul, Cyborg, and Draco. Each race unlocks 5 gears, completes awakening across 4 successful trials, and unlocks the Ancient Clock for switching gears after a 5th trial.',
        'At the Ancient One, upgrades follow a fixed 10-purchase fragment and V4 activation ladder: 1,000 fragments after Trial 1 (3 activations), 1,500 after Trial 2 (5 activations), three Trial 3 purchases of 2,000, 2,250, and 2,500 (subtotal 6,750; 4, 5, and 10 activations), and five Trial 4 purchases of 3,000, 3,250, 3,500, 3,750, and 4,000 (subtotal 17,500; 8, 9, 10, 11, and 12 activations) — totaling 26,750 fragments and 77 activations per race, or 187,250 fragments across all 7 races.'
      ],
      keyPoints: [
        '26,750 Fragments & 77 Activations Per Race: 10 training purchases across Trial 1 (1,000), Trial 2 (1,500), Trial 3 (6,750), and Trial 4 (17,500).',
        'All 7 Races Total 187,250 Fragments: Applies equally to Human, Rabbit, Shark, Angel, Ghoul, Cyborg, and Draco.',
        '5 Gears & Ancient Clock: 4 trials complete the awakening; a 5th trial unlocks the Ancient Clock for gear switching.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-raid-calculator') {
    return {
      title: 'How Blox Fruits Raid Fragment Rewards, Outcomes & Microchips Work',
      summary: 'Speed-scaled 300 + 4.5 × seconds formula (1,000 cap), fixed fail/timeout/death payouts, Beli drops, and raid microchip rules.',
      paragraphs: [
        'Clearing a Blox Fruits raid awards fragments equal to 300 + 4.5 × seconds remaining, capped at 1,000 fragments (requiring roughly 156+ seconds left on the clock). If a raid does not end in a full victory, fixed payouts apply: failing awards 300 fragments, timing out awards 90 fragments per island completed (idling on Island 1 until timeout yields 90), and dying awards 0 fragments.',
        'Up to 4 players can join each raid. Raid Beli comes exclusively from enemy drops — approximately $62,000 to $72,000 Beli per raid depending on the raid theme. Entering requires a Basic Microchip ($100,000 Beli or any physical fruit) or an Advanced Microchip for Phoenix and Dough raids (1,000 fragments or a physical fruit worth $1,000,000+).'
      ],
      keyPoints: [
        'Exact Formula: 300 + 4.5 × seconds remaining, capped at 1,000 (~156+ seconds left); 100s left = 750 fragments.',
        'Fixed Outcomes & Beli: Fail = 300, Timeout = 90/island (Idle Island 1 = 90), Death = 0; enemy drops ~ $62,000–$72,000 Beli.',
        'Entry & Limit: Basic Microchip ($100,000 Beli or any fruit) / Advanced Microchip (1,000 fragments or $1,000,000+ fruit); max 4 players.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-fighting-style-calculator') {
    return {
      title: 'How Blox Fruits Fighting Style Costs & the Godhuman Chain Work',
      summary: 'Full Beli and fragment totals from Combat through V1, Superhuman, V2, and Godhuman ($20,400,000 Beli + 26,500 fragments).',
      paragraphs: [
        'Unlocking Godhuman requires progressing through every V1, Superhuman, and V2 fighting style chain. V1 styles start with free Combat, followed by Dark Step ($150,000 Beli), Electric ($500,000 Beli), Water Kung Fu ($750,000 Beli), and Dragon Breath (1,500 fragments, no Beli). Reaching 300+ mastery on those four V1 styles unlocks Superhuman ($3,000,000 Beli).',
        'Each V2 style costs 5,000 fragments plus Beli and an unlock requirement: Death Step ($2,500,000; 400 Dark Step mastery + Library Key), Sharkman Karate ($2,500,000; 400+ Water Kung Fu mastery + Water Key), Electric Claw ($3,000,000; 400 Electric mastery + Previous Hero quest), and Dragon Talon ($3,000,000; 400 Dragon Breath mastery + Fire Essence). Godhuman then costs $5,000,000 Beli + 5,000 fragments, 400 mastery on NINE styles (every style except Combat, Advanced Combat, and Sanguine Art), and materials (20 Fish Tail, 20 Magma Ore, 10 Mystic Droplet, 10 Dragon Scale) — bringing the full chain total to $20,400,000 Beli + 26,500 fragments.'
      ],
      keyPoints: [
        'Full Chain Total: $20,400,000 Beli + 26,500 fragments from nothing owned up to Godhuman.',
        'Mastery Gates: 300+ on 4 V1 styles for Superhuman; 400 mastery on 9 styles (all except Combat, Advanced Combat, and Sanguine Art) for Godhuman.',
        'Godhuman Materials: 20 Fish Tail, 20 Magma Ore, 10 Mystic Droplet, and 10 Dragon Scale.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-gacha-calculator') {
    return {
      title: 'How the Blox Fruit Gacha (Zioles) Pricing Formula Works',
      summary: 'Exact 25,000 + 150 × (level − 1) Beli roll formula, Premium ×0.8 savings, minimum level 50, and 2-hour cooldown.',
      paragraphs: [
        'The Blox Fruit Gacha (Zioles) sells one random physical fruit once you reach at least level 50, with a 2-hour cooldown between rolls. Each standard roll costs 25,000 + 150 × (player level − 1) Beli, while players with Premium/Plus pay ×0.8 of that price — reducing a level 1,000 roll from 174,850 Beli down to 139,880 Beli.',
        'Exact gacha odds are not officially published.'
      ],
      keyPoints: [
        'Verified Roll Formula: 25,000 + 150 × (player level − 1) Beli (×0.8 with Premium/Plus).',
        'Level & Cooldown Rules: Minimum level 50 required; 2-hour cooldown between rolls.',
        'Odds Policy: Exact gacha odds are not officially published.'
      ]
    };
  }

  if (tool.id === 'blox-fruits-fruit-spawn-timer') {
    return {
      title: 'How Blox Fruits Natural Fruit Spawns & Despawns Work',
      summary: 'Weekday 60-minute vs weekend 45-minute spawn cycle, 20-minute despawn timer, sea spawn points, and Fruit Notifier info.',
      paragraphs: [
        'In Blox Fruits, natural fruits spawn across servers every 60 minutes on weekdays and every 45 minutes on weekends. Once a fruit spawns, players have 20 minutes to find and collect it before it despawns automatically.',
        'Possible spawn locations total 25 in First Sea, 28 in Second Sea, and 34 in Third Sea, and the Fruit Notifier gamepass costs 2,700 Robux. The Fruit Dealer\'s stock rotates every 4 hours (00/04/08/12/16/20 UTC) on all servers.'
      ],
      keyPoints: [
        'Spawn & Despawn Rules: 60 minutes weekday / 45 minutes weekend; uncollected fruit despawns after 20 minutes.',
        'Sea Spawn Points: 25 (First Sea), 28 (Second Sea), and 34 (Third Sea); Fruit Notifier costs 2,700 Robux.',
        'Fruit Dealer Info: The Fruit Dealer\'s stock rotates every 4 hours (00/04/08/12/16/20 UTC) on all servers.'
      ]
    };
  }

  if (tool.id === 'roblox-username-generator') {
    return {
      title: 'How Roblox Username Rules & Style Generation Work',
      summary: 'Enforcing Roblox\'s official 3–20 character limit, alphanumeric charset, and single non-edge underscore policy.',
      paragraphs: [
        'Every Roblox account username must be 3 to 20 characters long, contain only letters and numbers, and include at most one underscore — which can never sit at the first or last character position. Spaces and other special symbols are disallowed.',
        'This tool builds 20 ideas locally in your browser across Aesthetic, Cool, OG/Short, Funny, Dark, Cute, and Pro/Gamer banks, stripping any unsupported symbols from optional keywords and enforcing the length and underscore rules on every single output. Availability is not checked — try the name in Roblox to see if it is free.'
      ],
      keyPoints: [
        'Strict Rule Enforcement: 3–20 characters, letters/numbers only, max 1 underscore never first or last.',
        '7 Style Banks + Optional Keyword: Produces 20 click-to-copy ideas directly in the browser.',
        'No Fake Availability Claims: Availability is not checked — try the name in Roblox to see if it is free.'
      ]
    };
  }

  if (tool.id === 'roblox-font-generator') {
    return {
      title: 'How Roblox Display Name & Bio Unicode Fonts Work',
      summary: 'Client-side Unicode character mapping across 11 styles while preserving unmapped characters and respecting username limits.',
      paragraphs: [
        'Unicode includes dedicated Mathematical, Enclosed, and Small-Cap code points for standard Latin letters and digits, letting you style your Roblox Display Name or profile bio cleanly without installing custom fonts. Because conversion runs 100% locally character-by-character, letters and digits map immediately while spaces, punctuation, or unsupported digits stay unchanged.',
        'Keep Roblox\'s account distinction in mind before copying: these styled fonts are for display names and bios; regular usernames only allow letters, numbers and one underscore.'
      ],
      keyPoints: [
        '11 Unicode Styles: Bold, Italic, Bold Italic, Script/Cursive, Gothic/Fraktur, Double-Struck, Monospace, Bubble/Circled, Small Caps, Squared, and Bold Sans.',
        'Safe Unmapped Fallback: Letters and digits map locally; unsupported characters stay unchanged.',
        'Display Names & Bios Only: Regular usernames only allow letters, numbers and one underscore.'
      ]
    };
  }

  if (tool.id === 'roblox-ugc-calculator') {
    return {
      title: 'How Roblox UGC Royalties, Experience Commissions & Escrow Work',
      summary: 'Creator Hub splits across Marketplace (30% base), third-party experiences (30% + 40%), and own experiences (70%), plus 30-day escrow.',
      paragraphs: [
        'Under Roblox Creator Hub Marketplace fee rules, selling a UGC item directly in the Avatar Shop Marketplace awards the item creator a base rate of 30% at the price floor (note that above the price floor, the Marketplace share rises progressively up to 70% at 6× the floor). When a UGC item sells inside another developer\'s experience, the item creator earns 30%, the experience owner earns 40%, and Roblox keeps 30%.',
        'If you sell your own UGC item inside your own experience, you collect both the 30% creator royalty and the 40% experience owner commission for a combined 70% share. Commissions are held for a 30-day escrow period, and any USD figure displayed at $0.0038 per Robux is an estimate requiring DevEx eligibility and a 30,000 Robux minimum.'
      ],
      keyPoints: [
        'Marketplace vs Own Experience: 30% base royalty in Marketplace vs 70% combined (30% + 40%) inside your own experience.',
        'Progressive Floor Note: Above the Marketplace price floor, the Marketplace share rises up to 70% at 6× the floor.',
        '30-Day Escrow & DevEx Estimate: 30-day escrow hold on commissions; USD estimate at $0.0038/Robux requires DevEx eligibility and 30,000 Robux minimum.'
      ]
    };
  }

  if (tool.id === 'roblox-game-revenue-estimator') {
    return {
      title: 'How Roblox Gamepass & Dev-Product Revenue Estimation Works',
      summary: 'Projecting estimated daily/30-day gross Robux, 70% creator share, and DevEx USD equivalents (30% marketplace fee).',
      paragraphs: [
        'When players purchase gamepasses or developer products inside your Roblox experience, Creator Hub rules award the creator 70% of the Robux spent while 30% goes to Roblox\'s marketplace fee. By combining daily visits, buyer conversion percentage, and average Robux per buyer, developers can model rough order-of-magnitude earnings.',
        'Every metric calculated is strictly an estimate — real earnings vary based on game genre, retention, updates, and regional pricing. USD projections use the DevEx rate of $0.0038 per Robux, which applies only once an account meets full DevEx eligibility and holds at least 30,000 Robux.'
      ],
      keyPoints: [
        'Verified 70% / 30% Split: Creators receive 70% on gamepasses and developer products sold in their experience; 30% is the marketplace fee.',
        'All Outputs Are Estimates: Models daily gross, 70% daily share, 30-day share, and DevEx USD estimate — real earnings vary.',
        'DevEx Conditions: $0.0038/Robux rate requires DevEx eligibility and a 30,000 Robux minimum.'
      ]
    };
  }

  if (tool.id === 'roblox-shirt-template-maker') {
    return {
      title: 'How the 585 × 559 px Classic Shirt & Pants Template Works',
      summary: 'Official 585 × 559 pixel Roblox UV layout for Torso, Right Arm/Leg, and Left Arm/Leg with browser-only PNG export.',
      paragraphs: [
        'Official Roblox classic shirt and classic pants templates measure exactly 585 × 559 pixels across all body regions. Using labeled semi-transparent UV boxes (Front, Back, Up/Top, Down/Bottom, Left, and Right), you can position and scale custom fabrics accurately before downloading a finished PNG.',
        'Both classic shirts and classic pants share the exact 585 × 559 canvas size while differing only in whether the lower UV blocks wrap arms or legs. Everything runs inside your browser via HTML5 Canvas so uploaded artwork is never sent to any server.'
      ],
      keyPoints: [
        'Verified 585 × 559 px Size: Exact dimensions measured from Roblox\'s official classic shirt and pants template files.',
        'Shirt & Pants Modes: Toggle labels between Right/Left Arm and Right/Left Leg on identical 585 × 559 coordinates.',
        '100% Browser-Only: Local canvas positioning, scaling, UV clipping, and PNG export with zero server uploads.'
      ]
    };
  }

  if (tool.id === 'roblox-shirt-pants-template-maker') {
    return {
      title: 'How the 585 × 559 Roblox UV Layout, Panel Stamping & Creator Dashboard Upload Work',
      summary: 'Paint across all 18 official 585 × 559 classic clothing UV faces, stamp panel-clipped logos, preview Front & Back on a blocky avatar, and export locally.',
      paragraphs: [
        'Every Roblox classic shirt and classic pants asset uses the exact same 585 × 559 pixel PNG map divided into 18 rectangular UV faces: six Torso panels (Front and Back at 128×128 px, Left and Right at 64×128 px, Up and Down at 128×64 px) plus six panels for the Right limb and six for the Left limb (64×128 px sides and 64×64 px caps). In Shirt mode your artwork maps to the upper Torso and Arms, whereas Pants mode maps the lower Torso waistband area and both Legs.',
        'Instead of exporting a flat overlay that spills across panel gaps, per-panel decal placement clips any locally loaded logo strictly inside your chosen UV face so chest emblems, sleeve badges, or pocket stripes never bleed into neighboring panels. The integrated Front & Back blocky avatar preview reads directly from the live 585 × 559 canvas buffer.',
        'This tool only generates your 585 × 559 PNG file locally inside your browser — nothing is ever uploaded to a server. Uploading happens on Roblox Creator Dashboard, where Roblox currently charges an 80 Robux upload fee per submission plus a 10 Robux publishing advance to list clothing for sale, and selling requires ID verification (or a linked verified parent account), 2-step verification, and an active Plus/Premium subscription. You can test any exported PNG free inside Roblox Studio first.'
      ],
      keyPoints: [
        '18 Exact UV Panels (585 × 559 px): Torso 128×128 Front/Back, 64×128 sides, 128×64 caps, plus R & L Arm/Leg clusters.',
        'Browser-Only Pixel & Logo Studio: Brush, panel-bounded Fill Bucket, Eraser, Eyedropper, per-panel logo clipping, and Front/Back avatar preview.',
        'Honest Upload & Cost Rules: Test free in Roblox Studio first; Roblox Creator Dashboard charges 80 Robux upload + 10 Robux publishing advance and requires ID verification, 2FA, and Plus/Premium to sell.'
      ]
    };
  }

  if (tool.id === 'roblox-classic-t-shirt-maker') {
    return {
      title: 'How Roblox Classic T-Shirts Work (512 × 512 Size, Safe Area & Upload Rules)',
      summary: 'Prepare crisp 512 × 512 px front chest graphics locally in your browser using the torso safe-area guide, background fill options, and live avatar preview.',
      paragraphs: [
        'Unlike a Roblox Classic Shirt (which uses an 18-panel 585 × 559 UV wrap across both arms and every face of the torso), a Classic T-Shirt is a single 512 × 512 square image overlaid onto the front chest of the avatar torso. Because it sits on the front face alone, you do not need complex UV panel painting for badges, logos, or graphic chest prints.',
        'In-game R6 and R15 torso meshes clip or curve slightly near the outer edges, so graphics placed right against the 512 × 512 border can get cropped off on an avatar. Keeping key logos and text inside the centered 384 × 384 safe-area box prevents cutoff while still letting background fills cover the full 512 × 512 canvas.',
        'Everything runs 100% locally in your browser — no artwork is uploaded to any server. Once you download the clean 512 × 512 PNG (guide overlays are never saved into the file), uploading and listing happen on Roblox Creator Dashboard under Roblox\'s current rules, including upload fee and publishing advance charges plus ID verification (or linked verified parent account), 2-step verification, and Plus/Premium to sell on Marketplace.'
      ],
      keyPoints: [
        'Classic T-Shirt vs Shirt: T-shirts place one 512 × 512 graphic on the torso front; full-wrap Shirts & Pants use a 585 × 559 18-panel template.',
        'Safe-Area Guide (384 × 384 Center): Prevents chest text or crest corners from clipping off avatar torso edges in-game.',
        'Creator Dashboard Disclosure: Tool outputs the local 512 × 512 PNG only; uploading and selling follow Roblox\'s upload fee, publishing advance, ID/parent verification, 2FA, and Plus/Premium rules.'
      ]
    };
  }

  if (tool.id === 'perler-bead-pattern-maker') {
    return {
      title: 'Pegboard Sizing, Real Bead Brand Palettes & Printable Pattern Workflow',
      summary: 'Design accurate fuse-bead patterns across Perler, Hama, and Artkal 5 mm palettes locally in your browser with numbered key overlays and print-ready PDF shopping lists.',
      paragraphs: [
        'Every standard square interlocking pegboard measures 29 × 29 pegs — holding exactly 841 five-millimetre fuse beads. Scaling up to multi-board projects multiplies straight across: a 2×2 square requires 4 boards (58 × 58 = 3,364 beads), while 3×3 uses 9 boards (87 × 87 = 7,569 beads). Clear cyan seam lines divide your canvas at every 29-bead boundary so each section aligns cleanly on physical pegboards.',
        'Rather than inventing generic hex colours you cannot buy, every cell maps in perceptual CIELAB space to an official colour code and name from your chosen brand — Perler (P-series), Hama Midi (H-series), or Artkal S-series. Toggle Floyd–Steinberg dithering off for crisp sprites and logos, or turn it on to smooth photographic skin tones and sunsets.',
        'Before ordering supplies, match your bead counts carefully against the generated shopping list and allow a small ~10% margin for dropped beads, minor edits, or ironing mistakes. Both the printable PNG sheet and multi-page PDF are built entirely inside your browser.'
      ],
      keyPoints: [
        'Official Brand Codes: Quantize cleanly to real Perler (P), Hama (H), or Artkal (S) palettes with exact codes and colour names.',
        '29×29 Pegboard Multipliers: Instant 1×1 (841 beads) up to 3×3 (7,569 beads) layouts with visible board seams and numbered symbols.',
        'Exact Grid Tally + PDF/PNG: Every cell sums strictly into the shopping list; allow a ~10% spare margin before purchasing beads.'
      ]
    };
  }

  if (tool.id === 'cross-stitch-pattern-maker') {
    return {
      title: 'How DMC Colour Matching, Symbol Charts & Aida Fabric Sizing Work',
      summary: 'Turn any local image into a counted cross-stitch symbol chart across 489 solid DMC floss shades with 14/16/18-count Aida dimensions, skein estimates, and print-ready PDFs.',
      paragraphs: [
        'Each stitch square on a counted cross-stitch chart maps directly to one real shade from the ~489 solid DMC stranded-cotton embroidery floss catalogue, complete with official colour number (such as 310 Black, Blanc, or 321 Red) and colour name. Because complex photographs contain thousands of subtle RGB variations, setting a Max Colours limit prunes the palette to the strongest perceptually distinct DMC shades before mapping every stitch 1:1 to a legible symbol.',
        'Finished dimensions depend directly on your chosen Aida fabric count: 14-count Aida holds 14 stitches per inch, 16-count holds 16, and 18-count holds 18. A 112-stitch motif finishes at 8.0 inches wide on 14-count Aida, 7.0 inches on 16-count, and 6.2 inches on 18-count—always add 2 to 3 inches of margin on each side before cutting fabric.',
        'All chart generation, symbol assignment, Aida math, and PNG/PDF rendering happen inside your browser without uploading files. Note that generated patterns contain counted full cross-stitches only; backstitch outlines, fractional stitches, and physical finishing instructions are not included automatically.'
      ],
      keyPoints: [
        '489 Real DMC Floss Shades: CIELAB nearest-colour matching with authentic DMC numbers, names, and ~1,500-stitch/skein estimates.',
        '1:1 Symbol Chart & Bold 10×10 Ruling: Distinct symbols map directly to the legend across Colour+Symbol, B&W Print, and Floss X views.',
        '14 / 16 / 18 Count Aida Estimates: Instant finished inches and cm plus print-friendly PDF chart and thread shopping list.'
      ]
    };
  }

  if (tool.id === 'gaming-clan-logo-maker') {
    return {
      title: 'How Template-Based Vector Clan Logo Layering & 1024×1024 Exports Work',
      summary: 'Assemble sharp symmetrical esports emblems from modular shield frames, built-in vector mascots, independent hex colours, and dual transparent/solid 1024×1024 PNG exports.',
      paragraphs: [
        'Unlike AI image generators that mangle clan spelling, bake fake checkerboard backgrounds into exports, or soften borders, this modular logo studio draws every shield contour, inner metallic trim, mascot silhouette, and slanted text ribbon mathematically onto an HTML5 Canvas at full 1024×1024 export resolution.',
        'Every layer can be customized independently without starting over: swap between six shield shapes, ten original vector game icons (dragon, wolf, skull, crown, crossed swords, controller, lightning bolt, star, phoenix, or reticle), five bold esports font styles, and per-part hex colour pickers.',
        'Because Discord, YouTube, Twitch, and WhatsApp treat transparent pixels and circular crops differently, the studio renders an instant 64×64 circular avatar preview alongside one-click downloads for both a 1024×1024 Transparent PNG and a 1024×1024 Solid/Gradient-BG PNG. Every built-in asset runs purely client-side and is cleared for personal and commercial clan branding.'
      ],
      keyPoints: [
        'Zero AI Distortion: Vector shield shapes + 10 original canvas icons deliver crisp symmetry and exact clan spelling.',
        'Independent Part Recolouring: Adjust Primary Rim, Secondary Trim, Shield Base, Mascot Icon, Text Colour, and Background mode separately.',
        'Dual 1024×1024 Exports: Instant alpha-transparent PNG for stream overlays/banners and Solid/Gradient PNG for round social avatars.'
      ]
    };
  }

  if (tool.id === 'dota2-mmr-rank-calculator') {
    return {
      title: 'Dota 2 Ranked Medal Brackets, Glicko Rating Mechanics & Climb Forecasting',
      summary: 'Explore Dota 2 medal thresholds from Herald through Immortal, star intervals, Glicko confidence scaling, and mathematical match pacing based on win rate.',
      paragraphs: [
        'Dota 2 features an eight-tier medal hierarchy spanning Herald, Guardian, Crusader, Archon, Legend, Ancient, Divine, and Immortal. Tiers from Herald through Ancient contain five sub-stars spaced at uniform intervals of approximately 154 MMR (~6 net wins at ±25 MMR per match). Divine tier stars expand to roughly 200 MMR each (~8 net wins), culminating at the 5,620 MMR barrier where players ascend to Immortal and earn a regional leaderboard position.',
        'Under the modified Glicko-2 rating engine, match matchmaking confidence (Rank Confidence) dynamically governs rating shifts. Calibrated accounts with high rank confidence experience stable increments around ±25 MMR per solo match. Calculating expected rank advancement therefore follows standard binomial net rating drift: Net MMR per match = Base Delta × (2 × WinRate% - 1). At a 55% win rate, a player accumulates +2.5 net MMR per match, requiring exactly 200 games to bridge a full 500 MMR division.',
        'Understanding rank percentiles helps calibrate competitive expectations. The global median player sits near Crusader 4 to Archon 1 (~2,250–2,350 MMR, 50th percentile). Achieving Legend 1 elevates a competitor into the top 23.2% of active ranked matchmaking, Ancient 1 reaches the top 8.9%, Divine 1 marks the top 2.3%, and Immortal tier comprises less than 0.3% of the worldwide playerbase.'
      ],
      keyPoints: [
        'Uniform 154 MMR Stars: Herald through Ancient feature 5 stars spaced ~154 MMR apart (6–7 net wins per star at ±25 MMR).',
        'Net Win Math: Net MMR/game = 25 × (2 × WinRate% - 1); a 55% win rate requires 200 matches per 500 MMR division.',
        'Global Percentiles: Median sits at Crusader 4 / Archon 1; Legend represents top 23%, Ancient top 9%, and Immortal top 0.3%.'
      ]
    };
  }

  if (tool.id === 'dota2-hero-counter-picker') {
    return {
      title: 'Dota 2 Counter-Picking Principles, Mechanical Interactions & Draft Optimization',
      summary: 'Understand how break mechanics, dispel tiers, spell damage scaling, and BKB-piercing crowd control dictate high-level Dota 2 drafting.',
      paragraphs: [
        'In competitive Dota 2 drafting, hero matchups are dictated by fundamental mechanical interactions rather than raw stat growth. The introduction of Break (via abilities like Viper Nethertoxin, Hoodwink Sharpshooter, and Silver Edge) completely turns off innate passive abilities that define heroes like Bristleback (damage reduction), Phantom Assassin (evasion and critical strikes), Spectre (Dispersion reflect), and Huskar (magic resistance and attack speed). Drafting a reliable source of Break can neutralize hundreds of thousands of effective health across a match.',
        'Equally crucial is the interaction between crowd control and Debuff Immunity (Black King Bar). Soft disables and standard stuns are completely deflected during BKB duration, making abilities that pierce Debuff Immunity invaluable for initiating or shutting down enemy hard carries. Abilities such as Axe\'s Berserker\'s Call, Bane\'s Fiend\'s Grip, Legion Commander\'s Duel, Beastmaster\'s Primal Roar, and Enigma\'s Black Hole guarantee lockdown regardless of the target\'s item progression.',
        'Dispel hierarchy represents the third pillar of drafting analysis. Basic dispels (Lotus Orb, Eul\'s Scepter, Manta Style) can only purge standard debuffs like silences and movement slows. In contrast, strong dispels (Abaddon\'s Aphotic Shield, Legion Commander\'s Press the Attack, Slark\'s Dark Pact) can cleanse hard stuns and sleep, converting a guaranteed gank into a failed overextension. This tool cross-references these interaction tiers across all 5 enemy hero slots to calculate aggregate advantage scores while flagging dangerous cross-matchup vulnerabilities.'
      ],
      keyPoints: [
        'Break Mechanics: Disables passive traits (Bristleback, Blur, Berserker\'s Blood) to eliminate passive defensive scaling.',
        'BKB-Piercing Disables: Locks down enemy cores through Debuff Immunity (Berserker\'s Call, Fiend\'s Grip, Primal Roar, Duel).',
        'Strong vs Basic Dispels: Strong dispels purge hard stuns, Sleep, and Taunts; basic dispels only clear slows and silences.'
      ]
    };
  }

  if (tool.id === 'dota2-draft-simulator') {
    return {
      title: 'Dota 2 Captain\'s Mode Strategic Drafting, Phase Sequencing & Synergy Math',
      summary: 'Explore the 24-turn tournament drafting structure, first-pick vs second-pick tradeoffs, and the multi-variable synergy metrics that govern professional Dota 2 drafts.',
      paragraphs: [
        'Dota 2 Captain\'s Mode represents the apex of competitive strategy in esports. Across 24 precisely sequenced turns divided into three distinct phases, captains balance bans against dangerous hero specialists while concealing their strategic win conditions. Phase 1 establishes the baseline by eliminating general meta powerhouses and claiming flex heroes. Phase 2 deepens the commitment with lane-dominant supports or offlaners, while Phase 3 delivers decisive core counter-picks.',
        'The structural asymmetry between Radiant (First Pick) and Dire (Second Pick) dictates tournament draft theory. First pick grants uncontested access to the single strongest hero of the competitive patch, forcing the opponent to either respect-ban it or draft around it. Conversely, Second Pick receives the powerful Phase 1 \"double-pick\" (turns 9 and 10), allowing instant two-hero synergy combos, and holds the coveted 24th final pick of the draft—enabling an unpunished last-pick mid or carry that dictates the match.',
        'Post-draft synergy evaluation requires balancing six fundamental operational pillars: Initiation (fight-opening range), Crowd Control (hard lockdown capacity), Physical Damage (tower push and objective DPS), Magic Burst (mid-game kill tempo), Sustain & Saves (dispel defense and heal buffers), and Waveclear (creep equilibrium and high-ground defense). An effective draft does not require maxing every stat, but must align its highest metrics with a coherent power spike timing.'
      ],
      keyPoints: [
        '24-Turn 3-Phase Structure: 7 bans and 5 picks per side with alternating priority across early, mid, and late drafting phases.',
        'First vs Second Pick Asymmetry: First pick secures premier meta anchors; second pick controls the Phase 1 double-pick and Phase 3 last pick.',
        'Six-Pillar Synergy Metric: Evaluates Initiation, CC, Physical DPS, Magic Burst, Sustain, and Waveclear to predict teamfight advantages.'
      ]
    };
  }

  if (tool.id === 'dota2-item-build-planner') {
    return {
      title: 'Dota 2 Item Progression Economics, Slot Efficiency & Combat Stats Math',
      summary: 'Learn how item gold timings, attribute scaling, armor effective HP, and multiplicative magic resistance determine optimal Dota 2 build orders.',
      paragraphs: [
        'Winning item timings in Dota 2 depend on sequencing farming accelerators, defensive checkpoints, and late-game scaling slots efficiently against your real Gold Per Minute (GPM). A core hero averaging 550–620 GPM accumulates roughly 5,500–6,200 gold every 10 minutes after accounting for passive trickle and creep waves. Securing a Battle Fury or Maelstrom before the 12-minute mark accelerates mid-game net worth exponentially, whereas delaying a critical Black King Bar past enemy Orchid or Blink timings often costs decisive teamfights.',
        'Every purchased item interacts directly with your hero\'s base attribute growth across Strength (+22 HP, +0.1 HP regen/pt), Agility (+1 Attack Speed, +0.167 Armor/pt), and Intelligence (+12 Mana, +0.05 Mana regen/pt, +0.1% Magic Resistance/pt). Universal heroes convert +0.7 Attack Damage from every Strength, Agility, or Intelligence point gained, making all-stat items like Eye of Skadi, Linken\'s Sphere, and Manta Style unusually gold-efficient damage sources.',
        'Evaluating survivability requires looking beyond raw health totals to Effective Health Points (EHP). Because physical damage reduction follows 1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|), pairing raw HP items (such as Heart of Tarrasque or Black King Bar) with high armor items (such as Shiva\'s Guard or Assault Cuirass) multiplies your survival time against enemy physical carries while multiplicative magic resistance stacks dampen burst magic combos.'
      ],
      keyPoints: [
        'Cumulative GPM Timing: Subtracts 600 starting gold and divides remaining build cost by your Target GPM to forecast minute checkpoints.',
        'Early vs Final 6-Slot Tracking: Toggle consumed or sold lane items off from active stats while keeping their cost inside Total Gold Spent.',
        'True Combat Totals: Combines Level 1–30 attribute growth with active item bonuses for accurate Armor EHP, Magic Resistance, and DPS.'
      ]
    };
  }

  if (tool.id === 'dota2-damage-calculator') {
    return {
      title: 'Dota 2 Armor Scaling, Negative Armor & Multiplicative Magic Resistance Math',
      summary: 'Master how Dota 2 calculates physical damage reduction, why Effective Physical HP scales linearly at 6% per armor point, and how spell amplification collides with stacked magic resistance and barriers.',
      paragraphs: [
        'Unlike many games where armor loses value at higher tiers, Dota 2\'s armor formula 1 − (0.06 × Armor) ÷ (1 + 0.06 × |Armor|) is specifically engineered so that every single point of positive armor increases Effective Physical HP by exactly 6% of your maximum health. A 2,000 HP hero gains +120 Physical EHP per point of armor whether going from 0 to 1 or from 30 to 31, making armor items like Assault Cuirass, Shiva\'s Guard, and Blade Mail consistently reliable into the ultra-late game.',
        'Negative armor works symmetrically through the absolute value in the denominator, amplifying physical damage above 100% up toward a 200% ceiling. Stacking minus-armor sources such as Desolator (-6 Armor) and Assault Cuirass (-5 Armor) against low-armor supports or agility cores can swing physical hits by 35% to 50% more damage per auto-attack, while flat physical damage block from Crimson Guard reduces each post-armor strike before it drains health.',
        'Magic damage uses a separate defensive pipeline. Base 25% hero magic resistance (plus small Intelligence scaling) stacks multiplicatively with items like Cloak (+20%), Glimmer Cape (+25%), Eternal Shroud (+25%), Pipe of Insight (+20% passive + 10% aura), and Black King Bar (+60% avatar state). Comparing Without Items vs With Equipped Items side-by-side makes it obvious whether buying raw Health, Armor, Magic Resistance, or an offensive Kaya/Desolator shifts hits-to-kill in your favor.'
      ],
      keyPoints: [
        'Linear 6% Physical EHP: Every +1 Armor yields +6% base HP in Physical EHP with zero diminishing returns.',
        'Multiplicative Magic Resistance: Total Magic Resistance follows 1 − ∏(1 − R_i) across base resistance, aura, and personal items.',
        'With vs Without Items Delta: Quantify exact damage change, Effective HP gain, and hits/casts to kill for any item combination.'
      ]
    };
  }

  if (tool.id === 'dota2-attribute-stats-calculator') {
    return {
      title: 'Dota 2 Attribute Mechanics: Strength, Agility, Intelligence & Universal Scaling',
      summary: 'Explore the mathematical formulas converting Strength, Agility, and Intelligence attributes into health pools, mana reservoirs, armor, attack speed, and Universal damage.',
      paragraphs: [
        'Every hero in Dota 2 derives their baseline combat effectiveness from three foundational attributes: Strength, Agility, and Intelligence. Each point of Strength increases a hero\'s maximum health pool by 22 HP and bolsters natural health regeneration by 0.1 HP per second. For Strength-primary heroes, every Strength point also adds 1 point of base attack damage, compounding survivability with physical trading power.',
        'Agility governs offensive tempo and physical resistance. Every point of Agility delivers 1 point of Attack Speed and 0.167 Armor (exactly 1 full armor point per 6 Agility). Because armor increases Effective Physical HP by a flat 6% of base health per point, gaining Agility simultaneously elevates damage output and physical durability for Agility carries and agile supports alike.',
        'Intelligence fuels ability tempo and magic defense. Beyond adding 12 Max Mana and 0.05 Mana regeneration per second, each Intelligence point grants 0.1% base Magic Resistance, subtly shielding heroes against enemy nukes as the match progresses. Universal heroes bridge all three categories, converting every single attribute point across Strength, Agility, and Intelligence into 0.7 Attack Damage—rewarding diversified stat item builds like Eye of Skadi, Linken\'s Sphere, and Ultimate Orb.'
      ],
      keyPoints: [
        'Strength: +22 Max HP and +0.1 HP regen/sec per point; +1 Attack Damage for Strength heroes.',
        'Agility: +0.167 Armor (1 armor per 6 AGI) and +1 Attack Speed per point; +1 Attack Damage for Agility heroes.',
        'Intelligence & Magic Res: +12 Mana, +0.05 MP regen/sec, and +0.1% Magic Resistance per point; +1 Attack Damage for INT heroes.',
        'Universal Attribute Scaling: +0.7 Attack Damage per point of ANY attribute, transforming all-stat items into premier damage sources.'
      ]
    };
  }

  if (tool.id === 'dota2-roshan-timer') {
    return {
      title: 'Dota 2 Roshan Respawn Mechanics, Aegis Timing & High-Ground Objectives',
      summary: 'Master Roshan\'s 8–11 minute random respawn window, 5:00 Aegis expiry timing, Day/Night corner pit rotation, and escalating Cheese, Banner, and Refresher Shard drops.',
      paragraphs: [
        'Controlling Roshan defines macro tempo in competitive Dota 2. The exact moment Roshan dies triggers two parallel clocks: a fixed 5:00 countdown on the Aegis of the Immortal and an uncertain 8:00 to 11:00 randomized respawn timer. Teams holding Aegis hold a five-minute window to siege Tier 2 towers, break high ground, or force unfavorable buybacks knowing their primary core will reincarnate cleanly after a 5-second delay.',
        'As soon as the 5:00 Aegis clock expires, the game enters a critical 3-minute quiet window before Roshan can possibly return at 8:00. Smart supports track the exact match timestamp so they can smoke into the active pit around 7:30 post-death, clear enemy sentries, and set up defensive vision before the 8:00–11:00 respawn window opens. Because Dota 2 alternates Daytime and Nighttime every 5 minutes, Roshan also rotates between the Radiant bottom-right pit during Day and the Dire top-left pit during Night.',
        'Each subsequent Roshan kill escalates the match-ending power of the pit rewards. While the first kill yields only Aegis of the Immortal, the second and subsequent kills introduce Cheese (an instant sharable 2,500 HP and 1,500 Mana restore) alongside Roshan\'s Banner to empower lane creeps. Third and later Roshan kills add Refresher Shard at night or Aghanim\'s Blessing during the day, enabling double Black King Bars and game-ending double-ultimate teamfights.'
      ],
      keyPoints: [
        '5:00 Aegis Clock: Countdown from pickup until expiry; restores full HP and Mana if unused.',
        '8:00–11:00 Random Respawn Window: Ward and smoke at ~7:45 post-death to control the active corner pit.',
        'Escalating Drops: Cheese (2nd+), Roshan\'s Banner, Refresher Shard / Aghanim\'s Blessing (3rd+), plus 15:00 Aghanim\'s Shard timing notes.'
      ]
    };
  }

  if (tool.id === 'dota2-buyback-calculator') {
    return {
      title: 'Dota 2 Buyback Economics: Cost Formula, Cooldown & Reliable Gold Protection',
      summary: 'Learn how Buyback scales with Net Worth, why its 8:00 cooldown and +25s respawn penalty govern late-game macro play, and how Reliable vs Unreliable gold determines safe item spending.',
      paragraphs: [
        'Late-game Dota 2 matches frequently hinge on buyback discipline. Using the formula 200 + (Net Worth ÷ 13), every 1,300 gold of total hero net worth increases your Buyback Cost by exactly 100 gold. While a 3,200 Net Worth support needs only ~446 gold to respawn immediately, a 42,000 Net Worth six-slotted core requires 3,431 gold just to activate Buyback—making premature luxury item purchases the fastest way to lose high ground on a single mistake.',
        'Simply holding exact Buyback Cost is rarely enough when your gold is mostly Unreliable (gold earned from lane creeps, neutrals, and passive trickle). Upon death, Dota 2 automatically deducts up to (Net Worth ÷ 40) of your Unreliable Gold before giving you the option to buy back. Unless your Reliable Gold (from hero kills, towers, Roshan, and Hand of Midas) alone covers Buyback Cost, you must preserve a Safe Total Reserve equal to Buyback Cost + (Net Worth ÷ 40).',
        'Equally vital are Buyback\'s strict non-gold constraints: an unchangeable 8-minute (480-second) cooldown unaffected by Octarine Core or neutral cooldown reduction, plus a +25-second penalty added directly to your next death\'s respawn timer. Because Hero Levels 25–30 already carry a 100-second base respawn duration, dying a second time after buying back forces a punishing 125-second wait—turning any forced enemy buyback into a decisive two-minute map advantage.'
      ],
      keyPoints: [
        'Exact Gold Formula: Buyback Cost = 200 + (Net Worth ÷ 13); scales linearly with Net Worth.',
        'Fixed 8:00 Cooldown & +25s Penalty: 480s lockouts cannot be reduced and push Level 25–30 second deaths to 125 seconds.',
        'Safe Reserve Check: Account for Unreliable Death Loss (Net Worth ÷ 40) before buying expensive late-game components.'
      ]
    };
  }

  if (tool.id === 'dota2-xp-level-calculator') {
    return {
      title: 'Dota 2 Experience Math: Creep Waves, Deny Penalties & Tome / Wisdom Timing Scaling',
      summary: 'Break down the exact XP curve from Level 1 to Level 30, why Ranged Creeps dictate early lane levels, and how Tome of Knowledge and 7-minute Wisdom Runes accelerate support ultimates.',
      paragraphs: [
        'Experience pacing in Dota 2 follows an accelerating curve from Level 1 through Level 30. Reaching Level 2 requires exactly 240 XP—meaning a solo hero hitting every creep in the opening wave (3 Melee creeps at 57 XP each plus 1 Ranged creep at 69 XP = 240 XP) hits Level 2 on the first wave. Meanwhile, dual-lane partners split that 240 XP wave 50/50 (120 XP each), making every denied creep (which slashes enemy XP gain by 50%) decisive in race-to-level-2 and level-6 skirmishes.',
        'Understanding exact XP to next level lets midlaners and offlaners time surprise level-6 all-ins before enemies retreat. Moving from Level 5 (1,680 total XP) to Level 6 (2,400 total XP) requires 720 XP—precisely three uncontested standard creep waves, or slightly faster when capturing a Siege creep (88 XP) or pulling a Large neutral camp (~235 XP). Late-game talent milestones jump substantially, requiring 39,600 total XP for Level 25 and 67,100 total XP for Level 30.',
        'Teamwide catch-up XP objects heavily influence support level progression. Classic Tome of Knowledge scaling starts at 700 XP and increases by +135 XP per prior tome consumed (reaching 1,240 XP by the fifth tome), whereas modern 7-minute Wisdom Runes award 280 × (Minute ÷ 7) XP simultaneously to both the capturer and the lowest-XP ally. Stealing an enemy\'s 14:00 or 21:00 Wisdom Rune generates an enormous 1,120 to 1,680 net team XP swing.'
      ],
      keyPoints: [
        'Creep XP Values: Melee = 57 XP, Ranged = 69 XP, Flagbearer = 57 XP, Siege = 88 XP (50% XP when denied).',
        '1,500-Radius Split: Allied heroes share wave XP equally (100% Solo, 50% Dual, 33.3% Trio).',
        'Tome & Wisdom Timing Scaling: Tome scales 700 + 135×(n−1) XP; Wisdom scales 280 × (Minute ÷ 7) XP to 2 heroes.'
      ]
    };
  }

  if (tool.id === 'dota2-last-hit-trainer') {
    return {
      title: 'Dota 2 Last-Hitting Mechanics: Lethal Windows, Projectile Lead & Tower Prep',
      summary: 'Build muscle memory for Melee, Ranged, and Siege creep HP bars, master ranged projectile travel lead time, and turn early wave CS into reliable first-item timings.',
      paragraphs: [
        'Consistent last-hitting in the first 10 minutes separates climbing cores from stalled lanes. Missing just two creeps per wave equals nearly 850 lost gold by minute 10—equivalent to delaying Power Treads or Battle Fury by almost two full minutes. Every creep type demands a slightly different rhythm: Melee creeps (550 HP) absorb steady damage, Ranged creeps (300 HP) vanish quickly under focus fire, and Siege Catapults (935 HP) resist most hero damage unless timed carefully.',
        'Timing a last hit cleanly depends on knowing two numbers: your hero\'s exact Attack Damage and your attack\'s arrival delay. Melee heroes with Quelling Blade (+8 creep damage) enjoy an instant hit registration and wide lethal window, whereas ranged heroes like Crystal Maiden or Drow Ranger must initiate their attack slightly before the creep HP bar drops below their damage number so the projectile connects while the creep is still alive.',
        'Practicing with both visual guides and Pro Mode (Hidden Kill Line) helps train both eye calibration and reaction speed under tower pressure (1.5× drain speed). Aiming for 85%+ accuracy across 20-creep drills directly carries over into ranked laning efficiency, giving you faster boots, wand charges, and safe lane equilibrium.'
      ],
      keyPoints: [
        'Lethal HP Window: Swing only when Creep HP (after projectile travel) sits safely inside 1 to Hero Attack Damage.',
        'Creep Priority: Ranged Creeps (~48g, 69 XP) and Siege Creeps (~66g, 88 XP) swing lane gold and XP fastest.',
        'Pro Mode Calibration: Hide the lethal threshold overlay to build pure visual timing instincts for live matches.'
      ]
    };
  }

  if (tool.id === 'dota2-ward-timer') {
    return {
      title: 'Dota 2 Vision Control: Observer & Sentry Timers, Deward Economics & Camp Blocking',
      summary: 'Master Observer (6:00) and Sentry (7:00) lifespans, True Sight deward bounty attribution, and neutral camp spawn-box vision discipline.',
      paragraphs: [
        'Map vision governs every smoke gank, Roshan contest, and split-push rotation in Dota 2. Observer Wards cost zero gold, restock every 135 seconds (capped at 4 in stock), and project 1,600 ground vision for exactly 6 minutes (360 seconds). Pairing them with Sentry Wards—which cost 50 gold, restock every 70 seconds, and emit 1,000 True Sight radius for 7 minutes (420 seconds)—creates secure pockets around river cliffs and triangle highgrounds.',
        'Because wards expire silently if unchecked during chaotic mid-game skirmishes, tracking expiry warnings 30 seconds ahead allows supports to rotate safely under Smoke of Deceit to refresh cliff vision before darkness falls. Dewarding enemy Observer Wards is also one of a support\'s strongest economy accelerators: destroying an Observer grants 100 + (2 × match minute) Gold and 50 + (4 × match minute) XP strictly to the owner of the True Sight source that revealed it.',
        'Smart ward placement also avoids accidental neutral camp blocking. Any Observer or Sentry Ward placed inside a neutral creep spawn box stops new creeps from spawning at every `:00` minute mark. When dewarding pull camps or hunting invisible initiators, always edge-place Sentries just outside the spawn rectangle unless deliberately blocking an enemy safe-lane or ancient stack.'
      ],
      keyPoints: [
        '6:00 Observer / 7:00 Sentry Lifespans: Independent countdowns with 30-second expiry alerts prevent blind teamfights.',
        'True Sight Bounty Attribution: 100 + 2×Min Gold and 50 + 4×Min XP goes to the Sentry/Gem owner.',
        'Spawn-Box Awareness: Keep defensive Sentries outside neutral camp rectangles so farming stacks continue spawning at :00.'
      ]
    };
  }

  if (tool.id === 'dota2-creep-stack-timer') {
    return {
      title: 'Dota 2 Jungle Stacking & Lane Pull Timing: Spawn Boxes, Multi-Stack Offsets & Equilibrium',
      summary: 'Learn exact neutral camp pull seconds (:53–:55), −1s multi-stack adjustments, double-stack routes, and Safe/Offlane wave pull timings.',
      paragraphs: [
        'Neutral creep stacking generates thousands of hidden team gold across an average Dota 2 match. Every neutral camp checks its spawn rectangle once per minute starting at 1:00: if zero units—creeps, heroes, illusions, wards, or couriers—remain inside the box at :00, a brand-new neutral camp spawns instantly. By attacking or body-aggroing creeps around :54 or :55 and pulling them straight away along the camp’s shortest exit path, both the existing creeps and newly spawned creeps occupy the camp at :00.',
        'Stacking deeper camps (3×, 4×, or 5× Ancients) requires compensating for creep body-blocking. Because extra units collide as they chase you out of the spawn box, subtract 1 second earlier for every stack already inside the camp: pull an empty Triangle Ancient camp at :54, a 2× camp at :53, and a 3×+ camp at :52. Supporting teammates with stacks also pays directly via Dota 2’s +30% stacker bonus gold rule whenever an allied core farms the camp.',
        'In the laning phase, pairing stacks with precise lane pulls protects wave equilibrium. Pulling your Safe-Lane Small Camp at :17–:18 or :47–:48 works best either as a Half-Pull (peeling only the back two creeps) or into a pre-stacked 2× Small Camp so the neutrals wipe out all four allied creeps cleanly. Whenever enemies block your Small Camp, use a Quelling Blade or Tango to open trees and execute a Hard Camp side-pull at :15 or :45.'
      ],
      keyPoints: [
        'Base Stack Window (:54–:55): Pull empty camps at :54–:55; subtract −1s per prior stack already occupying the camp.',
        'Lane Equilibrium Pulls: Small Camp at :17–:18 or :47–:48; Safe-Lane Hard Side-Pull at :15 or :45.',
        '+30% Stacker Bonus: Stack creators automatically receive +30% bonus gold globally when allies clear stacked camps.'
      ]
    };
  }

  if (tool.id === 'dota2-comeback-gold-calculator') {
    return {
      title: 'Dota 2 Comeback Gold Mechanics: Team Net Worth Deficit, Streak Bounties & Rubberband Swings',
      summary: 'Break down how Dota 2 converts net-worth deficits and enemy kill streaks into massive gold and XP comeback spikes.',
      paragraphs: [
        'Dota 2 matches regularly flip around a single smoke gank because hero kill bounties combine three independent payouts: Base Kill Gold (125 + 8 × Victim Level), Kill Streak Termination Gold, and AoE Comeback Gold. Even before considering team net worth, shutting down a hero on an Unstoppable (6) to Beyond Godlike (10+) streak awards hundreds of immediate unreliable gold strictly to the hero dealing the killing blow.',
        'The largest rubberband driver is the Team Net Worth Differential. Whenever your team trails the enemy squad in combined gold, killing an enemy triggers an AoE Comeback Pool shared among every allied hero inside a 1,500-unit radius. That pool scales sharply with three multipliers: the percentage gap between Enemy and Allied Team Net Worth, the individual victim’s Net Worth, and their Net Worth Rank factor (1.2× for the richest Pos 1 core down to 0.8× for a Pos 5 support).',
        'Combining killer bounty, assist payouts, and the victim’s unreliable death gold loss (Victim Net Worth ÷ 40) shows the true economy swing of every pickoff. Trailing by 15,000g and catching a Level 22 core holding a Godlike streak can easily swing 1,800g–2,400g total net worth—often completing a crucial Blink Dagger or Black King Bar before Roshan spawns.'
      ],
      keyPoints: [
        'Zero Deficit, Zero Rubberband: Comeback AoE bonus only activates when your team trails in combined Net Worth.',
        'Streak Bounties Stay Flat: Shutting down Killing Spree (3) through Beyond Godlike (10+) streaks always pays the killer regardless of net worth.',
        'Rank 1 Targets Matter Most: Catching the richest enemy core multiplies comeback gold by 1.2× compared to 0.8× for killing a Pos 5 support.'
      ]
    };
  }

  if (tool.id === 'dota2-random-hero-generator') {
    return {
      title: 'Dota 2 Random Hero Selection: Filtered Roulette, 5-Stack Party Drafts & Macro Challenges',
      summary: 'Generate fair role-filtered random Dota 2 picks across Strength, Agility, Intelligence, and Universal pools with optional macro side quests.',
      paragraphs: [
        'Hitting the plain in-game Random button in ranked or unranked Dota 2 often creates awkward role clashes—such as pulling a Pos 1 hard carry when your team already locked two farming cores. Filtering your randomizer by Primary Attribute (Strength, Agility, Intelligence, or Universal), Lane Role (Carry, Mid, Offlane, or Support), and Attack Type keeps match variety exciting while protecting lane structure.',
        'For party queues and Discord 5-stacks, the dedicated Pos 1–5 Team Generator assigns five distinct heroes sequentially across Safe Carry, Mid, Offlane, Soft Support, and Hard Support with zero duplicates. One-click copy formats the full lineup cleanly for Steam party chat so everyone knows their lane and matchup priorities before the strategy countdown expires.',
        'Pairing rolled heroes with Chill, Spicy, or Chaos challenges turns casual matches into targeted skill practice. Chill and Spicy challenges emphasize winning fundamentals—such as hitting 65+ last hits by 10:00, stacking 6+ neutral camps, stealing 7:00 Wisdom Runes, or sweeping 6+ enemy Observer Wards—while Chaos dares add classic Cavern Crawl variety for unranked party nights.'
      ],
      keyPoints: [
        'Smart Pool Filters: Narrow heroes by Strength, Agility, Intelligence, Universal, Carry, Mid, Offlane, Support, and Melee/Ranged.',
        'Zero-Duplicate 5-Stack Builder: Drafts complete Pos 1 through Pos 5 lineups in a single click.',
        'Matchup Insights Included: Displays each rolled hero’s top counters and main weaknesses right alongside your challenge.'
      ]
    };
  }

  if (tool.id === 'dota2-hero-comparison') {
    return {
      title: 'Dota 2 Hero Stat Comparison: Level 1 Trades, Stat Gains & BAT Scaling Analysis',
      summary: 'Compare base health, armor, attack speed, BAT, attribute scaling, and role coverage between any two Dota 2 heroes from Level 1 to 30.',
      paragraphs: [
        'Winning a lane in Dota 2 starts before creeps even clash—by knowing whether your hero wins Level 1 right-click trades, armor exchanges, and mana efficiency. Comparing two heroes at Level 1 exposes decisive subtle edges: Juggernaut’s 1.4 Base Attack Time and 34 starting Agility produce noticeably higher base DPS than 1.7-BAT Agility carries, while Strength tanks like Centaur Warrunner start with huge raw HP pools offset by negative base armor.',
        'Scrubbing from Level 1 up through Levels 6, 12, 18, and 25 illustrates how attribute gains compound across a match. Heroes with +3.2 to +4.0 primary stat growth outscale flatter stat lines naturally, unlocking extra physical EHP through Agility armor (+1/6 armor per point) and higher Base Magic Resistance via Intelligence (+0.1% MR per point). Universal heroes convert every Strength, Agility, and Intelligence point simultaneously at +0.7 base damage each.',
        'Side-by-side stat inspection also informs starting item and mid-game build decisions. Pairing numeric comparisons of Armor, Max Mana, and Physical EHP with each hero’s playable roles and key weaknesses makes drafting, lane swaps, and item counter-building far clearer in both ranked Solo Queue and Captain’s Mode.'
      ],
      keyPoints: [
        'Base Attack Time (BAT) Advantage: 1.4–1.5 BAT heroes convert every bonus Attack Speed item into more attacks per second than 1.7–1.8 BAT heroes.',
        'Level 1–30 Growth Curves: Compare early laning armor/HP edges against Level 18–25 attribute scaling.',
        'Roles & Matchup Context: Shows Carry/Mid/Offlane/Support tags and core weaknesses directly beneath stat tables.'
      ]
    };
  }

  if (tool.id === 'roblox-thumbnail-resizer') {
    return {
      title: 'Roblox Creator Hub Experience Icon & Thumbnail Guidelines',
      summary: 'Square 512 × 512 px experience icons and 16:9 1920 × 1080 px thumbnails cropped locally with a live home grid preview.',
      paragraphs: [
        'According to Roblox Creator Hub documentation, an experience icon is square and should be 512 × 512 px (at least 512 × 512 px), while experience thumbnails use a 16:9 aspect ratio ideally at 1920 × 1080 px. Developers can showcase up to 10 images or videos per experience.',
        'Cropping directly in the browser lets you pan and zoom artwork interactively, preview how your tile reads inside a mock Roblox home discovery grid, and export lossless PNG or compact JPG files immediately.'
      ],
      keyPoints: [
        'Icon Size: Square 1:1 ratio, 512 × 512 px (at least 512 × 512 px).',
        'Thumbnail Size: 16:9 widescreen ratio, ideally 1920 × 1080 px (up to 10 images/videos per experience).',
        'Home Grid Mock & Local Export: Preview discovery card readability and export PNG or JPG in the browser.'
      ]
    };
  }

  if (tool.id === 'roblox-studs-converter') {
    return {
      title: 'Roblox Studio Units: 1 Stud = 0.28 Metres (28 cm) Scale Reference',
      summary: 'Two-way conversions across studs, metres, cm, feet, and inches plus studs/s ↔ km/h movement speeds.',
      paragraphs: [
        'Roblox Creator Hub defines the official Roblox unit conversion as 1 stud = 0.28 metres (28 centimetres), making 100 studs equal to 28 metres and 10 metres equal to 35.71 studs. Feet and inches chain directly through standard international metric conversions (0.3048 m/ft and 0.0254 m/in).',
        'For player and vehicle speed tuning, 1 m/s equals 3.57 studs/s (3.6 km/h). Remember that while the engine lets creators define their own scale, 0.28 m is Roblox\'s official conversion.'
      ],
      keyPoints: [
        'Official Scale: 1 stud = 0.28 metres (28 cm); 100 studs = 28 m; 10 m = 35.71 studs.',
        'Speed Conversion: Converts studs/s ↔ km/h and m/s using 1 m/s = 3.57 studs/s.',
        'Custom Engine Note: The engine lets creators define their own scale, but 0.28 m is Roblox\'s official conversion.'
      ]
    };
  }

  if (tool.id === 'roblox-brickcolor-picker') {
    return {
      title: 'Using All 208 Official Roblox BrickColors & RGB Conversion',
      summary: 'Complete Roblox Creator Hub 208-swatch BrickColor directory paired with nearest Euclidean RGB/Hex matching.',
      paragraphs: [
        'Roblox parts support legacy BrickColor indices alongside full 24-bit Color3 values. This tool embeds all 208 official BrickColors from the Creator Hub reference table — spanning classic 1–365 codes and expanded 1001–1032 codes such as Really black (1003, #111111) and Hot pink (1032, #FF00BF).',
        'Enter any Hex or R/G/B triplet to find the closest official BrickColor by Euclidean RGB color distance, inspect both colors side by side, and copy Name, Code, RGB, or ready-to-use BrickColor.new() Luau syntax.'
      ],
      keyPoints: [
        'Complete 208-Color Table: Unmodified Creator Hub BrickColor reference with Name, Code, RGB, and Hex.',
        'Nearest BrickColor Finder: Side-by-side comparison of your custom RGB/Hex input and closest official BrickColor.',
        'Instant Copy Formats: Searchable grid with Name, Code, RGB, and BrickColor.new() Luau copy buttons.'
      ]
    };
  }

  if (tool.id === 'ps99-mastery-calculator') {
    return {
      title: 'Pet Simulator 99 Mastery Scaling & Clan XP Multipliers',
      summary: 'Unlocking Mastery at Rebirth 4 opens 14 separate progression tracks, all powered by an identical 13,034,431 cumulative XP progression curve.',
      paragraphs: [
        'Mastery in Pet Simulator 99 unlocks immediately upon completing Rebirth 4. Rather than each track having an arbitrary leveling rate, every one of the 14 tracks—Eggs, Fishing, Potions, Enchants, Breakables, Gifts, Pets, Digging, Keys, Superior Mini Chests, Fusing, Fruit, Economy, and Boost Exchange—shares an identical cumulative XP curve.',
        'The curve requires 13,034,431 XP to reach Level 99. Key milestone thresholds are reached at Level 50 (101,333 XP), Level 75 (1,210,421 XP), Level 85 (3,258,594 XP), Level 92 (6,517,253 XP), Level 96 (9,684,577 XP), and Level 99 (13,034,431 XP). Leveling can be boosted by +10% by joining a Clan at Level 6 or higher, which increases all action XP and boosts standard Mastery XP Potions from 10,000 XP to 11,000 XP.',
        'For instant progression, an Ultra Mastery XP Potion can be consumed to instantly max out any single track to Level 99 with zero farming actions.'
      ],
      keyPoints: [
        'Universal 14-Track XP Parity: All 14 tracks follow the exact same 13,034,431 cumulative XP curve to Level 99.',
        'Clan Level 6+ Multiplier: Permanent +10% boost across all actions and boosts Mastery XP Potions to 11,000 XP.',
        'Game-Changing Perks: Unlocks free egg hatching, faster auto-hatch speeds, higher fishing yields, and pet crafting discounts.'
      ]
    };
  }

  if (tool.id === 'ps99-golden-rainbow-calculator') {
    return {
      title: 'Golden & Rainbow Pet Conversions and Mastery Ratios',
      summary: 'Upgrading normal pets to Gold and Rainbow variants at zero diamond cost, with Pets Mastery discounts at Lv 60, Lv 90, and Lv 99.',
      paragraphs: [
        'In Pet Simulator 99, the Golden Machine is located in Area 10 (Mine) and the Rainbow Machine is located in Area 31 (Desert Pyramids). Both machines are free (0 diamonds) to use. Baseline conversion requires 10 identical normal pets to produce 1 gold pet, and 10 identical gold pets to produce 1 rainbow pet (100 normal pets total from scratch).',
        'Levelling Pets Mastery introduces conversion discounts: Level 60 reduces the Golden Machine input by 1 (9 normal per gold), Level 90 reduces the Rainbow Machine input by 1 (9 gold per rainbow), and Level 99 reduces both machines by 2 (8 normal per gold, 8 gold per rainbow = 64 normal pets total per rainbow).',
        'Gold pets grant ≈ +13% power and Rainbow pets grant ≈ +27% power—note that the in-game tooltip saying 10x is WRONG. Shiny pets need shiny inputs and are not covered by this calculator.'
      ],
      keyPoints: [
        'Free Machine Access: Golden Machine (Area 10, Mine) and Rainbow Machine (Area 31, Desert Pyramids) cost 0 diamonds.',
        'Verified Power Boosts: Gold ≈ +13% power; Rainbow ≈ +27% power (in-game 10x tooltip is wrong).',
        'Pets Mastery 99 Efficiency: Drops normal pet requirements from 100 down to 64 per rainbow pet.'
      ]
    };
  }

  if (tool.id === 'roblox-limited-resale-split-calculator') {
    return {
      title: 'How the Community-Created Limited Resale 4-Way Split Works',
      summary: '50% Reseller / 10% Original Creator / 10% Seller-Affiliate / 30% Roblox split on eligible Limited resales (60% when original creator resells).',
      paragraphs: [
        'Resales of community-created Roblox Limited items follow a fixed four-way split distinct from original-sale marketplace splits or standard gamepass taxes. For every eligible resale, 50% goes to the reseller, 10% goes to the original creator, 10% goes to the seller-affiliate, and 30% goes to Roblox.',
        'If the original creator is reselling their own community Limited, they collect both the 50% reseller share and the 10% creator commission for a combined 60% kept. This resale split applies only where the original creator enabled reselling, the reseller holds an active Roblox Premium membership, and any holding period of up to 30 days after purchase has passed.'
      ],
      keyPoints: [
        'Fixed 4-Way Resale Split: 50% Reseller · 10% Original Creator · 10% Seller-Affiliate · 30% Roblox.',
        'Original Creator Self-Resale: Combines 50% reseller + 10% creator for 60% kept (e.g., 6,000 R$ on a 10,000 R$ resale).',
        'Eligibility Rules: Community Limited with reselling enabled, active Premium membership, and up to 30-day hold period.'
      ]
    };
  }

  if (tool.id === 'grow-a-garden-pet-age-weight-calculator') {
    return {
      title: 'How Grow a Garden Pet Weight Scales from Age 1 to 500',
      summary: 'Linear 1/11 hatch-weight scaling across Forward, Project, and Reverse modes with roughly ±2% wiki estimate tolerance.',
      paragraphs: [
        'In Roblox Grow a Garden, a pet gains 1/11 of its Age-1 (hatch) weight on each age level from Age 1 through Age 500. Forward mode solves target weight via W = (hatchWeight / 11) × (targetAge + 10), while Project mode scales directly from any current age and weight via W2 = currentWeight / (currentAge + 10) × (targetAge + 10).',
        'Reverse mode works backward from an already-leveled pet using hatchWeight = currentWeight × 11 / (currentAge + 10) so you can check a pet\'s original Age-1 weight before trading. Per the Grow a Garden Wiki, treat all values as an estimate with roughly ±2% error.'
      ],
      keyPoints: [
        'Exact Wiki Formula: Gains 1/11 of Age-1 hatch weight per age across Ages 1–500.',
        'Three Calculation Modes: Forward (hatch → target), Project (current → target), and Reverse (current → Age-1 hatch).',
        'Honest Estimate Tolerance: Roughly ±2% error vs in-game rounded pet weights per Grow a Garden Wiki.'
      ]
    };
  }

  if (tool.id === 'monopoly-go-dice-goal-calculator') {
    return {
      title: 'How the Pure-Math Monopoly GO Dice Goal Calculator Works',
      summary: 'User-entered Dice on Hand, Dice Goal, and Dice Earned Per Day with zero hard-coded prices or event data.',
      paragraphs: [
        'The Monopoly GO Dice Goal Calculator calculates your exact saving timeline strictly from the three numbers you enter: Dice on Hand, Dice Goal, and Dice Earned Per Day. Shortfall is computed as max(goal − onHand, 0), and days to goal is rounded up using ceil(shortfall / earnedPerDay).',
        'Whenever your current dice on hand meets or exceeds your dice goal, shortfall drops to 0, days equals 0, and the calculator states "Goal already met". No store prices, dice pack costs, or assumed event numbers are used anywhere.'
      ],
      keyPoints: [
        'Shortfall Formula: shortfall = max(goal - onHand, 0) ("Goal already met" when shortfall is 0).',
        'Whole Days to Goal: days = ceil(shortfall / earnedPerDay) plus estimated calendar date.',
        '100% User-Driven Math: Zero hard-coded pack prices, store rates, or event figures.'
      ]
    };
  }

  if (tool.id === 'esports-prize-pool-split-calculator') {
    return {
      title: 'How Tournament Prize Pool Splits, Org Cuts & Player Shares Work',
      summary: 'Editable placement percentages with gross payout, after-organization cut payout, and equal per-player split.',
      paragraphs: [
        'Every tournament placement row computes three numbers from your inputs: Gross Placement Payout = pool × %, After Org Cut = gross × (1 − orgCut%), and Per Player = afterOrg / teamSize. Changing team size updates individual player shares immediately across all rows.',
        'Default placement percentages (1st 50%, 2nd 25%, 3rd 15%, 4th 10%) are labeled as editable example defaults rather than real event figures. You can add or remove rows freely, and a non-blocking notice alerts you whenever total percentages do not equal 100%.'
      ],
      keyPoints: [
        'Three Payout Columns Per Row: Gross placement payout, after-org cut total, and equal per-player payout.',
        'Editable Example Defaults: 1st 50% / 2nd 25% / 3rd 15% / 4th 10% can be freely edited, added, or removed.',
        'Non-Blocking 100% Check: Warns clearly when placement shares do not sum to 100% without blocking math.'
      ]
    };
  }

  if (tool.id === 'pokemon-go-evolution-xp-planner') {
    return {
      title: 'How the Evolution Candy-Return Loop & 30-Minute Lucky Egg Work',
      summary: 'Flat 500 XP per evolution, 2× 30-minute Lucky Egg bonus, iterative candy returns, and optional transfer candy.',
      paragraphs: [
        'Every Pokémon evolution awards a flat 500 XP, and activating a Lucky Egg doubles all XP earned for 30 minutes (1,800 seconds). Because each evolution returns 1 candy immediately (and transferring the evolved Pokémon returns 1 more candy when enabled), total evolutions are evaluated iteratively one evolution at a time until either unevolved Pokémon reach 0 or remaining candy falls below the evolution cost.',
        'At 30 seconds per evolution, one 30-minute Lucky Egg fits floor(1800 / 30) = 60 evolutions, so Lucky Eggs needed equals ceil(evolutions / perSession). Combine with your active event XP multiplier to preview total session XP.'
      ],
      keyPoints: [
        'Verified Constants: 500 XP flat per evolution; Lucky Egg grants 2× XP for 30 minutes.',
        'Iterative Candy Loop: Returns +1 candy per evolution (plus +1 when transfer toggle is ON) until candy < cost.',
        'Session Capacity: Computes evolutions per 30-min egg (floor(1800 / seconds)) and total Lucky Eggs needed.'
      ]
    };
  }

  if (tool.id === 'wuwa-damage-calculator') {
    return {
      title: 'Wuthering Waves Damage Chain, DEF Modifier & Piecewise RES',
      summary: 'Community estimate — Kuro Games has not published an official damage formula. Results are approximations.',
      paragraphs: [
        'This calculator evaluates Non-Crit, Crit Hit, and Expected Average damage from manual stats using the community-documented formula chain: Total ATK × Skill% × (1 + DMG Bonus%) × (1 + Deepen%) × CRIT factor × DEF modifier × RES modifier. CRIT DMG uses the in-game stat convention where 250% means a critical hit deals 2.5× a non-crit hit.',
        'By default, Enemy DEF = 8 × EnemyLevel + 792 and DEF modifier = (800 + 8 × AttackerLevel) / ((800 + 8 × AttackerLevel) + EnemyDEF × (1 − DEF Ignore/100)), or you can enter a manual DEF-modifier override. Resistance scales piecewise across negative (< 0), standard (0 to < 0.8), and high-resistance (≥ 0.8) ranges.'
      ],
      keyPoints: [
        'Manual Inputs Only: Evaluates exact entered stats with zero character, weapon, or echo presets.',
        'Three Damage Results: Reports Non-Crit (1×), Crit Hit (× CRIT DMG/100), and Expected Average.',
        'DEF Override & Piecewise RES: Supports optional manual DEF modifier override alongside the level-based DEF formula.'
      ]
    };
  }

  if (tool.id === 'wuwa-convene-simulator') {
    return {
      title: 'Wuthering Waves Convene Rates, 80 Hard Pity & Soft Pity Estimate',
      summary: 'Comparing Featured Resonator Convene (50/50, 160 worst case) and Featured Weapon Convene (100% featured, 80 worst case) at 160 Astrite per pull.',
      paragraphs: [
        'Every Convene starts with a 0.8% base 5-star rate and a 6% base 4-star rate, guaranteeing a 4-star or better within every 10 pulls and filling the remainder with 3-star weapons. Hard pity guarantees a 5-star at pull 80. Because Kuro Games does not publish an official soft pity starting pull, this simulator explicitly models community-estimated soft pity as a linear climb beginning around pull 66 up to 100% at pull 80.',
        'Featured Resonator Convene (Radiant Tide) resolves 5-star drops on a 50/50 split—losing to a Standard 5-star guarantees your next 5-star on that banner family is Featured (worst-case 160 pulls). Featured Weapon Convene (Forging Tide) awards the featured 5-star weapon 100% of the time with no 50/50 (worst-case 80 pulls). Standard banners use Lustrous Tide, 1 convene equals 160 Astrite, and pity is tracked independently per banner mode.'
      ],
      keyPoints: [
        'Verified Base & Pity Caps: 0.8% 5★ base, 6% 4★ base (10-pull floor), 80 hard pity, 160 Astrite per convene.',
        'Soft Pity Labeled as Estimate: Estimated linear ramp from ~pull 66 to 100% at pull 80.',
        'Two Separate Banner Modes: Featured Resonator (50/50, 160 max) vs Featured Weapon (100% featured, 80 max) with independent pity.'
      ]
    };
  }

  if (tool.id === 'zzz-agent-damage-calculator') {
    return {
      title: 'How the Zenless Zone Zero Standard Damage Chain Works',
      summary: 'Direct / Standard DMG calculation using ATK, Skill%, DMG Bonus, CRIT, Level 1–60 DEF Factor, PEN, RES, DMG Taken, and Stunned Multiplier.',
      paragraphs: [
        'For direct / standard Agent hits in Zenless Zone Zero, final damage multiplies Base DMG (ATK × Skill%) by Total DMG Bonus, CRIT Multiplier, DEF Multiplier, RES Multiplier, DMG Taken Multiplier, and Stunned Multiplier. CRIT hits multiply by (1 + CRIT DMG) while expected average damage uses (1 + CRIT Rate × CRIT DMG).',
        'Enemy mitigation uses the Level 1–60 Level Factor table (50 at level 1 up to 794 at level 60) via LevelFactor / (max(EnemyDEF × (1 − PEN Ratio) − Flat PEN, 0) + LevelFactor). Enemy DEF stays a manual input (typically 36–60 at level 1 and scaling with the same curve as Level Factor).'
      ],
      keyPoints: [
        'Direct / Standard DMG Only: Manual stats with zero agent, W-Engine, Drive Disc presets, or Anomaly/Disorder math.',
        'Exact 1–60 Level Factor Table: Uses LevelFactor = 50 at Lv 1 through 794 at Lv 60.',
        'Full Mitigation Support: Models PEN Ratio %, Flat PEN, Enemy RES %, RES Reduction %, RES Ignore %, DMG Taken, and Stunned %.'
      ]
    };
  }

  if (tool.id === 'zzz-signal-search-simulator') {
    return {
      title: 'Zenless Zone Zero Signal Search Rates, Guarantees & Community Soft Pity Models',
      summary: 'Comparing Exclusive Channel (0.6% base, 90 hard pity, 50/50) and W-Engine Channel (1.0% base, 80 hard pity, 75/25) at 160 Polychrome per search.',
      paragraphs: [
        'Exclusive Channel features a 0.6% S-Rank base rate, 9.4% A-Rank base rate, 90-search hard pity, and a 50/50 featured split where losing guarantees your next S-Rank is featured (180 searches worst case). W-Engine Channel features a 1.0% S-Rank base rate, 80-search hard pity, and a 75/25 featured split where losing also activates a guarantee (160 searches worst case). Both channels guarantee an A-Rank or better within every 10 searches.',
        'Community model estimates place soft pity starting around search 74–75 (+6 pts/pull from 74) on Exclusive Channel and around search 64–65 (+7 pts/pull from 65) on W-Engine Channel—both are explicitly labeled as community model estimates. Each search costs 160 Polychrome (Encrypted Master Tapes for Exclusive/W-Engine; Master Tapes for Standard), with Exclusive boards sharing one pity counter and W-Engine Channel keeping its own.'
      ],
      keyPoints: [
        'Verified Channel Caps: Exclusive (0.6% S / 9.4% A, 90 pity, 50/50, 180 max) & W-Engine (1.0% S, 80 pity, 75/25, 160 max).',
        'Community Model Estimates Labeled: +6 pts/pull from search 74 (~74–75) and +7 pts/pull from search 65 (~64–65).',
        'Per-Channel-Family Pity & Currency: 160 Polychrome per search with separate Exclusive and W-Engine counters.'
      ]
    };
  }

  if (tool.id === 'osrs-skill-xp-calculator') {
    return {
      title: 'How the Old School RuneScape 1–99 XP Curve Works Across All 23 Skills',
      summary: 'Exact summation formula XP(L) = floor(1/4 × Σ(n=1 to L−1) floor(n + 300 × 2^(n/7))) up to 200,000,000 XP, paired with strictly user-entered XP/action and XP/hr.',
      paragraphs: [
        'All 23 skills in Old School RuneScape use the exact same cumulative 1–99 experience curve unchanged since 2001: Level 1 begins at 0 XP, Level 50 sits at 101,333 XP, Level 92 sits at 6,517,253 XP (halfway to mastery), and Level 99 reaches 13,034,431 XP, with a 200,000,000 XP cap per skill.',
        'Rather than embedding hardcoded training method rates that drift after game updates, this calculator accepts your own XP per action and XP per hour to compute exact remaining actions (XP remaining ÷ XP-per-action) and hours to target (XP remaining ÷ XP/hr).'
      ],
      keyPoints: [
        'All 23 Skills Identical: Attack through Hunter share one verbatim 1–99 XP table.',
        'Verified Anchors: L2 = 83, L10 = 1,154, L25 = 7,842, L30 = 13,363, L50 = 101,333, L70 = 737,627, L80 = 1,986,068, L92 = 6,517,253, L99 = 13,034,431.',
        'No Hardcoded Method Rates: Actions and hours depend strictly on your own XP/action and XP/hr inputs.'
      ]
    };
  }

  if (tool.id === 'osrs-combat-level-calculator') {
    return {
      title: 'How the Official OSRS Combat Level Formula & Cheapest-Path XP Work',
      summary: 'Combines Defence, Hitpoints, and floor(Prayer/2) with the highest of Melee, Ranged, or Magic, then evaluates next-level XP costs via the shared 1–99 XP curve.',
      paragraphs: [
        'Old School RuneScape calculates combat level by adding a shared Base value — 0.25 × (Defence + Hitpoints + floor(Prayer / 2)) — to whichever offensive style contributes the largest value among Melee (0.325 × (Attack + Strength)), Ranged (0.325 × (floor(Ranged / 2) + Ranged)), and Magic (0.325 × (floor(Magic / 2) + Magic)).',
        'Because integer combat level floors the sum, only crossing the next whole integer changes your displayed level (3–126). This tool inspects every single-skill upgrade path up to Level 99 and computes exact XP deltas using the shared OSRS 1–99 cumulative XP table.'
      ],
      keyPoints: [
        'Official Formula: Exact 0.25 base weights and 0.325 dominating style weights across Melee, Ranged, and Magic.',
        'Shared Prompt 1 XP Lookup: Next-level XP costs reuse the exact 1–99 cumulative XP table with zero duplicate curves.',
        'Single-Level & Cheapest Path: Highlights which +1 level advances combat next and ranks single-skill XP costs.'
      ]
    };
  }

  if (tool.id === 'osrs-max-hit-calculator') {
    return {
      title: 'OSRS Melee Effective Strength (+8 Convention) & Max Hit Scaling',
      summary: 'Step-by-step melee max hit pipeline from base Strength, potion boost, prayer floor, stance bonus, and gear Strength bonus.',
      paragraphs: [
        'This calculator strictly uses the +8 Effective Strength convention: first add the potion boost (+3 + floor(10%) for Strength potion, or +5 + floor(15%) for Super strength and Super combat), multiply by the prayer factor (1.05 to 1.23 for Piety) and floor, then add stance (+3 Aggressive, +1 Controlled, +0 Accurate/Defensive) plus 8.',
        'From Effective Strength E, Base Max Hit equals floor((E × (StrBonus + 64) + 320) / 640). Worked verification: 99 Strength, Super strength (118), Piety (145), Aggressive (+3) yields E = 156, and with +128 Strength bonus yields floor(30,272 / 640) = 47. Optional special-attack multipliers (e.g., 1.375) scale the base hit manually without any hardcoded weapon table.'
      ],
      keyPoints: [
        'Single Stated Convention: E = floor(boosted × prayer) + stance + 8 and MaxHit = floor((E × (StrBonus + 64) + 320) / 640).',
        'Worked Check Verified: 99 Str + Super str + Piety + Aggressive +128 Str bonus gives E = 156 and MaxHit = 47.',
        'Manual Gear & Special Multiplier: Zero hardcoded weapon database or GE prices.'
      ]
    };
  }

  if (tool.id === 'osrs-dps-calculator') {
    return {
      title: 'OSRS Unified Melee, Ranged & PvM Magic DPS and Accuracy Rolls',
      summary: 'Combines verified Melee, Ranged, and PvM Magic combat modules with shared Batch-1 Hit Chance, 0.6s ticks, and user-entered target stats.',
      paragraphs: [
        'Accuracy compares Attack Roll A against target Defence Roll D. When A > D, Hit Chance equals 1 − (D + 2) / (2 × (A + 1)); otherwise it equals A / (2 × (D + 1)). Melee and Ranged defend with (Defence + 9) × (DefenceBonus + 64), whereas PvM Magic ignores NPC Defence level and computes D = (NPC_Magic + 9) × (NPC_MagicDef + 64).',
        'Damage per second shares DPS = (HitChance × MaxHit) / (2 × 0.6 × SpeedTicks) across all three styles: Melee (Prompt 2 +8 module, e.g., 7.630 DPS), Ranged (Rigour split 1.23/1.20, Rapid weapon-class speed rules, e.g., D1 73.9% hit / 4.00 DPS), and Magic (5t spellbook, 4t Harmonised/Tridents, 5t Shadow, e.g., D2 28.6% hit / 1.38 DPS).'
      ],
      keyPoints: [
        'Worked Checks Verified: Melee 7.630 DPS (47 max), Ranged D1 4.00 DPS (26 max, 73.9%), Magic D2 1.38 DPS (29 max, 28.6%).',
        'Weapon-Class Rapid Guard: Crossbows default to base speed on Rapid unless the verified exception checkbox is enabled.',
        'Strictly User-Entered Targets: No hardcoded monster database, weapon database, or GE prices.'
      ]
    };
  }

  if (tool.id === 'osrs-prayer-calculator') {
    return {
      title: 'Verified OSRS Prayer Bone XP Rates, Altar Multipliers & Level 99 Benchmarks',
      summary: 'Connects verified bone base XP values and training method multipliers to the shared Prompt 1 1–99 XP curve without bundling GE prices.',
      paragraphs: [
        'Burying bones awards verified base XP ranging from 4.5 (Bones) and 15 (Big bones) up to 72 (Dragon / Wyvern bones), 125 (Dagannoth bones), 140 (Ourg bones), and 150 (Superior dragon bones, requiring Level 70 Prayer).',
        'Training methods scale base XP via Gilded Altar with both burners (3.5×), Chaos Altar (3.5× plus 50% bone-save for ~504 XP average per Dragon bone), Ectofuntus (4×), and the Teomat Libation Bowl (348 XP verified specifically for Dragon bones). Optional bone price entry stays hidden unless manually supplied.'
      ],
      keyPoints: [
        'Shared Prompt 1 XP Curve: Level 99 = 13,034,431 XP and Level 70 unlock = 737,627 XP.',
        'Verified Gilded Altar Checks: 51,724 Dragon bones (252 XP) or 24,828 Superior dragon bones (525 XP) from Level 1 to 99.',
        'No Embedded GE Prices: Optional price per bone is strictly user-entered and omitted by default.'
      ]
    };
  }

  if (tool.id === 'osrs-slayer-points-calculator') {
    return {
      title: 'How OSRS Slayer Streak Milestones & Diary Bonuses Work',
      summary: 'Applies exact master base points, the 4-task zero-point warmup, and largest-applicable milestone multipliers without task weights or monster lists.',
      paragraphs: [
        'In Old School RuneScape, the first 4 tasks of any Slayer streak award 0 points. Starting on task 5, each completion awards the chosen master base points (from Mazchna 6 up to Krystilia 25; Turael/Spria 0 always), while milestone tasks multiply base points by the largest applicable factor: ×5 (10th), ×15 (50th), ×25 (100th), ×35 (250th), or ×50 (1000th).',
        'Elite Kourend & Kebos boosts Konar from 18 to 20 base points, and Elite Western Provinces boosts Nieve/Steve from 12 to 15 base points. When Turael/Spria is selected with a positive target, targets are unreachable because base points remain 0 on all tasks.'
      ],
      keyPoints: [
        'Exact 8-Master Table: Turael/Spria 0, Mazchna 6, Vannaka 8, Chaeldar 10, Nieve/Steve 12/15, Duradel 15, Konar 18/20, Krystilia 25.',
        'Largest Milestone Only: 1000th ×50 > 250th ×35 > 100th ×25 > 50th ×15 > 10th ×5.',
        'Points & Streak Only: Zero task weights, monster lists, or Slayer XP assumptions.'
      ]
    };
  }

  if (tool.id === 'osrs-drop-rate-calculator') {
    return {
      title: 'Independent Geometric Drop Probability & Dry Streak Math',
      summary: 'Computes P(≥1 drop in N) = 1 − (1 − p)^N, P(dry) = (1 − p)^N, and expected kills 1/p strictly from user-entered 1-in-X rates.',
      paragraphs: [
        'Every kill with drop rate p = 1/X is an independent Bernoulli trial. Over N kills, the probability of zero drops (going dry) is (1 − p)^N, and the probability of receiving at least one drop is 1 − (1 − p)^N.',
        'Because drops are memoryless, expected additional kills from any kill count stays 1/p = X. At 1/512 over 512 kills, cumulative chance reaches 63.25% (~63.3%), with no hardcoded drop tables.'
      ],
      keyPoints: [
        'Exact Formulas: 1 − (1 − p)^N, (1 − p)^N, and 1/p.',
        'User-Entered 1-in-X Only: Zero hardcoded boss or monster drop tables.',
        'Verified 1/512 Check: 512 kills gives ~63.3% chance to have the drop.'
      ]
    };
  }

  if (tool.id === 'osrs-pet-chance-calculator') {
    return {
      title: 'OSRS Pet Roll Odds, Expected Actions & Dry Streak Probability',
      summary: 'Shares the exact geometric probability formulas framed around skilling actions and pet rolls with zero preset pet rate tables.',
      paragraphs: [
        'Pets follow independent roll probability p = 1/X per action or boss kill. After N completed actions, the chance of having unlocked the pet is 1 − (1 − p)^N and the dry chance is (1 − p)^N, with expected actions equal to 1/p.',
        'For example, at a user-entered 1/5,000 pet rate over 5,000 actions, cumulative pet chance is ~63.2% (36.78% dry). No preset pet rates or boss lists are embedded.'
      ],
      keyPoints: [
        'Separate Pet Framing: Actions/rolls done, next N actions, expected actions, and dry odds.',
        'Zero Preset Pet Tables: All 1-in-X denominators are strictly user-entered.',
        'Verified 1/5,000 Check: 5,000 actions yields ~63.2% pet chance.'
      ]
    };
  }

  if (tool.id === 'osrs-herblore-calculator') {
    return {
      title: 'OSRS Herblore Secondary-Step XP, Herb Cleaning Fractions & Batch-1 XP Math',
      summary: 'Evaluates 32 finished potions and 14 herb-cleaning methods against the shared Batch-1 1–99 XP curve without embedding GE prices.',
      paragraphs: [
        'Making unfinished potions from a clean herb and vial of water yields 0 XP; Herblore XP is awarded strictly when adding the secondary ingredient (such as Snape grass to Ranarr potion unf for 87.5 XP or White berries to Cadantine potion unf for 150 XP).',
        'Cleaning grimy herbs uses exact fractional XP values (Guam 2.5, Marrentill 3.75, Harralander 6.25, Irit 8.75, Kwuarm 11.25, Snapdragon 11.8, Lantadyme 13.1, Dwarf weed 13.75) rather than rounded display numbers. Stamina potions (102 XP across 4 dose-steps) and Sanfew serums (partial XP per secondary) are intentionally excluded from the single-action table.'
      ],
      keyPoints: [
        'Secondary-Only XP: Unfinished potions = 0 XP; XP counted only on secondary step.',
        'Exact Fractions & Ceil Counts: 10,000 ÷ 87.5 = 115 Prayer potions; Lv 66→81 = 11,311 Super defence.',
        'User-Entered Optional GP: Zero live or hardcoded GE prices.'
      ]
    };
  }

  if (tool.id === 'osrs-construction-calculator') {
    return {
      title: 'OSRS Construction Per-Plank XP, Nail Bending & Mahogany Homes Averages',
      summary: 'Models 16 verified Standard POH Furniture builds and 4 Mahogany Homes contract tiers against the Batch-1 1–99 XP curve without GE prices.',
      paragraphs: [
        'Base per-plank XP is 29 (Plank), 60 (Oak), 90 (Teak), and 140 (Mahogany), with Crude wooden chair awarding 58 XP for 2 planks. Regular plank builds require "at least" 2–8 nails and can bend nails (~2× assumed in Wiki totals), while Oak, Teak, and Mahogany builds require no nails. Mounted mythical cape (Lv 47, 370 XP) explicitly flags Dragon Slayer II completion, which itself requires 50 Construction.',
        'Mahogany Homes contract modes display average XP per contract (Beginner 865.01 / 9.7 planks, Novice 1,887.44 / 9.84 planks, Adept 3,275.58 / 11.5 planks, Expert 4,373.37 / 12.71 planks, plus 0.5 average steel bars), clearly labelled as contract averages rather than fixed XP.'
      ],
      keyPoints: [
        'Worked Checks: Lv 33→52 = 220 Oak larders (1,760 Oak planks); Lv 52→77 = 1,610 Mahogany tables (9,660 Mahogany planks).',
        'Verified Exceptions: Crude wooden chair = 58 XP; Mounted mythical cape requires DS2 (50 Construction).',
        'No GE Prices: Optional user-entered plank price only; MH values explicitly labelled as averages.'
      ]
    };
  }

  if (tool.id === 'osrs-runecrafting-calculator') {
    return {
      title: 'OSRS Runecrafting Essence-Used XP, Arceuus Blocks, Combo, ZMI & GOTR Mechanics',
      summary: 'Covers Standard altars, Daeyalt +50%, Arceuus dense blocks, 7 Combination runes, ZMI ×1.7 averages, GOTR mechanics, and 2×–10× thresholds.',
      paragraphs: [
        'Standard Runecrafting awards XP per essence used rather than per rune produced, so crafting multiple runes (up to 10× Air at 99 or 2× Nature at 91) never multiplies XP. Daeyalt essence applies +50% (×1.5) XP on Pure/Rune & ZMI altars, while Arceuus dense blocks grant 2.5 XP at the Dark Altar and chisel into 4 fragments (Blood = 97.7 XP/block, Soul = 121.3 XP/block).',
        'Combination runes award XP per rune created with a 50% base failure rate without a Binding necklace or Magic Imbue. ZMI / Ourania Altar grants 170% (×1.7) of normal XP of the random rune produced (level-band figures 9.39 / 13.47 / 15.35 are average, level-dependent). Guardians of the Rift (27 Runecraft + Temple of the Eye) grants a 45 × Runecraft level end-of-game bonus at ≥300 total energy.'
      ],
      keyPoints: [
        'Worked Checks: 10,000 ÷ 9 = 1,112 Nature essence; Lv 1→99 Air = 2,606,887 essence; GOTR Lv 50 bonus = 2,250 XP/game.',
        'Combo vs Standard: Combination runes award XP per rune created; standard runes award XP per essence used.',
        'ZMI & GOTR Rules: ZMI level-band rates are average, level-dependent; GOTR caps 1,000/type & 1,200 total energy.'
      ]
    };
  }

  if (tool.id === 'osrs-wintertodt-calculator') {
    return {
      title: 'OSRS Wintertodt Level-Scaled XP, Reward Cart Rolls & Phoenix Pet Math',
      summary: 'Models 50 Firemaking Wintertodt mechanics using verified point values, skill multipliers, Reward Cart roll math, and Pyromancer bonuses.',
      paragraphs: [
        'Wintertodt requires Level 50 Firemaking and at least 500 points in a round to qualify for rewards and the 100 × Firemaking level subdue XP. Each action awards fixed points (Light brazier 25, Feed root 10, Feed kindling 25, Fix brazier 25, Heal pyromancer 75, Cut/Fletch 0) and scales XP strictly by your current level in that skill (with Construction XP requiring POH ownership).',
        'Reward Cart rolls follow the 500 = 2 rolls formula (+1 guaranteed roll per extra 500 points, plus a 1% chance of an extra roll per 5 leftover points). Unverified maximum-roll caps (26 vs 28 conflict), the single-source 8,000 storage cap, and whether the +2.5% Pyromancer outfit boosts the 100× subdue XP are intentionally left unasserted.'
      ],
      keyPoints: [
        'Worked Checks: FM 50 roots = 12,800 XP (2 rolls + 5%); FM 99 kindling = 25,542 XP (3 rolls + 5%).',
        'Phoenix Pet: 1/5,000 per Reward Cart roll (~0.039996% per 2-roll minimum game).',
        'Zero Loot Prices & No Unverified Caps: Excludes crate GP values and 26/28 or 8,000 caps.'
      ]
    };
  }

  if (tool.id === 'osrs-raid-purple-chance-calculator') {
    return {
      title: 'OSRS Raid Purple Chest Mechanics Across ToA, CoX & ToB (Chance Only)',
      summary: 'Exact probability and unique-split models for Tombs of Amascut, Chambers of Xeric, and Theatre of Blood without GE item values.',
      paragraphs: [
        'Tombs of Amascut scales effective Raid Level above 310 (310 + (RL−310)/3 up to 430, then 350 + (RL−430)/6) and computes Team Purple % = Post-Subtraction Points ÷ (10,500 − 20 × ScaledRL), capped at 55% with one unique maximum per raid. Unique split tables interpolate every 5 levels between verified anchors at 150–300, 350, 400, 450, and 500.',
        'Chambers of Xeric grants 1% per 8,676 team points (not 8,675), capped at 65.7% per 570,000-point block up to 6 rolls, with Normal Mode weights (/60) verified post–12 Aug 2026 change and CM (/56) flagged as partially verified. Theatre of Blood scales deathless Normal (1/9.1) and Hard Mode (1/7.7) rates by team score using the calculator-model −4/death and −3/skipped-room deductions.'
      ],
      keyPoints: [
        'Worked Checks: ToA RL 300 20k = 4.44%; ToA RL 400 37k = 10.00%; CoX 30k = 3.46%.',
        'CoX Aug 2026 Note: Verify live Wiki Ancient chest page; Normal /60 verified, CM /56 single-sourced.',
        'ToB Calculator Model Flag: −4 death and −3 skip deductions explicitly labelled as calculator model.'
      ]
    };
  }

  if (tool.id === 'osrs-ranged-max-hit-calculator') {
    return {
      title: 'OSRS Ranged Max Hit, Rigour Split Multipliers, Void & Multiplicative Gear',
      summary: 'Computes EffStr, Base Max Hit, Slayer/Salve, DHCB, Crystal armour, Twisted bow scaling, and Ranged Attack vs Target Defence rolls.',
      paragraphs: [
        'Effective Ranged Strength follows EffStr = floor((floor((Ranged + Boost) × PrayerStr) + Style + 8) × VoidMod), where Rigour uses split multipliers (×1.23 Strength, ×1.20 Attack) and Void (×1.10 regular, ×1.125 elite) multiplies only inside EffStr/EffAtt—never twice on final Max Hit.',
        'Base Max Hit floor(0.5 + EffStr × (EquipRangedStr + 64) / 640) then scales by mutually exclusive Slayer helm (i) / Salve (i)/(ei) and stackable DHCB (×1.30/×1.25), Crystal armour pieces (up to +15%/+30%), or Twisted bow scaling (capped at M = 250 outside CoX, 350 inside). Worked R1 check: 99 Ranged, Ranging potion, Rigour, Accurate, +49 Str gives EffStr = 148 and Max Hit = 26.'
      ],
      keyPoints: [
        'Worked Check R1: 99 Ranged + Ranging pot + Rigour + Accurate +49 Str = EffStr 148, Max Hit 26.',
        'Ammo Caution: Never double-count an ammo slot for thrown weapons, chinchompas, or blowpipe darts.',
        'No Ranged Forgotten Brew: Forgotten brew is Magic-only and excluded from Ranged potions.'
      ]
    };
  }

  if (tool.id === 'osrs-magic-max-hit-calculator') {
    return {
      title: 'OSRS Magic Max Hit, Powered Staves, Tumeken’s Shadow & PvM Accuracy Rolls',
      summary: 'Evaluates Standard/Ancient spells, visible-level powered staves, Tumeken’s Shadow scaling, Tome of fire pre-step, and PvM NPC Magic Defence rolls.',
      paragraphs: [
        'Magic Max Hit multiplies Base Max Hit by (1 + TotalMagicDamagePct / 100) and floors to an integer. Powered staves compute base max hit directly from visible Magic level: Trident of the seas floor(L/3)−5 (28 @ 99), Swamp floor(L/3)−2 (31 @ 99 → 34 @ +10%), Sanguinesti floor(L/3) (33 @ 99), and Tumeken’s shadow floor(L/3)+1 (34 @ 99, multiplying worn equipment Magic Atk & Dmg% by ×3 outside ToA or ×4 in ToA, capped at 100%).',
        'Source-conflict items—Occult necklace (5% vs 10%), Elite Void Mage damage (2.5% vs 5%), and Salve (ei) magic accuracy (×1.15 vs ×1.20)—are intentionally excluded as presets in favor of a custom verified gear % field, while Tome of fire (+50% on fire spells) applies as a flagged pre-multiplier step. PvM accuracy roll D = (NPC_Magic + 9) × (NPC_MagicDef + 64) ignores NPC Defence level.'
      ],
      keyPoints: [
        'Worked Checks M1 & M2: Fire Surge (24) +23% = 29; Swamp Trident @ 99 (31) +10% = 34.',
        'PvM Only Rolls: NPC Defence level is irrelevant vs Magic; only NPC Magic & Magic Defence bonus apply.',
        'Explicit Exclusions: Occult necklace, Elite Void Mage %, and Salve (ei) magic accuracy are not hardcoded.'
      ]
    };
  }

  if (tool.id === 'osrs-dps-comparison') {
    return {
      title: 'OSRS Fair Side-by-Side DPS & TTK Comparison Architecture',
      summary: 'Evaluates any pair of Melee, Ranged, or PvM Magic setups against shared target stats, conditions, and ΔTTK metrics.',
      paragraphs: [
        'Each loadout slot independently runs the verified Melee, Ranged, or PvM Magic pipeline so players can directly compare a Ranged setup against a Magic setup or two variations within the same style. Melee and Ranged roll against Target Defence and their respective defence bonuses, while PvM Magic rolls against Target Magic Level and Magic Defence bonus.',
        'Target-specific conditions—Slayer task, Undead (Salve), Dragon (DHCB), CoX (Twisted bow 350 cap), ToA (Tumeken’s shadow ×4), and Target Magic Level—live in a single shared panel so neither loadout gains unfair hidden assumptions.'
      ],
      keyPoints: [
        'Worked Check: 4.00 DPS vs 1.38 DPS on 1,000 HP = 250.0s vs 724.6s (+189.9% DPS, 474.6s saved).',
        'Cross-Style Support: Compare Melee vs Ranged vs Magic using style-appropriate defence rolls.',
        'Shared Target Conditions: Slayer, Salve, Dragon, CoX, and ToA toggles apply equally to both slots.'
      ]
    };
  }

  if (tool.id === 'osrs-ge-tax-calculator') {
    return {
      title: 'OSRS 2% Grand Exchange Tax, 5M Cap, Per-Item Floor & Exempt Items',
      summary: 'Implements the 29 May 2025 2% seller-paid tax rules, whole-gp per-item flooring, 5,000,000 gp cap, flip ROI, and exempt item categories.',
      paragraphs: [
        'Introduced on 9 December 2021 at 1% and raised to 2% on 29 May 2025, the Grand Exchange convenience tax is paid strictly by the seller upon sale completion and equals min(floor(Sell Price × 0.02), 5,000,000) per item. Buyers and cancelled/aborted offers pay 0 tax, and stack trades floor tax per item before multiplying by quantity.',
        'Because tax is floored to whole gp per item, sales below 50 gp pay 0 tax (floor(49 × 0.02) = 0, while 50 gp and 99 gp pay 1 gp); the "<100 gp exempt" rumour in older guides is incorrect. Exempt categories (Old School bonds, 13 low-level foods, energy potions, mind runes, bronze/iron/steel arrows & darts, teleport tablets, full-charge games necklace(8)/ring of dueling(8), and basic tools) pay 0 gp tax at any price.'
      ],
      keyPoints: [
        'Worked Checks: 10M → 200k tax; 300M → 5M cap; 99 gp → 1 gp tax; 49 gp → 0 gp floor artefact.',
        'Per-Item Flooring: Tax is floored per unit before multiplying by stack quantity.',
        'Zero Hardcoded GE Prices: All buy, sell, and quantity figures are user-entered.'
      ]
    };
  }

  if (tool.id === 'osrs-drop-simulator') {
    return {
      title: 'OSRS Inverse-CDF Monte Carlo Drop Simulation & Analytic Cross-Checks',
      summary: 'Simulates 1,000 to 100,000 geometric grinds in O(1) per run while pairing every simulated estimate against Batch-1 exact probability formulas.',
      paragraphs: [
        'Instead of simulating slow per-kill coin flips, each Monte Carlo trial draws exact kills-to-first-drop directly from the geometric distribution using inverse-CDF sampling: kills = floor(ln(1 − U) / ln(1 − p)) + 1 with p = 1/X. This runs 100,000 full drop grinds instantaneously in the browser.',
        'Every simulated summary—mean, median, 10th/25th/75th/90th/95th percentiles, and 7 expected-multiple histogram buckets (≤0.5× to >5× expected)—is explicitly labelled as a simulation estimate and displayed alongside exact closed-form Batch-1 math (expected 1/p, exact median ceil(ln(0.5)/ln(1−p)), and dry streak probabilities (1 − p)^N).'
      ],
      keyPoints: [
        'Worked Checks: 1/512 exact median = 355 kills (63.25% by 512); 1/5,000 dry@10k = 13.53%; 1/100 >5× = 0.66%.',
        'Honest Labelling: Every stochastic output is clearly marked "simulated estimate (N runs)".',
        'No Preset Drop Table: Uses strictly user-entered 1-in-X rates in Batch 2.'
      ]
    };
  }

  if (tool.id === 'osrs-quest-requirements-checker') {
    return {
      title: 'OSRS Quest Requirements Architecture, Unboostable Flags & Prerequisite Trees',
      summary: 'Evaluates player levels across all 24 skills against the verified 192 quests / 357 QP catalog with recursive prerequisite dependency tracking.',
      paragraphs: [
        'Old School RuneScape features 192 main quests awarding 357 total Quest Points (25 Free-to-Play quests with 47 QP, and 167 Members quests with 310 QP). Ten miniquests (such as Architectural Alliance, Enter the Abyss, and Barbarian Firemaking) are maintained strictly as a separate group per task rules and do not inflate main quest counts.',
        'Landmark Grandmaster quests enforce strict unboostable skill thresholds: Song of the Elves (70 Agility, Construction, Farming, Herblore, Hunter, Mining, Smithing, Woodcutting), Dragon Slayer II (75 Magic, 70 Smithing, 68 Mining, 62 Crafting, 60 Agility/Thieving, 50 Construction/HP), Desert Treasure II (60–75 skills), and While Guthix Sleeps. The checker evaluates both direct and recursive transitive prerequisite trees to map your complete Quest Cape journey.'
      ],
      keyPoints: [
        'Authoritative Integrity: 192 quests (25 F2P + 167 members) summing to 357 QP (47 F2P + 310 members).',
        'All 24 Skills Supported: Includes Sailing requirements (e.g. Crab Quest, Current Affairs, Fallen From Grace, The Graveyard) and all combat/special gates.',
        'Unboostable Enforcement: Accurately blocks boost shortcuts on verified unboostable Grandmaster and Master quest requirements.'
      ]
    };
  }

  if (tool.id === 'osrs-farming-planner') {
    return {
      title: 'OSRS Farming Run Planner, Yield Mathematics & Patch Counts',
      summary: 'Models verified herb harvest lives, chance-to-save scaling, regular tree & fruit tree XP across up to 10 herb / 7 tree patches.',
      paragraphs: [
        'Herb harvest mechanics start with 3 base lives and add +1 (Compost), +2 (Supercompost), or +3 (Ultracompost) for up to 6 guaranteed harvest lives. On each pick, a chance-to-save roll interpolates linearly from crop-specific CTSlow at Farming 1 to CTShigh = 80 at Level 99. Equipping Magic secateurs multiplies save chance by 1.10 (not a flat +10% yield), Farming cape adds ×1.05 for herbs, and Attas anima plants add ×1.05.',
        'Regular tree patches award verified plant and check-health XP from Oak (481.3 XP) to Magic (13,913.8 XP) across 7 patches (including the Varlamore Nemus Retreat patch). Fruit trees award planting, check-health, and 6 fruit harvests across 7 patches up to Dragonfruit (17,895 XP total).'
      ],
      keyPoints: [
        'Ultracompost Guarantee: 6 lives guaranteed minimum yield per patch (678.5 XP minimum for Snapdragon).',
        'Realistic Estimates: Benchmark ranarr yield of ≈8.6 herbs/patch at 99 with ultra + secateurs is labeled as an estimate before disease losses.',
        'Current Patch Counts: Models 10 herb patches (9 classic + 1 Varlamore patch), 7 regular tree patches, and 7 fruit tree patches.'
      ]
    };
  }

  if (tool.id === 'osrs-farming-tick-timer') {
    return {
      title: 'OSRS Growth Tick Windows & Player Offset Calibration',
      summary: 'Computes minimum grow times across 8 crop categories based on global tick intervals and personal player offsets.',
      paragraphs: [
        'Growth ticks in Old School RuneScape resolve on global server cycles ranging from 5 minutes (flowers) and 20 minutes (herbs) to 40 minutes (trees) and 160 minutes (fruit trees). However, every player has a persistent offset of up to ~30 minutes that shifts when their personal growth window advances.',
        'Because planting time alone cannot guarantee the exact second a crop finishes, this timer models the verified growth stages multiplied by tick intervals to output the honest earliest ready (minimum grow time) and latest safe window.'
      ],
      keyPoints: [
        'Verified Growth Times: Herbs 80 min (4 × 20m), Magic tree 8h (12 × 40m), Fruit trees 16h (6 × 160m).',
        'Oak & Willow Resolved: Uses current Wiki Seeds post-planting growth ticks (Oak 2h 40m, Willow 4h).',
        'Live Multi-Crop Timers: Saves active patch timers to local browser storage with real-time countdown progress.'
      ]
    };
  }

  if (tool.id === 'osrs-birdhouse-calculator') {
    return {
      title: 'OSRS Fossil Island Birdhouse Runs & Post-19-Aug-2026 Hunter XP',
      summary: 'Accurately calculates Hunter & Crafting XP, supply consumption, and average 50-minute fill spacing under current rebalanced rates.',
      paragraphs: [
        'Following the 19 August 2026 Hunter rebalance, birdhouse Hunter XP rates were officially updated (Regular 112 XP/house, Oak 168, Willow 224, Teak 280, Maple 369, Mahogany 480, Yew 612, Magic 969, and Redwood 1,200 XP/house). Pre-change sources listing 280 XP for Regular birdhouses are outdated.',
        'All 4 birdhouse spots reside on Fossil Island. Dismantling a full birdhouse returns the clockwork to your inventory, meaning exactly 4 clockworks are permanently reused with 0 net consumption. Birds arrive randomly averaging 1 every 5 minutes up to 10 birds per house (≈50 minutes average fill time).'
      ],
      keyPoints: [
        'Post-19-Aug-2026 Rebalance: Magic run yields 3,876 Hunter / 200 Crafting XP; 6 Redwood runs/day yield 28,800 XP/day.',
        'Zero Net Clockworks: 4 permanent clockworks are returned upon dismantle and never consumed.',
        'Average Fill Spacing: 50 minutes is an average fill duration based on random bird arrival rolls, not a guaranteed timer.'
      ]
    };
  }

  if (tool.id === 'bg3-character-build-planner') {
    return {
      title: 'Baldur\'s Gate 3 Patch 8 Point Buy, Fixed HP & Spell DC Mechanics',
      summary: 'Exact 27-point ability allocation, +2/+1 bonuses, 12-class Level 1–12 fixed Hit Point progression, and spellcasting DC/attack scaling.',
      paragraphs: [
        'Every character begins with six abilities at 8 and 27 points to raise base scores up to 15 (costing 1 point per step from 9–13 and 2 points per step for 14 and 15). Separate +2 and +1 bonuses push your highest starting score to 17 before computing ability modifiers via floor((score − 10) / 2).',
        'Hit Points follow Baldur\'s Gate 3 fixed averages with no random rolls: your Level 1 Starting Class grants its full Hit Die (12, 10, 8, or 6) plus CON modifier, while every subsequent level up to 12 adds +7, +6, +5, or +4 plus CON modifier. Proficiency bonus scales at total levels 1–4 (+2), 5–8 (+3), and 9–12 (+4) to drive Spell Save DC and Spell Attack Bonus.'
      ],
      keyPoints: [
        'Frozen Patch 8 Rules: Scoped strictly to 27-point ability buy, 12-class Level 1–12 fixed HP, Proficiency, and Spell DC/Attack.',
        'Starting Class Priority: Level 1 class choice determines your full starting Hit Die HP.',
        'All 10 Casting Traditions: Includes Wizard/EK/AT (INT), Cleric/Druid/Ranger (WIS), and Sorcerer/Warlock/Bard/Paladin (CHA).'
      ]
    };
  }

  if (tool.id === 'enshrouded-skill-point-budget-calculator') {
    return {
      title: 'How Enshrouded\'s 212 Skill Point Budget & Flame Altar Respecs Work',
      summary: 'Three-source skill point breakdown across Character Level (1–50), Shroud Roots (0–60), and Elixir Wells (0–18) with Rune respec math.',
      paragraphs: [
        'Skill points in Enshrouded come from three permanent progression sources capped at 212 points: 2 points per level above Level 1 (up to 98 at Level 50), 1 point per cleared Shroud Root (up to 60), and 3 points per cleared Elixir Well (up to 54 across 18 wells).',
        'Tracking unspent and still-earnable points prevents dead-end tree paths while leveling. Whenever you want to rebuild, respecs happen at a Flame Altar and cost exactly 1 Rune per spent skill point.'
      ],
      keyPoints: [
        '212 Total Cap: 98 from Level 50 + 60 from Shroud Roots + 54 from Elixir Wells.',
        '3 Points per Elixir Well: Fastest high-yield source of additional skill points in Embervale.',
        'Flame Altar Respec Cost: Always 1 Rune multiplied by your currently spent skill points.'
      ]
    };
  }

  if (tool.id === 'lethal-company-next-quota-predictor') {
    return {
      title: 'How Lethal Company Quota Scaling & Planning Ranges Work',
      summary: 'Quota curve progression using floor(currentQuota + 100 × (1 + (quotaNumber − 1)² / 16) × RNG) across Baseline, Low, and High bounds.',
      paragraphs: [
        'Every time your crew finishes a 3-day profit cycle, the next Company quota adds 100 × (1 + (quotaNumber − 1)² / 16) × RNG, floored to an integer. Because the quadratic steepness term scales with the number of quotas completed, targets accelerate steeply after Quota #3.',
        'In game the increase is randomised by a curve of roughly ±50% and ship furniture luck can nudge it, so the 0.5–1.5 range is a planning range, not a guarantee. Projecting Baseline alongside Low and High steps helps crews gauge when to push high-tier paid moons.'
      ],
      keyPoints: [
        'Exact Quota Curve: floor(currentQuota + 100 × (1 + (quotaNumber − 1)² / 16) × RNG).',
        'Step-by-Step Baseline Carryover: Baseline (×1.0) feeds subsequent steps while Low (×0.5) and High (×1.5) show single-step spread.',
        'Planning Range Disclaimer: Randomised ±50% curve plus ship furniture luck means results are a planning range.'
      ]
    };
  }

  if (tool.id === 'starfield-outpost-manufacturing-calculator') {
    return {
      title: 'Recursive Tier 1–4 Manufacturing Chains & Container Mass Math',
      summary: 'Exact bill of materials expansion across 30 manufactured components and 38 raw resources with 300-mass container calculations.',
      paragraphs: [
        'Tier 3 and Tier 4 Starfield industrial components require multi-stage fabricators that consume Tier 1 and Tier 2 sub-components. This tool recursively expands every selected manufactured output down to raw extractables while listing every intermediate component required along the chain.',
        'Each raw resource multiplies its total unit count by its verified unit mass and divides by Starfield\'s 300-mass container limit (rounded up with ceil) so you know exact cargo and solid/liquid/gas storage requirements.'
      ],
      keyPoints: [
        '30 Manufactured Components: Covers all Tier 1 through Tier 4 recipes with zero outpost building/module clutter.',
        '38 Verified Raw Resources: Uses exact unit masses from 0.5 (Aluminum, Lithium) up to 2.5 (Vytinium).',
        '300-Mass Container Rule: Containers per raw = ceil(totalRawMass / 300).'
      ]
    };
  }

  if (tool.id === 'blox-fruits-title-tracker') {
    return {
      title: 'Blox Fruits Chat Titles, Specialist Locations & Obtainment Mechanics',
      summary: 'Complete guide to equipping chat titles, Titles Specialist locations in Second Sea and Third Sea, and obtainment rules.',
      paragraphs: [
        'Titles in Blox Fruits show next to the player\'s name in Roblox chat. Equip or switch titles via the Titles Specialist NPC: in the Second Sea at the Cafe basement, and in the Third Sea at the Mansion on the right side inside the front door.',
        'Titles are obtainable ONLY in the Second Sea and Third Sea. A requirement finished in the First Sea grants nothing and must be done again later. The only exceptions are "Class S" (First Sea, Advanced Combat) and "I Was There" (one-off Sea 1 Rework event title).',
        'Unobtainable titles such as #040 Thunder God (Rumble awakening, removed when Update 27 removed Rumble raids) are clearly marked, and Creator/staff titles are tagged as Special because they require defeating a creator while they have title drops enabled.'
      ],
      keyPoints: [
        'Titles Specialist Locations: Second Sea — Cafe basement; Third Sea — Mansion, right side inside the front door.',
        'Second & Third Sea Rule: First Sea requirements grant nothing (exceptions: Class S and I Was There).',
        'Dynamic Count & Browser Save: Shows the exact count of titles loaded in data and saves ticks to localStorage.'
      ]
    };
  }

  if (tool.id === 'gta-online-nightclub-profit-calculator') {
    return {
      title: 'GTA Online Nightclub Warehouse Mechanics (Title Update 1.73)',
      summary: 'Active-session technician accrual across 7 goods types, 1–5 storage floors, Equipment Upgrade doubling, and Tony\'s $100,000 cap.',
      paragraphs: [
        'In GTA Online (Title Update 1.73), the Nightclub Warehouse accrues stock only while you are in an active online session. Up to 5 technicians can be assigned across 7 available goods types, provided you own the matching source business for each type: MC Cocaine Lockup (South American Imports), MC Meth Lab (Pharmaceutical Research), MC Counterfeit Cash Factory (Cash Creation), CEO Special Cargo / Hangar (Cargo and Shipments), Bunker (Sporting Goods), MC Weed Farm (Organic Produce), and MC Document Forgery Office (Printing & Copying).',
        'Purchasing the Equipment Upgrade doubles production speed across every goods type. Because warehouse capacity scales linearly across 1–5 storage floors, all 7 goods types filled across 5 floors hold 360 crates worth $1,931,500 gross ($1,831,500 net after Tony\'s 10% cut capped at $100,000). Assigning the top 5 types with the Equipment Upgrade generates $50,496 of stock per active hour. All figures use standard repeat-run values and do NOT include weekly event bonuses or discounts.'
      ],
      keyPoints: [
        'Active Session Only: Goods only produce while the player is in an active GTA Online session.',
        'Max 5 Technicians / 7 Types: Only goods with an owned source business can be assigned.',
        'Standard Values Only: Uses standard repeat-run rates; excludes weekly event bonuses or discounts.'
      ]
    };
  }

  if (tool.id === 'gta-online-acid-lab-profit-calculator') {
    return {
      title: 'GTA Online Acid Lab Mechanics & Upgrade Breakpoints (Title Update 1.73)',
      summary: 'Comparing standard vs Equipment Upgrade output, +5% named product bonus, bought vs stolen supplies, and the 80-unit daily boost.',
      paragraphs: [
        'After completing the free First Dose missions, installing the Acid Lab costs $750,000, and completing 10 Fooligan Jobs unlocks the $250,000 Equipment Upgrade. The lab holds up to 160 units of Acid, and production only ticks while online.',
        'Upgrading transforms Acid Lab profitability: unit value climbs from $1,485 ($1,559 named) to $2,095 ($2,199 named), production time drops from 135 seconds to 90 seconds per unit, and supply consumption drops from 2 supply units to 1 supply unit per product unit. Bought supplies cost $600 per supply unit while stolen supplies cost $0. Once per day, activating the production boost at the chemical table halves production time until 80 units are made. All calculations use standard repeat-run values and do NOT include weekly event bonuses or discounts.'
      ],
      keyPoints: [
        'Unlock Costs: $750,000 lab installation after First Dose missions; $250,000 Equipment Upgrade unlocked at 10 Fooligan Jobs.',
        'Named Product (+5%): Increases unit value to $1,559 (standard) or $2,199 (upgraded).',
        'Standard Values Only: Uses standard repeat-run rates; excludes weekly event bonuses or discounts.'
      ]
    };
  }

  if (tool.id === 'gta-online-cayo-perico-payout-calculator') {
    return {
      title: 'Cayo Perico Payout, Bag Space & Fee Rules (Title Update 1.73)',
      summary: 'Updated Title Update 1.73 target values, repeat-run secondary bonuses, bag capacity limits, 12% combined fees, and Elite Challenge.',
      paragraphs: [
        'In GTA Online Title Update 1.73, repeat Cayo Perico Heist runs pay $400,000/$440,000 for Sinsimito Tequila, $560,000/$616,000 for Ruby Necklace, $616,000/$677,600 for Bearer Bonds, $910,000/$1,001,000 for Pink Diamond, and $1,900,000/$2,090,000 for Panther Statue (events only). On repeat runs, secondary loot total receives a target-based boost: +20% with Sinsimito Tequila, +10% with Ruby Necklace, +5% with Bearer Bonds, and +0% with Pink Diamond or Panther Statue.',
        'Because each full secondary loot stack varies in a range in-game, this calculator uses documented average values per full stack (Cash $72,900 at 25% bag, Weed $119,475 at 37.5% bag, Cocaine $180,225 at 50% bag, Artwork $151,875 at 50% bag, Gold $297,750 at 66.7% bag). Office safe cash ($18,000–$99,000) takes 0% bag space. Repeat runs deduct a 10% fencing fee and 2% Pavel cut (each floored on gross) plus the $100,000 setup fee from the host only, whereas First Run mode locks Madrazo Files ($1,100,000) with zero fees, zero setup fee, and no secondary bonus. All payout estimates use standard repeat-run values and do NOT include weekly event bonuses or discounts.'
      ],
      keyPoints: [
        'Bag Limit Check: Crew total bag capacity is players × 100%; office safe takes 0% bag space.',
        'Repeat-Run Fees: 10% fencing fee + 2% Pavel cut (both floored on gross), plus $100,000 host setup fee.',
        'Standard Values Only: Uses standard repeat-run values; excludes weekly event bonuses or discounts.'
      ]
    };
  }

  if (tool.id === 'gta-online-heist-split-calculator') {
    return {
      title: 'GTA Online Heist Split Mechanics: NPC Cuts, Rounding & Setup Costs',
      summary: 'Supporting Original Heists, Doomsday Heist Acts I–III, Diamond Casino Heist crew cuts, and Custom splits.',
      paragraphs: [
        'Different GTA Online heists apply deductions differently before players split the remaining net take. Original Heists (The Fleeca Job, The Prison Break, The Humane Labs Raid, Series A Funding, and The Pacific Standard Job) and Doomsday Heist (Acts I–III) have no percentage NPC deductions, whereas Diamond Casino Heist deducts Lester (5% of gross) plus your chosen Gunman (5–10%), Driver (5–10%), and Hacker (3–10%)—with each deduction rounded down to whole dollars on the gross take.',
        'After deducting all percentage fees, each player\'s share is floored to whole dollars (floor(Net × Cut%)). Player cuts must be multiples of 5, at least 15% per player, and total 100%. The host\'s setup cost is deducted from the host\'s share only, and Elite Challenge bonuses (Doomsday $50,000/player; Diamond Casino $50,000 Normal or $100,000 Hard per player) are added after the split. All preset heist figures use standard repeat-run values and do NOT include weekly event bonuses or discounts.'
      ],
      keyPoints: [
        'Floored Deductions & Shares: Percentage cuts round down to whole dollars; unallocated remainder is shown.',
        'Host Setup Only: Setup cost reduces only the host\'s share, never non-host crew payouts.',
        'Standard Values Only: Uses standard repeat-run heist values; excludes weekly event bonuses or discounts.'
      ]
    };
  }

  if (tool.id === 'gta-online-business-roi-calculator') {
    return {
      title: 'Active-Session Payback & Weekly Profit Mechanics',
      summary: 'Comparing Acid Lab, Nightclub (Top-5 Technicians + Equipment Upgrade), and Bunker ROI by property location.',
      paragraphs: [
        'In GTA Online, production businesses only accrue stock and earn profit while the player is in an active session. The Business ROI / Payback Calculator divides total setup investment (preset components plus any optional other costs) by verified net profit per active hour to determine active payback hours, then divides by your daily play hours for real-world break-even days.',
        'Included presets use verified numbers: Acid Lab Standard ($750,000 setup, $7,600/hour net), Acid Lab Upgraded & Named ($1,000,000 setup, $63,960/hour net), Nightclub Top-5 Technicians + Equipment Upgrade ($1,080,000–$1,700,000 location + $1,425,000 upgrade + $878,000 extra technicians, $45,446/hour net after Tony\'s 10% cut on $50,496/hour gross), Bunker No Upgrades ($1,165,000–$2,375,000 location, $22,500/hour net), and Bunker Equipment + Staff Upgrades (location + $1,155,000 + $598,500, $57,857/hour net). All preset setup costs and hourly profits use standard repeat-run values and do NOT include weekly event bonuses or discounts.'
      ],
      keyPoints: [
        'Active Session Only: Payback hours measure active in-session play time, not offline real-world time.',
        'Nightclub Rate Basis: $45,446/hour reflects the $50,496/hour Nightclub gross after Tony\'s 10% cut.',
        'Standard Values Only: Uses standard repeat-run rates; excludes weekly event bonuses or discounts.'
      ]
    };
  }

  if (tool.id === 'gta-online-cooldown-planner') {
    return {
      title: 'GTA Online Cooldown Timers & Weekly / Daily Reset Schedule',
      summary: 'Fixed activity cooldown durations, ready-clock calculation, and static reset caps.',
      paragraphs: [
        'GTA Online applies fixed cooldown timers between repeat runs of major moneymakers: 144 minutes for a solo Cayo Perico Heist finale, 48 minutes for a crew Cayo Perico finale, 10 minutes for Payphone Hits, 5 minutes for Agency Security Contracts, 48 minutes for Fooligan Jobs, 48 minutes for replaying the same Auto Shop Robbery Contract (avoidable by rotating between the three contracts on the board), and 48 minutes for Dr. Dre VIP Contract replays.',
        'Alongside activity cooldowns, weekly and daily reset rules govern caps and boosts: Salvage Yard robberies are capped at 3 per weekly reset, the GTA Online weekly reset lands Thursdays at about 10:00 UTC, and the Acid Lab daily production boost resets at 06:00 GMT. All durations reflect standard repeat-run rules and do NOT include weekly event bonuses or discounts.'
      ],
      keyPoints: [
        'Exact Ready Clock: Adds the activity\'s fixed cooldown minutes to your completion time.',
        'Auto Shop Rotation: Three contracts sit on the board, so switching contracts avoids the 48-minute wait.',
        'Standard Rules Only: Uses standard repeat-run cooldown rules; excludes weekly event bonuses or discounts.'
      ]
    };
  }

  if (tool.id === 'gta-online-bunker-profit-calculator') {
    return {
      title: 'GTA Online Bunker Base Rates & Delivery Vehicle Rules (Title Update 1.73)',
      summary: 'Comparing unupgraded vs Equipment + Staff Bunker stock value, supply bar output, hourly net profit, and 25-unit single-vehicle threshold.',
      paragraphs: [
        'A GTA Online Bunker holds up to 100 stock units. Without upgrades, each unit is worth $5,000 locally and takes 10 minutes to produce. Adding both Equipment ($1,155,000) and Staff ($598,500) upgrades raises local unit value to $7,000 and cuts production time to 7 minutes per unit, while Los Santos sales multiply gross value by 1.5×.',
        'One full supply bar costs $75,000 and creates 20 units of stock ($3,750/unit when bought; $0 when stolen). Selling 25 units or fewer always assigns 1 delivery vehicle, whereas larger sales require ceil(units ÷ 50) to min(4, ceil(units ÷ 25)) vehicles depending on the mission drawn (2–4 at 100 units). High Demand and weekly bonuses are not included in these Title Update 1.73 base figures.'
      ],
      keyPoints: [
        'Full Supply Bar Math: $75,000 bought supply bar makes 20 units of stock ($3,750 per unit).',
        'Single Vehicle Cap: Selling 25 units or fewer guarantees 1 delivery vehicle.',
        'Base Values Only: Excludes High Demand, GTA+, and weekly event multipliers.'
      ]
    };
  }

  if (tool.id === 'gta-online-mc-business-profit-calculator') {
    return {
      title: 'GTA Online MC Businesses Comparison & Supply Rules (Title Update 1.73)',
      summary: 'Comparing Cocaine Lockup, Methamphetamine Lab, Counterfeit Cash Factory, Weed Farm, and Document Forgery Office base profits.',
      paragraphs: [
        'All five GTA Online MC Businesses buy supplies in bars of $75,000 and gain a +50% (×1.5) payout multiplier when sold to Far buyers instead of Local buyers. Because full-stock supply consumption improves sharply after installing Equipment + Staff Upgrades, unupgraded businesses often struggle with bought supplies—Counterfeit Cash even yields −$16,500 net when buying supplies without upgrades.',
        'Selling at about a quarter (25%) of capacity or less keeps the sell mission to a single delivery vehicle. All calculations use current post–Title Update 1.73 base numbers and exclude Money Fronts boosts, High Demand, and weekly event bonuses.'
      ],
      keyPoints: [
        '5 MC Presets Compared: Cocaine, Meth, Counterfeit Cash, Weed, and Document Forgery side by side.',
        'Supplies & Far Multiplier: $75,000 per supply bar; Far buyers pay 50% more than Local buyers.',
        'Quarter-Capacity Rule: Selling ≤ 25% capacity keeps the sale to 1 delivery vehicle; base TU 1.73 values only.'
      ]
    };
  }

  if (tool.id === 'gta-online-special-cargo-crate-value-calculator') {
    return {
      title: 'GTA Online CEO Special Cargo Scaling & Sourcing Rules (Title Update 1.73)',
      summary: 'Full 1–111 crate payout table across Small (16), Medium (42), and Large (111) warehouses with 1/2/3-crate mission sourcing costs.',
      paragraphs: [
        'In GTA Online, Special Cargo per-crate sale value scales with the total number of crates sold in ONE sale—starting at $10,000 per crate for a 1-crate sale and doubling to $20,000 per crate for a full 111-crate Large warehouse ($2,220,000 gross).',
        'Sourcing missions cost $2,000 for 1 crate, $8,000 for 2 crates, and $18,000 for 3 crates (with any final partial run priced at 1- or 2-crate cost). Land sell missions spawn 1 delivery truck up to 9 crates, 2 trucks for 10–29 crates, and 3 trucks for 30 or more crates. Rare special items, High Demand, and weekly bonuses are not included in these base figures.'
      ],
      keyPoints: [
        'Full 111-Crate Lookup: Every sale count from 1 ($10,000/crate) to 111 ($20,000/crate) uses exact base values.',
        'Land Truck Thresholds: 1 truck (1–9 crates), 2 trucks (10–29), 3 trucks (30+).',
        'Base Values Only: Rare special items, High Demand, and weekly bonuses are excluded.'
      ]
    };
  }

  if (tool.id === 'gta-online-hangar-cargo-calculator') {
    return {
      title: 'GTA Online Hangar Air Freight Tier Bonuses & Triple Base Rate (Title Update 1.73)',
      summary: 'Permanent $30,000/crate Air Freight base across Tier 1, Tier 2, and Tier 3 cargo up to 50 crates total with Ron\'s 5% cut.',
      paragraphs: [
        'Rockstar permanently tripled Hangar Air Freight payouts to $30,000 base per crate across all 8 cargo types (making older $10,000-per-crate tables obsolete), and all Hangar crates are stolen in source missions for $0 sourcing cost.',
        'Because stockpile bonuses only count crates of the SAME type, filling all 50 crates with one Tier 1 type (Narcotics, Chemicals, or Medical Supplies) grants a +70% bonus for $2,550,000 gross ($2,422,500 net after Ron\'s 5% cut). Tier 2 (Animal Materials, Art & Antiques, Jewelry & Gemstones) pays +12% per 10 crates, and Tier 3 (Tobacco & Alcohol, Counterfeit Goods) pays +5% per 5 crates. High Demand, GTA+ and weekly bonuses are not included.'
      ],
      keyPoints: [
        'Permanent $30,000 Base: Reflects Rockstar\'s permanent payout tripling across all 8 cargo types ($0 sourcing cost).',
        'Same-Type Stockpile Bonus: +35% per 25 (Tier 1), +12% per 10 (Tier 2), +5% per 5 (Tier 3).',
        'Ron\'s 5% Cut: Deducted from total gross across up to 50 crates; excludes High Demand, GTA+, and weekly bonuses.'
      ]
    };
  }

  if (tool.id === 'gta-online-vehicle-cargo-calculator') {
    return {
      title: 'GTA Online Vehicle Cargo (Import/Export) Buyers & Collections (Title Update 1.73)',
      summary: 'Comparing Private, Showroom, Specialist Dealer, and 10 Collection sales across Standard, Mid, and Top Range vehicles up to 40 cars.',
      paragraphs: [
        'A GTA Online Vehicle Warehouse holds up to 40 stolen vehicles across Standard, Mid, and Top Range tiers, with $0 sourcing cost for undamaged cars. Selling to a Private Buyer pays $15,000 / $25,000 / $40,000 with $0 modification cost; Showroom buyers pay $26,250 / $43,750 / $70,000 gross minus $3,750 / $6,250 / $10,000 modification costs; and Specialist Dealers pay $37,500 / $62,500 / $100,000 gross minus $7,500 / $12,500 / $20,000 modification costs for $30,000 / $50,000 / $80,000 net.',
        'Selling one of the 10 named Import/Export collections (2 cars +$20,000: Fading Power, End of Empires; 3 cars +$35,000: Uninsurable, No Direct Sunlight, Stay Declasse, Pastel Perfection; 4 cars +$50,000: Birds of Paradise, Molten Metal, Hip to be Square, Shades of Blue) pays Specialist net value per car with $0 modification cost plus the collection bonus. All figures assume undamaged deliveries (repair costs excluded) and do not include High Demand or weekly bonuses.'
      ],
      keyPoints: [
        '40-Car Warehouse & $0 Sourcing: Up to 40 cars total; all source missions cost $0 if undamaged.',
        'Collection Bonus Rules: Specialist net value per car + $0 modification cost + $20k / $35k / $50k bonus.',
        'Base Values Only: Assumes undamaged delivery (repair fees excluded) and excludes High Demand or weekly multipliers.'
      ]
    };
  }

  if (tool.id === 'gta-6-cheat-code-finder') {
    return {
      title: 'Grand Theft Auto VI (GTA 6) Cheat System & Unlock Rules',
      summary: 'How all 61 GTA 6 cheats unlock after the story, how D-pad entry works on PS5 and Xbox Series X|S, and session penalties.',
      paragraphs: [
        'Grand Theft Auto VI features 61 cheats across five categories: Player (10), Combat (11), Vehicle (21), Environment (3), and Filters (16). Unlike earlier GTA entries, every cheat stays locked until the main story credits roll, and most cheats also require completing a specific challenge tracked under Progress > Cheats in the pause menu.',
        'To enter an unlocked cheat, press Up on the D-pad to open your in-game phone, hold L1 (PS5) or LB (Xbox) and press R1 or RB, then enter the D-pad sequence. Sequences are identical on PS5 and Xbox Series X|S. Activating any cheat disables trophies and achievements for the rest of that play session and blocks game saving while active.'
      ],
      keyPoints: [
        'Post-Story Unlock Gate: All 61 cheats remain locked until the main story is finished.',
        'Cross-Console Parity: D-pad cheat sequences are identical on PS5 and Xbox Series X|S.',
        'Session Penalties: Trophies/achievements are disabled for the rest of the session and saving is blocked while a cheat is active.'
      ]
    };
  }

  if (tool.id === 'mouse-polling-rate-test') {
    return {
      title: 'Browser Mouse Polling Rate Telemetry & Report Intervals',
      summary: 'How pointerrawupdate, getCoalescedEvents(), and rolling 500 ms windows measure real mouse Hz in the browser.',
      paragraphs: [
        'This tool selects the highest-precision pointer stream available in your browser: (a) pointerrawupdate first, else (b) pointermove expanded via getCoalescedEvents(), else (c) plain pointermove (which may cap readings at your monitor\'s refresh rate). Only events with pointerType === "mouse" are counted using each event\'s own timeStamp over a rolling 500 ms window, computing Current Hz = (N − 1) / (t_last − t_first) × 1000 once at least 20 reports arrive.',
        'Standard polling rates correspond to report intervals of 125 Hz (8 ms), 250 Hz (4 ms), 500 Hz (2 ms), 1000 Hz (1 ms), 2000 Hz (0.5 ms), 4000 Hz (0.25 ms), and 8000 Hz (0.125 ms). Remember that browsers measure reports reaching the page rather than raw USB packets, slow or tiny movements emit fewer reports, and higher polling cuts movement report delay—polling rate is NOT display input lag.'
      ],
      keyPoints: [
        'Priority Stream Selection: pointerrawupdate → coalesced pointermove → plain pointermove.',
        '500 ms Window & 60 ms Stop Rule: Resets window after > 60 ms idle and waits for ≥ 20 reports.',
        '100% Client-Side: Zero server calls, with a live 10-second (100 ms/sample) canvas line graph.'
      ]
    };
  }

  if (tool.id === 'true-dpi-analyzer') {
    return {
      title: 'Physical True-DPI Measurement vs Sensitivity Conversion',
      summary: 'Measuring real hardware sensor counts (|movementX|) over a ruler distance with Pointer Lock unadjustedMovement.',
      paragraphs: [
        'Unlike converters such as dpi-cm-360-calculator that simply convert sensitivity numbers you already know, True-DPI Analyser physically measures your mouse sensor by summing |movementX| counts while you sweep across an exact ruler-measured distance in cm or inches (inches = cm ÷ 2.54; Real DPI = total counts ÷ inches; Deviation % = (Real DPI − Set DPI) ÷ Set DPI × 100).',
        'Where supported, the test requests Pointer Lock with unadjustedMovement: true so OS cursor acceleration cannot distort raw counts. When using plain movementX or when unadjustedMovement is unavailable, disable Windows "Enhance pointer precision" and any OS pointer acceleration, otherwise the measured DPI is approximate.'
      ],
      keyPoints: [
        'True Measurement: Physically counts |movementX| over your mousepad rather than converting assumed numbers.',
        'Raw Input Priority: Requests Pointer Lock with unadjustedMovement: true when supported.',
        'Exact Calibration Output: Reports Real DPI, Set DPI, Deviation %, and Expected Counts.'
      ]
    };
  }

  if (tool.id === 'ads-sensitivity-calculator') {
    return {
      title: 'Monitor-Distance Scoped Scaling: 0%, 75% & 100% Explained',
      summary: 'How focal-length (0%), 4:3-edge (75%), and screen-edge (100%) matching work across Custom FOVs, Valorant, and CS2.',
      paragraphs: [
        'Monitor-distance matching uses m(c) = atan(c × tan(S/2)) ÷ atan(c × tan(H/2)) for hipfire horizontal FOV H and scoped horizontal FOV S in the same aspect basis. At 0% (focal-length limit tan(S/2) ÷ tan(H/2)), mouse movement matches feel right at the crosshair, making it ideal for flick aim. At 100% (S ÷ H), mouse travel matches screen-edge distance and suits tracking, while 75% gives the middle ground Counter-Strike players know from the classic 4:3 screen edge.',
        'Because Valorant and CS2 already pre-scale scoped aim by m(1), their in-game multipliers equal m(c) ÷ m(1) (meaning 1.0 is a 100% match). Valorant has a single slider covering six zoom tiers (1.15×, 1.25×, 1.5×, 2.5×, 3.5×, 5×), so set it for the weapon you use most; CS2 calculates zoom_sensitivity_ratio_mouse on the 4:3 90° FOV basis using community-measured scoped FOVs (40° AWP/SSG z1, 45° AUG/SG 553, 15° SSG z2, 10° AWP z2), as Valve does not publish them.'
      ],
      keyPoints: [
        'Exact Trigonometry: 0% focal limit tan(S/2)/tan(H/2), 75% atan match, 100% S/H ratio.',
        'Valorant Pre-Scale: m(c) ÷ m(1) across all 6 zoom tiers (103° hipfire, 0.07 yaw).',
        'CS2 4:3 Basis: m43(c) ÷ m43(1) for zoom_sensitivity_ratio_mouse across all 4 scopes (0.022 yaw).'
      ]
    };
  }

  if (tool.id === 'genshin-primogem-wish-income-planner') {
    return {
      title: 'Genshin Impact Character Banner Economics & Soft Pity Math',
      summary: 'Daily income formulas (60 Commissions + 90 Welkin), 180 vs 90 pull worst-case hard guarantees, and the 93.45 pull statistical average.',
      paragraphs: [
        'Genshin Impact character event banners operate on a dual-system pity architecture. While the base 5★ drop rate is 0.6%, soft pity initiates at pull 74, linearly increasing the single-pull drop probability by +6.0% per pull until guaranteeing a 5★ at hard pity 90. If your previous 5★ was a standard character (a 50/50 loss), your next 5★ is 100% guaranteed to be the featured promotional character. The worst-case cost to guarantee a featured 5★ from zero pity is 180 pulls (28,800 Primogems) without a guarantee, or 90 pulls (14,400 Primogems) with an active guarantee.',
        'Because most 5★ drops cluster between pulls 75 and 81, the statistical expected pulls per 5★ is 62.30 pulls, resulting in an expected cost of 93.45 pulls (≈14,951 Primogems) for a featured character on a 50/50 banner. Daily income from Commissions provides a fixed 60 Primogems/day, while Blessing of the Welkin Moon adds 90 Primogems/day (the one-time 300 Genesis Crystals are not counted as daily drip). Note that this planner models Character Event wishes only — the weapon banner\'s Epitomized Path system is not modelled.'
      ],
      keyPoints: [
        'Fixed Daily Income: 60/day Commissions alone (480 days to guarantee 28,800 primos) or 150/day with Welkin Moon (192 days).',
        'Worst-Case vs Average: 180 pulls (28,800 primos) worst case vs 93.5 pulls (≈14,951 primos) statistical average.',
        'Pity & Guarantee Carry-Over: Pity count and 50/50 guarantee carry over seamlessly between Character Event banners of the same type.'
      ]
    };
  }

  if (tool.id === 'genshin-wish-simulator') {
    return {
      title: 'Monte Carlo Wish Simulation & Soft Pity Mechanics',
      summary: 'Empirical verification of Genshin Impact\'s 0.6% base rate, 74-89 linear soft pity ramp, 50/50 guarantee rules, and 93.5-pull featured average.',
      paragraphs: [
        'Genshin Impact character event banners operate under a piecewise linear probability distribution. For pulls 1 through 73 since the previous 5★ character, the drop probability is fixed at the base 0.6% (0.006). Beginning at pull 74, soft pity increases the single-pull drop probability linearly by +6.0% each pull: 6.6% on pull 74, 12.6% on pull 75, 42.6% on pull 80, 96.6% on pull 89, reaching 100.0% hard pity on pull 90. When a 5★ drop occurs, players face a 50/50 roll between the featured promotional character and a standard 5★ pool character, with a loss guaranteeing the next 5★ to be the featured character.',
        'Because probability shifts drastically during the soft pity window (pulls 74–89), analytical formulas can be counter-intuitive. Monte Carlo simulation generates tens of thousands of independent banner sessions to measure empirical distributions. The resulting expected pulls to a first 5★ converges to 62.3 pulls, while the expected cost to obtain the featured promotional character on a fresh 50/50 banner converges to 93.5 pulls (≈14,951 Primogems). Note: Capturing Radiance is not modelled; in-game, it slightly improves featured odds beyond the 50/50 shown here. Character Event banner only — the weapon banner\'s Epitomized Path is not modelled.'
      ],
      keyPoints: [
        'Exact Soft Pity Ramp: Fixed 0.6% on pulls 1–73, increasing by +6.0% per pull across pulls 74–89, guaranteed 100% on pull 90.',
        '50/50 Guarantee System: A standard 5★ drop triggers a 100% guarantee for the subsequent 5★ pull.',
        'Statistical Convergence: 62.3 average pulls to any 5★, 93.5 average pulls to featured character from 0 pity on a 50/50 banner.'
      ]
    };
  }

  if (tool.id === 'honkai-star-rail-warp-simulator') {
    return {
      title: 'Honkai: Star Rail Event Warp Pity Curves & 50/50 vs 75/25 Rules',
      summary: 'How Honkai: Star Rail separates Character Event Warp (90 hard pity, 50/50) and Light Cone Event Warp (80 hard pity, 75/25) with 160 Stellar Jade per pull.',
      paragraphs: [
        'Character Event Warp operates with a 0.6% 5-star base probability across warps 1 through 73. On warp 74, soft pity activates at ~6.6% and climbs by +6.0% on every subsequent warp (12.6% at 75, 42.6% at 80, 96.6% at 89) until warp 90 forces a 100% hard-pity 5-star. Each 5-star drop rolls a 50/50 flip between the Featured character and a Standard character; losing sets the guarantee flag so your next 5-star is 100% Featured within a 180-warp ceiling.',
        'Light Cone Event Warp raises the 5-star base rate to 0.8%, shifts soft pity earlier to warp 66 (+7.0% per warp: 7.8% at 66, 35.8% at 70, 98.8% at 79), and enforces hard pity at warp 80. Its Featured split is 75/25 with the same guarantee carry-forward (160 warps worst case). Both banners price every warp at 160 Stellar Jade, guarantee at least one 4-star within every 10 warps (5.1% 4-star base rate on Character Event Warp), and track completely independent pity counters.'
      ],
      keyPoints: [
        'Character Event Warp: 0.6% base, soft pity 74 (+6%/warp), hard pity 90, 50/50 with guarantee (180 worst case), 5.1% 4★ base with 10-warp floor.',
        'Light Cone Event Warp: 0.8% base, soft pity 66 (+7%/warp), hard pity 80, 75/25 with guarantee (160 worst case).',
        'Independent Banner State & Economy: Character and Light Cone pity/guarantees are tracked separately at 160 Stellar Jade per warp (1,600 per Warp x10).'
      ]
    };
  }

  if (tool.id === 'honkai-star-rail-pity-calculator') {
    return {
      title: '10,000-Run Monte Carlo Pity Modeling for E0–E6 & S1–S5',
      summary: 'Why Monte Carlo simulation outperforms naive average pull math when planning multi-copy Honkai: Star Rail targets across Character and Light Cone Event Warps.',
      paragraphs: [
        'Honkai: Star Rail uses asymmetric piecewise pity curves across its two Event Warp banners. Character Event Warp holds at 0.6% on warps 1–73, activates soft pity at warp 74 (~6.6%) adding +6% each pull through 89, hits 100% hard pity at warp 90, and resolves featured odds with a 50/50 flip (guarantee after a loss, 180 warps worst case). Light Cone Event Warp starts at 0.8%, starts soft pity at warp 66 (7.8%, +7% per warp), caps at 80 hard pity, and uses a 75/25 featured split (160 warps worst case).',
        'Combining current pity, guarantee carryover, and multiple target copies (E0–E6 or S1–S5) creates skewed probability tails that simple averages hide. By executing 10,000 full pull-by-pull trials from your exact starting state, this calculator outputs your true success percentage for your Stellar Jade (160 per warp) plus Star Rail Special Passes alongside the deterministic hard-pity ceiling.'
      ],
      keyPoints: [
        'Character E0–E6 Curve: 0.6% base, soft pity 74 (+6%/warp), hard pity 90, 50/50 guarantee (180 max per fresh featured copy).',
        'Light Cone S1–S5 Curve: 0.8% base, soft pity 66 (+7%/warp), hard pity 80, 75/25 guarantee (160 max per fresh featured copy).',
        'Risk-Adjusted Planning: Inspect 25th, 50th, 75th, 90th, and 99th percentile warp thresholds beside your 100% guaranteed worst-case cost.'
      ]
    };
  }

  if (tool.id === 'honkai-star-rail-stellar-jade-planner') {
    return {
      title: 'Stellar Jade Budgeting: Daily Rates, Supply Pass & Guarantee Thresholds',
      summary: 'Converting daily Honkai: Star Rail income streams into exact warps and measuring readiness against the 28,800 Character and 25,600 Light Cone ceilings.',
      paragraphs: [
        'Consistent Honkai: Star Rail saving relies on combining fixed daily income with patch-cycle rewards. Daily Training supplies 60 Stellar Jade per day by default, while an active Express Supply Pass monthly card adds +90 Stellar Jade per day (150/day combined before events, Simulated/Divergent Universe weekly points, and Memory of Chaos / Pure Fiction / Apocalyptic Shadow clears).',
        'Multiplying your combined daily income by your target day count and adding your starting Stellar Jade yields total projected Jade and warps at 160 Stellar Jade per pull. Comparing that balance directly against 28,800 Jade (180 warps, guaranteed featured Character from 0 pity) and 25,600 Jade (160 warps, guaranteed featured Light Cone from 0 pity) shows immediately whether your plan is covered or how many extra saving days remain.'
      ],
      keyPoints: [
        'Daily Income Formula: totalJade = currentJade + days × (dailyJade + (monthlyCard ? 90 : 0) + otherDaily).',
        'Warp Conversion: Every 160 Stellar Jade grants 1 Star Rail Special Pass warp (totalWarps = totalJade / 160).',
        'Full Guarantee Benchmarks: 28,800 Jade covers 180 Character warps; 25,600 Jade covers 160 Light Cone warps.'
      ]
    };
  }

  if (tool.id === 'honkai-star-rail-speed-calculator') {
    return {
      title: 'Action Value Track, First-Turn Advance & 120 / 134 / 160 SPD Breakpoints',
      summary: 'How Honkai: Star Rail converts SPD into Action Value (10,000 / SPD), scales Turn 1 with Action Advance, and defines cycle thresholds.',
      paragraphs: [
        'Every combatant in Honkai: Star Rail advances along a shared timeline measured in Action Value (AV). Each full turn interval equals 10,000 divided by SPD: 120 SPD acts every 83.33 AV, 134 SPD every 74.63 AV, and 160 SPD every 62.50 AV. Because Memory of Chaos gives 150 AV in Cycle 0 and 100 AV in each following cycle, 134 SPD fits two full actions inside Cycle 0 (149.25 AV) and 160 SPD fits four actions across Cycles 0 and 1 (250 AV).',
        'Battle-start or Turn-1 Action Advance effects apply multiplicatively to the first Action Value only: First AV = (10,000 / SPD) × (1 − Advance%). Later turns always pay the full 10,000 / SPD interval. Entering any Target Action Value reverses the relation via Required SPD = 10,000 / Target AV.'
      ],
      keyPoints: [
        'Base Formula: Action Value = 10,000 / SPD; reverse formula Required SPD = 10,000 / Target AV.',
        'First-Action Advance: Scales Turn 1 by (1 − Advance% / 100) while preserving standard AV on subsequent actions.',
        'Core Breakpoints: 120 SPD (83.33 AV), 134 SPD (74.63 AV), and 160 SPD (62.50 AV).'
      ]
    };
  }

  if (tool.id === 'honkai-star-rail-damage-calculator') {
    return {
      title: 'Honkai: Star Rail Multiplicative Damage Chain & DEF / Toughness Scaling',
      summary: 'Exact breakdown of Base DMG, DMG Boost, DEF reduction vs DEF ignore, Enemy RES, Toughness (1.0 / 0.9), and CRIT weighting.',
      paragraphs: [
        'Direct damage in Honkai: Star Rail multiplies six independent buckets: DMG = Base DMG × DMG Boost × DEF multiplier × RES multiplier × Toughness multiplier × CRIT. Base DMG scales directly from ATK × (Skill % / 100), while DMG Boost combines all matching elemental and universal % bonuses into (1 + DMG Boost % / 100).',
        'Enemy mitigation uses DEF multiplier = (Attacker Level + 80) / ((Enemy Level + 80) × (1 − DEF Reduction) × (1 − DEF Ignore) + Attacker Level + 80), RES multiplier = 1 − Enemy RES %, and Toughness multiplier = 1.0 if weakness-broken or 0.9 if unbroken. Non-crit hits apply 1.0× CRIT, crit hits apply (1 + CRIT DMG %), and average hits weight the crit gain by CRIT Rate.'
      ],
      keyPoints: [
        'DEF Formula: (Attacker Lv + 80) / ((Enemy Lv + 80) × (1 − DEF Reduction) × (1 − DEF Ignore) + Attacker Lv + 80).',
        'Toughness Gate: Unbroken targets take 0.9× damage; weakness-broken targets take full 1.0× damage.',
        'Three Output Modes: Non-Crit (1.0×), Crit (1 + CRIT DMG%), and Average (1 + CRIT Rate% × CRIT DMG%).'
      ]
    };
  }

  if (tool.id === 'honkai-star-rail-relic-scorer') {
    return {
      title: 'Honkai: Star Rail 5★ Substat Max Rolls, CRIT Weighting & 9-Roll Ceiling',
      summary: 'How +15 relics accumulate up to 9 total rolls (4 base + 5 upgrades) and how substat values map to exact max-roll benchmarks.',
      paragraphs: [
        'At +0, a 5★ Honkai: Star Rail relic drops with either 3 or 4 initial substats. Upgrading from +0 to +15 grants 5 enhancement rolls (+3, +6, +9, +12, +15). Because a 3-line relic spends its +3 milestone unlocking the 4th substat line, it reaches 8 total rolls at +15, whereas a natural 4-line relic receives all 5 enhancements on top of its 4 base lines for the 9-roll maximum (with any single line capped at 6 total rolls).',
        'Each entered substat is divided by its 5★ max-roll benchmark: CRIT Rate 3.24%, CRIT DMG 6.48%, ATK% / HP% / Effect Hit Rate / Effect RES 4.75%, DEF% 5.93%, Break Effect 6.48%, and flat SPD 2.6. Weighting CRIT Rate and CRIT DMG highest (1.00×) followed by SPD (0.80×), ATK%/Break Effect (0.65×), Effect Hit Rate (0.55×), and defensive percentage stats (0.45×) converts raw roll efficiency into a 0–100 relic score.'
      ],
      keyPoints: [
        '9-Roll +15 Cap: 4 natural base substat rolls + 5 upgrade rolls (+3/+6/+9/+12/+15) = 9 rolls max (8 rolls on 3-line drops).',
        'Exact Max Rolls: CRIT Rate 3.24%, CRIT DMG 6.48%, ATK%/HP%/EHR/Effect RES 4.75%, DEF% 5.93%, Break Effect 6.48%, SPD 2.6.',
        'CRIT Priority Weighting: CRIT Rate and CRIT DMG carry the highest 1.00× score weight alongside CRIT Value (2 × CR + CD).'
      ]
    };
  }

  if (tool.id === 'pokemon-catch-rate-calculator') {
    return {
      title: 'Generation 5–9 Pokémon Capture Mechanics, Shake Value b & Ball Bonuses',
      summary: 'How modified catch rate a, four shake checks, Heavy Ball weight modifiers, Gen 9 low-level boosts, and critical capture multipliers govern capture odds.',
      paragraphs: [
        'In Pokémon Generations 5 through 9, every capture attempt computes a modified catch value a = (((3 × MaxHP − 2 × CurrentHP) × CatchRate × BallBonus) / (3 × MaxHP)) × StatusBonus. Sleep and Freeze provide a 2.5× status multiplier, whereas Paralysis, Poison, and Burn provide 1.5×. Heavy Balls alter base CatchRate directly by target weight (−20 at ≤99.8 kg, +0 for 99.9–204.7 kg, +20 for 204.8–307.1 kg, +30 at ≥307.2 kg, minimum 1) while keeping BallBonus at 1×. When enabled for targets at Level 13 or below, the Gen 9 low-level bonus further multiplies a by (36 − 2 × Level) / 10.',
        'If a ≥ 255 or a Master Ball is thrown, capture is guaranteed immediately at 100%. Otherwise the game calculates shake probability b = 65536 / (255 / a)^(3/16) across four independent shake checks, producing an approximate catch probability per throw of p = (a / 255)^0.75. Multi-throw chance within X balls follows 1 − (1 − p)^X, expected throws equal 1 / p, and Pokédex completion raises critical capture frequency via floor(min(255, a) × multiplier / 6) / 256.'
      ],
      keyPoints: [
        'Catch Formula: a = (((3×MaxHP − 2×HP) × CatchRate × BallBonus) / (3×MaxHP)) × StatusBonus; p ≈ (a / 255)^0.75 across 4 shakes.',
        'Guaranteed Capture: a ≥ 255 or Master Ball guarantees 100% capture with zero fail checks.',
        'Critical Capture: Scales by Pokédex caught tier (0.5× to 2.5×) plus Catching Charm (~1.5×) to cut shake checks from 4 down to 1.'
      ]
    };
  }

  if (tool.id === 'pokemon-damage-calculator') {
    return {
      title: 'Generation 5–9 Base Damage, Smogon Modifier Chain & 16-Roll Variance',
      summary: 'How integer base damage interacts with Spread, Weather, Critical Hits, 16 random rolls (0.85–1.00), STAB, Type Effectiveness, and Burn.',
      paragraphs: [
        'Base damage is computed strictly with integer flooring as floor(floor(floor(2 × Level / 5 + 2) × Power × Atk / Def) / 50) + 2, using the attacking and defending stats matching the Physical or Special move category. Modifiers then apply in Smogon order: Spread (0.75×), Weather (Sun boosts Fire 1.5× and halves Water 0.5×; Rain boosts Water 1.5× and halves Fire 0.5×), Critical Hit (1.5×), 16 discrete random rolls from 0.85 to 1.00 in 0.01 increments, STAB (1.0×, 1.5×, or 2.0× for Adaptability/Tera same-type), Type Effectiveness (0× to 4×), and Physical Burn (0.5× unless Guts or Facade negates it).',
        'Each of the 16 damage rolls is floored at the final step—clamping to at least 1 damage whenever type effectiveness is greater than 0, or strictly 0 when the defender is immune (0×). Comparing every roll against Defender Max HP determines exact OHKO probability (rolls/16) and guaranteed vs possible hits-to-KO.'
      ],
      keyPoints: [
        'Exact Base Damage: floor(floor(floor(2×Level/5 + 2) × Power × Atk / Def) / 50) + 2.',
        '8-Step Modifier Order: Spread → Weather → Critical → 16 Random Rolls (0.85–1.00) → STAB → Type → Burn → Final Floor.',
        'KO Range Inspection: Every 0.01 roll step is visible individually alongside % Max HP and exact OHKO roll count.'
      ]
    };
  }

  if (tool.id === 'pokemon-stat-calculator') {
    return {
      title: 'Mainline HP & Stat Formulas, 25 Natures, IVs & 510 EV Budget',
      summary: 'How Level, Base Stats, 0–31 IVs, 0–252 EVs (510 cap), 25 Natures, and Shedinja HP=1 determine final battle stats.',
      paragraphs: [
        'Mainline HP follows floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + Level + 10 (overridden strictly to 1 HP when Shedinja mode is toggled on). All other five stats—Attack, Defense, Sp. Atk, Sp. Def, and Speed—follow floor((floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + 5) × NatureMultiplier), where NatureMultiplier is 1.1× on a boosted stat, 0.9× on a hindered stat, and 1.0× otherwise across all 25 Natures.',
        'Individual Values range from 0 to 31 per stat, while Effort Values cap at 252 per individual stat and 510 across all six stats combined. Every stat also reports its complete Level-scaled floor-to-ceiling bounds from minimum (0 IV, 0 EV, 0.9× hindering Nature) up to maximum (31 IV, 252 EV, 1.1× boosting Nature).'
      ],
      keyPoints: [
        'All 25 Natures: 5 neutral plus all 20 +10%/−10% stat combinations accurately mapped.',
        'Strict Caps Enforced: IV 0–31 per stat, EV 0–252 per stat, and total EV budget ≤ 510 across all six stats.',
        'Complete Range View: Instant comparison between your build and theoretical 0-IV hindering vs 31-IV 252-EV boosting bounds.'
      ]
    };
  }

  if (tool.id === 'pokemon-type-effectiveness-calculator') {
    return {
      title: 'Generation 6–9 18×18 Type Chart & Dual-Type Multiplication',
      summary: 'How single and dual defending types multiply attacking type effectiveness across ×4, ×2, ×1, ×0.5, ×0.25, and ×0.',
      paragraphs: [
        'Under the Generation 6–9 18-type effectiveness matrix, every attacking type interacts with each defending type at 2×, 1×, 0.5×, or 0× (Steel loses its Dark and Ghost resistances compared with earlier generations, and Fairy is introduced with Dragon immunity and Steel/Poison weaknesses).',
        'When a defender holds two distinct types, incoming damage multiplies both individual matchups: two 2× weaknesses combine into ×4, a 2× weakness and a 0.5× resistance cancel to ×1 neutral, two 0.5× resistances stack to ×0.25, and any 0× immunity locks the final multiplier to ×0.'
      ],
      keyPoints: [
        'Exact Gen 6–9 Chart: Complete 18×18 lookup including Fairy and modern Steel neutrality to Ghost/Dark.',
        'All 6 Multiplier Buckets: Every one of the 18 attacking types is grouped into ×4, ×2, ×1, ×0.5, ×0.25, or ×0.',
        'Distinct Dual Types: Prevents duplicate primary/secondary selection and supports instant type swapping.'
      ]
    };
  }

  if (tool.id === 'pokemon-team-type-coverage-checker') {
    return {
      title: '6-Slot Defensive Matrix & Team Weakness Balancing',
      summary: 'Evaluating shared team weaknesses, unresisted attacking types, and individual slot exposure across up to six party members.',
      paragraphs: [
        'Checking one Pokémon at a time misses stacked party vulnerabilities—where three or more teammates share a 2× or 4× weakness to Rock, Ice, Ground, or Fairy. The Team Type Coverage Checker evaluates every active party slot across all 18 attacking types from the shared Gen 6–9 matrix.',
        'The matrix displays every active slot\'s multiplier per attacking type alongside team totals for Weak (×2/×4), Resist (×0.5/×0.25), and Immune (×0). The summary ranks the worst attacking threats hitting the most slots, flags unresisted types, and highlights which slots carry the highest defensive exposure.'
      ],
      keyPoints: [
        'Shared 18×18 Gen 6–9 Matrix: Powered by the identical chart module used by the Type Effectiveness Calculator.',
        'Flexible 1–6 Slot Roster: Supports single or dual distinct types per slot and allows empty slots while building.',
        'Worst Weaknesses & Exposed Slots: Immediately spotlights unresisted attackers and stacked ×2/×4 team liabilities.'
      ]
    };
  }

  if (tool.id === 'pokemon-shiny-odds-calculator') {
    return {
      title: 'Generation 6+ Shiny Roll & Encounter Confidence Math',
      summary: 'Comparing Wild and Masuda Method shiny roll probabilities and exact 50% / 90% hunt duration milestones.',
      paragraphs: [
        'Starting in Generation 6, the base shiny check probability is 1 in 4,096 per roll. Standard Wild encounters make 1 roll (3 with the Shiny Charm), whereas Masuda Method breeding makes 6 rolls (8 with the Shiny Charm).',
        'Because each roll is independent, single-check probability equals p = 1 − (4095 / 4096)^rolls. Solving ceil(ln(1 − conf) / ln(1 − p)) converts that rate into concrete 50% and 90% hunt encounter milestones.'
      ],
      keyPoints: [
        'Wild Encounter Rates: 1 roll (1/4,096) without Charm; 3 rolls (≈ 1/1,366) with Shiny Charm.',
        'Masuda Breeding Rates: 6 rolls (≈ 1/683) without Charm; 8 rolls (≈ 1/512) with Shiny Charm.',
        'Confidence Benchmarks: Exact encounter counts for 50% and 90% odds of at least one shiny.'
      ]
    };
  }

  if (tool.id === 'pokemon-ev-calculator') {
    return {
      title: 'Inverse Target-Stat Solving & 510 Total EV Cap Validation',
      summary: 'Working backward from a desired HP or battle stat to find the smallest valid multiple-of-4 EV investment.',
      paragraphs: [
        'Instead of guessing EVs by trial and error, the inverse solver evaluates the exact mainline HP and non-HP stat equations across every multiple of 4 from 0 to 252 and returns the lowest EV that reaches or exceeds your target stat.',
        'Optional tracking for Other Allocated EVs (0–508) ensures your build obeys the 510 total EV limit. Whenever a target exceeds the 252 EV ceiling or breaks the 510 total budget, the calculator flags it as impossible and reports the maximum achievable stat.'
      ],
      keyPoints: [
        'Multiple-of-4 Precision: Finds the exact minimum EV needed without wasting points.',
        'HP & Non-HP Rules: Supports Shedinja HP = 1 mode and Nature multipliers (1.1×, 1.0×, 0.9×) on battle stats.',
        'Budget Safety Check: Validates against both the 252 single-stat cap and 510 total EV cap.'
      ]
    };
  }

  if (tool.id === 'pokemon-experience-calculator') {
    return {
      title: 'Official Polynomial & Piecewise Pokémon EXP Growth Curves',
      summary: 'Calculating cumulative experience and exact level-range deltas across all six Level 1–100 growth rates.',
      paragraphs: [
        'Every mainline Pokémon species belongs to one of six experience groups: Erratic, Fast, Medium Fast, Medium Slow, Slow, or Fluctuating. While Fast, Medium Fast, Medium Slow, and Slow follow single floored cubic polynomials up to Level 100, Erratic and Fluctuating switch formulas across level brackets.',
        'Selecting Current Level (1–99) and Target Level (2–100) computes exact total cumulative EXP at both endpoints and their exact difference, letting you compare training costs across all six groups instantly.'
      ],
      keyPoints: [
        'All 6 Curves: Exact floored math from 600,000 EXP (Erratic) to 1,640,000 EXP (Fluctuating) at Level 100.',
        'Exact Level Deltas: Computes totalExp(target) − totalExp(current) alongside both endpoint totals.',
        'Side-by-Side Comparison: Compares EXP needed for the same level span across every growth group.'
      ]
    };
  }

  if (tool.id === 'palworld-passive-inheritance-calculator') {
    return {
      title: 'Palworld 1.0 Datamined Passive Inheritance Mechanics & Special Cake',
      summary: 'How Palworld 1.0 combines both parents into a unique pool P (1–8), rolls 40/30/20/10 for inherited and random passives, and how Special Cake works.',
      paragraphs: [
        'Under the datamined Palworld 1.0 breeding model, both parents\' passives merge into a single unique pool of size P (1 to 8). Duplicate passives shared by both parents count only once, and parent gender or split (2+2 vs 3+1 vs 4+0) does not affect probabilities. First, the egg rolls k inherited passives without replacement from the pool with weights 40% (1), 30% (2), 20% (3), and 10% (4) — inheriting 0 is impossible, and if k ≥ P the child inherits the whole pool. Next, a random roll adds r = 0 (40%), 1 (30%), 2 (20%), or 3 (10%) random passives up to the 4-passive cap.',
        'Ignore outdated pre-1.0 guides that claim "24% from the male parent, 20% from the female, 34% inherit nothing" — that table is incorrect under the 1.0 model. If you want guaranteed 4-passive inheritance, bake Special Cake at the Ancient Kitchen (Tech 74) using Flour ×20, Caramel Cotton Candy ×8, Milk ×15, Egg ×15, and Mammorest Meat ×2. Special Cake forces the child to inherit 4 passives from the pool (or the full pool if P ≤ 4) plus all active skills, making a clean Pool 4 parent pair 100.00% guaranteed. Other cakes do not change passive odds (Vegetable Cake gives 2 eggs per cycle; Mushroom and Extravagant Vegetable Cake affect IVs).'
      ],
      keyPoints: [
        'Unique Pool & Roll Weights: Inherit 1/2/3/4 passives at 40%/30%/20%/10% (0 impossible), then add 0/1/2/3 random passives at 40%/30%/20%/10% up to 4 total.',
        'Order & Gender Agnostic: Duplicates count once; 2+2, 3+1, and 4+0 splits produce identical odds.',
        'Special Cake Recipe: Flour ×20, Caramel Cotton Candy ×8, Milk ×15, Egg ×15, Mammorest Meat ×2 at Ancient Kitchen (Tech 74).'
      ]
    };
  }

  if (tool.id === 'palworld-egg-incubation-calculator') {
    return {
      title: 'Palworld Egg Incubation Formula & PalEggDefaultHatchingTime Settings',
      summary: 'How Palworld converts PalEggDefaultHatchingTime into exact hatch seconds across Regular, Large, and Huge eggs plus temperature speed bonuses.',
      paragraphs: [
        'In Palworld\'s world options and PalWorldSettings.ini, PalEggDefaultHatchingTime defines the number of hours a Huge egg takes to hatch with a 0% incubator speed bonus. Hatch time in seconds equals settingHours × 3,600 ÷ sizeDivisor ÷ (1 + speedBonusPercent ÷ 100). Size divisors are ÷12 for Regular eggs (Pal rarity 1–4), ÷2 for Large eggs (rarity 5–7), and ÷1 for Huge eggs (rarity 8–20). An egg\'s element/type (Scorching, Damp, Verdant, Dragon…) never alters its base incubation timer — only the egg size does.',
        'Palworld 1.0 halved incubation times in newly created Normal and Hard worlds, so fresh worlds default to 1 h (Normal: 5m / 30m / 1h) and 2 h (Hard & Hardcore: 10m / 1h / 2h), while Casual/Easy uses 0.5 h (2m 30s / 15m / 30m) and older dedicated servers often keep the classic 72 h default (6h / 36h / 72h). Setting PalEggDefaultHatchingTime to 0 hatches every egg instantly, and keeping the incubator at a comfortable temperature for the egg\'s element grants the hatching-speed bonus (halving hatch time at +100%).'
      ],
      keyPoints: [
        'Exact Formula: Hatch Time (s) = settingHours × 3,600 ÷ sizeDivisor (12 | 2 | 1) ÷ (1 + speedBonusPercent ÷ 100).',
        'Rarity-to-Size Mapping: Rarity 1–4 → Regular (÷12), 5–7 → Large (÷2), 8–20 → Huge (÷1); element does not affect base time.',
        'World Presets: Casual 0.5 h, Normal 1 h, Hard/Hardcore 2 h, Classic Dedicated Server 72 h, or 0 for instant hatching.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-sensitivity-generator') {
    return {
      title: 'PUBG Mobile & BGMI 5-Group Sensitivity Architecture, §1b Bounds & Cloud Codes',
      summary: 'Anchored to a Community Preset across Free Look, Camera, ADS (1–300%), Gyroscope, and ADS Gyroscope (1–400%) with explicit 6x-to-3x zoom awareness and §1b sanity clamping.',
      paragraphs: [
        'Krafton publishes no official default sensitivity presets, and no public source provides a complete multi-variable formula. This generator starts from a verified §1a Community Preset (6.5″ display, 90 FPS, 4 fingers, Gyroscope Always On, Balanced playstyle) and applies a clearly labeled builder’s interpolation model that preserves sourced behavior: higher FPS raises values modestly (111 @40 FPS → 114 @60 FPS → 118 @90 FPS for TPP No Scope Camera), and non-gyro ADS runs 15–25% higher as a single-source rule of thumb.',
        'All generated values obey PUBG Mobile and BGMI’s hard system limits (1% minimum floor, 300% cap for Free Look/Camera/ADS, 400% cap for Gyroscope/ADS Gyroscope) and are bounded by the §1b sanity ranges, with any clamped value clearly flagged. Because a 6x scope can be zoomed down to 3x in-game, the 6x row tracks whether you tune it for full 6x sniping or zoomed-down 3x sprays. Finally, 19-digit cloud share codes are generated solely by Krafton’s servers—enter these numbers in-game and upload via Settings → Sensitivity → Cloud Management → Search Method.'
      ],
      keyPoints: [
        '5 Slider Groups & Bounds: Free Look (preset values), Camera, and ADS (1–300%); Gyroscope (Off / Scope On / Always On) and ADS Gyroscope (1–400%).',
        '§1b Sanity Clamping & Flags: Any interpolated or manual value outside verified §1b bounds is flagged clearly with one-click clamp recovery.',
        'No Fake Share Codes: Explains Krafton’s server-issued 19-digit cloud upload flow instead of inventing invalid codes.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-sensitivity-converter') {
    return {
      title: 'Device-to-Device Thumb-Travel Conversion & Tablet Gyroscope Conflicts',
      summary: 'Community phone-to-phone and phone-to-tablet scaling across 6.1″–11″+ displays, with manual FPS selection, 6x-to-3x zoom awareness, and transparent handling of conflicting tablet gyroscope sources.',
      paragraphs: [
        'This converter uses the labeled community thumb-travel model to preserve physical finger sweep distance per degree of turn across different screen diagonals. Baseline 6.5–6.7″ phones carry a ×1.00 reference factor, compact 6.1–6.3″ phones scale up by ×1.08–1.12, larger phones follow a damped inverse diagonal curve (matching 125% on 6.1″ → 112% Camera on 6.9″), 8.3″ iPad Mini class tablets scale by ×0.85, and 10.9–11″ tablets scale by ×0.75–0.80 on Camera and ADS (for instance, Red Dot ADS 52% → 41% at ×0.78).',
        'On tablets, published sources conflict over gyroscope behavior: 217G prose suggests +15% gyro, while 217G’s own worked table applies ×0.88 (decreasing 400% → 352/353%), gamingsensi applies ×0.90, and bgmisensitivity caps TPP gyro at 200–260%. To prevent surprises, gyroscope ships with the same damped factor as touch and an adjust-to-taste notice rather than hard-coding +15%. Cross-game conversions are excluded.'
      ],
      keyPoints: [
        'Verified Presets + Custom Diagonals: Supports 6.1″, 6.5″, 6.7″, 6.78″, 6.9″, 8.3″, 11″, or any custom screen diagonal with manual FPS selection.',
        'Transparent Tablet Gyro Handling: Defaults to same damped factor as touch with selectable ×0.88, ×0.90, and 200–260% cap comparisons.',
        '6x-to-3x & Cloud Upload Ready: Confirms Full 6x vs. Zoomed-to-3x intent and explains Settings → Sensitivity → Cloud Management → Search Method.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-emulator-sensitivity-converter') {
    return {
      title: 'Official GameLoop Emulator DPI Presets vs. Unverified Mobile Conversion Formulas',
      summary: 'Editable single-source GameLoop pro-settings ADS table across 400, 800, and 1200 mouse DPI paired with corroborating Camera Free Look and Camera TPP baselines.',
      paragraphs: [
        'GameLoop is the official Krafton / Level Infinite emulator, and emulator accounts play in matchmaking-separated queues using the same 1–300% in-game sliders alongside mouse DPI. Rather than guess an unverified mobile-to-emulator base coefficient formula, this utility surfaces the verified empirical single-source pro-settings ADS table (playpubgmobile, interviewed across 12 Indian pro players) directly across 400, 800, and 1200 DPI.',
        'Supporting baselines give emulator players clear starting anchors: Camera (Free Look) ranges from 80–120% (start at 100%), while a second corroborating guide lists Camera TPP at 80–90% and Red Dot ADS at 35–40% for 800–1200 DPI (matching the 800 DPI preset of 36%). Although doubling DPI roughly halves slider percentages in theory, empirical tables like Red Dot 42 → 36 → 28 are non-linear, so every row stays editable as-is.'
      ],
      keyPoints: [
        'Verified Single-Source DPI Table: Editable ADS presets across 400, 800, and 1200 DPI (bounds 1–300%).',
        'No Invented Mobile→Emulator Formula: Explicitly omits unverified base-coefficient formulas.',
        'Corroborating Baselines & Cloud Path: Includes 80–120% Free Look, 80–90% TPP Camera, 6x-to-3x toggle, and Krafton cloud upload path.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-nickname-generator') {
    return {
      title: '16-Character Rule, Wide Unicode UTF-16 Units & Rename Card Protection',
      summary: 'Unicode style maps, frames, and invisible-space handling built around PUBG Mobile & BGMI’s unofficial 16-character limit and Rename Card rules.',
      paragraphs: [
        'Krafton does not publish an official character cap for player nicknames, so community testing treats 16 characters as the practical ceiling—counting every base letter, symbol, frame bracket, and invisible-space character. Because many stylish Unicode fonts (such as Bold, Script, and Squared) reside outside the Basic Multilingual Plane and consume 2 UTF-16 units per glyph, wide glyphs can count double inside the game client.',
        'To protect players from wasting a Rename Card (180 UC in Shop → Treasures; first Rename Card free from the Level 10 Growth / Progress Mission; name changes limited to once per day), every output row displays both Unicode character count and UTF-16 code units alongside automatic invisible-space (ㅤ, U+3164) conversion and clear over-limit flags at 17+ characters.'
      ],
      keyPoints: [
        'Dual Length Readout: Shows exact code-point count (≤ 16 vs. 17+) and UTF-16 units per style.',
        'Spacing Workaround: Replaces rejected normal spaces with the invisible-space glyph (ㅤ, U+3164).',
        'Verified Rename Card Rules: 180 UC in Shop → Treasures, first free at Level 10 Growth / Progress Mission, once-per-day limit.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-clan-name-generator') {
    return {
      title: 'Shared §5 Unicode Engine, Clan-Tag Frames & Unverified Separate Limit Transparency',
      summary: 'Generates unified clan tags and generic clan name variations using §5 Unicode styling and the 16-character tag display check without inventing an unverified clan-name limit.',
      paragraphs: [
        'Built as a dedicated companion mode to the §5 Nickname styling engine, this Clan Name Generator pairs clan-tag frames (TAG丨Name, [TAG]·Name, 『TAG』Name, 么TAG么Name, ★TAG★·Name, and invisible-space separators) with builder-written ready-made generic clan name lists.',
        'Every generated string reports both character count against the 16-character tag display rule and UTF-16 units with wide-glyph double-count warnings. Because a separate standalone character limit specifically for clan names could not be confirmed across two independent sources, no separate clan-name limit is stated.'
      ],
      keyPoints: [
        'Shared §5 Engine: Full Unicode font map, invisible-space workaround, and UTF-16 wide-glyph check.',
        'No Unverified Separate Limit: Explicitly refrains from inventing an unconfirmed clan-name character limit.',
        'Generic Ready-Made Lists: Builder-written Tactical, Predator, and Cosmic clan concepts with compact squad tags.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-uc-converter') {
    return {
      title: 'Editable Global USD & BGMI INR Store Ladders with Bonus-UC Rate Math',
      summary: 'Converts Unknown Cash bi-directionally and computes exact $/UC and ₹/UC across verified 6-pack ladders while keeping regional nuances and account separation clear.',
      paragraphs: [
        'Official PUBG Mobile Global (USD) and BGMI India (INR) UC packs award bonus UC alongside base UC across six verified tiers: 60, 325 (300+25), 660 (600+60), 1,800 (1,500+300), 3,850 (3,000+850), and 8,100 (6,000+2,100). Evaluating price against Total UC shows exact efficiency gains—from $0.01650/UC on the entry pack down to $0.01234/UC on the 8,100 UC bundle globally.',
        'Because regional stores sometimes list a 180 UC / $2.99 pack globally or higher Play Store / App Store INR tiers (₹89 / ₹449 / ₹899 / ₹2,400 / ₹4,999 / ₹9,999) in India, all pack prices are editable right inside the table. The excluded single-source 16,200 UC (~$199.99) tier is omitted, and BGMI UC never transfers to global PUBG Mobile accounts.'
      ],
      keyPoints: [
        'Total-UC Rate Basis: Divides pack cost by Base + Bonus UC for accurate $/UC and ₹/UC comparison.',
        'Editable Regional Tables: Adjust Global USD or BGMI INR store prices live to match any storefront.',
        'Strict Data Hygiene: Excludes the unverified 16,200 UC tier and clearly flags BGMI vs. Global account separation.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-uc-pack-optimizer') {
    return {
      title: 'Exact Dynamic-Programming Bundle Solver & Current A-Series Royale Pass Presets',
      summary: 'Finds the lowest-cost combination of 6 verified packs to meet any UC goal in Global USD or BGMI INR without relying on superseded legacy Royale Pass numbers.',
      paragraphs: [
        'Instead of guessing pack combinations or buying a single oversized pack, the optimizer runs an exact minor-currency integer dynamic program over your active Global USD or BGMI INR pack table to find the cheapest combination achieving Total UC ≥ Target UC.',
        'Verified presets cover current A-series Royale Pass goals—Elite Lv 1–50 (360 UC), Elite Lv 1–100 (720 UC, which returns up to 720 UC by Lv 100), and Elite Pass Plus (1,920 UC)—plus Rename Cards (180 UC) and Lucky Spin / Premium Crate benchmarks (60 UC single / 600 UC for 10 spins with no bulk discount, while noting ~10 UC daily first draws where available).'
      ],
      keyPoints: [
        'Zero Rounding Drift: Integer cents/paise DP solves exact optimal pack counts for any target from 1 to 250,000 UC.',
        'Single-Pack Comparison: Shows exact savings versus overshooting with a single larger tier.',
        'Current Verified Presets: Uses current A-series 360 / 720 / 1,920 UC tiers and excludes superseded legacy rates.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-gun-lab-calculator') {
    return {
      title: 'Verified 7-Level Materials + Paints Track & Honest RNG Estimate Scope',
      summary: 'Calculates exact Materials (up to 27) and Paints (up to 370) across the verified 7-level Gun Lab track without inventing fixed UC-per-level fees.',
      paragraphs: [
        'On the verified standard 7-level upgradable track—with M416 Glacier as the canonical example and the same step pattern published for The Fool—each level unlocks a distinct visual or gameplay perk using Materials and Paints: Basic Appearance (Lv 1: 0/0), Kill Effect (Lv 2: 2/25), Advanced Form (Lv 3: 3/40), Elimination Broadcast (Kill Message) (Lv 4: 4/55), On-Hit Effect (Lv 5: 5/70), Final Form (Lv 6: 6/80), and Loot Crate (Lv 7: 7/100), totaling 27 Materials and 370 Paints.',
        'Because Materials come from lucky spins, crates, and Royale Pass while Paints come from the pass, events, and dismantling, there is no fixed UC price per material. Published estimates for spinning to 27 Materials range roughly from ~45,000 to ~100,000 UC across sources due to RNG, so any money/UC projection remains off until you enter your own UC-per-material assumption—and only this verified 7-level track is modeled, noting other weapon classes or skins may use different step tables.'
      ],
      keyPoints: [
        'Verified 7-Level Totals: Exactly 27 Materials and 370 Paints from Level 1 to Level 7 Loot Crate.',
        'Inventory Subtraction: Subtracts owned Materials and Paints cleanly and clamps deficits at zero.',
        'No Hard-Coded Material UC Price: Optional RNG-labelled spend projection activates only when you enter your own UC/material estimate.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-damage-calculator') {
    return {
      title: 'Cross-Verified 24-Weapon Matrix (v4.7 / 3.8/3.9) & Chest-Core Ballistics',
      summary: 'Calculates exact damage per hit, shots to kill, TTK, and DPS across 24 weapons and Lv0–Lv3 armor with full single-source and patch disclosures.',
      paragraphs: [
        'Krafton does not publish an official weapon damage spreadsheet, so this calculator restricts its roster to the 24 weapons where at least two independent sources agree (cross-verified to patch v4.7; ballistics matrix 3.8/3.9). Chest shots form the verified core across Lv0 (0%), Lv1 (30%), Lv2 (40%), and Lv3 (55%) vests against a 100 HP unhealed target.',
        'Weapons with unresolved base-damage or fire-rate conflicts are excluded outright alongside range falloff curves. Where an alternate source disagrees cleanly on a single value (Beryl M762 44 vs ZG 46; SLR 58 vs PC guide 56) or RPM comes from a single matrix source († Vector 1200, UMP45 650), the tool flags those entries inline.'
      ],
      keyPoints: [
        'Exact TTK & DPS Equations: TTK = (ceil(100 / Dmg) − 1) × (60 / RPM), with shot 1 landing at t = 0.',
        '217G Model-Assumption Zones: Optional Head (2.3× AR/SMG, 2.5× bolt SR) and Limbs (0.60×, SMG 0.95×) kept separate from the verified Chest core.',
        'Per-Pellet Shotguns: S686 (24 × 9 = 216) and S12K (22 × 9 = 198) model individual pellet impacts accurately.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-weapon-duel') {
    return {
      title: 'Side-by-Side TTK Margin Analysis & Multi-Vest Breakpoint Comparison',
      summary: 'Compares any two of the 24 cross-verified PUBG Mobile & BGMI weapons head-to-head across Lv0–Lv3 armor to pinpoint TTK winners and shot-to-kill breakpoints.',
      paragraphs: [
        'Raw weapon DPS tells only half the story in 100 HP gunfights because Time-to-Kill depends on discrete whole bullets starting at t = 0. Crossing a damage breakpoint—such as Beryl M762 dealing 26.4 damage per Lv2 chest hit for a 4-shot kill versus M416 dealing 24.6 for 5 shots—produces an immediate 85ms TTK advantage (258ms vs 343ms).',
        'Every duel evaluates both weapons on the exact same Lv0–Lv3 protection (0%, 30%, 40%, 55%) and tabulates TTK across all four armor levels so you can spot where higher-damage 7.62 rifles pull ahead of 5.56 weapons as vest tier increases.'
      ],
      keyPoints: [
        'Exact Millisecond Margins: Declares the faster TTK winner and exact ms/s gap when both weapons have verified fire intervals.',
        'All-Armor Matrix: Displays Lv0 through Lv3 outcomes simultaneously to reveal shot-count breakpoints.',
        'Verified Scope Transparency: Surfaces patch v4.7 (3.8/3.9), single-source RPM (†), and Beryl/SLR conflict notes.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-kd-calculator') {
    return {
      title: 'Pure Match Arithmetic, Zero-Division Safety & Target KD Kill Projections',
      summary: 'Calculates exact KD ratio, Win %, Headshot %, Average Damage, and kills required for a higher target KD directly from your in-game profile totals.',
      paragraphs: [
        'Every statistic is evaluated with exact arithmetic on your entered profile numbers: KD ratio = kills / deaths, Win % = wins / matches × 100, Headshot % = headshots / kills × 100, and Average Damage = total damage / matches. When deaths = 0, total kills are displayed as your KD with an explanatory notice, and zero matches or zero kills safely display N/A.',
        'Target KD projections hold current deaths constant (max(0, ceil(Target_KD × deaths) − kills)) so you see the exact remaining kill deficit required to reach benchmarks like 4.00, 5.00, or 6.00 KD.'
      ],
      keyPoints: [
        'Exact Zero-Division Handling: Cleanly handles 0 deaths, 0 kills, and 0 matches.',
        'Target KD Deficit Solver: Computes exact additional kills needed with deaths fixed.',
        'Zero Guessed Mechanics: Pure user-input match math without speculative formulas.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-rank-points-planner') {
    return {
      title: 'Editable Season Tier Table, Ace Promotion Match Gates & Live Top 500 Conqueror Rule',
      summary: 'Plans push matches and hours from your personal RP/match rate across verified Gold–Ace Dominator thresholds while respecting seasonal Promotion Match streaks.',
      paragraphs: [
        'Because Krafton does not publish a fixed per-match RP formula, this planner computes exact matches needed (ceil(RP needed / avg RP)) and grind hours from your own realistic RP/match and match duration. Verified tier floors agree from Gold upward (Gold 2,200 through Ace Dominator 5,200), while Bronze and Silver default to the most-published 1,000 / 1,700 pair in an editable table with full conflict transparency (1,000 vs 1,200 vs 1,500; 1,700 vs 1,800).',
        'Under v4.2 / Season 28+ (Jan 2026) rules, hitting Ace (4,200), Ace Master (4,700), or Ace Dominator (5,200) RP floors also requires completing consecutive placement Promotion Match streaks—and Conqueror remains strictly a live Top 500 per server/mode leaderboard gate with no hard-coded RP number.'
      ],
      keyPoints: [
        'No Hard-Coded Conqueror Points: Explicitly treats Conqueror as live Top 500 per server/mode.',
        'Promotion Match Gates Surfaced: Ace (Top 15/8 × 3), Ace Master (Top 12/6 × 4), Ace Dominator (Top 10/5 × 5).',
        'Editable Seasonal Table: Adjust any Bronze–Ace Dominator floor RP in-place.'
      ]
    };
  }

  if (tool.id === 'pubg-mobile-lucky-spin-simulator') {
    return {
      title: 'Geometric Spin Odds, Hard-Pity Budgets & Escalating Cost Summation',
      summary: 'Models any Lucky Spin or crate event using user-entered drop rates, pity limits, spins already done, first-draw discounts, and escalating price schedules.',
      paragraphs: [
        'Because every PUBG Mobile & BGMI Lucky Spin and crate event uses distinct probabilities and pity rules, the simulator keeps all event parameters user-editable around standard 60 UC/spin (600 UC 10-spin) defaults. Geometric math computes P(≥1 success in n spins) = 1 − (1 − p)^n, expected spins (1/p), and 50% median spins (ceil(ln 0.5 / ln(1 − p))).',
        'When a hard pity guarantee G is enabled, worst-case remaining spins and UC costs adjust cleanly for spins already completed, optional 10 UC first-draw discounts, or full escalating per-spin schedules—and link directly to USD/INR top-up pack bundles.'
      ],
      keyPoints: [
        'Exact Probability Formulas: Computes hit probability, 1/p mean, and ceil(ln 0.5 / ln(1 − p)) median.',
        'Flexible Cost Engines: Handles flat 60 UC, 10 UC first-draw discounts, and escalating price schedules.',
        'Pity & Progress Aware: Adjusts worst-case remaining UC for spins already completed.'
      ]
    };
  }

  if (tool.gameId === 'pubg-mobile' && tool.badge === 'Scheduled') {
    return {
      title: `${tool.name} — Scheduled PUBG Mobile & BGMI Module`,
      summary: 'Registered in the PUBG Mobile & BGMI hub directory and scheduled for upcoming implementation with verified game data.',
      paragraphs: [
        `${tool.name} is registered under the PUBG Mobile & BGMI suite at its permanent URL so hub navigation and sitemap coverage stay consistent across batches. No placeholder calculations or unverified numbers are shown until its dedicated data module is built.`,
        'While this module is scheduled, the live PUBG Mobile & BGMI Sensitivity Generator is ready to configure all five sensitivity slider groups, ±5% Training Ground tuning, and §1b sanity checks.'
      ],
      keyPoints: [
        'Registered Route: Permanently indexed in the PUBG Mobile & BGMI hub and sitemap.',
        'Zero Invented Data: Scheduled modules avoid approximate or placeholder formulas.',
        'Live Companion Tool: Visit /tools/pubg-mobile-sensitivity-generator for full 5-group sensitivity profiles.'
      ]
    };
  }

  if (tool.id === 'free-fire-sensitivity-generator') {
    return {
      title: 'OB44 (0–200) Sensitivity Architecture, Community RAM Tiers & Built-In Headshot Tuner',
      summary: 'Configures all six Free Fire & Free Fire MAX sliders (General, Red Dot, 2x, 4x, Sniper, Free Look) plus Fire Button Size (30–60%) using §1a/§1c Community Presets bounded by §1b sanity ranges.',
      paragraphs: [
        'Since the 16 Apr 2024 OB44 patch, Free Fire and Free Fire MAX run on a 0–200 slider scale across six touch sliders—with no gyroscope setting anywhere in the game. Because Garena publishes no official default sensitivity values and saves sliders per-device (not per-account), this tool anchors to the labeled §1a COMMUNITY PRESET (180 / 172 / 160 / 145 / 90 / 75 and 49% Fire Button) alongside SensiAI Pro’s §1c RAM-tier community tables (2–3 GB, 4–6 GB, 8–12 GB+ with Android DPI signals).',
        'Following the verified direction across four independent sources, weaker/low-RAM/lower-FPS devices scale higher to compensate for touch latency and frame pacing, while stronger flagship phones scale lower. Every generated or adjusted slider stays bounded by [0, 200] and §1b sanity ranges, with out-of-range values clamped and explicitly flagged. The integrated Headshot & Drag Sensitivity Tuner lets players resolve overshoot, chest-lock, scope shake, and slow tracking immediately.'
      ],
      keyPoints: [
        'Six 0–200 OB44 Sliders + Fire Button 30–60%: General, Red Dot, 2x, 4x, Sniper, Free Look (zero gyroscope option).',
        'Labeled COMMUNITY PRESETS: Exact §1a defaults and §1c RAM-tier midpoints (e.g. 2–3 GB → 193 / 189 / 185 / 178 / 113 / 88).',
        '§1b Sanity Clamping & Integrated Tuner: Bounds out-of-range outputs and applies verified ±5 / −10 drag symptom fixes.'
      ]
    };
  }

  if (tool.id === 'free-fire-headshot-sensitivity-tuner') {
    return {
      title: 'Verified Drag-Headshot Symptom Tuning on the Free Fire OB44 0–200 Scale',
      summary: 'Applies three-source verified symptom rules (−5 over head, +5 General & Red Dot chest stop, −10 scope shake, +5 slow tracking, −5 all too high) inside the live Sensitivity Generator.',
      paragraphs: [
        'When drag headshots miss in Free Fire or Free Fire MAX, random slider guessing usually ruins muscle memory across other optics. This tuner applies five cross-verified rules (TalkEsport, redgame, sensitivitygenerator/Trucoman) directly to your active 0–200 profile: −5 on the active scope if your drag flies over the head, +5 to General & Red Dot if your drag stalls at the chest, −10 on a shaky scope, +5 if tracking feels sluggish, and −5 across all sliders if everything feels too fast.',
        'Every adjustment respects the 0–200 OB44 caps and §1b sanity ranges (for example, preventing 4x Scope from drifting past 120–145), flags clamped sliders clearly, and works alongside the 30–60% Fire Button Size slider without any non-existent gyroscope settings.'
      ],
      keyPoints: [
        'Verified 3-Source Symptom Fixes: −5 over head, +5 General & Red Dot chest lock, −10 scope shake, +5 slow track, −5 all too high.',
        'Worked Verification: Red Dot 172 → 167 (−5 over head); General 180 → 185 (+5 stops at chest).',
        'Per-Device & Zero Gyroscope: Built directly into the OB44 Sensitivity Generator with 0–200 bounds and §1b flags.'
      ]
    };
  }

  if (tool.id === 'free-fire-sensitivity-scale-converter') {
    return {
      title: 'Piecewise-Linear OB44 (0–100 ↔ 0–200) Per-Slider Scale Approximation',
      summary: 'Converts all six Free Fire & MAX sensitivity sliders bi-directionally between pre-OB44 (0–100) and OB44+ (0–200) using merged redgame & Trucoman anchor pairs—explicitly not a flat 2× multiplier.',
      paragraphs: [
        'When Garena doubled the maximum sensitivity slider from 100 to 200 in the 16 Apr 2024 OB44 update, community testing quickly showed that simply doubling legacy values breaks muscle memory—especially on Free Look (where legacy 85 maps to 120 rather than 170) and General (where 95 maps to 185, not 190). This converter implements a builder’s piecewise-linear approximation interpolated through verified anchor pairs from redgame and sensitivitygenerator/Trucoman across General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, and Free Look.',
        'Because every segment is strictly monotonic between (0, 0) and (100, 200), forward (0–100 → 0–200) and reverse (0–200 → 0–100) conversions invert cleanly. Outputs always stay within [0, 200] (or [0, 100] in reverse), automatically flag values outside §1b phone-average sanity bands (such as General 50 → 97), and offer an optional §1b clamp toggle without any non-existent gyroscope sliders.'
      ],
      keyPoints: [
        'Verified Non-Linear Anchors: General 95 → 185, Free Look 85 → 120 (never 170), General 50 → 97 (50 × 185/95).',
        'Labeled Approximation Model: Explicitly presents §3 piecewise-linear interpolation as a builder’s model derived from published pairs.',
        'Exact Round-Trip & §1b Flags: Reverses 185 → 95 and 200 → 100 while flagging out-of-band inputs against §1b ranges.'
      ]
    };
  }

  if (tool.id === 'free-fire-device-sensitivity-converter') {
    return {
      title: 'Physical Thumb-Travel & FPS Scaling Across Phones and Tablets (Community Model)',
      summary: 'Translates your OB44 (0–200) Free Fire & MAX sliders between screen diagonals (inches) and frame rates (30–120 FPS) using published iPhone 14/15 anchor deltas.',
      paragraphs: [
        'Free Fire saves sensitivity sliders locally per device, not on your account—so switching from a compact 6.1″ 120 FPS phone to a 6.7″ flagship, a 60 FPS mid-ranger, or an 11″ tablet immediately alters how far a swipe moves your crosshair. Anchored to published iPhone 14 Pro / 15 (6.1″) and Pro Max / Plus (6.7″) community tables at 60 FPS and 120 FPS, this community model scales every slider cleanly by diagonal change (−6 per +0.6″ on General/Red Dot, −5 on 4x) and refresh-rate delta (+15 General, +14 Red Dot, +12 4x from 120 → 60 FPS).',
        'Every conversion keeps all six sliders strictly inside [0, 200], displays the individual Screen Δ and FPS Δ contributions, checks each output against §1b phone-average sanity bands with optional clamping, and excludes gyroscope settings completely since Free Fire has no gyroscope sensitivity slider.'
      ],
      keyPoints: [
        'Published iPhone 14/15 Anchor Deltas: General 170 (6.1″, 120 FPS) → 164 (6.7″, 120 FPS) and 179 (6.7″, 60 FPS, within ±1 of 178).',
        'Transparent Screen Δ & FPS Δ Split: Separates physical display scaling from 30/40/60/90/120 FPS touch-pacing offsets.',
        'Strict [0, 200] Bounds & Zero Gyroscope: Enforces OB44 caps, flags §1b outliers, and keeps touch-only Free Fire parity.'
      ]
    };
  }

  if (tool.id === 'free-fire-evo-gun-token-calculator') {
    return {
      title: 'Verified 8-Level Evo Token Ladder, Universal Tokens & Editable Diamond Rates',
      summary: 'Computes exact per-step and cumulative Evo gun upgrade tokens (30 to 700 per level) across L1–L8, subtracts already-spent or owned tokens (clamped at 0), and estimates diamonds at an editable 10💎/token baseline.',
      paragraphs: [
        'Verified across six independent Free Fire & Free Fire MAX sources, every standard Evo gun follows a strict token curve: 30 (L1→2), 60 (L2→3), 120 (L3→4), 240 (L4→5), 400 (L5→6), and 600 (L6→7) for 1,450 tokens cumulative, with newer Evo weapons adding a 700-token L7→L8 tier for 2,150 total. Each Evo gun has its own signature token, while guns without a special active track rely on Universal Evo tokens.',
        'At the BitTopup reference rate of ≈10💎 per Universal Evo token (kept fully editable so you can reflect store bundles or discounts), a fresh L1→L7 upgrade totals 14,500💎—the exact figure feeding the Diamond Economy suite—closely matching the ~16,000💎 MP40 "Predatory Cobra" token-only community anchor (excluding Evo Vault unlock spin costs).'
      ],
      keyPoints: [
        'Verified Ladder Totals: L1→L7 = 1,450 tokens (14,500💎 at 10💎/token); L1→L8 newer guns = 2,150 tokens (21,500💎).',
        'Exact Mid-Track & Owned Math: L4 (210 spent)→L7 = 1,240 tokens (12,400💎); L5→L8 = 1,700 tokens (17,000💎).',
        'Editable Diamond Rate & Sanity Anchor: Universal Evo ≈10💎/token default plus explicit ~16,000💎 MP40 token-only note.'
      ]
    };
  }

  if (tool.id === 'free-fire-diamonds-money-converter') {
    return {
      title: 'Editable USD & INR §6a Pack Tables and Bi-Directional Rate Engine',
      summary: 'Converts Free Fire diamonds to USD or INR via the cheapest §6a pack mix (and budgets back to diamonds), displaying $ per 100💎 and ₹ per 💎 across editable dated reference defaults.',
      paragraphs: [
        'Every verified Free Fire top-up ladder uses six official pack sizes: 100, 310, 520, 1,060, 2,180, and 5,600 diamonds. Because live regional prices vary between Google Play, App Store, taxes, and first-top-up double-diamond promos, both USD ($0.99–$49.99) and INR (₹80–₹4,000) tables ship as editable dated reference defaults rather than fixed live quotes.',
        'Conversions evaluate exact bundle totals and effective rates—matching verified checks such as 100💎 → $0.99 ($0.99 per 100💎), 310💎 → $2.99, and 5,600💎 → $49.99 ($0.89 per 100💎 USD) or ₹4,000 (₹0.71 per 💎 INR)—while excluding reseller 11,500💎 tiers, PKR reseller rates, and unverified BRL/IDR numbers.'
      ],
      keyPoints: [
        'Verified 6-Tier Ladder: 100 / 310 / 520 / 1,060 / 2,180 / 5,600 across editable USD and INR tables.',
        'Clear Unit Rates: Displays $ per 100💎 ($0.89–$0.99) and ₹ per 💎 (₹0.71) live alongside bonus edits.',
        'Strict Data Hygiene: Excludes 11,500💎 & PKR reseller pricing; no hardcoded unverified BRL/IDR quotes.'
      ]
    };
  }

  if (tool.id === 'free-fire-diamond-cost-calculator') {
    return {
      title: 'Goal-to-Money Estimator Synced With §6b Store Goals & Evo L1→L7 Tokens',
      summary: 'Prices Booyah Pass Premium (399💎), Premium Plus (899💎), Name Change Card (390💎), Guild Rename (500💎), Evo Vault Spins (20💎), and Evo L1→L7 Tokens (14,500💎) into cheapest USD or INR packs.',
      paragraphs: [
        'Instead of dividing linearly by a single pack rate, this calculator solves the cheapest discrete pack combination from the editable §6a USD or INR ladder that meets or exceeds your goal—showing real out-of-pocket spend, total diamonds credited, exact leftover diamonds, and effective unit rate.',
        'Preserving cross-tool parity, its Evo Gun L1→L7 preset pulls the exact 14,500💎 figure (1,450 tokens × 10💎 editable default) from the Evo Gun Token Calculator, resolving cleanly to $130.95 USD with 40💎 leftover, alongside Booyah Pass Plus (899💎 → $8.97) and Name Change Card (390💎 → ₹330).'
      ],
      keyPoints: [
        'All §6b Presets Included: Booyah Pass 399/899, Name Change 390, Guild Rename 500, Evo Spin 20, Evo L1→L7 14,500💎.',
        'Verified Bundle Outputs: 899💎 USD → $8.97 (31💎 left); 390💎 INR → ₹330 (20💎 left); 14,500💎 USD → $130.95 (40💎 left).',
        'Editable Dated Reference Ladder: Adjust prices or first-top-up double bonuses anytime.'
      ]
    };
  }

  if (tool.id === 'free-fire-diamond-pack-optimizer') {
    return {
      title: 'Minimum-Spend Diamond Pack Optimizer With Least-Leftover Tie-Breaking',
      summary: 'Finds the cheapest §6a USD or INR pack mix reaching any custom diamond target while minimising excess leftover diamonds and showing per-tier unit cost.',
      paragraphs: [
        'Garena’s pack denominations leave awkward gaps—buying a single 1,060💎 INR pack for an 800💎 goal wastes ₹160 compared to splitting 520 + 3×100 (820💎 for ₹640), just as hitting 399💎 in USD resolves cleanly to 310 + 100 (410💎 for $3.98).',
        'The optimizer evaluates the editable USD and INR ladders to minimise total cash spend, tie-break on least leftover diamonds, display effective cost per diamond alongside per-pack unit rates, and keep store price/bonus overrides open to adjust for Play Store vs App Store differences.'
      ],
      keyPoints: [
        'Min-Cost, Min-Leftover Solver: INR 800💎 → 520 + 3×100 = 820💎 (₹640); USD 399💎 → 310 + 100 = 410💎 ($3.98).',
        'High-Volume Evo Parity: USD 14,500💎 → 2×5,600 + 2,180 + 1,060 + 100 = 14,540💎 ($130.95, 40💎 left).',
        'Transparent Editable Ladder: Dated USD & INR defaults with custom bonus-diamond fields.'
      ]
    };
  }

  if (tool.id === 'free-fire-nickname-generator') {
    return {
      title: '12-Unit UTF-16 Nickname Validation, Double-Width Glyphs & U+3164 Spacing',
      summary: 'Applies Unicode font maps, decorative frames, and symbol sets while tracking exact UTF-16 stored units against Free Fire’s 12-unit ceiling before you spend a 390💎 Name Change Card.',
      paragraphs: [
        'Verified across five independent sources, Free Fire and Free Fire MAX enforce a strict 12-unit stored UTF-16 cap on nicknames. Standard letters and BMP symbols count as 1 stored unit, while wide bold, cursive script, and double-struck astral glyphs consume 2 stored UTF-16 units each—meaning five bold letters (10 units) plus a 2-unit frame hits the 12-unit ceiling immediately.',
        'Because normal ASCII spaces are rejected in Free Fire player names, the generator automatically flags any normal space and provides one-click conversion or copying of the U+3164 Hangul filler invisible-space glyph (1 unit), helping players avoid wasting a Name Change Card (390💎).'
      ],
      keyPoints: [
        'Exact UTF-16 Code-Unit Counter: Flags >12 stored units and warns when wide glyphs count double.',
        'U+3164 Invisible Space Fix: Detects invalid ASCII spaces and suggests 1-unit Hangul filler.',
        '390💎 Pre-Spend Guardrail: Built specifically to catch limit or space errors before card consumption.'
      ]
    };
  }

  if (tool.id === 'free-fire-guild-name-generator') {
    return {
      title: 'Guild Tag Frames, 3–12 Unit Validation & Dissenting Limit Transparency',
      summary: 'Extends the §10 Unicode styling engine to squad tags and guild names validated at 3–12 characters (12 stored UTF-16 units max), surfacing guild rename costs (500💎) and unverified limit dissent.',
      paragraphs: [
        'Verified Free Fire guild naming rules allow symbols across a 3–12 character window validated at 12 stored UTF-16 units—so the same wide-glyph double-counting and U+3164 invisible-space constraints apply equally to guilds and individual nicknames. Claims of 20- or 25-character guild caps in some community guides remain dissenting and unverified.',
        'Using generic squad presets and compact tag frames (`『TAG』Name`, `TAG·Name`, `TAG丨Name`), guild leaders can verify their exact UTF-16 stored-unit footprint and spacing before paying the 500💎 Guild Store rename fee (§6b & §10).'
      ],
      keyPoints: [
        'Verified 3–12 Char / 12-Unit Rule: Flags dissenting 20/25-char guide claims as unverified.',
        'Same Unicode & UTF-16 Engine: Tracks double-unit wide fonts and invalid ASCII spaces live.',
        '500💎 Guild Store Cost Note: Clearly distinguishes Guild rename cost (500💎) from Name Change Card (390💎).'
      ]
    };
  }

  if (tool.id === 'free-fire-damage-ttk-calculator') {
    return {
      title: 'OB55 Ballistics Core: NKB Armor Penetration, Fire Intervals & Conflicting Vest Models',
      summary: 'Calculates combat TTK, shots to kill, and burst DPS for Free Fire & Free Fire MAX weapons using the verified NKB armor mitigation formula and editable community armor presets.',
      paragraphs: [
        'Free Fire combat calculations depend on three interacting components: cyclical fire intervals (60 / RPM), discrete shots to kill (ceil(HP / netDamage)), and time-to-kill ((shots − 1) × interval), reflecting the fact that the initial trigger pull inflicts damage immediately at t = 0s. Under the single-source verified AK anchor (61 base damage, 560 RPM) against a standard 200 HP target, 4 shots land with a TTK of 0.32s and burst DPS of 569.',
        'Because datamined armor values across community sources conflict—calculators.games uses 25%/50%/65% for Level 1–3, older guides cite 33%/50%/66%/70%, and NKB tests show Level 3 at 55%—this engine exposes all three as editable presets with zero invented data. Furthermore, weapon Armor Penetration (AP) multiplicatively reduces the vest’s percentage reduction via the NKB formula: Net Mitigation = Base Vest Reduction × (1 − AP). For instance, a 50-damage hit against a Level 3 vest (55%) with 77% AP suffers only 12.65% net mitigation, delivering 43.7 damage per hit. Craftland head multipliers are excluded in favor of standard Battle Royale body-shot physics, and Patch OB51’s removal of Level 4 vests is fully honored.'
      ],
      keyPoints: [
        'Verified §11a Core Math: Fire interval = 60 / RPM; shots = ceil(200 / netDmg); TTK = (shots − 1) × interval; DPS = dmg × RPM / 60.',
        'NKB AP Mitigation Formula: Net Vest % = baseVest × (1 − AP); 50 dmg vs Lv3 vest (55%) with 77% AP = 12.65% net mitigation (43.7 dmg).',
        'Transparent Armor Presets: Editable calculators.games, Old Guides, and NKB models; OB51 removal of Lv4 vest strictly respected.'
      ]
    };
  }

  if (tool.id === 'free-fire-weapon-comparison') {
    return {
      title: 'Side-by-Side TTK Duels, Overkill Tie-Breakers & §11c In-Game Stat Ratings',
      summary: 'Pits any two Free Fire loadouts head-to-head on identical armor and target HP conditions while separating confirmed HP combat damage from 0–100 in-game armory rating bars.',
      paragraphs: [
        'In Free Fire gunfights, weapons with equal fire cycles can require the exact same number of bullets to eliminate a standard 200 HP opponent. When comparing an AK (61 damage, 560 RPM) and an M4A1 (53 damage, 560 RPM) with no vest, both eliminate the target in exactly 4 shots and 0.32s TTK. Our duel engine breaks this tie by evaluating burst DPS—awarding the victory to the AK (569 DPS vs 495 DPS) because its +74 DPS overkill buffer offers superior lethality against boosted health or defensive abilities.',
        'Crucially, the tool includes a multi-source verified §11c In-Game Stat-Bar Ratings reference table (covering AK, Groza, M4A1, SCAR, MP40, Vector, and AWM) but explicitly labels these numbers as 0–100 developer ratings rather than raw HP damage. This prevents common misconceptions where players mistake an in-game rating of 61 Damage for raw bullet damage in every mode. Users can also simulate independent armor penetration across weapons to reveal how AP shifts TTK against Level 3 armor.'
      ],
      keyPoints: [
        'Head-to-Head Duel Engine: Winner determined by lowest TTK; ties broken by burst DPS (e.g. AK 569 DPS beats M4A1 495 DPS at matching 0.32s TTK).',
        'Official §11c Stat-Bar Table: 0–100 ratings displayed for reference alongside 2+ source agreement text and one-click duel loaders.',
        'Fair Testing Environment: Identical target HP (200), shared vest level presets, and independent weapon AP controls.'
      ]
    };
  }

  if (tool.id === 'free-fire-kd-stats-calculator') {
    return {
      title: 'Career Ratio Arithmetic, Zero-Death Handling & Target KD Kill Projections',
      summary: 'Applies pure profile arithmetic for Free Fire & Free Fire MAX KD ratio, Booyah Win %, Headshot %, Average Damage, and exact kills required to hit a target KD.',
      paragraphs: [
        'Free Fire & Free Fire MAX profile statistics derive cleanly from raw cumulative totals without hidden weighting: KD equals Kills divided by Deaths, Booyah Win % equals (Booyahs / Matches) × 100, Headshot % equals (Headshots / Kills) × 100, and Average Damage equals Total Damage divided by Matches. On a typical 500-match Battle Royale profile with 2,150 kills, 480 deaths, 62 Booyahs, and 860 headshots, those equations yield a 4.48 KD, 12.4% Win Rate, and 40.0% Headshot Rate.',
        'Two built-in guardrails keep ratio tracking accurate. First, when Deaths = 0—common at the start of a ranked reset—division by zero is bypassed and total Kills are displayed directly as KD alongside an explicit notice. Second, the Target KD planner computes ceil(targetKD × deaths) − kills holding deaths constant (for example, +250 kills to turn 2,150/480 into 2,400/480 = 5.00 KD), giving pushers a concrete elimination goal before each session.'
      ],
      keyPoints: [
        'Pure Arithmetic Verification: KD = kills / deaths, Win % = Booyahs / matches × 100, HS % = headshots / kills × 100, Avg Dmg = damage / matches.',
        'Zero-Division Safety: Displays Kills directly as KD when deaths = 0 and flags mismatched Booyah or headshot totals.',
        'Target KD Planner: Calculates exact remaining kills via ceil(targetKD × deaths) − kills with deaths held constant.'
      ]
    };
  }

  if (tool.id === 'free-fire-evo-vault-spin-simulator') {
    return {
      title: 'Rotating Evo Vault Economics, Binomial Spin Odds & Combined §5 L1→L7 Costing',
      summary: 'Models Luck Royale and Evo Vault spin costs across singles and bundles, cumulative hit odds for user-entered rates, hard pity guarantees, and total diamond budgets with Evo Gun upgrades.',
      paragraphs: [
        'Because Free Fire Luck Royale and Evo Vault events rotate monthly—and Garena does not publish official Evo Vault drop percentages—every spin price, bundle structure, guarantee cap, and drop rate in this calculator is editable. Under standard Evo Vault defaults (20💎 single spin, 200💎 10+1 bundle yielding 11 spins, 50-spin guarantee), reaching the 50-spin cap via singles costs 1,000💎, whereas optimizing with 4× 11-spin bundles plus 6 singles reduces the worst-case unlock cost to 920💎 (saving 80💎), and regional servers offering a 5-spin bundle at 90💎 reach 50 spins for 900💎.',
        'When testing non-pity probability with a user-entered rate p, cumulative odds follow P(≥1 in n) = 1 − (1 − p)^n, with expected mean spins equal to 1 / p (for example, a 2% rate yields 63.58% hit odds in 50 spins and a 50-spin / 1,000💎 single-spin mean). Crucially, unlocking an Evo Gun base skin is only the entry price: pairing the 50-spin guarantee with §5 Evo Token math (1,450 tokens × 10💎 = 14,500💎 for Level 1→7, or 2,150 tokens = 21,500💎 for Level 1→8) exposes the true 15,420💎–15,500💎 L1→L7 total budget before spending.'
      ],
      keyPoints: [
        'Optimal Bundle Mix: Evaluates 10+1 (11-spin @ 200💎 → 920💎) and regional 5-spin (@ 90💎 → 900💎) mixes vs 1,000💎 singles.',
        'Transparent Pity & Drop Rate Math: P(≥1) = 1 − (1 − p)^n and 1 / p mean spins use only user-entered rates (no fabricated Evo Vault odds).',
        'Combined §5 Evo Budget: Adds 50-spin unlock guarantee directly to L1→L7 (1,450 tokens = 14,500💎) or L1→L8 (2,150 tokens = 21,500💎) upgrade costs.'
      ]
    };
  }

  if (tool.id === 'free-fire-rank-push-planner') {
    return {
      title: 'BR Ranked Sub-Tier Floors, Pacing Math & Regional Top 300 Grandmaster Gate',
      summary: 'Maps Battle Royale Ranked divisions from Bronze I (1,000 RP) to Master (6,000+ RP) and calculates matches and hours needed using your own average RP per match.',
      paragraphs: [
        'Free Fire BR Ranked sub-tier floors from Bronze I (1,000 RP) through Master (6,000+ RP) agree across Dot Esports, freefirehub sub-tier floors, and gamesroid—progressing in 100 RP steps across Bronze and Silver, 125 RP steps across Gold (1,600–2,099) and Platinum (2,100–2,599), and 150 RP steps across Diamond (2,600–3,199). Note that freefirehub’s summary range column conflicts slightly with its own sub-tier floors in a few rows, so verified division floors are used exclusively (for example, 1,975 RP lands in Gold IV, and 3,199 RP lands in Diamond IV—1 point below Heroic).',
        'Heroic begins at 3,200 RP as a single unified tier tracked by Heroic Stars up to Master at 6,000+ RP, while Grandmaster has NO fixed RP cutoff—it is awarded strictly to the Top 300 players on your regional live leaderboard. Because Garena publishes no official per-match BR Ranked RP formula, this planner avoids synthetic placement/kill point guesses and computes matches = ceil((targetRP − currentRP) / userAvgRpPerMatch) directly from your recorded average RP gain.'
      ],
      keyPoints: [
        'Verified §14 Floors: Bronze I 1,000 · Silver I 1,300 · Gold I 1,600 · Platinum I 2,100 · Diamond I 2,600 · Heroic 3,200 (single tier) · Master 6,000+.',
        'Grandmaster Gate Warning: Strictly Top 300 on the regional live leaderboard—never a hardcoded RP number.',
        'Honest Pace Projection: Uses ceil(RP needed / user avg RP per match) and minutes per match with zero invented Garena RP formulas.'
      ]
    };
  }

  if (tool.gameId === 'free-fire' && tool.badge === 'Scheduled') {
    const stepSummary = (tool.howToGuide?.steps || [])
      .map(s => `${s.title}: ${stripTrailingPeriod(stripMathDelimiters(s.description))}`)
      .join(' ');
    const tagFocus = (tool.tags || []).slice(0, 4).join(', ');
    const faqNote = tool.faqs?.[0]?.answer ? ensurePeriod(stripMathDelimiters(tool.faqs[0].answer)) : '';
    return {
      title: `${tool.name} — Planned ${tool.formulaExplained.title}`,
      summary: `${ensurePeriod(stripMathDelimiters(tool.shortDescription))} Planned coverage spans ${tagFocus || 'Free Fire & Free Fire MAX'}.`,
      paragraphs: [
        `${ensurePeriod(stripMathDelimiters(tool.description))} Within the Free Fire & Free Fire MAX suite, ${tool.name} targets ${tagFocus || tool.name} without relying on unverified community estimates.`,
        `${stepSummary ? `Planned workflow stages cover ${stepSummary} ` : ''}${ensurePeriod(stripMathDelimiters(tool.formulaExplained.details))} ${faqNote}`.trim()
      ],
      keyPoints: [
        `Module Scope (${tool.name}): ${ensurePeriod(stripMathDelimiters(tool.shortDescription))}`,
        `Planned Topics: ${tagFocus || 'Verified Free Fire & Free Fire MAX formulas'}`,
        `Hub Companion: Cross-linked with ${tool.relatedToolIds.slice(0, 2).join(' and ')} inside /games/free-fire.`
      ]
    };
  }

  if (tool.id === 'lol-rp-to-usd-converter') {
    return {
      title: 'Verified NA RP Bundle Ladder, Least-Leftover Optimization & Skin Tiers',
      summary: 'Solves the lowest-cost combination across the six verified NA RP bundles ($4.99–$99.99, set 19 Aug 2022) for any RP target, or maximizes purchasable RP for any USD budget.',
      paragraphs: [
        'League of Legends uses six discrete NA Riot Points packs: $4.99 (575 RP, 115 RP/$), $10.99 (1,380 RP, 126 RP/$), $21.99 (2,800 RP, 127 RP/$), $34.99 (4,500 RP, 129 RP/$), $49.99 (6,500 RP, 130 RP/$), and $99.99 (13,500 RP, 135 RP/$). Set on 19 August 2022 and untouched by Riot’s 2024 regional adjustments, these NA tiers remain valid through 2026 (EUR stores share the same numbers in €). Uncorroborated single-source mega-packs are intentionally excluded.',
        'Rather than dividing your target RP by an approximate flat rate, the converter solves the exact integer bundle combination minimizing out-of-pocket USD while tie-breaking equal costs on the least leftover RP. That surfaces exact savings such as 1,820 RP Legendary skins costing $15.98 (575 + 1,380 = 1,955 RP, 135 RP leftover) instead of $21.99, and 1,350 RP Epic skins costing $10.99 (1 × 1,380 RP, 30 RP leftover). One-tap skin presets also highlight Gun Goddess Miss Fortune (2,775 RP) alongside standard Ultimate skins (3,250 RP) and Champion BE RP tiers (260–975 RP).'
      ],
      keyPoints: [
        'Verified 6-Tier NA Ladder: $4.99 (575) up to $99.99 (13,500 RP, 135 RP/$) — reference prices set 19 Aug 2022.',
        'Exact Worked Checks: 1,820 RP Legendary → $15.98 (135 RP left); 1,350 RP Epic → $10.99 (30 RP left).',
        'Complete Skin & Champion Tiers: Chroma 290 to Ultimate 3,250 (plus 2,775 RP GG Miss Fortune) and 260–975 RP champion tiers.'
      ]
    };
  }

  if (tool.id === 'lol-lp-calculator') {
    return {
      title: 'Season 3 2026 Division Distance, Net LP Expected Value & Break-Even Win Rate',
      summary: 'Projects exact net LP, games required, estimated hours, and break-even win rates from user-entered LP gains and losses across Iron–Challenger.',
      paragraphs: [
        'League of Legends spans 10 ranked tiers (Iron, Bronze, Silver, Gold, Platinum, Emerald, Diamond, Master, Grandmaster, Challenger). Iron through Diamond each contain 4 divisions (IV lowest to I) of 100 LP apiece with full LP overflow carry and no promotion series, while Master begins at 100 LP in Diamond I with 3 demotion-protected games (falling below 0 LP drops to Diamond I at 25 / 50 / 75 LP depending on games played and MMR). In Season 3 2026, Grandmaster carries a 400 LP floor (raised from 200 in Season 2 2026) and Challenger carries an 800 LP floor (raised from 500), both also requiring more LP than the region’s lowest-ranked occupant on a 24-hour refresh cycle.',
        'Because LP gains and losses depend on hidden MMR and cannot be honestly predicted from rank alone, this calculator takes your observed average +LP per win, −LP per defeat, win rate %, and average game length directly. Expected LP per game equals (Win Rate × Gain) − ((1 − Win Rate) × Loss), giving games needed = ceil(Net LP / Net LP per Game) when positive—or flagging targets as unreachable alongside exact break-even win rate = Loss / (Gain + Loss) × 100 when net LP per game is zero or negative.'
      ],
      keyPoints: [
        'Verified Worked Check: Gold II 50 LP → Platinum IV = 150 LP; at +20/−20 LP & 55% WR (+2/game) → 75 games; 50% WR = unreachable.',
        'Season 3 2026 Apex Floors: Grandmaster 400 LP & Challenger 800 LP (plus regional cutoff; NA/EUW/KR/SEA 700 GM / 300 Chall seats).',
        'Zero MMR Fabrication: Uses user-entered LP gain/loss strictly; placements = 5 games/queue, no placement LP loss, Diamond III cap.'
      ]
    };
  }

  if (tool.id === 'lol-rank-decay-calculator') {
    return {
      title: 'Nightly Bank Consumption, Tier Decay Penalties & Demotion Destinations',
      summary: 'Calculates exact decay start calendar dates, idle-day LP losses, demotion floors, and games needed to refill your Diamond or Master+ queue decay bank.',
      paragraphs: [
        'Rank decay applies exclusively to Diamond (7 banked days per game, 28-day cap & start, −50 LP per decay day) and Master / Grandmaster / Challenger (1 banked day per game, 14-day cap & start, −75 LP per decay day); Iron through Emerald never decay. One banked day is consumed every night after your last ranked match, and decay only triggers once the bank reaches empty—so a full 28-day Diamond bank suffers its first −50 LP loss on day 29, depleting 60 LP by day 30.',
        'Each ranked queue (Solo/Duo vs Flex) tracks its banked days independently. Decaying or demoting out of Master, Grandmaster, or Challenger places you at Diamond II, while decaying out of Diamond IV drops you to Emerald I where decay stops completely. Refilling any partial bank requires ceil((Max Bank − Current Bank) / Banked Days per Game) matches—such as 10 games for a Master player at 4 days, or 3 games for a Diamond player at 7 days.'
      ],
      keyPoints: [
        'Diamond vs Master+ Caps: Diamond (+7d/game, 28d max, −50 LP/day) · Master/GM/Chall (+1d/game, 14d max, −75 LP/day).',
        'Verified Timeline Checks: Full 28d Diamond bank starts −50 LP on day 29; Master 4d = 10 games to full; Diamond 7d = 3 games.',
        'Queue Separation & Floors: Separate bank per queue; Master+ drops to Diamond II; Diamond IV drops to Emerald I.'
      ]
    };
  }

  if (tool.id === 'lol-champion-mastery-calculator') {
    return {
      title: 'Post-Patch 14.10 Uncapped Mastery Thresholds, Point Banking & Season Milestones',
      summary: 'Calculates remaining Mastery Points (MP) and Marks of Mastery from Level 1 to Level 10 (75,600 MP + 7 Marks) and uncapped Level 11+ tiers without guessing per-game MP.',
      paragraphs: [
        'Since League of Legends Patch 14.10 (live May 2024 and unchanged in structure through 2026), Champion Mastery levels are uncapped and require both cumulative Mastery Points and Marks of Mastery: Level 2 takes 1,800 MP (1,800 cum), Level 3 takes 4,200 (6,000 cum), Level 4 takes 6,600 (12,600 cum), Level 5 takes 9,000 (21,600 cum, 1 Mark), Level 6 takes 10,000 (31,600 cum, 2 Marks cum), and Levels 7–10 each take 11,000 MP with 1 Mark at 7–9 and 2 Marks at Level 10—totaling 75,600 MP and 7 Marks to unlock the champion’s title. Every level from 11 onward adds +11,000 MP and +2 Marks.',
        'Mastery Points never decay or reset and keep banking even while you wait on Marks, so progress toward future levels is never wasted. Season Milestones I–IV grant 6 Marks total per champion per season (I: A− for 1 Mark; II: A− for 1; III: S− for 2; IV: S− for 2 plus crest highlight), meaning a fresh push to Level 10 also requires at least 1 Milestone V repeat (two S− or better games per Mark). Grades use regional percentile comparisons on the same champion and position in Summoner’s Rift Normal/Ranked and ARAM, whereas raw MP is earned across all matchmade queues.'
      ],
      keyPoints: [
        'Verified Worked Checks: Fresh → Lv 10 = 75,600 MP + 7 Marks (I–IV = 6 + 1 repeat); Lv 5 (21,600 MP, 1 Mark) → Lv 7 = 21,000 MP + 2 Marks.',
        'Continuous Banking & Uncapped Lv 11+: Points never decay; Levels 11+ require +11,000 MP & 2 Marks each.',
        'No Speculative MP/Game Math: Computes strictly from your current level, MP, and earned Marks.'
      ]
    };
  }

  if (tool.id === 'lol-account-level-calculator') {
    return {
      title: 'Road to Level 30 (39,936 Total XP), Earn-Rate Bands & Ranked Prerequisites',
      summary: 'Projects remaining summoner XP, match count, and hours to Level 30 using Riot’s 39,936 XP budget, level earn-rate bands, and the 3-step Ranked unlock checklist.',
      paragraphs: [
        'Reaching Account Level 30 in League of Legends takes 39,936 total XP, with Level 29 to 30 alone requiring 2,688 XP. Because Riot scales XP earn rates downward by account band—100% across Levels 1–9, 90% across Levels 10–19, and 80% across Levels 20–29—roughly half of the 39,936 XP climb sits after Level 22. Using Riot’s 30-minute match averages (~204 XP per win, ~167 XP per loss, or 185.5 XP/game at a 50% win rate), a fresh account needs ceil(39,936 / 185.5) = 216 games (~108 hours), or exactly 200 games at 200 XP/game.',
        'Matches must last at least 7 minutes to grant summoner XP, and custom games award zero XP. Unlocking Ranked also requires meeting two extra prerequisites alongside Level 30: owning at least 20 champions permanently (free weekly rotation champions do not count toward Ranked) and completing 10 Swiftplay or Normal Draft games on Summoner’s Rift. By contrast, Normal Draft Pick unlocks earlier at Level 10 with 20 available champions, where free rotation champions do count.'
      ],
      keyPoints: [
        'Exact Level 30 Budget: 39,936 total XP (2,688 XP for Lv 30 alone; ~half of total XP after Lv 22).',
        'Verified Pace Checks: 185.5 XP/game → 216 games (~108 hrs); 200 XP/game → 200 games.',
        'Complete Ranked Checklist: Lv 30 + 20 owned champs (rotation excluded) + 10 Swiftplay/Normal Draft SR games.'
      ]
    };
  }

  if (tool.id === 'lol-ability-haste-calculator') {
    return {
      title: 'Linear Cast Frequency, Reverse CDR% Solver & Data Dragon 26.23 Summoner Haste',
      summary: 'Converts Ability Haste (0–500 cap) to cooldowns and CDR%, solves reverse AH for any target CDR%, and computes Summoner Spell cooldowns with Cosmic Insight and Lucidity Boots.',
      paragraphs: [
        'Ability Haste in League of Legends scales spell cast frequency linearly rather than exponentially: New Cooldown = Base CD × 100 / (100 + AH), and Effective CDR% = AH / (100 + AH) × 100, capped at 500 AH (83.3% CDR). Key reference milestones are 25 AH (20% CDR), 67 AH (≈40% CDR; reverse formula 100 × 40 / 60 = 66.7 AH), and 100 AH (50% CDR, cutting a 10s ability to 5.00s). Because ability cooldowns vary by patch and rank, all four ability rows accept user-entered base seconds directly.',
        'Summoner spells follow the exact same haste formula using verified Data Dragon 26.23 base cooldowns: Flash (300s), base Teleport (300s), Ignite (180s), Barrier (180s), and 240s for Heal, Exhaust, Ghost, and Cleanse. Toggling stackable Cosmic Insight (+18) and Ionian Boots of Lucidity (+10) trims Flash from 300s to 254s (+18 haste) or 234s (+28 haste). Unleashed Teleport’s variable post-10:00 cooldown is handled separately in the Summoner Spell Timer.'
      ],
      keyPoints: [
        'Two-Way Conversion: Mode A (up to 4 abilities + 1 summoner) & Mode B reverse solver (40% CDR = 67 AH).',
        'Verified §11 Summoners: Cosmic Insight (+18) & Lucidity (+10) presets across all 8 Data Dragon 26.23 spells.',
        'Patch-Safe Inputs: Zero hardcoded champion ability values; cap 500 AH = 83.3% CDR.'
      ]
    };
  }

  if (tool.id === 'lol-damage-calculator') {
    return {
      title: 'Positive & Negative Armor/MR Formulas, Penetration Order & Effective HP',
      summary: 'Calculates post-mitigation Physical or Magic damage, standard % → flat penetration order, negative-resistance amplification, hits to kill, and Effective HP from custom stats.',
      paragraphs: [
        'For any non-negative effective resistance R ≥ 0, League of Legends multiplies incoming damage by 100 / (100 + R), yielding Reduction% = R / (100 + R) × 100: 100 Armor cuts damage by 50.0%, and 200 Armor cuts 500 raw physical damage down to 166.7 (66.7% reduction). Effective HP equals HP × (1 + R / 100) for the chosen damage type, meaning 2,000 HP with 100 Armor yields 4,000 Effective HP vs physical damage and every +100 resistance adds another full bar of max HP.',
        'When penetration is supplied for a positive target resistance, percentage penetration applies first and flat penetration/lethality applies second (floored at 0). If direct resistance reduction pushes effective Armor or MR below 0, Riot uses Multiplier = 2 − 100 / (100 − R), amplifying 500 raw damage vs −20 Armor by ×1.1667 to 583.3 damage. All raw damage, resistance, penetration, and HP numbers are user-entered so results never go stale on balance patches.'
      ],
      keyPoints: [
        'Verified Mitigation Checks: 500 vs 200 Armor = 166.7 dmg (66.7%); 2,000 HP @ 100 Armor = 4,000 EHP.',
        'Negative Resistance Support: 500 vs −20 Armor uses 2 − 100/120 = ×1.1667 (583.3 dmg).',
        'Standard Penetration Order: % Penetration first, then Flat Penetration/Lethality—all user-entered.'
      ]
    };
  }

  if (tool.id === 'lol-movement-speed-calculator') {
    return {
      title: 'Additive vs Multiplicative Buff Stacking, Slow Resist & Soft-Cap Bands',
      summary: 'Applies Riot’s exact Raw Movement Speed order and four piecewise soft-cap formulas (<220 floor, 220–415 uncapped, 415–490 at 80%, and >490 at 50%).',
      paragraphs: [
        'Raw Movement Speed in League of Legends is computed as (Base MS + Flat Bonuses) × (1 + Σ Additive %) × Π (1 + Each Multiplicative %) × (1 − Strongest Slow % × (1 − Slow Resist %)). Only the single strongest active slow applies at any instant, and Slow Resist shrinks that slow percentage multiplicatively rather than subtracting flat points.',
        'Riot then runs Raw MS through four diminishing-returns tiers: speeds from 220 through 415 remain untouched; speeds between 415 and 490 convert via Raw × 0.8 + 83 (80% scaling, turning 450 raw into 443 final); speeds above 490 convert via Raw × 0.5 + 230 (50% scaling, turning the Wiki’s 600 raw benchmark into 530 final); and slows below 220 cushion via 110 + Raw × 0.5 (lifting 340 base under a 40% slow from 204 raw to 212 final).'
      ],
      keyPoints: [
        'Three Verified Worked Checks: 600 raw → 530; 450 raw → 443; 340 base + 40% slow (204 raw) → 212.',
        'Exact Modifier Order: Additive % summed first, multiplicative % multiplied individually, strongest slow only.',
        'Zero Champion/Item Tables: Accepts any base MS, flat bonus, buff list, and slow/resist % directly.'
      ]
    };
  }

  if (tool.id === 'lol-objective-timer') {
    return {
      title: 'Season 16 Standard Summoner’s Rift Objectives, Dragon Soul & Gold/XP Rewards',
      summary: 'Live browser countdowns for Season 16 Elemental Drakes, Dragon Soul → Elder transition, once-only Voidgrubs & Rift Herald despawns, and 20:00 Baron Nashor.',
      paragraphs: [
        'Verified for Season 16 (patch 26.1–26.23) on Standard Summoner’s Rift only (excluding Swiftplay’s separate rules), Elemental Drakes first spawn at 5:00 and respawn 5:00 after each kill (75g to killer), transitioning into Dragon Soul once either team reaches 4 drakes. Elder Dragon unlocks 6:00 after the 4th drake dies, respawns every 6:00, and grants a 150-second buff alongside Baron-tier rewards (100g killer + 150g per teammate + 650 XP team-wide).',
        'Baron Nashor spawns at 20:00 in Season 16 (moved from 25:00 in patch 26.1) with a 6:00 respawn and 180-second Hand of Baron buff. Voidgrubs (8:00 once only, camp of 3, 30g killer + 65 XP each) and Rift Herald (15:00 once only, 100g killer + 240 XP) automatically switch to Despawned / Gone with no respawn countdown after 14:45 and 19:45 respectively (14:55 and 19:55 if still in combat).'
      ],
      keyPoints: [
        'Verified Respawn Checks: Drake 7:30 → 12:30; 4th Drake 22:10 → Elder 28:10; Baron 26:00 → 32:00.',
        'Once-Only Despawns: Voidgrubs gone ≥14:45; Rift Herald gone ≥19:45 with zero respawn timer.',
        'Season 16 Standard Rift Only: Explicitly omits Swiftplay timings to prevent mixed-mode errors.'
      ]
    };
  }

  if (tool.id === 'lol-jungle-timer') {
    return {
      title: 'Season 16 (26.1+) Jungle First Spawns, Respawn Alerts & Smite Damage Stages',
      summary: 'Tracks all seven Standard Summoner’s Rift jungle camps using Season 16 patch 26.1 spawn timings (0:55 / 1:07 / 2:55), respawn countdowns, and §16 Smite references.',
      paragraphs: [
        'Under Season 16 (patch 26.1–26.23) Standard Summoner’s Rift timings, Blue Buff, Red Buff, Wolves, and Raptors first spawn at 0:55, Gromp and Krugs spawn at 1:07, and River Scuttle Crabs spawn at 2:55 (replacing legacy 1:30 and 3:15 timings). Tapping any camp when cleared runs its exact respawn clock: 5:00 for Buff camps (3:00 clear → 8:00), 2:15 for small camps (4:00 clear → 6:15), and 2:30 for Scuttlers (3:30 kill → 6:00), surfacing SOON and READY alerts.',
        'Alongside the camp grid, the §16 reference panel tracks Smite’s Season 16 true damage upgrades (600 → 1,000 at 15 pet treats → 1,400 at 35 quest stacks, plus 40 true damage and 20% 2s slow vs champions) and all three 450g jungle pets: Scorchclaw Pup (burn), Gustwalker Hatchling (brush MS), and Mosstomper Seedling (shield + tenacity while shielded).'
      ],
      keyPoints: [
        'Season 16 Spawn Table: 0:55 Buffs/Wolves/Raptors · 1:07 Gromp/Krugs · 2:55 Scuttle Crabs.',
        'Worked Respawns: Buff 3:00 → 8:00 · Small Camp 4:00 → 6:15 · Scuttler 3:30 → 6:00.',
        '§16 Smite Reference: 600 / 1,000 / 1,400 true damage across 0 / 15 / 35 pet stacks.'
      ]
    };
  }

  if (tool.id === 'lol-summoner-spell-timer') {
    return {
      title: 'Five-Slot Enemy Cooldown Tracker, Data Dragon 26.23 & Summoner Haste',
      summary: 'Live five-lane enemy Summoner Spell timer applying Data Dragon 26.23 base cooldowns, Cosmic Insight (+18), Lucidity Boots (+10), and optional Unleashed Teleport input.',
      paragraphs: [
        'Track all five enemy roles (Top, Jungle, Mid, Bot / ADC, Support) against a synchronized match clock using current Data Dragon 26.23 base cooldowns: Flash (300s), base Teleport (300s), Ignite (180s), Barrier (180s), and 240s for Heal, Exhaust, Ghost, and Cleanse (plus Smite’s 15s cast / 90s recharge reference). Tapping Cast Now computes exact comeback clock times and formats a one-click Copy Enemy CDs chat string.',
        'Per-slot checkboxes toggle Cosmic Insight (+18) and Ionian Boots of Lucidity (+10) using Adjusted CD = Base CD × 100 / (100 + Haste)—turning a 10:00 Flash from 15:00 (300s) into 14:14 (254s) with Cosmic Insight or 13:54 (234s) with both. Because external sources conflict on post-10:00 Unleashed Teleport values, Teleport defaults strictly to 300s unless you manually enter your own custom Unleashed seconds.'
      ],
      keyPoints: [
        'Verified Flash Checks (10:00): 0 SH → 15:00 (300s); +18 → 14:14 (254s); +28 → 13:54 (234s).',
        'Current DD 26.23 Values: Exhaust, Ghost, Cleanse, and Heal all use 240s base cooldown.',
        'Zero Unverified Teleport Numbers: Unleashed Teleport only uses an optional user-supplied value.'
      ]
    };
  }

  if (tool.id === 'lol-blue-essence-planner') {
    return {
      title: 'Patch 25.05+ Halved BE Tiers, 40%/60% Shard Math & Ranked 20-Champ Minimum',
      summary: 'Optimizes champion unlocks across League’s halved patch 25.05 Blue Essence tiers using 60% shard upgrades first, 40% disenchants second, and cheapest Ranked paths.',
      paragraphs: [
        'Halved in patch 25.05 (5 March 2025) and unchanged since, League of Legends organizes permanent champions into four fixed BE tiers—Beginner 225 BE / 260 RP (17 champions), Early 675 BE / 585 RP (62 champions), Mid 1,575 BE / 790 RP (16 champions), and Majority 2,400 BE / 880 RP (70 champions)—plus a 3,150 BE / 975 RP tier for champions in their first two seasons. The fixed tiers sum to 238,875 BE before adding user-entered 3,150 BE releases, while reaching the 20-champion Ranked minimum from zero owned costs just 5,850 BE (17 × 225 + 3 × 675). Note that Ryze, Singed, Kayle, and Twisted Fate cost 2,400 BE / 260 RP, and Vel’Koz and Jhin follow the 2,400 BE default with their unverified joke prices noted.',
        'Under the post-25.05 shard economy, upgrading a matching champion shard to permanent costs 60% of the store BE price (1,440 BE for a 2,400-tier shard, 405 BE for 675-tier), whereas disenchanting a surplus shard returns 40% (960 BE and 270 BE respectively). Because per-level Champion Capsules past level 30 were removed in January 2025, Battle Pass tracks are the primary BE income source in 2026 alongside ≥ 2,400 BE champion shards inside Hextech Chests.'
      ],
      keyPoints: [
        'Verified Tier Totals: 238,875 BE across fixed tiers; cheapest 20 Ranked champions = 5,850 BE.',
        'Current Shard Percentages: 60% upgrade cost & 40% disenchant yield (avoiding stale 20% labels).',
        'No Speculative Roster Claims: Leaves current 3,150 BE count user-editable without guessing total roster size.'
      ]
    };
  }

  if (tool.id === 'lol-battle-pass-planner') {
    return {
      title: 'Editable Milestone BXP, 48+8 Act Structure & RP Level-Skip Comparison',
      summary: 'Projects BXP, matches, and days to complete a 48-milestone Act pass with an editable BXP-per-milestone field, Standard vs Worlds 2026 BE tracks, and 95 RP skip comparisons.',
      paragraphs: [
        'Each League of Legends Battle Pass Act spans 48 main milestones plus 8 repeatable milestones (49–56). Because milestone BXP changes across Acts—500 BXP in Season 3 Acts vs 400 BXP in Pandemonium Act I—the planner keeps Milestone BXP editable with a 500 default: finishing all 48 Season 3 milestones from zero requires 24,000 BXP, while someone at milestone 20 with 14,000 BXP remaining finishes in ceil(14,000 / 800) = 18 games at 800 BXP/game.',
        'For worth-it comparisons, skipping levels individually costs 95 RP apiece (4,560 RP for all 48 levels, or 2,660 RP for 28 remaining levels), compared against the 1,650 RP base pass, 2,650 RP bundle, and 3,650 RP premium bundle (+10 levels and +25 Mythic Essence). Standard Acts grant 9,000 free-track BE at milestones 3/14/21 plus 750 BE per free repeatable (25 OE on paid repeatables), whereas Worlds 2026 Act doubled free-track BE to 20,250 BE total alongside 8 track chests (+2 Honor chests = 10/Act).'
      ],
      keyPoints: [
        'Verified Pace Checks: 48 × 500 = 24,000 BXP (4,560 RP skip); Lv 20 @ 800/game = 18 games (2,660 RP skip).',
        'Per-Act RP Ladder: 1,650 Base · 2,650 Bundle · 3,650 Premium (+10 levels + 25 ME) · 95 RP/level.',
        'Dual Act Variants: Supports both Standard Act (9,000 BE+) and Worlds 2026 Act (20,250 BE free total).'
      ]
    };
  }

  if (tool.id === 'lol-hextech-chest-simulator') {
    return {
      title: 'Riot Published Hextech Chest Odds (Mar 2026), Cascading Bonus Chests & 11-Pack Math',
      summary: 'Simulates 1–1,000 Hextech Chest openings using Riot’s published March 2026 Crafting FAQ drop rates, cascading 10% bonus chests, and 195 RP vs 1,950 RP 11-pack comparisons.',
      paragraphs: [
        'Built exclusively around Riot Support’s Hextech Crafting FAQ (6 March 2026), every simulated chest rolls the primary drop table: 50% Skin Shard, 25% Champion Shard (restricted to champions worth ≥ 2,400 BE), 11.5% Ward Skin Shard + 150 bonus Orange Essence, 10% Permanent Emote, and 3.5% Permanent Summoner Icon + 150 bonus Orange Essence. Alongside the primary drop, each chest independently rolls for an Extra Chest + Key (10%—recursively opened in the simulation), 10 Mythic Essence (3.6%), and rare Hextech-exclusive content (1 in 2,500).',
        'Side-by-side expected values display exact N × published % projections—10 chests average 5 skin shards, 2.5 champion shards, and a 1 − 0.9^10 ≈ 65.1% chance of triggering at least one bonus chest. In the store view, 10 single Chest + Key purchases at 195 RP equal 1,950 RP—matching the exact 1,950 RP price of the 11-pack—while free players earn 10 chests per Act (8 Battle Pass + 2 Honor Objectives; S-grade chest drops ended in January 2025).'
      ],
      keyPoints: [
        'Exact Mar 2026 Odds: 50% Skin · 25% Champ (≥2,400 BE) · 11.5% Ward+150 OE · 10% Emote · 3.5% Icon+150 OE.',
        '10-Chest Expectations: 5.0 Skins, 2.5 Champs, 65.1% chance of ≥1 cascading 10% bonus chest.',
        '11-Pack Efficiency: 10 single Chest+Keys = 1,950 RP = same price as the 11 Chests+Keys bundle.'
      ]
    };
  }

  if (tool.id === 'lol-cs-calculator') {
    return {
      title: 'Season 16 (26.1+) Wave Spawns, §17 Plate Decay & Champion XP Reference Table',
      summary: 'Evaluates CS/min and efficiency % against Season 16 spawned minion totals (0:30 start), breaks down §7/§17 gold, and includes the labelled XP reference curve.',
      paragraphs: [
        'Introduced in patch 26.1 and valid across Season 16 (26.1–26.23), League of Legends minion waves begin spawning at 0:30 rather than 1:05, arriving every 30s early, every 25s starting at 14:00, and every 20s from 30:00. Each wave contains 3 melee (20g / 62 XP) and 3 caster minions (14g / 31 XP), while cannon minions (50g base + 1g per 90s / 75 XP) spawn every 3rd wave from wave 3, every 2nd wave from 14:00, and every wave from 25:00—producing 19 waves (0:30–9:30) and 120 spawned CS by 10:00 before lane travel time.',
        'Optional gold accounting combines §7 minion values with §17 combat and turret plate rules: champion kills pay 300g at levels 1–6 (+10g per level up to 420g at level 18), First Blood adds +100g, assists split 50% of the kill pool, and First Turret adds +300g shared nearby. Outer, inner, and inhibitor turrets each feature 5 permanent 120g plates (outer plates decay −10g/min from 11:00 to an 80g floor at 15:00), while ambient gold remains optional user-entered and the §7 Level 2–18 XP curve ships strictly as a labelled reference table.'
      ],
      keyPoints: [
        'Season 16 10:00 Benchmark: 19 waves + 6 cannons = 120 spawned CS (95 CS = 9.5 CS/min, 79.2%).',
        'Verified §17 Gold Rules: 300–420g kills, +100g FB, 120g plates decaying to 80g at 15:00, no bounty table.',
        'Strict Data Hygiene: Ambient gold rate default OFF/0, no Nexus plate claims, and XP curve as reference only.'
      ]
    };
  }

  if (tool.id === 'lol-win-rate-calculator') {
    return {
      title: 'Win-Streak Inversion Formula, Perfect KDA & Kill Participation Math',
      summary: 'Pure-arithmetic calculator solving consecutive wins to hit any target Win %, consecutive losses to drop below a floor, KDA with zero-death handling, and KP%.',
      paragraphs: [
        'Rather than guessing how many games separate a 54.5% record (120 wins / 100 losses) from 60.0%, the Win Rate calculator solves (Wins + x) / (Total + x) ≥ Target directly as x = ceil((Target × Total − Wins) / (1 − Target)), returning 30 consecutive wins (150 / 250 = 60.0%) and flagging unreachable 100% targets cleanly whenever losses already exist. The optional lower-target check inverts the same inequality to show consecutive losses required to fall to a lower percentage.',
        'For single-game or multi-game performance lines, KDA computes (Kills + Assists) / Deaths rounded to two decimal places—turning an 8/3/11 game into 6.33 KDA and 19 / 25 = 76.0% Kill Participation. Whenever Deaths equal 0 (such as 8/0/11), the calculator prevents zero-division errors and outputs Kills + Assists (19) marked explicitly as “Perfect — no deaths”.'
      ],
      keyPoints: [
        'Verified Streak Math: 120W / 100L (54.5%) needs 30 consecutive wins to reach 150 / 250 = 60.0%.',
        'Zero-Division Safety: 0 deaths displays Kills + Assists as Perfect KDA; 0 team kills handled cleanly.',
        'Dual-Mode Utility: Combines climb-streak planning with KDA and Kill Participation % in one view.'
      ]
    };
  }

  if (tool.id === 'lol-role-quest-calculator') {
    return {
      title: 'Season 16 (Patch 26.1) Role Quest Point Weights, Rewards & Single Editable Config',
      summary: 'Tracks Season 16 Top, Mid, Bot, Support, and Jungle role quests using one unified editable config object for all thresholds, multipliers, and completion rewards.',
      paragraphs: [
        'Introduced in Patch 26.1 for Season 16, Role Quests reward each position upon hitting its completion threshold: lane roles earn +1 per minion (+2 own lane; Bot earns +1.5 and +3 own lane), +20 per turret plate (+40 own lane), +25 per turret (+50 own lane), +30 per epic-monster takedown, and +15 per champion takedown, while Mid additionally converts 1.5% (ranged) or 3% (melee) of champion damage dealt into quest points. For instance, a Top laner with 100 own-lane minions (200), 4 own-lane plates (160), and 10 takedowns (150) reaches 510 / 1,200 points (42.5%, 690 left).',
        'Upon completion, Top (1,200 pts) unlocks level cap 20, +600 XP, +12.5% XP from all sources, and Unleashed Teleport or a 30% max-HP shield; Mid (1,350 pts) upgrades Tier-2 boots to Tier-3 free with 4s empowered Recall; Bot (1,350 pts) gains +300g, +2g/minion, +50g/takedown, and a 7th-slot boot pouch; Support stacks World Atlas charges for 40g Control Wards (2 stored); and Jungle completes at 35 pet stacks (+4%/+8% MS and +10g/+10 XP per large monster). All thresholds and weights live in one editable Season 16 config object.'
      ],
      keyPoints: [
        'Verified Top & Jungle Checks: Top 510 / 1,200 (42.5%, 690 left); Jungle 35 pet stacks complete (was 40).',
        'All 5 Season 16 Roles: Includes Mid damage % toggle, Bot +3/+1.5 minion rate, and Support charge reward.',
        'One Editable Config Object: Adjust thresholds and weights directly inside the Season 16 config editor.'
      ]
    };
  }

  if (tool.id === 'lol-honor-calculator') {
    return {
      title: 'Patch 25.04 Rebuilt Honor System, Objective Chest Timers & Ranked Eligibility',
      summary: 'Models playtime and match pacing to unlock the two 1,200-point Honor Objective Hextech chests per Act across Honor Levels 1–5, persistent standing, and ranked rules.',
      paragraphs: [
        'Rebuilt from the ground up in Patch 25.04, League of Legends starts every player at Honor 3, and Honor standing no longer resets between seasons. Each Act features two distinct Honor Objectives requiring 1,200 points apiece, each granting 50 Battle Pass XP plus 1 Hextech Chest and Key (providing 2 free chests per Act alongside the 8 on the pass track). Progression speed scales strictly with Honor level: Honor 5 generates 10 points per minute played (unlocking each chest in just 2.0 hours / 120 minutes), Honor 4 generates 2 points per minute (10.0 hours / 600 minutes), and Honor 3 generates 1 point per minute (20.0 hours / 1,200 minutes).',
        'Conversely, players at Honor 1 or 2 earn 0 points per minute played, placing all Honor Objective chest progression on hold until their behavioral standing recovers back to Honor 3. Furthermore, Honor 1–2 accounts lose access to in-game all-chat and are disqualified from earning end-of-season ranked rewards (which require Honor 3+ alongside 15 ranked wins in the season). Meanwhile, Honor 5 players enjoy exclusive Three Honors skins, the Honor recall animation, accelerated Battle Pass XP drops, and targeted ally pings.'
      ],
      keyPoints: [
        'Verified Point Pacing: H5 = 10 pts/min (2h/chest); H4 = 2 pts/min (10h/chest); H3 = 1 pt/min (20h/chest).',
        'Persistent Standing: Everyone starts at Honor 3, and Honor no longer resets each season (since Patch 25.04).',
        'Honor 1–2 Safeguards: 0 pts/min (paused), all-chat disabled, and seasonal ranked rewards forfeit.'
      ]
    };
  }

  if (tool.id === 'lol-dodge-penalty-checker') {
    return {
      title: 'Rolling 24-Hour Queue Dodge Escalation, Master+ MMR Impacts & Demotion Protection',
      summary: 'Calculates exact queue lockouts and LP losses across 3 escalation tiers for Ranked, Normal, and ARAM queues with rolling 24-hour decay and the −100 LP floor.',
      paragraphs: [
        'Queue dodging on Summoner’s Rift and the Howling Abyss escalates across three tiers within a rolling 24-hour window, with your penalty tier dropping by 1 tier for every 24 hours elapsed without dodging. In Ranked Solo/Duo and Flex (Iron through Diamond), the 1st dodge incurs −5 LP and a 6-minute lockout, the 2nd dodge jumps to −15 LP and 30 minutes, and 3rd or subsequent dodges impose −15 LP and a 720-minute (12-hour) lockout. However, in Master, Grandmaster, and Challenger, dodging costs −20 LP across all tiers and directly damages matchmaking rating (MMR) since Patch 26.1.',
        'Normal games apply standard lockout timers (6m, 30m, 12h) with zero LP loss, whereas ARAM imposes a longer 15-minute lockout on the 1st dodge (escalating to 30m and 12h) and forfeits the player’s Blessed Card (bonus champion option). Crucially, dodge LP losses cannot cause a division demotion (even at 0 LP, a player simply displays negative LP down to a hard floor of −100 LP), and failing or declining a ready check escalates into the exact same penalty tiers after an initial warning.'
      ],
      keyPoints: [
        'Verified Escalation Tiers: Ranked 1st = −5 LP / 6m; 2nd = −15 LP / 30m; 3rd+ = −15 LP / 12h.',
        'Master+ & ARAM Rules: Master+ = −20 LP and affects MMR; ARAM 1st = 15m lockout and Blessed Card lost.',
        'Demotion & Reset Safeguards: Cannot cause demotion (cap −100 LP); tier drops 1 per 24h without dodging.'
      ]
    };
  }

  if (tool.id === 'lol-random-champion-generator') {
    return {
      title: 'League of Legends Random Champion Generator & Bench Selection Mechanics',
      summary: 'Provides uniform random champion draws with role and difficulty filtering and 5-champion bench drafting without embedding patch-volatile stat tables.',
      paragraphs: [
        'The League of Legends Random Champion Generator provides an unbiased selection engine for players looking to break out of comfort picks, organize custom games, run in-house draft challenges, or decide ARAM bench rerolls. Filtering allows players to constrain candidates strictly by lane role (Top, Jungle, Mid, Bot, Support) and mechanical complexity (Easy, Medium, Hard), or roll completely open across all positions.',
        'Built on uniform random sampling with optional session exclusion, the engine ensures every eligible champion possesses equal probability of being selected. The Roll 5 Bench mode executes sampling without replacement to deliver five distinct champions, allowing teams to agree on non-overlapping pools or prioritize ARAM bench swaps without duplicate draws.'
      ],
      keyPoints: [
        'Role & Complexity Filters: Filter by any individual lane role and mechanical difficulty tier.',
        'Distinct Bench Mode: Samples 5 unique non-repeating champions for team drafting and ARAM benches.',
        'Clean Architecture: Built exclusively on verified champion names, roles, and difficulty tags without patch-volatile stats.'
      ]
    };
  }

  if (tool.id === 'lol-champion-quiz') {
    return {
      title: 'League of Legends Champion Main Profiler & Playstyle Archetype Matching',
      summary: 'Matches your preferred combat aggression, lane positioning, mechanical complexity, and macro responsibilities to three ideal champion mains with archetype explanations.',
      paragraphs: [
        'Finding your true League of Legends champion main requires aligning personal playstyle instincts with champion kit design. Rather than relying on fleeting patch tier lists or win-rate spikes, the Which Champion Should You Main? Quiz evaluates twelve fundamental combat archetypes—ranging from lethal burst assassins and high-APM skirmishers to unyielding juggernauts, engage vanguards, protective wardens, and scaling marksmen.',
        'Across eight structured assessment questions, players define their preferred lane territory, combat aggression, mechanical APM comfort, power spike timing, and macro win conditions. The engine scores answers against the shared champion roster, outputting an archetype profile and a curated shortlist of three recommended champions complete with one-line playstyle justifications.'
      ],
      keyPoints: [
        '12 Playstyle Archetypes: Evaluates assassins, skirmishers, burst mages, vanguards, marksmen, and enchanters.',
        'Objective Profiling: Recommendations derive from combat kit identity rather than temporary balance patches.',
        'Top 3 Shortlist: Delivers 3 curated champion recommendations with concise archetype reasons and one-tap copy.'
      ]
    };
  }

  if (tool.id === 'lol-name-generator') {
    return {
      title: 'League of Legends Summoner & Riot ID Thematic Name Generator',
      summary: 'Generates creative, original League of Legends name concepts across six distinct styles with keyword integration and plain character counts.',
      paragraphs: [
        'The League of Legends Summoner & Riot ID Name Generator produces creative, distinctive handle ideas across six curated thematic vocabularies: Dark & Edgy, Funny & Banter, One-Word Clean, Pro & Esports, Cute & Whimsical, and Mythic & Celestial. Whether building an identity around shadow assassins, witty banter, or clean esports aesthetics, players can instantly generate fresh batches of memorable names.',
        'Optional keyword integration allows players to embed their favorite words or nicknames seamlessly into generated concepts as prefixes, roots, or suffixes. Every generated name includes a plain character count indicating its exact string length, alongside one-tap clipboard copying and session bookmarking.'
      ],
      keyPoints: [
        '6 Thematic Vocabularies: Dark, funny, one-word, pro-style, cute, and mythic word sets.',
        'Plain Character Counting: Exact string length displayed alongside each handle for aesthetic evaluation.',
        'Keyword Blending: Seamlessly weave custom words into thematic prefixes and roots.'
      ]
    };
  }

  if (tool.gameId === 'league-of-legends' && tool.badge === 'Scheduled') {
    const stepSummary = (tool.howToGuide?.steps || [])
      .map(s => `${s.title}: ${stripTrailingPeriod(stripMathDelimiters(s.description))}`)
      .join(' ');
    const tagFocus = (tool.tags || []).slice(0, 4).join(', ');
    const faqNote = tool.faqs?.[0]?.answer ? ensurePeriod(stripMathDelimiters(tool.faqs[0].answer)) : '';
    return {
      title: `${tool.name} — Planned ${tool.formulaExplained.title}`,
      summary: `${ensurePeriod(stripMathDelimiters(tool.shortDescription))} Planned coverage spans ${tagFocus || 'League of Legends'}.`,
      paragraphs: [
        `${ensurePeriod(stripMathDelimiters(tool.description))} Within the League of Legends suite, ${tool.name} targets ${tagFocus || tool.name} using strictly verified formulas.`,
        `${stepSummary ? `Planned workflow stages cover ${stepSummary} ` : ''}${ensurePeriod(stripMathDelimiters(tool.formulaExplained.details))} ${faqNote}`.trim()
      ],
      keyPoints: [
        `Module Scope (${tool.name}): ${ensurePeriod(stripMathDelimiters(tool.shortDescription))}`,
        `Planned Topics: ${tagFocus || 'Verified League of Legends formulas'}`,
        `Hub Companion: Cross-linked with ${tool.relatedToolIds.slice(0, 2).join(' and ')} inside /games/league-of-legends.`
      ]
    };
  }

  if (tool.id === 'valorant-vp-to-usd-converter') {
    return {
      title: 'Verified §1 VP Pack Optimizer, EUR Mirror & §16 Night Market Calculator',
      summary: 'Solves minimum-cost US USD ($4.99–$99.99) and round EUR (€5–€100) VP pack combinations (checked 1 Dec 2026), reverse cash budgets, and up to 6 Night Market discounts.',
      paragraphs: [
        'Valorant uses six discrete VP packs (reference prices, checked 1 Dec 2026): $4.99 / €5 (475 VP), $9.99 / €10 (950 + 50 = 1,000 VP), $19.99 / €20 (1,900 + 150 = 2,050 VP), $34.99 / €35 (3,325 + 325 = 3,650 VP), $49.99 / €50 (4,750 + 600 = 5,350 VP), and $99.99 / €100 (9,500 + 1,500 = 11,000 VP). Because Riot changes other regional prices independently (such as Japan’s 9 Dec 2026 revision), this tool strictly models US USD and the EUR mirror.',
        'Instead of dividing by a single flat VP-per-dollar constant, the solver checks every integer pack combination and breaks cost ties in favor of the smallest leftover VP balance—revealing exact multi-pack savings like 1,775 VP ($19.96 via 4 × 475), 2,475 VP ($24.97 exact), 7,100 VP ($69.95 exact), and 10,000 VP ($94.97 exact, saving $5.02 vs one $99.99 pack). The integrated §16 Night Market module rounds up to 6 offers (10–49% off) to the nearest VP and lets you send your total directly into the pack solver.'
      ],
      keyPoints: [
        'Verified 6-Tier Ladder: $4.99 (475 VP) through $99.99 (11,000 VP, 110.0 VP/$) + EUR €5–€100 mirror (checked 1 Dec 2026).',
        'Exact Worked Savings: 1,775 VP → $19.96 (4×475), 2,475 VP → $24.97 exact, 7,100 VP → $69.95 exact, 10,000 VP → $94.97 exact.',
        '§16 Night Market Rules: 10–49% off on up to 6 personal offers, ≥2 Premium-or-melee guaranteed (patch 2.02+), eligible skins ≤3,550 VP ≥2 Acts old.'
      ]
    };
  }

  if (tool.id === 'valorant-rr-calculator') {
    return {
      title: 'Verified §2 Valorant Ranked Structure, Regional Thresholds & Break-Even Math',
      summary: 'Models all 9 ranks and 25 tiers (Tier 1 lowest → Tier 3 highest), flat 100-RR divisions through Ascendant 3, regional Immortal/Radiant RR thresholds, and user-entered RR pacing.',
      paragraphs: [
        'Unlike systems where Tier IV is the floor, Valorant orders Tier 1 as the lowest tier and Tier 3 as the highest within each rank (Iron 1 → Iron 2 → Iron 3 → ... → Ascendant 3 → Immortal 1 → Immortal 2 → Immortal 3 → Radiant). Iron 1 through Ascendant 3 step in 100-RR bands—promoting at 100 RR begins the next tier at ≥10 RR—while Immortal 1 starts uncapped RR accumulation from 0 RR against five regional floors for Immortal 2, Immortal 3, and Radiant (NA 90/200/450, EU 100/200/500, AP 80/200/400, BR 100/230/340, LATAM+KR 90/150/200; Radiant also requires Top 500 in the region).',
        'Because hidden MMR determines individual RR gains and deductions, this calculator treats +RR on win, −RR on defeat, and win rate strictly as user-entered inputs rather than guessing hidden MMR. It checks Break-Even Win Rate = Loss / (Gain + Loss) and flags any pacing at or below break-even as unreachable, while surfacing key Season 2026 rules: 2 Rank Shields on entering Tier 1 of a rank, demotion only after losing at 0 RR (dropping to ≥70 RR), placements starting at 50 RR (5 games at first-ever, Act 1, and Act 4 resets; 1 game at Acts 2, 3, 5, and 6; capped at Ascendant 3), 9 wins for an Act Rank badge, and resets occurring only at Act boundaries / placements.'
      ],
      keyPoints: [
        'Verified §2 Worked Checks: Silver 2 (40 RR) → Gold 1 = 160 net RR = 38 games at +20/−15 & 55% WR (+4.25 RR/game); break-even = 42.9% WR.',
        'Regional Immortal Floors + Top 500: Supports NA, EU, AP, BR, and LATAM+KR Immortal 1–3 and Radiant RR cutoffs plus the regional Top 500 Radiant rule.',
        'Protection & Reset Clarity: 2 Rank Shields on Tier 1 entry, demotion at 0 RR loss → ≥70 RR, and no time-based expiration between matches.'
      ]
    };
  }

  if (tool.id === 'valorant-account-level-calculator') {
    return {
      title: 'Verified §3 Account Level (AP) Progression & Community-Measured Band Rates',
      summary: 'Calculates exact remaining Account Points (flat 5,000 AP per level; 95,000 AP from Level 1 to Level 20) and days or games to Competitive eligibility.',
      paragraphs: [
        'Unlocking Competitive play in Valorant requires reaching Account Level 20, with every level costing a flat 5,000 Account Points (AP). From a brand-new Level 1 account at 0 AP, reaching Level 20 requires exactly (20 − 1) × 5,000 = 95,000 AP; from mid-grind checkpoints such as Level 17 with 2,000 AP progress, remaining AP equals (20 − 17) × 5,000 − 2,000 = 13,000 AP (4 days at 4,000 AP/day).',
        'Because Riot does not publish official per-minute AP multipliers, the calculator cleanly separates exact 5,000-AP-per-level math from community-measured VALORANT Wiki band estimates (Levels 1–5: 50 AP/min, 250/win, 5,000 First Win; Levels 6–10: 40/200/4,000; Levels 11–15: 30/150/3,000; Levels 16–20: 20/100/2,000; Level 21+: 10/50/1,000). Account Points never reset except on a shard transfer, and Custom games award 0 AP.'
      ],
      keyPoints: [
        'Fixed 5,000 AP/Level Math: Level 1 → Level 20 = 95,000 AP exact; Level 17 (2,000 AP) → Level 20 = 13,000 AP (4 days @ 4,000 AP/day).',
        'Transparent Community Estimates: All 5 level-band AP/min, win bonus, and First-Win-of-Day presets are clearly labelled as community-measured estimates.',
        'Eligibility Guardrails: Account Level 20 unlocks Competitive, AP never resets across Acts (except shard transfer), and Custom games earn 0 AP.'
      ]
    };
  }

  if (tool.id === 'valorant-sensitivity-converter') {
    return {
      title: 'Verified §4 Desktop Yaw Conversion & Identical cm/360 Proof',
      summary: 'Converts sensitivity strictly across verified §4 yaw titles—Valorant (0.07), CS2 / CS:GO / Apex Legends / TF2 (0.022), and Overwatch 2 / Call of Duty (0.0066)—preserving physical cm/360.',
      paragraphs: [
        'Each desktop tactical shooter scales raw mouse counts into camera degrees per count using a fixed yaw constant: 0.07 in Valorant, 0.022 in CS2 / CS:GO / Apex Legends / TF2, and 0.0066 in Overwatch 2 / Call of Duty. Converting sensitivity with Converted Sens = Sens × (Yaw_from ÷ Yaw_to) × (DPI_from ÷ DPI_to) guarantees that both the source and target games require the exact same physical mousepad distance (cm/360) for a full 360-degree turn.',
        'At equal mouse DPI, games sharing the 0.022 yaw (CS2, CS:GO, Apex Legends, TF2) convert 1:1 with one another, while Overwatch 2 and Call of Duty share the 0.0066 yaw. Console controller curves (PS5/Xbox) use different non-linear acceleration and are intentionally excluded from this desktop yaw engine.'
      ],
      keyPoints: [
        'Three Verified §4 Yaw Groups: Valorant (0.07°), CS2 / CS:GO / Apex / TF2 (0.022° — 1:1 at equal DPI), and Overwatch 2 / CoD (0.0066°).',
        'Worked Verification: Valorant 0.35 @ 800 DPI = CS2 1.114 (1.11 2 d.p.) = OW2 3.712 (3.71 2 d.p.) = Valorant 0.175 @ 1600 DPI (46.7 cm/360 throughout).',
        'Before & After Proof: Displays cm/360 for both source and target alongside a full 7-game equivalence table at 3 decimal places.'
      ]
    };
  }

  if (tool.id === 'valorant-edpi-calculator') {
    return {
      title: 'Verified §4 Valorant eDPI, cm/360 Turn Distance & ProSettings Reference',
      summary: 'Computes Valorant eDPI (DPI × sens), physical cm/360 and inches/360 using the 0.07° yaw constant, and a descriptive comparison against 100 tracked pros (1 Dec 2026).',
      paragraphs: [
        'Effective DPI (eDPI = Mouse DPI × Valorant Sensitivity) normalizes mouse speed across hardware DPI settings, while cm/360 = 360 ÷ (0.07 × Sens × DPI) × 2.54 translates that sensitivity into exact physical mousepad centimeters for a 360-degree turn. For example, 800 DPI × 0.35 yields 280 eDPI (46.7 cm/360), matching 1600 DPI × 0.175, while 800 DPI × 0.40 produces 320 eDPI (40.8 cm/360).',
        'For context only, the calculator displays where your cm/360 falls relative to 100 tracked Valorant pros (ProSettings via SteamDB, checked 1 Dec 2026: median 60.5 cm/360, middle half 46.7–72.9 cm/360)—presented strictly as a descriptive benchmark rather than a recommended setting—alongside a computed reference table for 400, 800, and 1600 DPI.'
      ],
      keyPoints: [
        'Exact Formulas: eDPI = DPI × sens; cm/360 = 360 ÷ (0.07 × sens × DPI) × 2.54 alongside inches/360 and 180° flick distance.',
        'Descriptive Pro Reference Only: Compares your cm/360 (below / inside / above) against ProSettings via SteamDB (1 Dec 2026: 60.5 cm median, 46.7–72.9 middle half).',
        '400 / 800 / 1600 DPI Table: Computes exact sensitivities needed at common DPI steps to match 46.7, 60.5, and 72.9 cm/360.'
      ]
    };
  }

  if (tool.id === 'valorant-crosshair-builder') {
    return {
      title: 'Verified §5 Valorant Crosshair Serialization (Patch 4.05 / 5.04+) & Live Preview',
      summary: 'Visual Primary, ADS, and Sniper scope reticle editor with exact non-default semicolon encoding (general → P → A → S) and round-trip profile import.',
      paragraphs: [
        'Valorant crosshair codes (introduced in patch 4.05 and expanded in patch 5.04 with custom RRGGBBFF colours, independent vertical line lengths, and /crosshair copy) encode only non-default values starting from a leading 0. Sections strictly appear in order—general keys (p/c/s), P (Primary), A (ADS), and S (Sniper scope)—so a full game-default setup with 0.8-6-2-3 inner lines and 0.35-2-2-10 outer lines serializes strictly as 0.',
        'The two-way parser accepts any valid §5 profile string, maps it directly onto the live multi-backdrop canvas preview, reports malformed or unknown segments gracefully without crashing, and preserves exact round-trip exports. Generic style bundles (Game Default, Classic Plus, Dot Only, Thin Lines, No Outer Lines) let players iterate cleanly before pasting into Settings → Crosshair → Import Profile Code (up to 15 profiles).'
      ],
      keyPoints: [
        'Strict §5 Serialization: Emits non-default keys only in general → P → A → S order; game defaults produce strictly "0".',
        'Full Round-Trip Fidelity: Validated on 0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0 and Custom colour c;8 + u;FF0000FF.',
        'Multi-Mode Controls: Supports Primary (P), Copy-to-ADS toggle & custom ADS (A), Sniper scope dot (S), and 4 live preview backdrops.'
      ]
    };
  }

  if (tool.id === 'valorant-economy-planner') {
    return {
      title: '§6 Economy Rules, §7 Prices & §8 Agent Utility Reference (Patch 13.11, Dec 2026)',
      summary: 'Single-player and 5-player Valorant round simulator modelling credits_next = min(9,000, credits - buy + income) with patch 13.11 (Dec 2026) weapon, shield, and 30-agent ability pricing.',
      paragraphs: [
        'Every Valorant half begins at 800 credits (resetting at Side Swap) with a strict 9,000-credit ceiling, 30s standard buy phases (45s on pistol/overtime opening rounds), and 5,000-credit Overtime resets per round with zero carryover. Winning pays +3,000 and resets the team loss streak; losing pays +1,900, +2,400, or +2,900 across consecutive losses, while +200 per kill and +300 per Spike plant to every attacker apply regardless of round outcome. Players who survive a lost round without dying receive +1,000 instead of the loss-streak bonus while their loss streak still increments.',
        'Both the §7 equipment catalog (including Shorty at 300, Bandit at 600, Stinger at 1,100, Warden at 2,900, and Regen Shield at 650 with a 50-point pool and 100% absorption) and the §8 30-agent ability kit table are strictly scoped to credit costs for patch 13.11 (Dec 2026). Full-buy thresholds combine a 2,900 rifle, 1,000 Heavy Armor, and full agent utility (e.g., Sova 4,600, Skye 4,850, Chamber 4,900) as planner buy-type guidance.'
      ],
      keyPoints: [
        'Exact §6 Round Formula: min(9,000, credits - buy + income) across wins (+3,000), loss tiers (+1,900 / +2,400 / +2,900), survivor (+1,000), kills (+200), and plants (+300).',
        'Patch 13.11 (Dec 2026) Prices Only: Covers all 20 weapons, 3 shields (Light 400, Regen 650, Heavy 1,000), and all 30 agents’ C/Q/E charges.',
        'Solo & 5-Player Team Simulator: Track multi-round ledgers, average team bank, Side Swap 800 resets, and Overtime 5,000-credit round planning.'
      ]
    };
  }

  if (tool.id === 'valorant-spike-timer') {
    return {
      title: 'Verified §9 Spike Countdown, Visual Beep Stages & 3.5s Banked Defuse Engine',
      summary: 'Real-time 45.0s Spike detonation timer with 1/s → 7/s visual and optional device audio stages, 38.0s and 41.5s cutoffs, and live 3.5s/7.0s Defusing Mode.',
      paragraphs: [
        'Once planted (4.0s channel), the Valorant Spike detonates after 45.0 seconds alongside a 100.0s regulation round clock and 7.0s post-round window. Because a full defuse takes 7.0 seconds, the latest safe start without prior progress is 38.0s post-plant (7.0s remaining). Reaching the 3.5s halfway checkpoint banks half-defuse progress for the team so the remaining 3.5s only requires starting by 41.5s post-plant.',
        'The timer displays all four verified §9 beep-rate stages visually (and optionally through client-side Web Audio synthesis): 1/s with 45–20s left, 2/s with 20–10s left, 4/s with 10–5s left, and 7/s with 5–0s left, plus instant scenario jumps so players can inspect exact 30.0s, 33.5s, 38.0s, and 41.5s breakpoints.'
      ],
      keyPoints: [
        'Verified §9 Windows: Plant 4s, Detonation 45s, Full Defuse 7s (last start 38.0s), Half Defuse 3.5s (last start 41.5s), Round 100s, Post-Round 7s.',
        'Four Beep Stages: 1/s (45–20s left), 2/s (20–10s left), 4/s (10–5s left), 7/s (5–0s left) with optional device audio.',
        'Shared Precision Engine: Uses requestAnimationFrame delta timing and shares its start/pause/reset countdown core with the Ultimate Point Tracker.'
      ]
    };
  }

  if (tool.id === 'valorant-ultimate-point-tracker') {
    return {
      title: '§10 Ultimate Point Rules, Carryover & Patch 13.11 30-Agent Reference',
      summary: 'Browser-based Ult Point counter for all 30 Valorant agents (7, 8, and 9 point costs in patch 13.11) with +1 source taps, rounds-to-ult projection, and half carryover.',
      paragraphs: [
        'Valorant agents require 7, 8, or 9 Ultimate points in patch 13.11—including 7-point Resurrection on Sage (down from 8), 7-point Phoenix (13.02), and 7-point Reyna (12.02). Players gain +1 point for every kill, death, map Ult Orb pickup (usually 2 fixed orbs per map resetting each round), Spike plant (planter only), Spike defuse (defuser only, including completing a banked half-defuse), and eliminating a Clove who activated Not Dead Yet (patch 13.09).',
        'Because banked points carry across both rounds and halftime side swaps until spent, New Round and New Half preserve your current count while Ult Used resets it cleanly to 0. Entering your average points per round projects remaining rounds via ceil((Ult Cost − Points Earned) ÷ Avg Points/Round), paired with a shared 100s/45s match clock.'
      ],
      keyPoints: [
        'Patch 13.11 Verified Roster: 10 agents at 7 pts (including Sage 7), 17 agents at 8 pts, and 3 agents at 9 pts (Tejo, Viper, Killjoy).',
        'All +1 Point Sources: Kill, Death, Ult Orb, Planted Spike, Defused Spike (incl. half finish), and Killed Clove (Not Dead Yet, patch 13.09).',
        'Persistent Carryover & Clock: Points survive New Round and New Half until Ult Used resets to 0.'
      ]
    };
  }

  if (tool.id === 'valorant-battle-pass-planner') {
    return {
      title: '§11 Battle Pass XP Scaling (Tiers 1–55), Match XP & Act Pacing',
      summary: 'Calculates remaining Battle Pass XP across Tiers 1–50 (980,000 XP) and Epilogue 55 (1,162,500 XP) using verified match XP, 4,000 daily checkpoints, and user weekly XP.',
      paragraphs: [
        'Each Valorant Battle Pass spans 55 tiers (10 chapters of 5 tiers plus 5 Epilogue tiers). Tier 1 auto-completes, while Tiers 2–50 follow 750n + 500 XP (Tier 2 = 2,000; Tier 30 cumulative = 362,500; Tier 50 = 38,000 and 980,000 cumulative). Each Epilogue tier adds 36,500 XP, bringing the full 55-tier total to 1,162,500 XP.',
        'Unrated and Competitive match XP equals 100 per round played plus 200 per round won (multiplied by 1.03 after purchasing the 1,000 VP Premium Battle Pass, non-retroactive), alongside 4 × 1,000 = 4,000 XP/day in daily checkpoints. Because weekly mission XP is unpublished and varies per Act, users enter weekly XP directly; buying remaining non-Epilogue tiers defaults to an editable 300 VP input labelled single-source — check the in-game price.'
      ],
      keyPoints: [
        'Verified §11 Tier Formula: XP(n) = 750n + 500 for Tiers 2–50 (980,000 cum.), plus 5 × 36,500 Epilogue tiers (1,162,500 total).',
        'Match XP & Boost: 100/round played + 200/round won (13–7 = 4,600 XP; +3% = 4,738 XP) + 4,000 XP/day daily checkpoints.',
        'Strict Data Discipline: User-entered weekly XP, editable single-source 300 VP tier price, and labelled Spike Rush / Deathmatch secondary estimates.'
      ]
    };
  }

  if (tool.id === 'valorant-radianite-planner') {
    return {
      title: '§12 Radianite Points Pricing, Battle Pass Yields & Exact Pack Optimiser',
      summary: 'Solves the cheapest 20 / 40 / 80 RP pack mix (minimizing VP, tie-broken on least leftover RP) for skin upgrades and variants, then converts VP cost to USD/EUR.',
      paragraphs: [
        'Weapon skin upgrades cost 10 RP per level and color variants cost 15 RP each (requiring all upgrade levels first). Players earn 60 RP per Act on the free Battle Pass track or 160 RP total (+100 RP) with the Premium track, alongside 20 RP from Event Passes and 40 RP one-time from Basic Training.',
        'Direct RP packs cost 1,600 VP for 20 RP (80 VP/RP), 2,800 VP for 40 RP (70 VP/RP), and 4,800 VP for 80 RP (60 VP/RP). After subtracting current balance and expected pass RP, the exact DP solver minimizes total VP (e.g., 40 + 20 = 60 RP at 4,400 VP for 45 or 55 RP, beating one 80-pack at 4,800 VP) and calls the §1 VP solver for USD/EUR cost.'
      ],
      keyPoints: [
        'Exact Pack Optimiser: Searches 20 / 40 / 80 RP packs to minimize total VP cost first and leftover RP second.',
        'Verified Pass Yields: 60 RP free track, 160 RP total with premium track (+100), 20 RP event pass, 40 RP Basic Training.',
        'Reuses §1 VP Checkout: Automatically converts required VP into the cheapest USD or EUR store bundle mix.'
      ]
    };
  }

  if (tool.id === 'valorant-kingdom-credits-planner') {
    return {
      title: '§13 Kingdom Credits Economy, Checkpoint Steps & Agent Unlock Rules',
      summary: 'Models daily Kingdom Credits from checkpoints (up to 600/day) and matches, warns when earnings pass the 10,000 KC cap, and details Agent unlock paths.',
      paragraphs: [
        'Under Riot Support’s Kingdom Credits rules, KC caps at 10,000, never expires, and cannot be purchased. Four daily checkpoints grant 150 KC each (600 KC/day max) across 16 steps (4 steps/checkpoint: 1 step per round won in round-based modes, 2 steps per match in Spike Rush/TDM/Escalation, 0 in Deathmatch). Round-based matches also award 4 KC per round won + 2 KC per round played (e.g., 13–11 = 100 KC), while Spike Rush/TDM award 20 KC and Deathmatch/Escalation award 15 KC.',
        'Standard agents unlock for 8,000 KC, 1,000 VP, or a Free Agent Token (2 earned from Basic Training), and Agent Gear Tier 5 costs 2,000 KC per agent. New agents within their first 28 days are restricted exclusively to their 200,000 XP Recruitment Event or VP—so spend banked KC before crossing the 10,000 KC limit.'
      ],
      keyPoints: [
        '10,000 KC Cap Guard: Automatically flags when current balance + projected daily income wastes KC at the 10,000 limit.',
        'Exact Mode & Checkpoint Math: 4×won + 2×played (round-based), 20 KC (Spike Rush/TDM), 15 KC (Deathmatch/Escalation), plus 150/checkpoint.',
        'Unlock Alternatives: Distinguishes standard 8,000 KC / Free Token agents from the 28-day 200,000 XP launch restriction.'
      ]
    };
  }

  if (tool.id === 'valorant-damage-calculator') {
    return {
      title: '§14 Shield Absorption Formula & Side-by-Side 4-Armor Comparison',
      summary: 'Formula-driven per-shot shield and HP simulator across No Armor, Light (25/66%), Regen (50/100%, regen excluded), and Heavy (50/66%) from user-entered damage.',
      paragraphs: [
        'In Valorant, base health is 100 for every agent, and total effective HP equals Base HP + Shield Pool (100 No Armor, 125 Light Armor, 150 Regen Shield, 150 Heavy Armor). While shield pool remains, each shot deducts min(pool, damage × absorb%) from the shield and the remainder from HP—66% absorption on Light and Heavy Armor, and 100% absorption on Regen Shield (regeneration rate is excluded as unverified). Once the shield empties, HP absorbs 100% of remaining damage.',
        'Because weapon damage and range falloffs change per patch, this calculator avoids hardcoded weapon tables and takes exact damage per shot directly from the user—generating a complete shot-by-shot table (shield left, HP left, overkill wasted) and comparing all four shield types simultaneously.'
      ],
      keyPoints: [
        'User-Entered Damage Only: Patch-independent §14 formula model with zero hardcoded weapon damage or fire-rate tables.',
        'Exact Split Breakdown: Shows shot-by-shot shield depletion (e.g., Heavy 50 → 23.6 → 0 at 40 dmg), HP remaining, and overkill waste.',
        'All-4 Shield Comparison: Side-by-side summary for No Armor, Light Armor, Regen Shield (regen excluded), and Heavy Armor.'
      ]
    };
  }

  if (tool.id === 'valorant-win-rate-calculator') {
    return {
      title: 'Pure Arithmetic Win-Streak Recovery, KDA, Kill Participation & Headshot %',
      summary: 'Calculates exact win rate %, consecutive wins needed to hit any target %, KDA (with zero-death handling), Kill Participation %, and Headshot % purely from user inputs.',
      paragraphs: [
        'Win rate equals Wins / (Wins + Losses) × 100. To calculate the exact number of consecutive wins needed to lift your record to a higher target rate T (as a fraction), this calculator solves (Wins + x) / (Total + x) ≥ T via x = ceil((T × Total − Wins) / (1 − T)), cleanly returning 0 if your current win rate is already at or above target.',
        'Combat line metrics evaluate strictly on user-entered match numbers: KDA equals (Kills + Assists) / Deaths (displaying Kills + Assists paired with "perfect — no deaths" when Deaths = 0), Kill Participation equals (Kills + Assists) / Team Kills × 100, and optional Headshot % equals Headshots / Total Shots × 100. Zero-division inputs and unverified composite rating formulas are intentionally excluded.'
      ],
      keyPoints: [
        'Exact Streak Math: Solves 120W / 100L → 60% in exactly 30 consecutive wins (150 / 250 = 60.0%).',
        'Zero-Division Safe KDA: Displays Kills + Assists with "perfect — no deaths" whenever Deaths = 0.',
        'Clean Participation & HS%: Evaluates KP% against team kills and Headshot% against total shots purely from user inputs.'
      ]
    };
  }

  if (tool.id === 'valorant-random-agent-generator') {
    return {
      title: '§15 30-Agent Roster Filtering & Unbiased Team Drafting',
      summary: 'Randomly selects 1 agent or 5 distinct agents across the §15 30-agent roster filtered by Duelist, Initiator, Controller, or Sentinel.',
      paragraphs: [
        'Every draw pulls from the shared §15 30-agent list (9 Duelists, 7 Initiators, 7 Controllers, and 7 Sentinels, noting the 5 free-from-start agents Brimstone, Jett, Phoenix, Sage, and Sova) using strictly agent names and role tags with zero hidden win-rate weighting, ability tables, or tier classifications.',
        'Enabling Exclude already-shown prevents duplicate single rolls until all agents in the selected role filter have appeared, while Roll 5 (Team Mode) runs a Fisher-Yates shuffle without replacement so all 5 picks remain distinct.'
      ],
      keyPoints: [
        'Strict §15 Roster Data: Names + Role tags only across all 30 agents (zero stats, prices, or tier labels).',
        'Single & 5-Player Modes: Roll 1 animated copyable pick or 5 strictly distinct team picks per click.',
        'Non-Repeating Pool Option: Optional Exclude already-shown toggle with one-click Reset Shown control.'
      ]
    };
  }

  if (tool.id === 'valorant-agent-quiz') {
    return {
      title: 'Nine-Question Playstyle Archetype Matching (Zero Stats or Tier Claims)',
      summary: 'Matches your tactical instincts across 9 playstyle questions to a shortlist of 3 §15 Valorant agents with concise archetype explanations.',
      paragraphs: [
        'Instead of ranking agents by win rates or meta tiers, this 9-question profiler scores preferences across Aggressive Entry, Self-Reliant Skirmishing, Team Setup, Sightline Control, Methodical Site Anchoring, Recon & Flank Control, and Fast Mechanical Pace.',
        'Each choice adds weighted contributions toward those playstyle dimensions, surfacing the 3 §15 agents whose archetype profiles best mirror how you like to take duels, anchor bombsites, and play clutches—paired with crisp one-line reasons and instant Retake / Copy controls.'
      ],
      keyPoints: [
        '9 Playstyle Axes Questions: Covers role preference, aggression, mechanics, lurking, team utility, defense, info, clutches, and rhythm.',
        'Top-3 Shortlist + Reasons: Recommends 3 §15 agents strictly on playstyle fit with no win rates or tier claims.',
        'Zero Team-Comp Scope Creep: Focused cleanly on personal playstyle discovery rather than composition grading.'
      ]
    };
  }

  if (tool.id === 'valorant-name-generator') {
    return {
      title: 'Six Thematic Word Lists, Generic Handles & Plain String Length Counting',
      summary: 'Generates batches of generic Valorant gamertag ideas across Dark/Edgy, Funny, One-Word, Pro-Style, Cute, and Tactical categories with plain character counts.',
      paragraphs: [
        'Draws from six builder-written word banks—combining curated prefixes, roots, single-word coinages, and any optional alphanumeric keyword you enter—without borrowing real pro player handles, streamer tags, or team/brand names.',
        'Short and Long controls act strictly as stylistic length-feel preferences, and every name displays its exact plain string length (character count) alongside Save Favorites and one-tap Copy actions.'
      ],
      keyPoints: [
        'Six Generic Styles: Dark/Edgy, Funny, One-Word, Pro-Style, Cute, and Tactical invented handles only.',
        'Exact Character Counter: Every handle reports its plain string character count directly.',
        'Keyword & Length-Feel Controls: Blend any custom keyword and pick Short or Long purely as a style filter.'
      ]
    };
  }

  if (tool.gameId === 'valorant' && tool.badge === 'Scheduled') {
    const stepSummary = (tool.howToGuide?.steps || [])
      .map(s => `${s.title}: ${stripTrailingPeriod(stripMathDelimiters(s.description))}`)
      .join(' ');
    const tagFocus = (tool.tags || []).slice(0, 4).join(', ');
    const faqNote = tool.faqs?.[0]?.answer ? ensurePeriod(stripMathDelimiters(tool.faqs[0].answer)) : '';
    return {
      title: `${tool.name} — Planned ${tool.formulaExplained.title}`,
      summary: `${ensurePeriod(stripMathDelimiters(tool.shortDescription))} Planned coverage spans ${tagFocus || 'Valorant'}.`,
      paragraphs: [
        `${ensurePeriod(stripMathDelimiters(tool.description))} Within the Valorant suite, ${tool.name} targets ${tagFocus || tool.name} using strictly verified formulas.`,
        `${stepSummary ? `Planned workflow stages cover ${stepSummary} ` : ''}${ensurePeriod(stripMathDelimiters(tool.formulaExplained.details))} ${faqNote}`.trim()
      ],
      keyPoints: [
        `Module Scope (${tool.name}): ${ensurePeriod(stripMathDelimiters(tool.shortDescription))}`,
        `Planned Topics: ${tagFocus || 'Verified Valorant formulas'}`,
        `Hub Companion: Cross-linked with ${tool.relatedToolIds.slice(0, 2).join(' and ')} inside /games/valorant.`
      ]
    };
  }

  if (tool.id === 'cs2-crosshair-builder') {
    return {
      title: 'CS2 Crosshair Builder — 44-Character Base-57 Share Code Generator & Live Recoil Simulator',
      summary: 'Build, customize, and test Counter-Strike 2 crosshairs with real-time base-57 code generation, spray-pattern climb animation, map backdrops, and 25-command autoexec exports.',
      paragraphs: [
        'Counter-Strike 2 uses a proprietary 44-character base-57 share code encoding 32 binary bytes, starting with the "CS" prefix. Our builder decodes and encodes every byte according to Valve\'s binary specification—including style, length, thickness, gap, outline mode, center dot, T-shape, primary RGBA, and outline RGBA.',
        'The live preview simulates real in-game sightlines across iconic backdrops including Dust II, Mirage, Inferno, Smoke grenades, and dark backgrounds, complete with follow-recoil climb animation and zoom magnification (1x to 4x). You can copy one-click share codes for in-game import or copy all 25 autoexec console commands.'
      ],
      keyPoints: [
        'Valve Base-57 Binary Serialization: Full 32-byte binary encoding with checksum validation and screen height normalization.',
        'Recoil Follow Climb Simulation: Visually test cl_crosshair_recoil true behavior against weapon recoil patterns.',
        'Map Backdrops & Zoom Controls: Evaluate crosshair visibility against Mirage palace, Dust II doors, Inferno banana, and smoke volume.',
        'Console Command Generator: 25 copy-pasteable console variables for your autoexec.cfg configuration.'
      ]
    };
  }

  if (tool.id === 'cs2-sensitivity-converter') {
    return {
      title: 'CS2 Sensitivity Converter — Source 2 Yaw Constant (0.022°) & Exact cm/360 Preservation',
      summary: 'Convert mouse sensitivity between Counter-Strike 2, Valorant, Apex Legends, Overwatch 2, Call of Duty, and Team Fortress 2 with zero muscle memory loss and automatic DPI scaling.',
      paragraphs: [
        'Counter-Strike 2 executes camera rotation using the Source 2 engine default m_yaw constant of 0.022 degrees per mouse count at sensitivity 1.0. This makes CS2 sensitivity 1:1 identical with CS:GO, Apex Legends, and Team Fortress 2 at equal DPI. Converting to Valorant requires adjusting for Riot\'s 0.07° yaw (CS2 sens ≈ Valorant × 3.1818), while Overwatch 2 and Call of Duty use 0.0066° (CS2 sens ≈ OW2 ÷ 3.3333).',
        'Our converter verifies that physical 360-degree rotation distance (cm/360) is mathematically identical between both titles. The optional DPI-change helper automatically applies inverse scaling (DPI_source / DPI_target) so upgrading sensor hardware preserves exact arm and wrist flick distances.'
      ],
      keyPoints: [
        'Verified Source 2 Yaw (0.022°): Exact angular step mapping across all supported game engines.',
        'Zero Muscle Memory Loss: Guarantees 100% identical physical cm/360 swipe distance on both sides.',
        'DPI Scaling Helper: Seamlessly switch from 400 or 800 DPI to 1600+ DPI without altering aim feel.',
        'Multi-Game Matrix: Instant cross-reference table comparing equivalent sensitivities across 7 titles.'
      ]
    };
  }

  if (tool.id === 'cs2-edpi-calculator') {
    return {
      title: 'CS2 eDPI & cm/360 Calculator — ProSettings Benchmark & Sensor DPI Scaling',
      summary: 'Calculate true Counter-Strike 2 eDPI, physical mousepad swipe distance, and benchmark your settings against 100 verified CS2 professional players.',
      paragraphs: [
        'In Counter-Strike 2, effective DPI (eDPI) normalizes hardware sensor resolution and software sensitivity into a single comparable value: eDPI = DPI × in-game sensitivity. Physical 360-degree rotation distance is computed directly via the Source 2 yaw formula: cm/360 = 41,563.64 / eDPI.',
        'Based on verified ProSettings benchmark data (100 CS2 pros, Dec 2026 via SteamDB), the median professional eDPI is 832, corresponding to 51.7 cm per 360-degree turn. The middle 50% (interquartile range) spans 42.2 cm to 54.7 cm/360. 48% of tracked pros utilize 800 DPI and 45% utilize 400 DPI, establishing high-precision arm-aiming with wrist micro-corrections as the competitive norm.'
      ],
      keyPoints: [
        'Normalized eDPI Calculation: Directly compare 400 DPI × 2.0 with 800 DPI × 1.0 (both equal 800 eDPI).',
        'Physical Mousepad Measurement: Exact cm/360 and inches/360 distance requirements for mousepad sizing.',
        'ProSettings Reference Marker: Visual distribution indicator comparing your speed to 100 tracked pros (median 832 eDPI).',
        'Hardware DPI Helper: Instant calculation table providing equivalent sensitivity values for 400, 800, 1200, 1600, and 3200 DPI.'
      ]
    };
  }

  if (tool.id === 'cs2-viewmodel-generator') {
    return {
      title: 'CS2 Viewmodel Generator — Source 2 Offset Limits, Hand Toggle & Console Export',
      summary: 'Configure CS2 weapon viewmodel_fov, X/Y/Z offsets, and left/right hand preference (cl_prefer_lefthanded) with automatic range clamping and instant semicolon console output.',
      paragraphs: [
        'Counter-Strike 2 enforces strict bounds on viewmodel parameters: viewmodel_fov (54–68, default 60), viewmodel_offset_x (-2.5 to 2.5, default 1), viewmodel_offset_y (-2 to 2, default 1), and viewmodel_offset_z (-2 to 2, default -1). Any out-of-range console entry is clamped automatically by the engine.',
        'Unlike CS:GO, cl_righthand does not exist in CS2. Handedness is controlled by cl_prefer_lefthanded (0 for right hand default, 1 for left hand) and toggled mid-match via the switchhands command (default key H). Note that viewmodel settings are purely visual and never impact recoil, spread, accuracy, or camera FOV. Valve deprecated the Couch preset on 25 Apr 2024.'
      ],
      keyPoints: [
        'Official & Community Presets: Switch between Desktop (60 / 1 / 1 / -1) and the Community "Pro" setup (68 / 2.5 / 0 / -1.5).',
        'Verified Range Clamping: Automatic enforcement and visual feedback whenever inputs exceed CS2 engine boundaries.',
        'Source 2 Hand Preference: Outputs cl_prefer_lefthanded 0/1 instead of legacy CS:GO cl_righthand.',
        'One-Click Semicolon Export: Single-line command ready for developer console or autoexec.cfg.'
      ]
    };
  }

  if (tool.id === 'cs2-fov-calculator') {
    return {
      title: 'CS2 Aspect Ratio & Horizontal FOV Calculator — Stretched Scaling & Hor+ Math',
      summary: 'Calculate CS2 horizontal camera FOV and stretched player model scaling factors across 4:3, 16:10, 16:9, and 21:9 resolutions.',
      paragraphs: [
        'In Counter-Strike 2 competitive matchmaking, vertical camera FOV is locked while horizontal FOV expands according to render aspect ratio via hFOV = 2 × atan(tan(45°) × (aspect ÷ (4/3))). Standard 4:3 resolutions (like 1280×960) render at 90.00° hFOV, 16:10 renders at 100.39°, 16:9 renders at 106.26°, and 21:9 reaches 120.51°.',
        'When stretching a 4:3 render resolution onto a 16:9 display, the engine render hFOV stays fixed at 90.00°, while player models and horizontal pixels scale by display aspect ÷ render aspect = 1.3333 (33.3% wider). ProSettings tracking (Nov 2026) reports 1280×960 (4:3 stretched) is used by 53% of tracked CS2 pros.'
      ],
      keyPoints: [
        'Exact Hor+ Camera Math: Calculates horizontal FOV for any custom width × height or quick-pick resolution.',
        'Stretched Model Width Factor: Computes exact horizontal magnification when stretching across monitors.',
        'Black Bars & Native Modes: Confirms 1.0 scaling factor when pixel proportions remain unstretched.',
        'Verified Aspect Reference Table: Side-by-side comparison for 5:4, 4:3, 3:2, 16:10, 16:9, and 21:9.'
      ]
    };
  }

  if (tool.id === 'cs2-economy-planner') {
    return {
      title: 'CS2 Economy & Buy Planner — MR12 Loss-Counter Ladder, Bonuses & Game-File Prices',
      summary: 'Simulate Counter-Strike 2 Premier/Competitive MR12 round-by-round economy using verified 25 Oct 2026 prices, loss-counter step-downs, +$600 plant bonuses, and +$50 CT kill bonuses.',
      paragraphs: [
        'Counter-Strike 2 Premier and Competitive halves follow MR12 rules starting at $800 with a $16,000 money cap (and $10,000 Overtime MR3 starts). Crucially, the loss counter begins at 1 ($1,900 payout) at the start of every half, climbs by 1 on each loss up to 4 ($3,400), and steps down by 1 on each win (minimum 0, $1,400) rather than resetting immediately.',
        'All item prices are sourced from a single game-files dataset (25 Oct 2026), covering side-restricted weapons, armor, defuse kits, and grenades, alongside weapon-class kill rewards ($100 AWP/Zeus to $1,500 Knife), T-side +$300 planter / +$600 bomb-planted loss bonuses (23 May 2024 update), CT +$300 defuser bonuses, and the +$50 CT team kill bonus (15 Jul 2025 update).'
      ],
      keyPoints: [
        'Loss-Counter Step-Down Engine: Accurately starts halves at counter 1 and steps down 1 rung on wins.',
        'Verified Game-File Dataset (25 Oct 2026): Complete T and CT buy menus with side restrictions and exact kill rewards.',
        'Modern CS2 Bonus Rules: Includes the +$600 plant-on-loss update, +$50 per-T CT team kill bonus, and $0 time-expired survivor toggle.',
        'Next-Round Buy Call Guidance: Compares projected cash against T ($4,600 Full / $2,450 Force) and CT ($5,300 Full / $2,600 Force) benchmarks.'
      ]
    };
  }

  if (tool.id === 'cs2-premier-rating-planner') {
    return {
      title: 'CS2 Premier Rating Planner — 5,000-Point Colour Bands & Break-Even Math',
      summary: 'Plan your Counter-Strike 2 Premier climb across Grey, Light Blue, Blue, Purple, Pink, Red, and Gold bands using your own in-game projected win/loss deltas.',
      paragraphs: [
        'Counter-Strike 2 Premier displays a numeric CS Rating organized into seven 5,000-point colour bands (0–4,999 Grey #b0c3d9, 5,000–9,999 Light Blue #8cc6ff, 10,000–14,999 Blue #6a7dff, 15,000–19,999 Purple #c166ff, 20,000–24,999 Pink #f03cff, 25,000–29,999 Red #eb4b4b, and 30,000+ Gold #ffd700). Rating remains hidden until 10 seasonal Premier wins are achieved, and promotion/relegation matches trigger at colour boundaries.',
        'Because Valve does not publish the rating formula, average gain per win and loss per defeat are strictly user inputs copied from CS2\'s pre-match projection. Using those values, the planner computes net rating per match, estimated matches and hours, a wins-only path, and the exact break-even win rate. Classic per-map Competitive uses 18 skill groups (Silver I to The Global Elite) with no numeric progress and is listed for reference only.'
      ],
      keyPoints: [
        'Verified 7-Band Colour Ladder: Exact 5,000-point tiers and hex swatches from Grey (#b0c3d9) to Gold (#ffd700).',
        'Strictly User-Entered ± Values: Never guesses unpublished Valve formulas or invents percentile rankings.',
        'Break-Even & Non-Climbing Guardrail: Immediately flags win rates at or below break-even without showing invalid match estimates.',
        'Competitive Skill Groups Reference: Lists all 18 classic per-map skill groups separately from Premier CS Rating.'
      ]
    };
  }

  if (tool.id === 'cs2-launch-options-generator') {
    return {
      title: 'CS2 Launch Options Generator — Verified Source 2 Flags & Dead-Flag Audit',
      summary: 'Build verified Steam Launch Options for Counter-Strike 2 while stripping obsolete CS:GO flags (-tickrate 128, -novid, +cl_forcepreload 1) and unconfirmed CPU parameters.',
      paragraphs: [
        'Steam Launch Options for Counter-Strike 2 (Steam → CS2 → Properties → General → Launch Options) mix "-" startup flags such as -console, -fullscreen, -windowed / -sw, -noborder, -w <px> -h <px>, -refresh / -freq <Hz>, -vulkan, -nojoy, and -language <name> with "+" console commands executed on load (+exec <file>, +fps_max <n>).',
        'Many legacy CS:GO guides still list dead flags that Source 2 ignores or removed (-tickrate 128, -novid, -d3d9ex / -nod3d9ex / -dxlevel, +cl_forcepreload 1, -noaafonts, -processheap) or disputed flags (-threads, -high, -mainthreadpriority). This generator omits every dead and unconfirmed flag and shows explicit warnings for -allow_third_party_software (Trust Factor impact) and one-time -autoconfig.'
      ],
      keyPoints: [
        'Verified Working Flags Only: Never emits -tickrate, -novid, -high, -threads, or removed DX9 parameters.',
        'Steam-Order Output: Places "-" engine flags cleanly ahead of "+" startup console commands like +exec autoexec.cfg.',
        'Explicit Safety Warnings: Surfaces Trust Factor guidance on -allow_third_party_software and one-launch removal on -autoconfig.',
        'Built-In Audit Panels: Documents why dead CS:GO flags and unconfirmed CPU flags should be omitted.'
      ]
    };
  }

  if (tool.id === 'cs2-bind-generator') {
    return {
      title: 'CS2 Bind Generator — Official Grenade, Buy & Utility Binds for autoexec.cfg',
      summary: 'Generate official-server-safe grenade slot binds (slot6–slot10), semicolon buy binds with live §4 cost totals, and utility binds ready to save in autoexec.cfg.',
      paragraphs: [
        'Counter-Strike 2 binds are split into three official-server modules: direct grenade slots (slot6 HE, slot7 Flashbang, slot8 Smoke, slot9 Decoy, slot10 Molotov/Incendiary), semicolon-chained buy commands (bind "<key>" "buy ak47; buy vesthelm; buy flashbang") priced from the §4 economy dataset, and single-action utility binds (mwheeldown/mwheelup +jump, lastinv, switchhands, voice_modenable_toggle, drop).',
        'Following Valve\'s 19 Aug 2024 ("Side-stepping Skill") update, any bind combining two or more protected actions (jump, attack, attack2, duck, movement keys, reload, use, zoom, sprint) is ignored on official servers and requires sv_cheats 1 + cl_allow_multi_input_binds 1 on local servers. Therefore, the classic jump-throw alias is isolated in a clearly labelled practice-only module and omitted from combined autoexec.cfg output by default.'
      ],
      keyPoints: [
        'Official Grenade Slots (slot6–slot10): Instant single-key equip binds plus slot1–slot5 weapon/C4 reference.',
        'Buy Binds with Exact §4 Totals: Full 40-item verified buy-name catalog with live dollar cost calculation.',
        'Aug 2024 Multi-Input Compliance: Excludes blocked jump-throw aliases from autoexec.cfg unless practice-only mode is ticked.',
        'Restart Persistence: Ready for game/csgo/cfg/autoexec.cfg loaded via +exec autoexec.cfg.'
      ]
    };
  }

  if (tool.id === 'cs2-practice-config-generator') {
    return {
      title: 'CS2 Practice Config Generator — Verified Source 2 Server & Grenade Lineup Commands',
      summary: 'Generate clean practice.cfg scripts for local Counter-Strike 2 servers starting with sv_cheats 1 and modern Source 2 grenade feedback commands.',
      paragraphs: [
        'Practicing smoke, flash, and molotov lineups in Counter-Strike 2 requires updated Source 2 console commands. Legacy CS:GO trajectory cvars are obsolete and fail in CS2; modern practice configs rely on sv_cheats 1 followed by sv_grenade_trajectory_prac_pipreview 1, sv_grenade_trajectory_prac_trailtime 8 (maximum trail length), cl_grenadepreview 1 for live throw arcs, ammo_grenade_limit_total 5, and a bind for sv_rethrow_last_grenade.',
        'Along with utility tools, you can toggle sv_infinite_ammo 1 (no reload, infinite utility) or 2 (infinite reserve, reloads kept), mp_buy_anywhere 1 with $60,000 max money and mp_buytime 9999, bot kicking and team limit removal, 60-minute endless rounds (mp_ignore_round_win_conditions 1), instant respawn on death, bullet impact boxes (sv_showimpacts 1), and optional noclip/god commands.'
      ],
      keyPoints: [
        'sv_cheats 1 Ordered First: Ensures every cheat-protected command executes cleanly on local servers.',
        'Modern CS2 Grenade Suite: Uses PIP preview, 8 s trail time, cl_grenadepreview 1, and sv_rethrow_last_grenade.',
        'Zero Dead CS:GO Commands: Strictly excludes obsolete trajectory cvars that do nothing in CS2.',
        'One-Click .cfg Download: Save directly to game/csgo/cfg and run exec <name> in console.'
      ]
    };
  }

  if (tool.id === 'cs2-bomb-timer') {
    return {
      title: 'CS2 C4 Bomb Timer — 40.0s Detonation Fuse, Kit Cutoffs & Non-Banking Defuse Mechanics',
      summary: 'Track Counter-Strike 2 bomb detonation (40.0s), 5s kit (35.0s cutoff) vs 10s no-kit (30.0s cutoff) defuse windows, 3.2s plant timing, and non-banking interrupts.',
      paragraphs: [
        'In Counter-Strike 2 Premier and Competitive modes, regulation rounds last 1:55 (115 s) before the bomb is planted, and completing a C4 plant takes 3.2 seconds. Once planted, the fuse detonates in exactly 40.0 seconds (mp_c4timer 40). Defusing takes 10.0 seconds without a kit (making 30.0 s elapsed the absolute last safe start) or 5.0 seconds with a defuse kit (making 35.0 s elapsed the last safe start).',
        'Crucially, CS2 does not bank partial defuse progress: releasing or getting forced off the bomb immediately resets defuse progress back to 0.0 s, requiring a full 5.0 s or 10.0 s channel again. After 30.0 s elapsed post-plant, only a defuse kit can succeed up to the 35.0 s cutoff.'
      ],
      keyPoints: [
        '40.0 s Tenths-Precision Fuse: Live countdown with visual 30.0 s (no-kit) and 35.0 s (kit) cutoff markers.',
        'Three Clear Defuse States: Displays Defuse Possible, Only-Kit-Possible (> 30.0 s), and Too Late in real time.',
        'Non-Banking Interrupt Bar: Stopping a defuse resets progress straight to zero, matching CS2 server rules.',
        'Optional Pre-Plant & Alerts: Includes 115 s round clock with 3.2 s planting indicator plus off-by-default sound and vibration toggles.'
      ]
    };
  }

  if (tool.id === 'cs2-damage-calculator') {
    return {
      title: 'CS2 Damage & Armor Calculator — Single-Floor Model & Direct Penetration Math',
      summary: 'Calculate exact per-shot damage, shots to kill 100 HP, and shot-by-shot HP tables using user-entered at-range base damage, armor penetration %, and hitbox multipliers.',
      paragraphs: [
        'Counter-Strike 2 calculates per-shot damage using floor(base damage × hitbox multiplier × armor factor), floored once at the end. Hitbox multipliers are Head (weapon-specific, user-entered, default ×4), Chest & arms (×1), Stomach (×1.25), and Legs (×0.75). Standard Kevlar covers the chest, arms, and stomach, while a Helmet adds head protection; legs are never covered by armor.',
        'When a hitbox is covered by armor, the armor penetration percentage (such as 77.5% → ×0.775) is multiplied directly without halving again, because the published percentage already includes the ×0.5 armor ratio factor. Armor reduction stays at full value while any armor remains, and range falloff is excluded so players enter their at-range base damage directly without any built-in weapon database.'
      ],
      keyPoints: [
        'Direct Armor Penetration %: Never halves armor penetration twice, preventing the classic 27-vs-13 damage bug.',
        'Exact Coverage Rules: Legs ignore all armor states; head uses armor only with Kevlar + Helmet.',
        'User-Entered Inputs Only: No hidden weapon database; toggle Compare Mode to test two setups side by side.',
        'Full HP-Remaining Table: Displays shot-by-shot damage and HP down to 0 on a 100 HP target.'
      ]
    };
  }

  if (tool.id === 'cs2-trade-up-calculator') {
    return {
      title: 'CS2 Trade-Up Float & Odds Calculator — Normalised Float Rule & Covert Mode',
      summary: 'Evaluate 10-input Standard and 5-input Covert CS2 trade-up contracts with normalised float math, exact outcome odds %, and target-wear reachability.',
      paragraphs: [
        'Counter-Strike 2 computes trade-up output floats using normalised input floats: n_i = (float_i − min_i) ÷ (max_i − min_i), averaged across all 10 inputs in Standard mode (or 5 Covert inputs into knife/gloves in Covert mode since 22 Oct 2025), then mapped via outMin + average × (outMax − outMin). Averaging raw floats directly is the stale pre-Oct-2024 rule and produces inaccurate predictions.',
        'Outcome probabilities follow P(specific skin) = (inputs from its collection ÷ total inputs) ÷ (next-rarity skins in that collection) and sum to 100%. The built-in Target-Wear Helper checks whether a desired wear band (Factory New < 0.07 through Battle-Scarred ≥ 0.45) overlaps each candidate output range and computes the exact normalised float needed, using strictly user-entered floats, caps, and optional prices with no skin database or live prices.'
      ],
      keyPoints: [
        'Current Normalised Float Formula: Computes exact per-input n_i and avoids the obsolete pre-Oct-2024 raw float average.',
        'Standard (10) & Covert (5) Modes: Supports standard rarity upgrades and post-Oct-2025 5-Covert knife/gloves contracts.',
        'Target-Wear Reachability Helper: Flags impossible bands (such as FN when min ≥ 0.07) or gives exact required normalised averages.',
        'Zero Database / Live Prices: All floats, float ranges, counts, and optional cost/price inputs come strictly from the user.'
      ]
    };
  }

  if (tool.id === 'cs2-win-rate-calculator') {
    return {
      title: 'CS2 Win Rate, KDA & ADR Calculator — Exact Deterministic Match Math',
      summary: 'Calculate career win percentage, consecutive wins to hit a target win rate, match KDA with zero-death protection, Kill Participation %, Headshot %, and ADR.',
      paragraphs: [
        'The Record panel uses your entered wins and total games played to compute Win Rate = wins ÷ games × 100 and determines the exact straight wins required to reach any target win rate via ceil((target × total − wins) ÷ (1 − target)), returning 0 immediately when you have already reached or exceeded your target.',
        'The Match-Line panel calculates KDA = (kills + assists) ÷ deaths—displaying kills + assists alongside a "perfect — no deaths" note when deaths equal 0—together with optional team Kill Participation % ((kills + assists) ÷ team kills × 100), Headshot % (headshot kills ÷ kills × 100), and ADR (total damage ÷ rounds played). Only transparent, user-entered arithmetic is included, without any unpublished proprietary match scores.'
      ],
      keyPoints: [
        'Two Focused Panels: Separates long-term Win Rate & Streak math from single-match KDA, KP%, HS%, and ADR.',
        'Zero-Death Safe KDA: 0 deaths displays kills + assists clearly flagged as "perfect — no deaths".',
        'Verified Straight-Wins Solver: Automatically returns 0 wins needed whenever current win rate meets or beats your target.',
        'Pure Deterministic Formulas: Every output derives directly from your numbers with zero opaque rating formulas.'
      ]
    };
  }

  if (tool.id === 'cs2-random-map-generator') {
    return {
      title: 'CS2 Random Map Generator — Active Duty Pool (Premier Season 5, Dec 2026)',
      summary: 'Uniform random CS2 map picker backed by the single Active Duty — Premier Season 5 (Dec 2026) configuration plus custom defusal additions and no-repeat cycling.',
      paragraphs: [
        'All seven Active Duty maps from Premier Season 5 (since 8 Jul 2026)—Ancient, Anubis, Cache, Dust II, Inferno, Mirage, and Nuke—are loaded from a single labelled configuration and enabled as toggle chips by default. Whenever you are organizing custom lobbies or scrims, the Custom Pool section lets you toggle in Train, Overpass, or Vertigo.',
        'Clicking "Pick a map" runs a quick roll animation and lands on one uniformly-random enabled map (1 ÷ N equal probability). Enabling no-repeat mode or clicking "Pick again without repeats" tracks picked maps and cycles through the entire enabled set before allowing any repeat.'
      ],
      keyPoints: [
        'Premier Season 5 Pool (Dec 2026): Exactly the 7 verified Active Duty maps enabled out of the box.',
        'Custom Official Defusal Additions: Optionally toggle Train, Overpass, and Vertigo in seconds.',
        'No-Repeat Cycling: Exhausts every enabled map once before starting a new cycle.',
        'Single Source Config: Clean pool labeling keeps seasonal updates transparent and verifiable.'
      ]
    };
  }

  if (tool.id === 'cs2-role-quiz') {
    return {
      title: 'What CS2 Role Should You Play? — Six Tactical Playstyle Archetypes',
      summary: 'Identify your top Counter-Strike 2 role and runner-up across Entry Fragger, AWPer, Support Rifler, Lurker, In-Game Leader, and Anchor.',
      paragraphs: [
        'Unlike hero shooters, Counter-Strike 2 gives every teammate identical movement and weapon access—meaning roles reflect tactical decisions rather than locked agents. This 9-question assessment scores your habits across opening duels, scoped AWP control, teammate utility and trades, quiet late flanks, mid-round calling, and defensive site anchoring.',
        'Completing all questions surfaces both your top matching archetype (Entry Fragger, AWPer, Support Rifler, Lurker, In-Game Leader, or Anchor) and your runner-up fit with clear tactical descriptions and zero stat or meta claims.'
      ],
      keyPoints: [
        'Six Verified Archetypes: Covers Entry Fragger, AWPer, Support Rifler, Lurker, In-Game Leader, and Anchor.',
        'Top Role & Runner-Up: Shows your primary tactical home plus a complementary secondary role.',
        'Pure Playstyle Focus: Evaluates opening duels, AWP comfort, utility, flanks, comms, and site defense with no invented stats.',
        'Instant Restart & Share: Copy your summary for teammates or restart the quiz anytime.'
      ]
    };
  }

  if (tool.id === 'cs2-name-generator') {
    return {
      title: 'CS2 Name Generator — Five Word Styles & Plain Character Counts',
      summary: 'Generate CS2-flavoured gamertags across Clean, Edgy, Funny, Pro-style, and One-word categories with click-to-copy and plain character counts.',
      paragraphs: [
        'Pick from five distinct CS2-flavoured styles—Clean, Edgy, Funny, Pro-style, and One-word—and optionally blend in your own keyword to generate batches of 8, 12, or 16 distinct gamertags client-side.',
        'Every generated card displays its exact plain character count so you can spot short, crisp handles at a glance without relying on any claimed platform limit, and clicking any tag or Copy button copies it immediately to your clipboard.'
      ],
      keyPoints: [
        'Five Curated Categories: Clean, Edgy, Funny, Pro-style, and One-word CS2 word banks.',
        'Plain Character Counts: Clear character measurement beside every tag for scoreboard legibility.',
        'Optional Keyword Blending: Inject your favorite clan root, callout, or initials into any batch.',
        'One-Click Copy & Save: Copy directly from any card or favorite tags across batches.'
      ]
    };
  }

  if (tool.gameId === 'cs2' && tool.badge === 'Scheduled') {
    const stepSummary = (tool.howToGuide?.steps || [])
      .map(s => `${s.title}: ${stripTrailingPeriod(stripMathDelimiters(s.description))}`)
      .join(' ');
    const tagFocus = (tool.tags || []).slice(0, 4).join(', ');
    const faqNote = tool.faqs?.[0]?.answer ? ensurePeriod(stripMathDelimiters(tool.faqs[0].answer)) : '';
    return {
      title: `${tool.name} — Planned ${tool.formulaExplained.title}`,
      summary: `${ensurePeriod(stripMathDelimiters(tool.shortDescription))} Planned coverage spans ${tagFocus || 'Counter-Strike 2'}.`,
      paragraphs: [
        `${ensurePeriod(stripMathDelimiters(tool.description))} Within the Counter-Strike 2 suite, ${tool.name} targets ${tagFocus || tool.name} using strictly verified game mechanics.`,
        `${stepSummary ? `Planned workflow stages cover ${stepSummary} ` : ''}${ensurePeriod(stripMathDelimiters(tool.formulaExplained.details))} ${faqNote}`.trim()
      ],
      keyPoints: [
        `Module Scope (${tool.name}): ${ensurePeriod(stripMathDelimiters(tool.shortDescription))}`,
        `Planned Topics: ${tagFocus || 'Verified Counter-Strike 2 formulas'}`,
        `Hub Companion: Cross-linked with ${tool.relatedToolIds.slice(0, 2).join(' and ')} inside /games/cs2.`
      ]
    };
  }

  if (tool.id === 'cod-sensitivity-converter') {
    return {
      title: 'Call of Duty Sensitivity Converter — Unified 0.0066° Yaw Across BO7, MW4 & Warzone',
      summary: 'Preserve exact mousepad turn distance (cm/360) between Call of Duty, CS2, Valorant, Apex Legends, and Overwatch 2, or rescale cleanly across mouse DPI upgrades.',
      paragraphs: [
        'Call of Duty titles—including Black Ops 7 (BO7), Modern Warfare 4 (MW4), and Warzone—share an identical 0.0066° per mouse count yaw multiplier (the same yaw as Overwatch 2, while CS2 and Apex Legends use 0.022° and Valorant uses 0.07°). Using Converted sens = sens × (yaw_from ÷ yaw_to) × (DPI_from ÷ DPI_to), your unrounded physical turn distance cm/360 = 914.4 ÷ (yaw × sens × DPI) remains matched on both the source and target sides.',
        'Switching your mouse sensor DPI inside the same game is equally exact via DPI Change Mode: scaling from 800 DPI down/up to 1600 DPI halves your Call of Duty in-game value while preserving your exact cm/360. Because Call of Duty controller stick sensitivity runs on a 0–20 response-curve scale rather than a linear yaw factor, no honest numeric conversion exists to or from controller stick values.'
      ],
      keyPoints: [
        'Shared CoD Yaw (0.0066°): Applies identically to BO7, MW4, and Warzone (cm/360 = 138,545.45 ÷ eDPI).',
        'Both-Sides cm/360 Verification: Confirms identical mousepad turn distance across Call of Duty, CS2, Valorant, Apex Legends, and Overwatch 2.',
        'Dedicated DPI-Change Mode: Rescale CoD sensitivity smoothly when switching mouse hardware DPI.',
        'Honest Scope: Clearly explains why controller 0–20 stick settings cannot convert numerically to mouse yaw.'
      ]
    };
  }

  if (tool.id === 'cod-edpi-calculator') {
    return {
      title: 'Call of Duty eDPI & cm/360 Calculator — Physical Swipe & Common DPI Equivalents',
      summary: 'Calculate physical cm/360 as your headline Call of Duty aim metric alongside eDPI, descriptive speed bands, and matching 400 / 800 / 1600 / 3200 DPI sensitivities.',
      paragraphs: [
        'Because Black Ops 7 (BO7), Modern Warfare 4 (MW4), and Warzone share the verified 0.0066° per mouse count yaw constant, your Call of Duty effective DPI (DPI × Sensitivity) determines physical turn distance directly via cm/360 = 138,545.45 ÷ eDPI. For example, 800 DPI at sensitivity 5.0 yields 34.64 cm/360, while 800 DPI at 2.0 produces 86.59 cm/360.',
        'To help interpret raw turn distance at a glance, the calculator places your result into five descriptive UI categories—Very fast (15–25), Fast (25–35), Balanced (35–50), Slow (50–70), and Very slow (70–100 cm/360)—which are strictly descriptive labels rather than sensitivity recommendations or pro player benchmarks. An integrated equivalent-DPI table also lists exact matching sensitivities at 400, 800, 1600, and 3200 DPI for the same cm/360.'
      ],
      keyPoints: [
        'Headline cm/360 Metric: Computes 138,545.45 ÷ (DPI × Sens) using CoD’s 0.0066° yaw.',
        'Descriptive UI Bands Only: Categories from Very fast (15–25) to Very slow (70–100 cm/360) are labeled transparently as UI descriptors, not pro data or targets.',
        'Same-cm/360 DPI Table: Displays matching sensitivities across 400, 800, 1600, and 3200 DPI (e.g., 10.0 / 5.0 / 2.5 / 1.25 for 34.64 cm).'
      ]
    };
  }

  if (tool.id === 'cod-ads-sensitivity-calculator') {
    return {
      title: 'Call of Duty ADS Sensitivity Calculator — Low-Zoom & High-Zoom ADS cm/360',
      summary: 'Compute effective Low-Zoom and High-Zoom ADS sensitivity (Base Sens × Multiplier) and exact resulting ADS cm/360 across BO7, MW4, and Warzone.',
      paragraphs: [
        'Call of Duty provides separate Low-Zoom and High-Zoom ADS sensitivity multipliers in the settings menu (defaulting to 1.00), yet the in-game UI never displays the physical cm/360 produced by those sliders. This tool bridges that gap by computing Effective ADS Sens = Base CoD Sens × ADS Multiplier and converting both zoom brackets into physical cm/360 using Call of Duty’s verified 0.0066° yaw constant.',
        'Rather than guessing or hardcoding individual per-weapon optic magnification levels, every calculation operates strictly on your own Base Sensitivity, Mouse DPI, Low-Zoom Multiplier, and High-Zoom Multiplier. At 1.00×, effective ADS sensitivity and cm/360 match hipfire identically; lowering a multiplier (such as base 5.0 with 0.80 Low-Zoom at 800 DPI → 4.0 effective sens and 43.30 cm/360) quantifies the exact change in swipe distance.'
      ],
      keyPoints: [
        'Fills the CoD Settings Gap: Translates Low-Zoom and High-Zoom ADS multipliers into physical ADS cm/360.',
        'User Multipliers Only: Uses strictly your entered multipliers—no per-weapon optic zoom values are hard-coded.',
        '1.00× Baseline Equivalence: Leaving either multiplier at 1.00 keeps effective sensitivity and cm/360 identical to hipfire.'
      ]
    };
  }

  if (tool.id === 'cod-sensitivity-finder') {
    return {
      title: 'Call of Duty Sensitivity Finder — In-Band cm/360 Random Generator',
      summary: 'Generate random Call of Duty mouse sensitivities mathematically guaranteed to land inside your chosen cm/360 turn distance band with instant re-rolls and CS2/Valorant equivalents.',
      paragraphs: [
        'Finding a comfortable mouse sensitivity often requires testing values within a specific speed archetype rather than guessing blindly. The Call of Duty Sensitivity Finder calculates the exact sensitivity interval from the boundaries of your chosen descriptive band—Very fast (15–25), Fast (25–35), Balanced (35–50), Slow (50–70), or Very slow (70–100 cm/360)—or your custom min–max range.',
        'At 800 DPI, selecting Balanced (35–50 cm/360) derives theoretical limits of 3.46 to 4.95 in-game sensitivity using the verified 0.0066° yaw constant. Every generated sensitivity lands strictly within that window and outputs equivalent sensitivities for CS2 (yaw 0.022) and Valorant (yaw 0.07) at the same hardware DPI with zero silent clamping.'
      ],
      keyPoints: [
        'Strict In-Band Sampling: Derives exact sensitivity limits from band edges before generating values.',
        'Immediate cm/360 Feedback: Displays precise physical swipe distance and eDPI for every roll.',
        'Cross-Game Parity: Computes 1:1 cm/360 equivalent sensitivities for CS2 and Valorant.'
      ]
    };
  }

  if (tool.id === 'cod-fov-calculator') {
    return {
      title: 'Call of Duty FOV Calculator — Hor+ Camera Model & Cross-Game View Matcher',
      summary: 'Convert horizontal and vertical Field of View across 4:3, 16:9, 21:9, and 32:9 displays, match CS2 view angles, and understand Affected vs Independent ADS.',
      paragraphs: [
        'Call of Duty uses the Hor+ camera projection model where the in-game 60–120 slider sets horizontal FOV on a 16:9 monitor reference. The implied vertical FOV—calculated via Vertical FOV = 2 × atan( tan(slider ÷ 2) ÷ (16/9) )—stays locked, allowing ultrawide aspect ratios like 21:9 and 32:9 to reveal significantly wider horizontal vision without stretching player models.',
        'The cross-game view matcher translates vertical FOV directly into Call of Duty slider units: CS2’s 90° horizontal view at 4:3 (73.74° vertical) maps to slider 106.26 (nearest 106). When a target vertical FOV exceeds the 60–120 slider boundaries, the tool reports that it cannot be matched exactly rather than silently clamping.'
      ],
      keyPoints: [
        'Hor+ Scaling Model: Accurately projects true horizontal viewing angles across any aspect ratio.',
        'Cross-Game Vertical Matching: Bridges CS2 and other titles into nearest settable CoD slider values.',
        'Affected vs Independent ADS Guide: Clearly explains zoom behavior in words without unverified formulas.'
      ]
    };
  }

  if (tool.id === 'cod-ttk-calculator') {
    return {
      title: 'Call of Duty TTK & Shots-to-Kill Calculator — Core MP to Warzone Armor Plates',
      summary: 'Formula-driven elimination simulator computing exact shots-to-kill, TTK in milliseconds and seconds, and per-shot health depletion tables across Core MP and Warzone.',
      paragraphs: [
        'Because Call of Duty rebalances weapons, barrel range modifiers, and ammunition attachments every seasonal update, this calculator deliberately avoids hardcoded weapon tables. Instead, players enter their weapon’s damage at their chosen engagement range and its cyclic rate of fire (RPM) to compute exact, patch-independent shots-to-kill and TTK across Core Multiplayer (100 HP) and Warzone armor plate tiers (150 unarmored, 200 1-plate, 250 standard spawn plates, 300 max vest).',
        'In Call of Duty combat mechanics, the first bullet discharges immediately at t = 0 ms upon trigger pull. Consequently, eliminating an opponent requiring N shots incurs only (N − 1) inter-shot delays: TTK (ms) = (Shots − 1) × (60,000 ÷ RPM). The engine also supports multi-pellet shotgun damage, custom headshot multipliers, burst fire delays, and side-by-side profile comparisons.'
      ],
      keyPoints: [
        'First-Shot Zero Delay: Accurately reflects that bullet 1 lands at t = 0 ms: TTK = (STK − 1) × (60,000 ÷ RPM).',
        'Warzone Armor Thresholds (MW4 era, Dec 2026): Models 150 base HP plus 50 HP per armor plate (150, 200, 250, and 300 HP).',
        'Patch-Independent Accuracy: Eliminates stale weapon database errors by taking exact range-specific damage and RPM directly from the user.'
      ]
    };
  }

  if (tool.id === 'cod-xp-prestige-planner') {
    return {
      title: 'Call of Duty XP & Prestige Planner — Verified Black Ops 7 Milestone Architecture',
      summary: 'Mathematical progression planner for Call of Duty featuring the verified Black Ops 7 milestone dataset (Dec 2026), flat Prestige Master curves, and custom title pacing.',
      paragraphs: [
        'In Black Ops 7, player progression across Multiplayer, Zombies, and Campaign feeds into one shared account XP pool. Because per-level splits within individual 1–55 cycles are not published by Activision or Treyarch, this planner operates on mathematically verified milestone totals. Every one of the 10 standard Prestiges requires exactly 1,153,000 XP (levels 1–55). Upon completing the 11th cycle at 12,683,000 total career XP, players attain Prestige Master.',
        'Once Prestige Master is reached, the leveling curve flattens completely: every level from 56 through 1,000 costs exactly 48,000 XP flat (944 levels total, amounting to 45,312,000 additional XP for a grand total of 57,995,000 XP at Level 1,000). To protect data integrity, this tool never invents or hardcodes average match XP numbers; players enter their own match earnings, match durations, and daily play hours. A fully flexible Custom Mode allows players to input cycle XP and career targets for any other Call of Duty title.'
      ],
      keyPoints: [
        'Verified BO7 Dataset (Dec 2026): 1,153,000 XP per cycle (P1–P10) and 12,683,000 XP to enter Prestige Master.',
        'Flat 48,000 XP PM Curve: 944 flat levels (56 to 1,000) satisfying the 45,312,000 XP identity to Level 1,000 (57,995,000 XP).',
        'Zero Hardcoded Averages: Users type their own XP per match, match length, and play time for personalized pacing.'
      ]
    };
  }

  if (tool.id === 'cod-battle-pass-planner') {
    return {
      title: 'Call of Duty Battle Pass Planner — Verified Architecture & Token Pacing',
      summary: 'Formula-driven Battle Pass progression calculator accounting for 100 tiers, token earn rates, Bundle skips, and live season countdowns.',
      paragraphs: [
        'The Call of Duty Battle Pass operates on a 100-tier sector architecture where 1 Battle Pass token unlocks exactly 1 tier. Players can choose between the Base Battle Pass (1,100 COD Points) and the Battle Pass Bundle (2,400 COD Points, which includes 20 instant tier skips). Completing all 100 tiers returns up to 1,100 COD Points across its reward sectors, fully funding the subsequent season pass.',
        'Because token earn rates are influenced by match score, objective engagement, and Double Battle Pass XP tokens, this planner accepts custom minutes per token and daily play schedules. By comparing projected completion days against the remaining season calendar, the engine delivers an unambiguous on-pace or behind-pace verdict, detailing the exact daily playtime adjustments necessary to finish without wasting cash on last-minute tier purchases.'
      ],
      keyPoints: [
        'Verified 100-Tier Structure: 1 token per tier, 1,100 CP base pass, 2,400 CP bundle with 20 skips, up to 1,100 CP returned.',
        'Custom Session Rates: User-entered minutes per token and daily hours guarantee personalized accuracy without unverified averages.',
        'Live Season Countdown: Instant on-pace / behind-pace status with exact daily minute adjustments for deficit recovery.'
      ]
    };
  }

  if (tool.id === 'cod-points-calculator') {
    return {
      title: 'COD Points Calculator & Cheapest-Pack Planner — Verified US Store Pricing',
      summary: 'Algorithmic pack optimizer finding the lowest cash cost across the 7 verified official COD Points packs in US digital storefronts (Dec 2026).',
      paragraphs: [
        'Call of Duty Points (CP) are sold in 7 distinct digital pack tiers in US stores: 200 CP ($1.99), 500 CP ($4.99), 1,100 CP ($9.99 with 100 bonus), 2,400 CP ($19.99 with 400 bonus), 5,000 CP ($39.99 with 1,000 bonus), 9,500 CP ($74.99 with 2,000 bonus), and 13,000 CP ($99.99 with 3,000 bonus). Because bonus CP creates non-linear pricing per point, buying the single largest pack is often more expensive than an optimal combination of smaller packs.',
        'This tool executes a bounded branch-and-bound integer optimization algorithm to find the absolute minimum cash cost to reach any desired CP total. Ties in cost are broken strictly by fewer total packs, and then by higher bonus CP received. Players can also toggle into the Converter mode to establish exactly how many COD Points a specific dollar budget can buy.'
      ],
      keyPoints: [
        'Verified US Store Dataset (Dec 2026): Exact pricing and bonus CP across all 7 official store packs.',
        'Integer Combination Optimizer: Finds the lowest-cost pack mix, such as 10,000 CP for $79.98 rather than the $99.99 13k pack.',
        'Dual-Mode Utility: Seamlessly switches between cheapest pack solver for CP targets and maximum CP solver for dollar budgets.'
      ]
    };
  }

  if (tool.id === 'cod-zombies-upgrade-planner') {
    return {
      title: 'Black Ops 7 Zombies Upgrade Cost Planner — Standard Mode Economy',
      summary: 'Comprehensive upgrade shopping planner for Black Ops 7 round-based Zombies, standard mode, calculating Pack-a-Punch tiers, Arsenal rarities, scaling perks, and Ammo Mods.',
      paragraphs: [
        'In Black Ops 7 round-based Zombies (standard mode), weapon and survival progression is split across two core currencies: Essence and Salvage. Pack-a-Punch upgrades require Essence (5,000 for Tier I, 15,000 for Tier II, and 30,000 for Tier III, totaling 50,000 Essence per fully upgraded weapon). Weapon rarities are upgraded at the Arsenal using Salvage across four sequential tiers (750 for Uncommon, 2,000 for Rare, 4,500 for Epic, and 9,500 for Legendary, totaling 16,750 Salvage per weapon). Ammo Mods cost 500 Salvage each.',
        'Perk-a-Cola machines follow a non-linear scaling cost curve: your first perk costs 2,500 Essence, and every subsequent perk costs an additional 500 Essence (2,500, 3,000, 3,500… up to 8,500 for perk #13). Outfitting a player with all 13 perks in a single match requires exactly 71,500 Essence. Mystery Box rolls cost 950 Essence per spin. To protect verified data integrity, unverified armor costs and non-standard Cursed mode variants are excluded.'
      ],
      keyPoints: [
        'Verified BO7 Economy (Dec 2026): Exact Pack-a-Punch, Arsenal rarity, Ammo Mod, and Mystery Box costs for standard mode.',
        'Scaling Perk Ladder: Correctly calculates 1 to 13 perks sequentially (+500/perk) matching the 71,500 Essence identity.',
        'Full Setup Preset: One-click configuration for two PaP III Legendary weapons, 2 Ammo Mods, and 6 perks (122,500 Essence, 34,500 Salvage).'
      ]
    };
  }

  if (tool.id === 'cod-zombies-essence-estimator') {
    return {
      title: 'Black Ops 7 Zombies Essence & Salvage Estimator — Elimination & Round Math',
      summary: 'Mathematical elimination and round estimator for Black Ops 7 round-based Zombies (standard mode) projecting kills needed from custom session earn rates.',
      paragraphs: [
        'In Black Ops 7 round-based Zombies (standard mode), points are earned through active combat eliminations, with critical headshots, melee kills, and tactical equipment providing substantial score variances. Concurrently, Salvage drops from defeated zombies are probability-based ground drops rather than fixed payouts. Because of these dynamic factors, this tool does not impose arbitrary hardcoded averages.',
        'Instead, players type their observed average Essence and Salvage per kill to compute the exact number of eliminations needed (Kills = ceil(Target ÷ Rate)). Quick-fill buttons automatically populate verified milestone costs, such as 30,900 Essence (PaP I+II, 3 perks, 2 box rolls), 50,000 Essence (single PaP III), and 16,750 Salvage (Legendary weapon rarity). Optional per-round inputs allow high-round survival squads to forecast readiness rounds for boss encounters.'
      ],
      keyPoints: [
        'Dynamic Rate Modeling: Avoids invalid fixed earn rates by letting players input exact per-kill and per-round averages.',
        'Verified Milestone Presets: One-click buttons import exact Black Ops 7 standard mode upgrade costs.',
        'Dual-Currency Projection: Independent tracking of Essence kills and Salvage kills ensures balanced progression timing.'
      ]
    };
  }

  if (tool.id === 'cod-random-loadout-generator') {
    return {
      title: 'Call of Duty Random Loadout Generator — Generic Category & Archetype Engine',
      summary: 'Title-agnostic loadout randomizer rolling verified Primary and Secondary weapon categories, equipment archetypes, and generic wildcard concepts across Multiplayer, Warzone, and Zombies.',
      paragraphs: [
        'Instead of locking players to weapons or perks from a single seasonal patch, this generator samples strictly from universal Call of Duty class archetypes: 7 Primary categories (Assault Rifle, SMG, LMG, Marksman Rifle, Sniper Rifle, Shotgun, Battle Rifle), 4 Secondary categories (Handgun, Launcher, Melee, Special), 6 Lethal archetypes (Frag grenade, Sticky grenade, Thermite, Molotov, Claymore, Breach charge), 6 Tactical archetypes (Flash, Stun, Smoke, Stim, Pulse/snapshot, Decoy), and 4 generic Wildcard concepts ("Two primaries", "Extra perk tier", "Extra equipment", "Second lethal + tactical").',
        'Switching between Multiplayer, Warzone, and Zombies alters active pool rules cleanly: Warzone includes the first ground-loot weapon drop challenge line, while Zombies drops the Wildcard slot and reframes the Primary slot as your Starting Weapon Category. Every slot guarantees one selection and offers an isolated per-slot reroll button.'
      ],
      keyPoints: [
        'Zero Locked Game Names: 100% category and archetype driven so every roll stays valid across Call of Duty titles.',
        'Mode-Aware Slot Pools: Multiplayer, Warzone ground-loot challenges, and Wildcard-free Zombies starting weapon setups.',
        'Isolated Per-Slot Rerolls: Swap any single weapon class, lethal, tactical, or wildcard without disturbing other slots.'
      ]
    };
  }

  if (tool.id === 'cod-win-rate-kd-calculator') {
    return {
      title: 'Call of Duty Win Rate, K/D, KDA & SPM Calculator — Target Streak Projections',
      summary: 'Precision combat record calculator computing Win Rate %, consecutive win streaks to target, K/D, KDA, kills to target K/D, and Score Per Minute (SPM).',
      paragraphs: [
        'Whether evaluating Multiplayer career totals or Warzone playlists, lifetime ratios shift based on cumulative sample size. This calculator computes exact Win Rate % (wins ÷ games × 100), K/D (kills ÷ deaths), KDA ((kills + assists) ÷ deaths), and Score Per Minute (total score ÷ minutes played). When deaths equal zero, divide-by-zero errors are safely bypassed by showing total kills with a "perfect — no deaths" badge.',
        'To turn raw ratios into actionable goals, the target streak module solves exact requirements for any user-specified benchmark. Consecutive straight wins needed to hit a target Win Rate % use ceil((target × total − wins) ÷ (1 − target)), while kills needed to achieve a target K/D use ceil(target K/D × deaths − kills) under the explicit assumption of zero additional deaths.'
      ],
      keyPoints: [
        'Exact Streak Math: Solves consecutive straight wins needed to elevate lifetime Win Rate % to any target.',
        'Zero-Death Safe Guard: Cleanly handles 0-death records with "perfect — no deaths" status instead of NaN or Infinity.',
        'Transparent K/D Targets: Clearly labels target K/D kill counts with their zero-further-deaths assumption.'
      ]
    };
  }

  if (tool.id === 'cod-name-generator') {
    return {
      title: 'Call of Duty Name & Clan Tag Generator — 5 Styles & 2–5 Char Clan Tags',
      summary: 'Generate Call of Duty display name ideas across Military, Stealth, Aggressive, Funny, and Minimal styles with optional keyword blending, plain string character counts, and 2–5 character clan tags.',
      paragraphs: [
        'Choosing a fresh Call of Duty handle is easier when names match how you like to present yourself in lobbies. This generator pairs five distinct word-bank categories — Military, Stealth, Aggressive, Funny, and Minimal — with an optional keyword input so your favorite callout or tag blends smoothly into each batch.',
        'Alongside full display names, a dedicated clan tag generator produces compact 2 to 5 character tags aligned with your active style. Every name and clan tag displays its exact plain string character count and copies in one click, with consecutive rolls avoiding back-to-back repeats and making zero claims about official in-game character limits.'
      ],
      keyPoints: [
        'Five Dedicated Style Banks: Instant switching between Military, Stealth, Aggressive, Funny, and Minimal handle ideas.',
        '2–5 Character Clan Tag Generator: Dedicated squad tag rolls constrained cleanly to 2–5 characters.',
        'Plain Character Counts & One-Click Copy: Exact string character lengths on every card with favorite saving.'
      ]
    };
  }

  if (tool.id === 'cod-playstyle-quiz') {
    return {
      title: 'What\'s Your CoD Playstyle? Quiz — 7 Archetype Identity Matcher',
      summary: 'Interactive 9-question Call of Duty playstyle quiz matching your engagement range, objective instincts, and squad habits to seven core archetypes.',
      paragraphs: [
        'Every Call of Duty lobby brings together distinct player instincts — from fast SMG openers clearing rooms first to patient snipers locking down long sightlines or dedicated objective slayers soaking hill time under fire. This 9-question quiz translates your natural habits across Multiplayer, Warzone, and round-based Zombies into clear archetype descriptions.',
        'Instead of pushing weapon stats, seasonal meta lists, or "best class" recommendations, your result highlights purely how you think and position yourself: your top archetype among Rusher, Anchor, Sniper, Objective Slayer, Support, Flex, and Zombies Grinder, paired with your runner-up playstyle and a full one-click retake reset.'
      ],
      keyPoints: [
        'Seven Pure Playstyle Archetypes: Covers Rusher, Anchor, Sniper, Objective Slayer, Support, Flex, and Zombies Grinder.',
        'Top & Runner-Up Match: Always pairs your primary archetype description with your closest secondary fit.',
        'Zero Meta or Stat Noise: Strictly archetype descriptions with clean Retake Quiz state reset.'
      ]
    };
  }

  if (tool.gameId === 'cod' && tool.badge === 'Scheduled') {
    const stepSummary = (tool.howToGuide?.steps || [])
      .map(s => `${s.title}: ${stripTrailingPeriod(stripMathDelimiters(s.description))}`)
      .join(' ');
    const tagFocus = (tool.tags || []).slice(0, 4).join(', ');
    const faqNote = tool.faqs?.[0]?.answer ? ensurePeriod(stripMathDelimiters(tool.faqs[0].answer)) : '';
    return {
      title: `${tool.name} — Planned ${tool.formulaExplained.title}`,
      summary: `${ensurePeriod(stripMathDelimiters(tool.shortDescription))} Planned coverage spans ${tagFocus || 'Call of Duty'}.`,
      paragraphs: [
        `${ensurePeriod(stripMathDelimiters(tool.description))} Within the Call of Duty suite, ${tool.name} targets ${tagFocus || tool.name} using strictly verified game mechanics.`,
        `${stepSummary ? `Planned workflow stages cover ${stepSummary} ` : ''}${ensurePeriod(stripMathDelimiters(tool.formulaExplained.details))} ${faqNote}`.trim()
      ],
      keyPoints: [
        `Module Scope (${tool.name}): ${ensurePeriod(stripMathDelimiters(tool.shortDescription))}`,
        `Planned Topics: ${tagFocus || 'Verified Call of Duty formulas'}`,
        `Hub Companion: Cross-linked with ${tool.relatedToolIds.slice(0, 2).join(' and ')} inside /games/cod.`
      ]
    };
  }

  if (tool.id === 'eafc-chemistry-calculator') {
    return {
      title: 'EA FC 27 Ultimate Team Chemistry Engine — Verified Dec 2026',
      summary:
        'Full 11-slot starting XI and manager chemistry engine enforcing verified EA FC 27 Club, Nation, League, ICON, Hero, Hall of FUT, and out-of-position mechanics.',
      paragraphs: [
        'EA FC 27 calculates team chemistry strictly across your 11 starting-XI slots and active manager up to a maximum of 33 points (0–3 points per player). Substitutes on the bench never affect chemistry totals, and players on 0 chemistry still retain 100% of their base card attributes with zero penalty — chemistry solely scales Chemistry Style attribute boosts.',
        'In-position Regular cards earn Club (+1/+2/+3 at 2/4/7), Nation (+1/+2/+3 at 2/5/8), and League (+1/+2/+3 at 3/5/8) points summed up to 3. Out-of-position slots score 0 personally while still contributing full counts toward teammates. ICONs score 3 when in position, have no club, and grant +1 to every league plus +1 to their nation, while Hero and Hall of FUT cards follow identical rules with 3 points in position, normal club/nation counts, and +1 to their league.'
      ],
      keyPoints: [
        'Verified EA FC 27 Thresholds: Club (2/4/7), Nation (2/5/8), League (3/5/8) plus Manager (+1 League, +1 Nation).',
        'Special Card Precision: ICON (+1 all leagues, no club) and Hero / Hall of FUT (normal club/nation + +1 league).',
        'Out-of-Position & 0-Chem Clarity: 0 chem gives base stats with zero penalty; out-of-position players still count for teammates.'
      ]
    };
  }

  if (tool.id === 'eafc-chemistry-style-picker') {
    return {
      title: 'EA FC 27 Chemistry Styles & 3/6/9 Boost Scaling Reference',
      summary:
        'Filter all 24 verified EA FC 27 Chemistry Styles (19 outfield + 5 goalkeeper, unchanged from FC 26) by position group, 1–2 face-stat categories, and optional 0–3 chemistry scaling.',
      paragraphs: [
        'Chemistry styles in EA FC 27 do not add chemistry points — they redirect the attribute boost unlocked by a player’s existing 0–3 chemistry. Every outfield item begins on Basic (boosting all six categories) and every goalkeeper begins on GK Basic. Concentrated 2-category styles focus boosts into two face stats, while spread 3-category styles distribute boosts across three categories, with all in-game attributes capped at 99.',
        'Under the verified 3/6/9 scaling model, at chemistry 1/2/3 a +9-class attribute gains +3/+6/+9, a +6-class gains +2/+4/+6, and a +3-class gains +1/+2/+3 (and 0 at 0 chemistry). Selecting 1 or 2 target categories sorts matching styles from fewest categories (concentrated) to spread alternatives so you can compare exact trade-offs cleanly.'
      ],
      keyPoints: [
        'Complete 24-Style Dataset: All 19 outfield styles and 5 goalkeeper styles, unchanged from FC 26.',
        'Concentrated vs Spread Sorting: 2-category exact matches appear before 3-category spread alternatives and Basic.',
        'Verified 3/6/9 Scaling: Inspect exact +3/+6/+9, +2/+4/+6, and +1/+2/+3 tier scaling for chemistry 0–3 with 99 cap.'
      ]
    };
  }

  if (tool.id === 'eafc-sbc-squad-rating-calculator') {
    return {
      title: 'EA FC SBC Squad Rating Formula & 10+1 Gap Solver',
      summary:
        'Exact EA FC SBC Min. Team Rating calculator and 11th-slot gap solver using the verified FIFA 21–EA FC 27 SUM, unrounded Average, and Correction Factor formula.',
      paragraphs: [
        'In Ultimate Team Squad Building Challenges, the "Min. Team Rating" check does not take a simple rounded mean of 11 cards. Instead, the game sums all 11 ratings (SUM), computes Average = SUM ÷ 11 without rounding, totals positive excess above the average via Correction Factor CF = sum(max(0, rating − Average)), and evaluates floor((SUM + CF) ÷ 11). Chemistry has zero effect on squad rating.',
        'Because cards below the squad average contribute zero penalty to CF while cards above average contribute positive excess, top-heavy squads rate higher than flat squads on a similar average. Switching to the 10+1 Gap Solver lets you enter 10 card ratings and test every 11th rating from 45 to 99 to reveal the exact minimum card rating required.'
      ],
      keyPoints: [
        'Verified Formula (Since FIFA 21): Squad Rating = floor((SUM + CF) ÷ 11) using unrounded Average = SUM ÷ 11.',
        '10+1 Gap Solver: Tests every 11th rating 45–99 and flags plainly when even 99 cannot reach a target.',
        'Chemistry-Independent & Top-Heavy Advantage: Chemistry never changes rating; high-OVR cards boost CF disproportionately.'
      ]
    };
  }

  if (tool.id === 'eafc-fc-points-calculator') {
    return {
      title: 'FC Points Packs (US Stores, Verified Dec 2026) & Cheapest-Pack Solver',
      summary:
        'Optimize any FC Points purchase over the verified US store pack lineup in List or EA Play pricing mode, compare against single nearest one-click packs, and convert USD budgets.',
      paragraphs: [
        'Using the verified US stores dataset (verified Dec 2026), the cheapest-pack solver searches all valid pack combinations to guarantee the lowest USD total reaching at least your target FC Points, breaking cost ties by fewer packs. For targets like 1,000 FP (Premium Season Pass) or 10,000 FP, custom combinations ($9.90 and $87.85) beat buying the next single pack ($9.99 for 1,050 FP and $99.99 for 12,000 FP).',
        'Switching the price toggle to EA Play mode restricts the solver strictly to the seven packs that carry verified EA Play prices (excluding the 18,500 FP pack, which has no verified EA Play price). A built-in bidirectional converter also calculates the maximum FC Points any USD budget can purchase.'
      ],
      keyPoints: [
        'Verified US Store Dataset (Dec 2026): Covers all 8 official packs from 100 FP ($0.99) up to 18,500 FP ($149.99).',
        'List vs EA Play Mode: Transparently excludes the 18,500 FP pack in EA Play mode where no EA Play price is verified.',
        'One-Click Comparison & Season Pass Preset: Compares optimal pack mix beside the single nearest pack with a 1,000 FP Premium Season Pass preset.'
      ]
    };
  }

  if (tool.id === 'eafc-season-pass-planner') {
    return {
      title: 'EA FC 27 30-Level Season Pass & Eligible Boost Math',
      summary:
        'Map remaining Season Points across 30 levels (1,000 SP per level, 30,000 SP total), factor unclaimed Premium Level 11 and Level 25 boosts, and pace daily SP toward your goal.',
      paragraphs: [
        'Every EA FC 27 Season Pass level costs 1,000 SP for a total of 30,000 SP from Level 0 to Level 30. Upgrading to the Premium Pass costs 1,000 FC Points or 500,000 UT Coins and grants 0 instant levels, while placing 2,500 SP boosts at Level 11 and Level 25.',
        'The planner subtracts those 2,500 SP boosts only when Premium is enabled, each boost is marked unclaimed, and your climb strictly spans that milestone (currentLevel < boostLevel < targetLevel). Daily pacing computes days needed via ceil(spToEarn / spPerDay) strictly from your own entered SP/day rate.'
      ],
      keyPoints: [
        'Verified 30-Level Ladder: 30 × 1,000 SP = 30,000 SP total from Level 0 to Level 30.',
        'Premium Boost Window Rule: Unclaimed 2,500 SP boosts at Levels 11 & 25 apply only when strictly inside your remaining climb.',
        'User-Driven Pacing: Calculates days needed and on-pace/behind-pace status strictly from your entered SP/day and days left.'
      ]
    };
  }

  if (tool.id === 'eafc-champions-planner') {
    return {
      title: 'EA FC 27 FUT Champions 15-Match Finals & CQP Re-Qualification',
      summary:
        'Explore the complete 0–15 win Finals rewards table with Champions Tokens (Seasons 1–2), project live-run ceilings and floors, and verify 1,000 CQP re-qualification.',
      paragraphs: [
        'EA FC 27 FUT Champions Finals runs across 15 matches split into Contender (1–5 wins), Champions (6–10 wins), and Elite (11–15 wins) brackets. Entry requires 1,000 Champions Qualification Points (CQP) earned in Division Rivals and Squad Battles with no minimum Rivals division required.',
        'Each win bracket from 2 wins (50 CQP) through 15 wins (1,000 CQP, Elite I) refunds CQP back alongside UT Coins and Champions Tokens (Seasons 1–2). Use Live-Run mode mid-weekend to check best and worst finishes or Re-Qualification mode to combine banked CQP with your target Finals finish.'
      ],
      keyPoints: [
        'Complete 0–15 Wins Table: Covers UT Coins, Champions Tokens (Seasons 1–2), CQP back, and +1 win rank deltas.',
        'Live-Run Bracket Projection: Computes worst finish, best finish, and wins needed for the next rank and tier.',
        '1,000 CQP Re-Qualification: Combines banked Rivals/Squad Battles CQP with Finals CQP back (no minimum division).'
      ]
    };
  }

  if (tool.id === 'eafc-skill-moves-finder') {
    return {
      title: '34 Core Skill Moves (Verified Dec 2026) & Console Input Key',
      summary:
        'Filter the 34 verified EA FC 27 core skill moves by 1–5 star rating (unlocking the selected tier and all tiers below), search by move name, and toggle PlayStation or Xbox button labels.',
      paragraphs: [
        'Every EA FC Ultimate Team card has a Skill Moves rating between 1 and 5 stars that unlocks its own tier and every tier underneath it: 6 moves at 1★, 16 at 2★, 22 at 3★, 27 at 4★, and all 34 core moves at 5★. Moves that use Fake Shot expect a shoot or cross input immediately cancelled with the pass button.',
        'All 34 moves are stored once in neutral stick/modifier notation (RS = right stick, LS = left stick) and translated live between PlayStation (L1, L2, R1, R3) and Xbox (LB, LT, RB, right-stick click). This reference reflects 34 core moves verified Dec 2026 rather than claiming to list every situational variation.'
      ],
      keyPoints: [
        'Verified 34 Core Moves: 6 (1★) + 10 (2★) + 6 (3★) + 5 (4★) + 7 (5★) = 34 cumulative moves.',
        'Fake Shot Definition: Shoot or cross, then cancel with the pass button.',
        'PlayStation ↔ Xbox Mapping: L1 = LB, L2 = LT, R1 = RB, R3 = right-stick click.'
      ]
    };
  }

  if (tool.id === 'eafc-player-comparison') {
    return {
      title: 'User-Entered Card Stat Deltas & Role-Based Evaluation',
      summary:
        'Compare any two custom EA FC player cards side by side across Overall Rating, all 6 face stats (PAC, SHO, PAS, DRI, DEF, PHY), Skill Moves, and Weak Foot with zero invented player data.',
      paragraphs: [
        'Every attribute for Player A and Player B is entered directly by you (1–99 for OVR and the six face stats; 1–5★ for Skill Moves and Weak Foot). No real player names, database cards, or market prices are ever hardcoded or invented.',
        'The comparison outputs exact per-stat differences (such as A +4 on PAC or B +2 on SHO), a 9-category tally across all fields, and each card’s 6 face-stat sum and average. No verdict is forced beyond the raw numbers because the better card depends on your formation and role.'
      ],
      keyPoints: [
        '9-Category Delta Table: Compares OVR, PAC, SHO, PAS, DRI, DEF, PHY, Skill Moves, and Weak Foot.',
        '6 Face-Stat Sum & Average: Totals PAC through PHY and divides by 6 for pure base-stat balance.',
        'Zero Preset Bias: No invented cards or prices — the right choice depends on your formation and role.'
      ]
    };
  }

  if (tool.id === 'eafc-win-rate-calculator') {
    return {
      title: 'Win Rate %, 3/1/0 Points Per Game, Streak Target & 5-Match Form',
      summary:
        'Track your full EA FC W/D/L record with exact win percentage, points per game (3/1/0), consecutive wins needed for any target win rate, last 5 match form points, and remaining-games projection.',
      paragraphs: [
        'Core record math computes win rate = wins ÷ games × 100 and points per game = (3 × wins + draws) ÷ games. To project how many straight wins are required to reach a higher win rate, the target solver evaluates ceil((target × totalGames − wins) ÷ (1 − target)), returning 0 if you have already reached the mark.',
        'Alongside overall record metrics, the Last 5 Form tracker scores 3 points per win and 1 per draw across five W/D/L toggles, while the Projection panel multiplies your current PPG by user-entered remaining games and adds current points (clearly labelled as a projection).'
      ],
      keyPoints: [
        'Exact 3/1/0 Match Math: Computes win %, draw/loss %, PPG, and total points.',
        'Target Streak Solver: Finds exact consecutive wins required for any target win rate < 100%.',
        '5-Match Form & Projection: Scores W/D/L streaks (max 15 pts) and estimates future point totals at current PPG.'
      ]
    };
  }

  if (tool.id === 'eafc-random-squad-builder') {
    return {
      title: '10 Verified 11-Slot Formations & Spine Chemistry Briefs',
      summary:
        'Roll any of 10 verified 11-position EA FC formations, assign per-slot link briefs (Spine League, Spine Nation, Same Club Pair, Wildcard, Free Pick), and test your built 11 in the Chemistry Calculator.',
      paragraphs: [
        'Each of the 10 verified formations (4-2-1-3, 4-3-1-2, 4-4-1-1, 4-1-2-1-2 Narrow, 4-2-3-1 Wide, 4-3-3 Holding, 4-4-2 Flat, 4-3-2-1, 4-2-2-2, and 4-3-3 (4)) maps all 11 starting positions cleanly without naming real players, ratings, or claiming any formation is superior.',
        'In Spine modes, slot briefs cite verified chemistry thresholds directly: 3 / 5 / 8 players for +1 / +2 / +3 league chemistry and 2 / 5 / 8 players for +1 / +2 / +3 nation chemistry. Because the randomizer computes no chemistry itself, a one-click handoff links straight to the EA FC Chemistry Calculator.'
      ],
      keyPoints: [
        '10 Verified Formations: All 10 deal exact 11 starting positions with optional lock.',
        'Spine Threshold Clarity: League spine +3 always reads 8 players; Nation spine +2 always reads 5 players.',
        'Per-Slot & Full Re-Roll: Re-roll any single slot brief or the entire squad and test chemistry in the calculator.'
      ]
    };
  }

  if (tool.id === 'eafc-evolution-tracker') {
    return {
      title: 'Custom Evolution Checklists & Completion Progress Math',
      summary:
        'Create custom Evolution entries with editable objective checklists, tick completed steps, view per-Evolution and overall % progress, and save lists locally in your browser.',
      paragraphs: [
        'Every Evolution name and objective line is entered by you with zero hardcoded Evolution names, requirements, or stat caps. Add or remove Evolutions anytime, insert custom objective rows, and edit objective text inline as you work through matches.',
        'Per-Evolution completion computes round(ticked ÷ total × 100)%—so 3 of 7 ticked objectives shows 43%—while overall tracker stats combine every active Evolution into one percentage backed by localStorage.'
      ],
      keyPoints: [
        'Fully Custom Checklists: User-entered Evolution names and objective rows with add/remove controls.',
        'Dual Percentage Readout: Per-Evolution % bars plus combined overall % across all Evolutions.',
        'Browser Persistence: Syncs to localStorage following the site’s tracker pattern.'
      ]
    };
  }

  if (tool.id === 'eafc-name-generator') {
    return {
      title: 'Style-Driven FUT Club Names & Player Gamertags',
      summary:
        'Generate duplicate-free batches of FUT club names and player nicknames/gamertags across Classic FC, Street, Funny, Sweaty/Pro, and One-word styles with exact plain character counts.',
      paragraphs: [
        'Choose any of five distinct football styles, blend an optional keyword, and roll independent batches for both FUT club names and player nicknames/gamertags. Each card displays its exact string character count and copies to your clipboard in one click.',
        'Batches deduplicate all candidates automatically and exclude names from the immediately preceding roll when fresh options exist. Plain character counts are provided solely for reference with no claim about official in-game name-length limits.'
      ],
      keyPoints: [
        'Dual Generators: Produces both FUT club names and player nicknames/gamertags across 5 styles.',
        'Duplicate-Free Batches & Favorites: Guarantees unique names per roll with Heart pinning.',
        'Plain Char Counts Only: Exact name.length counts with no official platform-limit claims.'
      ]
    };
  }

  if (tool.id === 'eafc-playstyle-quiz') {
    return {
      title: '6 Pitch Playstyle Archetypes & Match-Habit Scoring',
      summary:
        'Complete 9 match-habit questions covering pressing, possession, chance creation, defending, and skill moves to identify your main archetype and runner-up across six EA FC playstyles.',
      paragraphs: [
        'Each question scores your natural on-pitch habits across six archetypes: High Presser, Possession Controller, Counter-Attacker, Wing Raider, Defensive Anchor, and Skill Showman. Completing Question 9 displays one clear main archetype, its pitch description, and one runner-up archetype.',
        'The quiz strictly covers playstyle descriptions without invented player stats, meta assertions, or formation claims. Clicking Retake Quiz clears every selected answer cleanly and returns to Question 1.'
      ],
      keyPoints: [
        '6 Archetypes Only: High Presser, Possession Controller, Counter-Attacker, Wing Raider, Defensive Anchor, Skill Showman.',
        'Main + Runner-Up Card: Displays top archetype, pitch description, runner-up, and Retake reset.',
        'Zero Stats or Meta Claims: Focuses strictly on how you play with the ball and out of possession.'
      ]
    };
  }

  if (tool.id === 'mouse-dpi-analyzer') {
    return {
      title: 'Pointer Lock Sensor Counting, 3-Pass Averaging & Sensitivity Compensation',
      summary:
        'Benchmark true optical sensor DPI using the HTML5 Pointer Lock API to record raw counts across physical drag distances, test manufacturing lens deviation, and scale in-game sensitivity.',
      paragraphs: [
        'The Mouse DPI Analyzer isolates raw hardware sensor counts by requesting unaccelerated pointer lock on a dedicated drag pad. When dragged along a physical ruler (in inches or centimeters), the tool tallies raw movement counts and divides by distance in inches (1 inch = 2.54 cm), rounding to the nearest 10 DPI.',
        'Optical sensors regularly exhibit 1% to 6% manufacturing tolerance deviation due to lens focal distances and skate wear. By taking 3 passes to average human measurement variance, the tool calculates nominal deviation percentage and provides compensated sensitivity to preserve exact cm/360 rotation.'
      ],
      keyPoints: [
        'Pointer Lock Raw Capture: Eliminates virtual screen coordinate clamping and OS pointer acceleration.',
        '3-Pass Physical Averaging: Averages 3 sequential strokes to isolate true sensor DPI from human start/stop hand jitter.',
        'Compensated Sensitivity Helper: Scales in-game sliders by (Configured DPI ÷ Measured DPI) to maintain identical cm/360 physical turns.'
      ]
    };
  }

  if (tool.id === 'cps-test') {
    return {
      title: 'Pointerdown Click Counting, First-Click Timing & Per-Second Breakdown',
      summary:
        'Measure raw clicks per second across 1, 5, 10, 30, and 60 second windows starting on your first pointerdown click inside the pad.',
      paragraphs: [
        'Each run begins its countdown on the exact moment your first pointerdown event lands inside the click pad. While the timer runs, the interface tracks clicks recorded so far, elapsed time, and live pacing; when the window finishes, it reports total clicks, duration, CPS = total clicks ÷ test duration in seconds (to 1 decimal place), and a per-second click bar chart.',
        'CPS is strictly a speed measurement over a chosen time window rather than a gaming skill grade. Longer durations such as 30 or 60 seconds show how steadily your clicking pace holds up compared to short 1-second or 5-second runs.'
      ],
      keyPoints: [
        'Verified Formula: CPS = total clicks ÷ test duration in seconds (1 decimal place).',
        'Pointerdown Capture: Counts clicks on pointerdown immediately as the switch actuates.',
        'Honest Scope: Measures raw click speed without skill grades or unverified player record claims.'
      ]
    };
  }

  if (tool.id === 'double-click-test') {
    return {
      title: 'Inter-Click Millisecond Gap Timing Across Left, Right & Middle Buttons',
      summary:
        'Test Left, Right, and Middle mouse buttons independently to measure the millisecond gaps between clicks and spot suspected switch chatter.',
      paragraphs: [
        'A failing mechanical or worn mouse switch can bounce electrically on a single press, causing the computer to register one press as two closely spaced clicks. This tool tests Left, Right, and Middle buttons in separate zones, measuring the exact millisecond gap between consecutive pointerdown timestamps on the same button.',
        'Recorded gaps are grouped by a timing heuristic: under 50 ms is flagged as suspected chatter, 50–80 ms sits in the grey zone, and above 80 ms is normal deliberate click spacing. These thresholds are a detection heuristic rather than a hardware diagnosis, and the measurement does not use or depend on your operating system double-click speed setting.'
      ],
      keyPoints: [
        'Three Independent Zones: Dedicated Left, Right, and Middle click pads with per-button totals and smallest gap seen.',
        'Verified Heuristic Ranges: < 50 ms = suspected chatter, 50–80 ms = grey zone, > 80 ms = normal.',
        'OS-Independent Timing: Measures raw pointerdown gaps rather than your OS double-click speed slider.'
      ]
    };
  }

  if (tool.id === 'polling-rate-test') {
    return {
      title: 'Coalesced Pointer Event Unpacking, 250 ms Peak Windows & Browser Ceiling',
      summary:
        'Measure real-time USB mouse polling frequency in Hz using getCoalescedEvents() sub-frame timestamps across standard 125–1,000 Hz steps and higher lower-bound checks.',
      paragraphs: [
        'Plain pointermove callbacks are typically throttled to your monitor refresh cadence. Whenever your browser exposes getCoalescedEvents(), this tester unpacks every buffered pointer sample inside each frame and computes Hz = 1,000 ÷ average gap between reports in milliseconds, alongside reports counted, average interval in ms, and best sustained 250 ms peak rate.',
        'Readings are reliable across standard 125 Hz (8 ms), 250 Hz (4 ms), 500 Hz (2 ms), and 1,000 Hz (1 ms) gaming mice when you sweep quickly and continuously in circles. Above 1,000 Hz, browser event batching caps and coarsens delivery—so higher numbers serve only as a lower bound rather than an exact confirmation of 2,000, 4,000, or 8,000 Hz. Laptop touchpads also batch gestures and are not representative.'
      ],
      keyPoints: [
        'Verified Ladder: 125 Hz (8 ms), 250 Hz (4 ms), 500 Hz (2 ms), 1,000 Hz (1 ms), 2,000 Hz (0.5 ms), 4,000 Hz (0.25 ms), 8,000 Hz (0.125 ms).',
        'Coalesced Fallbacks: Unpacks getCoalescedEvents() where supported and falls back cleanly to plain pointermove timing otherwise.',
        'Honest 1,000 Hz Ceiling: Treats > 1,000 Hz readings strictly as a browser lower bound and explains continuous fast-circle movement.'
      ]
    };
  }

  if (tool.id === 'reaction-time-test') {
    return {
      title: 'Green-Frame performance.now() Timing, Anticipation Filtering & Lab vs. Online Benchmarks',
      summary:
        'Measure simple visual reaction time in milliseconds from the exact green frame to your pointerdown click after randomized 1–5 second red-pad waits.',
      paragraphs: [
        'Each round starts on click, displays a red holding pad for a random 1–5 second delay, and flips to green on requestAnimationFrame while capturing the exact frame timestamp via performance.now(). Clicking early registers a discarded "Too soon" false start, while responses under 100 ms are flagged as anticipation—because genuine simple visual reaction bottoms out around 100–120 ms—and excluded from session average, median, and best.',
        'An online browser test measures your reflex together with hardware and browser latency: a computer typically adds 10–50 ms (about 30 ms typical for desktops/laptops, while phone taps run slower). Compare your session median with Human Benchmark online test statistics (273 ms median, 284 ms mean from 81M+ recorded clicks), distinct from calibrated laboratory averages like Woods et al. (2015, 1,469 adults: 231 ms raw, 213 ms after removing equipment delay).'
      ],
      keyPoints: [
        'Frame-Synced Timing: Measures pointerdown minus the green-frame performance.now() timestamp with randomized 1–5s delays.',
        'Anticipation Guardrail: Flags and excludes clicks under 100 ms as anticipation rather than reaction.',
        'Verified Context: Compares session median against the 273 ms Human Benchmark online median (81M+ clicks) alongside computer lag and lab context.'
      ]
    };
  }

  if (tool.id === 'keyboard-ghosting-test') {
    return {
      title: 'Simultaneous Key Rollover, Switch Matrix Blocking & USB HID Context',
      summary:
        'Test how many simultaneous keypresses your keyboard delivers to the browser across suggested gaming combinations and open chords.',
      paragraphs: [
        'Keyboard events report every key the operating system delivers to the browser. As you hold combinations like W+A+Shift+Space, Q+W+E+R, or Arrow keys + Z+X, each active physical KeyboardEvent.code lights up on the visual keyboard and updates both the live simultaneous counter and your session maximum.',
        'If you press a key while holding a combination and it fails to register (or a phantom key appears), that is ghosting or blocking inside the keyboard switch matrix—not a software fault. Standard USB HID boot protocol keyboards guarantee 6 simultaneous non-modifier keys (6KRO) plus modifiers, while NKRO models register every key simultaneously; neither product class carries a pass/fail grade.'
      ],
      keyPoints: [
        'Live Rollover Tracking: Counts simultaneous held keys via physical KeyboardEvent.code without auto-repeat skew.',
        'Suggested Combinations: Quick highlight guides for W+A+Shift+Space, Q+W+E+R, and Arrows+Z+X.',
        'Verified 6KRO vs. NKRO Facts: Distinguishes hardware switch matrix behavior cleanly with zero pass/fail grading.'
      ]
    };
  }

  if (tool.id === 'keyboard-tester') {
    return {
      title: 'Full Visual Switch Coverage, Code History & Browser Shortcut Boundaries',
      summary:
        'Inspect every key on a new or repaired keyboard across main block, function row, navigation cluster, and numpad with a deduplicated tested set.',
      paragraphs: [
        'Each physical key press lights its matching key on the visual keyboard, records its physical KeyboardEvent.code into a unique tested Set, and appends the press to a recent history strip. Because keys are deduplicated in the Set, pressing the same switch three times only counts it once toward the tested total.',
        'Keyboard events report every key the operating system delivers to your browser, which makes this layout practical for confirming switches on new or repaired boards. Note that browser-reserved shortcuts (such as Ctrl+W, Ctrl+T, or OS hotkeys) are intercepted by the browser before reaching the page and cannot be captured.'
      ],
      keyPoints: [
        'Full 104-Key Layout: Covers main block, function row, navigation cluster, and numpad in aligned sections.',
        'Deduplicated Tested Counter: Counts unique keys tested / total layout keys alongside a physical code history line.',
        'Clear Shortcut Disclosure: Explains upfront why browser-reserved combinations like Ctrl+W cannot be intercepted.'
      ]
    };
  }

  if (tool.id === 'monitor-hz-test') {
    return {
      title: 'Rolling 2-Second requestAnimationFrame Cadence & 7-Rung Refresh Ladder',
      summary:
        'Measure the live refresh rate (Hz) and frame time (1,000 ÷ Hz) your browser is currently rendering at alongside a visual motion strip.',
      paragraphs: [
        'A requestAnimationFrame loop runs at the display refresh rate as delivered to the browser. Over a rolling 2-second window, this tool counts presented frames divided by elapsed seconds rounded to the nearest integer, computes frame time as 1,000 ÷ Hz to two decimals, and highlights the nearest rung on the standard 7-rung ladder (60 Hz = 16.67 ms, 75 Hz = 13.33 ms, 120 Hz = 8.33 ms, 144 Hz = 6.94 ms, 165 Hz = 6.06 ms, 240 Hz = 4.17 ms, and 360 Hz = 2.78 ms).',
        'A continuous moving-object strip lets you observe motion cadence directly without assigning any smoothness grade. This measures only the refresh rate your browser is rendering at right now—never claiming to certify your panel maximum specification.'
      ],
      keyPoints: [
        'Verified Formula: Measured Hz = frames counted ÷ elapsed seconds; Frame time (ms) = 1,000 ÷ Hz.',
        'Exact 7-Rung Ladder: 60 Hz (16.67 ms) through 360 Hz (2.78 ms).',
        'Honest Rendering Scope: Checks current browser delivery rather than certifying hardware specs.'
      ]
    };
  }

  if (tool.id === 'frame-skipping-test') {
    return {
      title: '60-Cell Sequential Pattern, Moving Bar & Browser rAF Delta Logging',
      summary:
        'Spot skipped or duplicated display frames visually across a 60-cell numbered sequence grid and moving bar, backed by 1.5× median rAF delta counts.',
      paragraphs: [
        'Frame skipping happens when a display drops frames that the GPU sent, which can occur on overclocked panels or certain TVs. In this test, exactly one numbered cell out of 60 lights per animation frame alongside a continuous moving bar variant so breaks—cells jumped or repeated—stand out immediately.',
        'Visual checking of the lit sequence is the primary test. Meanwhile, the tool logs consecutive requestAnimationFrame timestamp deltas and counts frames exceeding 1.5× the median delta as "irregular frames detected by the browser"—strictly a browser-side observation, not a panel certification.'
      ],
      keyPoints: [
        'Primary Visual Sequence: 60 numbered cells advancing 1 cell per frame plus a 30-column moving bar strip.',
        'Browser Delta Observation: Counts rAF frame gaps exceeding 1.5× the median delta without claiming panel certification.',
        'Focused Controls: Switch between both views, 60-cell grid only, or moving bar only, plus Pause and Reset.'
      ]
    };
  }

  if (tool.id === 'dead-pixel-test') {
    return {
      title: 'Full-Screen 6-Colour Cycle & Mid-Grey Uniformity Inspection',
      summary:
        'Check your display edge-to-edge across black, white, red, green, blue, and mid-grey (#808080) to spot dead pixels, stuck pixels, and faint burn-in.',
      paragraphs: [
        'Clicking "Start test" launches a full-screen solid colour field via the browser Fullscreen API. Clicking anywhere or pressing the arrow keys cycles cleanly through the six verified fields in sequence—black, white, red (#FF0000), green (#00FF00), blue (#0000FF), and mid-grey (#808080)—wrapping back to black, while Esc exits immediately.',
        'Check in a dim room after wiping the screen clean so dust is not mistaken for a defect. A dead pixel stays black on every colour, a stuck pixel glows the wrong colour on at least one, and faint burn-in or uniformity shading shows best on mid-grey (#808080). This tool detects defects visually and never claims to fix pixels.'
      ],
      keyPoints: [
        'Exact 6-Colour Order: Black, White, Red (#FF0000), Green (#00FF00), Blue (#0000FF), and Mid-Grey (#808080).',
        'Auto-Hiding Hint: Shows the current colour and navigation keys, hides after a few seconds, and returns on mouse movement.',
        'Detection-Only Scope: Spots dead pixels, stuck pixels, and retained images without making repair claims.'
      ]
    };
  }

  if (tool.id === 'mic-test') {
    return {
      title: 'Web Audio AnalyserNode Waveform, Relative dBFS & Local 30s Playback',
      summary:
        'Inspect live microphone waveforms and relative dBFS input levels (20 × log₁₀ RMS) with local 30-second MediaRecorder playback completely on-device.',
      paragraphs: [
        'Clicking "Start microphone" requests browser getUserMedia audio with a clear fallback message if permission is denied or unavailable. Live time-domain samples feed an AnalyserNode to render both a moving level bar and oscilloscope waveform alongside numeric dBFS = 20 × log₁₀(RMS), clamped at 0 dBFS and displaying "—" at the floor during digital silence.',
        'All dBFS figures represent uncalibrated relative digital levels rather than room sound pressure (dB SPL). If the meter remains flat while speaking, check whether the mic is muted or the wrong OS input device is selected. All audio stays strictly on your device—even up to 30-second MediaRecorder playback clips are never uploaded or stored.'
      ],
      keyPoints: [
        'Verified §6C Scale: RMS 1.0 → 0 dBFS, RMS 0.5 → −6.02 dBFS, RMS 0.25 → −12.04 dBFS, RMS 0.1 → −20.00 dBFS, silence → −∞.',
        'Zero Uploads Guaranteed: Real-time metering and 30-second test clips stay strictly in local browser memory.',
        'Uncalibrated Disclosure: Explicitly labelled as relative level (dBFS) — not a calibrated sound-pressure measurement.'
      ]
    };
  }

  if (tool.id === 'camera-test') {
    return {
      title: 'Mirrored Webcam Preview, Track getSettings() & Counted Frame Rate',
      summary:
        'Check your webcam in a mirrored preview before a call or stream using only browser-reported track settings and a live 2-second delivered-frame counter.',
      paragraphs: [
        'Clicking "Start camera" requests browser getUserMedia video access with explicit fallback instructions if permission is denied or no camera is available. When multiple video inputs are detected, a device switcher lets you switch feeds immediately.',
        'Every readout—device label, width × height, and reported frame rate—comes straight from the active video track getSettings(), paired with live FPS counted over a 2-second rolling window. Unavailable settings display "not reported" instead of guesses or upscaled numbers, and camera video stays local on your device without being uploaded or stored.'
      ],
      keyPoints: [
        'Mirrored Preview & Switcher: Horizontal mirror matches standard video call orientation and switches across detected cameras.',
        'Strict Readout Traceability: Shows actual negotiated getSettings() and counted frames, printing "not reported" if omitted.',
        'Zero Uploads: All camera capture runs locally in browser memory and stops immediately when tracks are released.'
      ]
    };
  }

  if (tool.id === 'speaker-test') {
    return {
      title: 'StereoPanner (−1 / 0 / +1) 440 Hz Channels & 20 Hz–20,000 Hz Sweep',
      summary:
        'Verify left, centre, and right stereo routing using a 440 Hz (A4) tone pattern and inspect speaker frequency response across a ~10-second 20 Hz to 20,000 Hz sine sweep.',
      paragraphs: [
        'The stereo test routes a Web Audio OscillatorNode through a StereoPannerNode set to −1 (Left channel), 0 (Centre), and +1 (Right channel) using a 440 Hz (A4 standard tuning reference) double-pulse tone pattern. Swapped ear cups, mono fold-down, or a silent driver show up immediately.',
        'The continuous ~10-second sine sweep climbs monotonically from 20 Hz to 20,000 Hz—the conventional range of human hearing—with a low-volume warning before playback and a live frequency indicator. Laptop speakers cannot physically reproduce deep sub-bass and every headphone differs, so where sound fades reflects your hardware limit.'
      ],
      keyPoints: [
        'Verified Routing: Left = pan −1, Centre = pan 0, Right = pan +1 with a 440 Hz (A4) reference tone.',
        'Monotonic 10s Sweep: Exponentially sweeps from 20 Hz to 20,000 Hz with a pre-test low-volume reminder and Stop control.',
        'Honest Physical Scope: Makes no uncalibrated acoustic loudness claims and notes device-specific frequency cutoffs.'
      ]
    };
  }

  if (tool.id === 'game-compatibility-checker') {
    return {
      title: '100% User-Entered Spec Worksheet & Weakest-Part Verdict Logic',
      summary:
        'Compare your CPU, GPU, RAM (GB), and free storage (GB) on paper against minimum and recommended store-page requirements without fabricated hardware tiers.',
      paragraphs: [
        'Instead of relying on guesswork hardware tables, Game Compatibility Checker puts your PC side-by-side with the store page you are reading. For CPU and GPU, you type the part names for clarity and pick whether each component is Weaker, About the same, or Stronger compared with the required part.',
        'RAM (GB) and free storage (GB) compare arithmetically against the minimum and recommended numbers you enter, giving per-part chips (Below minimum, Meets minimum, Meets recommended). The overall verdict equals the weakest part across every check: any part below minimum produces "Below minimum — the game may not run". This compares specs on paper — it is not a benchmark and cannot promise performance; always read the game’s own store-page requirements.'
      ],
      keyPoints: [
        'Zero Ranked Databases: All game requirements, labels, and hardware comparisons come strictly from your inputs.',
        'Exact Overall Verdict Rules: Weakest-part minimum dictates Below minimum — the game may not run, Meets minimum, or Meets recommended.',
        'No Performance Promises: Never prints FPS numbers, graphics presets, or screen resolution claims.'
      ]
    };
  }

  if (tool.id === 'game-storage-planner') {
    return {
      title: 'Largest-First Install Budgeting, Removal Helper & GB vs. GiB Units',
      summary:
        'Total store-page install sizes against your drive’s free space in GB, sort largest-first automatically, and highlight top removals when space falls short.',
      paragraphs: [
        'Start by entering the free space available on your drive in GB, then copy each game’s name and install size from its store page. Nothing is pre-filled or pulled from a third-party list. Total needed sums your entered sizes, reports whether the collection fits, and computes exact space left or shortfall.',
        'Every entry automatically sorts largest-first. If total needed exceeds your free space, the removal helper greys entries from the top of that largest-first sort until the shortfall is covered and lists them under "remove at least these (largest first)". Also note the units difference: drive sizes are decimal (1 GB = 1,000,000,000 bytes), whereas Windows displays binary GiB (1 GiB = 1,073,741,824 bytes), so a 1,000 GB drive shows ≈ 931 GiB.'
      ],
      keyPoints: [
        '100% User-Entered Rows: Copy each game size straight from its store page with add and remove row controls.',
        'Largest-First Removal Helper: Highlights the fewest top games from the largest-first sort needed to clear any shortfall.',
        'Decimal vs. Binary Clarity: Explains why 1,000 GB decimal drives report ≈ 931 GiB in Windows.'
      ]
    };
  }

  if (tool.id === 'download-time-calculator') {
    return {
      title: 'SI vs. IEC File Units, ×8 Bits/Bytes Math & Line Overhead Efficiency',
      summary:
        'Estimate single-file transfers, up to 5 queued downloads, or required Mbps for a strict deadline with selectable SI/IEC sizing and 50–100% sustained line efficiency.',
      paragraphs: [
        'Every calculation converts file size into raw bytes (supporting SI decimal 1 GB = 1,000,000,000 B or IEC binary 1 GiB = 1,073,741,824 B, where a GiB is ≈ 7.37% larger), multiplies by 8 bits per byte, and divides by your sustained speed in decimal bit/s. That eliminates the classic bits-vs-bytes trap where 100 Mbps is mistaken for 100 MB/s instead of its true 12.5 MB/s theoretical rate.',
        'Because 100% is only a theoretical line ceiling, TCP/IPv4-over-Ethernet framing alone removes ≈ 5.1% and guides recommend 5–10% total overhead—so lines typically sustain 90–95% of their headline rating (default 90%). Speed-needed mode reverses the formula to tell you the exact Mbps required to complete a transfer before your deadline.'
      ],
      keyPoints: [
        'Three Modes Included: Single File Time, 5-Item Download Queue, and Speed-Needed deadline planner.',
        'Exact Bits/Bytes & Units: Toggles cleanly between SI decimal GB and IEC binary GiB while keeping Mbps decimal.',
        'Realistic Sustained Throughput: Efficiency slider spans 50–100% with the verified 90% real-world default.'
      ]
    };
  }

  if (tool.id === 'fov-converter') {
    return {
      title: 'Radian Tangent Projection Formulas & Hor+ vs. Vert− Scaling',
      summary:
        'Convert horizontal or vertical Field of View accurately using tangent trigonometry and inspect Hor+ horizontal equivalents across 4:3, 16:10, 16:9, 21:9, 32:9, and custom ratios.',
      paragraphs: [
        'Using exact radian math (AR = width ÷ height), vertical FOV is derived as 2 × atan(tan(hFOV ÷ 2) ÷ AR) and horizontal FOV as 2 × atan(tan(vFOV ÷ 2) × AR). Multiplying degrees linearly by aspect ratio gives wrong distortion numbers because flat camera viewplanes project through half-angle tangents.',
        'The conversion table applies Hor+ scaling: vertical FOV stays locked so wider displays expand horizontal peripheral vision naturally, unlike Vert− scaling which locks horizontal FOV and crops vertically. Results are reported to 2 decimal places across every standard aspect ratio without making assumptions about any named game.'
      ],
      keyPoints: [
        'Exact Trigonometry: Internal radian tangent formulas (no linear aspect ratio approximations).',
        'Full Aspect Matrix: Converts simultaneously across 4:3, 16:10, 16:9, 21:9, 32:9, and custom W:H ratios.',
        'Clear Scaling Guide: Explains Hor+ (fixed vertical) vs. Vert− (fixed horizontal) in plain words.'
      ]
    };
  }

  if (tool.id === 'gamepad-tester') {
    return {
      title: 'W3C Gamepad API Polling, Button States (0.00–1.00) & Raw Axes',
      summary:
        'Check every controller button, analog trigger, and thumbstick axis live via navigator.getGamepads() using exact unmodified values received by your browser.',
      paragraphs: [
        'For browser privacy reasons, the Gamepad API keeps connected controllers hidden until you press a button or move a stick—showing "Connect your controller and press any button" until input arrives. Once active, the tool displays the controller’s reported ID string alongside a live diagram.',
        'Polled smoothly with requestAnimationFrame, every button lights while pressed with its exact analog value from 0.00 to 1.00 (for instance, a trigger at 0.75 displays 0.75 directly), and every axis displays live numeric coordinates and centered bars from −1.00 to +1.00 without rescaling or model-specific assumptions.'
      ],
      keyPoints: [
        'Activation Prompt: Detects connected controllers immediately after any button or stick input.',
        'Exact Raw API Numbers: Triggers and buttons show verbatim 0.00–1.00 values; axes show −1.00 to +1.00.',
        'Model-Agnostic Scope: Reports strictly what the browser receives from your controller.'
      ]
    };
  }

  if (tool.id === 'stick-drift-test') {
    return {
      title: '2D Stick Motion Trails, 2-Second Untouched Rest & Offset Magnitude',
      summary:
        'Plot left and right thumbstick movement in real time, record 2-second untouched rest X/Y and √(x² + y²) to 3 decimals, and compare against a user reference threshold.',
      paragraphs: [
        'A healthy stick reports values near (0, 0) at rest, while a worn stick reports a constant resting offset so your character or camera moves on its own. Rotating each stick traces a live 2D motion path, and holding it untouched for 2 seconds records resting X, resting Y, and rest magnitude = √(x² + y²) to 3 decimal places.',
        'The 0.02–0.30 slider (default 0.10) acts strictly as your own reference line—not an official standard—flagging "Resting offset above your threshold" when exceeded so you can pick an in-game deadzone larger than your offset. Because sticks and games differ and the Gamepad API cannot certify hardware health, no pass/fail verdict is printed.'
      ],
      keyPoints: [
        '3-Decimal Offset Magnitude: Records untouched resting X, Y, and √(x² + y²) after a 2-second hold.',
        'User Reference Line (0.02–0.30): Default 0.10 flags offsets above your chosen line without fake standards.',
        'No Pass/Fail Verdicts: Reports raw measured offset numbers rather than hardware health judgments.'
      ]
    };
  }

  if (tool.id === 'controller-vibration-test') {
    return {
      title: 'Dual-Rumble Actuator Isolation & Honest Browser Support Detection',
      summary:
        'Test your controller’s weak motor, strong motor, combined motors, and 3-pulse bursts individually via gamepad.vibrationActuator.playEffect with clean Stop/reset controls.',
      paragraphs: [
        'Controllers commonly use two separate eccentric motors: a high-frequency weak motor and a low-frequency strong motor. Because games rarely isolate each motor in menus, a dead weak motor easily goes unnoticed. Dedicated triggers fire Weak (1.0 / 0.0 for 500 ms), Strong (0.0 / 1.0 for 500 ms), Both (1.0 / 1.0 for 500 ms), and a 3 × 150 ms Pulse sequence with 120 ms gaps.',
        'If your connected controller or browser does not expose gamepad.vibrationActuator.playEffect, the tool displays "This controller/browser does not expose vibration to web pages" and disables all trigger buttons rather than simulating success. Dual-rumble availability always depends on the controller and browser.'
      ],
      keyPoints: [
        'Weak & Strong Motor Isolation: Fires exact 1.0 / 0.0 and 0.0 / 1.0 dual-rumble magnitudes for 500 ms.',
        'Timed Pulse Pattern & Stop: Runs three 150 ms pulses (120 ms gaps) and cancels cleanly via reset.',
        'Honest Actuator Detection: Disables triggers when vibrationActuator is not exposed by the browser.'
      ]
    };
  }

  if (tool.id === 'aim-trainer') {
    return {
      title: 'Precision vs. Flick Warm-Up Arena & Personal Session Metrics',
      summary:
        'Practice mouse control across 30s or 60s sessions in Precision (random coordinates) or Flick (alternating far-left/far-right) mode and track personal hit speed.',
      paragraphs: [
        'This warm-up tool renders one target at a time on a responsive canvas: Precision mode places each circular target randomly within safe arena padding, while Flick mode alternates targets near the far left and far right edges for wide-angle horizontal snaps. Clicking inside the target scores a hit and spawns the next immediately; clicking empty canvas increments misses.',
        'After 30s or 60s, the summary reports targets hit, misses, accuracy = hits ÷ (hits + misses) × 100 ("—" if 0 clicks), average time per hit (ms), and fastest single hit (ms). Scores are purely personal with no skill grades, percentiles, or ranks—re-run whenever you want to beat your own average.'
      ],
      keyPoints: [
        'Two Warm-Up Modes: Precision (single random targets) and Flick (alternating far-left and far-right edges).',
        '30s & 60s Timers: Live hits, misses, and accuracy readout with 0-click safe "—" fallback.',
        'Strictly Personal Scoring: Reports hit speed and accuracy with zero ranks, grades, or player comparisons.'
      ]
    };
  }

  if (tool.gameId === 'eafc' && tool.badge === 'Scheduled') {
    const stepSummary = (tool.howToGuide?.steps || [])
      .map(s => `${s.title}: ${stripTrailingPeriod(stripMathDelimiters(s.description))}`)
      .join(' ');
    const tagFocus = (tool.tags || []).slice(0, 4).join(', ');
    const faqNote = tool.faqs?.[0]?.answer ? ensurePeriod(stripMathDelimiters(tool.faqs[0].answer)) : '';
    return {
      title: `${tool.name} — Planned ${tool.formulaExplained.title}`,
      summary: `${ensurePeriod(stripMathDelimiters(tool.shortDescription))} Planned coverage spans ${tagFocus || 'EA FC'}.`,
      paragraphs: [
        `${ensurePeriod(stripMathDelimiters(tool.description))} Within the 13 free tools EA FC suite, ${tool.name} targets ${tagFocus || tool.name} using strictly verified EA FC 27 mechanics.`,
        `${stepSummary ? `Planned workflow stages cover ${stepSummary} ` : ''}${ensurePeriod(stripMathDelimiters(tool.formulaExplained.details))} ${faqNote}`.trim()
      ],
      keyPoints: [
        `Module Scope (${tool.name}): ${ensurePeriod(stripMathDelimiters(tool.shortDescription))}`,
        `Planned Topics: ${tagFocus || 'Verified EA FC 27 formulas'}`,
        `Hub Companion: Cross-linked with ${tool.relatedToolIds.slice(0, 2).join(' and ')} inside /games/eafc.`
      ]
    };
  }

  const game = getGameById(tool.gameId);
  const category = getCategoryById(tool.categoryId);
  const gameName = game?.name || tool.gameId;
  const categoryLabel = (category?.name || tool.categoryId || 'utilities').toLowerCase();
  const name = tool.name;
  const formulaTitle = tool.formulaExplained.title;
  const mathSnippet = tool.formulaExplained.mathSnippet
    ? stripMathDelimiters(tool.formulaExplained.mathSnippet)
    : '';
  const coreFormulaDetails = normalizeFormulaDetails(tool.formulaExplained.details || '');
  const steps = tool.howToGuide?.steps || [];
  const stepTitles = steps.map(s => s.title.trim()).filter(Boolean);
  const stepList =
    stepTitles.length > 1
      ? `${stepTitles.slice(0, -1).join(', ')}, and ${stepTitles[stepTitles.length - 1]}`
      : stepTitles[0] || '';
  const cleanDescription = stripMathDelimiters(tool.description || tool.metaDescription || tool.shortDescription);
  const cleanShortDesc = stripMathDelimiters(tool.shortDescription || tool.metaDescription);
  const overview = stripMathDelimiters(tool.howToGuide?.overview || '');
  const gameTokens = new Set(
    gameName
      .toLowerCase()
      .split(/[\s/&:-]+/)
      .filter(w => w.length >= 3)
  );
  const filteredTags = (tool.tags || [])
    .filter(t => {
      const tl = t.trim().toLowerCase();
      if (!tl || tl === gameName.toLowerCase()) return false;
      const words = tl.split(/\s+/);
      if (words.length === 1 && gameTokens.has(words[0])) return false;
      return true;
    })
    .slice(0, 4);
  const tagsPhrase = filteredTags.length > 1
    ? `${filteredTags.slice(0, -1).join(', ')} and ${filteredTags[filteredTags.length - 1]}`
    : filteredTags[0] || `${categoryLabel} workflows`;

  const startsWithVerb = /^(calculate|compute|estimate|convert|simulate|generate|compare|track|plan|optimize|find|check|test|evaluate|determine|build|project|analyze|measure|predict|design|create|preview|decode|solve|scale|balance|map)\b/i.test(cleanShortDesc);
  const shortDescClause = startsWithVerb
    ? `is designed to ${lowerFirst(ensurePeriod(cleanShortDesc))}`
    : `models ${lowerFirst(ensurePeriod(cleanShortDesc))}`;

  let slugHash = 0;
  for (let i = 0; i < tool.slug.length; i++) {
    slugHash = (slugHash * 31 + tool.slug.charCodeAt(i)) >>> 0;
  }

  const descLower = cleanDescription.toLowerCase();
  const formulaClause = coreFormulaDetails ? stripTrailingPeriod(coreFormulaDetails) : cleanShortDesc;
  const formulaAlreadyInDesc =
    formulaClause.length >= 20 && descLower.includes(formulaClause.slice(0, 28).toLowerCase());

  // Paragraph 1: Game-specific mechanic & mathematical model (varied deterministically across 6 structures)
  const p1Parts: string[] = [];
  const p1Variant = slugHash % 6;
  const eqPhrase = mathSnippet ? ` (${mathSnippet})` : '';

  if (p1Variant === 0) {
    p1Parts.push(ensurePeriod(cleanDescription));
    if (!formulaAlreadyInDesc) {
      p1Parts.push(`${gameName} resolves ${tagsPhrase} through ${formulaTitle}: ${ensurePeriod(formulaClause)}${mathSnippet ? ` Its core equation evaluates ${mathSnippet}.` : ''}`);
    } else if (mathSnippet) {
      p1Parts.push(`For ${gameName} ${categoryLabel}, ${formulaTitle} evaluates ${mathSnippet}.`);
    }
  } else if (p1Variant === 1) {
    p1Parts.push(`${formulaTitle} drives the ${gameName} logic inside ${name}${eqPhrase}.`);
    p1Parts.push(ensurePeriod(cleanDescription));
    if (!formulaAlreadyInDesc && coreFormulaDetails) {
      p1Parts.push(ensurePeriod(coreFormulaDetails));
    }
  } else if (p1Variant === 2) {
    p1Parts.push(`Focused on ${gameName} ${tagsPhrase}, ${name} ${shortDescClause}`);
    if (cleanDescription.toLowerCase() !== cleanShortDesc.toLowerCase()) {
      p1Parts.push(ensurePeriod(cleanDescription));
    }
    if (!formulaAlreadyInDesc && formulaClause) {
      p1Parts.push(`${formulaTitle} works as follows: ${ensurePeriod(formulaClause)}${mathSnippet ? ` Expression: ${mathSnippet}.` : ''}`);
    }
  } else if (p1Variant === 3) {
    p1Parts.push(`In ${gameName}, accurate ${tagsPhrase} planning depends on ${formulaTitle}${eqPhrase}.`);
    p1Parts.push(ensurePeriod(cleanDescription));
    if (!formulaAlreadyInDesc && coreFormulaDetails) {
      p1Parts.push(`Under this model, ${lowerFirst(ensurePeriod(coreFormulaDetails))}`);
    }
  } else if (p1Variant === 4) {
    p1Parts.push(ensurePeriod(cleanDescription));
    if (!formulaAlreadyInDesc) {
      p1Parts.push(`Rather than estimating ${tagsPhrase} manually, ${formulaTitle} computes exact ${gameName} values: ${ensurePeriod(formulaClause)}${mathSnippet ? ` Core rule: ${mathSnippet}.` : ''}`);
    } else if (mathSnippet) {
      p1Parts.push(`Every ${gameName} calculation resolves ${mathSnippet}.`);
    }
  } else {
    p1Parts.push(`Built for ${gameName} ${categoryLabel}, ${name} applies ${formulaTitle}${eqPhrase}.`);
    if (!formulaAlreadyInDesc && coreFormulaDetails) {
      p1Parts.push(ensurePeriod(coreFormulaDetails));
    }
    if (cleanDescription.slice(0, 30).toLowerCase() !== (coreFormulaDetails || '').slice(0, 30).toLowerCase()) {
      p1Parts.push(ensurePeriod(cleanDescription));
    }
  }
  const paragraph1 = p1Parts.filter(Boolean).join(' ');

  // Paragraph 2: Tool's own inputs/steps & concrete worked scenario
  const examples = getToolWorkedExamples(tool);
  const ex1 = examples[0];
  const hasRealExample =
    Boolean(ex1) &&
    ex1.title !== 'Example 1: Standard Casual In-Game Setup' &&
    !ex1.title.startsWith(`${tool.name} —`);

  const stepDetails = steps
    .map(s => `${s.title} (${stripTrailingPeriod(stripMathDelimiters(s.description))})`)
    .join('; ');

  let paragraph2 = '';
  const p2Variant = (slugHash >>> 2) % 4;

  if (hasRealExample && ex1) {
    const cleanTitle = ex1.title.replace(/^Example\s+\d+:\s*/i, '').trim();
    const inputPairs = Object.entries(ex1.inputValues || {})
      .filter(([k]) => k !== 'Formula')
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
    const calcNorm = stripTrailingPeriod(ex1.calculation).replace(/[.!?]+\s+/g, '; ');
    const resultNorm = stripTrailingPeriod(ex1.result);
    const resultSentence = ensurePeriod(ex1.result);
    const scenarioNorm = stripTrailingPeriod(ex1.scenario);
    const calcAlreadyIncludesResult =
      resultNorm.length >= 4 && calcNorm.toLowerCase().includes(resultNorm.toLowerCase());
    const calcAlreadyIncludesScenario =
      scenarioNorm.length >= 10 && calcNorm.toLowerCase().includes(scenarioNorm.toLowerCase());

    if (p2Variant === 0) {
      paragraph2 = calcAlreadyIncludesScenario
        ? `Consider ${cleanTitle}${inputPairs ? ` (${inputPairs})` : ''}: ${calcNorm}${calcAlreadyIncludesResult ? '.' : `, yielding ${resultSentence}`}`
        : `Consider ${cleanTitle}${inputPairs ? ` (${inputPairs})` : ''}: ${ensurePeriod(ex1.scenario)} Evaluating ${calcNorm}${calcAlreadyIncludesResult ? '.' : ` yields ${resultSentence}`}`;
    } else if (p2Variant === 1) {
      paragraph2 = `${stepList ? `Inputting ${stepList} lets ${name} resolve concrete ${gameName} cases such as ${cleanTitle}. ` : ''}With ${inputPairs || gameName + ' parameters'}, ${calcNorm}${calcAlreadyIncludesResult ? '.' : `, giving ${resultSentence}`}`;
    } else if (p2Variant === 2) {
      paragraph2 = `As a ${gameName} benchmark (${cleanTitle}), entering ${inputPairs || stepList} runs ${calcNorm}${calcAlreadyIncludesResult ? '.' : ` and outputs ${resultSentence}`}`;
    } else {
      paragraph2 = `${calcAlreadyIncludesScenario ? '' : ensurePeriod(ex1.scenario) + ' '}Using ${inputPairs || stepList}, ${formulaTitle} calculates ${calcNorm}${calcAlreadyIncludesResult ? '.' : ` for a final result of ${resultSentence}`}`;
    }
  } else {
    if (p2Variant === 0) {
      paragraph2 = `${overview ? ensurePeriod(overview) + ' ' : ''}Each input feeds directly into ${formulaTitle}: ${stepDetails || cleanShortDesc}${mathSnippet ? `, resolving ${mathSnippet}` : ''}.`;
    } else if (p2Variant === 1) {
      paragraph2 = `When configuring ${name} for ${gameName}, parameters follow ${steps.length} stages—${stepDetails || cleanShortDesc}. Combining these entries applies ${formulaTitle}${mathSnippet ? ` (${mathSnippet})` : ''} to return ${lowerFirst(ensurePeriod(cleanShortDesc))}`;
    } else if (p2Variant === 2) {
      paragraph2 = `Every ${gameName} calculation in ${name} starts from ${stepList || tagsPhrase}: ${stepDetails || overview}. Once entered, ${formulaTitle} transforms those fields into ${lowerFirst(ensurePeriod(cleanShortDesc))}`;
    } else {
      paragraph2 = `${overview ? ensurePeriod(overview) + ' ' : ''}By supplying ${stepDetails || tagsPhrase}, players evaluate ${formulaTitle}${mathSnippet ? ` via ${mathSnippet}` : ''} tailored to ${gameName} gameplay.`;
    }
  }

  // Paragraph 3: Game-specific rules, FAQs, and optimization guidance unique to this tool
  const existingText = `${paragraph1} ${paragraph2}`.toLowerCase();
  const p3Parts: string[] = [];

  if (hasRealExample && ex1?.takeaway) {
    const takeawayNorm = stripMathDelimiters(ex1.takeaway.trim());
    if (takeawayNorm.length > 15 && !existingText.includes(takeawayNorm.slice(0, 32).toLowerCase())) {
      p3Parts.push(ensurePeriod(takeawayNorm));
    }
  }

  for (const tip of tool.proTips || []) {
    const cleanTip = stripMathDelimiters(tip.trim());
    if (
      cleanTip.length > 15 &&
      !existingText.includes(cleanTip.slice(0, 32).toLowerCase()) &&
      !p3Parts.join(' ').toLowerCase().includes(cleanTip.slice(0, 32).toLowerCase())
    ) {
      p3Parts.push(ensurePeriod(cleanTip));
      if (p3Parts.length >= 2) break;
    }
  }

  for (const f of tool.faqs || []) {
    const cleanAns = stripMathDelimiters(f.answer.trim());
    if (
      cleanAns.length > 15 &&
      !existingText.includes(cleanAns.slice(0, 32).toLowerCase()) &&
      !p3Parts.join(' ').toLowerCase().includes(cleanAns.slice(0, 32).toLowerCase())
    ) {
      p3Parts.push(ensurePeriod(cleanAns));
      if (p3Parts.length >= 3) break;
    }
  }

  const paragraphs = p3Parts.length > 0 ? [paragraph1, paragraph2, p3Parts.join(' ')] : [paragraph1, paragraph2];

  const titleVariants = [
    formulaTitle.toLowerCase().includes(name.toLowerCase()) ? formulaTitle : `${name}: ${formulaTitle}`,
    `${gameName} ${formulaTitle} Mechanics`,
    `How ${formulaTitle} Works in ${gameName}`,
    `${name} — ${gameName} Mechanics & Formula`
  ];
  const title = formulaTitle.toLowerCase().includes(gameName.toLowerCase())
    ? titleVariants[0]
    : titleVariants[slugHash % titleVariants.length];

  const summaryVariants = [
    `${ensurePeriod(cleanShortDesc)} Uses ${formulaTitle}${mathSnippet ? ` (${mathSnippet})` : ''}${stepList ? ` across ${stepList}` : ''}.`,
    `${gameName} ${categoryLabel} engine applying ${formulaTitle}${stepList ? ` from ${stepList}` : ''}: ${lowerFirst(ensurePeriod(cleanShortDesc))}`,
    `${ensurePeriod(overview || cleanShortDesc)} Driven by ${formulaTitle}${mathSnippet ? ` [${mathSnippet}]` : ''}.`
  ];
  const summary = summaryVariants[(slugHash >>> 1) % summaryVariants.length];

  const keyPoint1 = `${formulaTitle}: ${mathSnippet || ensurePeriod(coreFormulaDetails || cleanShortDesc)}`;
  const keyPoint2 = hasRealExample && ex1
    ? `${ex1.title.replace(/^Example\s+\d+:\s*/i, '')}: ${ensurePeriod(ex1.result)}`
    : `${gameName} Inputs (${steps.length}): ${stepTitles.join(' → ') || tagsPhrase}.`;
  const keyPoint3 = p3Parts[0]
    ? `${gameName} Insight: ${p3Parts[0]}`
    : `${gameName} Scope: ${ensurePeriod(cleanShortDesc)}`;

  return {
    title,
    summary,
    paragraphs,
    keyPoints: [keyPoint1, keyPoint2, keyPoint3]
  };
}

function buildWorkedExampleFaq(ex: ToolWorkedExample, tool: ToolItem): EnhancedToolFaq {
  const raw = stripTrailingPeriod(ex.scenario);
  let question = '';

  const wantNeedMatch = raw.match(/^(.+?)\s+(?:wants|needs)\s+to\s+(.+)$/i);
  if (wantNeedMatch) {
    const subjectPrefix = wantNeedMatch[1].trim();
    const targetPhrase = wantNeedMatch[2].trim();
    const hasNumbersOrSpecifics = /\d/.test(subjectPrefix);
    const cleanedPrefix = subjectPrefix
      .replace(/^A\s+(?:dedicated\s+|free-to-play\s+|new\s+|Level\s+\d+\s+)?(?:player|gamer|creator|developer|pirate|traveler|trader|user|builder)\s+(?:is\s+|has\s+|starts\s+|who\s+|builds\s+|maintains\s+)?/i, '')
      .replace(/\s+and$/i, '')
      .trim();

    if (hasNumbersOrSpecifics && cleanedPrefix) {
      const coordsMatch = cleanedPrefix.match(/at\s+(.+)$/i);
      const conditionLabel = coordsMatch ? `from ${coordsMatch[1]}` : `with ${cleanedPrefix}`;
      question = `How do I ${targetPhrase} (${conditionLabel})?`;
    } else {
      question = `How do I ${targetPhrase}?`;
    }
  } else {
    const gerundMatch = raw.match(/^(Building|Calculating|Comparing|Converting|Crafting|Generating|Linking|Measuring|Monitoring|Offering|Planning|Projecting|Setting|Sweeping|Moving|Breeding|Catching|Evaluating|Appraising|Optimizing|Budgeting|Repairing|Checking|Applying|Combining|Estimating|Tracking|Claiming|Leveling|Buying|Smelting|Equipping)\s+(.+)$/);
    const verbMap: Record<string, string> = {
      Building: 'build',
      Calculating: 'calculate',
      Comparing: 'compare',
      Converting: 'convert',
      Crafting: 'craft',
      Generating: 'generate',
      Linking: 'link',
      Measuring: 'measure',
      Monitoring: 'monitor',
      Offering: 'evaluate offering',
      Planning: 'plan',
      Projecting: 'project',
      Setting: 'set',
      Sweeping: 'measure polling rate when sweeping',
      Moving: 'measure true DPI when moving',
      Breeding: 'calculate breeding odds when breeding',
      Catching: 'calculate max CP when catching',
      Evaluating: 'evaluate',
      Appraising: 'appraise',
      Optimizing: 'optimize',
      Budgeting: 'budget',
      Repairing: 'repair',
      Checking: 'check',
      Applying: 'apply',
      Combining: 'combine',
      Estimating: 'estimate',
      Tracking: 'track',
      Claiming: 'calculate totals when claiming',
      Leveling: 'calculate XP needed when leveling',
      Buying: 'compare efficiency when buying',
      Smelting: 'calculate fuel for smelting',
      Equipping: 'calculate the bonus when equipping'
    };

    if (gerundMatch) {
      const baseVerb = verbMap[gerundMatch[1]] || 'calculate';
      const setupClause = gerundMatch[2]
        .replace(/\s+requires\s+an?\s+.+$/i, '')
        .replace(/\s+(?:gives you|requires approx|gives|results in|takes|yields|deals)\s+.+$/i, '')
        .trim();
      question = `How do I ${baseVerb} ${setupClause}?`;
    } else if (/^If you\s+/i.test(raw)) {
      const condClause = raw.split(/,\s*(?:it will|you need|total)/i)[0].trim();
      question = `How do I calculate the outcome ${lowerFirst(condClause)}?`;
    } else {
      // Handle declarative sentences like "A team with ... results in ...", "30,000 Crystals provide ...", "Coord (100, 200)"
      const setupOnly = raw
        .split(/\s+(?:results in|gives|yields|deals|takes|requires|scores|receives|provides|provide|is more efficient|allocates|has a value index)\s+/i)[0]
        .split(/\s*=\s*/)[0]
        .trim();
      const cleanedSetup = setupOnly
        .replace(/^A\s+(?:max-level\s+)?(?:player|team|hero|pirate|piece of gear|pack)\s+/i, m => lowerFirst(m))
        .trim();
      if (cleanedSetup.length >= 6 && cleanedSetup.length <= 130) {
        question = `How do I calculate the result for ${lowerFirst(cleanedSetup)} in ${tool.name}?`;
      } else {
        question = `How does ${tool.name} calculate ${ex.title.replace(/^Example\s+\d+:\s*/i, '')}?`;
      }
    }
  }

  return {
    question,
    answer: `${ensurePeriod(ex.calculation)} Result: ${ensurePeriod(ex.result)}`
  };
}

/**
 * Returns enhanced, high-intent Google search FAQs (up to 6 unique FAQs)
 */
export function getEnhancedToolFaqs(tool: ToolItem): EnhancedToolFaq[] {
  const existing = (tool.faqs || []).map(f => ({ question: f.question, answer: f.answer }));
  const slug = tool.slug;
  if (
    slug === 'minecraft-slime-chunk-finder' ||
    slug === 'minecraft-banner-designer' ||
    slug === 'minecraft-stronghold-finder' ||
    slug === 'minecraft-pixel-art-converter' ||
    slug === 'minecraft-brewing-calculator' ||
    slug === 'minecraft-rgb-gradient-text-generator' ||
    slug === 'minecraft-motd-generator' ||
    slug === 'minecraft-armor-trim-previewer' ||
    slug === 'minecraft-shield-designer' ||
    slug === 'minecraft-potion-duration-converter' ||
    slug === 'minecraft-block-gradient-generator' ||
    slug === 'minecraft-skin-editor' ||
    slug === 'minecraft-map-art-planner' ||
    slug === 'minecraft-banner-shield-designer' ||
    slug === 'minecraft-pixel-art-planner' ||
    slug === 'minecraft-image-to-skin-converter' ||
    slug === 'minecraft-cape-elytra-designer' ||
    slug === 'minecraft-texture-pack-maker' ||
    slug === 'minecraft-painting-creator' ||
    slug === 'blox-fruits-mastery-calculator' ||
    slug === 'blox-fruits-awakening-calculator' ||
    slug === 'blox-fruits-race-v4-calculator' ||
    slug === 'blox-fruits-raid-calculator' ||
    slug === 'blox-fruits-fighting-style-calculator' ||
    slug === 'blox-fruits-gacha-calculator' ||
    slug === 'blox-fruits-fruit-spawn-timer' ||
    slug === 'roblox-username-generator' ||
    slug === 'roblox-font-generator' ||
    slug === 'roblox-ugc-calculator' ||
    slug === 'roblox-game-revenue-estimator' ||
    slug === 'roblox-shirt-template-maker' ||
    slug === 'roblox-shirt-pants-template-maker' ||
    slug === 'roblox-classic-t-shirt-maker' ||
    slug === 'perler-bead-pattern-maker' ||
    slug === 'cross-stitch-pattern-maker' ||
    slug === 'gaming-clan-logo-maker' ||
    slug === 'roblox-thumbnail-resizer' ||
    slug === 'roblox-studs-converter' ||
    slug === 'roblox-brickcolor-picker' ||
    slug === 'ps99-mastery-calculator' ||
    slug === 'ps99-golden-rainbow-calculator' ||
    slug === 'blox-fruits-title-tracker' ||
    slug === 'gta-online-nightclub-profit-calculator' ||
    slug === 'gta-online-acid-lab-profit-calculator' ||
    slug === 'gta-online-cayo-perico-payout-calculator' ||
    slug === 'gta-online-heist-split-calculator' ||
    slug === 'gta-online-business-roi-calculator' ||
    slug === 'gta-online-cooldown-planner' ||
    slug === 'gta-online-bunker-profit-calculator' ||
    slug === 'gta-online-mc-business-profit-calculator' ||
    slug === 'gta-online-special-cargo-crate-value-calculator' ||
    slug === 'gta-online-hangar-cargo-calculator' ||
    slug === 'gta-online-vehicle-cargo-calculator' ||
    slug === 'gta-6-cheat-code-finder' ||
    slug === 'mouse-polling-rate-test' ||
    slug === 'true-dpi-analyzer' ||
    slug === 'ads-sensitivity-calculator' ||
    slug === 'genshin-primogem-wish-income-planner' ||
    slug === 'genshin-wish-simulator' ||
    slug === 'palworld-passive-inheritance-calculator' ||
    slug === 'palworld-egg-incubation-calculator' ||
    slug === 'roblox-limited-resale-split-calculator' ||
    slug === 'grow-a-garden-pet-age-weight-calculator' ||
    slug === 'monopoly-go-dice-goal-calculator' ||
    slug === 'esports-prize-pool-split-calculator' ||
    slug === 'pokemon-go-evolution-xp-planner' ||
    slug === 'wuwa-damage-calculator' ||
    slug === 'wuwa-convene-simulator' ||
    slug === 'zzz-agent-damage-calculator' ||
    slug === 'zzz-signal-search-simulator' ||
    slug === 'bg3-character-build-planner' ||
    slug === 'enshrouded-skill-point-budget-calculator' ||
    slug === 'lethal-company-next-quota-predictor' ||
    slug === 'starfield-outpost-manufacturing-calculator' ||
    slug === 'honkai-star-rail-warp-simulator' ||
    slug === 'honkai-star-rail-pity-calculator' ||
    slug === 'honkai-star-rail-stellar-jade-planner' ||
    slug === 'honkai-star-rail-speed-calculator' ||
    slug === 'honkai-star-rail-damage-calculator' ||
    slug === 'honkai-star-rail-relic-scorer' ||
    slug === 'pokemon-catch-rate-calculator' ||
    slug === 'pokemon-damage-calculator' ||
    slug === 'pokemon-stat-calculator' ||
    slug === 'pokemon-type-effectiveness-calculator' ||
    slug === 'pokemon-team-type-coverage-checker' ||
    slug === 'pokemon-shiny-odds-calculator' ||
    slug === 'pokemon-ev-calculator' ||
    slug === 'pokemon-experience-calculator' ||
    slug === 'osrs-skill-xp-calculator' ||
    slug === 'osrs-combat-level-calculator' ||
    slug === 'osrs-max-hit-calculator' ||
    slug === 'osrs-dps-calculator' ||
    slug === 'osrs-prayer-calculator' ||
    slug === 'osrs-slayer-points-calculator' ||
    slug === 'osrs-drop-rate-calculator' ||
    slug === 'osrs-pet-chance-calculator' ||
    slug === 'osrs-herblore-calculator' ||
    slug === 'osrs-construction-calculator' ||
    slug === 'osrs-runecrafting-calculator' ||
    slug === 'osrs-wintertodt-calculator' ||
    slug === 'osrs-raid-purple-chance-calculator' ||
    slug === 'osrs-quest-requirements-checker' ||
    slug === 'osrs-farming-planner' ||
    slug === 'osrs-ranged-max-hit-calculator' ||
    slug === 'osrs-magic-max-hit-calculator' ||
    slug === 'osrs-dps-comparison' ||
    slug === 'osrs-ge-tax-calculator' ||
    slug === 'osrs-drop-simulator' ||
    slug === 'osrs-farming-tick-timer' ||
    slug === 'osrs-birdhouse-calculator' ||
    slug.startsWith('pubg-mobile-') ||
    slug.startsWith('free-fire-') ||
    slug.startsWith('lol-') ||
    slug.startsWith('dota2-')
  ) {
    return existing.slice(0, 5);
  }

  const game = getGameById(tool.gameId);
  const gameName = game?.name || tool.gameId;
  const formulaTitle = tool.formulaExplained?.title || tool.name;
  const coreFormulaDetails = normalizeFormulaDetails(tool.formulaExplained?.details || '');
  const mathSnippet = tool.formulaExplained?.mathSnippet
    ? stripMathDelimiters(tool.formulaExplained.mathSnippet)
    : '';
  const steps = tool.howToGuide?.steps || [];
  const overview = stripMathDelimiters(tool.howToGuide?.overview || '');
  const cleanShortDesc = stripMathDelimiters(tool.shortDescription || tool.metaDescription);

  const examples = getToolWorkedExamples(tool);
  const ex1 = examples[0];
  const hasRealExample =
    Boolean(ex1) &&
    ex1.title !== 'Example 1: Standard Casual In-Game Setup' &&
    !ex1.title.startsWith(`${tool.name} —`);

  const generatedFaqs: EnhancedToolFaq[] = [];
  if (hasRealExample && ex1) {
    generatedFaqs.push(buildWorkedExampleFaq(ex1, tool));
  }

  let slugHash = 0;
  for (let i = 0; i < tool.slug.length; i++) {
    slugHash = (slugHash * 31 + tool.slug.charCodeAt(i)) >>> 0;
  }

  const existingAnswersText = existing.map(e => e.answer.toLowerCase()).join(' ');

  // Formula FAQ specific to this tool
  if (coreFormulaDetails && !existingAnswersText.includes(coreFormulaDetails.slice(0, 28).toLowerCase())) {
    const formulaQuestions = [
      `How does ${tool.name} calculate its ${gameName} results?`,
      `What ${gameName} formula powers ${tool.name}?`,
      `How is ${formulaTitle} applied in ${tool.name}?`
    ];
    generatedFaqs.push({
      question: formulaQuestions[slugHash % formulaQuestions.length],
      answer: `${ensurePeriod(coreFormulaDetails)}${mathSnippet ? ` Core expression: ${mathSnippet}.` : ''}`
    });
  }

  // Inputs FAQ specific to this tool's actual steps
  if (steps.length > 0) {
    const inputSummary = steps
      .map(s => `${s.title} (${stripTrailingPeriod(stripMathDelimiters(s.description))})`)
      .join('; ');
    const inputQuestions = [
      `What ${gameName} inputs do I need for ${tool.name}?`,
      `How do the input fields in ${tool.name} affect the output?`,
      `Which ${gameName} values does ${tool.name} require?`
    ];
    generatedFaqs.push({
      question: inputQuestions[(slugHash >>> 1) % inputQuestions.length],
      answer: `${ensurePeriod(overview || cleanShortDesc)} Supply ${inputSummary} to evaluate ${formulaTitle}.`
    });
  }

  // Strategy/Tip FAQ specific to this tool
  const firstTip = tool.proTips?.[0] ? stripMathDelimiters(tool.proTips[0].trim()) : '';
  if (firstTip && !existingAnswersText.includes(firstTip.slice(0, 28).toLowerCase())) {
    const tipExtra = hasRealExample && ex1?.takeaway
      ? ` ${ensurePeriod(stripMathDelimiters(ex1.takeaway))}`
      : '';
    generatedFaqs.push({
      question: `How can I get the most accurate ${gameName} outcome in ${tool.name}?`,
      answer: `${ensurePeriod(firstTip)}${tipExtra}`.trim()
    });
  }

  // Merge unique questions (tool.faqs first, then tool-specific derived FAQs up to 5)
  const seenQuestions = new Set<string>();
  const seenAnswers = new Set<string>();
  const merged: EnhancedToolFaq[] = [];

  for (const item of [...existing, ...generatedFaqs]) {
    const qKey = item.question.trim().toLowerCase();
    const aKey = item.answer.trim().toLowerCase();
    if (!seenQuestions.has(qKey) && !seenAnswers.has(aKey)) {
      seenQuestions.add(qKey);
      seenAnswers.add(aKey);
      merged.push(item);
    }
    if (merged.length >= 5) break;
  }

  return merged;
}

/**
 * Generates high-CTR, unique SEO title for the tool page.
 */
export function getEnhancedToolSeoTitle(tool: ToolItem): string {
  if (tool.seoTitle && tool.seoTitle.includes('–')) {
    return tool.seoTitle;
  }
  const game = getGameById(tool.gameId);
  const gamePrefix = game ? `${game.name} ` : '';
  const cleanName = tool.name.replace(gamePrefix, '').trim();
  return `${gamePrefix}${cleanName} Calculator – Interactive ${tool.badge || 'Precision'} Utility`;
}
