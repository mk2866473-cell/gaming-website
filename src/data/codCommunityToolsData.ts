/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === CALL OF DUTY NAME & CLAN TAG GENERATOR ===
// 5 Styles: Military, Stealth, Aggressive, Funny, Minimal
// Plain character counts only — zero claims about official in-game name-length limits.

export type CodNameStyleId = 'military' | 'stealth' | 'aggressive' | 'funny' | 'minimal';

export interface CodNameStyleMeta {
  id: CodNameStyleId;
  label: string;
  description: string;
}

export const COD_NAME_STYLES: ReadonlyArray<CodNameStyleMeta> = [
  {
    id: 'military',
    label: 'Military',
    description: 'Tactical callsigns, unit nomenclature, and field-comms squad tags.',
  },
  {
    id: 'stealth',
    label: 'Stealth',
    description: 'Low-profile covert handles built around night ops and silent flanks.',
  },
  {
    id: 'aggressive',
    label: 'Aggressive',
    description: 'High-tempo entry phrases and forward-push gamer handles.',
  },
  {
    id: 'funny',
    label: 'Funny',
    description: 'Lighthearted lobby humor, gulag jokes, and respawn self-roasts.',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Short, crisp single-word and clean two-syllable callouts.',
  },
];

interface CodWordBank {
  prefixes: string[];
  roots: string[];
  singles: string[];
  clanTags: string[];
}

