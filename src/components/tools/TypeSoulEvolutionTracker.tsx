/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Check, Copy, CheckCircle2, Circle, Swords
} from 'lucide-react';

interface StageRequirement {
  id: string;
  title: string;
  desc: string;
  total: number;
}

interface EvolutionPath {
  id: string;
  name: string;
  race: string;
  stages: {
    stageNumber: number;
    title: string;
    description: string;
    bossTips?: string;
    requirements: StageRequirement[];
  }[];
}

const EVOLUTION_PATHS: EvolutionPath[] = [
  {
    id: 'bankai',
    name: 'Bankai Evolution',
    race: 'Soul Reaper (Shinigami)',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Hollow Purification & World Boss Trial',
        description: 'Complete spirit duties and eliminate overworld threats in Soul Society & Hueco Mundo.',
        requirements: [
          { id: 'bawabawa', title: 'Defeat Bawabawa / Jawabawa (or 80 Hollows)', desc: 'Kill 7 Bawabawa/Jawabawa or 80 NPC Hollows', total: 7 },
          { id: 'division', title: 'Division Duties / Quests', desc: 'Complete 50 Division Duties', total: 50 },
        ]
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Grips, Raids & Competitive Trial',
        description: 'Choose your PvP progression path: 13 Raids, 7 Clan Wars, or 26 1v1 Ranked Wins.',
        requirements: [
          { id: 'grips', title: 'Player Grips (Karakura / Hueco)', desc: 'Grip 26 enemy race players', total: 26 },
          { id: 'raids', title: 'Faction Raid Victories (Option A)', desc: 'Win 13 Faction Raids in Karakura or Soul Society', total: 13 },
          { id: 'clan_wars', title: 'Clan War Victories (Option B)', desc: 'Win 7 Clan Wars with your guild', total: 7 },
          { id: 'ranked', title: '1v1 Ranked Wins (Option C)', desc: 'Win 26 1v1 competitive Ranked matches', total: 26 },
          { id: 'parry', title: 'Hollow Parry Mini-game', desc: 'Successfully parry all hits in sequence', total: 1 },
        ]
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Bankai Spirit Boss Fight',
        description: 'Summon and defeat your inner Zanpakuto Spirit in 1v1 duel.',
        bossTips: 'Cheese Strategy: Equip Kendo Split Gate or Hakuda Brutal Stomp. Keep your back against a corner pillar so the AI cannot flash-step behind you. Guard-break the spirit upon recovery!',
        requirements: [
          { id: 'boss_fight', title: 'Defeat Inner Spirit Boss', desc: 'Overcome your Zanpakuto spirit in 1v1 combat', total: 1 },
        ]
      }
    ]
  },
  {
    id: 'resurreccion',
    name: 'Resurrección Evolution',
    race: 'Arrancar (Hollow)',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Cave Obelisks & Parkour',
        description: 'Collect all ancient Hollow tablets hidden across Hueco Mundo caves.',
        requirements: [
          { id: 'obelisks', title: 'Hueco Mundo Obelisk Tablets', desc: 'Interact with all 3 hidden obelisks', total: 3 },
          { id: 'hollow_kills', title: 'Vasto Lorde / Adjuchas Kills', desc: 'Defeat 40 hostile Arrancars/Hollows', total: 40 },
        ]
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Grips & Conquest',
        description: 'Eliminate Soul Reapers and Quincies: 13 Raids, 7 Clan Wars, or 26 Ranked Wins.',
        requirements: [
          { id: 'arrancar_grips', title: 'Player Grips', desc: 'Grip 26 enemies with active Hollow form', total: 26 },
          { id: 'arrancar_raids', title: 'Faction Raid Wins (Option A)', desc: 'Win 13 Faction Raids for Hueco Mundo', total: 13 },
          { id: 'arrancar_cw', title: 'Clan War Wins (Option B)', desc: 'Win 7 Clan Wars', total: 7 },
          { id: 'arrancar_ranked', title: '1v1 Ranked Wins (Option C)', desc: 'Win 26 1v1 Ranked matches', total: 26 },
        ]
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Inner Hollow Mirror Trial',
        description: 'Defeat your Resurrección incarnation in the spiritual labyrinth.',
        bossTips: 'Cheese Strategy: Bait out their Cero burst with a flash step, then punish with an unguardable combo string.',
        requirements: [
          { id: 'res_boss', title: 'Defeat Resurrección Spirit', desc: 'Win the 1v1 trial to unlock Resurrección', total: 1 },
        ]
      }
    ]
  },
  {
    id: 'voltstanding',
    name: 'Voltstanding Evolution',
    race: 'Quincy',
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Target Marks & Gliding',
        description: 'Complete the aerial ring course in Wandenreich.',
        requirements: [
          { id: 'gliding_rings', title: 'Gliding Course Target Rings', desc: 'Fly through 30 energy rings in time', total: 30 },
          { id: 'quincy_kills', title: 'Hollow Hunt Missions', desc: 'Execute 50 Hollow purification quests', total: 50 },
        ]
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Sternritter Dominance',
        description: 'Secure grips and victories: 13 Raids, 7 Clan Wars, or 26 Ranked Wins.',
        requirements: [
          { id: 'quincy_grips', title: 'Soul Reaper / Arrancar Grips', desc: 'Grip 26 enemy players', total: 26 },
          { id: 'quincy_raids', title: 'Faction Raid Wins (Option A)', desc: 'Win 13 Faction Raids', total: 13 },
          { id: 'quincy_cw', title: 'Clan War Wins (Option B)', desc: 'Win 7 Clan Wars', total: 7 },
          { id: 'quincy_ranked', title: '1v1 Ranked Wins (Option C)', desc: 'Win 26 1v1 Ranked matches', total: 26 },
        ]
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Sternritter Archangel Trial',
        description: 'Defeat the heavenly Quincy spirit avatar.',
        bossTips: 'Cheese Strategy: Utilize Heilig Bogen rapid-fire arrows from max range to interrupt their Holy Arrow charge.',
        requirements: [
          { id: 'volt_boss', title: 'Defeat Quincy Spirit', desc: 'Unlock Voltstanding form', total: 1 },
        ]
      }
    ]
  }
];

