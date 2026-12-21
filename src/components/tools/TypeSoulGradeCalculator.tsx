/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Copy, Check
} from 'lucide-react';

interface GradeTier {
  id: string;
  name: string;
  expReq: number;
  gripsReq: number;
  dutyReq: number;
  raidWinsReq: number;
  specialReq: string;
}

const RACE_GRADES: Record<'shinigami' | 'arrancar' | 'quincy', GradeTier[]> = {
  shinigami: [
    { id: 'grade_5', name: 'Trainee (Grade 5)', expReq: 100, gripsReq: 0, dutyReq: 0, raidWinsReq: 0, specialReq: 'Complete Academy Tutorial' },
    { id: 'grade_4', name: 'Junior (Grade 4)', expReq: 400, gripsReq: 0, dutyReq: 5, raidWinsReq: 0, specialReq: 'Join a Division (1-13)' },
    { id: 'semi_3', name: 'Semi-Grade 3', expReq: 900, gripsReq: 2, dutyReq: 10, raidWinsReq: 0, specialReq: 'Mission Board farming' },
    { id: 'grade_3', name: 'Grade 3', expReq: 1600, gripsReq: 5, dutyReq: 15, raidWinsReq: 0, specialReq: 'Initiate Shikai Meditation' },
    { id: 'semi_2', name: 'Semi-Grade 2', expReq: 2500, gripsReq: 10, dutyReq: 25, raidWinsReq: 0, specialReq: 'Shikai Meditation Stage 1' },
    { id: 'grade_2', name: 'Grade 2', expReq: 3800, gripsReq: 15, dutyReq: 35, raidWinsReq: 1, specialReq: 'Defeat Shikai Spirit Boss' },
    { id: 'semi_1', name: 'Semi-Grade 1', expReq: 5500, gripsReq: 25, dutyReq: 50, raidWinsReq: 3, specialReq: 'Karakura Town Raids & Grips' },
    { id: 'grade_1', name: 'Grade 1', expReq: 7500, gripsReq: 40, dutyReq: 70, raidWinsReq: 5, specialReq: 'Complete Shikai Skill Tree' },
    { id: 'semi_elite', name: 'Semi-Elite Grade', expReq: 9500, gripsReq: 55, dutyReq: 85, raidWinsReq: 8, specialReq: 'Stage 1 Bankai prerequisites' },
    { id: 'elite', name: 'Elite Grade', expReq: 12000, gripsReq: 65, dutyReq: 100, raidWinsReq: 10, specialReq: 'Unlocks 60 Stat Points Cap & Bankai Access' },
    { id: 'special', name: 'Special Grade', expReq: 18000, gripsReq: 120, dutyReq: 150, raidWinsReq: 25, specialReq: 'Bankai Mastered & High Ranked Elo' },
  ],
  arrancar: [
    { id: 'fishbone', name: 'Fishbone', expReq: 100, gripsReq: 0, dutyReq: 0, raidWinsReq: 0, specialReq: 'Devour Hollows in Hueco Mundo' },
    { id: 'menos', name: 'Menos Grande', expReq: 400, gripsReq: 0, dutyReq: 5, raidWinsReq: 0, specialReq: 'Survive in Menos Forest' },
    { id: 'adjuchas', name: 'Adjuchas', expReq: 1000, gripsReq: 2, dutyReq: 10, raidWinsReq: 0, specialReq: 'Collect Hollow Cracks' },
    { id: 'vasto_lorde', name: 'Vasto Lorde', expReq: 2200, gripsReq: 5, dutyReq: 20, raidWinsReq: 0, specialReq: 'Defeat Vasto Lorde Trial' },
    { id: 'grade_2', name: 'Arrancar Grade 2', expReq: 3800, gripsReq: 15, dutyReq: 35, raidWinsReq: 1, specialReq: 'Break Mask & Form Resurrection' },
    { id: 'semi_1', name: 'Semi-Grade 1', expReq: 5500, gripsReq: 25, dutyReq: 50, raidWinsReq: 3, specialReq: 'Karakura Raids' },
    { id: 'grade_1', name: 'Grade 1', expReq: 7500, gripsReq: 40, dutyReq: 70, raidWinsReq: 5, specialReq: 'Max Resurrection Skill Tree' },
    { id: 'semi_elite', name: 'Semi-Elite Grade', expReq: 9500, gripsReq: 55, dutyReq: 85, raidWinsReq: 8, specialReq: 'Stage 1 Resurrección Tasks' },
    { id: 'elite', name: 'Elite Grade', expReq: 12000, gripsReq: 65, dutyReq: 100, raidWinsReq: 10, specialReq: 'Unlocks 60 Stat Points Cap & Resurrección' },
    { id: 'special', name: 'Special Grade', expReq: 18000, gripsReq: 120, dutyReq: 150, raidWinsReq: 25, specialReq: 'High Elo Leaderboards' },
  ],
  quincy: [
    { id: 'grade_5', name: 'Novice (Grade 5)', expReq: 100, gripsReq: 0, dutyReq: 0, raidWinsReq: 0, specialReq: 'Wandenreich Training Course' },
    { id: 'grade_4', name: 'Junior (Grade 4)', expReq: 400, gripsReq: 0, dutyReq: 5, raidWinsReq: 0, specialReq: 'Equip Bow / Schrift' },
    { id: 'semi_3', name: 'Semi-Grade 3', expReq: 900, gripsReq: 2, dutyReq: 10, raidWinsReq: 0, specialReq: 'Hollow Hunt Boards' },
    { id: 'grade_3', name: 'Grade 3', expReq: 1600, gripsReq: 5, dutyReq: 15, raidWinsReq: 0, specialReq: 'Gliding Course Trial' },
    { id: 'semi_2', name: 'Semi-Grade 2', expReq: 2500, gripsReq: 10, dutyReq: 25, raidWinsReq: 0, specialReq: 'Spirit Weapon Mastery' },
    { id: 'grade_2', name: 'Grade 2', expReq: 3800, gripsReq: 15, dutyReq: 35, raidWinsReq: 1, specialReq: 'Defeat Schrift Boss' },
    { id: 'semi_1', name: 'Semi-Grade 1', expReq: 5500, gripsReq: 25, dutyReq: 50, raidWinsReq: 3, specialReq: 'Karakura Raids & Grips' },
    { id: 'grade_1', name: 'Grade 1', expReq: 7500, gripsReq: 40, dutyReq: 70, raidWinsReq: 5, specialReq: 'Max Schrift Tree' },
    { id: 'semi_elite', name: 'Semi-Elite Grade', expReq: 9500, gripsReq: 55, dutyReq: 85, raidWinsReq: 8, specialReq: 'Voltstanding Stage 1' },
    { id: 'elite', name: 'Elite Grade', expReq: 12000, gripsReq: 65, dutyReq: 100, raidWinsReq: 10, specialReq: 'Unlocks 60 Stat Points Cap & Voltstanding' },
    { id: 'special', name: 'Special Grade', expReq: 18000, gripsReq: 120, dutyReq: 150, raidWinsReq: 25, specialReq: 'High Elo Leaderboards' },
  ]
};

