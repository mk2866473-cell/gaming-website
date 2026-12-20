/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Check,
  CheckCircle2,
  Copy,
  Search,
  Shuffle,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  BRAWLERS_DATABASE,
  BrawlerClass,
  BrawlerRange,
  BrawlerSpec,
  BrawlModeOption,
  MapStyleOption,
} from './BrawlStarsBrawlerCounterPicker';

const MODE_OPTIONS: Array<{ id: BrawlModeOption; label: string }> = [
  { id: 'brawl-ball', label: 'Brawl Ball' },
  { id: 'gem-grab', label: 'Gem Grab' },
  { id: 'knockout-bounty', label: 'Knockout / Bounty' },
  { id: 'heist', label: 'Heist' },
  { id: 'hot-zone', label: 'Hot Zone' },
];

const MAP_OPTIONS: Array<{ id: MapStyleOption; label: string }> = [
  { id: 'balanced', label: 'Balanced Mid' },
  { id: 'open', label: 'Open / Long-Range' },
  { id: 'bushy', label: 'Wall / Bush Heavy' },
];

const CLASS_FILTERS: Array<'All' | BrawlerClass> = [
  'All',
  'Tank',
  'Assassin',
  'Marksman',
  'Damage Dealer',
  'Controller',
  'Artillery',
  'Support',
];

const CLASS_COLOR_TEXT: Record<BrawlerClass, string> = {
  Tank: 'text-emerald-300',
  Assassin: 'text-rose-300',
  Marksman: 'text-sky-300',
  'Damage Dealer': 'text-amber-300',
  Controller: 'text-violet-300',
  Artillery: 'text-orange-300',
  Support: 'text-teal-300',
};

interface RoleCoverageResult {
  key: 'tank' | 'damage' | 'support' | 'control';
  label: string;
  score: number; // 0-100
  status: 'Strong' | 'Covered' | 'Low';
  providers: string[];
}

interface TeamEvaluation {
  synergyScore: number;
  grade: string;
  roles: RoleCoverageResult[];
  rangeCounts: Record<BrawlerRange, number>;
  rangeBalanceLabel: string;
  strengths: string[];
  weaknesses: string[];
}