const COD_STYLE_WORD_BANKS: Record<CodNameStyleId, CodWordBank> = {
  military: {
    prefixes: ['Bravo', 'Vanguard', 'Task', 'Apex', 'Charlie', 'Delta', 'Recon', 'Garrison', 'Overwatch', 'Foxtrot'],
    roots: ['Six', 'Command', 'Actual', 'Lead', 'Sector', 'Squad', 'Point', 'Guard', 'Line', 'Watch'],
    singles: ['BravoActual', 'VanguardSix', 'ReconPoint', 'SectorLead', 'OverwatchOne', 'DeltaGuard', 'FoxtrotLine', 'GarrisonWatch', 'TaskActual', 'CharlieSix'],
    clanTags: [
      'MIL', 'OPS', 'TAC', 'CMD', 'RCN', 'VGD', 'BRV', 'DLT', 'ALP', 'FOX',
      'HQ', 'S6', 'L1', 'FOB', 'SAR', 'K9', '1ST', '7TH', 'ARMY', 'CORP',
      'UNIT', 'BASE', 'POST', 'GRID', 'LEAD', 'WARD', 'TASK', 'ECHO', 'NATO', 'SPEC',
      'GUARD', 'RECON', 'ALPHA', 'BRAVO', 'DELTA', 'FORCE',
    ],
  },
  stealth: {
    prefixes: ['Ghost', 'Shadow', 'Silent', 'Veil', 'Dusk', 'Phantom', 'Hollow', 'Mist', 'Night', 'Spectre'],
    roots: ['Step', 'Fade', 'Pulse', 'Shift', 'Drift', 'Trace', 'Whisper', 'Shade', 'Clock', 'Signal'],
    singles: ['SilentStep', 'DuskFade', 'PhantomTrace', 'ShadowDrift', 'MistSignal', 'VeilPulse', 'HollowShift', 'NightWhisper', 'GhostClock', 'SpectreFade'],
    clanTags: [
      'SHD', 'GST', 'NXT', 'DSK', 'VEIL', 'MIST', 'FADE', 'HUSH', 'DARK', 'NOCT',
      'SIL', 'SPY', 'OBS', 'PHM', 'SPC', 'DRK', 'NV', '00', 'G0', 'HX',
      'LOW', 'DIM', 'FOG', 'ASH', 'ZERO', 'NULL', 'COVT', 'MASK', 'CLOK', 'SHDE',
      'GHOST', 'NIGHT', 'SHADE', 'SILNT', 'STEAL', 'SPECT',
    ],
  },
  aggressive: {
    prefixes: ['Blitz', 'Breach', 'Havoc', 'Rush', 'Shock', 'Striker', 'Fury', 'Surge', 'Impact', 'Torch'],
    roots: ['Slide', 'Push', 'Snap', 'Entry', 'Drive', 'Force', 'Clash', 'Dash', 'Break', 'Burst'],
    singles: ['BlitzEntry', 'BreachSlide', 'HavocPush', 'SurgeSnap', 'StrikeDrive', 'ImpactDash', 'FuryBreak', 'ShockBurst', 'TorchRush', 'ApexClash'],
    clanTags: [
      'AGG', 'RSH', 'BLZ', 'HVC', 'FRY', 'IMP', 'BRK', 'STR', 'RAW', 'MAX',
      'GG', 'EZ', 'GO', 'X9', 'K0', 'FURY', 'RUSH', 'PUSH', 'SLAM', 'SNAP',
      'BOLT', 'BITE', 'EDGE', 'FIRE', 'ROAR', 'BURN', 'APEX', 'RIOT', 'WAR', 'HIT',
      'BLITZ', 'HAVOC', 'SURGE', 'CLASH', 'FORCE', 'STRKE',
    ],
  },
  funny: {
    prefixes: ['Corner', 'Gulag', 'Flashbang', 'SelfRevive', 'PlateUp', 'Crouch', 'Spawn', 'BuyStation', 'Loot', 'Panic'],
    roots: ['Camper', 'Tourist', 'Victim', 'Tax', 'Expert', 'Enjoyer', 'Main', 'Collector', 'Magnet', 'Runner'],
    singles: ['GulagTourist', 'PlateUpFirst', 'SelfRevivePls', 'BuyStationTax', 'FlashbangEnjoyer', 'LootMagnet', 'SpawnVictim', 'CrouchSpammer', 'CornerInspector', 'PanicReloader'],
    clanTags: [
      'LOL', 'OMG', 'BOT', 'AFK', 'LAG', 'DED', 'OOF', 'RIP', 'SUS', 'WHY',
      'BRB', 'NAH', 'GGS', 'RNG', 'NOP', 'NOOB', 'LOOT', 'PING', 'TROLL', 'DERP',
      'BONK', 'YEET', 'MEME', 'OOPS', 'CAMP', 'WIPE', 'GLG', 'TAX', 'L8R', '404',
      'BRUH', 'CLUT', 'WHIF', 'GOOF', 'SNK', 'GULAG',
    ],
  },
  minimal: {
    prefixes: ['Vex', 'Kade', 'Roan', 'Zane', 'Nyx', 'Kiro', 'Vale', 'Soren', 'Lux', 'Talon'],
    roots: ['en', 'ix', 'on', 'ar', 'ek', 'is', 'os', 'yn', 'or', 'el'],
    singles: ['Vexen', 'Kade', 'Roan', 'Zanex', 'Nyxen', 'Kiro', 'Valen', 'Soren', 'Luxon', 'Talon', 'Maren', 'Orin', 'Jett', 'Cael', 'Bram', 'Kova'],
    clanTags: [
      'VX', 'KD', 'RN', 'ZN', 'NX', 'KR', 'VL', 'SR', 'LX', 'TL',
      'AX', 'EX', 'OX', 'IX', 'Z1', 'K2', 'V3', 'N4', 'R5', 'M7',
      'MIN', 'ONE', 'SOL', 'ARC', 'ZEN', 'ION', 'LUX', 'NEO', 'VEX', 'NYX',
      'PURE', 'ZERO', 'MONO', 'LITE', 'BARE', 'CRISP',
    ],
  },
};

export interface GeneratedCodNameItem {
  name: string;
  charCount: number;
  style: CodNameStyleId;
}

export interface GeneratedCodClanTagItem {
  tag: string;
  charCount: number;
  style: CodNameStyleId;
}

