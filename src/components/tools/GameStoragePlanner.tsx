/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  HardDrive,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import {
  StorageGameEntry,
  analyzeStoragePlan,
  calculateDecimalGbInWindowsGib
} from '../../data/pcAndDeviceToolsData';

export default function GameStoragePlanner() {
  const [freeSpaceInput, setFreeSpaceInput] = useState<string>('');
  const [newGameName, setNewGameName] = useState<string>('');
  const [newGameSizeInput, setNewGameSizeInput] = useState<string>('');
  const [games, setGames] = useState<StorageGameEntry[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 600,
    height: 28,
    dpr: 1
  });

  const parsedFreeSpace = useMemo<number | null>(() => {
    if (freeSpaceInput.trim() === '') return null;
    const n = Number(freeSpaceInput);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }, [freeSpaceInput]);

  const plan = useMemo(
    () => analyzeStoragePlan(parsedFreeSpace ?? 0, games),
    [parsedFreeSpace, games]
  );

  const drawCapacityBar = useCallback(() => {
    const canvas = barCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    const freeGb = parsedFreeSpace ?? 0;
    const totalGb = plan.totalNeededGb;

    if (freeGb > 0 && totalGb > 0) {
      const ratio = Math.min(1, totalGb / freeGb);
      ctx.fillStyle = plan.fits ? '#8b5cf6' : '#f43f5e';
      ctx.fillRect(0, 0, Math.round(width * ratio), height);
    } else if (totalGb > 0 && freeGb === 0) {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }, [parsedFreeSpace, plan.fits, plan.totalNeededGb]);

  const syncBarCanvas = useCallback(() => {
    const canvas = barCanvasRef.current;
    const wrapper = barWrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(240, Math.floor(rect.width));
    const height = 28;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
    drawCapacityBar();
  }, [drawCapacityBar]);

  useEffect(() => {
    syncBarCanvas();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncBarCanvas())
        : null;
    if (observer && barWrapperRef.current) {
      observer.observe(barWrapperRef.current);
    }
    return () => {
      if (observer) observer.disconnect();
    };
  }, [syncBarCanvas]);

  useEffect(() => {
    drawCapacityBar();
  }, [drawCapacityBar]);

  const handleAddGame = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newGameName.trim();
    const sizeNum = Number(newGameSizeInput);

    if (!trimmedName) {
      setFormError('Enter a game name before adding it to your storage plan.');
      return;
    }
    if (!Number.isFinite(sizeNum) || sizeNum <= 0) {
      setFormError('Enter a valid install size in GB greater than 0 copied from the store page.');
      return;
    }

    const nextEntry: StorageGameEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      sizeGb: Math.round(sizeNum * 100) / 100
    };

    setGames((prev) => [...prev, nextEntry]);
    setNewGameName('');
    setNewGameSizeInput('');
    setFormError(null);
  };

  const handleRemoveGame = (id: string) => {
    setGames((prev) => prev.filter((g) => g.id !== id));
  };

  const handleClearAll = () => {
    setGames([]);
    setFormError(null);
  };

  const removalSet = useMemo(() => new Set(plan.removalIds), [plan.removalIds]);
  const windowsGibEquivalent = useMemo(
    () => (parsedFreeSpace && parsedFreeSpace > 0 ? calculateDecimalGbInWindowsGib(parsedFreeSpace) : null),
    [parsedFreeSpace]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Game Storage Budget &amp; Removal Planner
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Copy each game&apos;s install size in GB straight from its store page — nothing is pre-filled
            </p>
          </div>
        </div>

        {games.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear List</span>
          </button>
        )}
      </div>

      {/* Drive Free Space + Add Game Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Free Space Card (4 cols) */}
        <div className="lg:col-span-4 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <label htmlFor="free-drive-gb" className="block text-sm font-bold text-[var(--text)]">
            Free Space on Drive (GB)
          </label>
          <input
            id="free-drive-gb"
            type="number"
            min="0"
            step="1"
            value={freeSpaceInput}
            onChange={(e) => setFreeSpaceInput(e.target.value)}
            placeholder="Enter free GB"
            className="field w-full text-base font-mono tabular-nums"
          />
          <p className="text-[11px] text-[var(--muted)] leading-relaxed">
            {windowsGibEquivalent !== null
              ? `If ${parsedFreeSpace?.toLocaleString()} GB is a decimal manufacturer label, Windows displays ≈ ${windowsGibEquivalent.toLocaleString()} GiB.`
              : 'Enter the free capacity available on your target drive in GB.'}
          </p>
        </div>

        {/* Add Game Row Form (8 cols) */}
        <form
          onSubmit={handleAddGame}
          className="lg:col-span-8 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-sm font-bold text-[var(--text)]">
              Add a Game From Its Store Page
            </span>
            <span className="text-[11px] text-[var(--muted)]">
              Copy exact size in GB from the game&apos;s store page
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label htmlFor="storage-game-name" className="sr-only">
                Game name
              </label>
              <input
                id="storage-game-name"
                type="text"
                value={newGameName}
                onChange={(e) => setNewGameName(e.target.value)}
                placeholder="Game title"
                className="field w-full text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="storage-game-size" className="sr-only">
                Install size in GB
              </label>
              <input
                id="storage-game-size"
                type="number"
                min="0.1"
                step="0.1"
                value={newGameSizeInput}
                onChange={(e) => setNewGameSizeInput(e.target.value)}
                placeholder="Size (GB)"
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="btn-primary w-full h-full min-h-[40px] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-rose-300 font-medium">
              {formError}
            </p>
          )}
        </form>
      </div>

      {/* Live Output Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Total Needed</span>
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)]">
            {plan.totalNeededGb.toLocaleString()} GB
          </span>
          <span className="text-[11px] text-[var(--muted)] block mt-0.5 tabular-nums">
            Across {plan.sortedGames.length} {plan.sortedGames.length === 1 ? 'game' : 'games'}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Drive Verdict</span>
          {parsedFreeSpace === null ? (
            <span className="text-base sm:text-lg font-bold text-[var(--muted)] block py-1">
              Enter free space
            </span>
          ) : plan.fits ? (
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-400 inline-flex items-center gap-1.5 py-0.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Fits on drive</span>
            </span>
          ) : (
            <span className="text-xl sm:text-2xl font-extrabold text-rose-400 inline-flex items-center gap-1.5 py-0.5">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>Does not fit</span>
            </span>
          )}
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            {parsedFreeSpace === null
              ? 'Space Left / Shortfall'
              : plan.fits
              ? 'Space Left'
              : 'Shortfall'}
          </span>
          {parsedFreeSpace === null ? (
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--muted)]">
              —
            </span>
          ) : plan.fits ? (
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-400">
              {plan.spaceLeftGb.toLocaleString()} GB
            </span>
          ) : (
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-rose-400">
              −{plan.shortfallGb.toLocaleString()} GB
            </span>
          )}
        </div>
      </div>

      {/* Capacity Progress Bar */}
      {parsedFreeSpace !== null && plan.totalNeededGb > 0 && (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
          <div className="flex justify-between text-xs font-mono tabular-nums text-[var(--muted)]">
            <span>Needed: {plan.totalNeededGb.toLocaleString()} GB</span>
            <span>Free space: {parsedFreeSpace.toLocaleString()} GB</span>
          </div>
          <div
            ref={barWrapperRef}
            className="w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b19]"
          >
            <canvas
              ref={barCanvasRef}
              aria-label="Drive space allocation bar"
              className="w-full h-[28px] block"
            />
          </div>
        </div>
      )}

      {/* Removal Helper Callout (when total needed > free space) */}
      {parsedFreeSpace !== null && !plan.fits && plan.removalGames.length > 0 && (
        <div
          role="region"
          aria-label="Removal helper"
          className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-200 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Remove at least these (largest first)</span>
            </div>
            <span className="text-xs font-mono tabular-nums text-amber-100">
              Clears {plan.removalFreedGb.toLocaleString()} GB for a {plan.shortfallGb.toLocaleString()} GB shortfall
            </span>
          </div>

          <p className="text-xs text-amber-100/90 leading-relaxed">
            Removing these games from the top of the largest-first list covers your {plan.shortfallGb.toLocaleString()} GB shortfall so the remaining games fit:
          </p>

          <div className="flex flex-wrap gap-2">
            {plan.removalGames.map((g) => (
              <span
                key={g.id}
                className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-amber-500/40 text-xs font-semibold text-amber-100 font-mono tabular-nums"
              >
                {g.name} ({g.sizeGb.toLocaleString()} GB)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sorted Game List (Largest First) */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Your Games (Sorted Largest-First)
          </h3>
          <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
            {plan.sortedGames.length} {plan.sortedGames.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {plan.sortedGames.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <HardDrive className="w-7 h-7 text-[var(--muted)] mx-auto" />
            <p className="text-sm font-semibold text-[var(--text-soft)]">
              No games added yet
            </p>
            <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
              Enter your drive&apos;s free space above and add each game name with the install size copied from its store page.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {plan.sortedGames.map((game) => {
              const flaggedForRemoval = parsedFreeSpace !== null && !plan.fits && removalSet.has(game.id);
              return (
                <li
                  key={game.id}
                  className={`px-5 py-3 flex items-center justify-between gap-4 transition-colors ${
                    flaggedForRemoval ? 'bg-white/[0.02] opacity-55' : ''
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span
                      className={`text-sm font-semibold truncate ${
                        flaggedForRemoval ? 'line-through text-[var(--muted)]' : 'text-[var(--text)]'
                      }`}
                    >
                      {game.name}
                    </span>
                    {flaggedForRemoval && (
                      <span className="text-[11px] font-semibold text-amber-300 shrink-0">
                        (Suggested removal)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]">
                      {game.sizeGb.toLocaleString()} GB
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGame(game.id)}
                      aria-label={`Remove ${game.name}`}
                      className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-rose-300 hover:border-rose-500/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Verified Units Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[var(--text-soft)] block mb-1">
            Why a 1,000 GB Drive Shows ≈ 931 GiB in Windows
          </span>
          <p>
            Drive sizes are decimal (1 GB = 1,000,000,000 bytes); Windows displays binary GiB (1 GiB = 1,073,741,824 bytes), so a 1,000 GB drive shows ≈ 931 GiB.
          </p>
        </div>
      </div>
    </div>
  );
}
