/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Timer,
  Clock,
  Play,
  Trash2,
  AlertTriangle,
  Info,
  Calendar,
  Search,
  CheckCircle2,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import {
  OSRS_CROP_TIMERS,
  OsrsCropTimerItem,
  OsrsCropCategory,
  formatDurationMinutes,
  calculateEarliestReadyTime
} from '../../data/osrsFarmingBirdhouseData';

interface ActiveTrackerItem {
  id: string; // unique instance id
  cropId: string;
  cropName: string;
  categoryLabel: string;
  plantedAtMs: number;
  minGrowMinutes: number;
  playerOffsetMinutes: number;
  earliestReadyMs: number;
}

const STORAGE_KEY = 'osrs_farming_active_timers';

export default function OsrsFarmingTickTimer(): React.JSX.Element {
  // Global & Offset Configuration
  const [playerOffsetMinutes, setPlayerOffsetMinutes] = useState<number>(0);
  const [selectedCropId, setSelectedCropId] = useState<string>('crop-herbs');

  // Time Setup for Instant Calculator
  const [useCurrentTime, setUseCurrentTime] = useState<boolean>(true);
  const [customPlantTime, setCustomPlantTime] = useState<string>(() => {
    const now = new Date();
    // format as YYYY-MM-DDTHH:mm
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  });

  // Filter / Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<OsrsCropCategory | 'all'>('all');

  // Active Timers State
  const [activeTimers, setActiveTimers] = useState<ActiveTrackerItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  // Current Wall Clock Time Ticker (updates every 10 seconds)
  const [nowMs, setNowMs] = useState<number>(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Save active timers to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeTimers));
    } catch {
      // ignore
    }
  }, [activeTimers]);

  // Selected Crop Item
  const currentCrop = useMemo(
    () => OSRS_CROP_TIMERS.find((c) => c.id === selectedCropId) || OSRS_CROP_TIMERS[0],
    [selectedCropId]
  );

  // Planted Timestamp
  const plantTimestampMs = useMemo(() => {
    if (useCurrentTime) return nowMs;
    const parsed = new Date(customPlantTime).getTime();
    return isNaN(parsed) ? nowMs : parsed;
  }, [useCurrentTime, customPlantTime, nowMs]);

  // Quick Calculator Result
  const quickCalc = useMemo(() => {
    return calculateEarliestReadyTime(
      plantTimestampMs,
      currentCrop.minGrowMinutes,
      playerOffsetMinutes
    );
  }, [plantTimestampMs, currentCrop.minGrowMinutes, playerOffsetMinutes]);

  // Add to Active Timers
  const handleStartTimer = (crop: OsrsCropTimerItem) => {
    const planted = Date.now();
    const ready = calculateEarliestReadyTime(planted, crop.minGrowMinutes, playerOffsetMinutes);
    const newTimer: ActiveTrackerItem = {
      id: `${crop.id}-${Date.now()}`,
      cropId: crop.id,
      cropName: crop.name,
      categoryLabel: crop.categoryLabel,
      plantedAtMs: planted,
      minGrowMinutes: crop.minGrowMinutes,
      playerOffsetMinutes,
      earliestReadyMs: ready.earliestReadyMs
    };
    setActiveTimers((prev) => [newTimer, ...prev]);
  };

  const handleRemoveTimer = (id: string) => {
    setActiveTimers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearAllTimers = () => {
    setActiveTimers([]);
  };

  // Filtered crop table
  const filteredCrops = useMemo(() => {
    return OSRS_CROP_TIMERS.filter((c) => {
      if (selectedCategory !== 'all' && c.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.categoryLabel.toLowerCase().includes(q) ||
          (c.note && c.note.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  // Format Helper
  const formatTime = (ms: number): string => {
    const d = new Date(ms);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatDate = (ms: number): string => {
    const d = new Date(ms);
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-950/60 border border-indigo-500/30 rounded-lg text-indigo-400">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                OSRS Farming Tick Timer
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-900/60 border border-indigo-600/40 text-indigo-300 font-mono">
                  Growth Cycles
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Calculates minimum grow times and earliest ready windows based on global growth ticks and personal offsets.
              </p>
            </div>
          </div>

          {/* Player Offset Calibration Box */}
          <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-lg space-y-1.5 min-w-[280px]">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Player Tick Offset
              </span>
              <span className="font-mono font-bold text-indigo-400">
                +{playerOffsetMinutes} min
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              value={playerOffsetMinutes}
              onChange={(e) => setPlayerOffsetMinutes(parseInt(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="text-[10px] text-slate-500 flex justify-between">
              <span>0 min (Standard/Min)</span>
              <span>Max ~30 min offset</span>
            </div>
          </div>
        </div>

        {/* Design Notice Banner */}
        <div className="mt-4 p-3 bg-slate-950/80 border border-slate-800 rounded-lg text-xs text-slate-400 leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-300">Honest Tick Window Architecture:</strong> In OSRS, growth ticks run on a global clock with a per-player offset (up to ~30 min, persistent per player). Planting time alone does NOT give an exact ready time—this timer presents results as <strong>&quot;earliest ready&quot;</strong> (minimum grow time) and accounts for the player&apos;s growth window.
          </div>
        </div>
      </div>

      {/* SECTION 1: QUICK CROP CALCULATOR & READY TIME */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              Quick Grow Time Lookup
            </h3>

            {/* Crop Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Select Crop
              </label>
              <select
                value={selectedCropId}
                onChange={(e) => setSelectedCropId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:border-indigo-500 focus:outline-none"
              >
                {OSRS_CROP_TIMERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.categoryLabel}] {c.name} — {formatDurationMinutes(c.minGrowMinutes)}
                  </option>
                ))}
              </select>
            </div>

            {/* Plant Time Option */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Planting Time
              </label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setUseCurrentTime(true)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border text-center transition-colors ${
                    useCurrentTime
                      ? 'bg-indigo-950/70 border-indigo-500 text-indigo-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Planted Right Now
                </button>
                <button
                  type="button"
                  onClick={() => setUseCurrentTime(false)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border text-center transition-colors ${
                    !useCurrentTime
                      ? 'bg-indigo-950/70 border-indigo-500 text-indigo-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Custom Time / Date
                </button>
              </div>

              {!useCurrentTime && (
                <input
                  type="datetime-local"
                  value={customPlantTime}
                  onChange={(e) => setCustomPlantTime(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs font-mono focus:border-indigo-500 focus:outline-none"
                />
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleStartTimer(currentCrop)}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow flex items-center justify-center gap-2 transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                Track This Crop in Active Timers
              </button>
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-400">Selected Crop:</span>
                <h3 className="text-base font-bold text-white">{currentCrop.name}</h3>
              </div>
              <span className="text-xs px-2.5 py-1 rounded bg-indigo-950 border border-indigo-500/40 text-indigo-300 font-mono">
                {currentCrop.stages} stages × {currentCrop.tickMinutes} min
              </span>
            </div>

            {/* Big Stat Callouts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                  Minimum Grow Time
                </span>
                <div className="text-3xl font-extrabold text-white font-mono mt-1">
                  {quickCalc.minDurationFormatted}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {currentCrop.minGrowMinutes} total minutes
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-indigo-950/50 via-slate-950 to-slate-950 rounded-xl border border-indigo-500/30">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-indigo-400 uppercase tracking-wider font-semibold">
                    Earliest Ready Time
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-900/60 text-indigo-300 font-bold">
                    WINDOW
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-indigo-300 font-mono mt-1">
                  {formatTime(quickCalc.earliestReadyMs)}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {formatDate(quickCalc.earliestReadyMs)}
                  {playerOffsetMinutes > 0 && (
                    <span className="text-slate-500">
                      {' '}
                      (Latest: {formatTime(quickCalc.latestWindowMs)})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Crop Notes / Conflicts */}
            {currentCrop.conflictNote && (
              <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Resolution / Conflict Note:</strong> {currentCrop.conflictNote}
                </div>
              </div>
            )}

            {currentCrop.note && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-400 leading-relaxed">
                ℹ️ {currentCrop.note}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: ACTIVE TIMERS DASHBOARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">
              Active Multi-Crop Tracker ({activeTimers.length})
            </h3>
          </div>
          {activeTimers.length > 0 && (
            <button
              onClick={handleClearAllTimers}
              className="text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All Timers
            </button>
          )}
        </div>

        {activeTimers.length === 0 ? (
          <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800/80 text-slate-500 text-xs">
            No active crop timers currently tracking. Click &quot;Track This Crop&quot; above or select any crop from the table below to start a live countdown.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeTimers.map((t) => {
              const elapsedMs = Math.max(0, nowMs - t.plantedAtMs);
              const totalMs = t.minGrowMinutes * 60 * 1000;
              const remainingMs = Math.max(0, t.earliestReadyMs - nowMs);
              const progressPct = Math.min(100, Math.floor((elapsedMs / totalMs) * 100));
              const isReady = remainingMs <= 0;

              const remainingMins = Math.ceil(remainingMs / (60 * 1000));
              const remainingFormatted = formatDurationMinutes(remainingMins);

              return (
                <div
                  key={t.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isReady
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                        {t.categoryLabel}
                      </span>
                      <h4 className="text-sm font-bold text-white">{t.cropName}</h4>
                    </div>
                    <button
                      onClick={() => handleRemoveTimer(t.id)}
                      className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                      title="Remove Timer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-2 mb-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isReady ? 'bg-emerald-400' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-baseline text-xs mb-1">
                    <span className="text-slate-400">
                      {isReady ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ready for Harvest!
                        </span>
                      ) : (
                        <span>{remainingFormatted} remaining</span>
                      )}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {progressPct}%
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 flex justify-between pt-2 border-t border-slate-800/80 mt-2">
                    <span>Planted: {formatTime(t.plantedAtMs)}</span>
                    <span className="text-indigo-300 font-mono font-semibold">
                      Earliest: {formatTime(t.earliestReadyMs)} ({formatDate(t.earliestReadyMs)})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 3: VERIFIED CROP TIMERS MASTER TABLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            Verified Growth Intervals & Stage Matrix
          </h3>

          {/* Search & Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search crops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none w-40"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="herbs">Herbs (20m tick)</option>
              <option value="regular_trees">Regular Trees (40m tick)</option>
              <option value="fruit_trees">Fruit Trees (160m tick)</option>
              <option value="allotments">Allotments (10m tick)</option>
              <option value="flowers">Flowers (5m tick)</option>
              <option value="hops">Hops (10m tick)</option>
              <option value="bushes">Bushes (20m tick)</option>
              <option value="hardwood_special">Hardwood & Special</option>
            </select>
          </div>
        </div>

        {/* Master Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Crop</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Req Lvl</th>
                <th className="py-2.5 px-3">Tick Interval</th>
                <th className="py-2.5 px-3">Stages</th>
                <th className="py-2.5 px-3">Minimum Grow Time</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredCrops.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-sans font-medium text-white">
                    {c.name}
                    {c.conflictNote && (
                      <span
                        className="ml-2 text-amber-400 text-[10px] cursor-help"
                        title={c.conflictNote}
                      >
                        ⚠️ Note
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-sans text-slate-400">{c.categoryLabel}</td>
                  <td className="py-2.5 px-3 text-slate-300">Lvl {c.level}</td>
                  <td className="py-2.5 px-3 text-indigo-300">{c.tickMinutes} min</td>
                  <td className="py-2.5 px-3 text-slate-300">{c.stages}</td>
                  <td className="py-2.5 px-3 text-emerald-400 font-bold">
                    {formatDurationMinutes(c.minGrowMinutes)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => handleStartTimer(c)}
                      className="px-2.5 py-1 bg-indigo-900/60 hover:bg-indigo-700/80 border border-indigo-600/50 rounded text-indigo-200 text-[11px] font-sans font-semibold transition-colors"
                    >
                      Track
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
