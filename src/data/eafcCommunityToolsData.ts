/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// TOOL A — EA FC NAME GENERATOR (FUT CLUB NAMES & PLAYER NICKNAMES / GAMERTAGS)
// 5 Styles: Classic FC, Street, Funny, Sweaty/Pro, One-word
// Plain character counts only — zero claims about official in-game name-length limits.
// ============================================================================

export type EafcNameStyleId =
  | 'classic-fc'
  | 'street'
  | 'funny'
  | 'sweaty-pro'
  | 'one-word';

export type EafcNameTargetMode = 'club' | 'gamertag';

export interface EafcNameStyleMeta {
  id: EafcNameStyleId;
  label: string;
  description: string;
}

export const EAFC_NAME_STYLES: ReadonlyArray<EafcNameStyleMeta> = [
  {
    id: 'classic-fc',
    label: 'Classic FC',
    description: 'Traditional football club prefixes, heritage suffixes, and matchday titles.',
  },
  {
    id: 'street',
    label: 'Street',
    description: 'Urban cage-football tags, asphalt flair, and small-sided rhythm.',
  },
  {
    id: 'funny',
    label: 'Funny',
    description: 'Lighthearted weekend-league humor, offside jokes, and crossbar pain.',
  },
  {
    id: 'sweaty-pro',
    label: 'Sweaty / Pro',
    description: 'Crisp competitive clan-style handles and focused esports club tags.',
  },
  {
    id: 'one-word',
    label: 'One-word',
    description: 'Clean single-word club identities and short punchy gamertags.',
  },
];

interface EafcWordBank {
  clubPrefixes: string[];
  clubRoots: string[];
  clubSingles: string[];
  tagPrefixes: string[];
  tagRoots: string[];
  tagSingles: string[];
}

