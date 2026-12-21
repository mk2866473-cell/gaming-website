/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Copy, Check, Info
} from 'lucide-react';

interface StunAgentConfig {
  id: string;
  name: string;
  attribute: string;
  baseImpact: number; // Verified Lv 60 (Core Skill F) Base Impact
  bonusStunMultiplierPct: number;
  exDazeMvDefault: number; // Representative EX Special Daze MV% estimate
  basicDazeMvDefault: number; // Representative Basic Combo Daze MV% estimate
  mechanic: string;
  signatureEngine: string;
}

const STUN_AGENTS: StunAgentConfig[] = [
  {
    id: 'qingyi',
    name: 'Qingyi',
    attribute: 'Electric',
    baseImpact: 136,
    bonusStunMultiplierPct: 80,
    exDazeMvDefault: 520,
    basicDazeMvDefault: 380,
    mechanic: 'Subjugation Stacks: Enchanted Blossom applies up to 20 stacks (+4% per stack at Core F), raising enemy Stun DMG Multiplier by up to +80% (total 230%).',
    signatureEngine: 'Ice-Jade Teapot'
  },
  {
    id: 'lycaon',
    name: 'Von Lycaon',
    attribute: 'Ice',
    baseImpact: 137,
    bonusStunMultiplierPct: 35,
    mechanic: 'Suppression: Charging Basic Attacks boosts Daze dealt; Core Passive increases stunned enemy Stun DMG Multiplier by +35% (total 185%).',
    exDazeMvDefault: 560,
    basicDazeMvDefault: 410,
    signatureEngine: 'The Restrained'
  },
  {
    id: 'koleda',
    name: 'Koleda',
    attribute: 'Fire',
    baseImpact: 134,
    bonusStunMultiplierPct: 0,
    mechanic: 'Furnace Fire: EX Special delivers burst Daze and gains extra Daze when coordinated with Ben Bigger.',
    exDazeMvDefault: 680,
    basicDazeMvDefault: 300,
    signatureEngine: 'Hellfire Gears'
  },
  {
    id: 'anby',
    name: 'Anby Demara',
    attribute: 'Electric',
    baseImpact: 136,
    bonusStunMultiplierPct: 0,
    mechanic: 'Thunderbolt Slash: Using EX Special directly after the 3rd Basic Attack hit accelerates Daze application with low field time.',
    exDazeMvDefault: 490,
    basicDazeMvDefault: 330,
    signatureEngine: 'Demara Battery Mark II'
  }
];

