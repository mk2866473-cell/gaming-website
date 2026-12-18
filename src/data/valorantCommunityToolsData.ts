/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ---------------------------------------------------------------------------
// §15 Shared Agent Roster (Names + Roles ONLY — zero stats/abilities/prices)
// ---------------------------------------------------------------------------

export type ValorantAgentRole = 'Duelist' | 'Initiator' | 'Controller' | 'Sentinel';

export interface ValorantAgentIdentity {
  id: string;
  name: string;
  role: ValorantAgentRole;
  starterFree: boolean;
}

export const VALORANT_AGENT_ROLES: ReadonlyArray<ValorantAgentRole> = [
  'Duelist',
  'Initiator',
  'Controller',
  'Sentinel',
];

export const VALORANT_AGENTS_ROSTER: ReadonlyArray<ValorantAgentIdentity> = [
  // Duelist (9)
  { id: 'phoenix', name: 'Phoenix', role: 'Duelist', starterFree: true },
  { id: 'jett', name: 'Jett', role: 'Duelist', starterFree: true },
  { id: 'reyna', name: 'Reyna', role: 'Duelist', starterFree: false },
  { id: 'raze', name: 'Raze', role: 'Duelist', starterFree: false },
  { id: 'yoru', name: 'Yoru', role: 'Duelist', starterFree: false },
  { id: 'neon', name: 'Neon', role: 'Duelist', starterFree: false },
  { id: 'iso', name: 'Iso', role: 'Duelist', starterFree: false },
  { id: 'waylay', name: 'Waylay', role: 'Duelist', starterFree: false },
  { id: 'hush', name: 'Hush', role: 'Duelist', starterFree: false },

  // Initiator (7)
  { id: 'sova', name: 'Sova', role: 'Initiator', starterFree: true },
  { id: 'breach', name: 'Breach', role: 'Initiator', starterFree: false },
  { id: 'skye', name: 'Skye', role: 'Initiator', starterFree: false },
  { id: 'kayo', name: 'KAY/O', role: 'Initiator', starterFree: false },
  { id: 'fade', name: 'Fade', role: 'Initiator', starterFree: false },
  { id: 'gekko', name: 'Gekko', role: 'Initiator', starterFree: false },
  { id: 'tejo', name: 'Tejo', role: 'Initiator', starterFree: false },

  // Controller (7)
  { id: 'brimstone', name: 'Brimstone', role: 'Controller', starterFree: true },
  { id: 'viper', name: 'Viper', role: 'Controller', starterFree: false },
  { id: 'omen', name: 'Omen', role: 'Controller', starterFree: false },
  { id: 'astra', name: 'Astra', role: 'Controller', starterFree: false },
  { id: 'harbor', name: 'Harbor', role: 'Controller', starterFree: false },
  { id: 'clove', name: 'Clove', role: 'Controller', starterFree: false },
  { id: 'miks', name: 'Miks', role: 'Controller', starterFree: false },

  // Sentinel (7)
  { id: 'sage', name: 'Sage', role: 'Sentinel', starterFree: true },
  { id: 'cypher', name: 'Cypher', role: 'Sentinel', starterFree: false },
  { id: 'killjoy', name: 'Killjoy', role: 'Sentinel', starterFree: false },
  { id: 'chamber', name: 'Chamber', role: 'Sentinel', starterFree: false },
  { id: 'deadlock', name: 'Deadlock', role: 'Sentinel', starterFree: false },
  { id: 'vyse', name: 'Vyse', role: 'Sentinel', starterFree: false },
  { id: 'veto', name: 'Veto', role: 'Sentinel', starterFree: false },
];

// ---------------------------------------------------------------------------
// 1. Win Rate, KDA, Kill Participation & Headshot % (Pure Arithmetic)
// ---------------------------------------------------------------------------

export interface ValorantWinRateKdaInput {
  wins: number;
  losses: number;
  draws: number;
  targetWinRatePct: number;
  kills: number;
  deaths: number;
  assists: number;
  teamKills: number;
  headshotKills: number;
}

export interface ValorantWinRateKdaResult {
  wins: number;
  losses: number;
  draws: number;
  totalGames: number;
  currentWinRatePct: number | null;
  targetWinRatePct: number;
  winsInRowNeeded: number | null;
  streakNote: string | null;
  projectedWinsAfterStreak: number;
  projectedTotalAfterStreak: number;
  projectedWinRateAfterStreakPct: number | null;
  kills: number;
  deaths: number;
  assists: number;
  kdaValue: number;
  kdaFormatted: string;
  isPerfectKda: boolean;
  teamKills: number;
  killParticipationPct: number | null;
  kpExceedsTeamKills: boolean;
  headshotKills: number;
  headshotPct: number | null;
  headshotKillsExceedKills: boolean;
}

