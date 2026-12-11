/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DOTA2_HEROES, DotaHero, DotaRole } from './dota2HeroesData';

export type DraftTeam = 'radiant' | 'dire';
export type DraftAction = 'ban' | 'pick';

export interface DraftTurn {
  turnIndex: number;
  phase: 1 | 2 | 3;
  team: DraftTeam;
  action: DraftAction;
  label: string;
}

// Official 24-step Dota 2 Captain's Mode drafting order (7 bans, 5 picks each)
export const CAPTAINS_MODE_TURNS: DraftTurn[] = [
  // --- PHASE 1 (4 Bans each, 2 Picks each) ---
  { turnIndex: 0, phase: 1, team: 'radiant', action: 'ban', label: 'Radiant Ban 1' },
  { turnIndex: 1, phase: 1, team: 'dire', action: 'ban', label: 'Dire Ban 1' },
  { turnIndex: 2, phase: 1, team: 'radiant', action: 'ban', label: 'Radiant Ban 2' },
  { turnIndex: 3, phase: 1, team: 'dire', action: 'ban', label: 'Dire Ban 2' },
  { turnIndex: 4, phase: 1, team: 'radiant', action: 'ban', label: 'Radiant Ban 3' },
  { turnIndex: 5, phase: 1, team: 'dire', action: 'ban', label: 'Dire Ban 3' },
  { turnIndex: 6, phase: 1, team: 'radiant', action: 'ban', label: 'Radiant Ban 4' },
  { turnIndex: 7, phase: 1, team: 'dire', action: 'ban', label: 'Dire Ban 4' },

  { turnIndex: 8, phase: 1, team: 'radiant', action: 'pick', label: 'Radiant Pick 1' },
  { turnIndex: 9, phase: 1, team: 'dire', action: 'pick', label: 'Dire Pick 1' },
  { turnIndex: 10, phase: 1, team: 'dire', action: 'pick', label: 'Dire Pick 2' },
  { turnIndex: 11, phase: 1, team: 'radiant', action: 'pick', label: 'Radiant Pick 2' },

  // --- PHASE 2 (3 Bans each, 2 Picks each) ---
  { turnIndex: 12, phase: 2, team: 'radiant', action: 'ban', label: 'Radiant Ban 5' },
  { turnIndex: 13, phase: 2, team: 'dire', action: 'ban', label: 'Dire Ban 5' },
  { turnIndex: 14, phase: 2, team: 'radiant', action: 'ban', label: 'Radiant Ban 6' },
  { turnIndex: 15, phase: 2, team: 'dire', action: 'ban', label: 'Dire Ban 6' },
  { turnIndex: 16, phase: 2, team: 'radiant', action: 'ban', label: 'Radiant Ban 7' },
  { turnIndex: 17, phase: 2, team: 'dire', action: 'ban', label: 'Dire Ban 7' },

  { turnIndex: 18, phase: 2, team: 'radiant', action: 'pick', label: 'Radiant Pick 3' },
  { turnIndex: 19, phase: 2, team: 'dire', action: 'pick', label: 'Dire Pick 3' },
  { turnIndex: 20, phase: 2, team: 'radiant', action: 'pick', label: 'Radiant Pick 4' },
  { turnIndex: 21, phase: 2, team: 'dire', action: 'pick', label: 'Dire Pick 4' },

  // --- PHASE 3 (1 Ban each, 1 Pick each) ---
  { turnIndex: 22, phase: 3, team: 'dire', action: 'ban', label: 'Dire Ban 8' },
  { turnIndex: 23, phase: 3, team: 'radiant', action: 'ban', label: 'Radiant Ban 8' },

  { turnIndex: 24, phase: 3, team: 'radiant', action: 'pick', label: 'Radiant Final Pick' },
  { turnIndex: 25, phase: 3, team: 'dire', action: 'pick', label: 'Dire Final Pick' },
];

export interface TeamDraftState {
  bans: DotaHero[];
  picks: DotaHero[];
}

export interface DraftState {
  currentTurnIndex: number;
  userTeam: DraftTeam;
  radiant: TeamDraftState;
  dire: TeamDraftState;
  isFinished: boolean;
  history: {
    turnIndex: number;
    team: DraftTeam;
    action: DraftAction;
    hero: DotaHero;
  }[];
}

export function getInitialDraftState(userTeam: DraftTeam = 'radiant'): DraftState {
  return {
    currentTurnIndex: 0,
    userTeam,
    radiant: { bans: [], picks: [] },
    dire: { bans: [], picks: [] },
    isFinished: false,
    history: [],
  };
}

/**
 * AI Decision Engine for Captain's Mode
 */
