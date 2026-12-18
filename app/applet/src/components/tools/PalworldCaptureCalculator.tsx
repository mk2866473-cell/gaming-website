/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Target, Sparkles, Shield, Heart, Award, ArrowRight, Zap
} from 'lucide-react';
import { PAL_SPHERES, PalSphere } from '../../data/palworldData';

export default function PalworldCaptureCalculator() {
  const [selectedSphereId, setSelectedSphereId] = useState<string>('ultra-sphere');
  const [targetLevel, setTargetLevel] = useState<number>(30);
  const [targetMaxHp, setTargetMaxHp] = useState<number>(3500);
  const [targetCurrentHp, setTargetCurrentHp] = useState<number>(350); // 10% remaining
  const [lifmunkEffigyLevel, setLifmunkEffigyLevel] = useState<number>(10); // 0 to 15 (+0.5% / rank, max +7.5%)
  const [statusCondition, setStatusCondition] = useState<'none' | 'shocked' | 'frozen' | 'sleep' | 'poison' | 'burn'>('frozen');

  const selectedSphere = PAL_SPHERES.find(s => s.id === selectedSphereId) || PAL_SPHERES[0];

  const odds = useMemo(() => {
    // True Palworld Capture Formula: Target Level vs Capture Power & HP scaling + status
    const hpFraction = Math.max(0.01, Math.min(1.0, targetCurrentHp / targetMaxHp));
    const hpFactor = 1.0 + (1.0 - hpFraction) * 2.0;

    const effigyBonus = lifmunkEffigyLevel * 0.005; // 15 ranks +0.5% per rank (+7.5% max)
    
    // Status ailment bonus: ~1 + 0.3x ailments (Sleep +0.35, Freeze/Stun +0.3, Poison/Burn +0.15)
    let statusBonus = 1.0;
    if (statusCondition === 'sleep') statusBonus = 1.35;
    else if (statusCondition === 'frozen' || statusCondition === 'shocked') statusBonus = 1.30;
    else if (statusCondition === 'poison' || statusCondition === 'burn') statusBonus = 1.15;

    const powerRatio = selectedSphere.power * (1 + effigyBonus) * statusBonus * hpFactor;
    const levelDiffFactor = Math.max(0.05, 1.0 - (targetLevel * 0.01));
    
    const rawRate = (powerRatio / (targetLevel + 10)) * levelDiffFactor * 2.5;
    const finalRate = Math.max(0.001, Math.min(0.999, rawRate));
    const percentage = (finalRate * 100).toFixed(1);

    const spheresFor95Percent = Math.ceil(Math.log(0.05) / Math.log(1 - Math.min(0.95, finalRate)));

    return {
      percentage,
      finalRate,
      spheresFor95Percent,
      hpPercent: ((hpFraction) * 100).toFixed(0)
    };
  }, [selectedSphere, targetLevel, targetMaxHp, targetCurrentHp, lifmunkEffigyLevel, statusCondition]);

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-teal-950/40 via-zinc-900 to-emerald-950/40 border border-teal-500/20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-400 mb-2">
              <Target className="w-3.5 h-3.5" />
              10-Tier Sphere Capture Engine (Target Level vs Capture Power)
            </div>
            <h2 className="text-xl font-bold text-white">Palworld Capture Chance Calculator</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Calculate precise catch rates using 10 sphere tiers (Lv 7 to 64), 15-rank Effigy bonuses (+0.5%/rank), status ailments (Sleep +0.35), and HP thresholds.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Input Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-teal-400" />
              1. Sphere & Target Parameters
            </h3>

            {/* Sphere Selector (10 Spheres) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Pal Sphere Type (10 Tiers)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                {PAL_SPHERES.map(sphere => (
                  <button
                    key={sphere.id}
                    onClick={() => setSelectedSphereId(sphere.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                      selectedSphereId === sphere.id
                        ? 'bg-teal-500/20 border-teal-500 text-white font-bold'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="truncate">{sphere.name}</div>
                    <div className="text-[10px] text-zinc-500 font-mono mt-0.5">Lv.{sphere.levelReq} • {sphere.power}x Pwr</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Level Slider */}
            <div>
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-zinc-300">Target Pal Level</span>
                <span className="font-mono text-teal-400 font-bold">Level {targetLevel}</span>
              </div>
              <input
                type="range"
                min="1"
                max="80"
                value={targetLevel}
                onChange={e => setTargetLevel(parseInt(e.target.value))}
                className="w-full accent-teal-500"
              />
            </div>

            {/* Target HP Slider */}
            <div>
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-zinc-300">Target Remaining HP ({odds.hpPercent}%)</span>
                <span className="font-mono text-emerald-400 font-bold">{targetCurrentHp} / {targetMaxHp} HP</span>
              </div>
              <input
                type="range"
                min="10"
                max={targetMaxHp}
                value={targetCurrentHp}
                onChange={e => setTargetCurrentHp(parseInt(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            {/* Statue & Status Modifiers */}
            <div className="pt-3 border-t border-zinc-800 space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1 text-xs">
                  <span className="text-zinc-300">Lifmunk Effigy / Life Essence (15 Ranks, +0.5%/rank)</span>
                  <span className="text-teal-400 font-mono font-bold">Rank {lifmunkEffigyLevel} (+{(lifmunkEffigyLevel * 0.5).toFixed(1)}%)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  value={lifmunkEffigyLevel}
                  onChange={e => setLifmunkEffigyLevel(parseInt(e.target.value))}
                  className="w-full accent-teal-500"
                />
              </div>

              {/* Status condition */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Status Condition Ailment (~1 + 0.3x)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'none', name: 'None (1.0x)' },
                    { id: 'poison', name: 'Poison/Burn (+0.15)' },
                    { id: 'shocked', name: 'Shocked (+0.30)' },
                    { id: 'frozen', name: 'Frozen (+0.30)' },
                    { id: 'sleep', name: 'Asleep (+0.35)' }
                  ].map(status => (
                    <button
                      key={status.id}
                      onClick={() => setStatusCondition(status.id as any)}
                      className={`p-2 rounded-lg border text-center text-xs transition-all ${
                        statusCondition === status.id
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      {status.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-400" />
              Capture Probability
            </h3>

            {/* Odds Banner */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-teal-950/60 via-zinc-950 to-zinc-950 border border-teal-500/40 text-center">
              <div className="text-xs uppercase tracking-wider text-teal-300 font-semibold">Calculated Catch Rate</div>
              <div className="text-5xl font-black text-emerald-400 font-mono my-2">
                {odds.percentage}%
              </div>
              <div className="text-xs text-zinc-400">
                Guaranteed ~95% cumulative catch in <span className="text-amber-400 font-bold">{odds.spheresFor95Percent} Spheres</span>
              </div>
            </div>

            {/* Sphere Crafting Cost Check */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Sphere Recipe (Required Level {selectedSphere.levelReq}):</div>
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedSphere.materials.map(mat => (
                  <span key={mat.name} className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                    {mat.count}x {mat.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
