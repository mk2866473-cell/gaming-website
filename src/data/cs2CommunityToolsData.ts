/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// === VERIFIED DATA §14 - WIN RATE, KDA & ADR ===
// Win rate = wins / games * 100.
// Wins in a row to reach target = ceil( (target * total - wins) / (1 - target) ), target as a fraction; 0 if already at/above target.
// KDA = (kills + assists) / deaths; deaths = 0 -> show kills + assists with a "perfect — no deaths" note.
// Kill participation = (kills + assists) / team kills * 100 (team kills user-entered, optional).
// Headshot % = headshot kills / kills * 100.
// ADR = total damage / rounds played (both user-entered).

export interface Cs2WinRateKdaInput {
  wins: number;
  games: number;
  targetWinRatePct: number;
  kills: number;
  assists: number;
  deaths: number;
  teamKills: number | null;
  headshotKills: number;
  totalDamage: number;
  roundsPlayed: number;
}

export interface Cs2WinRateKdaResult {
  wins: number;
  games: number;
  lossesOrDraws: number;
  winsExceedGames: boolean;
  currentWinRatePct: number | null;
  targetWinRatePct: number;
  winsInRowNeeded: number | null;
  streakNote: string | null;
  projectedWinsAfterStreak: number;
  projectedGamesAfterStreak: number;
  projectedWinRateAfterStreakPct: number | null;
  kills: number;
  assists: number;
  deaths: number;
  kdaValue: number;
  kdaFormatted: string;
  isPerfectKda: boolean;
  teamKills: number | null;
  killParticipationPct: number | null;
  kpExceedsTeamKills: boolean;
  headshotKills: number;
  headshotPct: number | null;
  headshotsExceedKills: boolean;
  totalDamage: number;
  roundsPlayed: number;
  adr: number | null;
}

export function calculateCs2WinRateAndKda(raw: Cs2WinRateKdaInput): Cs2WinRateKdaResult {
  const wins = Math.max(0, Math.floor(Number(raw.wins) || 0));
  const games = Math.max(0, Math.floor(Number(raw.games) || 0));
  const winsExceedGames = wins > games;
  const lossesOrDraws = Math.max(0, games - wins);
  const currentWinRatePct = games > 0 ? (wins / games) * 100 : null;

  const targetWinRatePct = Math.max(1, Math.min(100, Number(raw.targetWinRatePct) || 55));
  const targetFrac = targetWinRatePct / 100;

  let winsInRowNeeded: number | null = null;
  let streakNote: string | null = null;

  if (targetFrac >= 1) {
    if (games > 0 && wins >= games) {
      winsInRowNeeded = 0;
      streakNote = 'Already at 100% target';
    } else if (games === 0) {
      winsInRowNeeded = 1;
    } else {
      winsInRowNeeded = null;
      streakNote = '100% win rate cannot be reached once a loss or draw is recorded.';
    }
  } else if (games === 0) {
    winsInRowNeeded = 1;
  } else if (wins / games >= targetFrac) {
    winsInRowNeeded = 0;
    streakNote = 'Target already reached';
  } else {
    const rawNeeded = (targetFrac * games - wins) / (1 - targetFrac);
    winsInRowNeeded = Math.max(0, Math.ceil(Number(rawNeeded.toPrecision(12))));
  }

  const extraWins = winsInRowNeeded ?? 0;
  const projectedWinsAfterStreak = wins + extraWins;
  const projectedGamesAfterStreak = games + extraWins;
  const projectedWinRateAfterStreakPct =
    projectedGamesAfterStreak > 0
      ? (projectedWinsAfterStreak / projectedGamesAfterStreak) * 100
      : null;

  const kills = Math.max(0, Math.floor(Number(raw.kills) || 0));
  const assists = Math.max(0, Math.floor(Number(raw.assists) || 0));
  const deaths = Math.max(0, Math.floor(Number(raw.deaths) || 0));
  const teamKills =
    raw.teamKills !== null && raw.teamKills !== undefined && Number(raw.teamKills) > 0
      ? Math.floor(Number(raw.teamKills))
      : null;
  const headshotKills = Math.max(0, Math.floor(Number(raw.headshotKills) || 0));
  const totalDamage = Math.max(0, Number(raw.totalDamage) || 0);
  const roundsPlayed = Math.max(0, Math.floor(Number(raw.roundsPlayed) || 0));

  const isPerfectKda = deaths === 0;
  const kdaValue = isPerfectKda ? kills + assists : (kills + assists) / deaths;
  const kdaFormatted = isPerfectKda ? String(kills + assists) : kdaValue.toFixed(2);

  const killParticipationPct =
    teamKills !== null && teamKills > 0 ? ((kills + assists) / teamKills) * 100 : null;
  const kpExceedsTeamKills = teamKills !== null && teamKills > 0 && kills + assists > teamKills;

  const headshotPct = kills > 0 ? (headshotKills / kills) * 100 : null;
  const headshotsExceedKills = kills > 0 && headshotKills > kills;

  const adr = roundsPlayed > 0 ? totalDamage / roundsPlayed : null;

  return {
    wins,
    games,
    lossesOrDraws,
    winsExceedGames,
    currentWinRatePct,
    targetWinRatePct,
    winsInRowNeeded,
    streakNote,
    projectedWinsAfterStreak,
    projectedGamesAfterStreak,
    projectedWinRateAfterStreakPct,
    kills,
    assists,
    deaths,
    kdaValue,
    kdaFormatted,
    isPerfectKda,
    teamKills,
    killParticipationPct,
    kpExceedsTeamKills,
    headshotKills,
    headshotPct,
    headshotsExceedKills,
    totalDamage,
    roundsPlayed,
    adr,
  };
}