export function calculateValorantWinRateAndKda(
  raw: ValorantWinRateKdaInput
): ValorantWinRateKdaResult {
  const wins = Math.max(0, Math.floor(Number(raw.wins) || 0));
  const losses = Math.max(0, Math.floor(Number(raw.losses) || 0));
  const draws = Math.max(0, Math.floor(Number(raw.draws) || 0));
  const totalGames = wins + losses + draws;
  const currentWinRatePct = totalGames > 0 ? (wins / totalGames) * 100 : null;

  const targetWinRatePct = Math.max(1, Math.min(100, Number(raw.targetWinRatePct) || 50));
  const targetFrac = targetWinRatePct / 100;

  let winsInRowNeeded: number | null = null;
  let streakNote: string | null = null;

  if (targetFrac >= 1) {
    if (losses === 0 && draws === 0 && wins > 0) {
      winsInRowNeeded = 0;
    } else if (losses === 0 && draws === 0 && wins === 0) {
      winsInRowNeeded = 1;
    } else {
      winsInRowNeeded = null;
      streakNote = '100% win rate cannot be reached once a loss or draw has been recorded.';
    }
  } else if (totalGames === 0) {
    winsInRowNeeded = 1;
  } else if (wins / totalGames >= targetFrac) {
    winsInRowNeeded = 0;
  } else {
    winsInRowNeeded = Math.max(
      0,
      Math.ceil((targetFrac * totalGames - wins) / (1 - targetFrac))
    );
  }

  const extraWins = winsInRowNeeded ?? 0;
  const projectedWinsAfterStreak = wins + extraWins;
  const projectedTotalAfterStreak = totalGames + extraWins;
  const projectedWinRateAfterStreakPct =
    projectedTotalAfterStreak > 0
      ? (projectedWinsAfterStreak / projectedTotalAfterStreak) * 100
      : null;

  const kills = Math.max(0, Math.floor(Number(raw.kills) || 0));
  const deaths = Math.max(0, Math.floor(Number(raw.deaths) || 0));
  const assists = Math.max(0, Math.floor(Number(raw.assists) || 0));
  const teamKills = Math.max(0, Math.floor(Number(raw.teamKills) || 0));
  const headshotKills = Math.max(0, Math.floor(Number(raw.headshotKills) || 0));

  const isPerfectKda = deaths === 0;
  const kdaValue = isPerfectKda ? kills + assists : (kills + assists) / deaths;
  const kdaFormatted = isPerfectKda ? String(kills + assists) : kdaValue.toFixed(2);

  const killParticipationPct =
    teamKills > 0 ? ((kills + assists) / teamKills) * 100 : null;
  const kpExceedsTeamKills = teamKills > 0 && kills + assists > teamKills;

  const headshotPct = kills > 0 ? (headshotKills / kills) * 100 : null;
  const headshotKillsExceedKills = kills > 0 && headshotKills > kills;

  return {
    wins,
    losses,
    draws,
    totalGames,
    currentWinRatePct,
    targetWinRatePct,
    winsInRowNeeded,
    streakNote,
    projectedWinsAfterStreak,
    projectedTotalAfterStreak,
    projectedWinRateAfterStreakPct,
    kills,
    deaths,
    assists,
    kdaValue,
    kdaFormatted,
    isPerfectKda,
    teamKills,
    killParticipationPct,
    kpExceedsTeamKills,
    headshotKills,
    headshotPct,
    headshotKillsExceedKills,
  };
}

// ---------------------------------------------------------------------------
// 2. Random Agent Generator (§15 Roster Only)
// ---------------------------------------------------------------------------

export type RandomAgentRoleFilter = 'any' | ValorantAgentRole;

export function filterValorantAgents(
  roleFilter: RandomAgentRoleFilter,
  excludeIds: ReadonlySet<string> = new Set()
): ValorantAgentIdentity[] {
  return VALORANT_AGENTS_ROSTER.filter((agent) => {
    if (roleFilter !== 'any' && agent.role !== roleFilter) return false;
    if (excludeIds.has(agent.id)) return false;
    return true;
  });
}

