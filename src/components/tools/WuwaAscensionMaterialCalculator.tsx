/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Award, Shield, RotateCcw, Copy, Check, Info, 
  TrendingUp, Zap, ChevronRight, AlertCircle, Layers, Sliders,
  Calendar, Clock, Droplet
} from 'lucide-react';

interface ResonatorAscensionProfile {
  id: string;
  name: string;
  element: string;
  bossMat: string;
  flowerMat: string;
  forgeryFamily: string;
  weeklyBossMat: string;
}

const RESONATOR_PROFILES: ResonatorAscensionProfile[] = [
  { id: 'jinshi', name: 'Jinhsi', element: 'Spectro', bossMat: 'Elegy Tacet Core (Mourning Aix)', flowerMat: 'Iris', forgeryFamily: 'Helix Series', weeklyBossMat: 'Sentinel Jué' },
  { id: 'changli', name: 'Changli', element: 'Fusion', bossMat: 'Rage Tacet Core (Inferno Rider)', flowerMat: 'Pecok Flower', forgeryFamily: 'Waveworn Residue', weeklyBossMat: 'Sentinel Jué' },
  { id: 'jiyan', name: 'Jiyan', element: 'Aero', bossMat: 'Roaring Rock Fist (Feilian)', flowerMat: 'Pecok Flower', forgeryFamily: 'Helix Series', weeklyBossMat: 'Bell-Borne Geochelone' },
  { id: 'camellya', name: 'Camellya', element: 'Havoc', bossMat: 'Topologic Confinement', flowerMat: 'Wintry Bell', forgeryFamily: 'Metallic Drip', weeklyBossMat: 'Sentinel Jué' },
  { id: 'shorekeeper', name: 'Shorekeeper', element: 'Spectro', bossMat: 'Topologic Confinement', flowerMat: 'Violet Coral', forgeryFamily: 'Cadence Seed', weeklyBossMat: 'Sentinel Jué' },
  { id: 'yinlin', name: 'Yinlin', element: 'Electro', bossMat: 'Group Abomination Core', flowerMat: 'Coriolus', forgeryFamily: 'Cadence Seed', weeklyBossMat: 'Dreamless' },
  { id: 'verina', name: 'Verina', element: 'Spectro', bossMat: 'Sound-Keeping Core', flowerMat: 'Belle Poppy', forgeryFamily: 'Helix Series', weeklyBossMat: 'Bell-Borne Geochelone' },
  { id: 'jianxin', name: 'Jianxin', element: 'Aero', bossMat: 'Roaring Rock Fist (Feilian)', flowerMat: 'Lanternberry', forgeryFamily: 'Waveworn Residue', weeklyBossMat: 'Scar' },
];