// === VERIFIED DATA §15 - MAP POOL ===
// Single labelled, editable config: Active Duty — Premier Season 5, Dec 2026 (since 8 Jul 2026)

export type Cs2MapGroup = 'active-duty' | 'custom-defusal';

export interface Cs2MapEntry {
  id: string;
  name: string;
  group: Cs2MapGroup;
}

export const CS2_MAP_POOL_CONFIG = {
  configLabel: 'Active Duty — Premier Season 5, Dec 2026',
  displayCopyLabel: 'Active Duty pool — Premier Season 5 (Dec 2026)',
  effectiveSince: '8 Jul 2026',
  activeDutyMaps: [
    { id: 'ancient', name: 'Ancient', group: 'active-duty' as const },
    { id: 'anubis', name: 'Anubis', group: 'active-duty' as const },
    { id: 'cache', name: 'Cache', group: 'active-duty' as const },
    { id: 'dust2', name: 'Dust II', group: 'active-duty' as const },
    { id: 'inferno', name: 'Inferno', group: 'active-duty' as const },
    { id: 'mirage', name: 'Mirage', group: 'active-duty' as const },
    { id: 'nuke', name: 'Nuke', group: 'active-duty' as const },
  ],
  customOfficialDefusalMaps: [
    { id: 'train', name: 'Train', group: 'custom-defusal' as const },
    { id: 'overpass', name: 'Overpass', group: 'custom-defusal' as const },
    { id: 'vertigo', name: 'Vertigo', group: 'custom-defusal' as const },
  ],
} as const;

