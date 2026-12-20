/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Award, Shield, RotateCcw, Copy, Check, Info, 
  TrendingUp, Zap, ChevronRight, AlertCircle, Layers, Sliders
} from 'lucide-react';

interface SubstatRoll {
  stat: string;
  value: number;
}

interface StatRange {
  name: string;
  min: number;
  max: number;
  unit: string;
  weightDPS: number;
  weightSupport: number;
}

const SUBSTAT_RANGES: Record<string, StatRange> = {
  'crit_rate': { name: 'Crit Rate', min: 6.3, max: 10.5, unit: '%', weightDPS: 1.0, weightSupport: 0.3 },
  'crit_dmg': { name: 'Crit DMG', min: 12.6, max: 21.0, unit: '%', weightDPS: 1.0, weightSupport: 0.2 },
  'atk_pct': { name: 'ATK %', min: 6.4, max: 11.6, unit: '%', weightDPS: 0.75, weightSupport: 0.3 },
  'flat_atk': { name: 'Flat ATK', min: 30, max: 60, unit: '', weightDPS: 0.35, weightSupport: 0.1 },
  'energy_regen': { name: 'Energy Regen', min: 6.8, max: 12.4, unit: '%', weightDPS: 0.6, weightSupport: 1.0 },
  'skill_dmg': { name: 'Resonance Skill DMG', min: 6.4, max: 11.6, unit: '%', weightDPS: 0.7, weightSupport: 0.1 },
  'liberation_dmg': { name: 'Resonance Liberation DMG', min: 6.4, max: 11.6, unit: '%', weightDPS: 0.7, weightSupport: 0.1 },
  'basic_dmg': { name: 'Basic Attack DMG', min: 6.4, max: 11.6, unit: '%', weightDPS: 0.65, weightSupport: 0.1 },
  'heavy_dmg': { name: 'Heavy Attack DMG', min: 6.4, max: 11.6, unit: '%', weightDPS: 0.65, weightSupport: 0.1 },
  'hp_pct': { name: 'HP %', min: 6.4, max: 11.6, unit: '%', weightDPS: 0.1, weightSupport: 0.8 },
  'flat_hp': { name: 'Flat HP', min: 320, max: 580, unit: '', weightDPS: 0.05, weightSupport: 0.4 },
  'def_pct': { name: 'DEF %', min: 8.1, max: 14.7, unit: '%', weightDPS: 0.1, weightSupport: 0.5 }, // DEF% range 8.1-14.7 as specified in Prompt B7
  'flat_def': { name: 'Flat DEF', min: 40, max: 70, unit: '', weightDPS: 0.05, weightSupport: 0.2 },
};

const ECHO_COST_OPTIONS = [
  { id: '4', name: '4-Cost (Overlord / Calamity)', mainStats: ['Crit Rate (22%)', 'Crit DMG (44%)', 'Healing Bonus (26.4%)', 'ATK% (33%)', 'HP% (33%)', 'DEF% (41.8%)'] },
  { id: '3', name: '3-Cost (Elite)', mainStats: ['Elemental DMG Bonus (30%)', 'Energy Regen (32%)', 'ATK% (30%)', 'HP% (30%)', 'DEF% (38%)'] }, // 3-cost ATK/HP 30%, DEF 38% per Prompt B7
  { id: '1', name: '1-Cost (Common)', mainStats: ['ATK% (18%)', 'HP% (22.8%)', 'DEF% (18%)'] },
];

