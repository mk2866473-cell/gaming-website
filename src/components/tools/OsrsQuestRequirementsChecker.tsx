/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  HelpCircle
} from 'lucide-react';
import {
  OSRS_QUESTS,
  OSRS_MINIQUESTS,
  OSRS_SKILL_CODE_MAP,
  OsrsQuest,
  validateQuestDatasetIntegrity,
  evaluateQuestEligibility,
  getRecursiveQuestPrerequisites
} from '../../data/osrsQuestData';
import { clampOsrsLevel } from '../../data/osrsXpData';

const COMPLETED_STORAGE_KEY = 'osrs_completed_quests_v1';
const LEVELS_STORAGE_KEY = 'osrs_player_quest_levels_v1';

export default function OsrsQuestRequirementsChecker(): React.JSX.Element {
  // Integrity check
  const integrity = useMemo(() => validateQuestDatasetIntegrity(), []);

  // Player Skills State (All 24 skills)
  const skillNames = useMemo(() => Object.values(OSRS_SKILL_CODE_MAP), []);

  const [playerLevels, setPlayerLevels] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(LEVELS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    const initial: Record<string, number> = {};
    Object.values(OSRS_SKILL_CODE_MAP).forEach((s) => {
      initial[s] = s === 'Hitpoints' ? 10 : 70; // default 70s for convenient testing
    });
    return initial;
  });

  const [playerQp, setPlayerQp] = useState<number>(200);
  const [playerCombatLevel, setPlayerCombatLevel] = useState<number>(100);
  const [playerKudos, setPlayerKudos] = useState<number>(153);
  const [allowBoosts, setAllowBoosts] = useState<boolean>(false);

  // Completed Quests Set
  const [completedQuests, setCompletedQuests] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved));
    } catch {
      // ignore
    }
    return new Set<string>();
  });

  // UI Filters
  const [activeTab, setActiveTab] = useState<'checker' | 'profile' | 'miniquests'>('checker');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'f2p' | 'members'>('all');
  const [eligibilityFilter, setEligibilityFilter] = useState<'all' | 'eligible' | 'missing_skills' | 'missing_prereqs' | 'completed'>('all');
  const [expandedQuestId, setExpandedQuestId] = useState<string | null>('dragon-slayer-ii');

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LEVELS_STORAGE_KEY, JSON.stringify(playerLevels));
    } catch {
      // ignore
    }
  }, [playerLevels]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(Array.from(completedQuests)));
    } catch {
      // ignore
    }
  }, [completedQuests]);

  // Skill Level Handler
  const handleLevelChange = (skill: string, value: number) => {
    const minVal = skill === 'Hitpoints' ? 10 : 1;
    const clamped = Math.max(minVal, Math.min(99, Math.floor(value || 1)));
    setPlayerLevels((prev) => ({ ...prev, [skill]: clamped }));
  };

  // Presets
  const applyLevelPreset = (level: number) => {
    const updated: Record<string, number> = {};
    skillNames.forEach((s) => {
      updated[s] = s === 'Hitpoints' && level < 10 ? 10 : level;
    });
    setPlayerLevels(updated);
  };

  // Toggle Quest Completion
  const toggleQuestCompleted = (questName: string) => {
    setCompletedQuests((prev) => {
      const next = new Set(prev);
      const key = questName.toLowerCase();
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const markAllEligibleCompleted = () => {
    setCompletedQuests((prev) => {
      const next = new Set(prev);
      OSRS_QUESTS.forEach((q) => {
        const evaluation = evaluateQuestEligibility(
          q,
          playerLevels,
          playerQp,
          playerCombatLevel,
          playerKudos,
          next,
          allowBoosts
        );
        if (evaluation.canComplete) {
          next.add(q.name.toLowerCase());
        }
      });
      return next;
    });
  };

  const markAllF2pCompleted = () => {
    setCompletedQuests((prev) => {
      const next = new Set(prev);
      OSRS_QUESTS.filter((q) => !q.isMembers).forEach((q) => {
        next.add(q.name.toLowerCase());
      });
      return next;
    });
  };

  const resetAllCompleted = () => {
    setCompletedQuests(new Set());
  };

  // Evaluated Quests Cache
  const evaluatedQuests = useMemo(() => {
    return OSRS_QUESTS.map((q) => {
      const isDone = completedQuests.has(q.name.toLowerCase());
      const evaluation = evaluateQuestEligibility(
        q,
        playerLevels,
        playerQp,
        playerCombatLevel,
        playerKudos,
        completedQuests,
        allowBoosts
      );
      return {
        ...evaluation,
        isDone
      };
    });
  }, [playerLevels, playerQp, playerCombatLevel, playerKudos, completedQuests, allowBoosts]);

  // Overall Stats
  const summaryStats = useMemo(() => {
    const total = evaluatedQuests.length;
    const completedCount = evaluatedQuests.filter((q) => q.isDone).length;
    const eligibleCount = evaluatedQuests.filter((q) => !q.isDone && q.canComplete).length;
    const blockedCount = evaluatedQuests.filter((q) => !q.isDone && !q.canComplete).length;
    const completedQp = evaluatedQuests.filter((q) => q.isDone).reduce((acc, q) => acc + q.quest.qp, 0);

    return {
      total,
      completedCount,
      eligibleCount,
      blockedCount,
      completedQp,
      pctDone: +( (completedCount / total) * 100 ).toFixed(1)
    };
  }, [evaluatedQuests]);

  // Filtered List
  const filteredQuests = useMemo(() => {
    return evaluatedQuests.filter((item) => {
      // Membership filter
      if (filterType === 'f2p' && item.quest.isMembers) return false;
      if (filterType === 'members' && !item.quest.isMembers) return false;

      // Eligibility filter
      if (eligibilityFilter === 'completed' && !item.isDone) return false;
      if (eligibilityFilter === 'eligible' && (item.isDone || !item.canComplete)) return false;
      if (eligibilityFilter === 'missing_skills' && (item.isDone || item.skillGaps.length === 0)) return false;
      if (eligibilityFilter === 'missing_prereqs' && (item.isDone || item.missingPrereqs.length === 0)) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.quest.name.toLowerCase().includes(q);
        const matchesSkill = item.quest.skills.some((s) => s.skill.toLowerCase().includes(q));
        const matchesPrereq = item.quest.prerequisites.some((p) => p.name.toLowerCase().includes(q));
        if (!matchesName && !matchesSkill && !matchesPrereq) return false;
      }

      return true;
    });
  }, [evaluatedQuests, filterType, eligibilityFilter, searchQuery]);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner / Integrity Check Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-violet-950/60 border border-violet-500/30 rounded-lg text-violet-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                OSRS Quest Requirements Checker
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-600/40 text-emerald-300 font-mono">
                  192 Quests · 357 QP
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Evaluate quest eligibility, skill level gaps, recursive prerequisite trees, and Sailing/QP gates.
              </p>
            </div>
          </div>

          {/* Overall Completion Metric Card */}
          <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 p-3 rounded-lg text-xs font-mono">
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">Completed</span>
              <span className="text-white font-bold text-sm">
                {summaryStats.completedCount} / {summaryStats.total}
              </span>
            </div>
            <div className="h-7 w-px bg-slate-800" />
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">Quest Points</span>
              <span className="text-violet-400 font-bold text-sm">
                {summaryStats.completedQp} / 357 QP
              </span>
            </div>
            <div className="h-7 w-px bg-slate-800" />
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">Ready to Start</span>
              <span className="text-emerald-400 font-bold text-sm">
                {summaryStats.eligibleCount}
              </span>
            </div>
          </div>
        </div>

        {/* Tab & Filter Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('checker')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'checker'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Quest List ({filteredQuests.length})
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'profile'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Player Stats & Skills (24)
            </button>
            <button
              onClick={() => setActiveTab('miniquests')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'miniquests'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Miniquests Reference ({OSRS_MINIQUESTS.length})
            </button>
          </div>

          {/* Boost Toggle */}
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700">
            <input
              type="checkbox"
              checked={allowBoosts}
              onChange={(e) => setAllowBoosts(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-violet-500 focus:ring-0"
            />
            <span>
              Allow Boosts (<strong>+5</strong> on boostable skills only)
            </span>
          </label>
        </div>
      </div>

      {/* TAB 1: QUEST LIST & ELIGIBILITY CHECKER */}
      {activeTab === 'checker' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search 192 quests, skills (e.g. Sailing), or prereqs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>

              {/* Membership Toggle */}
              <div className="flex rounded-lg bg-slate-950 p-0.5 border border-slate-800">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                    filterType === 'all' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All (192)
                </button>
                <button
                  onClick={() => setFilterType('f2p')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                    filterType === 'f2p' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  F2P (25)
                </button>
                <button
                  onClick={() => setFilterType('members')}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                    filterType === 'members' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Members (167)
                </button>
              </div>

              {/* Eligibility Status Filter */}
              <select
                value={eligibilityFilter}
                onChange={(e) => setEligibilityFilter(e.target.value as any)}
                className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="eligible">Ready to Complete</option>
                <option value="missing_skills">Skill Gap Blocked</option>
                <option value="missing_prereqs">Prerequisite Blocked</option>
                <option value="completed">Already Completed</option>
              </select>
            </div>

            {/* Quick Bulk Actions */}
            <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
              <button
                onClick={markAllEligibleCompleted}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-[11px] text-slate-300 font-medium transition-colors"
                title="Mark all currently eligible quests as completed"
              >
                Mark Eligible Done
              </button>
              <button
                onClick={markAllF2pCompleted}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-[11px] text-slate-300 font-medium transition-colors"
              >
                Mark F2P Done
              </button>
              <button
                onClick={resetAllCompleted}
                className="px-2.5 py-1.5 bg-slate-950 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-800 rounded text-[11px] transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Quests Accordion List */}
          <div className="space-y-2">
            {filteredQuests.length === 0 ? (
              <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-xl text-slate-400 text-xs">
                No quests match your selected filter criteria.
              </div>
            ) : (
              filteredQuests.map((item) => {
                const { quest, isDone, canComplete, canStart, skillGaps, specialGaps, missingPrereqs, recursivePrereqs } = item;
                const isExpanded = expandedQuestId === quest.id;

                return (
                  <div
                    key={quest.id}
                    className={`border rounded-xl transition-all ${
                      isDone
                        ? 'bg-slate-900/60 border-slate-800/80 opacity-75'
                        : canComplete
                        ? 'bg-slate-900 border-emerald-500/40'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleQuestCompleted(quest.name)}
                          className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-950 border border-slate-700 hover:border-slate-500 text-transparent'
                          }`}
                          title={isDone ? 'Mark as Not Completed' : 'Mark as Completed'}
                        >
                          <CheckCircle2 className="w-4 h-4 fill-current" />
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className={`text-sm font-bold ${isDone ? 'line-through text-slate-400' : 'text-white'}`}>
                              {quest.name}
                            </h3>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                                quest.isMembers
                                  ? 'bg-violet-950 border border-violet-500/40 text-violet-300'
                                  : 'bg-amber-950 border border-amber-500/40 text-amber-300'
                              }`}
                            >
                              {quest.isMembers ? 'Members' : 'F2P'}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                              +{quest.qp} QP
                            </span>
                          </div>

                          {/* Quick summary line */}
                          <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                            {quest.skills.length === 0 ? (
                              <span>No skill requirements</span>
                            ) : (
                              <span>{quest.skills.length} skill requirements</span>
                            )}
                            {quest.prerequisites.length > 0 && (
                              <span>• {quest.prerequisites.length} direct prereqs</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        {/* Status Badge */}
                        {isDone ? (
                          <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            Completed
                          </span>
                        ) : canComplete ? (
                          <span className="px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Ready to Complete
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" />
                            {skillGaps.length > 0 && missingPrereqs.length > 0
                              ? `${skillGaps.length} skills & ${missingPrereqs.length} prereqs missing`
                              : skillGaps.length > 0
                              ? `${skillGaps.length} skill gap${skillGaps.length > 1 ? 's' : ''}`
                              : `${missingPrereqs.length} prereq${missingPrereqs.length > 1 ? 's' : ''} missing`}
                          </span>
                        )}

                        {/* Accordion Toggle */}
                        <button
                          onClick={() => setExpandedQuestId(isExpanded ? null : quest.id)}
                          className="p-1 text-slate-400 hover:text-white transition-colors"
                          title="Expand details"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Details Pane */}
                    {isExpanded && (
                      <div className="p-4 bg-slate-950/70 border-t border-slate-800 text-xs space-y-4">
                        {/* Skill Requirements Grid */}
                        <div>
                          <span className="font-semibold text-slate-300 block mb-2 uppercase tracking-wider text-[11px]">
                            Skill Requirements ({quest.skills.length})
                          </span>
                          {quest.skills.length === 0 ? (
                            <p className="text-slate-500">None required.</p>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                              {quest.skills.map((s) => {
                                const current = playerLevels[s.skill] || 1;
                                const isMet = allowBoosts && s.boostable ? current + 5 >= s.level : current >= s.level;

                                return (
                                  <div
                                    key={s.skill}
                                    className={`p-2 rounded-lg border flex items-center justify-between ${
                                      isMet
                                        ? 'bg-slate-900 border-slate-800 text-slate-300'
                                        : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                                    }`}
                                  >
                                    <div>
                                      <div className="font-semibold text-slate-200">{s.skill}</div>
                                      <div className="text-[10px] text-slate-500">
                                        Req: {s.level} · You: {current}
                                        {!s.boostable && (
                                          <span className="text-amber-400 font-semibold ml-1">(unboostable)</span>
                                        )}
                                      </div>
                                    </div>
                                    {isMet ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    ) : (
                                      <XCircle className="w-4 h-4 text-rose-400" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Special Gates (QP, Combat, Kudos) */}
                        {quest.special.length > 0 && (
                          <div>
                            <span className="font-semibold text-slate-300 block mb-2 uppercase tracking-wider text-[11px]">
                              Special Gates
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {quest.special.map((sp, idx) => {
                                let label = '';
                                let current = 0;
                                if (sp.type === 'qp') {
                                  label = 'Quest Points';
                                  current = playerQp;
                                } else if (sp.type === 'combat') {
                                  label = 'Combat Level';
                                  current = playerCombatLevel;
                                } else if (sp.type === 'kudos') {
                                  label = 'Museum Kudos';
                                  current = playerKudos;
                                }
                                const isMet = current >= sp.value;

                                return (
                                  <div
                                    key={idx}
                                    className={`p-2.5 rounded-lg border flex items-center justify-between ${
                                      isMet
                                        ? 'bg-slate-900 border-slate-800 text-slate-300'
                                        : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                                    }`}
                                  >
                                    <div>
                                      <span className="font-semibold">{label}</span>
                                      <div className="text-[10px] text-slate-500">
                                        Req: {sp.value} · Current: {current}
                                      </div>
                                    </div>
                                    {isMet ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    ) : (
                                      <XCircle className="w-4 h-4 text-rose-400" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Direct Prerequisites */}
                        <div>
                          <span className="font-semibold text-slate-300 block mb-2 uppercase tracking-wider text-[11px]">
                            Direct Prerequisite Quests ({quest.prerequisites.length})
                          </span>
                          {quest.prerequisites.length === 0 ? (
                            <p className="text-slate-500">None required (starting quest).</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {quest.prerequisites.map((p, idx) => {
                                const isCompleted = completedQuests.has(p.name.toLowerCase());

                                return (
                                  <span
                                    key={idx}
                                    onClick={() => toggleQuestCompleted(p.name)}
                                    className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer flex items-center gap-1.5 transition-colors ${
                                      isCompleted
                                        ? 'bg-emerald-950/40 border-emerald-600/40 text-emerald-300'
                                        : p.isMiniquest
                                        ? 'bg-amber-950/40 border-amber-600/40 text-amber-300 hover:border-amber-500'
                                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                                    }`}
                                  >
                                    {isCompleted ? (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>{p.name}{p.isMiniquest ? ' (Miniquest)' : ''}</span>
                                      </>
                                    ) : (
                                      <>
                                        <XCircle className="w-3.5 h-3.5 text-rose-400" />
                                        <span>{p.name}{p.isMiniquest ? ' (Miniquest)' : ''}</span>
                                      </>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Recursive Full Tree */}
                        {recursivePrereqs.length > quest.prerequisites.length && (
                          <div className="pt-2 border-t border-slate-800/80 text-[11px]">
                            <span className="text-slate-400 font-semibold block mb-1">
                              Full Transitive Prerequisite Chain ({recursivePrereqs.length} quests total):
                            </span>
                            <div className="text-slate-500 flex flex-wrap gap-1 leading-relaxed">
                              {recursivePrereqs.map((r, i) => (
                                <span
                                  key={i}
                                  className={completedQuests.has(r.toLowerCase()) ? 'text-emerald-400' : 'text-slate-400'}
                                >
                                  {r}{i < recursivePrereqs.length - 1 ? ' · ' : ''}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PLAYER PROFILE & SKILL LEVELS */}
      {activeTab === 'profile' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-violet-400" />
                Player Stats Matrix (All 24 OSRS Skills)
              </h3>
              <p className="text-xs text-slate-400">
                Update your levels or pick quick presets to check completion feasibility across the entire quest catalog.
              </p>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyLevelPreset(1)}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-xs text-slate-300 transition-colors"
              >
                Level 1s
              </button>
              <button
                type="button"
                onClick={() => applyLevelPreset(50)}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-xs text-slate-300 transition-colors"
              >
                Base 50s
              </button>
              <button
                type="button"
                onClick={() => applyLevelPreset(70)}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded text-xs text-slate-300 transition-colors"
              >
                Base 70s
              </button>
              <button
                type="button"
                onClick={() => applyLevelPreset(99)}
                className="px-2.5 py-1 bg-violet-900/60 hover:bg-violet-800/80 border border-violet-600/40 rounded text-xs text-violet-200 transition-colors"
              >
                Maxed (99s)
              </button>
            </div>
          </div>

          {/* Special Gates Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Current Quest Points (QP)
              </label>
              <input
                type="number"
                min={0}
                max={357}
                value={playerQp}
                onChange={(e) => setPlayerQp(Math.max(0, Math.min(357, parseInt(e.target.value) || 0)))}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-white font-mono text-sm focus:border-violet-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Dragon Slayer II requires 200 QP</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Combat Level
              </label>
              <input
                type="number"
                min={3}
                max={126}
                value={playerCombatLevel}
                onChange={(e) => setPlayerCombatLevel(Math.max(3, Math.min(126, parseInt(e.target.value) || 3)))}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-white font-mono text-sm focus:border-violet-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Dream Mentor requires Combat 85</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Museum Kudos
              </label>
              <input
                type="number"
                min={0}
                max={200}
                value={playerKudos}
                onChange={(e) => setPlayerKudos(Math.max(0, Math.min(200, parseInt(e.target.value) || 0)))}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-white font-mono text-sm focus:border-violet-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Bone Voyage requires 100 Kudos</span>
            </div>
          </div>

          {/* 24 Skills Grid */}
          <div>
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-3">
              Skill Levels (1–99)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {skillNames.map((skill) => (
                <div key={skill} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                  <label className="block text-[11px] font-medium text-slate-400 mb-1 truncate">
                    {skill}
                  </label>
                  <input
                    type="number"
                    min={skill === 'Hitpoints' ? 10 : 1}
                    max={99}
                    value={playerLevels[skill] || 1}
                    onChange={(e) => handleLevelChange(skill, parseInt(e.target.value))}
                    className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded text-white font-mono text-center text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MINIQUESTS REFERENCE */}
      {activeTab === 'miniquests' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              OSRS Miniquests Reference (Separated Group)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Per task rules, miniquests are kept strictly separate from the main 192 quests / 357 QP totals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {OSRS_MINIQUESTS.map((mq, idx) => {
              const isDone = completedQuests.has(mq.name.toLowerCase());
              return (
                <div
                  key={idx}
                  onClick={() => toggleQuestCompleted(mq.name)}
                  className={`p-3 rounded-lg border space-y-1 cursor-pointer transition-colors ${
                    isDone
                      ? 'bg-emerald-950/20 border-emerald-600/40'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 ${isDone ? 'text-emerald-400' : 'text-slate-600'}`}
                      />
                      <span className={`font-bold ${isDone ? 'text-emerald-300 line-through' : 'text-amber-300'}`}>
                        {mq.name}
                      </span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 font-mono">
                      0 QP (Miniquest)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed pl-6">{mq.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