export function drawRandomValorantAgents(
  roleFilter: RandomAgentRoleFilter,
  count: number,
  excludeIds: ReadonlySet<string> = new Set()
): { drawn: ValorantAgentIdentity[]; poolExhausted: boolean } {
  const pool = filterValorantAgents(roleFilter, excludeIds);
  if (pool.length === 0) {
    return { drawn: [], poolExhausted: true };
  }
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const sliceCount = Math.min(Math.max(1, count), copy.length);
  return {
    drawn: copy.slice(0, sliceCount),
    poolExhausted: pool.length < count,
  };
}

// ---------------------------------------------------------------------------
// 3. "Which Agent Should You Main?" Quiz (Playstyle Archetypes ONLY — no stats)
// ---------------------------------------------------------------------------

export type ValorantPlaystyleArchetype =
  | 'aggressiveEntry'
  | 'soloSkirmish'
  | 'teamInitiator'
  | 'mapController'
  | 'siteAnchor'
  | 'flankInfo'
  | 'highMechanics';

export interface ValorantQuizOption {
  label: string;
  description: string;
  weights: Partial<Record<ValorantPlaystyleArchetype, number>>;
}

export interface ValorantQuizQuestion {
  id: string;
  prompt: string;
  options: ValorantQuizOption[];
}