const EAFC_NAME_WORD_BANKS: Record<EafcNameStyleId, EafcWordBank> = {
  'classic-fc': {
    clubPrefixes: ['Real', 'Athletic', 'Sporting', 'Inter', 'Dynamo', 'Racing', 'Union', 'United', 'Olympique', 'Victoria'],
    clubRoots: ['City FC', 'Rovers', 'Wanderers', 'Albion', 'Town FC', 'Athletic', 'County FC', 'Harriers', 'Thistle', 'Villa'],
    clubSingles: [
      'Victoria Albion',
      'Northgate Rovers',
      'Harbor United FC',
      'Crown Wanderers',
      'Westbridge FC',
      'Eastvale Athletic',
      'Kingsway City FC',
      'Beacon Sporting',
      'Ironworks FC',
      'Stonebridge Town',
    ],
    tagPrefixes: ['Pitch', 'Match', 'Club', 'Boot', 'Crown', 'Kit', 'Cup', 'League', 'Goal', 'Halfway'],
    tagRoots: ['Captain', 'Skipper', 'Eleven', 'Derby', 'Header', 'Volley', 'Touch', 'Keeper', 'Striker', 'Winger'],
    tagSingles: [
      'PitchCaptain',
      'MatchdayXI',
      'DerbySkipper',
      'CrownEleven',
      'HalfwayVolley',
      'HeaderCoach',
      'ClubKeeper',
      'CupWinnerXI',
      'GoalpostPro',
      'BootroomBoss',
    ],
  },
  street: {
    clubPrefixes: ['Cage', 'Asphalt', 'Concrete', 'Alley', 'Nutmeg', 'Neon', 'Urban', 'Floodlight', 'Rooftop', 'Metro'],
    clubRoots: ['Ballers', 'Crew', 'Kings', 'Collective', 'Squad', 'Runners', 'Steppers', 'Footwork', 'Fives', 'Street FC'],
    clubSingles: [
      'Asphalt Fives',
      'Floodlight Crew',
      'Rooftop Ballers',
      'Cage Footwork FC',
      'Concrete Kings',
      'Metro Steppers',
      'Nutmeg Alley FC',
      'Neon Pitch Crew',
      'Curbside Collective',
      'Midnight Fives',
    ],
    tagPrefixes: ['Cage', 'Panna', 'Street', 'Step', 'Neon', 'Side', 'Curb', 'Flick', 'Alley', 'Heel'],
    tagRoots: ['Nutmeg', 'Tekker', 'Vibe', 'Dribble', 'Bounce', 'Shift', 'Flow', 'Tap', 'Touch', 'Move'],
    tagSingles: [
      'PannaFlow',
      'CageTekker',
      'AsphaltTouch',
      'SideStepVibe',
      'AlleyNutmeg',
      'RooftopFlick',
      'FloodlightMove',
      'CurbDribbler',
      'HeelFlickXI',
      'MetroBounce',
    ],
  },
  funny: {
    clubPrefixes: ['Zero Chem', 'Extra Time', 'No Contracts', 'Crossbar', 'Lag Spike', 'Red Card', 'Park The Bus', 'Own Goal', 'Benchwarmer', 'Offside'],
    clubRoots: ['Merchants', 'Enjoyers', 'United', 'Anonymous', 'Survivors', 'FC', 'Trapped FC', 'All-Stars', 'Club', 'Wanderers'],
    clubSingles: [
      'Zero Chem Merchants',
      'Post and Out FC',
      'Ninety Min Sweat',
      'Offside Trap Victims',
      'Own Goal Specialists',
      'Red Card Magnet FC',
      'Extra Time Survivors',
      'Parked Bus Athletic',
      'Crossbar Challenge FC',
      'Benchwarmer United',
    ],
    tagPrefixes: ['NoChem', 'Lagging', 'Offside', 'SlideTackle', 'PostHit', 'Bench', 'Keeper', 'PassPls', 'Sweaty', 'Panic'],
    tagRoots: ['Tax', 'Collector', 'Merchant', 'Victim', 'Enjoyer', 'Spanner', 'Runner', 'Tourist', 'Magnet', 'Expert'],
    tagSingles: [
      'PassPleaseBro',
      'OffsideAgain',
      'SlideTackleTax',
      'PostHitMerchant',
      'ZeroChemEnjoyer',
      'LagSpikeSurvivor',
      'SweatyGoalTourist',
      'OwnGoalMagnet',
      'BenchwarmerPro',
      'PanicClearance',
    ],
  },
  'sweaty-pro': {
    clubPrefixes: ['Apex', 'Pulse', 'Zenith', 'Nexus', 'Kinetix', 'Vortex', 'Valiant', 'Astra', 'Prime', 'Titan'],
    clubRoots: ['Esports', 'Gaming', 'Pro FC', 'XI', 'Division', 'Elite FC', 'Syndicate', 'Labs', 'Tactical', 'Squad'],
    clubSingles: [
      'Apex Division FC',
      'Pulse Tactical XI',
      'Zenith Pro FC',
      'Nexus Syndicate',
      'Vortex Elite FC',
      'Astra Labs XI',
      'Prime Tempo FC',
      'Kinetix Squad',
      'Titan Press XI',
      'Valiant Core FC',
    ],
    tagPrefixes: ['Apex', 'Zenith', 'Tempo', 'Clutch', 'Precision', 'Press', 'MetaZero', 'Tactix', 'Zero', 'Velo'],
    tagRoots: ['XI', 'Edge', 'Finisher', 'Lock', 'Trigger', 'Switch', 'Pivot', 'Zone', 'Prime', 'Strike'],
    tagSingles: [
      'TempoTrigger',
      'ApexFinisher',
      'ZenithPivot',
      'PrecisionXI',
      'ClutchTiming',
      'TactixLock',
      'VeloSwitch',
      'PrimeTrigger',
      'PressSync',
      'ZoneControlXI',
    ],
  },
  'one-word': {
    clubPrefixes: ['Valen', 'Kiro', 'Solis', 'Brava', 'Toro', 'Norte', 'Celta', 'Orin', 'Vexa', 'Maren'],
    clubRoots: ['a', 'o', 'ia', 'is', 'os', 'en', 'or', 'um', 'ar', 'ex'],
    clubSingles: [
      'Valoria',
      'Nordica',
      'Kirova',
      'Solaria',
      'Bravura',
      'TorinoX',
      'Celtica',
      'Orinoco',
      'Vexen',
      'Marena',
      'Zeloria',
      'Korinth',
      'Brampton',
      'Astoria',
      'Velox',
      'Lyria',
    ],
    tagPrefixes: ['Vex', 'Kiro', 'Roan', 'Zane', 'Lux', 'Kova', 'Nyx', 'Soren', 'Jett', 'Cael'],
    tagRoots: ['ix', 'en', 'on', 'ar', 'is', 'os', 'yn', 'or', 'el', 'ak'],
    tagSingles: [
      'Vexen',
      'Kirox',
      'Roan',
      'Zanex',
      'Luxon',
      'Kova',
      'Nyxen',
      'Soren',
      'Jettar',
      'Caelis',
      'Bramor',
      'Torin',
      'Valen',
      'Orin',
      'Maren',
      'Solen',
    ],
  },
};