function sanitizeCodKeyword(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, '').trim();
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateCodNames(options: {
  style: CodNameStyleId;
  keyword?: string;
  count?: number;
  previousBatch?: string[];
  rng?: () => number;
}): GeneratedCodNameItem[] {
  const { style, keyword = '', count = 12, previousBatch = [], rng = Math.random } = options;
  const bank = COD_STYLE_WORD_BANKS[style];
  const cleanKw = sanitizeCodKeyword(keyword);
  const candidates = new Set<string>();

  if (cleanKw.length > 0) {
    const capKw = cleanKw.charAt(0).toUpperCase() + cleanKw.slice(1);
    const lowKw = cleanKw.toLowerCase();

    for (const prefix of bank.prefixes) {
      if (style === 'minimal') {
        candidates.add(`${capKw}${prefix.slice(0, 3).toLowerCase()}`);
        candidates.add(`${prefix}${lowKw.slice(0, 3)}`);
      } else {
        candidates.add(`${prefix}${capKw}`);
        candidates.add(`${capKw}${prefix}`);
        candidates.add(`${prefix}_${capKw}`);
      }
    }

    for (const root of bank.roots) {
      if (style === 'minimal') {
        candidates.add(`${capKw}${root}`);
      } else {
        candidates.add(`${capKw}${root}`);
        candidates.add(`${capKw}_${root}`);
      }
    }
  }

  for (const single of bank.singles) {
    if (single.trim().length > 0) {
      candidates.add(single.trim());
    }
  }

  for (const prefix of bank.prefixes) {
    for (const root of bank.roots) {
      if (style === 'minimal') {
        candidates.add(`${prefix}${root}`);
      } else {
        candidates.add(`${prefix}${root}`);
        candidates.add(`${prefix}_${root}`);
      }
    }
  }

  const allValid = Array.from(candidates).filter((n) => n.length > 0);
  const prevSet = new Set(previousBatch);
  const freshPool = shuffleWithRng(
    allValid.filter((n) => !prevSet.has(n)),
    rng
  );
  const fallbackPool = shuffleWithRng(
    allValid.filter((n) => prevSet.has(n)),
    rng
  );

  const ordered = [...freshPool, ...fallbackPool];
  const desiredCount = Math.max(1, count);

  return ordered.slice(0, desiredCount).map((name) => ({
    name,
    charCount: name.length,
    style,
  }));
}

export function generateCodClanTags(options: {
  style: CodNameStyleId;
  keyword?: string;
  count?: number;
  previousBatch?: string[];
  rng?: () => number;
}): GeneratedCodClanTagItem[] {
  const { style, keyword = '', count = 8, previousBatch = [], rng = Math.random } = options;
  const bank = COD_STYLE_WORD_BANKS[style];
  const cleanKw = sanitizeCodKeyword(keyword).toUpperCase();
  const candidates = new Set<string>();

  if (cleanKw.length >= 2) {
    // Derive valid 2-5 character clan tags from optional keyword
    candidates.add(cleanKw.slice(0, Math.min(5, cleanKw.length)));
    if (cleanKw.length >= 3) {
      candidates.add(cleanKw.slice(0, 3));
      candidates.add(cleanKw.slice(0, 4));
    }
    candidates.add(`${cleanKw.slice(0, 2)}X`);
    candidates.add(`${cleanKw.slice(0, 2)}1`);
    candidates.add(`${cleanKw.slice(0, 3)}6`);
    candidates.add(`X${cleanKw.slice(0, 3)}`);
  }

  for (const tag of bank.clanTags) {
    const normalized = tag.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (normalized.length >= 2 && normalized.length <= 5) {
      candidates.add(normalized);
    }
  }

  const allValid = Array.from(candidates).filter((t) => t.length >= 2 && t.length <= 5);
  const prevSet = new Set(previousBatch);
  const freshPool = shuffleWithRng(
    allValid.filter((t) => !prevSet.has(t)),
    rng
  );
  const fallbackPool = shuffleWithRng(
    allValid.filter((t) => prevSet.has(t)),
    rng
  );

  const ordered = [...freshPool, ...fallbackPool];
  const desiredCount = Math.max(1, count);

  return ordered.slice(0, desiredCount).map((tag) => ({
    tag,
    charCount: tag.length,
    style,
  }));
}

// === CALL OF DUTY PLAYSTYLE QUIZ ===
// 7 Verified Archetypes only — no stats, no meta claims, no "best class" claims.

export type CodPlaystyleArchetypeId =
  | 'rusher'
  | 'anchor'
  | 'sniper'
  | 'objective-slayer'
  | 'support'
  | 'flex'
  | 'zombies-grinder';

export interface CodPlaystyleArchetype {
  id: CodPlaystyleArchetypeId;
  name: string;
  tagline: string;
  description: string;
}