export const VALORANT_QUIZ_QUESTIONS: ReadonlyArray<ValorantQuizQuestion> = [
  {
    id: 'q1_role_job',
    prompt: 'What job sounds most rewarding across a match?',
    options: [
      {
        label: 'Lead the charge and win the opening duel',
        description: 'Take first contact so teammates can flood behind you.',
        weights: { aggressiveEntry: 4, highMechanics: 2 },
      },
      {
        label: 'Set teammates up with flashes, stuns, or recon',
        description: 'Clear angles and create openings for the squad.',
        weights: { teamInitiator: 4, flankInfo: 1 },
      },
      {
        label: 'Control sightlines with smokes and pacing',
        description: 'Dictate where defenders or attackers can safely peek.',
        weights: { mapController: 4, teamInitiator: 1 },
      },
      {
        label: 'Lock down a bombsite and watch team flanks',
        description: 'Deny rushes, slow retakes, and secure map control.',
        weights: { siteAnchor: 4, flankInfo: 2 },
      },
    ],
  },
  {
    id: 'q2_aggression',
    prompt: 'How aggressive do you like to play when barriers drop?',
    options: [
      {
        label: 'High tempo — challenge angles immediately',
        description: 'Create chaos fast before defenders settle in.',
        weights: { aggressiveEntry: 4, soloSkirmish: 2 },
      },
      {
        label: 'Calculated aggression — peek off info or flashes',
        description: 'Take smart fights once you know where enemies stand.',
        weights: { teamInitiator: 3, soloSkirmish: 2 },
      },
      {
        label: 'Patient control — let opponents walk into crosshairs',
        description: 'Hold angles, preserve life, and punish over-extensions.',
        weights: { siteAnchor: 3, mapController: 2 },
      },
    ],
  },
  {
    id: 'q3_mechanics',
    prompt: 'How comfortable are you with fast mechanical inputs?',
    options: [
      {
        label: 'Love fast movement, dash flicks, and snappy resets',
        description: 'Rewarded by rapid mechanical execution under pressure.',
        weights: { highMechanics: 4, aggressiveEntry: 3 },
      },
      {
        label: 'Solid aim fundamentals with steady utility timing',
        description: 'Prefer consistent crosshair placement over flashy jumps.',
        weights: { teamInitiator: 2, mapController: 2, soloSkirmish: 2 },
      },
      {
        label: 'Prefer tactical setups and calm angle discipline',
        description: 'Outthink pushes with positioning rather than frantic inputs.',
        weights: { siteAnchor: 3, mapController: 3 },
      },
    ],
  },
  {
    id: 'q4_attack_style',
    prompt: 'On Attack rounds, where do you naturally belong?',
    options: [
      {
        label: 'First player through the choke to break defense',
        description: 'Draw defender fire and claim deep site space.',
        weights: { aggressiveEntry: 4, highMechanics: 2 },
      },
      {
        label: 'Second wave — trade kills and clear tight pockets',
        description: 'Follow the entry player with supportive utility.',
        weights: { teamInitiator: 4, mapController: 1 },
      },
      {
        label: 'Lurk quietly or split pressure on the opposite lane',
        description: 'Cut off rotations and surprise defenders from behind.',
        weights: { flankInfo: 4, soloSkirmish: 3 },
      },
    ],
  },
  {
    id: 'q5_team_vs_solo',
    prompt: 'Do you prefer self-reliant tools or pure team utility?',
    options: [
      {
        label: 'Self-sufficient tools that help me take solo duels',
        description: 'Thrive even when solo-queuing without full comms.',
        weights: { soloSkirmish: 4, aggressiveEntry: 2 },
      },
      {
        label: 'Hybrid mix — help the team while keeping duel options open',
        description: 'Flexible enough to fight or support on the fly.',
        weights: { mapController: 2, teamInitiator: 2, soloSkirmish: 2 },
      },
      {
        label: 'High team synergy — maximize squad coordination',
        description: 'Love setting up clean executes and coordinated retakes.',
        weights: { teamInitiator: 4, mapController: 3, siteAnchor: 2 },
      },
    ],
  },
  {
    id: 'q6_defense_preference',
    prompt: 'On Defense, what feels most natural to you?',
    options: [
      {
        label: 'Take an early aggressive off-angle and dash or dismiss away',
        description: 'Hunt first blood and reposition cleanly.',
        weights: { aggressiveEntry: 3, soloSkirmish: 3, highMechanics: 2 },
      },
      {
        label: 'Anchor one site with defensive traps or stalls',
        description: 'Stop a 5-player hit long enough for allies to rotate.',
        weights: { siteAnchor: 4, flankInfo: 1 },
      },
      {
        label: 'Play mid or anchor rotators with cross-map utility',
        description: 'Support whichever site gets hit and anchor retakes.',
        weights: { mapController: 4, teamInitiator: 3 },
      },
    ],
  },
  {
    id: 'q7_info_vs_duel',
    prompt: 'Before committing to a bombsite, how much info do you want?',
    options: [
      {
        label: 'Minimal — I trust my instincts and take the raw fight',
        description: 'Force defenders to beat your aim head-on.',
        weights: { aggressiveEntry: 4, soloSkirmish: 3 },
      },
      {
        label: 'Moderate — one flash or probe is plenty to strike',
        description: 'Quick tempo checks without slowing the team down.',
        weights: { teamInitiator: 3, aggressiveEntry: 1, mapController: 2 },
      },
      {
        label: 'Full scouting — locate defenders before exposing yourself',
        description: 'Strip away surprises with scans, drones, or trips.',
        weights: { flankInfo: 4, teamInitiator: 3, siteAnchor: 2 },
      },
    ],
  },
  {
    id: 'q8_clutch_style',
    prompt: 'In a tense 1v2 post-plant clutch, what is your instinct?',
    options: [
      {
        label: 'Swing aggressively to isolate two separate 1v1 duels',
        description: 'End the round before defenders can pinch together.',
        weights: { soloSkirmish: 4, aggressiveEntry: 3, highMechanics: 2 },
      },
      {
        label: 'Slice sightlines with smokes and fake-out mind-games',
        description: 'Confuse positioning and force awkward defuse taps.',
        weights: { mapController: 4, soloSkirmish: 2 },
      },
      {
        label: 'Play safe around lingering setups and drain the Spike clock',
        description: 'Let positional discipline win without forcing a fight.',
        weights: { siteAnchor: 4, flankInfo: 2 },
      },
    ],
  },
  {
    id: 'q9_pacing',
    prompt: 'Which match rhythm fits your focus best?',
    options: [
      {
        label: 'Fast, explosive entries and constant motion',
        description: 'Thrive when rounds stay quick and decisive.',
        weights: { aggressiveEntry: 4, highMechanics: 3 },
      },
      {
        label: 'Balanced — adapt seamlessly between lurk, support, and fight',
        description: 'Enjoy switching gears based on what the round demands.',
        weights: { teamInitiator: 2, mapController: 3, soloSkirmish: 2 },
      },
      {
        label: 'Methodical, disciplined defense and clean late-round control',
        description: 'Enjoy steady pace, trapcraft, and calm callouts.',
        weights: { siteAnchor: 4, flankInfo: 3 },
      },
    ],
  },
];

interface AgentArchetypeProfile {
  agentId: string;
  weights: Partial<Record<ValorantPlaystyleArchetype, number>>;
  reason: string;
}

