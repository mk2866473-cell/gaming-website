import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Shuffle,
  RotateCcw,
  Copy,
  Check,
  Filter,
  Sparkles,
  Layers,
  Shield,
  Zap,
  Target
} from 'lucide-react';
import {
  LOL_CHAMPIONS,
  LolChampionItem,
  LolChampionRole,
  LolChampionDifficulty
} from '../../data/lolGeneratorsQuizData';

const ROLE_OPTIONS: { id: 'any' | LolChampionRole; label: string }[] = [
  { id: 'any', label: 'All Roles' },
  { id: 'top', label: 'Top' },
  { id: 'jungle', label: 'Jungle' },
  { id: 'mid', label: 'Mid' },
  { id: 'bot', label: 'Bot / ADC' },
  { id: 'support', label: 'Support' }
];

const DIFFICULTY_OPTIONS: { id: 'any' | LolChampionDifficulty; label: string }[] = [
  { id: 'any', label: 'All Difficulties' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' }
];

export default function LolRandomChampionGenerator() {
  const [selectedRole, setSelectedRole] = useState<'any' | LolChampionRole>('any');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'any' | LolChampionDifficulty>('any');
  const [excludeAlreadyShown, setExcludeAlreadyShown] = useState<boolean>(false);

  // Roll states
  const [currentSingle, setCurrentSingle] = useState<LolChampionItem | null>(null);
  const [currentBench, setCurrentBench] = useState<LolChampionItem[]>([]);
  const [mode, setMode] = useState<'single' | 'bench'>('single');
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [shownChampionIds, setShownChampionIds] = useState<Set<string>>(new Set());
  const [rollHistory, setRollHistory] = useState<LolChampionItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const rollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Filter pool based on selected options
  const eligiblePool = useMemo(() => {
    return LOL_CHAMPIONS.filter((c) => {
      if (selectedRole !== 'any' && !c.roles.includes(selectedRole)) {
        return false;
      }
      if (selectedDifficulty !== 'any' && c.difficulty !== selectedDifficulty) {
        return false;
      }
      return true;
    });
  }, [selectedRole, selectedDifficulty]);

  // Available pool taking "exclude already shown" into account
  const availablePool = useMemo(() => {
    if (!excludeAlreadyShown) return eligiblePool;
    const remaining = eligiblePool.filter((c) => !shownChampionIds.has(c.id));
    return remaining;
  }, [eligiblePool, excludeAlreadyShown, shownChampionIds]);

  // Reset shown list if pool changes or user toggles
  const handleResetShown = () => {
    setShownChampionIds(new Set());
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Perform single random champion draw with visual roll animation
  const handleRollSingle = () => {
    if (isRolling) return;
    const pool = availablePool.length > 0 ? availablePool : eligiblePool;
    if (pool.length === 0) return;

    setIsRolling(true);
    setMode('single');

    let counter = 0;
    const maxSteps = 12;
    if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);

    rollIntervalRef.current = setInterval(() => {
      const tempPick = pool[Math.floor(Math.random() * pool.length)];
      setCurrentSingle(tempPick);
      counter++;

      if (counter >= maxSteps) {
        if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
        // Final draw
        const finalPick = pool[Math.floor(Math.random() * pool.length)];
        setCurrentSingle(finalPick);
        setIsRolling(false);

        // Update tracking
        setShownChampionIds((prev) => new Set(prev).add(finalPick.id));
        setRollHistory((prev) => [finalPick, ...prev.filter((p) => p.id !== finalPick.id)].slice(0, 10));
      }
    }, 45);
  };

  // Perform "Roll 5" bench draw (5 distinct champions from filtered pool)
  const handleRollBench = () => {
    if (isRolling) return;
    const pool = availablePool.length >= 5 ? availablePool : eligiblePool;
    if (pool.length === 0) return;

    setIsRolling(true);
    setMode('bench');

    let counter = 0;
    const maxSteps = 10;
    if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);

    rollIntervalRef.current = setInterval(() => {
      // Random preview
      const shuffledPreview = [...pool].sort(() => 0.5 - Math.random()).slice(0, Math.min(5, pool.length));
      setCurrentBench(shuffledPreview);
      counter++;

      if (counter >= maxSteps) {
        if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
        // Final selection: sample distinct champions without replacement
        const finalDraw: LolChampionItem[] = [];
        const copyPool = [...pool];
        const drawCount = Math.min(5, copyPool.length);

        for (let i = 0; i < drawCount; i++) {
          const randIdx = Math.floor(Math.random() * copyPool.length);
          const chosen = copyPool.splice(randIdx, 1)[0];
          finalDraw.push(chosen);
        }

        setCurrentBench(finalDraw);
        setIsRolling(false);

        // Update tracking
        setShownChampionIds((prev) => {
          const next = new Set(prev);
          finalDraw.forEach((c) => next.add(c.id));
          return next;
        });
        setRollHistory((prev) => {
          const newEntries = finalDraw.filter((fd) => !prev.some((p) => p.id === fd.id));
          return [...newEntries, ...prev].slice(0, 10);
        });
      }
    }, 50);
  };

  // Initial draw on mount
  useEffect(() => {
    if (!currentSingle && eligiblePool.length > 0) {
      const initial = eligiblePool[Math.floor(Math.random() * eligiblePool.length)];
      setCurrentSingle(initial);
    }
  }, [eligiblePool]);

  // Clean up interval
  useEffect(() => {
    return () => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Filters & Mode Configuration Panel */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--border)]">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)] flex items-center gap-2">
              <Filter className="w-5 h-5 text-indigo-500" />
              Pool Filters & Roll Rules
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Select lane role and mechanical difficulty to constrain your pool, or draw across all champions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1.5 rounded-lg bg-[var(--surface)] text-[var(--text-secondary)] font-medium border border-[var(--border)]">
              Eligible in Pool: <strong className="text-[var(--text)]">{availablePool.length}</strong>
            </span>
            {excludeAlreadyShown && shownChampionIds.size > 0 && (
              <button
                type="button"
                onClick={handleResetShown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 transition-all"
                title="Reset drawn history for the current session"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Pool ({shownChampionIds.size} drawn)
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Role Filter */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Lane / Role
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {ROLE_OPTIONS.map((opt) => {
                const active = selectedRole === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedRole(opt.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all text-center ${
                      active
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-[var(--border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Complexity
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const active = selectedDifficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedDifficulty(opt.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all text-center ${
                      active
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-[var(--border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Exclude Already Shown Toggle */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
              Draw Behavior
            </label>
            <div className="p-3 bg-[var(--surface)] border border-[var(--border)] rounded-xl flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">Exclude Drawn</p>
                <p className="text-xs text-[var(--text-secondary)]">No repeats in session until reset</p>
              </div>
              <input
                type="checkbox"
                checked={excludeAlreadyShown}
                onChange={(e) => setExcludeAlreadyShown(e.target.checked)}
                className="w-5 h-5 rounded border-gray-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRollSingle}
            disabled={isRolling || availablePool.length === 0}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-indigo-500/25 transition-all text-sm"
          >
            <Shuffle className={`w-4 h-4 ${isRolling && mode === 'single' ? 'animate-spin' : ''}`} />
            Roll 1 Champion
          </button>

          <button
            type="button"
            onClick={handleRollBench}
            disabled={isRolling || availablePool.length === 0}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
          >
            <Layers className={`w-4 h-4 ${isRolling && mode === 'bench' ? 'animate-spin' : ''}`} />
            Roll 5 (ARAM / Bench Mode)
          </button>
        </div>
      </div>

      {/* Main Result Display */}
      {mode === 'single' && currentSingle && (
        <div className="bg-gradient-to-br from-indigo-950/30 via-[var(--card)] to-[var(--card)] border-2 border-indigo-500/40 rounded-3xl p-8 shadow-xl text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500" />

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Random Roll Pick
          </div>

          <h3 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4 drop-shadow-sm">
            {currentSingle.name}
          </h3>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {currentSingle.roles.map((r) => (
              <span
                key={r}
                className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-800 text-indigo-300 border border-indigo-500/30"
              >
                {r}
              </span>
            ))}
            <span
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border ${
                currentSingle.difficulty === 'easy'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : currentSingle.difficulty === 'medium'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}
            >
              {currentSingle.difficulty} Complexity
            </span>
          </div>

          <div className="max-w-xl mx-auto p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] mb-6 text-sm text-[var(--text-secondary)] leading-relaxed">
            <span className="font-semibold text-[var(--text)] block mb-1">Playstyle Overview:</span>
            {currentSingle.archetypeReason}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => copyToClipboard(currentSingle.name, currentSingle.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] border border-[var(--border)] transition-all shadow-sm"
            >
              {copiedId === currentSingle.id ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Copied Champion!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span>Copy Name</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleRollSingle}
              disabled={isRolling}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              <span>Reroll</span>
            </button>
          </div>
        </div>
      )}

      {/* Bench Mode Display (5 Distinct Champions) */}
      {mode === 'bench' && currentBench.length > 0 && (
        <div className="bg-[var(--card)] border-2 border-indigo-500/40 rounded-3xl p-6 md:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[var(--border)]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 mb-2">
                <Layers className="w-3.5 h-3.5" />
                Bench Draw (ARAM / Team Pool)
              </div>
              <h3 className="text-xl font-bold text-[var(--text)]">
                5 Distinct Picks ({selectedRole === 'any' ? 'Any Lane' : selectedRole.toUpperCase()})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                const namesText = currentBench.map((c) => c.name).join(', ');
                copyToClipboard(namesText, 'bench-all');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--text)] border border-[var(--border)] transition-all self-start sm:self-auto"
            >
              {copiedId === 'bench-all' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied All 5!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  <span>Copy All 5</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {currentBench.map((champ, idx) => (
              <div
                key={champ.id}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-indigo-500/50 transition-all flex flex-col justify-between text-left group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-400">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(champ.name, champ.id)}
                      className="p-1 rounded text-[var(--text-secondary)] hover:text-white hover:bg-slate-700 transition-colors"
                      title="Copy champion name"
                    >
                      {copiedId === champ.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  <h4 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {champ.name}
                  </h4>
                  <div className="flex flex-wrap gap-1 my-2">
                    {champ.roles.map((r) => (
                      <span key={r} className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-800 text-indigo-300">
                        {r}
                      </span>
                    ))}
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        champ.difficulty === 'easy'
                          ? 'text-emerald-400'
                          : champ.difficulty === 'medium'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {champ.difficulty}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] line-clamp-3 mt-2 leading-relaxed border-t border-[var(--border)] pt-2">
                  {champ.archetypeReason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent History */}
      {rollHistory.length > 0 && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Recent Draws (Session History)
            </h4>
            <span className="text-xs text-[var(--text-secondary)]">Click to copy</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {rollHistory.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => copyToClipboard(h.name, h.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-[var(--text)] transition-all"
              >
                {copiedId === h.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <span className="text-indigo-400">•</span>
                )}
                <span>{h.name}</span>
                <span className="text-[10px] text-[var(--text-secondary)] uppercase">({h.roles[0]})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Guide & Technical Notes Card */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-[var(--text)] mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          Uniform Pool Drawing & Reroll Methodology
        </h3>
        <ul className="text-sm text-[var(--text-secondary)] space-y-2 leading-relaxed list-disc list-inside">
          <li>
            <strong className="text-[var(--text)]">Lane Role & Difficulty Constraints:</strong> Each roll evaluates the live filtered subset and draws uniformly at random from available champions.
          </li>
          <li>
            <strong className="text-[var(--text)]">Distinct Bench Draws:</strong> Roll 5 mode draws five non-repeating champions without replacement, replicating an ARAM team bench or challenge roster.
          </li>
          <li>
            <strong className="text-[var(--text)]">Names Only:</strong> Uses verified lane roles and mechanical difficulty classifications without volatile patch statistics or tier rankings.
          </li>
        </ul>
      </div>
    </div>
  );
}