export const COD_QUIZ_ARCHETYPES: ReadonlyArray<CodPlaystyleArchetype> = [
  {
    id: 'rusher',
    name: 'Rusher',
    tagline: 'First Through the Door & Entry Pace',
    description:
      'Entry fights, first through the door, SMG pace. You love forcing immediate contact, breaking defender crosshairs, and dictating early map tempo before opponents settle.',
  },
  {
    id: 'anchor',
    name: 'Anchor',
    tagline: 'Power Positions, Spawns & Lane Control',
    description:
      'Holds power positions and spawns, trades and lane control. You lock down crucial map zones so teammates spawn cleanly and enemy pushes stall out.',
  },
  {
    id: 'sniper',
    name: 'Sniper',
    tagline: 'Long Sightlines, Opening Picks & Patience',
    description:
      'Long lanes, picks, patience. You thrive on disciplined long-range sightlines, waiting calmly for crossing targets, and controlling wide corridors from overwatch.',
  },
  {
    id: 'objective-slayer',
    name: 'Objective Slayer',
    tagline: 'Hill, Flag & Dom Point Pressure',
    description:
      'Plays the hill/flag/dom point under pressure while still fragging. You jump straight into contested objective zones and clear incoming challengers from inside the ring.',
  },
  {
    id: 'support',
    name: 'Support',
    tagline: 'Streaks, Info & Team-Enabling Utility',
    description:
      'Streaks, info and equipment that make teammates better. You keep enemy movement pinged, throw timely tacticals, clear aerial threats, and set up clean squad trades.',
  },
  {
    id: 'flex',
    name: 'Flex',
    tagline: 'Adaptive Gap-Filler Across Any Range',
    description:
      'Fills whatever gap the team has, any range. You comfortably pivot between front-line pressure, mid-lane rifles, or backup hill coverage depending on what the match demands.',
  },
  {
    id: 'zombies-grinder',
    name: 'Zombies Grinder',
    tagline: 'Round-Based Survival & Economy Routes',
    description:
      'Round-based survival, economy routes and high-round patience. You enjoy training zombie hordes smoothly, pacing upgrades efficiently, and pushing deep into late rounds.',
  },
];

export interface CodQuizOption {
  label: string;
  description: string;
  weights: Partial<Record<CodPlaystyleArchetypeId, number>>;
}

export interface CodQuizQuestion {
  id: string;
  prompt: string;
  options: CodQuizOption[];
}