// Pure playstyle weights and qualitative reasons — NO stats, NO ability numbers, NO tiers
const AGENT_ARCHETYPE_PROFILES: ReadonlyArray<AgentArchetypeProfile> = [
  {
    agentId: 'jett',
    weights: { aggressiveEntry: 5, highMechanics: 5, soloSkirmish: 3 },
    reason: 'Fast entry movement built for aggressive first-contact space taking and snappy mechanical duels.',
  },
  {
    agentId: 'neon',
    weights: { aggressiveEntry: 5, highMechanics: 5, soloSkirmish: 2 },
    reason: 'High-tempo sprint entry archetype built for relentless site pressure and quick angle swings.',
  },
  {
    agentId: 'raze',
    weights: { aggressiveEntry: 5, highMechanics: 4, teamInitiator: 1 },
    reason: 'Explosive site-breaker playstyle tailored for clearing tight corners and leading fast entries.',
  },
  {
    agentId: 'phoenix',
    weights: { aggressiveEntry: 4, soloSkirmish: 4, highMechanics: 2 },
    reason: 'Self-reliant flash-and-entry archetype great for leading pushes and taking confident solo fights.',
  },
  {
    agentId: 'reyna',
    weights: { soloSkirmish: 5, aggressiveEntry: 4, highMechanics: 4 },
    reason: 'Pure raw-duel skirmisher rewarding confident aim and aggressive solo pick plays.',
  },
  {
    agentId: 'waylay',
    weights: { aggressiveEntry: 4, highMechanics: 4, soloSkirmish: 3 },
    reason: 'Agile entry archetype suited to bold site commits and fast mechanical repositioning.',
  },
  {
    agentId: 'yoru',
    weights: { soloSkirmish: 4, highMechanics: 4, flankInfo: 3, aggressiveEntry: 2 },
    reason: 'Deceptive solo flank and flash archetype made for creative lurks and mind-game duels.',
  },
  {
    agentId: 'iso',
    weights: { soloSkirmish: 5, aggressiveEntry: 3, highMechanics: 3 },
    reason: 'Structured 1v1 isolation archetype designed for confident aimers seeking fair head-on fights.',
  },
  {
    agentId: 'hush',
    weights: { aggressiveEntry: 4, soloSkirmish: 4, flankInfo: 2 },
    reason: 'Focused Duelist archetype geared toward decisive entries and self-sufficient gunfights.',
  },
  {
    agentId: 'sova',
    weights: { flankInfo: 5, teamInitiator: 5, siteAnchor: 1 },
    reason: 'Methodical recon archetype built for gathering early map info and setting up team executes.',
  },
  {
    agentId: 'fade',
    weights: { teamInitiator: 5, flankInfo: 5, aggressiveEntry: 1 },
    reason: 'Coordinated info-hunting archetype that flushes hidden defenders for follow-up entries.',
  },
  {
    agentId: 'skye',
    weights: { teamInitiator: 5, flankInfo: 3, soloSkirmish: 2 },
    reason: 'Versatile flash-and-scout initiator ideal for guiding teammates through chokes and retakes.',
  },
  {
    agentId: 'breach',
    weights: { teamInitiator: 5, aggressiveEntry: 2 },
    reason: 'Coordinated setup archetype built to displace anchored defenders and pave the way for entries.',
  },
  {
    agentId: 'kayo',
    weights: { teamInitiator: 4, soloSkirmish: 3, aggressiveEntry: 2 },
    reason: 'Balanced flash-and-disrupt initiator blending team setup with crisp straightforward gunplay.',
  },
  {
    agentId: 'gekko',
    weights: { teamInitiator: 4, flankInfo: 3, siteAnchor: 2 },
    reason: 'Approachable team-focused initiator supporting smooth site clears and Spike control.',
  },
  {
    agentId: 'tejo',
    weights: { teamInitiator: 5, flankInfo: 2, mapController: 2 },
    reason: 'Tactical area-clearing initiator suited to structured executes and flushing entrenched holds.',
  },
  {
    agentId: 'omen',
    weights: { mapController: 5, soloSkirmish: 3, flankInfo: 3 },
    reason: 'Flexible shadow-smoke controller supporting both methodical team vision control and sneaky lurks.',
  },
  {
    agentId: 'clove',
    weights: { mapController: 4, soloSkirmish: 4, aggressiveEntry: 3 },
    reason: 'Aggressive skirmish-friendly controller who supports the team even while taking bold fights.',
  },
  {
    agentId: 'brimstone',
    weights: { mapController: 5, teamInitiator: 2, siteAnchor: 2 },
    reason: 'Direct, reliable team controller archetype centered on clean executes and post-plant discipline.',
  },
  {
    agentId: 'viper',
    weights: { mapController: 4, siteAnchor: 4, flankInfo: 3 },
    reason: 'Calculated map-control anchor tailored for lurks, defensive stalling, and post-plant setups.',
  },
  {
    agentId: 'astra',
    weights: { mapController: 5, teamInitiator: 4, siteAnchor: 2 },
    reason: 'Global tactical conductor suited to patient callers who orchestrate cross-map team timing.',
  },
  {
    agentId: 'harbor',
    weights: { mapController: 5, teamInitiator: 3, aggressiveEntry: 1 },
    reason: 'Mobile vision-wall controller built for fluid team site pushes and retake slicing.',
  },
  {
    agentId: 'miks',
    weights: { mapController: 5, teamInitiator: 3, siteAnchor: 2 },
    reason: 'Deliberate sightline controller suited to pacing rounds and shielding squad rotations.',
  },
  {
    agentId: 'cypher',
    weights: { siteAnchor: 5, flankInfo: 5 },
    reason: 'Patient information-and-trap anchor made for locking down flanks and reading enemy rotations.',
  },
  {
    agentId: 'killjoy',
    weights: { siteAnchor: 5, flankInfo: 3, mapController: 1 },
    reason: 'Disciplined bombsite anchor thriving on methodical setups, stall timing, and retake lockdown.',
  },
  {
    agentId: 'sage',
    weights: { siteAnchor: 5, teamInitiator: 2 },
    reason: 'Team-first defensive anchor focused on slowing pushes, supporting allies, and holding calm angles.',
  },
  {
    agentId: 'chamber',
    weights: { siteAnchor: 3, soloSkirmish: 4, flankInfo: 3, highMechanics: 3 },
    reason: 'Sharp-aim hybrid anchor blending single-flank watch with confident early defense peeks.',
  },
  {
    agentId: 'deadlock',
    weights: { siteAnchor: 5, teamInitiator: 1 },
    reason: 'Reactive site-stopper archetype built to halt sudden rushes and trap isolated attackers.',
  },
  {
    agentId: 'vyse',
    weights: { siteAnchor: 5, flankInfo: 3, mapController: 1 },
    reason: 'Structured defensive controller-sentinel cutting off entries and anchoring sites cleanly.',
  },
  {
    agentId: 'veto',
    weights: { siteAnchor: 5, flankInfo: 2, soloSkirmish: 2 },
    reason: 'Resilient defensive anchor geared toward disciplined holds and denying fast site takes.',
  },
];

