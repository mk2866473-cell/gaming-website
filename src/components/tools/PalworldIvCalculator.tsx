/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Shield, Award, HelpCircle, AlertTriangle
} from 'lucide-react';
import { PALWORLD_PALS, PASSIVE_TRAITS } from '../../data/palworldData';

export default function PalworldIvCalculator() {
  const [selectedPalId, setSelectedPalId] = useState<string>('anubis');
  const [level, setLevel] = useState<number>(50);
  const [currentHp, setCurrentHp] = useState<number>(4050);
  const [currentAtk, setCurrentAtk] = useState<number>(850);
  const [currentDef, setCurrentDef] = useState<number>(520);
  const [selectedPassives, setSelectedPassives] = useState<string[]>(['musclehead', 'ferocious']);
  const [hpSoulRank, setHpSoulRank] = useState<number>(0); // 0..20 (+3%/rank up to +60%)
  const [atkSoulRank, setAtkSoulRank] = useState<number>(0);
  const [defSoulRank, setDefSoulRank] = useState<number>(0);
  const [condensationRank, setCondensationRank] = useState<number>(0); // 0..4 stars (+5% each up to +20%)

  const selectedPal = PALWORLD_PALS.find(p => p.id === selectedPalId) || PALWORLD_PALS[0];

  const analysis = useMemo(() => {
    let passiveAtkMod = 0;
    let passiveDefMod = 0;

    selectedPassives.forEach(id => {
      const trait = PASSIVE_TRAITS.find(t => t.id === id);
      if (trait) {
        passiveAtkMod += trait.attackMod;
        passiveDefMod += trait.defenseMod;
      }
    });

    // Passives + Souls are one summed bucket per stat
    const hpSoulBonus = hpSoulRank * 0.03;
    const atkSoulBonus = atkSoulRank * 0.03;
    const defSoulBonus = defSoulRank * 0.03;

    const hpBucket = Math.max(0.1, 1.0 + hpSoulBonus);
    const atkBucket = Math.max(0.1, 1.0 + passiveAtkMod + atkSoulBonus);
    const defBucket = Math.max(0.1, 1.0 + passiveDefMod + defSoulBonus);

    const condenseMod = 1.0 + (condensationRank * 0.05);

    // Exact formulas (IV% is 0.00 to 0.30, mapping IV 0 to 100):
    // HP  = (500 + 5*L + BaseHP*0.5*L*(1 + IV%)) * hpBucket * condenseMod
    // ATK = (100 + BaseATK*0.075*L*(1 + IV%)) * atkBucket * condenseMod
    // DEF = (50 + BaseDEF*0.075*L*(1 + IV%)) * defBucket * condenseMod
    const unboostedHp = currentHp / (hpBucket * condenseMod);
    const unboostedAtk = currentAtk / (atkBucket * condenseMod);
    const unboostedDef = currentDef / (defBucket * condenseMod);

    const rawHpIvPct = ((unboostedHp - (500 + 5 * level)) / (selectedPal.baseHp * 0.5 * level) - 1) * 100;
    const rawAtkIvPct = ((unboostedAtk - 100) / (selectedPal.baseAttack * 0.075 * level) - 1) * 100;
    const rawDefIvPct = ((unboostedDef - 50) / (selectedPal.baseDefense * 0.075 * level) - 1) * 100;

    // Map 0%..30% to 0..100 IV without clamping
    const hpIvScore = Math.round(rawHpIvPct * (100 / 30));
    const atkIvScore = Math.round(rawAtkIvPct * (100 / 30));
    const defIvScore = Math.round(rawDefIvPct * (100 / 30));

    const isHpOutOfRange = hpIvScore < 0 || hpIvScore > 100;
    const isAtkOutOfRange = atkIvScore < 0 || atkIvScore > 100;
    const isDefOutOfRange = defIvScore < 0 || defIvScore > 100;
    const hasOutOfRange = isHpOutOfRange || isAtkOutOfRange || isDefOutOfRange;

    const totalIvScore = hpIvScore + atkIvScore + defIvScore;
    const totalIvPercent = ((totalIvScore / 300) * 100).toFixed(1);

    return {
      hpIvScore,
      atkIvScore,
      defIvScore,
      hpIvPctStr: rawHpIvPct.toFixed(1),
      atkIvPctStr: rawAtkIvPct.toFixed(1),
      defIvPctStr: rawDefIvPct.toFixed(1),
      isHpOutOfRange,
      isAtkOutOfRange,
      isDefOutOfRange,
      hasOutOfRange,
      totalIvScore,
      totalIvPercent,
      atkBucketPct: Math.round((atkBucket - 1) * 100),
      defBucketPct: Math.round((defBucket - 1) * 100),
      hpBucketPct: Math.round((hpBucket - 1) * 100)
    };
  }, [selectedPal, level, currentHp, currentAtk, currentDef, selectedPassives, hpSoulRank, atkSoulRank, defSoulRank, condensationRank]);

  const togglePassive = (id: string) => {
    if (selectedPassives.includes(id)) {
      setSelectedPassives(selectedPassives.filter(p => p !== id));
    } else {
      if (selectedPassives.length < 4) {
        setSelectedPassives([...selectedPassives, id]);
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-amber-950/40 border border-emerald-500/20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-400 mb-2">
              <Award className="w-3.5 h-3.5" />
              0–100 IV (0%–30% Scaling) • Level Cap 80
            </div>
            <h2 className="text-xl font-bold text-white">Palworld IV &amp; Stat Talent Calculator</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Reverse-calculate exact 0–100 IVs (0%–30% stat bonus) across HP, Attack, and Defense with per-stat 20-rank Soul upgrades (+60%) and summed passive/soul multipliers.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Input Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              1. Pal Species &amp; Stats
            </h3>

            {/* Select Pal */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Select Pal Species</label>
              <select
                value={selectedPalId}
                onChange={e => setSelectedPalId(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-sm"
              >
                {PALWORLD_PALS.map(p => (
                  <option key={p.id} value={p.id}>
                    #{p.palDexNumber} - {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Level & Condensation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1 text-xs">
                  <span className="text-zinc-300 font-semibold">Pal Level (1–80)</span>
                  <span className="font-mono text-emerald-400 font-bold">Lv.{level}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="80"
                  value={level}
                  onChange={e => setLevel(parseInt(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Condensation Rank</label>
                <select
                  value={condensationRank}
                  onChange={e => setCondensationRank(parseInt(e.target.value))}
                  className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                >
                  {[0, 1, 2, 3, 4].map(rank => (
                    <option key={rank} value={rank}>
                      {rank}★ (+{rank * 5}% All Stats)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Stat Inputs */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">In-Game HP</label>
                <input
                  type="number"
                  value={currentHp}
                  onChange={e => setCurrentHp(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">In-Game Attack</label>
                <input
                  type="number"
                  value={currentAtk}
                  onChange={e => setCurrentAtk(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">In-Game Defense</label>
                <input
                  type="number"
                  value={currentDef}
                  onChange={e => setCurrentDef(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-xs font-mono"
                />
              </div>
            </div>

            {/* Passive Traits Selector */}
            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Passive Traits ({selectedPassives.length}/4 Selected)
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                {PASSIVE_TRAITS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => togglePassive(t.id)}
                    className={`p-2 rounded-lg border text-left text-xs transition-all ${
                      selectedPassives.includes(t.id)
                        ? 'bg-emerald-500/20 border-emerald-500 text-white font-bold'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div>{t.name}</div>
                    <div className="text-[10px] text-zinc-500">{t.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Per-stat Statue of Power Souls (20 ranks / +60% max) */}
            <div className="pt-3 border-t border-zinc-800 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Statue of Power Souls per Stat (0–20 Ranks, Max +60%)
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-emerald-400 mb-1 font-mono">
                    HP: Rk {hpSoulRank} (+{hpSoulRank * 3}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={hpSoulRank}
                    onChange={e => setHpSoulRank(parseInt(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-red-400 mb-1 font-mono">
                    ATK: Rk {atkSoulRank} (+{atkSoulRank * 3}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={atkSoulRank}
                    onChange={e => setAtkSoulRank(parseInt(e.target.value))}
                    className="w-full accent-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-blue-400 mb-1 font-mono">
                    DEF: Rk {defSoulRank} (+{defSoulRank * 3}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={defSoulRank}
                    onChange={e => setDefSoulRank(parseInt(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Calculated IV Scores */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              Genetic Talent (IV) Rating
            </h3>

            {analysis.hasOutOfRange && (
              <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Out-of-range IV detected (valid Palworld IVs are 0–100 / 0%–30%). Check that Level, Condensation stars, Passives, and per-stat Soul ranks match your Pal in-game.
                </span>
              </div>
            )}

            {/* Main Score Banner */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-950/50 to-zinc-950 border border-emerald-500/40 text-center">
              <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">Total Genetic Perfection</div>
              <div className="text-4xl font-black text-amber-400 font-mono my-2">
                {analysis.totalIvPercent}% <span className="text-sm font-normal text-zinc-400">({analysis.totalIvScore} / 300 IV)</span>
              </div>
              <div className="text-xs text-zinc-400">
                Passives + Souls Bucket: HP {analysis.hpBucketPct >= 0 ? `+${analysis.hpBucketPct}` : analysis.hpBucketPct}% • ATK {analysis.atkBucketPct >= 0 ? `+${analysis.atkBucketPct}` : analysis.atkBucketPct}% • DEF {analysis.defBucketPct >= 0 ? `+${analysis.defBucketPct}` : analysis.defBucketPct}%
              </div>
            </div>

            {/* Individual IV Cards */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className={`p-4 rounded-xl bg-zinc-950 border ${analysis.isHpOutOfRange ? 'border-amber-500/70' : 'border-zinc-800'}`}>
                <div className="text-xs text-zinc-400 font-medium">HP IV</div>
                <div className="text-2xl font-black text-emerald-400 font-mono mt-1">{analysis.hpIvScore}</div>
                <div className="text-[11px] font-mono text-zinc-400">+{analysis.hpIvPctStr}%</div>
                <div className="text-[10px] text-zinc-500">Valid: 0–100 (0–30%)</div>
              </div>

              <div className={`p-4 rounded-xl bg-zinc-950 border ${analysis.isAtkOutOfRange ? 'border-amber-500/70' : 'border-zinc-800'}`}>
                <div className="text-xs text-zinc-400 font-medium">Attack IV</div>
                <div className="text-2xl font-black text-red-400 font-mono mt-1">{analysis.atkIvScore}</div>
                <div className="text-[11px] font-mono text-zinc-400">+{analysis.atkIvPctStr}%</div>
                <div className="text-[10px] text-zinc-500">Valid: 0–100 (0–30%)</div>
              </div>

              <div className={`p-4 rounded-xl bg-zinc-950 border ${analysis.isDefOutOfRange ? 'border-amber-500/70' : 'border-zinc-800'}`}>
                <div className="text-xs text-zinc-400 font-medium">Defense IV</div>
                <div className="text-2xl font-black text-blue-400 font-mono mt-1">{analysis.defIvScore}</div>
                <div className="text-[11px] font-mono text-zinc-400">+{analysis.defIvPctStr}%</div>
                <div className="text-[10px] text-zinc-500">Valid: 0–100 (0–30%)</div>
              </div>
            </div>

            {/* Mechanics Explanation */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 space-y-2">
              <div className="font-bold text-white flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-emerald-400" /> Palworld IV Formulas (Ability Glasses 0–100)
              </div>
              <p className="text-zinc-400 leading-relaxed font-mono text-[11px]">
                HP = 500 + 5×L + BaseHP×0.5×L×(1 + IV%) • ATK = 100 + BaseATK×0.075×L×(1 + IV%) • DEF = 50 + BaseDEF×0.075×L×(1 + IV%). Passives and Statue Souls sum into one multiplier bucket.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
