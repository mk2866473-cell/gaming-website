/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Copy, Check, Info, Target, Activity
} from 'lucide-react';

interface DiscSetInfo {
  name: string;
  twoPiece: string;
  fourPiece: string;
  type: 'crit' | 'anomaly' | 'support' | 'stun' | 'defense';
}

const DISC_SETS: Record<string, DiscSetInfo> = {
  chaos_jazz: {
    name: 'Chaos Jazz',
    twoPiece: '+30 Anomaly Proficiency',
    fourPiece: '+15% Fire/Electric DMG. While off-field, EX Special & Assist DMG +20% (persists 5s after switching in).',
    type: 'anomaly'
  },
  freedom_blues: {
    name: 'Freedom Blues',
    twoPiece: '+30 Anomaly Proficiency',
    fourPiece: 'When EX Special hits an enemy, reduces target Anomaly Buildup RES to matching attribute by 20% for 8s.',
    type: 'anomaly'
  },
  fanged_metal: {
    name: 'Fanged Metal',
    twoPiece: '+10% Physical DMG',
    fourPiece: 'When any squad member inflicts Assault, equipping agent deals +35% DMG for 12s.',
    type: 'anomaly'
  },
  phaethons_melody: {
    name: "Phaethon's Melody",
    twoPiece: '+8% Anomaly Mastery',
    fourPiece: 'When any squad member uses EX Special, equipper gains +45 AP for 8s; if not the equipper, also +25% Ether DMG.',
    type: 'anomaly'
  },
  polar_metal: {
    name: 'Polar Metal',
    twoPiece: '+10% Ice DMG',
    fourPiece: 'Basic & Dash Attack DMG +20%. Freezing/Shattering adds +20% Basic & Dash DMG for 12s.',
    type: 'crit'
  },
  branch_blade: {
    name: 'Branch & Blade Song',
    twoPiece: '+16% CRIT DMG',
    fourPiece: 'With ≥115 Anomaly Mastery, +30% CRIT DMG; squad Freeze/Shatter grants +12% CRIT Rate for 15s.',
    type: 'crit'
  },
  thunder_metal: {
    name: 'Thunder Metal',
    twoPiece: '+10% Electric DMG',
    fourPiece: 'While an enemy in combat is Shocked, equipping agent gains +28% ATK.',
    type: 'crit'
  },
  inferno_metal: {
    name: 'Inferno Metal',
    twoPiece: '+10% Fire DMG',
    fourPiece: 'Upon hitting a Burning enemy, equipping agent CRIT Rate increases by +28% for 8s.',
    type: 'crit'
  },
  woodpecker_electro: {
    name: 'Woodpecker Electro',
    twoPiece: '+8% CRIT Rate',
    fourPiece: 'CRIT hits with Basic, Dodge Counter, or EX Special each grant +9% ATK for 6s (stacks tracked per skill type).',
    type: 'crit'
  },
  shadow_harmony: {
    name: 'Shadow Harmony',
    twoPiece: '+15% Aftershock & Dash Attack DMG',
    fourPiece: 'Hitting with Aftershock/Dash matching attribute grants +4% ATK & +4% CRIT Rate (up to 3 stacks, 15s).',
    type: 'crit'
  },
  puffer_electro: {
    name: 'Puffer Electro',
    twoPiece: '+8% PEN Ratio',
    fourPiece: 'Ultimate DMG +20%. Launching Ultimate increases ATK by 15% for 12s.',
    type: 'crit'
  },
  hormone_punk: {
    name: 'Hormone Punk',
    twoPiece: '+10% ATK',
    fourPiece: 'Entering combat or switching in increases ATK by +25% for 10s (20s cooldown).',
    type: 'crit'
  },
  astral_voice: {
    name: 'Astral Voice',
    twoPiece: '+10% ATK',
    fourPiece: 'Any squad Quick Assist grants 1 Astral stack (max 3), boosting Assist-entering Agent DMG by +8% per stack for 15s.',
    type: 'support'
  },
  swing_jazz: {
    name: 'Swing Jazz',
    twoPiece: '+20% Energy Regen',
    fourPiece: 'Launching Chain Attack or Ultimate increases entire squad DMG by +15% for 12s.',
    type: 'support'
  },
  proto_punk: {
    name: 'Proto Punk',
    twoPiece: '+15% Shield Effect',
    fourPiece: 'Triggering Defensive or Evasive Assist increases all squad DMG by +15% for 10s.',
    type: 'defense'
  },
  shockstar_disco: {
    name: 'Shockstar Disco',
    twoPiece: '+6% Impact',
    fourPiece: 'Basic Attacks, Dash Attacks, and Dodge Counters deal +20% Daze to main target.',
    type: 'stun'
  },
  soul_rock: {
    name: 'Soul Rock',
    twoPiece: '+16% DEF',
    fourPiece: 'Upon taking an enemy hit and losing HP, equipping agent takes 40% less DMG for 2.5s (15s cooldown).',
    type: 'defense'
  }
};

