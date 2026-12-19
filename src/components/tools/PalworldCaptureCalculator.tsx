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
  const [targetLevel, setTargetLevel] = useState<number>(35);
  const [targetMaxHp, setTargetMaxHp] = useState<number>(3500);
  const [targetCurrentHp, setTargetCurrentHp] = useState<number>(350); // 10% remaining
  const [lifmunkEffigyLevel, setLifmunkEffigyLevel] = useState<number>(10); // 0 to 15 (+0.5 Capture Power / rank)
  const [statusCondition, setStatusCondition] = useState<'none' | 'burn-poison' | 'shocked' | 'frozen' | 'sleep'>('frozen');

  const selectedSphere = PAL_SPHERES.find(s => s.id === selectedSphereId) || PAL_SPHERES[0];

  const odds = useMemo(() => {
    const hpFraction = Math.max(0.01, Math.min(1.0, targetCurrentHp / Math.max(1, targetMaxHp)));
    // Lower HP steadily increases capture odds up to ~2.2x near 1% HP
    const hpFactor = 1.0 + (1.0 - hpFraction) * 1.2;

    // 15 Effigy ranks add +0.5 Capture Power per rank (+7.5 max)
    const effigyCapturePower = lifmunkEffigyLevel * 0.5;
    const effectiveCapturePower = selectedSphere.power + effigyCapturePower;

    // Status ailment multipliers: ~1 + 0.3x ailments (Sleep +0.35)
    const statusMultiplier =
      statusCondition === 'sleep' ? 1.35 :
      statusCondition === 'frozen' || statusCondition === 'shocked' ? 1.30 :
      statusCondition === 'burn-poison' ? 1.15 : 1.0;

    // Target Level difficulty vs Effective Capture Power
    // Higher target level requires stronger Capture Power; zero 1% floor / 99% cap
    const levelDifficulty = 12 + targetLevel * 1.15;
    const modifiedPower = effectiveCapturePower * statusMultiplier * hpFactor;
    const powerDelta = (modifiedPower - levelDifficulty) / Math.max(18, levelDifficulty * 0.55);
    const logisticRate = 1 / (1 + Math.exp(-powerDelta));

    const finalRate =
      logisticRate < 0.0005 ? 0 :
      logisticRate > 0.9995 ? 1 :
      logisticRate;

    const percentage = (finalRate * 100).toFixed(1);
    const spheresFor95Percent =
      finalRate >= 0.95 ? 1 :
      finalRate <= 0 ? null :
      Math.ceil(Math.log(0.05) / Math.log(1 - finalRate));

    return {
      percentage,
      finalRate,
      spheresFor95Percent,
      hpPercent: (hpFraction * 100).toFixed(0),
      effectiveCapturePower: effectiveCapturePower.toFixed(1),
      effigyCapturePower: effigyCapturePower.toFixed(1)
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
              10-Sphere Capture Power vs. Target Level
            </div>
            <h2 className="text-xl font-bold text-white">Palworld Capture Chance Calculator</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Compare Target Level (1–80) against Sphere Capture Power (7 to 64), 15 Lifmunk Effigy ranks (+0.5/rank), low HP scaling, and status ailments.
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
              1. Sphere &amp; Target Parameters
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
                    <div className="text-[10px] text-zinc-500 font-mono mt-0.5">Power {sphere.power} • Lv.{sphere.levelReq}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Level Slider */}
            <div>
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-zinc-300">Target Pal Level (1–80)</span>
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
                  <span className="text-zinc-300">Lifmunk Effigy Rank (0–15, +0.5 Capture Power/rank)</span>
                  <span className="text-teal-400 font-mono font-bold">Rank {lifmunkEffigyLevel} (+{odds.effigyCapturePower} Power)</span>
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
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'none', name: 'None (1.0x)' },
                    { id: 'burn-poison', name: 'Burn / Poison (1.15x)' },
                    { id: 'shocked', name: 'Shocked (1.30x)' },
                    { id: 'frozen', name: 'Frozen (1.30x)' },
                    { id: 'sleep', name: 'Sleep (1.35x)' }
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
              <div className="text-xs uppercase tracking-wider text-teal-300 font-semibold">Estimated Single-Throw Catch Rate</div>
              <div className="text-5xl font-black text-emerald-400 font-mono my-2">
                {odds.percentage}%
              </div>
              <div className="text-xs text-zinc-400">
                Effective Capture Power: <span className="text-teal-300 font-mono font-bold">{odds.effectiveCapturePower}</span> vs. Target Lv.{targetLevel}
                {odds.spheresFor95Percent !== null ? (
                  <> • ~95% catch in <span className="text-amber-400 font-bold">{odds.spheresFor95Percent} Spheres</span></>
                ) : (
                  <> • <span className="text-rose-400 font-bold">Sphere tier too weak</span></>
                )}
              </div>
            </div>

            {/* Sphere Crafting Cost Check */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {selectedSphere.name} Recipe (Power {selectedSphere.power} • Unlock Lv.{selectedSphere.levelReq}):
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedSphere.materials.map(mat => (
                  <span key={mat.name} className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                    {mat.count}x {mat.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Tip */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 space-y-2">
              <div className="font-bold text-teal-400">Capture Mechanics Note:</div>
              <p className="text-zinc-400 leading-relaxed">
                Catch odds scale Target Level against Capture Power (Sphere Power + Lifmunk Effigy +0.5/rank up to Rank 15), remaining HP percentage, and status ailments (Sleep gives ~+0.35, Shock/Freeze ~+0.30).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