export interface ValorantQuizRecommendation {
  agent: ValorantAgentIdentity;
  reason: string;
  matchLabel: string;
}

export interface ValorantQuizResult {
  topArchetype: ValorantPlaystyleArchetype;
  archetypeLabel: string;
  archetypeSummary: string;
  recommendations: ValorantQuizRecommendation[];
}

const ARCHETYPE_METADATA: Record<
  ValorantPlaystyleArchetype,
  { label: string; summary: string }
> = {
  aggressiveEntry: {
    label: 'Aggressive Entry Playstyle',
    summary:
      'You thrive leading the charge, claiming early space for your squad, and setting a fearless round tempo.',
  },
  soloSkirmish: {
    label: 'Self-Reliant Skirmisher',
    summary:
      'You prefer self-sufficient tools, confident 1v1 duels, and creative off-angles or late-round picks.',
  },
  teamInitiator: {
    label: 'Team Setup & Info Playstyle',
    summary:
      'You win rounds by clearing corners cleanly, coordinating flashes or recon, and setting teammates up to trade.',
  },
  mapController: {
    label: 'Sightline & Pace Controller',
    summary:
      'You dictate how every bombsite is approached by slicing sightlines, stalling pushes, and guiding team rotations.',
  },
  siteAnchor: {
    label: 'Methodical Site Anchor',
    summary:
      'You excel at holding bombsites patiently, shutting down rushes with disciplined setups, and guarding flanks.',
  },
  flankInfo: {
    label: 'Recon & Flank Control',
    summary:
      'You value reliable information before committing and thrive denying lurks or reading opponent rotations.',
  },
  highMechanics: {
    label: 'Fast-Tempo Mechanical Style',
    summary:
      'You enjoy dynamic movement, quick resets, and high-tempo engagements that reward decisive mechanical play.',
  },
};

