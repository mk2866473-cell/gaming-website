/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Dices,
  RefreshCw,
  Crosshair,
  Shield,
  Flame,
  Eye,
  Sparkles,
  Copy,
  Check,
  Info,
  Layers,
} from 'lucide-react';
import {
  LoadoutMode,
  LOADOUT_MODE_CONFIGS,
  RolledLoadout,
  LoadoutSlotKey,
  rollFullLoadout,
  rerollLoadoutSlot,
  PRIMARY_CATEGORIES,
  SECONDARY_CATEGORIES,
  LETHAL_ARCHETYPES,
  TACTICAL_ARCHETYPES,
  WILDCARD_CONCEPTS,
} from '../../data/codLoadoutAndStatsData';

export default function CodRandomLoadoutGenerator() {
  const [mode, setMode] = useState<LoadoutMode>('multiplayer');
  const [loadout, setLoadout] = useState<RolledLoadout>(() => rollFullLoadout('multiplayer'));
  const [rollCount, setRollCount] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const modeConfig = LOADOUT_MODE_CONFIGS[mode];

  const handleModeChange = (nextMode: LoadoutMode) => {
    setMode(nextMode);
    setLoadout(rollFullLoadout(nextMode));
    setRollCount((c) => c + 1);
  };

  const handleFullReroll = () => {
    setLoadout(rollFullLoadout(mode));
    setRollCount((c) => c + 1);
  };

  const handleSlotReroll = (slot: LoadoutSlotKey) => {
    setLoadout((prev) => rerollLoadoutSlot(prev, slot));
  };

  const handleCopyLoadout = () => {
    const lines = [
      `[Call of Duty Random Loadout — ${modeConfig.label}]`,
      `${modeConfig.primarySlotLabel}: ${loadout.primary}`,
      `${modeConfig.secondarySlotLabel}: ${loadout.secondary}`,
      `Lethal Archetype: ${loadout.lethal}`,
      `Tactical Archetype: ${loadout.tactical}`,
      modeConfig.hasWildcard && loadout.wildcard ? `Wildcard Concept: ${loadout.wildcard}` : null,
      modeConfig.challengeRule,
      `Rolled on GamingToolsHub.com/tools/cod-random-loadout-generator`,
    ].filter(Boolean);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header & Mode Switcher */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <Dices className="w-3.5 h-3.5" />
                Title-Agnostic Class Archetype Roller
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Call of Duty Random Loadout Generator</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Roll randomized weapon categories, lethal and tactical archetypes, and generic wildcard concepts across
              Multiplayer, Warzone, and Zombies without locked weapon names.
            </p>
          </div>

          <div className="flex items-center gap-2 self-stretch md:self-auto">
            {(['multiplayer', 'warzone', 'zombies'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleModeChange(m)}
                className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  mode === m
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-750'
                }`}
              >
                {LOADOUT_MODE_CONFIGS[m].label}
              </button>
            ))}
          </div>
        </div>

        {/* Challenge Rule Banner */}
        <div className="mt-4 p-4 rounded-xl bg-violet-950/30 border border-violet-800/40 text-xs text-violet-200/90 leading-relaxed flex items-start gap-3">
          <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white">Active Mode Challenge Rule:</span>{' '}
            {modeConfig.challengeRule}
          </div>
        </div>
      </div>

      {/* Rolled Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Primary / Starting Weapon Category */}
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-violet-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <Crosshair className="w-4 h-4" />
                {modeConfig.primarySlotLabel}
              </span>
              <span className="text-[11px] font-mono text-slate-500">Slot 1</span>
            </div>
            <div className="text-2xl font-extrabold text-white tracking-tight">{loadout.primary}</div>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'zombies'
                ? 'Equip any weapon belonging to this category in your starting slot.'
                : 'Select any unlocked weapon from this class for your primary slot.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSlotReroll('primary')}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-violet-400" />
            Reroll {mode === 'zombies' ? 'Starting Category' : 'Primary'}
          </button>
        </div>

        {/* Secondary Category */}
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-violet-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                {modeConfig.secondarySlotLabel}
              </span>
              <span className="text-[11px] font-mono text-slate-500">Slot 2</span>
            </div>
            <div className="text-2xl font-extrabold text-white tracking-tight">{loadout.secondary}</div>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'zombies'
                ? 'Use a wall-buy or Mystery Box pick matching this backup category.'
                : 'Pair your setup with any weapon inside this secondary class.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSlotReroll('secondary')}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            Reroll Secondary
          </button>
        </div>

        {/* Lethal Archetype */}
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-violet-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                Lethal Archetype
              </span>
              <span className="text-[11px] font-mono text-slate-500">Slot 3</span>
            </div>
            <div className="text-2xl font-extrabold text-white tracking-tight">{loadout.lethal}</div>
            <p className="text-xs text-slate-400 mt-1">
              Equip the corresponding lethal equipment type available in your match.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSlotReroll('lethal')}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-rose-400" />
            Reroll Lethal
          </button>
        </div>

        {/* Tactical Archetype */}
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-violet-500/40 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                Tactical Archetype
              </span>
              <span className="text-[11px] font-mono text-slate-500">Slot 4</span>
            </div>
            <div className="text-2xl font-extrabold text-white tracking-tight">{loadout.tactical}</div>
            <p className="text-xs text-slate-400 mt-1">
              Select the matching utility tactical item for clearing or repositioning.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSlotReroll('tactical')}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
            Reroll Tactical
          </button>
        </div>

        {/* Wildcard Concept (Multiplayer / Warzone only — dropped in Zombies) */}
        {modeConfig.hasWildcard && loadout.wildcard && (
          <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-violet-500/40 transition">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Wildcard Concept
                </span>
                <span className="text-[11px] font-mono text-slate-500">Slot 5</span>
              </div>
              <div className="text-2xl font-extrabold text-white tracking-tight">{loadout.wildcard}</div>
              <p className="text-xs text-slate-400 mt-1">
                Apply whichever slot modifier in your current title matches this generic rule concept.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSlotReroll('wildcard')}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              Reroll Wildcard
            </button>
          </div>
        )}

        {/* Action Control Tile */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/50 border border-violet-500/30 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-lg">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
                Full Loadout Controls
              </span>
              <span className="text-[11px] font-mono text-slate-400">Roll #{rollCount}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every roll samples strictly from verified weapon categories and equipment archetypes with zero specific
              game-locked item names.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleFullReroll}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
            >
              <Dices className="w-4 h-4" />
              Roll Complete Loadout
            </button>

            <button
              type="button"
              onClick={handleCopyLoadout}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  Copied Loadout to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Rolled Loadout
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Category Pool Reference */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Layers className="w-4 h-4 text-violet-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Active Category & Archetype Pools ({modeConfig.label} Mode)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div>
            <div className="font-semibold text-violet-300 mb-1.5">Primary ({PRIMARY_CATEGORIES.length})</div>
            <ul className="space-y-1 text-slate-400">
              {PRIMARY_CATEGORIES.map((item) => (
                <li key={item} className={item === loadout.primary ? 'text-white font-semibold' : ''}>
                  • {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-semibold text-indigo-300 mb-1.5">Secondary ({SECONDARY_CATEGORIES.length})</div>
            <ul className="space-y-1 text-slate-400">
              {SECONDARY_CATEGORIES.map((item) => (
                <li key={item} className={item === loadout.secondary ? 'text-white font-semibold' : ''}>
                  • {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-semibold text-rose-300 mb-1.5">Lethal ({LETHAL_ARCHETYPES.length})</div>
            <ul className="space-y-1 text-slate-400">
              {LETHAL_ARCHETYPES.map((item) => (
                <li key={item} className={item === loadout.lethal ? 'text-white font-semibold' : ''}>
                  • {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-semibold text-sky-300 mb-1.5">Tactical ({TACTICAL_ARCHETYPES.length})</div>
            <ul className="space-y-1 text-slate-400">
              {TACTICAL_ARCHETYPES.map((item) => (
                <li key={item} className={item === loadout.tactical ? 'text-white font-semibold' : ''}>
                  • {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-semibold text-amber-300 mb-1.5">
              Wildcard {modeConfig.hasWildcard ? `(${WILDCARD_CONCEPTS.length})` : '(Disabled in Zombies)'}
            </div>
            {modeConfig.hasWildcard ? (
              <ul className="space-y-1 text-slate-400">
                {WILDCARD_CONCEPTS.map((item) => (
                  <li key={item} className={item === loadout.wildcard ? 'text-white font-semibold' : ''}>
                    • {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">Zombies drops the Wildcard slot and frames Primary as Starting Weapon.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