export function getAiDecision(state: DraftState): DotaHero {
  const currentTurn = CAPTAINS_MODE_TURNS[state.currentTurnIndex];
  const aiTeam = currentTurn.team;
  const enemyTeam = aiTeam === 'radiant' ? 'dire' : 'radiant';

  const usedHeroIds = new Set<string>([
    ...state.radiant.bans.map((h) => h.id),
    ...state.radiant.picks.map((h) => h.id),
    ...state.dire.bans.map((h) => h.id),
    ...state.dire.picks.map((h) => h.id),
  ]);

  const availableHeroes = DOTA2_HEROES.filter((h) => !usedHeroIds.has(h.id));
  const enemyPicks = state[enemyTeam].picks;
  const aiPicks = state[aiTeam].picks;

  // 1. BAN ACTION
  if (currentTurn.action === 'ban') {
    // If enemy has picked heroes, prioritize banning heroes that counter our picks or enemy synergy
    if (aiPicks.length > 0) {
      const threats: { hero: DotaHero; score: number }[] = [];
      for (const candidate of availableHeroes) {
        let threatScore = 0;
        // Check if candidate counters our existing picks
        for (const pick of aiPicks) {
          if (candidate.counters.some((c) => c.enemyId === pick.id)) {
            threatScore += 3;
          }
        }
        if (threatScore > 0) {
          threats.push({ hero: candidate, score: threatScore });
        }
      }
      if (threats.length > 0) {
        threats.sort((a, b) => b.score - a.score);
        return threats[0].hero;
      }
    }

    // Default early bans: high-impact meta picks (Enigma, Doom, Viper, Earthshaker, Anti-Mage, Silencer)
    const priorityBans = ['enigma', 'doom', 'viper', 'earthshaker', 'anti-mage', 'silencer', 'axe'];
    const defaultBan = availableHeroes.find((h) => priorityBans.includes(h.id));
    if (defaultBan) return defaultBan;

    return availableHeroes[Math.floor(Math.random() * Math.min(5, availableHeroes.length))];
  }

  // 2. PICK ACTION
  // Determine missing roles on AI team
  const filledRoles = new Set<DotaRole>();
  for (const pick of aiPicks) {
    pick.roles.forEach((r) => filledRoles.add(r));
  }

  const rolePriority: DotaRole[] = ['Support', 'Offlane', 'Mid', 'Carry'];
  const neededRole = rolePriority.find((r) => !filledRoles.has(r)) || 'Carry';

  // Score candidate heroes based on:
  // - Matches needed role
  // - Counters enemy picks
  // - Not countered by enemy picks
  const scoredHeroes = availableHeroes.map((candidate) => {
    let score = 0;

    // Role fit
    if (candidate.roles.includes(neededRole)) {
      score += 4;
    }

    // Countering enemy picks
    for (const enemyPick of enemyPicks) {
      const match = candidate.counters.find((c) => c.enemyId === enemyPick.id);
      if (match) {
        score += match.strength === 'hard' ? 5 : match.strength === 'strong' ? 3.5 : 1.5;
      }

      // Check if enemy counters candidate
      const enemyCountersCandidate = enemyPick.counters.find((c) => c.enemyId === candidate.id);
      if (enemyCountersCandidate) {
        score -= 4;
      }
    }

    return { hero: candidate, score };
  });

  scoredHeroes.sort((a, b) => b.score - a.score);
  return scoredHeroes[0].hero;
}

export interface TeamSynergyReport {
  teamName: string;
  initiation: number; // 0-100
  crowdControl: number;
  physicalDamage: number;
  magicBurst: number;
  sustain: number;
  waveclear: number;
  roleCoverage: { role: string; heroName: string }[];
  keyStrengths: string[];
  vulnerabilities: string[];
  powerSpike: 'Early Dominance' | 'Mid-Game Timing' | 'Late-Game Hypercarry';
}

export interface DraftSummaryReport {
  radiant: TeamSynergyReport;
  dire: TeamSynergyReport;
  favoredTeam: 'Radiant' | 'Dire' | 'Evenly Matched';
  headToHeadInsights: string[];
}

