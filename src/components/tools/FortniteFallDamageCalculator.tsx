/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, ShieldCheck, Heart, AlertTriangle, Sparkles, Check, Flame, Layers
} from 'lucide-react';
import { FORTNITE_CONSTANTS } from '../../data/fortniteData';

export default function FortniteFallDamageCalculator() {
  const [fallHeightTiles, setFallHeightTiles] = useState<number>(4);
  const [isRanked, setIsRanked] = useState<boolean>(true);
  const [hasGliderRedeploy, setHasGliderRedeploy] = useState<boolean>(false);
  const [hasLowGravityBuff, setHasLowGravityBuff] = useState<boolean>(false);
  const [isWaterLanding, setIsWaterLanding] = useState<boolean>(false);

  const stats = useMemo(() => {
    const tiles = Math.max(0, fallHeightTiles);
    const heightMeters = tiles * FORTNITE_CONSTANTS.TILE_HEIGHT_METERS;

    // Any active fall damage negation mechanic
    const isImmune = hasGliderRedeploy || hasLowGravityBuff || isWaterLanding;

    let rawDamage = 0;
    // Fortnite fall damage mechanics:
    // Safe under ~15m (approx <3.0 tiles) -> 0 damage
    // From ~15m: minimum 10 HP damage
    // At ~30m (approx ~5.9-6.0 tiles): fatal 100 HP threshold in Ranked
    if (!isImmune) {
      if (heightMeters < 15.0) {
        rawDamage = 0;
      } else if (heightMeters <= 30.0) {
        rawDamage = Math.round(10 + ((heightMeters - 15.0) / (30.0 - 15.0)) * (100 - 10));
      } else {
        rawDamage = Math.round(100 + (heightMeters - 30.0) * 12);
      }
    }

    // Since v40.40, Unranked fall damage is non-lethal and caps damage to leave player at least 1 HP
    let damage = rawDamage;
    let isNonLethalSave = false;

    if (!isImmune && rawDamage >= 100) {
      if (!isRanked) {
        damage = 99; // leaves at 1 HP
        isNonLethalSave = true;
      }
    }

    const isFatal = isRanked && damage >= 100;
    const remainingHp = isImmune ? 100 : Math.max(0, 100 - damage);

    return {
      tiles,
      heightMeters: heightMeters.toFixed(1),
      rawDamage,
      damage,
      isFatal,
      isNonLethalSave,
      isImmune,
      remainingHp
    };
  }, [fallHeightTiles, isRanked, hasGliderRedeploy, hasLowGravityBuff, isWaterLanding]);

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Mode Selector (Ranked vs Unranked v40.40) */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 rounded-xl border border-zinc-800">
        <button
          onClick={() => setIsRanked(true)}
          className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            isRanked ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Ranked Battle Royale (Fatal ≥ 30m)</span>
        </button>
        <button
          onClick={() => setIsRanked(false)}
          className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            !isRanked ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Unranked / Pubs (Non-Lethal 1 HP Rule since v40.40)</span>
        </button>
      </div>

      {/* Danger Status Banner */}
      {stats.isImmune ? (
        <div className="p-4 bg-emerald-950/50 border border-emerald-500/50 rounded-xl flex items-center justify-between gap-3 text-emerald-300">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-white">
                Fall Damage Completely Negated (0 Damage)
              </span>
              <p className="text-xs text-zinc-400 mt-0.5">
                Active low-gravity buff, glider redeploy, or water landing completely eliminates all impact damage regardless of height.
              </p>
            </div>
          </div>
          <span className="text-xl font-mono font-extrabold text-emerald-400">
            0 Dmg
          </span>
        </div>
      ) : stats.isFatal ? (
        <div className="p-4 bg-rose-950/80 border border-rose-500/60 rounded-xl flex items-center justify-between gap-3 text-rose-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 animate-pulse" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-white">
                Fatal Impact! Lethal Elimination in Ranked
              </span>
              <p className="text-xs text-rose-300 mt-0.5">
                Falling from {stats.tiles} build tiles ({stats.heightMeters}m) exceeds the lethal ~30m threshold in Ranked mode.
              </p>
            </div>
          </div>
          <span className="text-xl font-mono font-extrabold text-rose-400">
            {stats.damage} Dmg
          </span>
        </div>
      ) : stats.isNonLethalSave ? (
        <div className="p-4 bg-cyan-950/70 border border-cyan-500/60 rounded-xl flex items-center justify-between gap-3 text-cyan-200">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-cyan-400 flex-shrink-0" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-white">
                Non-Lethal Fall Rule Active (Survived with 1 HP)
              </span>
              <p className="text-xs text-cyan-300 mt-0.5">
                Since v40.40 in Unranked modes, mega-falls cap at 99 damage to preserve 1 HP instead of causing an instant wipeout.
              </p>
            </div>
          </div>
          <span className="text-xl font-mono font-extrabold text-cyan-300">
            -{stats.damage} HP (1 HP Left)
          </span>
        </div>
      ) : stats.damage > 0 ? (
        <div className="p-4 bg-amber-950/60 border border-amber-500/50 rounded-xl flex items-center justify-between gap-3 text-amber-200">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-white">
                Surviving Fall With Damage ({stats.damage} HP Lost)
              </span>
              <p className="text-xs text-amber-300 mt-0.5">
                Fall bypasses shields directly and depletes your green HP bar to {stats.remainingHp} HP (starts at min 10 HP at ~15m).
              </p>
            </div>
          </div>
          <span className="text-xl font-mono font-extrabold text-amber-400">
            -{stats.damage} HP
          </span>
        </div>
      ) : (
        <div className="p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-xl flex items-center justify-between gap-3 text-emerald-300">
          <div className="flex items-center gap-2.5">
            <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-white">
                Safe Fall Zone (0 Damage)
              </span>
              <p className="text-xs text-zinc-400 mt-0.5">
                Falls under 15 meters (under ~3 build tiles) deal zero impact damage.
              </p>
            </div>
          </div>
          <span className="text-xl font-mono font-extrabold text-emerald-400">
            0 Dmg
          </span>
        </div>
      )}

      {/* Inputs Slider & Tiles */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4" />
            Building Structure Height (Tiles)
          </label>
          <span className="text-xs font-mono text-zinc-300 font-bold">
            {stats.tiles} Tiles ({stats.heightMeters} meters)
          </span>
        </div>

        <input
          type="range"
          min="1"
          max="10"
          step="0.5"
          value={fallHeightTiles}
          onChange={(e) => setFallHeightTiles(parseFloat(e.target.value))}
          className="w-full accent-amber-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
        />

        <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
          <span>1 Tile (5.1m - Safe)</span>
          <span>~3 Tiles (15m - Min 10 HP)</span>
          <span>~6 Tiles (30m - Fatal ~100 HP)</span>
          <span>10 Tiles (51.2m Mega Fall)</span>
        </div>
      </div>

      {/* Active Fall Damage Immunity Buffs */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
          Active Fall Damage Immunity / Absorption
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={hasGliderRedeploy}
              onChange={(e) => setHasGliderRedeploy(e.target.checked)}
              className="w-4 h-4 rounded accent-purple-500 bg-zinc-950 border-zinc-700 cursor-pointer"
            />
            <div>
              <span className="font-bold text-purple-300 block">Glider Redeploy / Launch Pad</span>
              <span className="text-[10px] text-zinc-500">Airborne canopy redeployment</span>
            </div>
          </label>

          <label className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={hasLowGravityBuff}
              onChange={(e) => setHasLowGravityBuff(e.target.checked)}
              className="w-4 h-4 rounded accent-amber-500 bg-zinc-950 border-zinc-700 cursor-pointer"
            />
            <div>
              <span className="font-bold text-amber-300 block">Low-Gravity Jump / Crash Pad</span>
              <span className="text-[10px] text-zinc-500">Bouncing impact cushion</span>
            </div>
          </label>

          <label className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isWaterLanding}
              onChange={(e) => setIsWaterLanding(e.target.checked)}
              className="w-4 h-4 rounded accent-cyan-500 bg-zinc-950 border-zinc-700 cursor-pointer"
            />
            <div>
              <span className="font-bold text-cyan-300 block">Water / Bush Landing</span>
              <span className="text-[10px] text-zinc-500">Natural terrain impact negation</span>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