export function scoreValorantAgentQuiz(
  answers: Record<string, number>
): ValorantQuizResult {
  const userTotals: Record<ValorantPlaystyleArchetype, number> = {
    aggressiveEntry: 0,
    soloSkirmish: 0,
    teamInitiator: 0,
    mapController: 0,
    siteAnchor: 0,
    flankInfo: 0,
    highMechanics: 0,
  };

  for (const question of VALORANT_QUIZ_QUESTIONS) {
    const selectedIdx = answers[question.id];
    if (selectedIdx === undefined) continue;
    const option = question.options[selectedIdx];
    if (!option) continue;
    for (const [k, v] of Object.entries(option.weights)) {
      const key = k as ValorantPlaystyleArchetype;
      userTotals[key] += v ?? 0;
    }
  }

  let topArchetype: ValorantPlaystyleArchetype = 'aggressiveEntry';
  let topArchetypeScore = -1;
  (Object.keys(userTotals) as ValorantPlaystyleArchetype[]).forEach((arch) => {
    if (userTotals[arch] > topArchetypeScore) {
      topArchetypeScore = userTotals[arch];
      topArchetype = arch;
    }
  });

  const scored = AGENT_ARCHETYPE_PROFILES.map((profile) => {
    const agent = VALORANT_AGENTS_ROSTER.find((a) => a.id === profile.agentId)!;
    let dot = 0;
    for (const [k, w] of Object.entries(profile.weights)) {
      const arch = k as ValorantPlaystyleArchetype;
      dot += (userTotals[arch] || 0) * (w ?? 0);
    }
    return {
      agent,
      reason: profile.reason,
      score: dot,
    };
  }).sort((a, b) => b.score - a.score);

  const matchLabels = ['Primary Match', 'Strong Alternative', 'Flexible Third Pick'];
  const recommendations: ValorantQuizRecommendation[] = scored.slice(0, 3).map((item, idx) => ({
    agent: item.agent,
    reason: item.reason,
    matchLabel: matchLabels[idx] || 'Playstyle Match',
  }));

  return {
    topArchetype,
    archetypeLabel: ARCHETYPE_METADATA[topArchetype].label,
    archetypeSummary: ARCHETYPE_METADATA[topArchetype].summary,
    recommendations,
  };
}

// ---------------------------------------------------------------------------
// 4. Valorant Name Generator (Builder Word Lists — Generic Names Only)
// ---------------------------------------------------------------------------

export type ValorantNameStyleId =
  | 'dark'
  | 'funny'
  | 'one-word'
  | 'pro-style'
  | 'cute'
  | 'tactical';

export type ValorantNameLengthFeel = 'any' | 'short' | 'long';

export interface ValorantNameStyleMeta {
  id: ValorantNameStyleId;
  label: string;
  description: string;
}

export const VALORANT_NAME_STYLES: ReadonlyArray<ValorantNameStyleMeta> = [
  {
    id: 'dark',
    label: 'Dark / Edgy',
    description: 'Shadowy, sharp nocturnal and obsidian-toned handle ideas.',
  },
  {
    id: 'funny',
    label: 'Funny',
    description: 'Lighthearted queue jokes, eco-round humor, and witty callout puns.',
  },
  {
    id: 'one-word',
    label: 'One-Word',
    description: 'Crisp single-word gamertags with clean esports rhythm.',
  },
  {
    id: 'pro-style',
    label: 'Pro-Style',
    description: 'Minimalist competitive-style handles (generic invented tags only).',
  },
  {
    id: 'cute',
    label: 'Cute',
    description: 'Cozy pastel, starlight, and lighthearted playful handles.',
  },
  {
    id: 'tactical',
    label: 'Tactical',
    description: 'Comms-ready callsign tags inspired by angles, sites, and recon.',
  },
];

const STYLE_WORD_BANKS: Record<
  ValorantNameStyleId,
  { prefixes: string[]; roots: string[]; singles: string[] }