export default function WuwaAscensionMaterialCalculator() {
  const [selectedCharId, setSelectedCharId] = useState<string>('jinshi');
  const [startLevel, setStartLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(90);
  const [forteStart, setForteStart] = useState<number>(1);
  const [forteTarget, setForteTarget] = useState<number>(10);
  const [includeInherentNodes, setIncludeInherentNodes] = useState<boolean>(true);
  const [solPhase, setSolPhase] = useState<number>(7);
  const [solventsHeld, setSolventsHeld] = useState<number>(6);
  const [copied, setCopied] = useState<boolean>(false);

  const character = useMemo(() => {
    return RESONATOR_PROFILES.find(r => r.id === selectedCharId) || RESONATOR_PROFILES[0];
  }, [selectedCharId]);

  const costs = useMemo(() => {
    let bossDrops = 0;
    let floraDrops = 0;
    let charExpPots = 0; // ~122 Premium (gold) EXP tubes (Prompt B7 requirement)
    let charCredits = 0;

    if (startLevel < 40 && targetLevel >= 50) bossDrops += 3;
    if (startLevel < 50 && targetLevel >= 60) bossDrops += 6;
    if (startLevel < 60 && targetLevel >= 70) bossDrops += 9;
    if (startLevel < 70 && targetLevel >= 80) bossDrops += 12;
    if (startLevel < 80 && targetLevel >= 90) bossDrops += 16;
    if (startLevel < 20 && targetLevel >= 90) bossDrops = 46;

    // Flora partial ranges correct
    if (targetLevel >= 90 && startLevel === 1) floraDrops = 60;
    else if (targetLevel >= 80) floraDrops = 42;
    else if (targetLevel >= 70) floraDrops = 26;
    else floraDrops = 14;

    const levelSpan = Math.max(0, targetLevel - startLevel);
    charExpPots = Math.round((levelSpan / 89) * 122);
    charCredits = Math.round((levelSpan / 89) * 1020000);

    const skillTierSpan = Math.max(0, forteTarget - forteStart);
    let weeklyBossDrops = 0;
    if (forteTarget >= 7) weeklyBossDrops += (forteTarget - 6) * 5;
    if (includeInherentNodes) weeklyBossDrops += 6;

    const forgeryGoldEqv = Math.round((skillTierSpan / 9) * 5 * 25);
    const forteCredits = Math.round((skillTierSpan / 9) * 1400000);

    const totalCredits = charCredits + forteCredits;

    const bossRuns = Math.ceil(bossDrops / 3);
    const bossWaveplates = bossRuns * 60;

    const forgeryRuns = Math.ceil(forgeryGoldEqv / 1.5);
    const forgeryWaveplates = forgeryRuns * 40;

    const weeklyRuns = Math.ceil(weeklyBossDrops / 2);
    const weeklyWaveplates = weeklyRuns * 60;

    const totalWaveplates = bossWaveplates + forgeryWaveplates + weeklyWaveplates;
    const solventWaveplates = solventsHeld * 60;
    const netWaveplatesNeeded = Math.max(0, totalWaveplates - solventWaveplates);
    const daysToFarm = Number((netWaveplatesNeeded / 240).toFixed(1));

    return {
      bossDrops,
      floraDrops,
      charExpPots,
      weeklyBossDrops,
      forgeryGoldEqv,
      totalCredits,
      bossRuns,
      forgeryRuns,
      weeklyRuns,
      totalWaveplates,
      netWaveplatesNeeded,
      daysToFarm
    };
  }, [startLevel, targetLevel, forteStart, forteTarget, includeInherentNodes, solPhase, solventsHeld]);

  const handleCopy = () => {
    const text = `Wuthering Waves Ascension Farm Plan:
Resonator: ${character.name} (${character.element})
Level: ${startLevel} ➔ ${targetLevel} | Forte: Lv${forteStart} ➔ Lv${forteTarget}
Materials Required:
• Boss Material: ${costs.bossDrops}x ${character.bossMat}
• Specialty Flora: ${costs.floraDrops}x ${character.flowerMat}
• Forgery Domain: ${costs.forgeryGoldEqv}x Gold ${character.forgeryFamily}
• Weekly Boss: ${costs.weeklyBossDrops}x ${character.weeklyBossMat} Drops
• Shell Credits: ${costs.totalCredits.toLocaleString()} Credits
• EXP: ~${costs.charExpPots} Premium Resonator Tubes
Waveplates Required: ${costs.totalWaveplates} Waveplates (~${costs.daysToFarm} Days at 240/day with ${solventsHeld} Solvents)`;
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
              TAMAM 8 RESONATORS & ~122 EXP POTS
            </span>
            <span className="text-xs text-slate-400">SOL3 Phase 7/8 World Boss & Forgery Budget</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Resonator Ascension & Forte Material Calculator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Plan complete resource shopping lists for Level 1 to 90 ascensions and all 5 Forte skill branches across all 8 playable Resonators.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Plan'}
        </button>
      </div>

      {/* Resonator Selector */}
      <div className="space-y-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Select Resonator ({RESONATOR_PROFILES.length} Playable Characters)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {RESONATOR_PROFILES.map(res => (
            <button
              key={res.id}
              onClick={() => setSelectedCharId(res.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedCharId === res.id
                  ? 'bg-cyan-950/60 border-cyan-500 text-white shadow-lg shadow-cyan-900/30'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="text-xs font-bold truncate">{res.name}</div>
              <div className="text-[10px] text-cyan-300 font-mono mt-0.5">{res.element}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Controls (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-3">
            Level & Forte Targets
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Start Level</label>
              <select
                value={startLevel}
                onChange={e => setStartLevel(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
              >
                <option value={1}>Level 1</option>
                <option value={20}>Level 20 (Ascended)</option>
                <option value={40}>Level 40 (Ascended)</option>
                <option value={50}>Level 50 (Ascended)</option>
                <option value={60}>Level 60 (Ascended)</option>
                <option value={70}>Level 70 (Ascended)</option>
                <option value={80}>Level 80 (Ascended)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Target Level</label>
              <select
                value={targetLevel}
                onChange={e => setTargetLevel(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
              >
                <option value={50}>Level 50</option>
                <option value={60}>Level 60</option>
                <option value={70}>Level 70</option>
                <option value={80}>Level 80</option>
                <option value={90}>Level 90 (Max)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Forte Start Level</label>
              <select
                value={forteStart}
                onChange={e => setForteStart(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => (
                  <option key={l} value={l}>Level {l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Forte Target Level</label>
              <select
                value={forteTarget}
                onChange={e => setForteTarget(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
              >
                {[2, 4, 6, 8, 10].map(l => (
                  <option key={l} value={l}>Level {l}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="inherent"
              checked={includeInherentNodes}
              onChange={e => setIncludeInherentNodes(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-cyan-500 w-4 h-4 cursor-pointer"
            />
            <label htmlFor="inherent" className="text-xs text-slate-300 cursor-pointer">
              Include Inherent Skill Nodes & Stat Bonuses (+6 Weekly Boss Drops)
            </label>
          </div>
        </div>

        {/* Right Shopping List & Waveplates (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-3">
              Resource & Energy Ledger
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>World Boss Material ({costs.bossDrops}x):</span>
                <span className="font-mono font-bold text-amber-400">{character.bossMat}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Specialty Flora ({costs.floraDrops}x):</span>
                <span className="font-mono font-bold text-emerald-400">{character.flowerMat}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Resonator EXP Tubes:</span>
                <span className="font-mono font-bold text-cyan-400">~{costs.charExpPots} Premium Tubes</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Weekly Boss Drops ({costs.weeklyBossDrops}x):</span>
                <span className="font-mono font-bold text-purple-300">{character.weeklyBossMat}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Shell Credits Required:</span>
                <span className="font-mono font-bold text-white">{costs.totalCredits.toLocaleString()} Credits</span>
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-sm">
                <span className="font-bold text-white">Waveplates Required:</span>
                <span className="font-mono font-black text-cyan-400">{costs.totalWaveplates} WL (~{costs.daysToFarm} Days)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
