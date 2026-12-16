/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Target,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  Compass,
  Shuffle,
  ShieldCheck,
  ListFilter,
  Flame,
  Info,
} from 'lucide-react';

export type GameKey = 'fortnite' | 'apex' | 'warzone' | 'custom';

interface GamePreset {
  key: GameKey;
  name: string;
  badge: string;
  description: string;
  pois: string[];
}

const GAME_PRESETS: GamePreset[] = [
  {
    key: 'fortnite',
    name: 'Fortnite (Classic & Chapter POIs)',
    badge: 'Classic & Modern',
    description: 'Iconic landing spots across island chapters. (Examples rotate by season updates).',
    pois: [
      'Tilted Towers',
      'Retail Row',
      'Pleasant Park',
      'Salty Springs',
      'Lazy Lake',
      'Misty Meadows',
      'Holly Hedges',
      'Slurpy Swamp',
      'Mega City',
      'Grim Gate',
      'Restored Reels',
      'Mount Olympus',
    ],
  },
  {
    key: 'apex',
    name: 'Apex Legends (World’s Edge & Storm Point)',
    badge: 'BR Squads',
    description: 'High-tier loot vaults and contested stations. (Examples rotate by map pool rotation).',
    pois: [
      'Fragment East / West',
      'Climatizer',
      'Lava Siphon',
      'Thermal Station',
      'Mill (Storm Point)',
      'Barometer',
      'Zeus Station',
      'Checkpoint',
      'Epi-Center',
      'Countdown',
    ],
  },
  {
    key: 'warzone',
    name: 'Call of Duty: Warzone (Verdansk & Caldera Classic)',
    badge: 'Tactical Drop',
    description: 'High-risk hot drops and multi-story commercial zones. (Classic POI examples).',
    pois: [
      'Superstore',
      'Airport',
      'Downtown (Tavorsk District)',
      'Stadium',
      'Hospital',
      'Storage Town',
      'Military Base',
      'Promenade East / West',
      'Boneyard',
      'Dam',
    ],
  },
];