export default function WuwaEchoTuningEvaluator() {
  const [echoCost, setEchoCost] = useState<'4' | '3' | '1'>('4');
  const [mainStat, setMainStat] = useState<string>('Crit Rate (22%)');
  const [echoLevel, setEchoLevel] = useState<number>(25);
  const [roleFocus, setRoleFocus] = useState<'dps' | 'burst' | 'support'>('dps');
  const [copied, setCopied] = useState(false);

  // 5 Substat slots (Prompt B7 requirement: Echo substats 5)
  const [substats, setSubstats] = useState<SubstatRoll[]>([
    { stat: 'crit_rate', value: 9.3 },
    { stat: 'crit_dmg', value: 18.2 },
    { stat: 'atk_pct', value: 8.6 },
    { stat: 'energy_regen', value: 10.4 },
    { stat: 'skill_dmg', value: 7.9 },
  ]);

  const updateSubstatStat = (index: number, newStat: string) => {
    const updated = [...substats];
    const range = SUBSTAT_RANGES[newStat];
    const avg = Number(((range.min + range.max) / 2).toFixed(1));
    updated[index] = { stat: newStat, value: avg };
    setSubstats(updated);
  };

  const updateSubstatValue = (index: number, val: number) => {
    const updated = [...substats];
    updated[index].value = val;
    setSubstats(updated);
  };

  const analysis = useMemo(() => {
    let totalScore = 0;
    let maxPossibleScore = 0;
    let critValue = 0;
    let critRateVal = 0;
    let critDmgVal = 0;

    const slotsCount = 5; // Exactly 5 substat slots per Echo

    substats.forEach(slot => {
      const config = SUBSTAT_RANGES[slot.stat];
      if (!config) return;

      if (slot.stat === 'crit_rate') critRateVal += slot.value;
      if (slot.stat === 'crit_dmg') critDmgVal += slot.value;

      const rollRatio = Math.max(0, Math.min(1, (slot.value - config.min) / (config.max - config.min)));
      const weight = roleFocus === 'support' ? config.weightSupport : config.weightDPS;

      const statEfficiency = (0.5 + 0.5 * rollRatio) * weight;
      totalScore += statEfficiency;
      maxPossibleScore += 1.0;
    });

    critValue = Number(((critRateVal * 2) + critDmgVal).toFixed(1));
    const efficiencyPct = maxPossibleScore > 0 ? Math.min(100, Math.round((totalScore / maxPossibleScore) * 100)) : 0;

    let grade = 'C';
    let gradeColor = 'text-slate-400 border-slate-700 bg-slate-900/60';
    let verdict = 'Sub-optimal rolls. Recommended for tuner recycling.';

    if (efficiencyPct >= 92 && critValue >= 32) {
      grade = 'SSS';
      gradeColor = 'text-amber-300 border-amber-500/50 bg-amber-950/40 shadow-amber-500/20';
      verdict = 'God-Roll Echo! Locked and maximum priority investment.';
    } else if (efficiencyPct >= 82 && critValue >= 26) {
      grade = 'SS';
      gradeColor = 'text-cyan-300 border-cyan-500/50 bg-cyan-950/40 shadow-cyan-500/20';
      verdict = 'Excellent endgame piece with stellar roll efficiency.';
    } else if (efficiencyPct >= 70 && (critValue >= 18 || roleFocus === 'support')) {
      grade = 'S';
      gradeColor = 'text-blue-300 border-blue-500/50 bg-blue-950/40 shadow-blue-500/20';
      verdict = 'Strong competitive Echo. Safe to use in Tower of Adversity.';
    } else if (efficiencyPct >= 55) {
      grade = 'A';
      gradeColor = 'text-emerald-300 border-emerald-500/50 bg-emerald-950/40 shadow-emerald-500/20';
      verdict = 'Decent placeholder. Keep until finding double-crit replacement.';
    } else if (efficiencyPct >= 42) {
      grade = 'B';
      gradeColor = 'text-orange-300 border-orange-500/50 bg-orange-950/40 shadow-orange-500/20';
      verdict = 'Low roll quality or missing primary offensive substats.';
    }

    return {
      critValue,
      efficiencyPct,
      grade,
      gradeColor,
      verdict,
      slotsCount
    };
  }, [substats, roleFocus]);

  const handleCopy = () => {
    const text = `Wuthering Waves Echo Tuning Evaluation (${analysis.grade} Grade):
Score Efficiency: ${analysis.efficiencyPct}% | Crit Value: ${analysis.critValue} CV
Substats:
${substats.map(s => `• ${SUBSTAT_RANGES[s.stat]?.name}: +${s.value}${SUBSTAT_RANGES[s.stat]?.unit}`).join('\n')}
Verdict: ${analysis.verdict}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
              5 SUBSTAT SLOTS & DEF% 8.1–14.7%
            </span>
            <span className="text-xs text-slate-400">Echo Tuning Sub-Stat God-Roll Evaluator</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Echo Tuning Sub-Stat Evaluator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Evaluate substat roll quality across exactly 5 unlocked slots with verified ranges (DEF% 8.1–14.7%, 3-cost ATK/HP 30%, DEF 38%).
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Evaluation'}
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Substat Tuning Slots (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Echo Substat Rolls (5 Slots)</h3>
            <span className="text-xs font-mono text-cyan-400 font-bold">Crit Value: {analysis.critValue} CV</span>
          </div>

          <div className="space-y-3">
            {substats.map((slot, idx) => {
              const range = SUBSTAT_RANGES[slot.stat];
              return (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 flex items-center justify-center text-xs font-mono font-bold">
                      #{idx + 1}
                    </span>
                    <select
                      value={slot.stat}
                      onChange={e => updateSubstatStat(idx, e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    >
                      {Object.entries(SUBSTAT_RANGES).map(([key, cfg]) => (
                        <option key={key} value={key}>{cfg.name} ({cfg.min}–{cfg.max}{cfg.unit})</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      step={0.1}
                      min={range.min}
                      max={range.max}
                      value={slot.value}
                      onChange={e => updateSubstatValue(idx, parseFloat(e.target.value) || range.min)}
                      className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-cyan-300 font-mono font-bold w-24 text-right"
                    />
                    <span className="text-xs text-slate-400 font-mono w-6">{range.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Grade & Verdict (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-3">
              Echo Score & Grade
            </h3>

            <div className={`p-5 rounded-xl border text-center space-y-2 ${analysis.gradeColor}`}>
              <span className="text-xs font-mono uppercase tracking-widest text-slate-300 block">Overall Rating</span>
              <div className="text-4xl font-black font-mono tracking-tight">{analysis.grade}</div>
              <div className="text-2xl font-bold font-mono text-cyan-300">{analysis.efficiencyPct}% Efficiency</div>
              <p className="text-xs text-slate-200 mt-2 leading-relaxed">{analysis.verdict}</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Crit Rate Total:</span>
                <span className="font-mono font-bold text-amber-400">+{(substats.reduce((acc, s) => s.stat === 'crit_rate' ? acc + s.value : acc, 0)).toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Crit DMG Total:</span>
                <span className="font-mono font-bold text-amber-400">+{(substats.reduce((acc, s) => s.stat === 'crit_dmg' ? acc + s.value : acc, 0)).toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Crit Value (CV):</span>
                <span className="font-mono font-bold text-cyan-400">{analysis.critValue}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