export function drawRandomCs2Map(
  enabledMaps: ReadonlyArray<Cs2MapEntry>,
  seenMapIds: ReadonlyArray<string>,
  noRepeatMode: boolean,
  rng: () => number = Math.random
): {
  picked: Cs2MapEntry | null;
  nextSeenMapIds: string[];
  cycledReset: boolean;
} {
  if (enabledMaps.length === 0) {
    return { picked: null, nextSeenMapIds: [], cycledReset: false };
  }

  if (!noRepeatMode) {
    const idx = Math.min(enabledMaps.length - 1, Math.floor(rng() * enabledMaps.length));
    return {
      picked: enabledMaps[idx],
      nextSeenMapIds: [...seenMapIds],
      cycledReset: false,
    };
  }

  const enabledIds = new Set(enabledMaps.map((m) => m.id));
  const activeSeen = seenMapIds.filter((id) => enabledIds.has(id));
  const seenSet = new Set(activeSeen);
  let remaining = enabledMaps.filter((m) => !seenSet.has(m.id));
  let cycledReset = false;

  if (remaining.length === 0) {
    remaining = [...enabledMaps];
    cycledReset = true;
  }

  const idx = Math.min(remaining.length - 1, Math.floor(rng() * remaining.length));
  const picked = remaining[idx];
  const nextSeenMapIds = cycledReset ? [picked.id] : [...activeSeen, picked.id];

  return {
    picked,
    nextSeenMapIds,
    cycledReset,
  };
}

// === VERIFIED DATA §16 - ROLE QUIZ ARCHETYPES & NAME GENERATOR ===
// CS2 has no agents — the quiz scores playstyle archetypes only (no stats or meta claims).

export type Cs2RoleArchetypeId =
  | 'entry-fragger'
  | 'awper'
  | 'support-rifler'
  | 'lurker'
  | 'igl'
  | 'anchor';

export interface Cs2RoleArchetype {
  id: Cs2RoleArchetypeId;
  name: string;
  tagline: string;
  description: string;
}

export const CS2_ROLE_ARCHETYPES: ReadonlyArray<Cs2RoleArchetype> = [
  {
    id: 'entry-fragger',
    name: 'Entry Fragger',
    tagline: 'Opening Duels & First Contact',
    description:
      'Takes opening duels, takes first contact through choke points, and creates site space so teammates can flood in behind.',
  },
  {
    id: 'awper',
    name: 'AWPer',
    tagline: 'Scoped Picks & Long Angles',
    description:
      'Finds scoped opening picks, holds long sightlines on both halves, and forces opponents to spend utility before crossing.',
  },
  {
    id: 'support-rifler',
    name: 'Support Rifler',
    tagline: 'Utility, Flashes & Trades',
    description:
      'Sets teammates up with timed flashes and smokes, follows close behind the opener to trade kills cleanly, and keeps team spacing tight.',
  },
  {
    id: 'lurker',
    name: 'Lurker',
    tagline: 'Flanks, Information & Clutches',
    description:
      'Collects late-round map information away from the main pack, punishes greedy defender rotations on the flank, and closes out tense clutches.',
  },
  {
    id: 'igl',
    name: 'In-Game Leader',
    tagline: 'Strategies & Mid-Round Calling',
    description:
      'Calls round-opening setups, tracks enemy economy and tendencies, and directs decisive mid-round pivots under pressure.',
  },
  {
    id: 'anchor',
    name: 'Anchor',
    tagline: 'Site Discipline & Retake Survival',
    description:
      'Holds a bombsite steadily against heavy executes, delays pushes with defensive utility, and stays alive so the squad can play clean retakes.',
  },
];

export interface Cs2RoleQuizOption {
  label: string;
  description: string;
  weights: Partial<Record<Cs2RoleArchetypeId, number>>;
}

export interface Cs2RoleQuizQuestion {
  id: string;
  prompt: string;
  options: Cs2RoleQuizOption[];
}