> = {
  dark: {
    prefixes: ['Night', 'Grim', 'Dusk', 'Hollow', 'Ash', 'Shade', 'Obsidian', 'Void', 'Bleak', 'Cinder'],
    roots: ['Mist', 'Drift', 'Thorn', 'Veil', 'Crest', 'Pulse', 'Gloom', 'Talon', 'Spire', 'Edge'],
    singles: ['Noctis', 'Vespera', 'Ashfall', 'Duskveil', 'Cindermark', 'Grimspark', 'Hollowed', 'Shadeborne'],
  },
  funny: {
    prefixes: ['Eco', 'Whiff', 'Reload', 'Flash', 'Lagging', 'Blind', 'Bronze', 'Tilted', 'NoBuy', 'Clutch'],
    roots: ['Tax', 'Panic', 'Potato', 'Waffle', 'Noodle', 'Gremlin', 'Check', 'Sneeze', 'Bumper', 'Moth'],
    singles: ['EcoSheriff', 'WhiffKing', 'FlashMyself', 'ReloadingNow', 'ZeroCredits', 'PanicSprayer', 'LagExcuse'],
  },
  'one-word': {
    prefixes: ['Kestrel', 'Solis', 'Valen', 'Rivena', 'Kova', 'Zeph', 'Talin', 'Soren', 'Nyxen', 'Orin'],
    roots: ['ia', 'ix', 'on', 'ar', 'en', 'os', 'ek', 'yn', 'is', 'us'],
    singles: ['Kestrel', 'Velor', 'Dravena', 'Solari', 'Kyros', 'Vaelin', 'Quorra', 'Zelix', 'Thalen', 'Noriq', 'Orvyn', 'Sylver'],
  },
  'pro-style': {
    prefixes: ['vex', 'kai', 'ryn', 'lux', 'arc', 'zen', 'nox', 'jax', 'sol', 'vyn'],
    roots: ['o', 'a', 'ez', 'iq', 'en', 'yr', 'ix', 'zz', 'xr', 'kk'],
    singles: ['vexor', 'kairox', 'rynx', 'solarix', 'noxel', 'vynce', 'arcen', 'zenvy', 'kyzel', 'lyrix', 'korix', 'moryn'],
  },
  cute: {
    prefixes: ['Mochi', 'Sunny', 'Berry', 'Honey', 'Pebble', 'Daisy', 'Clover', 'Pip', 'Starry', 'Cloud'],
    roots: ['Puff', 'Bean', 'Sprout', 'Bunny', 'Mochi', 'Plush', 'Bloom', 'Twinkle', 'Toast', 'Kiwi'],
    singles: ['MochiPuff', 'SunnyBean', 'BerrySprout', 'CloverCloud', 'StarryToast', 'HoneyPip', 'PlushKiwi', 'PebbleBloom'],
  },
  tactical: {
    prefixes: ['Angle', 'Cross', 'Site', 'Recon', 'Flank', 'Vector', 'Lineup', 'Anchor', 'Sector', 'Shift'],
    roots: ['Lock', 'Hold', 'Line', 'Sweep', 'Watch', 'Check', 'Mark', 'Guard', 'Point', 'Trace'],
    singles: ['SiteAnchor', 'LineupTrace', 'AngleWatch', 'SectorLock', 'FlankCheck', 'Crosshold', 'ShiftRecon', 'VectorHold'],
  },
};

export interface GeneratedValorantNameItem {
  name: string;
  charCount: number;
  style: ValorantNameStyleId;
}

function sanitizeKeyword(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, '').trim();
}

export function generateValorantNames(options: {
  style: ValorantNameStyleId;
  keyword?: string;
  lengthFeel?: ValorantNameLengthFeel;
  count?: number;
}): GeneratedValorantNameItem[] {
  const { style, keyword = '', lengthFeel = 'any', count = 12 } = options;
  const bank = STYLE_WORD_BANKS[style];
  const cleanKw = sanitizeKeyword(keyword);
  const candidates = new Set<string>();

  // Build curated combinations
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
      if (style === 'pro-style' || style === 'one-word') {
        candidates.add(`${style === 'pro-style' ? lowKw : capKw}${r}`);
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

  let pool = Array.from(candidates);

  // Length feel acts strictly as a style filter/preference, never a game limit rule
  if (lengthFeel === 'short') {
    const filtered = pool.filter((n) => n.length <= 9);
    if (filtered.length >= 6) pool = filtered;
  } else if (lengthFeel === 'long') {
    const filtered = pool.filter((n) => n.length >= 10);
    if (filtered.length >= 6) pool = filtered;
  }

  // Shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.max(1, count)).map((name) => ({
    name,
    charCount: name.length,
    style,
  }));
}