function evaluateComp(
  team: BrawlerSpec[],
  mode: BrawlModeOption,
  mapStyle: MapStyleOption
): TeamEvaluation {
  const emptyRoles: RoleCoverageResult[] = [
    { key: 'tank', label: 'Tank / Frontline', score: 0, status: 'Low', providers: [] },
    { key: 'damage', label: 'Damage / DPS', score: 0, status: 'Low', providers: [] },
    { key: 'support', label: 'Support / Utility', score: 0, status: 'Low', providers: [] },
    { key: 'control', label: 'Control / Zoning', score: 0, status: 'Low', providers: [] },
  ];

  const rangeCounts: Record<BrawlerRange, number> = {
    Short: 0,
    Medium: 0,
    Long: 0,
    'Very Long': 0,
  };

  if (team.length === 0) {
    return {
      synergyScore: 0,
      grade: '—',
      roles: emptyRoles,
      rangeCounts,
      rangeBalanceLabel: 'Select up to 3 brawlers to evaluate range balance',
      strengths: [],
      weaknesses: ['Pick 3 brawlers below to calculate full team synergy and role coverage.'],
    };
  }

  for (const b of team) {
    rangeCounts[b.range] += 1;
  }

  const tankProviders: string[] = [];
  const damageProviders: string[] = [];
  const supportProviders: string[] = [];
  const controlProviders: string[] = [];

  let tankRaw = 0;
  let damageRaw = 0;
  let supportRaw = 0;
  let controlRaw = 0;

  for (const b of team) {
    // Tank / Frontline contribution
    if (b.brawlerClass === 'Tank' || b.tags.includes('high-hp') || b.tags.includes('shield')) {
      tankRaw += b.brawlerClass === 'Tank' ? 65 : 40;
      tankProviders.push(b.name);
    } else if (b.brawlerClass === 'Assassin' && b.tags.includes('sustain')) {
      tankRaw += 30;
      tankProviders.push(b.name);
    }

    // Damage / DPS contribution
    if (
      b.brawlerClass === 'Damage Dealer' ||
      b.brawlerClass === 'Marksman' ||
      b.brawlerClass === 'Assassin'
    ) {
      damageRaw += b.brawlerClass === 'Damage Dealer' ? 60 : 48;
      damageProviders.push(b.name);
    } else if (b.tags.includes('safe-dps') || b.tags.includes('anti-tank')) {
      damageRaw += 38;
      damageProviders.push(b.name);
    }

    // Support / Utility contribution
    if (b.brawlerClass === 'Support' || b.tags.includes('sustain') || b.tags.includes('mobility')) {
      supportRaw += b.brawlerClass === 'Support' ? 68 : 34;
      supportProviders.push(b.name);
    } else if (b.tags.includes('shield') || b.tags.includes('spawner') || b.tags.includes('wall-break')) {
      supportRaw += 26;
      supportProviders.push(b.name);
    }

    // Control / Zoning contribution
    if (
      b.brawlerClass === 'Controller' ||
      b.brawlerClass === 'Artillery' ||
      b.tags.includes('area-denial') ||
      b.tags.includes('cc-stun') ||
      b.tags.includes('knockback')
    ) {
      controlRaw +=
        b.brawlerClass === 'Controller' || b.brawlerClass === 'Artillery' ? 60 : 35;
      controlProviders.push(b.name);
    }
  }

  const toStatus = (val: number): 'Strong' | 'Covered' | 'Low' =>
    val >= 65 ? 'Strong' : val >= 34 ? 'Covered' : 'Low';

  const roles: RoleCoverageResult[] = [
    {
      key: 'tank',
      label: 'Tank / Frontline',
      score: Math.min(100, tankRaw),
      status: toStatus(tankRaw),
      providers: tankProviders,
    },
    {
      key: 'damage',
      label: 'Damage / DPS',
      score: Math.min(100, damageRaw),
      status: toStatus(damageRaw),
      providers: damageProviders,
    },
    {
      key: 'support',
      label: 'Support / Utility',
      score: Math.min(100, supportRaw),
      status: toStatus(supportRaw),
      providers: supportProviders,
    },
    {
      key: 'control',
      label: 'Control / Zoning',
      score: Math.min(100, controlRaw),
      status: toStatus(controlRaw),
      providers: controlProviders,
    },
  ];

  let score = 46;
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  // Mode and terrain fit
  const modeFits = team.filter((b) => b.strongModes.includes(mode)).length;
  const mapFits = team.filter((b) => b.mapAffinity.includes(mapStyle)).length;
  score += modeFits * 7;
  score += mapFits * 4;

  const modeLabel = MODE_OPTIONS.find((m) => m.id === mode)?.label ?? mode;
  if (modeFits >= 2) {
    strengths.push(`${modeFits}/3 picks are strong meta staples in ${modeLabel}.`);
  } else if (team.length === 3 && modeFits === 0) {
    score -= 10;
    weaknesses.push(`None of your 3 picks specialize in ${modeLabel} win conditions.`);
  }

  // Class diversity & duplicate penalty
  const uniqueClasses = new Set(team.map((b) => b.brawlerClass)).size;
  if (team.length === 3) {
    if (uniqueClasses === 3) {
      score += 8;
      strengths.push('Three distinct classes avoid one-dimensional counter drafts.');
    } else if (uniqueClasses === 1) {
      score -= 16;
      weaknesses.push(`Triple ${team[0].brawlerClass} stacks shared counters cleanly.`);
    }
  }

  // Role coverage bonuses / gaps
  const coveredRoles = roles.filter((r) => r.status !== 'Low').length;
  score += coveredRoles * 4;

  const allTags = new Set(team.flatMap((b) => b.tags));
  const hasAntiTank = allTags.has('anti-tank');
  const hasAntiDive = allTags.has('anti-dive') || allTags.has('knockback') || allTags.has('cc-stun');
  const hasWallBreak = allTags.has('wall-break');
  const hasSustainOrSupport = team.some((b) => b.brawlerClass === 'Support' || b.tags.includes('sustain'));
  const hasTank = team.some((b) => b.brawlerClass === 'Tank');
  const hasSafeDps = allTags.has('safe-dps');

  if (hasTank && hasSustainOrSupport) {
    score += 7;
    strengths.push('Frontline Tank + Sustain/Speed creates high push pressure.');
  }
  if (hasAntiTank) {
    score += 5;
    strengths.push('Includes dedicated anti-tank damage to punish heavy HP comps.');
  } else if (team.length === 3 && (mode === 'brawl-ball' || mode === 'hot-zone')) {
    score -= 6;
    weaknesses.push(`Missing %HP or burst anti-tank answer for ${modeLabel} tanks.`);
  }

  if (hasAntiDive) {
    score += 5;
    strengths.push('Anti-dive CC/knockback protects backline lanes against jump assassins.');
  } else if (
    team.length === 3 &&
    team.some((b) => b.brawlerClass === 'Marksman' || b.brawlerClass === 'Artillery')
  ) {
    score -= 7;
    weaknesses.push('Backline carries lack anti-dive knockback or stun peel vs Edgar/Mortis.');
  }

  if (mode === 'heist') {
    if (hasSafeDps) {
      score += 7;
      strengths.push('Strong Heist safe DPS / base-race pressure.');
    } else if (team.length === 3) {
      score -= 11;
      weaknesses.push('Low Heist safe DPS — risks losing objective races.');
    }
  }

  if (hasWallBreak && team.some((b) => b.range === 'Long' || b.range === 'Very Long')) {
    score += 4;
    strengths.push('Wall-break capability opens clean sightlines for long-range carries.');
  }

  // Range balance evaluation
  const shortCount = rangeCounts.Short;
  const longPlusCount = rangeCounts.Long + rangeCounts['Very Long'];
  let rangeBalanceLabel = 'Balanced lane reach';

  if (mapStyle === 'open') {
    if (shortCount >= 2) {
      score -= 14;
      rangeBalanceLabel = 'Too short-ranged for Open / Long-Range maps';
      weaknesses.push('Multiple Short-range picks get out-poked before closing distance on open maps.');
    } else if (longPlusCount >= 2) {
      score += 6;
      rangeBalanceLabel = 'Well-tuned Long / Very Long lane control';
      strengths.push('Dominates sightlines across open-lane maps.');
    }
  } else if (mapStyle === 'bushy') {
    if (rangeCounts['Very Long'] >= 2) {
      score -= 10;
      rangeBalanceLabel = 'Fragile sniper stack on Wall / Bush Heavy maps';
      weaknesses.push('Double Very Long Marksmen struggle around dense walls and bushes.');
    } else if (shortCount >= 1 && (allTags.has('thrower-splash') || hasAntiDive || hasWallBreak)) {
      score += 5;
      rangeBalanceLabel = 'Strong close-quarters & wall-control spread';
    }
  } else {
    if (shortCount === 3) {
      score -= 10;
      rangeBalanceLabel = 'All Short-range (vulnerable to kiting)';
      weaknesses.push('Zero ranged poke forces predictable straight-line engages.');
    } else if (rangeCounts['Very Long'] === 3) {
      score -= 8;
      rangeBalanceLabel = 'Triple sniper (low close-range peel)';
      weaknesses.push('All Very Long picks can collapse if rushed past mid.');
    } else if (team.length === 3 && shortCount <= 1 && longPlusCount >= 1) {
      score += 4;
      rangeBalanceLabel = 'Healthy mix of frontline / mid / long reach';
    }
  }

  if (team.length < 3) {
    score = Math.min(score, 62 + team.length * 8);
    weaknesses.push(`Add ${3 - team.length} more brawler${3 - team.length > 1 ? 's' : ''} to complete the trio.`);
  }

  const finalScore = Math.max(15, Math.min(99, Math.round(score)));
  const grade =
    finalScore >= 88
      ? 'S Tier'
      : finalScore >= 76
      ? 'A Tier'
      : finalScore >= 62
      ? 'B Tier'
      : 'C Tier';

  return {
    synergyScore: finalScore,
    grade,
    roles,
    rangeCounts,
    rangeBalanceLabel,
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 4),
  };
}

