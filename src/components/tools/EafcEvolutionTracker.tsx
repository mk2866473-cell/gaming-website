/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  TrackedEvolution,
  computeEvolutionProgress,
  computeOverallEvolutionSummary,
  validateSavedEvolutions,
} from '../../data/eafcSquadAndEvolutionData';

const LOCAL_STORAGE_KEY = 'eafc-evolution-tracker-v1';

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const DEFAULT_STARTER_EVOLUTIONS: TrackedEvolution[] = [
  {
    id: 'evo-starter-1',
    name: 'Evolution 1',
    objectives: [
      { id: 'obj-1', text: 'Objective 1', completed: false },
      { id: 'obj-2', text: 'Objective 2', completed: false },
      { id: 'obj-3', text: 'Objective 3', completed: false },
    ],
  },
];

interface InitialEvolutionState {
  evolutions: TrackedEvolution[];
  loadWarning: string | null;
}

function loadSavedEvolutions(): InitialEvolutionState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return { evolutions: DEFAULT_STARTER_EVOLUTIONS, loadWarning: null };
    }
    const parsed: unknown = JSON.parse(raw);
    const validated = validateSavedEvolutions(parsed, DEFAULT_STARTER_EVOLUTIONS);
    return {
      evolutions: validated.evolutions,
      loadWarning: validated.wasCorrupted
        ? 'Some invalid or corrupted saved Evolution data in your browser was safely repaired.'
        : null,
    };
  } catch {
    return {
      evolutions: DEFAULT_STARTER_EVOLUTIONS,
      loadWarning: 'Saved Evolution data was corrupted and reset to starter defaults.',
    };
  }
}