export const COD_PLAYSTYLE_QUIZ_QUESTIONS: ReadonlyArray<CodQuizQuestion> = [
  {
    id: 'q1_engagement_range',
    prompt: 'What engagement range feels most natural across your matches?',
    options: [
      {
        label: 'Up-close indoors and tight choke points',
        description: 'Constant movement, fast turns, and immediate close-quarters contact.',
        weights: { rusher: 4 },
      },
      {
        label: 'Long lanes, rooftops, and distant cross-map sightlines',
        description: 'Patient long-range angles where disciplined positioning decides the pick.',
        weights: { sniper: 4 },
      },
      {
        label: 'Contested mid-range zones right around the objective',
        description: 'Fighting on or immediately beside the hill, flag, or capture point.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Whatever range our squad is missing at that moment',
        description: 'Happy switching tempo between tight alleys and medium lanes.',
        weights: { flex: 4 },
      },
    ],
  },
  {
    id: 'q2_objective_vs_slaying',
    prompt: 'When a Hardpoint hill, Domination flag, or capture zone opens, what is your instinct?',
    options: [
      {
        label: 'Step straight onto the hill/flag under pressure and fight off challengers',
        description: 'Stacking objective time while holding off incoming pushes.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Hold the back power position and spawns behind the objective',
        description: 'Securing favorable spawns and cutting off flank routes.',
        weights: { anchor: 4 },
      },
      {
        label: 'Watch the long approach lane from patience and pick challengers early',
        description: 'Thinning out incoming opponents before they cross into view.',
        weights: { sniper: 4 },
      },
      {
        label: 'Push past the objective into enemy lanes to slow down their rotation',
        description: 'Forcing first contact deep in enemy territory.',
        weights: { rusher: 4 },
      },
    ],
  },
  {
    id: 'q3_mode_split',
    prompt: 'Where do you spend most of your Call of Duty sessions?',
    options: [
      {
        label: 'Round-based Zombies — pacing waves, upgrades, and high-round survival',
        description: 'Planning essence routes, salvage tiers, and horde training paths.',
        weights: { 'zombies-grinder': 5 },
      },
      {
        label: 'Objective Multiplayer playlists (Hardpoint, Domination, Search, Control)',
        description: 'Playing the point, holding spawns, and contesting capture zones.',
        weights: { 'objective-slayer': 3, anchor: 1 },
      },
      {
        label: 'Big-map Battle Royale / long-range Warzone rotations',
        description: 'Scouting wide terrain, holding patience on ridges, and watching long crossings.',
        weights: { sniper: 3, support: 1 },
      },
      {
        label: 'Balanced mix across Respawn MP, Warzone, and squad queues',
        description: 'Adapting quickly to whatever lobby or mode friends load into.',
        weights: { flex: 3, rusher: 1 },
      },
    ],
  },
  {
    id: 'q4_team_role',
    prompt: 'With a coordinated squad on comms, which responsibility do you naturally claim?',
    options: [
      {
        label: 'First through the door — calling entry paths and forcing opening fights',
        description: 'Opening lanes so teammates can follow right behind.',
        weights: { rusher: 4 },
      },
      {
        label: 'Recon, UAVs, trophies, and info equipment that keeps everyone alive',
        description: 'Giving teammates radar clarity, protection, and clean trade setups.',
        weights: { support: 4 },
      },
      {
        label: 'Soaking hill seconds and winning duels on the objective itself',
        description: 'Leading both objective score and contested gunfights.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Filling whichever lane or job nobody else covered',
        description: 'Jumping between flank watch, hill relief, and mid-map pressure.',
        weights: { flex: 4 },
      },
    ],
  },
  {
    id: 'q5_patience_risk',
    prompt: 'How would you describe your patience and risk appetite mid-match?',
    options: [
      {
        label: 'High patience — happy holding a quiet long sightline until a clean pick appears',
        description: 'Never rushing a bad angle when waiting yields a high-value elimination.',
        weights: { sniper: 4 },
      },
      {
        label: 'Calculated patience — holding my power position and keeping spawn control intact',
        description: 'Refusing to overextend away from critical anchor spots.',
        weights: { anchor: 4 },
      },
      {
        label: 'High tempo — constantly rotating, challing, and keeping opponents on their heels',
        description: 'Speed and pressure over slow standoffs.',
        weights: { rusher: 4 },
      },
      {
        label: 'Endurance patience — calmly looping hordes for 30+ rounds without greedy mistakes',
        description: 'Long-haul focus on round rhythm, ammo economy, and steady survival.',
        weights: { 'zombies-grinder': 4 },
      },
    ],
  },
  {
    id: 'q6_equipment_focus',
    prompt: 'What gives you the most satisfaction outside of standard gunfights?',
    options: [
      {
        label: 'Dropping tactical info gear, blocking lethal spam, and calling out streaks',
        description: 'Empowering teammates to win cleaner fights.',
        weights: { support: 4 },
      },
      {
        label: 'Capturing flags or breaking hills through smoke and grenade pressure',
        description: 'Clutching objective ticks under relentless pressure.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Landing a clean long-range overwatch pick across an open lane',
        description: 'Patience rewarded on distant crossings.',
        weights: { sniper: 4 },
      },
      {
        label: 'Mapping out efficient perk, armor, and upgrade spending routes',
        description: 'Squeezing maximum survival value out of every early round.',
        weights: { 'zombies-grinder': 4 },
      },
    ],
  },
  {
    id: 'q7_solo_vs_squad',
    prompt: 'When playing solo with random teammates, how do you adapt?',
    options: [
      {
        label: 'Watch what teammates ignore and quietly fill the open gap',
        description: 'Switching seamlessly between pacing, lane cover, or point pressure.',
        weights: { flex: 4 },
      },
      {
        label: 'Become the dedicated objective presence so points actually move',
        description: 'Stepping onto the hill or flag even when teammates chase kills outside.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Lock down the back-lane power spot so our team keeps good spawns',
        description: 'Stabilizing chaotic lobbies with disciplined positioning.',
        weights: { anchor: 4 },
      },
      {
        label: 'Hold an overwatch lane with patience and pick off reckless pushers',
        description: 'Staying composed at long range rather than feeding chaotic close brawls.',
        weights: { sniper: 4 },
      },
    ],
  },
  {
    id: 'q8_crisis_reaction',
    prompt: 'The clock is tight and the match is on the line — what is your immediate play?',
    options: [
      {
        label: 'Sprint straight through the front choke to catch defenders off balance',
        description: 'Fast entry timing to crack open space immediately.',
        weights: { rusher: 4 },
      },
      {
        label: 'Slide onto the hill or flag and fight tooth and nail for every second',
        description: 'Refusing to surrender contested objective territory.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Set up defensive utility, call pings, and keep teammates buffed with info',
        description: 'Maximizing squad survival and clarity in the final push.',
        weights: { support: 4 },
      },
      {
        label: 'Hold the critical spawn lane or long sightline to deny enemy rotators',
        description: 'Patience and positioning so the final seconds stay under control.',
        weights: { anchor: 2, sniper: 2 },
      },
    ],
  },
  {
    id: 'q9_ideal_highlight',
    prompt: 'Which highlight moment feels most like your signature Call of Duty match?',
    options: [
      {
        label: 'Holding a long lane with calm patience and shutting down crossers one by one',
        description: 'Precision distance control and patient timing.',
        weights: { sniper: 4 },
      },
      {
        label: 'Topping objective time while still dropping multi-kills right on the hill',
        description: 'Pure objective presence paired with fearless gunfights.',
        weights: { 'objective-slayer': 4 },
      },
      {
        label: 'Winning first contact in their spawn and clearing three corners in ten seconds',
        description: 'Relentless SMG pace and entry aggression.',
        weights: { rusher: 4 },
      },
      {
        label: 'Anchoring power spots and keeping spawns locked all match long',
        description: 'Steadfast lane discipline and smart trade positioning.',
        weights: { anchor: 4 },
      },
      {
        label: 'Enabling a squad comeback with streaks, tactical intel, and well-timed equipment',
        description: 'Making every teammate around you sharper and safer.',
        weights: { support: 4 },
      },
      {
        label: 'Adapting smoothly every round — entry one life, lane anchor the next',
        description: 'Total comfort filling whatever role wins the lobby.',
        weights: { flex: 4 },
      },
      {
        label: 'Completing a smooth high-round Zombies run with zero wasted upgrades',
        description: 'Calm survival pacing and crisp economy routing.',
        weights: { 'zombies-grinder': 4 },
      },
    ],
  },
];