export const CS2_ROLE_QUIZ_QUESTIONS: ReadonlyArray<Cs2RoleQuizQuestion> = [
  {
    id: 'q1_opening_round',
    prompt: 'When an execute starts, which job gives you the biggest rush?',
    options: [
      {
        label: 'Taking the opening duel and making first contact onto site',
        description: 'Lead the charge, break crosshairs, and claim space immediately.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: 'Locking onto a long sightline with the AWP for an early scoped pick',
        description: 'Punish aggressive peeks or lock down a corridor with one crisp shot.',
        weights: { awper: 4 },
      },
      {
        label: 'Throwing the pop-flash and trading the opener cleanly',
        description: 'Time utility behind your entry so no teammate dies unavenged.',
        weights: { 'support-rifler': 4 },
      },
      {
        label: 'Calling the tactical execute and timing the mid-round pivot',
        description: 'Read defender spacing and direct where the squad hits.',
        weights: { igl: 4 },
      },
    ],
  },
  {
    id: 'q2_primary_weapon',
    prompt: 'Which weapon and sightline rhythm feels most natural to you?',
    options: [
      {
        label: 'Scoped AWP angles — holding long corridors and resetting after a shot',
        description: 'Patience and precision on long-distance angles.',
        weights: { awper: 4 },
      },
      {
        label: 'Entry rifle play — wide swinging angles and winning raw opening duels',
        description: 'Confident first-contact sprays and tight burst movement.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: 'Disciplined site rifle — jiggling cover and delaying pushes for rotators',
        description: 'Staying alive at back-site until teammates arrive.',
        weights: { anchor: 4 },
      },
      {
        label: 'Silent rifle lurk — holding off-angles to catch rotating opponents off-guard',
        description: 'Listening for footsteps and timing quiet late flanks.',
        weights: { lurker: 4 },
      },
    ],
  },
  {
    id: 'q3_utility_style',
    prompt: 'How do you prefer spending your grenades in most rounds?',
    options: [
      {
        label: 'Lineups, deep smokes, and support flashes thrown for teammates first',
        description: 'Always prioritizing squad executes over solo utility.',
        weights: { 'support-rifler': 4, igl: 1 },
      },
      {
        label: 'Quick self-flash or smoke to clear an angle for my opening duel',
        description: 'Fast utility to force first contact before defenders set up.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: 'Molotovs and smokes layered sequentially to stall a five-player rush',
        description: 'Stretching clock and protecting my site without dying early.',
        weights: { anchor: 4 },
      },
      {
        label: 'Saving a smoke or flash to isolate duels and fake pressure on my scoped angle',
        description: 'Keeping escape cover after peeking with the AWP.',
        weights: { awper: 4 },
      },
    ],
  },
  {
    id: 'q4_ct_defense',
    prompt: 'On CT side, where are you happiest playing across halves?',
    options: [
      {
        label: 'Locking down the solo bombsite and staying alive for retakes',
        description: 'Thriving under pressure when attackers commit to my site.',
        weights: { anchor: 4 },
      },
      {
        label: 'Holding mid or long lanes with an AWP to control rotation info',
        description: 'Getting the first scoped pick and falling back safely.',
        weights: { awper: 4 },
      },
      {
        label: 'Making an aggressive early info peek or contest with a teammate',
        description: 'Challenging map space right away to take first contact.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: 'Playing rotator spot while coordinating stack timing and anti-eco reads',
        description: 'Tracking enemy tendencies and calling CT adjustments.',
        weights: { igl: 4, 'support-rifler': 1 },
      },
    ],
  },
  {
    id: 'q5_patience_flank',
    prompt: 'When the team groups outside a bombsite for 25 seconds, what are you doing?',
    options: [
      {
        label: 'Working the opposite side quietly to read rotations and find a flank',
        description: 'Feeding timing info and pinching defenders from behind.',
        weights: { lurker: 4 },
      },
      {
        label: 'Getting ready to sprint in first the instant flashes pop',
        description: 'Focused on entry pathing and taking the first duel.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: 'Holding the scoped anti-push angle so defenders cannot walk out',
        description: 'Locking down aggro CT peeks with the AWP.',
        weights: { awper: 4 },
      },
      {
        label: 'Tracking enemy utility spent and calling the exact moment to hit or fake',
        description: 'Organizing the round clock and execute sequence.',
        weights: { igl: 4 },
      },
    ],
  },
  {
    id: 'q6_comms_habit',
    prompt: 'What kind of voice communication comes most naturally to you mid-round?',
    options: [
      {
        label: 'Calling strats, adapting defaults, and reminding teammates of the buy plan',
        description: 'Keeping everyone aligned on the macro plan.',
        weights: { igl: 4 },
      },
      {
        label: 'Calling "flashing now — go" and immediately swinging to trade',
        description: 'Constant utility coordination with front-line riflers.',
        weights: { 'support-rifler': 4 },
      },
      {
        label: 'Reporting silent sound cues from across the map ("none B, rotating now")',
        description: 'Translating patient map control into clear team info.',
        weights: { lurker: 4 },
      },
      {
        label: 'Quick, punchy calls after taking the opening duel or holding a long AWP line',
        description: 'Focused comms on immediate contact ("one dead site", "AWP tagged").',
        weights: { 'entry-fragger': 2, awper: 2 },
      },
    ],
  },
  {
    id: 'q7_first_contact_vs_scoped',
    prompt: 'If a teammate asks whether you want first contact or the AWP next round, you pick:',
    options: [
      {
        label: 'First contact — drop me a flash and let me take the opening duel',
        description: 'Nothing beats breaking a site wide open.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: 'The AWP — let me hold the long angle and find our opening scoped pick',
        description: 'Confident anchoring key sightlines with high-impact scope shots.',
        weights: { awper: 4 },
      },
      {
        label: 'The bomb and full utility — I will set up trades and anchor the post-plant',
        description: 'Reliability, flashes, and clean refrag spacing.',
        weights: { 'support-rifler': 3, anchor: 2 },
      },
      {
        label: 'Lurk duty — I will cut off rotators and play for the late clutch',
        description: 'Patience and timing over rushed first-second brawls.',
        weights: { lurker: 4 },
      },
    ],
  },
  {
    id: 'q8_clutch_postplant',
    prompt: 'In a tense 1v2 or 2v2 late-round situation, what is your biggest strength?',
    options: [
      {
        label: 'Trigger discipline on a quiet flank and closing out the clutch calmly',
        description: 'Letting defenders walk past before isolating the final duel.',
        weights: { lurker: 4 },
      },
      {
        label: 'Playing site cover safely to stay alive and burn bomb or retake time',
        description: 'Avoiding unnecessary 50/50 swings until help or clock favors you.',
        weights: { anchor: 4 },
      },
      {
        label: 'Hitting crisp scoped flicks and repositioning after every AWP shot',
        description: 'Turning long post-plant angles into impossible retakes.',
        weights: { awper: 4 },
      },
      {
        label: 'Aggressively closing distance right after planting to take an early duel',
        description: 'Pressuring retakers before they can group up.',
        weights: { 'entry-fragger': 4 },
      },
    ],
  },
  {
    id: 'q9_match_mindset',
    prompt: 'Which sentence sounds most like your ideal role identity in Counter-Strike 2?',
    options: [
      {
        label: '"I love winning the opening duel and making first contact so the site opens up."',
        description: 'Fearless pace-setter for every site take.',
        weights: { 'entry-fragger': 4 },
      },
      {
        label: '"Give me an AWP on a long angle and watch the enemy cross freeze."',
        description: 'Precision scoped pick specialist.',
        weights: { awper: 4 },
      },
      {
        label: '"I get the most satisfaction from a clean pop-flash assist and instant trade."',
        description: 'Glue player keeping every execute structured.',
        weights: { 'support-rifler': 4 },
      },
      {
        label: '"Outthinking the opponent’s economy and calling the winning mid-round pivot."',
        description: 'Tactical conductor from round 1 to match point.',
        weights: { igl: 4 },
      },
      {
        label: '"Holding my bombsite solo against a full execute until teammates arrive."',
        description: 'Unshakeable defensive backbone.',
        weights: { anchor: 4 },
      },
      {
        label: '"Reading rotations quietly on the edge of the map and clutching late."',
        description: 'Calm flanker and closer.',
        weights: { lurker: 4 },
      },
    ],
  },
];