export default function TypeSoulGradeCalculator() {
  const [race, setRace] = useState<'shinigami' | 'arrancar' | 'quincy'>('shinigami');
  const [currentGradeIdx, setCurrentGradeIdx] = useState<number>(3); // Grade 3
  const [targetGradeIdx, setTargetGradeIdx] = useState<number>(9); // Elite Grade
  const [currentMissions, setCurrentMissions] = useState<number>(15);
  const [currentGrips, setCurrentGrips] = useState<number>(10);
  const [currentDuty, setCurrentDuty] = useState<number>(20);
  const [currentRaidWins, setCurrentRaidWins] = useState<number>(2);
  const [copied, setCopied] = useState<boolean>(false);

  const gradeList = RACE_GRADES[race];
  const targetGrade = gradeList[Math.min(targetGradeIdx, gradeList.length - 1)] || gradeList[gradeList.length - 1];

  const analysis = useMemo(() => {
    const missingGrips = Math.max(0, targetGrade.gripsReq - currentGrips);
    const missingDuty = Math.max(0, targetGrade.dutyReq - currentDuty);
    const missingRaids = Math.max(0, targetGrade.raidWinsReq - currentRaidWins);

    const expNeeded = targetGrade.expReq;
    const missionsNeeded = Math.ceil(expNeeded / 80);
    const missingMissions = Math.max(0, missionsNeeded - currentMissions);

    const totalReqPoints = targetGrade.gripsReq + targetGrade.dutyReq + targetGrade.raidWinsReq + missionsNeeded;
    const completedPoints = Math.min(targetGrade.gripsReq, currentGrips) +
      Math.min(targetGrade.dutyReq, currentDuty) +
      Math.min(targetGrade.raidWinsReq, currentRaidWins) +
      Math.min(missionsNeeded, currentMissions);

    const progressPct = totalReqPoints > 0 ? Math.min(100, Math.round((completedPoints / totalReqPoints) * 100)) : 100;

    return {
      missingGrips,
      missingDuty,
      missingRaids,
      missingMissions,
      progressPct
    };
  }, [targetGrade, currentGrips, currentDuty, currentRaidWins, currentMissions]);

  const handleCopy = () => {
    const text = `Roblox Type Soul Grade Progression:
Race: ${race.toUpperCase()}
Current Rank: ${gradeList[currentGradeIdx]?.name} ➔ Target: ${targetGrade.name}
Overall Progress: ${analysis.progressPct}%
Remaining Requirements:
• Player Grips Needed: ${analysis.missingGrips} Grips
• Duties/Quests: ${analysis.missingDuty} Quests
• Raid Wins: ${analysis.missingRaids} Wins
• Missions: ~${analysis.missingMissions} Missions
Special Requirement: ${targetGrade.specialReq}`;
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
              ELITE GRADE ROADMAP
            </span>
            <span className="text-xs text-slate-400">Shinigami, Arrancar & Quincy Progression</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Grade Progression Requirement Calculator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Calculate Mission EXP, Player Grips, Duties, and Raid requirements needed to reach Elite Grade (60 Points Cap).
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Progress'}
        </button>
      </div>

      {/* Race Selector */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Character Race:</span>
        {(['shinigami', 'arrancar', 'quincy'] as const).map(r => (
          <button
            key={r}
            onClick={() => {
              setRace(r);
              setCurrentGradeIdx(Math.min(currentGradeIdx, RACE_GRADES[r].length - 1));
              setTargetGradeIdx(Math.min(targetGradeIdx, RACE_GRADES[r].length - 1));
            }}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              race === r
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {r === 'shinigami' ? 'Soul Reaper (Shinigami)' : r === 'arrancar' ? 'Arrancar (Hollow)' : 'Quincy (Sternritter)'}
          </button>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-400 uppercase tracking-wider">
            {gradeList[currentGradeIdx]?.name} ➔ {targetGrade.name} Progress
          </span>
          <span className="font-black text-red-400 text-base">{analysis.progressPct}% Complete</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-red-600 to-amber-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${analysis.progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Current Inputs */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Rank & Records</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Grade Rank</label>
              <select
                value={currentGradeIdx}
                onChange={e => setCurrentGradeIdx(Number(e.target.value))}
                className="w-full bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                {gradeList.map((g, idx) => (
                  <option key={g.id} value={idx}>{g.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Target Grade Milestone</label>
              <select
                value={targetGradeIdx}
                onChange={e => setTargetGradeIdx(Number(e.target.value))}
                className="w-full bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                {gradeList.map((g, idx) => (
                  <option key={g.id} value={idx}>{g.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Player Grips</label>
              <input
                type="number"
                value={currentGrips}
                onChange={e => setCurrentGrips(Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-900 p-2 rounded-lg border border-slate-800 text-white text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Duties / Faction Quests</label>
              <input
                type="number"
                value={currentDuty}
                onChange={e => setCurrentDuty(Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-900 p-2 rounded-lg border border-slate-800 text-white text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Faction Raid Wins</label>
              <input
                type="number"
                value={currentRaidWins}
                onChange={e => setCurrentRaidWins(Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-900 p-2 rounded-lg border border-slate-800 text-white text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Board Missions</label>
              <input
                type="number"
                value={currentMissions}
                onChange={e => setCurrentMissions(Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-900 p-2 rounded-lg border border-slate-800 text-white text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Right: Remaining Checklist */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Remaining Tasks to reach {targetGrade.name}
          </h3>

          <div className="space-y-2.5">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-300">Remaining Player Grips:</span>
              <span className={`font-mono font-bold ${analysis.missingGrips === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {analysis.missingGrips === 0 ? 'COMPLETED' : `${analysis.missingGrips} Grips`}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-300">Remaining Duties / Quests:</span>
              <span className={`font-mono font-bold ${analysis.missingDuty === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {analysis.missingDuty === 0 ? 'COMPLETED' : `${analysis.missingDuty} Quests`}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-300">Remaining Raid Wins:</span>
              <span className={`font-mono font-bold ${analysis.missingRaids === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {analysis.missingRaids === 0 ? 'COMPLETED' : `${analysis.missingRaids} Wins`}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-300">Estimated Mission Board Runs:</span>
              <span className={`font-mono font-bold ${analysis.missingMissions === 0 ? 'text-emerald-400' : 'text-cyan-400'}`}>
                {analysis.missingMissions === 0 ? 'COMPLETED' : `~${analysis.missingMissions} Runs`}
              </span>
            </div>
          </div>

          <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-xl text-xs space-y-1">
            <span className="font-bold text-red-300 block">Milestone Prerequisite:</span>
            <p className="text-slate-300 text-[11px] leading-relaxed">{targetGrade.specialReq}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
