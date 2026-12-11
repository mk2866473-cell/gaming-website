/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Ban,
  Check,
  ChevronRight,
  Flame,
  HelpCircle,
  Info,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import {
  CAPTAINS_MODE_TURNS,
  DraftAction,
  DraftState,
  DraftTeam,
  TeamDraftState,
  analyzeDraft,
  getAiDecision,
  getInitialDraftState,
} from '../../data/dota2DraftEngine';
import { DOTA2_HEROES, DotaAttribute, DotaHero, DotaRole } from '../../data/dota2HeroesData';

const ATTR_BADGES: Record<DotaAttribute, { text: string; bg: string; border: string }> = {
  strength: { text: 'text-rose-400', bg: 'bg-rose-950/40', border: 'border-rose-800/40' },
  agility: { text: 'text-emerald-400', bg: 'bg-emerald-950/40', border: 'border-emerald-800/40' },
  intelligence: { text: 'text-sky-400', bg: 'bg-sky-950/40', border: 'border-sky-800/40' },
  universal: { text: 'text-purple-400', bg: 'bg-purple-950/40', border: 'border-purple-800/40' },
};

export default function Dota2DraftSimulator() {
  const [draftState, setDraftState] = useState<DraftState>(() => getInitialDraftState('radiant'));
  const [selectedHero, setSelectedHero] = useState<DotaHero | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [attrFilter, setAttrFilter] = useState<'all' | DotaAttribute>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | DotaRole>('all');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  const currentTurn = CAPTAINS_MODE_TURNS[draftState.currentTurnIndex];
  const isFinished = draftState.isFinished || !currentTurn;
  const isUserTurn = !isFinished && currentTurn.team === draftState.userTeam;

  // Set of banned/picked hero IDs
  const usedHeroIds = useMemo(() => {
    return new Set<string>([
      ...draftState.radiant.bans.map((h) => h.id),
      ...draftState.radiant.picks.map((h) => h.id),
      ...draftState.dire.bans.map((h) => h.id),
      ...draftState.dire.picks.map((h) => h.id),
    ]);
  }, [draftState]);

  // Execute a draft turn action
  const executeDraftStep = (hero: DotaHero, state: DraftState): DraftState => {
    const turn = CAPTAINS_MODE_TURNS[state.currentTurnIndex];
    if (!turn) return state;

    const team = turn.team;
    const action = turn.action;

    const nextRadiant: TeamDraftState = {
      bans: [...state.radiant.bans],
      picks: [...state.radiant.picks],
    };
    const nextDire: TeamDraftState = {
      bans: [...state.dire.bans],
      picks: [...state.dire.picks],
    };

    if (team === 'radiant') {
      if (action === 'ban') nextRadiant.bans.push(hero);
      else nextRadiant.picks.push(hero);
    } else {
      if (action === 'ban') nextDire.bans.push(hero);
      else nextDire.picks.push(hero);
    }

    const nextTurnIndex = state.currentTurnIndex + 1;
    const isNowFinished = nextTurnIndex >= CAPTAINS_MODE_TURNS.length;

    return {
      ...state,
      currentTurnIndex: nextTurnIndex,
      radiant: nextRadiant,
      dire: nextDire,
      isFinished: isNowFinished,
      history: [
        ...state.history,
        { turnIndex: turn.turnIndex, team, action, hero },
      ],
    };
  };

  // Human player action confirmation
  const handleUserConfirm = () => {
    if (!selectedHero || !isUserTurn) return;
    if (usedHeroIds.has(selectedHero.id)) return;

    let nextState = executeDraftStep(selectedHero, draftState);
    setSelectedHero(null);

    // If next turn belongs to AI and draft isn't finished, trigger AI chain
    if (!nextState.isFinished) {
      const nextTurn = CAPTAINS_MODE_TURNS[nextState.currentTurnIndex];
      if (nextTurn && nextTurn.team !== nextState.userTeam) {
        setIsAiThinking(true);
        setTimeout(() => {
          setDraftState((prev) => {
            const aiHero = getAiDecision(nextState);
            const afterAiState = executeDraftStep(aiHero, nextState);
            setIsAiThinking(false);
            return afterAiState;
          });
        }, 400);
        setDraftState(nextState);
        return;
      }
    }

    setDraftState(nextState);
  };

  // Auto-complete the rest of the draft via AI
  const handleAutoComplete = () => {
    let state = { ...draftState };
    while (!state.isFinished && state.currentTurnIndex < CAPTAINS_MODE_TURNS.length) {
      const hero = getAiDecision(state);
      state = executeDraftStep(hero, state);
    }
    setDraftState(state);
    setSelectedHero(null);
  };

  // Reset draft
  const handleReset = (team: DraftTeam = draftState.userTeam) => {
    setDraftState(getInitialDraftState(team));
    setSelectedHero(null);
    setIsAiThinking(false);
  };

  // Filter hero roster
  const filteredHeroes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOTA2_HEROES.filter((h) => {
      const matchesSearch = !q || h.name.toLowerCase().includes(q) || h.roles.some((r) => r.toLowerCase().includes(q));
      const matchesAttr = attrFilter === 'all' || h.attr === attrFilter;
      const matchesRole = roleFilter === 'all' || h.roles.includes(roleFilter);
      return matchesSearch && matchesAttr && matchesRole;
    });
  }, [searchQuery, attrFilter, roleFilter]);

  // Draft analysis report if finished
  const draftReport = useMemo(() => {
    if (!isFinished && draftState.radiant.picks.length < 5 && draftState.dire.picks.length < 5) {
      return null;
    }
    return analyzeDraft(draftState.radiant.picks, draftState.dire.picks);
  }, [isFinished, draftState.radiant.picks, draftState.dire.picks]);

  return (
    <div className="space-y-8">
      {/* Top Banner Context Card */}
      <div className="bg-[#0b101d] border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                Dota 2 Captain&apos;s Mode 5v5 Draft Simulator
              </h2>
              <p className="text-xs text-slate-400">
                Official 24-step competitive pick &amp; ban format vs situational AI with post-draft synergy analysis.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <button
              type="button"
              onClick={() => handleReset(draftState.userTeam === 'radiant' ? 'dire' : 'radiant')}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            >
              Play as {draftState.userTeam === 'radiant' ? 'Dire (2nd Pick)' : 'Radiant (1st Pick)'}
            </button>
            <button
              type="button"
              onClick={() => handleReset(draftState.userTeam)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Draft
            </button>
          </div>
        </div>
      </div>

      {/* Main Draft Board: Radiant vs Dire Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* RADIANT COLUMN (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0f1422] border border-emerald-900/40 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Radiant {draftState.userTeam === 'radiant' ? '(You)' : '(AI)'}
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                {draftState.radiant.picks.length}/5 Picks · {draftState.radiant.bans.length}/7 Bans
              </span>
            </div>

            {/* Radiant 5 Picks */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold block">
                Team Picks
              </span>
              {[0, 1, 2, 3, 4].map((idx) => {
                const hero = draftState.radiant.picks[idx];
                if (hero) {
                  const b = ATTR_BADGES[hero.attr];
                  return (
                    <div
                      key={hero.id}
                      className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs font-bold font-mono">
                          P{idx + 1}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white">{hero.name}</div>
                          <div className="text-[10px] text-slate-400">{hero.roles.slice(0, 2).join(' · ')}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${b.bg} ${b.border} ${b.text}`}>
                        {hero.attr.slice(0, 3).toUpperCase()}
                      </span>
                    </div>
                  );
                }
                return (
                  <div
                    key={`rad-empty-${idx}`}
                    className="p-2.5 rounded-xl border border-dashed border-slate-800/80 bg-[#0b101d]/40 flex items-center justify-between text-slate-600 text-xs"
                  >
                    <span>Radiant Pick {idx + 1}</span>
                    <span className="font-mono text-[10px] text-slate-700">Waiting</span>
                  </div>
                );
              })}
            </div>

            {/* Radiant Bans */}
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                <Ban className="w-3 h-3 text-rose-400" />
                Radiant Bans ({draftState.radiant.bans.length}/7)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {draftState.radiant.bans.map((h, i) => (
                  <span
                    key={h.id}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 font-medium line-through decoration-rose-500"
                  >
                    {h.name}
                  </span>
                ))}
                {draftState.radiant.bans.length === 0 && (
                  <span className="text-xs text-slate-600 italic">No bans yet</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE PROMPT & STATUS PANEL (2 Cols on lg) */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center p-4 bg-[#0f1422] border border-slate-800 rounded-2xl text-center space-y-3 min-h-[220px]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
            Phase {currentTurn?.phase || 3}
          </span>

          {!isFinished ? (
            <div className="space-y-2">
              <div
                className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full inline-block ${
                  currentTurn.action === 'ban'
                    ? 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
                    : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40'
                }`}
              >
                {currentTurn.action} Phase
              </div>

              <div className="text-sm font-extrabold text-white">
                {currentTurn.label}
              </div>

              {isUserTurn ? (
                <div className="text-xs text-cyan-300 font-semibold">
                  Your Turn: Select a hero below
                </div>
              ) : (
                <div className="text-xs text-amber-300 font-semibold flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  <span>AI Drafting...</span>
                </div>
              )}

              {/* Confirm Choice Button */}
              {isUserTurn && (
                <button
                  type="button"
                  onClick={handleUserConfirm}
                  disabled={!selectedHero}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                    selectedHero
                      ? currentTurn.action === 'ban'
                        ? 'bg-rose-500 hover:bg-rose-400 text-black shadow-lg shadow-rose-950/40'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-950/40'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Confirm {selectedHero ? selectedHero.name : 'Selection'}
                </button>
              )}

              <button
                type="button"
                onClick={handleAutoComplete}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer pt-1 block mx-auto"
              >
                Simulate Rest via AI
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Award className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-white">Draft Complete!</div>
              <p className="text-[11px] text-slate-400">Review full synergy report below</p>
            </div>
          )}
        </div>

        {/* DIRE COLUMN (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0f1422] border border-rose-900/40 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Dire {draftState.userTeam === 'dire' ? '(You)' : '(AI)'}
                </h3>
              </div>
              <span className="text-xs font-mono text-rose-400 font-semibold">
                {draftState.dire.picks.length}/5 Picks · {draftState.dire.bans.length}/7 Bans
              </span>
            </div>

            {/* Dire 5 Picks */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold block">
                Team Picks
              </span>
              {[0, 1, 2, 3, 4].map((idx) => {
                const hero = draftState.dire.picks[idx];
                if (hero) {
                  const b = ATTR_BADGES[hero.attr];
                  return (
                    <div
                      key={hero.id}
                      className="p-2.5 rounded-xl bg-rose-950/20 border border-rose-800/40 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-300 flex items-center justify-center text-xs font-bold font-mono">
                          P{idx + 1}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white">{hero.name}</div>
                          <div className="text-[10px] text-slate-400">{hero.roles.slice(0, 2).join(' · ')}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${b.bg} ${b.border} ${b.text}`}>
                        {hero.attr.slice(0, 3).toUpperCase()}
                      </span>
                    </div>
                  );
                }
                return (
                  <div
                    key={`dire-empty-${idx}`}
                    className="p-2.5 rounded-xl border border-dashed border-slate-800/80 bg-[#0b101d]/40 flex items-center justify-between text-slate-600 text-xs"
                  >
                    <span>Dire Pick {idx + 1}</span>
                    <span className="font-mono text-[10px] text-slate-700">Waiting</span>
                  </div>
                );
              })}
            </div>

            {/* Dire Bans */}
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                <Ban className="w-3 h-3 text-rose-400" />
                Dire Bans ({draftState.dire.bans.length}/7)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {draftState.dire.bans.map((h, i) => (
                  <span
                    key={h.id}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 font-medium line-through decoration-rose-500"
                  >
                    {h.name}
                  </span>
                ))}
                {draftState.dire.bans.length === 0 && (
                  <span className="text-xs text-slate-600 italic">No bans yet</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Selection Pool (When draft is in progress) */}
      {!isFinished && (
        <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Hero Pool ({filteredHeroes.length}) · {currentTurn?.action === 'ban' ? 'Select Hero to Ban' : 'Select Hero to Pick'}
              </h3>
            </div>

            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hero..."
                className="w-full bg-[#0b101d] border border-slate-700 text-white rounded-xl pl-9 pr-3 py-1.5 text-xs placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">Attr:</span>
              {[
                { id: 'all', label: 'All' },
                { id: 'strength', label: 'STR' },
                { id: 'agility', label: 'AGI' },
                { id: 'intelligence', label: 'INT' },
                { id: 'universal', label: 'UNI' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAttrFilter(tab.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    attrFilter === tab.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">Role:</span>
              {['all', 'Carry', 'Mid', 'Offlane', 'Support'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    roleFilter === r
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {r === 'all' ? 'All Roles' : r}
                </button>
              ))}
            </div>
          </div>

          {/* Roster Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {filteredHeroes.map((hero) => {
              const isUsed = usedHeroIds.has(hero.id);
              const isSelected = selectedHero?.id === hero.id;
              const b = ATTR_BADGES[hero.attr];

              return (
                <button
                  key={hero.id}
                  type="button"
                  disabled={isUsed || !isUserTurn}
                  onClick={() => setSelectedHero(hero)}
                  className={`p-2 rounded-xl border text-left transition-all relative ${
                    isUsed
                      ? 'bg-slate-950/40 border-slate-900 text-slate-700 cursor-not-allowed opacity-40 line-through'
                      : isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-white ring-1 ring-cyan-400/40'
                      : 'bg-[#0b101d] border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-mono font-bold ${b.text}`}>
                      {hero.attr.slice(0, 3).toUpperCase()}
                    </span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                  </div>
                  <div className="text-xs font-bold truncate mt-0.5 text-slate-200">
                    {hero.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {hero.roles[0]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Draft Summary & Synergy Notes Report (Visible when draft completes or is sufficiently advanced) */}
      {draftReport && (
        <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Post-Draft Analysis &amp; Team Synergy Report</span>
              </h3>
              <p className="text-xs text-slate-400">
                Detailed breakdown of draft composition, teamfight initiation, power spikes, and counter matchups.
              </p>
            </div>
            <div className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
              Draft Edge: <strong className="text-emerald-400">{draftReport.favoredTeam}</strong>
            </div>
          </div>

          {/* Comparative Synergy Scores */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Radiant Synergy */}
            <div className="bg-[#0b101d] border border-emerald-950/60 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  Radiant Composition
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {draftReport.radiant.powerSpike}
                </span>
              </div>

              {/* Position Roles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {draftReport.radiant.roleCoverage.map((r) => (
                  <div key={r.role} className="p-2 rounded-lg bg-[#0f1422] border border-slate-800 flex justify-between">
                    <span className="text-slate-400">{r.role}</span>
                    <span className="font-bold text-white">{r.heroName}</span>
                  </div>
                ))}
              </div>

              {/* Stat Bars */}
              <div className="space-y-2 pt-2">
                {[
                  { label: 'Initiation', val: draftReport.radiant.initiation },
                  { label: 'Crowd Control', val: draftReport.radiant.crowdControl },
                  { label: 'Physical DPS', val: draftReport.radiant.physicalDamage },
                  { label: 'Magic Burst', val: draftReport.radiant.magicBurst },
                  { label: 'Sustain & Saves', val: draftReport.radiant.sustain },
                  { label: 'Waveclear', val: draftReport.radiant.waveclear },
                ].map((stat) => (
                  <div key={stat.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">{stat.label}</span>
                      <span className="font-mono text-slate-200">{stat.val}/100</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stat.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Strengths & Weaknesses */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className="text-emerald-300 font-semibold">Strengths:</div>
                <ul className="list-disc list-inside text-slate-400 text-[11px] space-y-0.5">
                  {draftReport.radiant.keyStrengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Dire Synergy */}
            <div className="bg-[#0b101d] border border-rose-950/60 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-sm font-bold text-rose-400 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  Dire Composition
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {draftReport.dire.powerSpike}
                </span>
              </div>

              {/* Position Roles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {draftReport.dire.roleCoverage.map((r) => (
                  <div key={r.role} className="p-2 rounded-lg bg-[#0f1422] border border-slate-800 flex justify-between">
                    <span className="text-slate-400">{r.role}</span>
                    <span className="font-bold text-white">{r.heroName}</span>
                  </div>
                ))}
              </div>

              {/* Stat Bars */}
              <div className="space-y-2 pt-2">
                {[
                  { label: 'Initiation', val: draftReport.dire.initiation },
                  { label: 'Crowd Control', val: draftReport.dire.crowdControl },
                  { label: 'Physical DPS', val: draftReport.dire.physicalDamage },
                  { label: 'Magic Burst', val: draftReport.dire.magicBurst },
                  { label: 'Sustain & Saves', val: draftReport.dire.sustain },
                  { label: 'Waveclear', val: draftReport.dire.waveclear },
                ].map((stat) => (
                  <div key={stat.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-400">{stat.label}</span>
                      <span className="font-mono text-slate-200">{stat.val}/100</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${stat.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Strengths & Weaknesses */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className="text-rose-300 font-semibold">Strengths:</div>
                <ul className="list-disc list-inside text-slate-400 text-[11px] space-y-0.5">
                  {draftReport.dire.keyStrengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Head to Head Tactical Insights */}
          {draftReport.headToHeadInsights.length > 0 && (
            <div className="bg-[#0b101d] rounded-xl p-4 border border-slate-800 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Key Matchup Interactions in this Draft:
              </span>
              <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                {draftReport.headToHeadInsights.map((insight, idx) => (
                  <li key={idx}>{insight}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
