/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Dices,
  Filter,
  RotateCcw,
  Shuffle,
  Users,
} from 'lucide-react';
import {
  RandomAgentRoleFilter,
  VALORANT_AGENTS_ROSTER,
  VALORANT_AGENT_ROLES,
  ValorantAgentIdentity,
  drawRandomValorantAgents,
  filterValorantAgents,
} from '../../data/valorantCommunityToolsData';

export default function ValorantRandomAgentGenerator() {
  const [roleFilter, setRoleFilter] = useState<RandomAgentRoleFilter>('any');
  const [excludeShown, setExcludeShown] = useState<boolean>(true);
  const [shownIds, setShownIds] = useState<Set<string>>(new Set());

  const [mode, setMode] = useState<'single' | 'team'>('single');
  const [singleResult, setSingleResult] = useState<ValorantAgentIdentity | null>(
    VALORANT_AGENTS_ROSTER[1]
  );
  const [teamResults, setTeamResults] = useState<ValorantAgentIdentity[]>([]);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [history, setHistory] = useState<ValorantAgentIdentity[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const rollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) {
        window.clearInterval(rollTimerRef.current);
      }
    };
  }, []);

  const totalMatching = useMemo(
    () => filterValorantAgents(roleFilter, new Set()).length,
    [roleFilter]
  );

  const remainingPool = useMemo(
    () => filterValorantAgents(roleFilter, excludeShown ? shownIds : new Set()),
    [roleFilter, excludeShown, shownIds]
  );

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const handleResetPool = () => {
    setShownIds(new Set());
    setNotice(null);
  };

  const handleRollSingle = () => {
    if (isRolling) return;
    setNotice(null);

    let activeExcluded = excludeShown ? shownIds : new Set<string>();
    let candidatePool = filterValorantAgents(roleFilter, activeExcluded);

    if (candidatePool.length === 0) {
      // Automatically cycle fresh once all filtered agents have been seen
      activeExcluded = new Set();
      setShownIds(new Set());
      candidatePool = filterValorantAgents(roleFilter, activeExcluded);
      setNotice('All filtered agents were shown — started a fresh pool.');
    }

    setMode('single');
    setIsRolling(true);

    let step = 0;
    const steps = 8;
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
    }

    rollTimerRef.current = window.setInterval(() => {
      const preview = candidatePool[Math.floor(Math.random() * candidatePool.length)];
      setSingleResult(preview);
      step += 1;

      if (step >= steps) {
        if (rollTimerRef.current !== null) {
          window.clearInterval(rollTimerRef.current);
          rollTimerRef.current = null;
        }
        const { drawn } = drawRandomValorantAgents(roleFilter, 1, activeExcluded);
        const finalPick = drawn[0] || preview;
        setSingleResult(finalPick);
        setIsRolling(false);

        if (excludeShown && finalPick) {
          setShownIds((prev) => {
            const next = new Set(prev);
            next.add(finalPick.id);
            return next;
          });
        }
        if (finalPick) {
          setHistory((prev) => [finalPick, ...prev].slice(0, 12));
        }
      }
    }, 45);
  };

  const handleRollFive = () => {
    if (isRolling) return;
    setNotice(null);

    let activeExcluded = excludeShown ? shownIds : new Set<string>();
    let pool = filterValorantAgents(roleFilter, activeExcluded);

    if (pool.length < 5) {
      activeExcluded = new Set();
      setShownIds(new Set());
      pool = filterValorantAgents(roleFilter, activeExcluded);
      setNotice('Remaining unseen pool had fewer than 5 agents — reset pool for 5 distinct picks.');
    }

    setMode('team');
    setIsRolling(true);

    let step = 0;
    const steps = 8;
    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
    }

    rollTimerRef.current = window.setInterval(() => {
      const { drawn: tempTeam } = drawRandomValorantAgents(roleFilter, 5, activeExcluded);
      setTeamResults(tempTeam);
      step += 1;

      if (step >= steps) {
        if (rollTimerRef.current !== null) {
          window.clearInterval(rollTimerRef.current);
          rollTimerRef.current = null;
        }
        const { drawn } = drawRandomValorantAgents(roleFilter, 5, activeExcluded);
        setTeamResults(drawn);
        setIsRolling(false);

        if (excludeShown) {
          setShownIds((prev) => {
            const next = new Set(prev);
            drawn.forEach((a) => next.add(a.id));
            return next;
          });
        }
      }
    }, 45);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Dices className="w-4 h-4 shrink-0" />
            <span>30 Roster Agents · Names &amp; Roles Only · Distinct 5-Player Rolls</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant Random Agent Generator
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)]">
            Pool: {remainingPool.length} / {totalMatching} available
          </span>
          {excludeShown && shownIds.size > 0 && (
            <button
              type="button"
              onClick={handleResetPool}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Shown</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters & Action Bar */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-soft)] flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[var(--primary-light)]" />
              <span>Filter by Agent Role</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRoleFilter('any')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  roleFilter === 'any'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-[var(--text)] border border-[var(--border)]'
                }`}
              >
                Any Role ({VALORANT_AGENTS_ROSTER.length})
              </button>
              {VALORANT_AGENT_ROLES.map((role) => {
                const count = VALORANT_AGENTS_ROSTER.filter((a) => a.role === role).length;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      roleFilter === role
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-[var(--text)] border border-[var(--border)]'
                    }`}
                  >
                    {role} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[var(--text-soft)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={excludeShown}
              onChange={(e) => setExcludeShown(e.target.checked)}
              className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)] focus:ring-[var(--primary)]"
            />
            <span>Exclude already-shown until pool resets</span>
          </label>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap gap-3">
          <button
            type="button"
            disabled={isRolling}
            onClick={handleRollSingle}
            className="px-5 py-2.5 rounded-xl text-sm font-bold bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-2 transition-colors disabled:opacity-60"
          >
            <Shuffle className={`w-4 h-4 ${isRolling && mode === 'single' ? 'animate-spin' : ''}`} />
            <span>Roll 1 Agent</span>
          </button>

          <button
            type="button"
            disabled={isRolling}
            onClick={handleRollFive}
            className="px-5 py-2.5 rounded-xl text-sm font-bold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-2 transition-colors disabled:opacity-60"
          >
            <Users className="w-4 h-4 text-[var(--accent)]" />
            <span>Roll 5 (Team Mode)</span>
          </button>
        </div>

        {notice && (
          <p className="text-xs text-[var(--accent)]">{notice}</p>
        )}
      </div>

      {/* Output Stage */}
      {mode === 'single' && singleResult && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono text-[var(--muted)] block">
              Selected Agent · {singleResult.role}
            </span>
            <div
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)] transition-opacity duration-150 ${
                isRolling ? 'opacity-70' : 'opacity-100'
              }`}
            >
              {singleResult.name}
            </div>
            <p className="text-sm font-medium text-[var(--primary-light)]">
              {singleResult.role}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(`${singleResult.name} (${singleResult.role})`, 'single')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 self-start sm:self-center transition-colors"
          >
            {copiedKey === 'single' ? (
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedKey === 'single' ? 'Copied' : 'Copy Pick'}</span>
          </button>
        </div>
      )}

      {mode === 'team' && teamResults.length > 0 && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">
                5 Distinct Agents ({roleFilter === 'any' ? 'All Roles' : roleFilter})
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Uniform random draw without duplicates — agent names and role tags only.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  teamResults.map((a, idx) => `${idx + 1}. ${a.name} (${a.role})`).join('\n'),
                  'team'
                )
              }
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'team' ? (
                <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'team' ? 'Copied List' : 'Copy 5 Picks'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {teamResults.map((agent, index) => (
              <div
                key={agent.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-1.5"
              >
                <span className="text-[11px] font-mono text-[var(--muted)] block">
                  Slot {index + 1}
                </span>
                <div className="text-base font-bold text-[var(--text)] truncate">
                  {agent.name}
                </div>
                <div className="text-xs font-medium text-[var(--primary-light)]">
                  {agent.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Rolls (Names + Role only) */}
      {history.length > 0 && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Recent Single Rolls
            </span>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            {history.map((item, idx) => (
              <span key={`${item.id}-${idx}`} className="text-[var(--text-soft)]">
                <strong className="text-[var(--text)]">{item.name}</strong>{' '}
                <span className="text-[var(--muted)]">({item.role})</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