type AnomalyKind = 'assault' | 'shatter' | 'burn' | 'shock' | 'corruption';

const ANOMALY_TYPES: Record<AnomalyKind, {
  label: string;
  attribute: string;
  totalAtkMultiplier: number;
  detail: string;
  dotTicksTotal: number;
  isBurst: boolean;
}> = {
  assault: {
    label: 'Assault (Physical)',
    attribute: 'Physical',
    totalAtkMultiplier: 7.13,
    detail: '713% ATK instant burst (+ Flinch Daze)',
    dotTicksTotal: 0,
    isBurst: true
  },
  shatter: {
    label: 'Shatter (Ice)',
    attribute: 'Ice',
    totalAtkMultiplier: 5.0,
    detail: '500% ATK instant burst (+10% CRIT DMG taken while Frozen)',
    dotTicksTotal: 0,
    isBurst: true
  },
  burn: {
    label: 'Burn (Fire)',
    attribute: 'Fire',
    totalAtkMultiplier: 10.0,
    detail: '50% ATK × 20 ticks over 10s (1,000% ATK total)',
    dotTicksTotal: 20,
    isBurst: false
  },
  shock: {
    label: 'Shock (Electric)',
    attribute: 'Electric',
    totalAtkMultiplier: 12.5,
    detail: '125% ATK × 10 ticks over 10s (1,250% ATK total)',
    dotTicksTotal: 10,
    isBurst: false
  },
  corruption: {
    label: 'Corruption (Ether)',
    attribute: 'Ether',
    totalAtkMultiplier: 12.5,
    detail: '62.5% ATK × 20 ticks over 10s (1,250% ATK total)',
    dotTicksTotal: 20,
    isBurst: false
  }
};

// Verified Lv 60 Agent DEF Coefficient & Anomaly Level Buff Multiplier (~2.025 at Lv 60)
const LV60_DEF_COEFF = 794;
const LV60_ANOMALY_LEVEL_MULT = 2.025;
const TARGET_LV60_DEF = 794;

