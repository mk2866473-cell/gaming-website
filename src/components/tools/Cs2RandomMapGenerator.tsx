/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Dices, MapPin, RotateCcw, Shuffle } from 'lucide-react';
import {
  CS2_MAP_POOL_CONFIG,
  Cs2MapEntry,
  drawRandomCs2Map,
} from '../../data/cs2CommunityToolsData';

export default function Cs2RandomMapGenerator() {
  const [enabledActiveIds, setEnabledActiveIds] = useState<string[]>(() =>
    CS2_MAP_POOL_CONFIG.activeDutyMaps.map((m) => m.id)
  );
  const [enabledCustomIds, setEnabledCustomIds] = useState<string[]>([]);
  const [noRepeatMode, setNoRepeatMode] = useState<boolean>(true);
  const [seenMapIds, setSeenMapIds] = useState<string[]>([]);

  const [pickedMap, setPickedMap] = useState<Cs2MapEntry | null>(
    CS2_MAP_POOL_CONFIG.activeDutyMaps[3]
  );
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [history, setHistory] = useState<Cs2MapEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const rollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) {
        window.clearInterval(rollTimerRef.current);
      }
    };
  }, []);

  const enabledMaps = useMemo<Cs2MapEntry[]>(() => {
    const activeSet = new Set(enabledActiveIds);
    const customSet = new Set(enabledCustomIds);
    return [
      ...CS2_MAP_POOL_CONFIG.activeDutyMaps.filter((m) => activeSet.has(m.id)),
      ...CS2_MAP_POOL_CONFIG.customOfficialDefusalMaps.filter((m) => customSet.has(m.id)),
    ];
  }, [enabledActiveIds, enabledCustomIds]);

  const unseenCount = useMemo(() => {
    if (!noRepeatMode) return enabledMaps.length;
    const seenSet = new Set(seenMapIds);
    const remaining = enabledMaps.filter((m) => !seenSet.has(m.id)).length;
    return remaining === 0 ? enabledMaps.length : remaining;
  }, [enabledMaps, seenMapIds, noRepeatMode]);

  const toggleActiveMap = (id: string) => {
    setEnabledActiveIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setNotice(null);
  };

  const toggleCustomMap = (id: string) => {
    setEnabledCustomIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setNotice(null);
  };

  const resetActiveDefaults = () => {
    setEnabledActiveIds(CS2_MAP_POOL_CONFIG.activeDutyMaps.map((m) => m.id));
    setEnabledCustomIds([]);
    setSeenMapIds([]);
    setNotice('Restored default 7 Active Duty maps.');
  };

  const runPick = (forceNoRepeat?: boolean) => {
    if (isRolling || enabledMaps.length === 0) return;

    const effectiveNoRepeat = forceNoRepeat ?? noRepeatMode;
    setNotice(null);
    setIsRolling(true);

    let step = 0;
    const totalSteps = 8;

    if (rollTimerRef.current !== null) {
      window.clearInterval(rollTimerRef.current);
    }

    rollTimerRef.current = window.setInterval(() => {
      const preview = enabledMaps[Math.floor(Math.random() * enabledMaps.length)];
      setPickedMap(preview);
      step += 1;

      if (step >= totalSteps) {
        if (rollTimerRef.current !== null) {
          window.clearInterval(rollTimerRef.current);
          rollTimerRef.current = null;
        }

        const outcome = drawRandomCs2Map(enabledMaps, seenMapIds, effectiveNoRepeat);
        if (outcome.picked) {
          setPickedMap(outcome.picked);
          setHistory((prev) => [outcome.picked!, ...prev].slice(0, 14));
        }
        setSeenMapIds(outcome.nextSeenMapIds);
        if (outcome.cycledReset) {
          setNotice(
            `All ${enabledMaps.length} enabled maps were picked once — started a fresh cycle.`
          );
        }
        setIsRolling(false);
      }
    }, 45);
  };

  const handleCopy = async () => {
    if (!pickedMap) return;
    try {
      await navigator.clipboard.writeText(pickedMap.name);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Dices className="w-4 h-4 shrink-0" />
            <span>{CS2_MAP_POOL_CONFIG.displayCopyLabel}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Random Map Generator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono tabular-nums text-[var(--text-soft)]">
            {enabledMaps.length} enabled · {unseenCount} left in cycle
          </span>
          <button
            type="button"
            onClick={resetActiveDefaults}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Pool</span>
          </button>
        </div>
      </div>

      {/* Map Pool Toggles */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-5">
        {/* 7 Active Duty Maps */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{CS2_MAP_POOL_CONFIG.displayCopyLabel}</span>
            </span>
            <button
              type="button"
              onClick={() =>
                setEnabledActiveIds(
                  enabledActiveIds.length === CS2_MAP_POOL_CONFIG.activeDutyMaps.length
                    ? []
                    : CS2_MAP_POOL_CONFIG.activeDutyMaps.map((m) => m.id)
                )
              }
              className="text-xs text-[var(--primary-light)] hover:underline"
            >
              {enabledActiveIds.length === CS2_MAP_POOL_CONFIG.activeDutyMaps.length
                ? 'Clear Active Duty'
                : 'Enable All 7'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {CS2_MAP_POOL_CONFIG.activeDutyMaps.map((map) => {
              const active = enabledActiveIds.includes(map.id);
              const alreadySeen = noRepeatMode && seenMapIds.includes(map.id);
              return (
                <button
                  key={map.id}
                  type="button"
                  onClick={() => toggleActiveMap(map.id)}
                  aria-pressed={active}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  <span>{map.name}</span>
                  {active && alreadySeen && (
                    <span className="text-[10px] opacity-80 font-mono">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Pool Additions (Train, Overpass, Vertigo) */}
        <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
          <span className="text-xs font-semibold text-[var(--text-soft)] block">
            Custom Pool Additions — Other Official Defusal Maps (Optional)
          </span>
          <div className="flex flex-wrap gap-2">
            {CS2_MAP_POOL_CONFIG.customOfficialDefusalMaps.map((map) => {
              const active = enabledCustomIds.includes(map.id);
              const alreadySeen = noRepeatMode && seenMapIds.includes(map.id);
              return (
                <button
                  key={map.id}
                  type="button"
                  onClick={() => toggleCustomMap(map.id)}
                  aria-pressed={active}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[rgba(139,92,246,0.2)] border-[var(--primary)] text-[var(--text)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  <span>{active ? `Added: ${map.name}` : `+ Add ${map.name}`}</span>
                  {active && alreadySeen && (
                    <span className="text-[10px] text-[var(--accent)] font-mono">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-4 border-t border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={isRolling || enabledMaps.length === 0}
              onClick={() => runPick()}
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Shuffle className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
              <span>Pick a map</span>
            </button>

            <button
              type="button"
              disabled={isRolling || enabledMaps.length === 0}
              onClick={() => {
                setNoRepeatMode(true);
                runPick(true);
              }}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4 text-[var(--accent)]" />
              <span>Pick again without repeats</span>
            </button>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[var(--text-soft)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={noRepeatMode}
              onChange={(e) => setNoRepeatMode(e.target.checked)}
              className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--primary)] focus:ring-[var(--primary)]"
            />
            <span>No-repeat mode (cycle enabled pool until exhausted)</span>
          </label>
        </div>

        {enabledMaps.length === 0 && (
          <p className="text-xs text-amber-400">
            Enable at least one map above to roll a pick.
          </p>
        )}
        {notice && <p className="text-xs text-[var(--accent)]">{notice}</p>}
      </div>

      {/* Pick Output Display */}
      {pickedMap && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono text-[var(--muted)] block">
              {pickedMap.group === 'active-duty'
                ? CS2_MAP_POOL_CONFIG.displayCopyLabel
                : 'Custom Official Defusal Addition'}
            </span>
            <div
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)] transition-opacity duration-150 ${
                isRolling ? 'opacity-65' : 'opacity-100'
              }`}
            >
              {pickedMap.name}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text)] flex items-center gap-1.5 self-start sm:self-center transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy Map Name'}</span>
          </button>
        </div>
      )}

      {/* Recent Picks History */}
      {history.length > 0 && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-soft)]">
              Recent Picks ({history.length})
            </span>
            <button
              type="button"
              onClick={() => {
                setHistory([]);
                setSeenMapIds([]);
                setNotice(null);
              }}
              className="text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              Clear History &amp; Cycle
            </button>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            {history.map((m, idx) => (
              <span key={`${m.id}-${idx}`} className="text-[var(--text-soft)]">
                <strong className="text-[var(--text)]">{m.name}</strong>{' '}
                <span className="text-[var(--muted)]">
                  ({m.group === 'active-duty' ? 'Active Duty' : 'Custom'})
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