interface SwapSuggestion {
  outBrawler: BrawlerSpec;
  inBrawler: BrawlerSpec;
  newScore: number;
  delta: number;
  reason: string;
}

export default function BrawlStarsTeamBuilder() {
  const [teamIds, setTeamIds] = useState<string[]>(['frank', 'gale', 'poco']);
  const [mode, setMode] = useState<BrawlModeOption>('brawl-ball');
  const [mapStyle, setMapStyle] = useState<MapStyleOption>('balanced');
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<'All' | BrawlerClass>('All');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const selectedTeam = useMemo(
    () =>
      teamIds
        .map((id) => BRAWLERS_DATABASE.find((b) => b.id === id))
        .filter((b): b is BrawlerSpec => Boolean(b)),
    [teamIds]
  );

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BRAWLERS_DATABASE.filter((b) => {
      if (classFilter !== 'All' && b.brawlerClass !== classFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.brawlerClass.toLowerCase().includes(q) ||
        b.roleLabel.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, classFilter]);

  const toggleBrawler = (id: string) => {
    setTeamIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const applyPreset = (ids: string[], nextMode: BrawlModeOption, nextMap: MapStyleOption) => {
    setTeamIds(ids);
    setMode(nextMode);
    setMapStyle(nextMap);
  };

  const randomizeTrio = () => {
    const pool = [...BRAWLERS_DATABASE];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setTeamIds(pool.slice(0, 3).map((b) => b.id));
  };

  const evaluation = useMemo(
    () => evaluateComp(selectedTeam, mode, mapStyle),
    [selectedTeam, mode, mapStyle]
  );

  const suggestedSwaps = useMemo<SwapSuggestion[]>(() => {
    if (selectedTeam.length < 3) return [];
    const available = BRAWLERS_DATABASE.filter((b) => !teamIds.includes(b.id));
    const candidates: SwapSuggestion[] = [];

    for (let slotIdx = 0; slotIdx < selectedTeam.length; slotIdx++) {
      const outBrawler = selectedTeam[slotIdx];
      let bestForSlot: SwapSuggestion | null = null;

      for (const inBrawler of available) {
        const nextTeam = selectedTeam.map((member, idx) =>
          idx === slotIdx ? inBrawler : member
        );
        const nextEval = evaluateComp(nextTeam, mode, mapStyle);
        const delta = nextEval.synergyScore - evaluation.synergyScore;
        if (delta > 0 && (!bestForSlot || nextEval.synergyScore > bestForSlot.newScore)) {
          const reason =
            nextEval.strengths.find((s) => !evaluation.strengths.includes(s)) ||
            `Boosts ${inBrawler.brawlerClass} coverage & ${
              MODE_OPTIONS.find((m) => m.id === mode)?.label
            } synergy`;
          bestForSlot = {
            outBrawler,
            inBrawler,
            newScore: nextEval.synergyScore,
            delta,
            reason,
          };
        }
      }

      if (bestForSlot) candidates.push(bestForSlot);
    }

    return candidates.sort((a, b) => b.delta - a.delta).slice(0, 3);
  }, [selectedTeam, teamIds, mode, mapStyle, evaluation]);

  const applySwap = (outId: string, inId: string) => {
    setTeamIds((prev) => prev.map((id) => (id === outId ? inId : id)));
  };

  const summaryText = useMemo(() => {
    const modeLabel = MODE_OPTIONS.find((m) => m.id === mode)?.label ?? mode;
    const mapLabel = MAP_OPTIONS.find((m) => m.id === mapStyle)?.label ?? mapStyle;
    const lineup =
      selectedTeam.length > 0
        ? selectedTeam
            .map((b) => `${b.name} (${b.brawlerClass} · ${b.range})`)
            .join(' | ')
        : 'No brawlers selected';
    const roleSummary = evaluation.roles
      .map((r) => `${r.label}: ${r.status} (${r.score}%)`)
      .join(' | ');
    return [
      `Brawl Stars Team Comp — ${modeLabel} (${mapLabel})`,
      `Lineup: ${lineup}`,
      `Synergy Score: ${evaluation.synergyScore}/100 (${evaluation.grade})`,
      `Roles: ${roleSummary}`,
      `Range Balance: ${evaluation.rangeBalanceLabel}`,
      evaluation.strengths.length > 0 ? `Strengths: ${evaluation.strengths.join(' ')}` : '',
      evaluation.weaknesses.length > 0 ? `Watchouts: ${evaluation.weaknesses.join(' ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [selectedTeam, mode, mapStyle, evaluation]);

  const handleCopySummary = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(summaryText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Mode, Map Terrain & Presets */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-400 block">Game Mode</span>
            <div className="flex flex-wrap gap-1.5">
              {MODE_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    mode === m.id
                      ? 'bg-amber-500 border-amber-400 text-zinc-950'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-400 block">Map Terrain Type</span>
            <div className="flex flex-wrap gap-1.5">
              {MAP_OPTIONS.map((ms) => (
                <button
                  key={ms.id}
                  type="button"
                  onClick={() => setMapStyle(ms.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    mapStyle === ms.id
                      ? 'bg-violet-600 border-violet-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-white'
                  }`}
                >
                  {ms.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected 3-Brawler Slots + Presets */}
        <div className="pt-3 border-t border-zinc-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-300 mr-1 tabular-nums">
              Team Trio ({selectedTeam.length}/3):
            </span>
            {selectedTeam.length === 0 ? (
              <span className="text-xs text-zinc-500">Pick 3 brawlers from the roster below</span>
            ) : (
              selectedTeam.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleBrawler(member.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{member.name}</span>
                  <span className="text-[11px] text-amber-300/80">
                    {member.brawlerClass} · {member.range}
                  </span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => applyPreset(['frank', 'gale', 'poco'], 'brawl-ball', 'balanced')}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Brawl Ball Trio
            </button>
            <button
              type="button"
              onClick={() => applyPreset(['piper', 'buster', 'mr-p'], 'knockout-bounty', 'open')}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Knockout Trio
            </button>
            <button
              type="button"
              onClick={() => applyPreset(['colette', 'colt', 'melodie'], 'heist', 'balanced')}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Heist Melt Trio
            </button>
            <button
              type="button"
              onClick={randomizeTrio}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-zinc-200 hover:text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Trio</span>
            </button>
            {selectedTeam.length > 0 && (
              <button
                type="button"
                onClick={() => setTeamIds([])}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Searchable Brawler Roster */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search brawlers"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 111 brawlers by name, class, or role..."
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CLASS_FILTERS.map((cf) => (
              <button
                key={cf}
                type="button"
                onClick={() => setClassFilter(cf)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  classFilter === cf
                    ? 'bg-sky-600 border-sky-500 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {cf}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-60 overflow-y-auto pr-1">
          {filteredRoster.map((b) => {
            const isPicked = teamIds.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => toggleBrawler(b.id)}
                className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                  isPicked
                    ? 'border-amber-500 bg-amber-950/30 ring-1 ring-amber-500/40'
                    : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white truncate">{b.name}</span>
                  {isPicked && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-zinc-400 truncate">
                  <span className={`font-semibold ${CLASS_COLOR_TEXT[b.brawlerClass]}`}>
                    {b.brawlerClass}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{b.range}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Synergy Score, Role Coverage & Range Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Synergy Score + Role Coverage */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                <span>Team Synergy &amp; Role Coverage</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {MODE_OPTIONS.find((m) => m.id === mode)?.label} ·{' '}
                {MAP_OPTIONS.find((m) => m.id === mapStyle)?.label}
              </p>
            </div>

            <div className="text-right">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-mono tabular-nums">
                {evaluation.synergyScore} / 100
              </div>
              <div className="text-xs font-semibold text-zinc-300">
                Draft Grade: {evaluation.grade}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {evaluation.roles.map((role) => (
              <div key={role.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-white">{role.label}</span>
                    {role.providers.length > 0 && (
                      <span className="text-zinc-400 truncate">
                        ({role.providers.join(', ')})
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono font-bold tabular-nums shrink-0 ${
                      role.status === 'Strong'
                        ? 'text-emerald-400'
                        : role.status === 'Covered'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {role.status} · {role.score}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      role.status === 'Strong'
                        ? 'bg-emerald-500'
                        : role.status === 'Covered'
                        ? 'bg-amber-400'
                        : 'bg-rose-500/80'
                    }`}
                    style={{ width: `${Math.max(role.score, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Range Balance Bar */}
          <div className="pt-4 border-t border-zinc-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">Range Balance</span>
              <span className="text-zinc-300">{evaluation.rangeBalanceLabel}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {(['Short', 'Medium', 'Long', 'Very Long'] as BrawlerRange[]).map((rng) => (
                <div
                  key={rng}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 p-2.5"
                >
                  <div className="text-sm font-bold text-white font-mono tabular-nums">
                    {evaluation.rangeCounts[rng]}
                  </div>
                  <div className="text-[11px] text-zinc-400">{rng}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Strengths, Weaknesses & Copyable Summary */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Comp Strengths</span>
              </h3>
              {evaluation.strengths.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {evaluation.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-zinc-500">
                  Add synergistic brawlers or adjust mode/map to surface comp strengths.
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <h3 className="text-sm font-bold text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Comp Weaknesses</span>
              </h3>
              {evaluation.weaknesses.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {evaluation.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-emerald-300">
                  Zero major role or terrain vulnerabilities detected for this preset.
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-300">Copyable Team Summary</span>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied Summary</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Team Summary</span>
                  </>
                )}
              </button>
            </div>
            <pre className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-[11px] text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed">
              {summaryText}
            </pre>
          </div>
        </div>
      </div>

      {/* Suggested Swaps */}
      {suggestedSwaps.length > 0 && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-sky-400" />
              <span>Suggested Swaps To Boost Synergy</span>
            </h3>
            <span className="text-xs text-zinc-400">
              Ranked by synergy improvement for {MODE_OPTIONS.find((m) => m.id === mode)?.label}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {suggestedSwaps.map((swap) => (
              <div
                key={`${swap.outBrawler.id}-${swap.inBrawler.id}`}
                className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white truncate">
                      Swap <span className="text-rose-300">{swap.outBrawler.name}</span> →{' '}
                      <span className="text-emerald-300">{swap.inBrawler.name}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums shrink-0">
                      {swap.newScore}/100 (+{swap.delta})
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {swap.inBrawler.brawlerClass} · {swap.inBrawler.range} Range
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{swap.reason}</p>
                </div>

                <button
                  type="button"
                  onClick={() => applySwap(swap.outBrawler.id, swap.inBrawler.id)}
                  className="w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Apply Swap
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
