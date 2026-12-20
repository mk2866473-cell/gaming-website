/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { 
  Crosshair, Skull, Shield, Zap, Target, Search, HelpCircle, 
  Award, Share2, Download, Check, Sparkles, AlertTriangle, 
  ChevronRight, Eye, Flame, Bomb, Swords, Filter, RotateCcw, 
  Info, ArrowLeft, ArrowRight
} from 'lucide-react';

import {
  HELLDIVERS_ENEMIES,
  HELLDIVERS_WEAPONS,
} from '../../utils/helldiversData';

export type Faction = 'bugs' | 'bots' | 'illuminate';

export interface Weakspot {
  label: string;
  multiplier: string;
  xPct: number; // 0 - 100 for SVG diagram position
  yPct: number;
  description: string;
}

export interface WeaponCounter {
  name: string;
  category: 'Primary' | 'Secondary' | 'Support' | 'Explosive';
  effectivenessPct: number; // 0 - 100%
  note: string;
  minLevel: number;
}

export interface StratagemCounter {
  name: string;
  tier: 'S Tier' | 'A Tier' | 'B Tier' | 'C Tier' | 'F Tier';
  note: string;
}

export interface EnemyData {
  id: string;
  name: string;
  faction: Faction;
  baseHp: number;
  armorLevel: number; // 0 = None, 2 = Medium, 5 = Heavy, 6 = Super Heavy
  speed: 'Slow' | 'Medium' | 'Fast' | 'Extreme';
  dangerRating: 'Low' | 'Medium' | 'High' | 'Lethal';
  weakspots: Weakspot[];
  bestWeapons: WeaponCounter[];
  worstWeapons: { name: string; reason: string }[];
  bestStratagems: StratagemCounter[];
  tacticalTip: string;
  threeStepGuide: [string, string, string];
  h2Title: string;
  h2Content: string;
  weakspotH2Title: string;
  weakspotH2Content: string;
}

export interface MatrixWeapon {
  id: string;
  name: string;
  category: string;
  apLevel: number;
}

export const MATRIX_WEAPONS: MatrixWeapon[] = HELLDIVERS_WEAPONS.filter((w) =>
  w.toolScopes.includes('weaknessMatrix')
).map((w) => ({
  id: w.id,
  name: w.name,
  category: w.matrixCategory,
  apLevel: w.matrixApLevel,
}));

export const ENEMIES_CATALOG: EnemyData[] = HELLDIVERS_ENEMIES.filter((e) =>
  e.toolScopes.includes('weakness')
).map((e) => ({
  id: e.id,
  name: e.name,
  faction: e.faction === 'Terminids' ? 'bugs' : 'bots',
  baseHp: e.baseHp,
  armorLevel: e.armorLevel,
  speed: e.speed,
  dangerRating: e.dangerRating,
  weakspots: e.weakspots,
  bestWeapons: e.bestWeapons,
  worstWeapons: e.worstWeapons,
  bestStratagems: e.bestStratagems,
  tacticalTip: e.tacticalNote,
  threeStepGuide: e.threeStepGuide,
  h2Title: e.h2Title,
  h2Content: e.h2Content,
  weakspotH2Title: e.weakspotH2Title,
  weakspotH2Content: e.weakspotH2Content,
}));