export default function TypeSoulEvolutionTracker() {
  const [selectedPathId, setSelectedPathId] = useState<string>('bankai');
  const [progressState, setProgressState] = useState<Record<string, number>>({
    'bawabawa': 4,
    'division': 35,
    'grips': 14,
    'raids': 8,
    'clan_wars': 3,
    'ranked': 12,
    'parry': 0,
    'boss_fight': 0,
    'obelisks': 2,
    'hollow_kills': 28,
    'arrancar_grips': 10,
    'arrancar_raids': 6,
    'arrancar_cw': 2,
    'arrancar_ranked': 9,
    'res_boss': 0,
    'gliding_rings': 20,
    'quincy_kills': 32,
    'quincy_grips': 11,
    'quincy_raids': 5,
    'quincy_cw': 3,
    'quincy_ranked': 14,
    'volt_boss': 0
  });
  const [copied, setCopied] = useState<boolean>(false);

  const path = EVOLUTION_PATHS.find(p => p.id === selectedPathId) || EVOLUTION_PATHS[0];

  const updateProgress = (reqId: string, delta: number, max: number) => {
    setProgressState(prev => ({
      ...prev,
      [reqId]: Math.max(0, Math.min(max, (prev[reqId] || 0) + delta))
    }));
  };

  // Calculate overall percentage
  let totalTasks = 0;
  let completedTasks = 0;

  path.stages.forEach(stg => {
    stg.requirements.forEach(req => {
      totalTasks += req.total;
      completedTasks += Math.min(req.total, progressState[req.id] || 0);
    });
  });

  const overallPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleCopy = () => {
    const text = `Roblox Type Soul Evolution Tracker:
Path: ${path.name} (${path.race})
Overall Completion: ${overallPct}%
Stages:
${path.stages.map(stg => `Stage ${stg.stageNumber}: ${stg.title}\n${stg.requirements.map(r => `• ${r.title}: ${progressState[r.id] || 0}/${r.total}`).join('\n')}`).join('\n\n')}`;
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
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-800">
              STAGE 1, 2 & 3 TRACKER
            </span>
            <span className="text-xs text-slate-400">Bankai: 13 Raids / 7 Clan Wars / 26 Ranked</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Shikai / Bankai / Resurrección Evolution Tracker
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Track Grips, verified Stage 2 PvP win requirements (13 Raids, 7 Clan Wars, or 26 Ranked Wins), and master inner spirit boss encounters.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Evolution'}
        </button>
      </div>

      {/* Path Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {EVOLUTION_PATHS.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedPathId(p.id)}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              selectedPathId === p.id
                ? 'bg-red-950/80 border-red-500 shadow-md ring-1 ring-red-500'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="font-black text-sm text-white">{p.name}</div>
            <div className="text-[11px] text-red-300 mt-0.5">{p.race} · 3 Stages</div>
          </button>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-400 uppercase tracking-wider">{path.name} Progress</span>
          <span className="font-black text-red-400 text-base">{overallPct}% Completed</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-red-600 to-amber-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      {/* Stages List */}
      <div className="space-y-6">
        {path.stages.map((stage) => (
          <div key={stage.stageNumber} className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-red-950 border border-red-700 text-red-300 flex items-center justify-center font-black text-xs">
                  S{stage.stageNumber}
                </span>
                <div>
                  <h3 className="font-bold text-white text-sm">{stage.title}</h3>
                  <p className="text-xs text-slate-400">{stage.description}</p>
                </div>
              </div>
            </div>

            {/* Stage Requirements */}
            <div className="space-y-3">
              {stage.requirements.map(req => {
                const currentVal = progressState[req.id] || 0;
                const isDone = currentVal >= req.total;

                return (
                  <div key={req.id} className="p-3.5 bg-slate-900 border border-slate-800/80 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500" />
                        )}
                        <span className="font-semibold text-xs text-slate-200">{req.title}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-red-400">
                        {currentVal} / {req.total}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400">{req.desc}</div>

                    {/* Stepper buttons */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => updateProgress(req.id, -1, req.total)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => updateProgress(req.id, 1, req.total)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => updateProgress(req.id, 5, req.total)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => updateProgress(req.id, req.total, req.total)}
                        className="ml-auto px-2 py-0.5 rounded bg-red-950 hover:bg-red-900 text-red-300 text-[10px] font-bold border border-red-800"
                      >
                        Complete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Boss Cheese Tip */}
            {stage.bossTips && (
              <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-xl text-xs space-y-1">
                <div className="font-bold text-red-300 flex items-center gap-1.5">
                  <Swords className="w-4 h-4 text-red-400" /> Verified Boss Strategy:
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {stage.bossTips}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