export interface Cs2RoleQuizScoredItem {
  archetype: Cs2RoleArchetype;
  score: number;
}

export interface Cs2RoleQuizResult {
  topRole: Cs2RoleArchetype;
  runnerUp: Cs2RoleArchetype;
  ranking: Cs2RoleQuizScoredItem[];
}

export function scoreCs2RoleQuiz(answers: Record<string, number>): Cs2RoleQuizResult {
  const totals: Record<Cs2RoleArchetypeId, number> = {
    'entry-fragger': 0,
    awper: 0,
    'support-rifler': 0,
    lurker: 0,
    igl: 0,
    anchor: 0,
  };

  for (const question of CS2_ROLE_QUIZ_QUESTIONS) {
    const selectedIdx = answers[question.id];
    if (selectedIdx === undefined) continue;
    const option = question.options[selectedIdx];
    if (!option) continue;
    for (const [k, v] of Object.entries(option.weights)) {
      const archId = k as Cs2RoleArchetypeId;
      totals[archId] += v ?? 0;
    }
  }

  const ranking: Cs2RoleQuizScoredItem[] = CS2_ROLE_ARCHETYPES.map((archetype) => ({
    archetype,
    score: totals[archetype.id],
  })).sort((a, b) => b.score - a.score);

  return {
    topRole: ranking[0].archetype,
    runnerUp: ranking[1].archetype,
    ranking,
  };
}