export interface GeneratedEafcNameItem {
  name: string;
  charCount: number;
  style: EafcNameStyleId;
  mode: EafcNameTargetMode;
}

function sanitizeKeyword(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9 ]/g, '').trim();
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateEafcNames(options: {
  style: EafcNameStyleId;
  mode: EafcNameTargetMode;
  keyword?: string;
  count?: number;
  previousBatch?: string[];
  rng?: () => number;
}): GeneratedEafcNameItem[] {
  const {
    style,
    mode,
    keyword = '',
    count = 12,
    previousBatch = [],
    rng = Math.random,
  } = options;

  const bank = EAFC_NAME_WORD_BANKS[style];
  const cleanKw = sanitizeKeyword(keyword);
  const compactKw = cleanKw.replace(/\s+/g, '');
  const capKw =
    compactKw.length > 0
      ? compactKw.charAt(0).toUpperCase() + compactKw.slice(1)
      : '';

  const candidates = new Set<string>();

  if (mode === 'club') {
    if (capKw.length > 0) {
      if (style === 'one-word') {
        for (const suf of bank.clubRoots) {
          candidates.add(`${capKw}${suf}`);
        }
        for (const pre of bank.clubPrefixes) {
          candidates.add(`${pre}${capKw.toLowerCase()}`);
        }
      } else {
        for (const prefix of bank.clubPrefixes) {
          candidates.add(`${prefix} ${capKw}`);
        }
        for (const root of bank.clubRoots) {
          candidates.add(`${capKw} ${root}`);
        }
      }
    }

    for (const s of bank.clubSingles) {
      candidates.add(s);
    }

    for (const p of bank.clubPrefixes) {
      for (const r of bank.clubRoots) {
        if (style === 'one-word') {
          candidates.add(`${p}${r}`);
        } else {
          candidates.add(`${p} ${r}`);
        }
      }
    }
  } else {
    if (capKw.length > 0) {
      if (style === 'one-word') {
        for (const suf of bank.tagRoots) {
          candidates.add(`${capKw}${suf}`);
        }
        for (const pre of bank.tagPrefixes) {
          candidates.add(`${pre}${capKw.toLowerCase().slice(0, 4)}`);
        }
      } else {
        for (const prefix of bank.tagPrefixes) {
          candidates.add(`${prefix}${capKw}`);
          candidates.add(`${capKw}${prefix}`);
        }
        for (const root of bank.tagRoots) {
          candidates.add(`${capKw}${root}`);
        }
      }
    }

    for (const s of bank.tagSingles) {
      candidates.add(s);
    }

    for (const p of bank.tagPrefixes) {
      for (const r of bank.tagRoots) {
        candidates.add(`${p}${r}`);
      }
    }
  }

  const allValid = Array.from(candidates).filter((n) => n.trim().length > 0);
  const prevSet = new Set(previousBatch);
  const freshPool = shuffleWithRng(
    allValid.filter((n) => !prevSet.has(n)),
    rng
  );
  const fallbackPool = shuffleWithRng(
    allValid.filter((n) => prevSet.has(n)),
    rng
  );

  const desiredCount = Math.max(1, count);
  return [...freshPool, ...fallbackPool].slice(0, desiredCount).map((name) => ({
    name,
    charCount: name.length,
    style,
    mode,
  }));
}