export interface CodPlaystyleQuizScoredItem {
  archetype: CodPlaystyleArchetype;
  score: number;
}

export interface CodPlaystyleQuizResult {
  topArchetype: CodPlaystyleArchetype;
  runnerUp: CodPlaystyleArchetype;
  ranking: CodPlaystyleQuizScoredItem[];
  totalQuestionsAnswered: number;
}

export function scoreCodPlaystyleQuiz(answers: Record<string, number>): CodPlaystyleQuizResult {
  const totals: Record<CodPlaystyleArchetypeId, number> = {
    rusher: 0,
    anchor: 0,
    sniper: 0,
    'objective-slayer': 0,
    support: 0,
    flex: 0,
    'zombies-grinder': 0,
  };

  let totalQuestionsAnswered = 0;

  for (const question of COD_PLAYSTYLE_QUIZ_QUESTIONS) {
    const selectedIdx = answers[question.id];
    if (selectedIdx === undefined) continue;
    const option = question.options[selectedIdx];
    if (!option) continue;
    totalQuestionsAnswered += 1;
    for (const [k, v] of Object.entries(option.weights)) {
      const archId = k as CodPlaystyleArchetypeId;
      totals[archId] += v ?? 0;
    }
  }

  const ranking: CodPlaystyleQuizScoredItem[] = COD_QUIZ_ARCHETYPES.map((archetype) => ({
    archetype,
    score: totals[archetype.id],
  })).sort((a, b) => b.score - a.score);

  return {
    topArchetype: ranking[0].archetype,
    runnerUp: ranking[1].archetype,
    ranking,
    totalQuestionsAnswered,
  };
}
