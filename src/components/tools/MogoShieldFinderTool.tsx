/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Shield, AlertTriangle, Info } from 'lucide-react';

export default function MogoShieldFinderTool() {
  const [currentShields, setCurrentShields] = useState<number>(3);
  const [maxShields, setMaxShields] = useState<number>(5);
  const [unspentCashBillion, setUnspentCashBillion] = useState<number>(12.5);
  const [singleUpgradeCostBillion, setSingleUpgradeCostBillion] = useState<number>(1.2);

  const shieldCalculations = useMemo(() => {
    const missingShields = Math.max(0, maxShields - currentShields);

    // Classic 40-tile board has up to 4 active shield pickups (~1 in 10 tiles on average)
    const estRollsToRefill1x = missingShields * 10;

    // Repairing a damaged landmark after an unshielded Shutdown costs 50% of that landmark upgrade's cash
    const estShutdownRepairCost = (singleUpgradeCostBillion * 0.5).toFixed(2);
    const shieldsNeededNote =
      currentShields === 0
        ? '0 Shields — All built landmarks are exposed to Shutdown attacks!'
        : `${currentShields} Shutdown${currentShields > 1 ? 's' : ''} blocked before landmarks take damage.`;

    return {
      missingShields,
      estRollsToRefill1x,
      estShutdownRepairCost,
      shieldsNeededNote,
      hasHighUnspentCash: unspentCashBillion > 0
    };
  }, [currentShields, maxShields, unspentCashBillion, singleUpgradeCostBillion]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-red-900/20 to-zinc-900 border border-red-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
              Landmark Shutdown Defense (Does Not Block Bank Heists)
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Shield className="w-6 h-6 text-red-400" />
              Monopoly GO Landmark Shield Defense &amp; Risk Calculator
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Plan 1x Shield refills for Shutdown protection, check landmark repair costs (50% of upgrade cost), and manage Bank Heist exposure.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right">
            <div>
              <div className="text-xs text-zinc-400">Avg. Rolls to Refill (1x)</div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                ~{shieldCalculations.estRollsToRefill1x} Rolls
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Col: Shield Inputs */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-400" />
            1. Current Shield &amp; Board Status
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>Active Shields:</span>
                <span className="font-mono text-amber-300 font-bold">{currentShields} / {maxShields}</span>
              </label>
              <input
                type="range"
                min="0"
                max={maxShields}
                value={currentShields}
                onChange={e => setCurrentShields(parseInt(e.target.value, 10))}
                className="w-full accent-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 flex justify-between mb-1">
                  <span>Max Capacity (3–5):</span>
                  <span className="font-mono text-amber-300 font-bold">{maxShields}</span>
                </label>
                <input
                  type="number"
                  min="3"
                  max="5"
                  value={maxShields}
                  onChange={e => {
                    const nextMax = Math.min(5, Math.max(3, parseInt(e.target.value, 10) || 3));
                    setMaxShields(nextMax);
                    if (currentShields > nextMax) setCurrentShields(nextMax);
                  }}
                  className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-red-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 flex justify-between mb-1">
                  <span>Current Upgrade ($B):</span>
                  <span className="font-mono text-amber-300 font-bold">${singleUpgradeCostBillion}B</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={singleUpgradeCostBillion}
                  onChange={e => setSingleUpgradeCostBillion(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-red-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 flex justify-between mb-1">
                <span>Stored Cash Balance ($ Billions):</span>
                <span className="font-mono text-amber-300 font-bold">${unspentCashBillion}B</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={unspentCashBillion}
                onChange={e => setUnspentCashBillion(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full bg-zinc-950 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-red-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Col: Shutdown vs Bank Heist Clarity */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              2. Shutdown &amp; Bank Heist Reality Check
            </h3>

            <div className={`p-3.5 rounded-xl border ${
              currentShields === 0
                ? 'bg-red-950/30 border-red-500/40 text-red-200'
                : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
            }`}>
              <div className="font-bold text-xs uppercase tracking-wider mb-1">Shutdown Defense Status</div>
              <p className="text-xs text-zinc-200">{shieldCalculations.shieldsNeededNote}</p>
              <p className="text-[11px] text-zinc-400 mt-1">
                Each unshielded Shutdown hit requires repairing that landmark for <strong>50% (~${shieldCalculations.estShutdownRepairCost}B)</strong> of its upgrade cost.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border bg-amber-950/20 border-amber-500/40 text-amber-200">
              <div className="font-bold text-xs uppercase tracking-wider mb-1">Bank Heists Bypass All Shields</div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                <strong>Shields NEVER protect against Bank Heists.</strong> Scopely scales the exact cash stolen in a Bank Heist or Mega Heist dynamically based on your Net Worth, unspent cash (currently <strong>${unspentCashBillion}B</strong>), and the attacker&apos;s dice multiplier—there is no fixed published % loss.
              </p>
            </div>
          </div>

          <div className="p-3 bg-zinc-950/80 border border-zinc-800 rounded-lg text-xs text-zinc-400 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              Best strategy: Leave your board completely empty (0 built landmarks) while saving cash, then spend it all in one sitting during Builder&apos;s Bash to clear a full board. When full on Shields, landing on a Shield tile converts excess shields back into free dice rolls.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