// ============================================================================
// TOOL B — "WHAT'S YOUR EA FC PLAYSTYLE?" QUIZ
// 9 Questions -> Scored cleanly to 1 of 6 archetypes:
// High Presser, Possession Controller, Counter-Attacker,
// Wing Raider, Defensive Anchor, Skill Showman.
// Archetype descriptions only (NO stats, NO meta, NO "best formation" claims).
// ============================================================================

export type EafcArchetypeId =
  | 'high-presser'
  | 'possession-controller'
  | 'counter-attacker'
  | 'wing-raider'
  | 'defensive-anchor'
  | 'skill-showman';

export interface EafcArchetypeMeta {
  id: EafcArchetypeId;
  name: string;
  tagline: string;
  description: string;
}

export const EAFC_QUIZ_ARCHETYPES: ReadonlyArray<EafcArchetypeMeta> = [
  {
    id: 'high-presser',
    name: 'High Presser',
    tagline: 'Relentless off-ball energy in the opponent’s half',
    description:
      'You push forward immediately after losing the ball, cut off short passing lanes high up the pitch, and turn rushed clearances into quick scoring chances.',
  },
  {
    id: 'possession-controller',
    name: 'Possession Controller',
    tagline: 'Patient triangles, calm tempo, and ball retention',
    description:
      'You dictate the pace through short triangles, recycle backward when space closes, and probe calmly until a clean central gap opens.',
  },
  {
    id: 'counter-attacker',
    name: 'Counter-Attacker',
    tagline: 'Compact shape followed by vertical breaks',
    description:
      'You stay patient in your own half to draw opponents forward, win possession cleanly, and spring vertical passes into open grass behind their line.',
  },
  {
    id: 'wing-raider',
    name: 'Wing Raider',
    tagline: 'Touchline stretches, overlaps, and cutbacks',
    description:
      'You pull defenders wide toward the touchline, combine with overlapping runs down the flanks, and feed cutbacks or early deliveries across the box.',
  },
  {
    id: 'defensive-anchor',
    name: 'Defensive Anchor',
    tagline: 'Disciplined spacing, lane coverage, and clean sheets',
    description:
      'You guard central zones first, track danger runners early rather than lunging, and force opponents into low-percentage shots from outside.',
  },
  {
    id: 'skill-showman',
    name: 'Skill Showman',
    tagline: 'Expressive 1v1 dribbling and chained skill moves',
    description:
      'You attack defenders head-on with rapid right-stick combos, fake shots, and tight turns to create separation inside crowded penalty-box spaces.',
  },
];

export interface EafcQuizOption {
  label: string;
  description: string;
  weights: Partial<Record<EafcArchetypeId, number>>;
}

export interface EafcQuizQuestion {
  id: string;
  prompt: string;
  options: EafcQuizOption[];
}