export default function DropSpotRandomizer() {
  const [selectedGame, setSelectedGame] = useState<GameKey>('fortnite');
  const [customText, setCustomText] = useState<string>('Bases\nAirfield\nPower Plant\nHarbor\nIndustrial Zone');
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  // Animation & Pick state
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [displayedSpot, setDisplayedSpot] = useState<string>('Click Spin to Drop!');
  const [lastPicked, setLastPicked] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ id: string; game: string; spot: string; time: string }>>([]);

  const [copied, setCopied] = useState<boolean>(false);

  // Current active POI array
  const currentPois = useMemo(() => {
    if (selectedGame === 'custom') {
      return customText
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    }
    const preset = GAME_PRESETS.find((p) => p.key === selectedGame);
    return preset ? preset.pois : GAME_PRESETS[0].pois;
  }, [selectedGame, customText]);

  // Secure RNG helper
  const getRandomItem = (arr: string[]): string => {
    if (arr.length === 0) return 'No POIs available';
    let available = arr;
    if (noRepeat && lastPicked && arr.length > 1) {
      available = arr.filter((item) => item !== lastPicked);
    }
    const idx = Math.floor(Math.random() * available.length);
    return available[idx];
  };

  // Spin animation handler
  const handleSpin = () => {
    if (isSpinning || currentPois.length === 0) return;
    setIsSpinning(true);

    let counter = 0;
    const maxTries = 14;
    const interval = setInterval(() => {
      const tempSpot = currentPois[Math.floor(Math.random() * currentPois.length)];
      setDisplayedSpot(tempSpot);
      counter++;

      if (counter >= maxTries) {
        clearInterval(interval);
        const finalSpot = getRandomItem(currentPois);
        setDisplayedSpot(finalSpot);
        setLastPicked(finalSpot);
        setIsSpinning(false);

        const newRecord = {
          id: Date.now().toString() + Math.random(),
          game: selectedGame === 'custom' ? 'Custom List' : GAME_PRESETS.find((p) => p.key === selectedGame)?.name || selectedGame,
          spot: finalSpot,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        };
        setHistory((prev) => [newRecord, ...prev].slice(0, 20));
      }
    }, 70);
  };

  // Reset Session
  const handleReset = () => {
    setDisplayedSpot('Click Spin to Drop!');
    setLastPicked(null);
    setHistory([]);
  };

  // Copy Summary
  const handleCopySummary = () => {
    const text = [
      `=== Battle Royale Drop Spot Randomizer Summary ===`,
      `Game Mode: ${selectedGame === 'custom' ? 'Custom POI List' : GAME_PRESETS.find((p) => p.key === selectedGame)?.name}`,
      `Last Picked Drop Zone: ${displayedSpot}`,
      `No-Repeat Filter: ${noRepeat ? 'Enabled' : 'Disabled'}`,
      ``,
      `--- Recent Drops ---`,
      ...history.slice(0, 5).map((h) => `• [${h.time}] ${h.game}: ${h.spot}`),
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Target className="w-3.5 h-3.5" />
              Squad Drop Randomizer
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3" />
              Seasonal POI Examples
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Battle Royale Drop Spot Randomizer
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Spin for random landing locations across Fortnite, Apex Legends, Warzone, or paste your own custom custom POI list.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
            title="Copy drop history"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition"
            title="Reset history"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Notice about seasonal rotation */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-4 flex items-start gap-3 text-slate-300 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-blue-300">
            Seasonal POI Rotation Notice
          </p>
          <p className="text-slate-400 leading-relaxed">
            Battle Royale map POIs rotate frequently with each new in-game season. The preset lists below are provided as <strong>common examples</strong>. You can also switch to <strong>Custom List</strong> mode to paste your own custom POIs or map locations.
          </p>
        </div>
      </div>

      {/* Main Grid: Game Selection & Controls (Left) and Spinner Display (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Game Presets & Options (5 cols) */}
        <div className="lg:col-span-5 space-y-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <Compass className="w-4 h-4 text-rose-400" />
            Select Game or Custom List
          </h2>

          {/* Game Selector Buttons */}
          <div className="space-y-2">
            {GAME_PRESETS.map((preset) => {
              const isSelected = selectedGame === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => setSelectedGame(preset.key)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    isSelected
                      ? 'bg-rose-950/60 border-rose-500 text-white ring-1 ring-rose-500/20'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs sm:text-sm">{preset.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {preset.pois.length} POIs
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    {preset.description}
                  </p>
                </button>
              );
            })}

            {/* Custom List Mode */}
            <button
              type="button"
              onClick={() => setSelectedGame('custom')}
              className={`w-full text-left p-3 rounded-xl border transition ${
                selectedGame === 'custom'
                  ? 'bg-rose-950/60 border-rose-500 text-white ring-1 ring-rose-500/20'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs sm:text-sm">Custom POI List (Paste Your Own)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {currentPois.length} active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Enter your own landing zones (one spot per line).
              </p>
            </button>
          </div>

          {/* Custom Textarea if custom mode */}
          {selectedGame === 'custom' && (
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <label className="text-xs font-semibold text-slate-300">
                Custom Drop Locations (One per line):
              </label>
              <textarea
                rows={5}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Enter locations..."
              />
            </div>
          )}

          {/* No Repeat Toggle */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-200">No-Repeat Filter</div>
              <div className="text-[11px] text-slate-400">Exclude the immediately preceding drop spot</div>
            </div>
            <button
              type="button"
              onClick={() => setNoRepeat(!noRepeat)}
              className={`w-12 h-6 rounded-full transition relative p-1 ${
                noRepeat ? 'bg-rose-600' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  noRepeat ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Right Column: Spinner Showcase & History (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Main Spinner Box */}
          <div className="bg-slate-900/90 rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-2xl text-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Selected Landing Zone
              </span>
              <div
                className={`text-3xl sm:text-5xl font-black font-mono tracking-tight text-white transition-all ${
                  isSpinning ? 'text-rose-400 scale-105 animate-pulse' : 'text-emerald-300'
                }`}
              >
                {displayedSpot}
              </div>
            </div>

            {/* Big Mobile-Friendly Spin Button */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || currentPois.length === 0}
              className="w-full max-w-md py-4 px-8 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-extrabold text-lg shadow-xl transition flex items-center justify-center gap-3 disabled:opacity-50 min-h-[56px]"
            >
              <Shuffle className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
              {isSpinning ? 'Randomizing Drop Spot...' : 'Spin / Pick Drop Zone'}
            </button>

            {currentPois.length === 0 && (
              <p className="text-xs text-rose-400 font-medium">
                Please add at least one drop location in custom mode!
              </p>
            )}
          </div>

          {/* Drop History */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-rose-400" />
              Recent Drop History (Last 20)
            </h3>

            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 font-mono">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-500 text-[10px]">{h.time}</span>
                    <span className="text-slate-400 text-[11px]">[{h.game}]</span>
                  </div>
                  <div className="font-extrabold text-emerald-300 text-sm">
                    {h.spot}
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <p className="text-xs text-slate-500 italic text-center py-4 font-sans">
                  No drops recorded yet. Spin above to pick your squad's first location!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