export function analyzeDraft(radiantPicks: DotaHero[], direPicks: DotaHero[]): DraftSummaryReport {
  const analyzeTeam = (heroes: DotaHero[], teamName: string): TeamSynergyReport => {
    let initScore = 0;
    let ccScore = 0;
    let physScore = 0;
    let magicScore = 0;
    let sustainScore = 0;
    let waveclearScore = 0;

    const initiators = ['axe', 'enigma', 'faceless-void', 'sand-king', 'tidehunter', 'centaur-warrunner', 'clockwerk', 'slardar', 'spirit-breaker', 'earthshaker', 'beastmaster', 'kunkka'];
    const hardDisables = ['bane', 'lion', 'shadow-shaman', 'disruptor', 'legion-commander', 'silencer', 'doom', 'winter-wyvern', 'axe', 'clockwerk'];
    const physCarries = ['phantom-assassin', 'sven', 'terrorblade', 'sniper', 'drow-ranger', 'slark', 'ursa', 'juggernaut', 'phantom-lancer', 'chaos-knight', 'anti-mage', 'clinkz'];
    const magicNukers = ['zeus', 'lina', 'leshrac', 'pugna', 'skywrath-mage', 'ancient-apparition', 'timbersaw', 'invoker', 'storm-spirit'];
    const sustainHeroes = ['abaddon', 'dazzle', 'necrophos', 'oracle', 'winter-wyvern', 'omniknight', 'treant-protector', 'huskar', 'lifestealer'];
    const waveclearers = ['leshrac', 'pugna', 'kunkka', 'sven', 'jakiro', 'underlord', 'lina', 'sand-king', 'dark-seer', 'bristleback', 'tidehunter'];

    for (const h of heroes) {
      if (initiators.includes(h.id)) initScore += 25;
      if (hardDisables.includes(h.id)) ccScore += 25;
      if (physCarries.includes(h.id)) physScore += 25;
      if (magicNukers.includes(h.id)) magicScore += 25;
      if (sustainHeroes.includes(h.id)) sustainScore += 25;
      if (waveclearers.includes(h.id)) waveclearScore += 25;
    }

    // Role mapping
    const rolesOrder: DotaRole[] = ['Carry', 'Mid', 'Offlane', 'Support', 'Support'];
    const roleCoverage: { role: string; heroName: string }[] = [];
    const used = new Set<string>();

    rolesOrder.forEach((targetRole, idx) => {
      const match = heroes.find((h) => !used.has(h.id) && h.roles.includes(targetRole));
      const hero = match || heroes.find((h) => !used.has(h.id)) || heroes[idx];
      if (hero) {
        used.add(hero.id);
        const positionName = idx === 0 ? 'Pos 1 (Carry)' : idx === 1 ? 'Pos 2 (Mid)' : idx === 2 ? 'Pos 3 (Offlane)' : idx === 3 ? 'Pos 4 (Soft Supp)' : 'Pos 5 (Hard Supp)';
        roleCoverage.push({ role: positionName, heroName: hero.name });
      }
    });

    const strengths: string[] = [];
    const weaknesses: string[] = [];

    if (initScore >= 50) strengths.push('Strong initiation & fight-opening tools');
    else weaknesses.push('Lacks reliable teamfight initiation');

    if (ccScore >= 50) strengths.push('High crowd control & lockdown capacity');
    else weaknesses.push('Low single-target hard disables');

    if (physScore >= 50) strengths.push('High sustained physical DPS & objective siege');
    if (magicScore >= 50) strengths.push('Explosive early/mid magic burst kill pressure');
    if (sustainScore >= 25) strengths.push('Defensive saves & restorative durability');

    let powerSpike: TeamSynergyReport['powerSpike'] = 'Mid-Game Timing';
    if (physScore >= 50 && heroes.some((h) => ['spectre', 'medusa', 'terrorblade', 'phantom-lancer', 'anti-mage'].includes(h.id))) {
      powerSpike = 'Late-Game Hypercarry';
    } else if (magicScore >= 50 && ccScore >= 50) {
      powerSpike = 'Early Dominance';
    }

    return {
      teamName,
      initiation: Math.min(100, initScore + 20),
      crowdControl: Math.min(100, ccScore + 20),
      physicalDamage: Math.min(100, physScore + 20),
      magicBurst: Math.min(100, magicScore + 20),
      sustain: Math.min(100, sustainScore + 15),
      waveclear: Math.min(100, waveclearScore + 20),
      roleCoverage,
      keyStrengths: strengths.slice(0, 3),
      vulnerabilities: weaknesses.slice(0, 2),
      powerSpike,
    };
  };

  const radiant = analyzeTeam(radiantPicks, 'Radiant');
  const dire = analyzeTeam(direPicks, 'Dire');

  // Head to head counter tally
  let radiantAdvantage = 0;
  let direAdvantage = 0;
  const headToHeadInsights: string[] = [];

  for (const r of radiantPicks) {
    for (const d of direPicks) {
      const rCounter = r.counters.find((c) => c.enemyId === d.id);
      if (rCounter) {
        radiantAdvantage += rCounter.strength === 'hard' ? 3 : 1.5;
        headToHeadInsights.push(`${r.name} counters ${d.name}: ${rCounter.reason}`);
      }

      const dCounter = d.counters.find((c) => c.enemyId === r.id);
      if (dCounter) {
        direAdvantage += dCounter.strength === 'hard' ? 3 : 1.5;
        headToHeadInsights.push(`${d.name} counters ${r.name}: ${dCounter.reason}`);
      }
    }
  }

  let favoredTeam: DraftSummaryReport['favoredTeam'] = 'Evenly Matched';
  if (radiantAdvantage > direAdvantage + 2) favoredTeam = 'Radiant';
  else if (direAdvantage > radiantAdvantage + 2) favoredTeam = 'Dire';

  return {
    radiant,
    dire,
    favoredTeam,
    headToHeadInsights: headToHeadInsights.slice(0, 5),
  };
}