export default function HelldiversEnemyWeaknessCalculator() {
  // State
  const [selectedFaction, setSelectedFaction] = useState<Faction>('bugs');
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>('charger');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<number>(1); // Min weapon level unlocked
  const [activeTab, setActiveTab] = useState<'matrix' | 'quiz' | 'guide'>('guide');

  // Interactive Quiz State
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizStreak, setQuizStreak] = useState<number>(0);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  // Emergency Help Modal
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);

  // Social Export Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Filtered Enemies by Faction & Search
  const filteredEnemies = useMemo(() => {
    return ENEMIES_CATALOG.filter(e => {
      const matchFaction = e.faction === selectedFaction;
      const matchSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.h2Title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.tacticalTip.toLowerCase().includes(searchQuery.toLowerCase());
      return matchFaction && matchSearch;
    });
  }, [selectedFaction, searchQuery]);

  // Currently Selected Enemy
  const currentEnemy = useMemo(() => {
    return ENEMIES_CATALOG.find(e => e.id === selectedEnemyId) || ENEMIES_CATALOG[0];
  }, [selectedEnemyId]);

  // Quiz Click Handler
  const handleQuizClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Check distance to any weakspot
    let hitWeakspot: Weakspot | null = null;
    currentEnemy.weakspots.forEach(ws => {
      const dist = Math.sqrt(Math.pow(clickX - ws.xPct, 2) + Math.pow(clickY - ws.yPct, 2));
      if (dist < 18) {
        hitWeakspot = ws;
      }
    });

    if (hitWeakspot) {
      setQuizScore(prev => prev + 100);
      setQuizStreak(prev => prev + 1);
      setQuizFeedback(`CRITICAL HIT! You targeted ${(hitWeakspot as Weakspot).label} (${(hitWeakspot as Weakspot).multiplier})`);
    } else {
      setQuizStreak(0);
      setQuizFeedback(`MISSED WEAKSPOT! Armor deflected your shot. Aim for red targets.`);
    }

    setTimeout(() => setQuizFeedback(null), 3000);
  };

  // High-Res Image Export Card
  const handleExportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1080;
    canvas.height = 1080;

    // Canvas Background
    const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
    bg.addColorStop(0, '#060810');
    bg.addColorStop(1, '#0c101d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1080);

    // Border
    ctx.strokeStyle = '#FFE900';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 1000, 1000);

    const drawFitText = (text: string, x: number, y: number, maxWidth: number, fontStyle: string, maxFontSize: number) => {
      let fontSize = maxFontSize;
      ctx.font = `900 ${fontSize}px ${fontStyle}`;
      while (ctx.measureText(text).width > maxWidth && fontSize > 14) {
        fontSize -= 2;
        ctx.font = `900 ${fontSize}px ${fontStyle}`;
      }
      ctx.fillText(text, x, y);
    };

    // Header
    ctx.fillStyle = '#FFE900';
    drawFitText(`HOW TO KILL ${currentEnemy.name.toUpperCase()} IN 3 STEPS`, 90, 120, 900, 'sans-serif', 38);

    ctx.fillStyle = '#94a3b8';
    drawFitText(`SUPER EARTH COMBAT INTEL // TACTICAL BRIEFING 2026`, 90, 170, 900, 'monospace', 22);

    // Enemy Stats Card
    ctx.fillStyle = 'rgba(20, 24, 38, 0.9)';
    ctx.roundRect(90, 210, 900, 180, 20);
    ctx.fill();

    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`FACTION: ${currentEnemy.faction.toUpperCase()}  |  HEALTH: ${currentEnemy.baseHp} HP  |  ARMOR: CLASS ${currentEnemy.armorLevel}`, 130, 260);

    ctx.fillStyle = '#FFFFFF';
    drawFitText(`PRIMARY WEAKSPOT: ${currentEnemy.weakspots[0]?.label || 'Unarmored Body'}`, 130, 315, 820, 'sans-serif', 30);

    ctx.fillStyle = '#34d399';
    drawFitText(`BEST WEAPON: ${currentEnemy.bestWeapons[0]?.name || 'Anti-Tank'} (${currentEnemy.bestWeapons[0]?.effectivenessPct}% Effective)`, 130, 360, 820, 'monospace', 22);

    // 3 Step Guide Box
    ctx.fillStyle = 'rgba(12, 16, 28, 0.95)';
    ctx.roundRect(90, 420, 900, 520, 20);
    ctx.fill();

    ctx.font = '900 28px sans-serif';
    ctx.fillStyle = '#FFE900';
    ctx.fillText('TACTICAL EXECUTION PROTOCOL:', 130, 480);

    currentEnemy.threeStepGuide.forEach((step, idx) => {
      const y = 540 + (idx * 125);
      ctx.fillStyle = '#FFE900';
      ctx.beginPath();
      ctx.arc(150, y - 8, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.font = '900 20px monospace';
      ctx.fillText(`${idx + 1}`, 145, y - 1);

      ctx.fillStyle = '#FFFFFF';
      drawFitText(step, 190, y, 760, 'sans-serif', 22);
    });

    // Branding Footer
    ctx.fillStyle = '#FFE900';
    drawFitText('GAMINGTOOLSHUB.COM // ENEMY WEAKNESS CALCULATOR 2026', 90, 980, 900, 'monospace', 24);

    setTimeout(() => {
      const uri = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `how-to-kill-${currentEnemy.id}-helldivers-2.png`;
      link.href = uri;
      link.click();
    }, 150);
  };

  const handleShare = () => {
    const text = `HELLDIVERS 2 ENEMY WEAKNESS GUIDE\n` +
      `Target: ${currentEnemy.name} (${currentEnemy.baseHp} HP, Armor Class ${currentEnemy.armorLevel})\n` +
      `Weakspot: ${currentEnemy.weakspots[0]?.label} (${currentEnemy.weakspots[0]?.multiplier})\n` +
      `Best Counter: ${currentEnemy.bestWeapons[0]?.name}\n` +
      `Tip: ${currentEnemy.tacticalTip}\n` +
      `Full Counter Matrix: https://gamingtoolshub.com/tools/helldivers-2-enemy-weakness-calculator`;

    navigator.clipboard.writeText(text);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <div className="space-y-8 text-zinc-100 font-sans">
      {/* Hidden Canvas for High-Res PNG Export */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Top Banner & Search Header */}
      <div className="bg-[#090b14] border-2 border-[#FFE900]/40 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFE900]/10 border border-[#FFE900]/40 flex items-center justify-center text-[#FFE900]">
              <Skull className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#FFE900] font-bold">
                Super Earth Xenobiology Database
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide uppercase">
                Enemy Weakness & Counter Matrix Guide (2026)
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowHelpModal(true)}
              className="px-3.5 py-2 rounded-xl bg-red-600/20 border border-red-500/50 text-red-400 hover:bg-red-600/30 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 animate-bounce" />
              I Can't Kill {currentEnemy.name}!
            </button>
            <button
              onClick={handleExportImage}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition font-mono"
            >
              <Download className="w-4 h-4 text-[#FFE900]" />
              Export Reddit Guide (PNG)
            </button>
            <button
              onClick={handleShare}
              className="px-3.5 py-2 rounded-xl bg-[#FFE900] text-black font-black uppercase text-xs tracking-wider flex items-center gap-1.5 hover:bg-[#fff033] shadow cursor-pointer transition"
            >
              {copiedShare ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copiedShare ? 'Copied' : 'Share Intel'}
            </button>
          </div>
        </div>

        {/* Search Bar & Level Filter */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 relative">
            <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 'How to kill Charger', 'Hulk weakspot', 'Bile Titan'..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-sm font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFE900]"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2 bg-zinc-950 p-2 rounded-xl border border-zinc-800">
            <Filter className="w-4 h-4 text-[#FFE900]" />
            <span className="text-xs font-mono text-zinc-400">Weapon Level:</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(Number(e.target.value))}
              aria-label="Filter counters by unlocked player level"
              className="bg-zinc-900 text-xs font-mono font-bold text-white rounded px-2 py-1 border border-zinc-700 focus:outline-none"
            >
              <option value={1}>All Levels (1-50)</option>
              <option value={5}>Level 5+ Weapons</option>
              <option value={10}>Level 10+ Weapons</option>
              <option value={20}>Level 20+ High Anti-Tank</option>
            </select>
          </div>
        </div>
      </div>

      {/* Faction Selector & Enemy Grid Carousel */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedFaction('bugs')}
              className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-2 border ${
                selectedFaction === 'bugs'
                  ? 'bg-red-950/80 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Flame className="w-4 h-4 text-red-500" />
              TERMINIDS (BUGS)
            </button>
            <button
              onClick={() => setSelectedFaction('bots')}
              className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-2 border ${
                selectedFaction === 'bots'
                  ? 'bg-slate-900 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4 text-cyan-400" />
              AUTOMATONS (BOTS)
            </button>
          </div>

          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs font-mono">
            <button
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-1.5 rounded-lg font-bold uppercase transition ${activeTab === 'guide' ? 'bg-[#FFE900] text-black' : 'text-zinc-400'}`}
            >
              Tactical Intel
            </button>
            <button
              onClick={() => setActiveTab('matrix')}
              className={`px-3 py-1.5 rounded-lg font-bold uppercase transition ${activeTab === 'matrix' ? 'bg-[#FFE900] text-black' : 'text-zinc-400'}`}
            >
              Counter Matrix
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-3 py-1.5 rounded-lg font-bold uppercase transition ${activeTab === 'quiz' ? 'bg-[#FFE900] text-black' : 'text-zinc-400'}`}
            >
              Weakspot Quiz
            </button>
          </div>
        </div>

        {/* Enemy Selection Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredEnemies.map((enemy) => {
            const isSelected = selectedEnemyId === enemy.id;
            return (
              <button
                key={enemy.id}
                onClick={() => setSelectedEnemyId(enemy.id)}
                className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between text-left relative overflow-hidden ${
                  isSelected
                    ? 'bg-[#090b14] border-[#FFE900] shadow-[0_0_15px_rgba(255,233,0,0.25)] ring-1 ring-[#FFE900]'
                    : 'bg-[#090a0f] border-zinc-800 hover:border-zinc-700 hover:bg-[#0c0f1d]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span className="uppercase">{enemy.speed}</span>
                    <span className={`px-1.5 py-0.5 rounded font-bold ${enemy.armorLevel >= 5 ? 'bg-red-500/20 text-red-400' : 'bg-zinc-800 text-zinc-300'}`}>
                      Armor {enemy.armorLevel}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-black text-white group-hover:text-[#FFE900]">
                    {enemy.name}
                  </h3>
                </div>

                <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-500">HP</span>
                  <span className="text-[#FFE900] font-bold">{enemy.baseHp}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: TACTICAL INTEL DETAILED PANEL */}
      {activeTab === 'guide' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Col: Interactive Weakspot Visual Diagram */}
          <div className="lg:col-span-5 bg-[#090a0f] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-xs font-mono font-bold text-[#FFE900] uppercase tracking-wider flex items-center gap-1.5">
                <Crosshair className="w-4 h-4 text-[#FFE900]" />
                Weakspot Target Map: {currentEnemy.name}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-700">
                Click Target Circles
              </span>
            </div>

            {/* Interactive Visual Blueprint Canvas/SVG */}
            <div className="relative w-full h-64 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden flex items-center justify-center font-mono">
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

              {/* Central Stylized Enemy Silhoutte Icon */}
              <div className="flex flex-col items-center justify-center text-zinc-700 space-y-2">
                <Skull className="w-24 h-24 opacity-30 text-[#FFE900]" />
                <span className="text-xs font-bold tracking-widest text-zinc-500 uppercase">{currentEnemy.name} Visual Diagram</span>
              </div>

              {/* Target Circles overlay */}
              {currentEnemy.weakspots.map((ws, idx) => (
                <div
                  key={idx}
                  style={{ top: `${ws.yPct}%`, left: `${ws.xPct}%` }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center text-red-400 font-bold text-xs animate-ping absolute inset-0" />
                  <div className="w-9 h-9 rounded-full bg-red-950/80 border-2 border-red-500 flex items-center justify-center text-red-400 font-black text-xs shadow-lg relative z-10 hover:scale-110 transition">
                    {idx + 1}
                  </div>

                  {/* Tooltip on Hover */}
                  <div className="hidden group-hover:block absolute bottom-10 left-1/2 -translate-x-1/2 w-48 bg-zinc-900 border border-red-500/50 p-2.5 rounded-lg text-[10px] text-zinc-200 z-30 shadow-xl pointer-events-none">
                    <span className="font-bold text-red-400 block uppercase">{ws.label}</span>
                    <span className="text-emerald-400 block font-mono font-bold mt-0.5">{ws.multiplier}</span>
                    <p className="mt-1 text-zinc-400 leading-tight">{ws.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Weakspots List */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
                Identified Vulnerabilities:
              </h4>
              {currentEnemy.weakspots.map((ws, idx) => (
                <div key={idx} className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-white flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-red-500/20 text-red-400 border border-red-500 flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      {ws.label}
                    </span>
                    <span className="text-emerald-400 font-mono text-[11px]">{ws.multiplier}</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed pl-5">
                    {ws.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Col: Stats & Loadout Recommendations */}
          <div className="lg:col-span-7 space-y-6">
            {/* Stat Header Card */}
            <div className="bg-[#090a0f] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800">
                <div>
                  <span className="text-xs font-mono text-zinc-400 uppercase">Target Classification</span>
                  <h2 className="text-2xl font-black text-white">{currentEnemy.name}</h2>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 font-bold">
                    Danger: {currentEnemy.dangerRating}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-[#FFE900]/10 border border-[#FFE900]/40 text-[#FFE900] font-bold">
                    Armor Level {currentEnemy.armorLevel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs font-mono text-center">
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <span className="text-zinc-500 block text-[10px]">HEALTH POOL</span>
                  <span className="text-[#FFE900] font-black text-base">{currentEnemy.baseHp} HP</span>
                </div>
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <span className="text-zinc-500 block text-[10px]">MOVEMENT SPEED</span>
                  <span className="text-white font-black text-base">{currentEnemy.speed}</span>
                </div>
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <span className="text-zinc-500 block text-[10px]">WEAKSPOT MULTIPLIER</span>
                  <span className="text-emerald-400 font-black text-base">Up to 2.0x</span>
                </div>
              </div>

              {/* Tactical Pro Tip Callout */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-400 uppercase font-mono block mb-0.5">Helldiver Pro Tip:</strong>
                  {currentEnemy.tacticalTip}
                </div>
              </div>
            </div>

            {/* Best Counters Loadout Card */}
            <div className="bg-[#090a0f] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-mono font-bold text-[#FFE900] uppercase tracking-wider flex items-center gap-1.5">
                <Swords className="w-4 h-4 text-[#FFE900]" />
                Optimal Weapon Counters & Stratagems
              </h3>

              <div className="space-y-3">
                <span className="text-[11px] font-mono text-zinc-400 uppercase block">Top Recommended Weapons</span>
                {currentEnemy.bestWeapons
                  .filter(w => w.minLevel <= levelFilter || levelFilter === 1)
                  .map((w, idx) => (
                    <div key={idx} className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{w.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-700">
                            {w.category}
                          </span>
                        </div>
                        <span className="text-xs text-zinc-400 mt-0.5 block">{w.note}</span>
                      </div>

                      <div className="text-right font-mono">
                        <span className="text-emerald-400 font-black text-sm block">{w.effectivenessPct}%</span>
                        <span className="text-[9px] text-zinc-500">EFFICIENCY</span>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Best Stratagems */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <span className="text-[11px] font-mono text-zinc-400 uppercase block">Top Stratagems</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentEnemy.bestStratagems.map((s, idx) => (
                    <div key={idx} className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-white block">{s.name}</span>
                        <span className="text-[10px] text-zinc-400">{s.note}</span>
                      </div>
                      <span className={`text-xs font-mono font-black px-2 py-1 rounded ${
                        s.tier.includes('S Tier') ? 'bg-[#FFE900]/20 text-[#FFE900] border border-[#FFE900]/40' : 'bg-zinc-800 text-zinc-300'
                      }`}>
                        {s.tier}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: FULL COUNTER MATRIX GRID */}
      {activeTab === 'matrix' && (
        <div className="bg-[#090a0f] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-base font-black text-white uppercase">Complete Weapon vs Enemy Counter Matrix</h3>
              <p className="text-xs text-zinc-400">Green = S/A Tier Counter, Yellow = B/C Tier Partial, Red = Deflects / Ineffective</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
                  <th className="p-3">Target Enemy</th>
                  <th className="p-3">HP / Armor</th>
                  {MATRIX_WEAPONS.map(w => (
                    <th key={w.id} className="p-3 text-center min-w-[100px]">
                      {w.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {ENEMIES_CATALOG.map(enemy => (
                  <tr key={enemy.id} className="hover:bg-zinc-900/50 transition">
                    <td className="p-3 font-bold text-white flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${enemy.faction === 'bugs' ? 'bg-red-500' : 'bg-cyan-400'}`} />
                      {enemy.name}
                    </td>
                    <td className="p-3 text-zinc-400">
                      {enemy.baseHp} HP (AP{enemy.armorLevel})
                    </td>
                    {MATRIX_WEAPONS.map(w => {
                      const isEffective = w.apLevel >= enemy.armorLevel || (enemy.armorLevel <= 3 && w.apLevel >= 2);
                      const isHeavyDeflect = w.apLevel < enemy.armorLevel;

                      return (
                        <td key={w.id} className="p-2 text-center">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold block ${
                            isHeavyDeflect
                              ? 'bg-red-950/80 text-red-400 border border-red-800/50'
                              : isEffective
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/50'
                              : 'bg-amber-950/80 text-amber-300 border border-amber-800/50'
                          }`}>
                            {isHeavyDeflect ? 'RICOHET' : isEffective ? 'SHRED' : 'PARTIAL'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: WEAKSPOT QUIZ MODE */}
      {activeTab === 'quiz' && (
        <div className="bg-[#090a0f] border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl text-center space-y-6">
          <div className="flex justify-between items-center max-w-md mx-auto bg-zinc-950 p-4 rounded-2xl border border-zinc-800 font-mono">
            <div>
              <span className="text-zinc-500 text-xs block">QUIZ SCORE</span>
              <span className="text-2xl font-black text-[#FFE900]">{quizScore} PTS</span>
            </div>
            <div>
              <span className="text-zinc-500 text-xs block">STREAK</span>
              <span className="text-2xl font-black text-emerald-400">{quizStreak}🔥</span>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-black text-white uppercase">Weakspot Precision Quiz: {currentEnemy.name}</h3>
            <p className="text-xs text-zinc-400 mt-1">Click on the visual image where you think the primary weakspot is located!</p>
          </div>

          {/* Interactive Clickable Quiz Area */}
          <div
            onClick={handleQuizClick}
            className="relative max-w-lg mx-auto h-72 bg-zinc-950 border-2 border-dashed border-zinc-700 rounded-2xl overflow-hidden cursor-crosshair flex items-center justify-center font-mono group"
          >
            <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px] opacity-40" />

            <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
              <Skull className="w-28 h-28 text-zinc-700 group-hover:text-[#FFE900] transition" />
              <span className="text-xs font-bold text-zinc-400 uppercase">CLICK TO SHOOT WEAKSPOT</span>
            </div>

            {quizFeedback && (
              <div className="absolute inset-x-4 bottom-4 p-3 rounded-xl bg-black/90 border border-[#FFE900] text-xs font-bold font-mono text-[#FFE900] shadow-2xl animate-fade-in">
                {quizFeedback}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EMERGENCY HELP MODAL: "I Can't Kill X!" */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#090b14] border-2 border-red-500 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="text-base font-black text-white uppercase">Emergency Tactical Guide: {currentEnemy.name}</h3>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-zinc-400 hover:text-white font-mono text-xs cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-mono text-zinc-400 block">Follow these 3 steps to guaranteed eliminate {currentEnemy.name}:</span>
              {currentEnemy.threeStepGuide.map((step, idx) => (
                <div key={idx} className="p-3.5 bg-zinc-950 rounded-xl border border-zinc-800 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs text-zinc-200 font-sans leading-relaxed">{step}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2.5 rounded-xl bg-[#FFE900] text-black font-black uppercase text-xs tracking-wider cursor-pointer hover:bg-[#fff033]"
              >
                Got It, Returning to Battle!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEO ARTICLE CONTENT SECTION (H2s for Google Ranking) */}
      <div className="bg-[#090a0f] border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-8 text-zinc-300 text-xs leading-relaxed">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-wider mb-2">
            Helldivers 2 Enemy Weakness Guide – How to Kill Charger, Bile Titan, Hulk 2026
          </h2>
          <p className="text-zinc-400">
            Mastering Helldiver combat requires knowing exact armor penetration values, health thresholds, and critical weakspots for all Terminid bug and Automaton bot forces. This verified Super Earth xenobiology guide compiles exact game testing data to help squad members defeat heavy armor targets efficiently.
          </p>
        </div>

        {/* Dynamic SEO H2 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ENEMIES_CATALOG.slice(0, 6).map((e) => (
            <div key={e.id} className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 space-y-2">
              <h2 className="text-sm font-bold text-[#FFE900] uppercase font-mono">
                {e.h2Title}
              </h2>
              <p className="text-zinc-400">{e.h2Content}</p>

              <h3 className="text-xs font-bold text-emerald-400 uppercase font-mono pt-2">
                {e.weakspotH2Title}
              </h3>
              <p className="text-zinc-400">{e.weakspotH2Content}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-zinc-800 text-center text-zinc-500 font-mono text-[11px]">
          Helldivers 2 Enemy Weakness & Counter Matrix Guide 2026 • Verified Helldivers Wiki & Player Testing Data
        </div>
      </div>
    </div>
  );
}