// === VERIFIED DATA §16 - CS2 NAME GENERATOR ===
// Style word lists only, plain character counts, zero official name-limit claims.

export type Cs2NameStyleId = 'clean' | 'edgy' | 'funny' | 'pro-style' | 'one-word';

export interface Cs2NameStyleMeta {
  id: Cs2NameStyleId;
  label: string;
  description: string;
}

export const CS2_NAME_STYLES: ReadonlyArray<Cs2NameStyleMeta> = [
  {
    id: 'clean',
    label: 'Clean',
    description: 'Sharp, readable CS2 handles built around clean callouts and crisp phrasing.',
  },
  {
    id: 'edgy',
    label: 'Edgy',
    description: 'Dark, high-contrast tactical handles with stark nocturnal and steel imagery.',
  },
  {
    id: 'funny',
    label: 'Funny',
    description: 'Lighthearted eco-round jokes, flashbang accidents, and matchmaking puns.',
  },
  {
    id: 'pro-style',
    label: 'Pro-style',
    description: 'Minimalist lowercase and short-syllable competitive handle ideas (generic words only).',
  },
  {
    id: 'one-word',
    label: 'One-word',
    description: 'Compact single-word aliases with clean tournament scoreboard rhythm.',
  },
];

const CS2_STYLE_WORD_BANKS: Record<
  Cs2NameStyleId,
  { prefixes: string[]; roots: string[]; singles: string[] }