export default function EafcEvolutionTracker() {
  const [initialState] = useState<InitialEvolutionState>(() => loadSavedEvolutions());
  const [evolutions, setEvolutions] = useState<TrackedEvolution[]>(initialState.evolutions);
  const [loadWarning, setLoadWarning] = useState<string | null>(initialState.loadWarning);
  const [newEvolutionName, setNewEvolutionName] = useState('');
  const [newObjectiveByEvoId, setNewObjectiveByEvoId] = useState<Record<string, string>>({});

  // Sync to localStorage matching the site's existing tracker pattern
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(evolutions));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [evolutions]);

  const overallSummary = useMemo(
    () => computeOverallEvolutionSummary(evolutions),
    [evolutions]
  );

  const handleAddEvolution = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEvolutionName.trim();
    const name = trimmed || `Evolution ${evolutions.length + 1}`;
    const newEvo: TrackedEvolution = {
      id: createId('evo'),
      name,
      objectives: [{ id: createId('obj'), text: 'Objective 1', completed: false }],
    };
    setEvolutions((prev) => [newEvo, ...prev]);
    setNewEvolutionName('');
  };

  const handleRenameEvolution = (evoId: string, name: string) => {
    setEvolutions((prev) =>
      prev.map((evo) => (evo.id === evoId ? { ...evo, name } : evo))
    );
  };

  const handleRemoveEvolution = (evoId: string) => {
    setEvolutions((prev) => prev.filter((evo) => evo.id !== evoId));
  };

  const handleAddObjective = (evoId: string) => {
    const draft = (newObjectiveByEvoId[evoId] || '').trim();
    const targetEvo = evolutions.find((e) => e.id === evoId);
    const nextNum = (targetEvo?.objectives.length || 0) + 1;
    const text = draft || `Objective ${nextNum}`;

    setEvolutions((prev) =>
      prev.map((evo) =>
        evo.id === evoId
          ? {
              ...evo,
              objectives: [
                ...evo.objectives,
                { id: createId('obj'), text, completed: false },
              ],
            }
          : evo
      )
    );
    setNewObjectiveByEvoId((prev) => ({ ...prev, [evoId]: '' }));
  };

  const handleToggleObjective = (evoId: string, objId: string) => {
    setEvolutions((prev) =>
      prev.map((evo) =>
        evo.id === evoId
          ? {
              ...evo,
              objectives: evo.objectives.map((o) =>
                o.id === objId ? { ...o, completed: !o.completed } : o
              ),
            }
          : evo
      )
    );
  };

  const handleEditObjectiveText = (evoId: string, objId: string, text: string) => {
    setEvolutions((prev) =>
      prev.map((evo) =>
        evo.id === evoId
          ? {
              ...evo,
              objectives: evo.objectives.map((o) =>
                o.id === objId ? { ...o, text } : o
              ),
            }
          : evo
      )
    );
  };

  const handleRemoveObjective = (evoId: string, objId: string) => {
    setEvolutions((prev) =>
      prev.map((evo) =>
        evo.id === evoId
          ? {
              ...evo,
              objectives: evo.objectives.filter((o) => o.id !== objId),
            }
          : evo
      )
    );
  };

  const handleReset = () => {
    setEvolutions(DEFAULT_STARTER_EVOLUTIONS);
    setLoadWarning(null);
    setNewEvolutionName('');
    setNewObjectiveByEvoId({});
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              EA FC Evolution Tracker
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Add your own Evolution names and custom objective checklists below — saves locally in your browser with zero hardcoded Evolution names or stat caps.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Tracker
        </button>
      </div>

      {loadWarning && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{loadWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => setLoadWarning(null)}
            className="text-[11px] font-semibold text-amber-300 hover:underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Overall Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-violet-500/10 border border-violet-500/40 rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-violet-300 block">
            Overall Progress
          </span>
          <span className="text-3xl font-extrabold font-mono text-violet-300 tabular-nums mt-1 block">
            {overallSummary.overallPercent}%
          </span>
          <div className="h-1.5 rounded-full bg-[var(--bg)] overflow-hidden mt-2">
            <div
              className="h-full rounded-full bg-violet-400 transition-all"
              style={{ width: `${overallSummary.overallPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
            Objectives Completed
          </span>
          <span className="text-3xl font-extrabold font-mono text-emerald-400 tabular-nums mt-1 block">
            {overallSummary.completedObjectives} / {overallSummary.totalObjectives}
          </span>
          <span className="text-[11px] text-[var(--muted)] block mt-1">
            Across all tracked Evolutions
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
            Evolutions Finished
          </span>
          <span className="text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums mt-1 block">
            {overallSummary.completedEvolutions} / {overallSummary.totalEvolutions}
          </span>
          <span className="text-[11px] text-[var(--muted)] block mt-1">
            All checklist rows ticked
          </span>
        </div>
      </div>

      {/* Add New Evolution Form */}
      <form
        onSubmit={handleAddEvolution}
        className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          maxLength={60}
          value={newEvolutionName}
          onChange={(e) => setNewEvolutionName(e.target.value)}
          aria-label="New Evolution name"
          placeholder="Enter Evolution name (e.g. Left Back Upgrade, Striker EVO)..."
          className="flex-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Evolution
        </button>
      </form>

      {/* Evolutions List */}
      {evolutions.length > 0 ? (
        <div className="space-y-4">
          {evolutions.map((evo) => {
            const progress = computeEvolutionProgress(evo);
            const draftObj = newObjectiveByEvoId[evo.id] || '';

            return (
              <div
                key={evo.id}
                className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4"
              >
                {/* Evolution Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      maxLength={60}
                      value={evo.name}
                      onChange={(e) => handleRenameEvolution(evo.id, e.target.value)}
                      aria-label="Evolution name"
                      className="w-full bg-transparent border border-transparent hover:border-[var(--border)] focus:border-violet-500 focus:bg-[var(--surface)] rounded-lg px-2 py-1 text-base font-bold text-[var(--text)] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span
                        className={`text-sm font-extrabold font-mono tabular-nums ${
                          progress.isComplete ? 'text-emerald-400' : 'text-violet-300'
                        }`}
                      >
                        {progress.percentComplete}%
                      </span>
                      <span className="text-[11px] font-mono text-[var(--muted)] ml-2 tabular-nums">
                        ({progress.completedCount}/{progress.totalCount})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveEvolution(evo.id)}
                      aria-label={`Delete ${evo.name}`}
                      className="p-1.5 rounded-lg bg-[var(--surface)] hover:bg-rose-500/20 border border-[var(--border)] hover:border-rose-500/40 text-[var(--muted)] hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-2 rounded-full bg-[var(--surface)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      progress.isComplete ? 'bg-emerald-400' : 'bg-violet-500'
                    }`}
                    style={{ width: `${progress.percentComplete}%` }}
                  />
                </div>

                {/* Objective Rows */}
                <div className="space-y-2">
                  {evo.objectives.map((obj) => (
                    <div
                      key={obj.id}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-colors ${
                        obj.completed
                          ? 'bg-emerald-500/10 border-emerald-500/35'
                          : 'bg-[var(--surface)] border-[var(--border)]'
                      }`}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={obj.completed}
                        onClick={() => handleToggleObjective(evo.id, obj.id)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                          obj.completed
                            ? 'bg-emerald-500 border-emerald-400 text-white'
                            : 'bg-[var(--bg)] border-[var(--border)] hover:border-violet-400'
                        }`}
                      >
                        {obj.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>

                      <input
                        type="text"
                        maxLength={120}
                        value={obj.text}
                        onChange={(e) =>
                          handleEditObjectiveText(evo.id, obj.id, e.target.value)
                        }
                        aria-label="Objective description"
                        className={`flex-1 bg-transparent text-xs sm:text-sm focus:outline-none ${
                          obj.completed
                            ? 'line-through text-[var(--muted)]'
                            : 'text-[var(--text)]'
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() => handleRemoveObjective(evo.id, obj.id)}
                        aria-label="Remove objective"
                        className="p-1 rounded-md text-[var(--muted)] hover:text-rose-300 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Objective Row */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    maxLength={120}
                    value={draftObj}
                    onChange={(e) =>
                      setNewObjectiveByEvoId((prev) => ({
                        ...prev,
                        [evo.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddObjective(evo.id);
                      }
                    }}
                    placeholder="Type a new objective row (e.g. Play 3 matches)..."
                    className="flex-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddObjective(evo.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-bold text-violet-300 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Objective
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[var(--text)]">
            No Evolutions tracked yet.
          </p>
          <p className="text-xs text-[var(--muted)]">
            Enter an Evolution name above to start building your custom objective checklist.
          </p>
        </div>
      )}
    </div>
  );
}