export default function ZzzDazeStunCalculator() {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('qingyi');
  const [hasDisc6Impact, setHasDisc6Impact] = useState<boolean>(true); // +18%
  const [hasShockstar2Pc, setHasShockstar2Pc] = useState<boolean>(true); // +6%
  const [hasShockstar4Pc, setHasShockstar4Pc] = useState<boolean>(true); // +20% Daze ONLY on Basic/Dash/Dodge Counter
  const [wengineImpactBonus, setWengineImpactBonus] = useState<number>(18);
  const [extraDazeBonusPct, setExtraDazeBonusPct] = useState<number>(0); // W-Engine passive or core Daze% buff
  const [qingyiSubjugationStacks, setQingyiSubjugationStacks] = useState<number>(20);
  const [skillDazeMv, setSkillDazeMv] = useState<number>(520);
  const [attackType, setAttackType] = useState<'ex' | 'basic'>('ex');
  const [enemyPreset, setEnemyPreset] = useState<'boss' | 'elite' | 'normal' | 'custom'>('boss');
  const [customDazeGauge, setCustomDazeGauge] = useState<number>(3200);
  const [enemyDazeResPct, setEnemyDazeResPct] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const agent = useMemo(() => {
    return STUN_AGENTS.find(a => a.id === selectedAgentId) || STUN_AGENTS[0];
  }, [selectedAgentId]);

  const handleAgentChange = (id: string) => {
    setSelectedAgentId(id);
    const next = STUN_AGENTS.find(a => a.id === id);
    if (next) {
      setSkillDazeMv(attackType === 'ex' ? next.exDazeMvDefault : next.basicDazeMvDefault);
    }
  };

  const handleAttackTypeChange = (nextType: 'ex' | 'basic') => {
    setAttackType(nextType);
    setSkillDazeMv(nextType === 'ex' ? agent.exDazeMvDefault : agent.basicDazeMvDefault);
  };

  const stunMetrics = useMemo(() => {
    let totalImpactBonusPct = 0;
    if (hasDisc6Impact) totalImpactBonusPct += 18;
    if (hasShockstar2Pc) totalImpactBonusPct += 6;
    totalImpactBonusPct += wengineImpactBonus;

    const finalImpact = Math.round(agent.baseImpact * (1 + totalImpactBonusPct / 100));

    // Verified ZZZ Base Stun Multiplier = 150%
    const baseStunMultiplier = 150;
    let agentBonusMulti = 0;
    if (agent.id === 'qingyi') {
      agentBonusMulti = Math.min(80, qingyiSubjugationStacks * 4);
    } else if (agent.id === 'lycaon') {
      agentBonusMulti = 35;
    }
    const finalStunMultiplier = baseStunMultiplier + agentBonusMulti;

    // 4-pc Shockstar Disco (+20% Daze) applies ONLY to Basic Attacks, Dash Attacks, and Dodge Counters (NOT EX Special)
    const shockstar4PcApplicable = hasShockstar4Pc && attackType === 'basic';
    const dazeBonusPct = extraDazeBonusPct + (shockstar4PcApplicable ? 20 : 0);
    const dazeResFactor = Math.max(0.2, 1 - enemyDazeResPct / 100);

    // Real ZZZ Daze Formula: Daze = Impact * (Skill Daze MV% / 100) * (1 + Daze% Bonus) * (1 - Enemy Daze RES%)
    const dazePerSkill = Math.round(
      finalImpact * (skillDazeMv / 100) * (1 + dazeBonusPct / 100) * dazeResFactor
    );

    const enemyDazeThreshold =
      enemyPreset === 'boss'
        ? 3200
        : enemyPreset === 'elite'
        ? 1600
        : enemyPreset === 'normal'
        ? 700
        : customDazeGauge;

    const chainAttackCount = enemyPreset === 'boss' ? 3 : enemyPreset === 'elite' ? 2 : 1;
    const skillsToStun = Math.ceil(enemyDazeThreshold / Math.max(1, dazePerSkill));
    const netDamageGainDuringStun = finalStunMultiplier - 100;

    return {
      finalImpact,
      totalImpactBonusPct,
      finalStunMultiplier,
      agentBonusMulti,
      shockstar4PcApplicable,
      dazeBonusPct,
      dazePerSkill,
      enemyDazeThreshold,
      chainAttackCount,
      skillsToStun,
      netDamageGainDuringStun
    };
  }, [
    agent,
    hasDisc6Impact,
    hasShockstar2Pc,
    hasShockstar4Pc,
    wengineImpactBonus,
    extraDazeBonusPct,
    qingyiSubjugationStacks,
    skillDazeMv,
    attackType,
    enemyPreset,
    customDazeGauge,
    enemyDazeResPct
  ]);

  const handleCopy = () => {
    const text = `ZZZ Daze & Stun Analysis:
Agent: ${agent.name} (${agent.attribute}) | Lv60 Core F Base Impact: ${agent.baseImpact}
Final Impact: ${stunMetrics.finalImpact} (+${stunMetrics.totalImpactBonusPct}%)
Skill Daze: ${stunMetrics.dazePerSkill} Daze (${attackType === 'ex' ? 'EX Special' : 'Basic/Dash/Counter'}, ${skillDazeMv}% Daze MV, +${stunMetrics.dazeBonusPct}% Daze Bonus, ${enemyDazeResPct}% Enemy RES)
Target Gauge (Estimate): ${stunMetrics.enemyDazeThreshold} Daze -> ~${stunMetrics.skillsToStun} casts to stun
Stun DMG Multiplier: ${stunMetrics.finalStunMultiplier}% (+${stunMetrics.agentBonusMulti}% agent bonus)`;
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
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
              STUN MULTIPLIER ENGINE
            </span>
            <span className="text-xs text-slate-400">Impact &amp; Daze Formula</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Daze &amp; Stun Multiplier Calculator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Calculate Daze using verified Lv 60 Core F Base Impact, Skill Daze Motion Value%, Shockstar Disco rules, and Stun DMG Multipliers.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Stun Stats'}
        </button>
      </div>

      {/* Stun Agent Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Select Stun Agent (Lv 60 Core F Base Impact)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STUN_AGENTS.map(a => (
            <button
              key={a.id}
              onClick={() => handleAgentChange(a.id)}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedAgentId === a.id
                  ? 'bg-amber-950/80 border-amber-500 shadow-md ring-1 ring-amber-500'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-extrabold text-sm text-white">{a.name}</div>
              <div className="text-[11px] text-amber-300">{a.attribute} Stun · Base {a.baseImpact} Impact</div>
            </button>
          ))}
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Gear Impact Configuration */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Impact Gear &amp; Discs
          </span>

          <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
            <span className="text-xs text-slate-300">Partition 6 Main Stat: Impact (+18%)</span>
            <input
              type="checkbox"
              checked={hasDisc6Impact}
              onChange={(e) => setHasDisc6Impact(e.target.checked)}
              className="accent-amber-400 rounded w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
            <span className="text-xs text-slate-300">2-Pc Shockstar Disco (+6% Impact)</span>
            <input
              type="checkbox"
              checked={hasShockstar2Pc}
              onChange={(e) => setHasShockstar2Pc(e.target.checked)}
              className="accent-amber-400 rounded w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
            <span className="text-xs text-slate-300">4-Pc Shockstar (+20% Daze: Basic/Dash/Counter)</span>
            <input
              type="checkbox"
              checked={hasShockstar4Pc}
              onChange={(e) => setHasShockstar4Pc(e.target.checked)}
              className="accent-amber-400 rounded w-4 h-4 cursor-pointer"
            />
          </label>

          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">W-Engine Impact % (e.g. +18%)</span>
              <span className="font-bold text-amber-300">+{wengineImpactBonus}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              value={wengineImpactBonus}
              onChange={(e) => setWengineImpactBonus(parseInt(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Other Daze Bonus % (Engine Passive / Core)</span>
              <span className="font-bold text-cyan-300">+{extraDazeBonusPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              value={extraDazeBonusPct}
              onChange={(e) => setExtraDazeBonusPct(parseInt(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>
        </div>

        {/* Agent Special & Skill MV */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            {agent.name} Skill &amp; Stun Tuning
          </span>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => handleAttackTypeChange('ex')}
              className={`py-1.5 px-2 text-xs font-bold rounded-lg transition-all ${
                attackType === 'ex' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300'
              }`}
            >
              EX Special
            </button>
            <button
              onClick={() => handleAttackTypeChange('basic')}
              className={`py-1.5 px-2 text-xs font-bold rounded-lg transition-all ${
                attackType === 'basic' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300'
              }`}
            >
              Basic / Dash / Counter
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Skill Daze Multiplier (MV%)</span>
              <span className="font-bold text-amber-300">{skillDazeMv}%</span>
            </div>
            <input
              type="range"
              min={100}
              max={1200}
              step={10}
              value={skillDazeMv}
              onChange={(e) => setSkillDazeMv(parseInt(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
            />
            <p className="text-[10px] text-slate-500">
              {hasShockstar4Pc
                ? stunMetrics.shockstar4PcApplicable
                  ? '4-pc Shockstar (+20% Daze) applies to this attack.'
                  : '4-pc Shockstar (+20% Daze) does NOT apply to EX Specials.'
                : '4-pc Shockstar disabled.'}
            </p>
          </div>

          {agent.id === 'qingyi' && (
            <div className="space-y-2 pt-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Subjugation Stacks (0–20)</span>
                <span className="font-bold text-amber-400">{qingyiSubjugationStacks} (+{qingyiSubjugationStacks * 4}%)</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={qingyiSubjugationStacks}
                onChange={(e) => setQingyiSubjugationStacks(parseInt(e.target.value))}
                className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>
          )}

          <div className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <span className="font-bold text-amber-300 block mb-1">Signature Stun Mechanic:</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">{agent.mechanic}</p>
          </div>
        </div>

        {/* Enemy Stun Profile */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Target Daze Gauge (Estimate)
          </span>

          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'boss', label: 'Boss (~3,200)' },
              { id: 'elite', label: 'Elite (~1,600)' },
              { id: 'normal', label: 'Mob (~700)' },
              { id: 'custom', label: 'Custom Gauge' }
            ].map(e => (
              <button
                key={e.id}
                onClick={() => setEnemyPreset(e.id as any)}
                className={`py-2 px-1 text-xs font-bold rounded-lg transition-all ${
                  enemyPreset === e.id
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>

          {enemyPreset === 'custom' && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Custom Target Daze Gauge</span>
                <span className="font-bold text-white">{customDazeGauge}</span>
              </div>
              <input
                type="range"
                min={400}
                max={6000}
                step={100}
                value={customDazeGauge}
                onChange={(e) => setCustomDazeGauge(parseInt(e.target.value))}
                className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>
          )}

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Enemy Daze RES %</span>
              <span className="font-bold text-cyan-300">{enemyDazeResPct > 0 ? `+${enemyDazeResPct}%` : `${enemyDazeResPct}%`}</span>
            </div>
            <input
              type="range"
              min={-20}
              max={40}
              step={5}
              value={enemyDazeResPct}
              onChange={(e) => setEnemyDazeResPct(parseInt(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="space-y-1.5 pt-1 text-xs border-t border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">Target Gauge (Est.):</span>
              <span className="font-bold text-white">{stunMetrics.enemyDazeThreshold.toLocaleString()} Daze</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Chain Prompts on Stun:</span>
              <span className="font-bold text-cyan-300">{stunMetrics.chainAttackCount} Chain Attacks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Results Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Total Effective Impact</span>
          <div className="text-3xl font-black text-amber-300 mt-1">
            {stunMetrics.finalImpact}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            {agent.baseImpact} Base + {stunMetrics.totalImpactBonusPct}% Impact%
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Daze Per Skill Cast</span>
          <div className="text-3xl font-black text-emerald-400 mt-1">
            {stunMetrics.dazePerSkill.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            ~{stunMetrics.skillsToStun} casts vs {stunMetrics.enemyDazeThreshold.toLocaleString()} gauge
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Stun DMG Multiplier</span>
          <div className="text-3xl font-black text-cyan-300 mt-1">
            {stunMetrics.finalStunMultiplier}%
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            150% Base + {stunMetrics.agentBonusMulti}% Agent Bonus
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center flex flex-col justify-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Stun Vulnerability</span>
          <div className="text-2xl font-black text-white mt-1">
            +{stunMetrics.netDamageGainDuringStun}% DMG
          </div>
          <span className="text-[11px] text-amber-300 block mt-1 font-semibold">
            {(stunMetrics.finalStunMultiplier / 100).toFixed(2)}x squad DMG while stunned
          </span>
        </div>
      </div>

      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Formula: <code className="text-amber-300">Daze = Impact × (Skill Daze MV% / 100) × (1 + Daze% Bonus) × (1 − Enemy Daze RES%)</code>. Boss and Elite Daze gauges vary significantly by Shiyu Defense / Deadly Assault stage and are shown as adjustable target estimates.
        </p>
      </div>
    </div>
  );
}