export const EAFC_PLAYSTYLE_QUIZ_QUESTIONS: ReadonlyArray<EafcQuizQuestion> = [
  {
    id: 'q1-turnover-reaction',
    prompt: 'The moment you lose the ball in the final third, what is your instinct?',
    options: [
      {
        label: 'Sprint straight at the ball carrier to trap them',
        description: 'Step up immediately and suffocate their first outlet pass.',
        weights: { 'high-presser': 3, 'counter-attacker': 1 },
      },
      {
        label: 'Drop into a disciplined block behind the ball',
        description: 'Protect the middle and deny easy central lanes first.',
        weights: { 'defensive-anchor': 3, 'counter-attacker': 1 },
      },
      {
        label: 'Recover quickly into shape so you can counter on turnover',
        description: 'Sit compact and wait for the forward pass trigger.',
        weights: { 'counter-attacker': 3, 'defensive-anchor': 1 },
      },
      {
        label: 'Win it cleanly and slow things down right away',
        description: 'Settle the rhythm with safe sideways passes to regain control.',
        weights: { 'possession-controller': 3 },
      },
    ],
  },
  {
    id: 'q2-buildup-tempo',
    prompt: 'How do you prefer to bring the ball out from your own half?',
    options: [
      {
        label: 'Short triangles through midfield until openings appear',
        description: 'Stay patient on the ball with high pass accuracy and steady tempo.',
        weights: { 'possession-controller': 3, 'defensive-anchor': 1 },
      },
      {
        label: 'Quick first-time passes straight into space ahead',
        description: 'Advance upfield in two or three direct passes.',
        weights: { 'counter-attacker': 3, 'high-presser': 1 },
      },
      {
        label: 'Switch play early out to your touchline runners',
        description: 'Attack wide areas before shifting inside near the box.',
        weights: { 'wing-raider': 3 },
      },
      {
        label: 'Beat the first marker with a dribble or skill move',
        description: 'Use tight footwork to break the opening line yourself.',
        weights: { 'skill-showman': 3, 'wing-raider': 1 },
      },
    ],
  },
  {
    id: 'q3-chance-creation',
    prompt: 'Inside the attacking third, how do most of your chances begin?',
    options: [
      {
        label: 'Down the flanks with overlaps and cutbacks',
        description: 'Stretch the backline wide and square it across the box.',
        weights: { 'wing-raider': 3 },
      },
      {
        label: 'Chaining skill moves to beat defenders 1v1',
        description: 'Create shooting windows with directional feints and elasticos.',
        weights: { 'skill-showman': 3 },
      },
      {
        label: 'Working patient short passes around the arc',
        description: 'Move the defense side to side until a central gap opens.',
        weights: { 'possession-controller': 3 },
      },
      {
        label: 'Stealing the ball high up and scoring in three seconds',
        description: 'Turn forced defensive errors into instant clear chances.',
        weights: { 'high-presser': 3 },
      },
    ],
  },
  {
    id: 'q4-skill-moves-usage',
    prompt: 'How often do you reach for right-stick skill moves in a match?',
    options: [
      {
        label: 'Constantly — chaining moves is my favorite part of attacking',
        description: 'Every 1v1 duel is an excuse for stepovers, spins, and flair.',
        weights: { 'skill-showman': 3 },
      },
      {
        label: 'Mostly on the touchline to beat my fullback cleanly',
        description: 'A quick move wide opens up the lane to square or cross.',
        weights: { 'wing-raider': 2, 'skill-showman': 1 },
      },
      {
        label: 'Rarely — a clean pass beats two defenders faster',
        description: 'Quick one-twos and crisp body orientation move the ball safely.',
        weights: { 'possession-controller': 3, 'defensive-anchor': 1 },
      },
      {
        label: 'Only simple bursts to accelerate into open breakaway space',
        description: 'Direct speed into gaps beats intricate dribbling for me.',
        weights: { 'counter-attacker': 3 },
      },
    ],
  },
  {
    id: 'q5-defending-style',
    prompt: 'When an opponent approaches your penalty box, how do you defend?',
    options: [
      {
        label: 'Track central runs manually and stay patient without diving in',
        description: 'Hold structure and protect every dangerous central channel.',
        weights: { 'defensive-anchor': 3 },
      },
      {
        label: 'Step out aggressively to win the ball before they settle',
        description: 'Trust fast manual switches and proactive pressure.',
        weights: { 'high-presser': 3 },
      },
      {
        label: 'Shepherd them wide and spring a break once intercepted',
        description: 'Invite low-threat touches wide, then launch forward.',
        weights: { 'counter-attacker': 2, 'defensive-anchor': 1 },
      },
      {
        label: 'Regain possession cleanly and pass out of danger under pressure',
        description: 'Stay calm in your own box and keep the ball instead of hoofing it.',
        weights: { 'possession-controller': 3 },
      },
    ],
  },
  {
    id: 'q6-wide-vs-central',
    prompt: 'Where do you feel most dangerous when progressing up the pitch?',
    options: [
      {
        label: 'Hugged against either touchline where 1v1 space lives',
        description: 'Isolate defenders wide and attack the byline relentlessly.',
        weights: { 'wing-raider': 3, 'skill-showman': 1 },
      },
      {
        label: 'Dominating the center circle with endless passing angles',
        description: 'Control central midfield so the whole match runs through you.',
        weights: { 'possession-controller': 3 },
      },
      {
        label: 'In transition channels behind a pushed-up backline',
        description: 'Sprint directly into the big pockets left after turnovers.',
        weights: { 'counter-attacker': 3 },
      },
      {
        label: 'Right at the edge of the opponent’s box isolating defenders',
        description: 'Dance past tight markers with sharp turns and flicks.',
        weights: { 'skill-showman': 3 },
      },
    ],
  },
  {
    id: 'q7-protecting-lead',
    prompt: 'You take a 1-goal lead late in the match. How do you close it out?',
    options: [
      {
        label: 'Keep the ball calmly with patient, low-risk passes',
        description: 'Deny the opponent touches through crisp possession control.',
        weights: { 'possession-controller': 3 },
      },
      {
        label: 'Tighten defensive spacing and protect the box at all costs',
        description: 'Prioritize clean structure, blocks, and zero gaps.',
        weights: { 'defensive-anchor': 3 },
      },
      {
        label: 'Keep pressing high so they can never build momentum',
        description: 'Pin them near their own corner flag rather than sitting deep.',
        weights: { 'high-presser': 3 },
      },
      {
        label: 'Wait for them to overcommit and seal it on the break',
        description: 'Hit the dagger goal in open transition space.',
        weights: { 'counter-attacker': 3 },
      },
    ],
  },
  {
    id: 'q8-deadlock-breaker',
    prompt: 'Your opponent is defending deep and compact. How do you unlock them?',
    options: [
      {
        label: 'Pull out signature skill combos to create chaos in tight space',
        description: 'Force defenders to commit with flashy feints inside the box.',
        weights: { 'skill-showman': 3 },
      },
      {
        label: 'Circulate side to side patiently until a passing lane cracks',
        description: 'Probe every corridor without forcing low-odds passes.',
        weights: { 'possession-controller': 3 },
      },
      {
        label: 'Whip crosses or drive past the fullback along the flanks',
        description: 'Go around a crowded middle by attacking both wings.',
        weights: { 'wing-raider': 3 },
      },
      {
        label: 'Swarm their outlet passes the instant they clear it',
        description: 'Keep waves of pressure pinning them inside their third.',
        weights: { 'high-presser': 3 },
      },
    ],
  },
  {
    id: 'q9-match-identity',
    prompt: 'Which match stat or highlight makes you happiest after full-time?',
    options: [
      {
        label: 'High possession share and effortless passing rhythm',
        description: 'Controlling the tempo from kickoff to the final whistle.',
        weights: { 'possession-controller': 3 },
      },
      {
        label: 'Clean sheet and almost zero big chances conceded',
        description: 'Out-reading attacks before a shot is ever taken.',
        weights: { 'defensive-anchor': 3 },
      },
      {
        label: 'Highlight-reel goals from creative 1v1 skill moves',
        description: 'Leaving markers frozen with bold stick work.',
        weights: { 'skill-showman': 3 },
      },
      {
        label: 'Winning the ball high and scoring rapid wide/transition goals',
        description: 'High intensity off the ball and electric speed down the flanks.',
        weights: { 'high-presser': 2, 'wing-raider': 2, 'counter-attacker': 1 },
      },
    ],
  },
];