> = {
  clean: {
    prefixes: ['True', 'Clear', 'Crisp', 'Apex', 'Sharp', 'Calm', 'Steel', 'Line', 'Pure', 'Steady'],
    roots: ['Aim', 'Peek', 'Cross', 'Hold', 'Tap', 'Scope', 'Angle', 'Trade', 'Burst', 'Mark'],
    singles: ['CrispTap', 'CalmScope', 'CleanTrade', 'PureAngle', 'SteadyPeek', 'LineHold', 'SharpBurst', 'TrueCross'],
  },
  edgy: {
    prefixes: ['Grim', 'Dusk', 'Ash', 'Hollow', 'Bleak', 'Vexed', 'Iron', 'Night', 'Cinder', 'Cold'],
    roots: ['Trigger', 'Veil', 'Fang', 'Recoil', 'Shade', 'Reaper', 'Thorn', 'Wraith', 'Viper', 'Spite'],
    singles: ['ColdTrigger', 'AshRecoil', 'NightPeek', 'GrimScope', 'HollowClutch', 'IronShade', 'DuskTap', 'BleakBurst'],
  },
  funny: {
    prefixes: ['Eco', 'FullBlind', 'NoKit', 'Silver', 'Panic', 'Whiff', 'Save', 'Decoy', 'Flash', 'Late'],
    roots: ['Rusher', 'Sprayer', 'BHopper', 'Nade', 'Camper', 'Tax', 'Bot', 'Defuser', 'Check', 'Misfire'],
    singles: ['EcoWarrior', 'FullBlindPeek', 'NoKitHero', 'DecoyMain', 'SaveMyAwp', 'PanicSpray', 'WhiffMaster', 'TeamFlasher'],
  },
  'pro-style': {
    prefixes: ['ky', 'ven', 'rax', 'zen', 'nox', 'kor', 'tal', 'sol', 'vyn', 'rex'],
    roots: ['o', 'ez', 'ix', 'en', 'ak', 'zz', 'yr', 'on', 'ek', 'x'],
    singles: ['kyroz', 'venix', 'raxel', 'zenvy', 'noxen', 'korak', 'talonx', 'solyr', 'vynce', 'rexon', 'moryn', 'jexen'],
  },
  'one-word': {
    prefixes: ['Kova', 'Talin', 'Soren', 'Valen', 'Bram', 'Kestrel', 'Drav', 'Calyx', 'Nori', 'Riven'],
    roots: ['ix', 'en', 'os', 'ar', 'ek', 'is', 'on', 'yn', 'or', 'us'],
    singles: ['Strafex', 'Headtap', 'Fragger', 'Wallbang', 'Crosshair', 'Clutchon', 'Noscope', 'Retaken', 'Lurkor', 'Flicker', 'Flasher', 'Anglex'],
  },
};

export interface GeneratedCs2NameItem {
  name: string;
  charCount: number;
  style: Cs2NameStyleId;
}

function sanitizeCs2Keyword(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, '').trim();
}

export function generateCs2Names(options: {
  style: Cs2NameStyleId;
  keyword?: string;
  count?: number;
  rng?: () => number;
}): GeneratedCs2NameItem[] {
  const { style, keyword = '', count = 12, rng = Math.random } = options;
  const bank = CS2_STYLE_WORD_BANKS[style];
  const cleanKw = sanitizeCs2Keyword(keyword);
  const candidates = new Set<string>();

  if (cleanKw.length > 0) {
    const capKw = cleanKw.charAt(0).toUpperCase() + cleanKw.slice(1);
    const lowKw = cleanKw.toLowerCase();

    for (const p of bank.prefixes) {
      if (style === 'pro-style') {
        candidates.add(`${lowKw}${p}`);
        candidates.add(`${p}${lowKw}`);
      } else if (style === 'one-word') {
        candidates.add(`${capKw}${p.slice(0, 3).toLowerCase()}`);
      } else {
        candidates.add(`${p}${capKw}`);
        candidates.add(`${capKw}${p}`);
      }
    }

    for (const r of bank.roots) {
      if (style === 'pro-style') {
        candidates.add(`${lowKw}${r}`);
      } else {
        candidates.add(`${capKw}${r}`);
      }
    }
  }

  for (const s of bank.singles) {
    candidates.add(s);
  }

  for (const p of bank.prefixes) {
    for (const r of bank.roots) {
      if (style === 'one-word' || style === 'pro-style') {
        candidates.add(`${p}${r}`);
      } else {
        candidates.add(`${p}${r}`);
        candidates.add(`${p}_${r}`);
      }
    }
  }

  const pool = Array.from(candidates);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.max(1, count)).map((name) => ({
    name,
    charCount: name.length,
    style,
  }));
}