export default function ZzzDriveDiscOptimizer() {
  const [fourPieceSet, setFourPieceSet] = useState<string>('chaos_jazz');
  const [twoPieceSet, setTwoPieceSet] = useState<string>('freedom_blues');
  const [buildFocus, setBuildFocus] = useState<'anomaly' | 'crit'>('anomaly');
  const [anomalyType, setAnomalyType] = useState<AnomalyKind>('burn');

  // Stats
  const [baseAtk, setBaseAtk] = useState<number>(850);
  const [totalAtkPct, setTotalAtkPct] = useState<number>(70);
  const [critRate, setCritRate] = useState<number>(65);
  const [critDmg, setCritDmg] = useState<number>(140);
  const [anomalyProficiency, setAnomalyProficiency] = useState<number>(360);
  const [anomalyMasteryPct, setAnomalyMasteryPct] = useState<number>(30); // Disc 6 +30% AM
  const [penRatio, setPenRatio] = useState<number>(24); // Disc 5 +24% PEN Ratio or substat/2-pc
  const [dmgBonus, setDmgBonus] = useState<number>(45);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const finalAtk = Math.round(baseAtk * (1 + totalAtkPct / 100));

    // CRIT Expectation Multiplier
    const effectiveCritRate = Math.min(100, Math.max(5, critRate));
    const critMultiplier = 1 + (effectiveCritRate / 100) * (critDmg / 100);

    // Verified ZZZ Lv 60 DEF Multiplier: 794 / (794 + TargetDEF * (1 - PENRatio))
    const effectiveTargetDef = TARGET_LV60_DEF * Math.max(0, 1 - penRatio / 100);
    const defMultiplier = LV60_DEF_COEFF / (LV60_DEF_COEFF + effectiveTargetDef);

    // Verified ZZZ Anomaly Damage Formula (vs Lv 60 neutral 0% RES benchmark target):
    // Anomaly DMG = Final ATK * Anomaly MV * (1 + AP/100) * LevelMult(2.025) * (1 + DMG%) * DEF Mult
    const anomalyCfg = ANOMALY_TYPES[anomalyType];
    const apMultiplier = 1 + anomalyProficiency / 100;
    const dmgBonusFactor = 1 + dmgBonus / 100;

    const fullAnomalyTriggerDmg = Math.round(
      finalAtk * anomalyCfg.totalAtkMultiplier * apMultiplier * LV60_ANOMALY_LEVEL_MULT * dmgBonusFactor * defMultiplier
    );

    // Disorder Formula Estimate (assuming 450% base ATK + half remaining DoT duration detonated cleanly):
    // Base Disorder = (450% + Remaining DoT Multiplier) * Final ATK * (1 + AP/100) * LevelMult * (1 + DMG%) * DEF Mult
    const remainingDotMult = anomalyCfg.isBurst ? 0 : anomalyCfg.totalAtkMultiplier * 0.5;
    const disorderMultiplier = 4.5 + remainingDotMult;
    const estimatedDisorderDmg = Math.round(
      finalAtk * disorderMultiplier * apMultiplier * LV60_ANOMALY_LEVEL_MULT * dmgBonusFactor * defMultiplier
    );

    // Benchmark Heuristic Score (0–100, not an official in-game score)
    let score = 0;
    if (buildFocus === 'anomaly') {
      const apScore = Math.min(45, (anomalyProficiency / 400) * 45);
      const atkScore = Math.min(30, (finalAtk / 2400) * 30);
      const masteryScore = Math.min(25, (anomalyMasteryPct / 30) * 25);
      score = Math.round(apScore + atkScore + masteryScore);
    } else {
      const crScore = Math.min(35, (effectiveCritRate / 75) * 35);
      const cdScore = Math.min(35, (critDmg / 150) * 35);
      const atkScore = Math.min(30, (finalAtk / 2700) * 30);
      score = Math.round(crScore + cdScore + atkScore);
    }

    let grade = 'B';
    let gradeColor = 'text-slate-400 border-slate-700 bg-slate-900/60';
    if (score >= 90) {
      grade = 'SSS';
      gradeColor = 'text-amber-300 border-amber-500/50 bg-amber-950/40 shadow-amber-500/20';
    } else if (score >= 80) {
      grade = 'SS';
      gradeColor = 'text-purple-300 border-purple-500/50 bg-purple-950/40 shadow-purple-500/20';
    } else if (score >= 70) {
      grade = 'S';
      gradeColor = 'text-cyan-300 border-cyan-500/50 bg-cyan-950/40 shadow-cyan-500/20';
    } else if (score >= 55) {
      grade = 'A';
      gradeColor = 'text-emerald-300 border-emerald-500/50 bg-emerald-950/40 shadow-emerald-500/20';
    }

    return {
      finalAtk,
      critMultiplier,
      apMultiplier,
      defMultiplier,
      fullAnomalyTriggerDmg,
      estimatedDisorderDmg,
      anomalyCfg,
      score,
      grade,
      gradeColor
    };
  }, [baseAtk, totalAtkPct, critRate, critDmg, anomalyProficiency, anomalyMasteryPct, penRatio, dmgBonus, buildFocus, anomalyType]);

  const handleCopy = () => {
    const text = `ZZZ Drive Disc Build Analysis:
Focus: ${buildFocus.toUpperCase()} | Sets: 4-Pc ${DISC_SETS[fourPieceSet]?.name} + 2-Pc ${DISC_SETS[twoPieceSet]?.name}
Final ATK: ${analysis.finalAtk} | AP: ${anomalyProficiency} | PEN Ratio: ${penRatio}% (DEF Mult: ${(analysis.defMultiplier * 100).toFixed(1)}%)
${analysis.anomalyCfg.label} Full Proc (Lv60 neutral benchmark): ~${analysis.fullAnomalyTriggerDmg.toLocaleString()} DMG
Disorder Detonation Est. (50% remaining DoT): ~${analysis.estimatedDisorderDmg.toLocaleString()} DMG
CRIT Ratio: ${critRate}% CR / ${critDmg}% CD (${analysis.critMultiplier.toFixed(2)}x Avg)
Benchmark Score (Est.): ${analysis.grade} (${analysis.score}/100)`;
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
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-950 text-purple-300 border border-purple-800">
              DRIVE DISC &amp; ANOMALY FORMULA
            </span>
            <span className="text-xs text-slate-400">Lv 60 DEF &amp; AP Mechanics</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Drive Disc Set &amp; Anomaly Build Optimizer
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Compare 4-Piece + 2-Piece Drive Disc sets, calculate Lv 60 Attribute Anomaly damage with PEN Ratio, and model Disorder bursts.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Build'}
        </button>
      </div>

      {/* Archetype & Anomaly Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 bg-slate-950/60 p-2 rounded-xl border border-slate-800">
          <button
            onClick={() => setBuildFocus('anomaly')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              buildFocus === 'anomaly'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4" /> Anomaly &amp; Disorder Focus
          </button>
          <button
            onClick={() => setBuildFocus('crit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              buildFocus === 'crit'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Target className="w-4 h-4" /> Direct CRIT / Attack Focus
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Anomaly Reaction:</span>
          <select
            value={anomalyType}
            onChange={(e) => setAnomalyType(e.target.value as AnomalyKind)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-purple-300 font-bold"
          >
            {Object.entries(ANOMALY_TYPES).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Disc Sets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-purple-400 block">
            4-Piece Drive Disc Set
          </label>
          <select
            value={fourPieceSet}
            onChange={(e) => setFourPieceSet(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white font-bold"
          >
            {Object.entries(DISC_SETS).map(([key, val]) => (
              <option key={key} value={key}>{val.name} ({val.twoPiece})</option>
            ))}
          </select>
          <p className="text-[11px] text-slate-300 bg-slate-900/60 p-2 rounded border border-slate-800">
            <strong>4-Pc Bonus:</strong> {DISC_SETS[fourPieceSet]?.fourPiece}
          </p>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-amber-400 block">
            2-Piece Drive Disc Set
          </label>
          <select
            value={twoPieceSet}
            onChange={(e) => setTwoPieceSet(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white font-bold"
          >
            {Object.entries(DISC_SETS).map(([key, val]) => (
              <option key={key} value={key}>{val.name} ({val.twoPiece})</option>
            ))}
          </select>
          <p className="text-[11px] text-slate-300 bg-slate-900/60 p-2 rounded border border-slate-800">
            <strong>2-Pc Bonus:</strong> {DISC_SETS[twoPieceSet]?.twoPiece}
          </p>
        </div>
      </div>

      {/* Stats Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* ATK & PEN */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Attack &amp; PEN Ratio</span>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Base ATK (Agent + Engine)</span>
              <span className="font-bold text-white">{baseAtk}</span>
            </div>
            <input
              type="range"
              min={600}
              max={1700}
              value={baseAtk}
              onChange={(e) => setBaseAtk(parseInt(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Total ATK% Bonus</span>
              <span className="font-bold text-amber-300">+{totalAtkPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={160}
              value={totalAtkPct}
              onChange={(e) => setTotalAtkPct(parseInt(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">PEN Ratio % (Disc 5 / Puffer)</span>
              <span className="font-bold text-emerald-300">{penRatio}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={64}
              value={penRatio}
              onChange={(e) => setPenRatio(parseInt(e.target.value))}
              className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="pt-1 text-xs flex justify-between border-t border-slate-800">
            <span className="text-slate-400">Final ATK / DEF Mult:</span>
            <span className="font-extrabold text-amber-300">
              {analysis.finalAtk} ATK · {(analysis.defMultiplier * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Anomaly Stats */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Anomaly Metrics</span>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Anomaly Proficiency (AP)</span>
              <span className="font-bold text-purple-300">{anomalyProficiency} AP</span>
            </div>
            <input
              type="range"
              min={50}
              max={550}
              value={anomalyProficiency}
              onChange={(e) => setAnomalyProficiency(parseInt(e.target.value))}
              className="w-full accent-purple-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Anomaly Mastery % (Disc 6 +30%)</span>
              <span className="font-bold text-purple-300">+{anomalyMasteryPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              value={anomalyMasteryPct}
              onChange={(e) => setAnomalyMasteryPct(parseInt(e.target.value))}
              className="w-full accent-purple-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="pt-1 text-xs flex justify-between border-t border-slate-800">
            <span className="text-slate-400">AP Scalar (1 + AP/100):</span>
            <span className="font-extrabold text-purple-300">{analysis.apMultiplier.toFixed(2)}x</span>
          </div>
        </div>

        {/* CRIT & DMG Bonus */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">CRIT &amp; DMG Bonus</span>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">CRIT Rate %</span>
              <span className="font-bold text-cyan-300">{critRate}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={critRate}
              onChange={(e) => setCritRate(parseInt(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">CRIT DMG %</span>
              <span className="font-bold text-cyan-300">{critDmg}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={240}
              value={critDmg}
              onChange={(e) => setCritDmg(parseInt(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Elemental / All DMG Bonus %</span>
              <span className="font-bold text-cyan-300">+{dmgBonus}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={140}
              value={dmgBonus}
              onChange={(e) => setDmgBonus(parseInt(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="pt-1 text-xs flex justify-between border-t border-slate-800">
            <span className="text-slate-400">Avg CRIT Multiplier:</span>
            <span className="font-extrabold text-cyan-300">{analysis.critMultiplier.toFixed(2)}x</span>
          </div>
        </div>
      </div>

      {/* Performance Output Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center flex flex-col justify-center items-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Benchmark Heuristic</span>
          <div className={`text-4xl font-black my-1 px-4 py-1 rounded-xl border ${analysis.gradeColor}`}>
            {analysis.grade}
          </div>
          <span className="text-[11px] text-slate-400 font-medium">{analysis.score} / 100 Preset Score (Est.)</span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-purple-400 font-semibold uppercase">{analysis.anomalyCfg.label}</span>
          <div className="text-3xl font-black text-white mt-1">
            ~{analysis.fullAnomalyTriggerDmg.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            {analysis.anomalyCfg.detail}
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-amber-400 font-semibold uppercase">Disorder Detonation (Est.)</span>
          <div className="text-3xl font-black text-amber-300 mt-1">
            ~{analysis.estimatedDisorderDmg.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            450% base + 50% remaining DoT ticks
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between text-xs space-y-1">
          <span className="font-bold text-slate-300 uppercase tracking-wider">S-Rank Lv 15 Main Stats</span>
          <div className="text-slate-300 space-y-0.5">
            <div>• <strong>Disc 4:</strong> {buildFocus === 'anomaly' ? '+92 AP' : '+24% CR / +48% CD'}</div>
            <div>• <strong>Disc 5:</strong> +30% Elem DMG / +24% PEN</div>
            <div>• <strong>Disc 6:</strong> {buildFocus === 'anomaly' ? '+30% AM' : '+30% ATK / +60% ER'}</div>
            <div className="text-[10px] text-slate-500 pt-1">Substats per roll: +2.4% CR · +4.8% CD · +9 AP · +3.0% ATK%</div>
          </div>
        </div>
      </div>

      {/* Mechanics Note */}
      <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-4 text-xs text-purple-200 space-y-1.5">
        <h4 className="font-bold text-purple-300 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-purple-400" /> Benchmark Assumptions &amp; Formula
        </h4>
        <p className="text-slate-300 leading-relaxed">
          Damage estimates evaluate Lv 60 Agent scaling (<code className="text-purple-200">2.025</code> level buff multiplier) against a neutral Lv 60 target benchmark (<code className="text-purple-200">794 Base DEF</code>, <code className="text-purple-200">0% RES</code>, unstunned). Anomaly damage does not CRIT normally (except Jane Doe&apos;s Core Passive for Assault) and scales directly with <code className="text-purple-200">1 + AP / 100</code>.
        </p>
      </div>
    </div>
  );
}