export interface EafcPlaystyleQuizResult {
  topArchetype: EafcArchetypeMeta;
  runnerUp: EafcArchetypeMeta;
  scores: Record<EafcArchetypeId, number>;
}

export function scoreEafcPlaystyleQuiz(
  answers: Record<string, number>
): EafcPlaystyleQuizResult {
  const scores: Record<EafcArchetypeId, number> = {
    'high-presser': 0,
    'possession-controller': 0,
    'counter-attacker': 0,
    'wing-raider': 0,
    'defensive-anchor': 0,
    'skill-showman': 0,
  };

  for (const question of EAFC_PLAYSTYLE_QUIZ_QUESTIONS) {
    const pickedIdx = answers[question.id];
    if (pickedIdx === undefined || pickedIdx < 0 || pickedIdx >= question.options.length) {
      continue;
    }
    const chosen = question.options[pickedIdx];
    for (const [archId, weight] of Object.entries(chosen.weights)) {
      const key = archId as EafcArchetypeId;
      if (typeof weight === 'number') {
        scores[key] += weight;
      }
    }
  }

  const ranked = [...EAFC_QUIZ_ARCHETYPES].sort(
    (a, b) => scores[b.id] - scores[a.id]
  );

  return {
    topArchetype: ranked[0],
    runnerUp: ranked[1],
    scores,
  };
}
