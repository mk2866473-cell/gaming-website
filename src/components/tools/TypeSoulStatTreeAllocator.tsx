/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Swords, Shield, Zap, Sparkles, Heart, Check, Copy, 
  RotateCcw, Info, Lock, CheckCircle2, ChevronRight, Award
} from 'lucide-react';

export type SkillBranch = 'kendo' | 'hakuda' | 'speed' | 'kido' | 'medic';

export interface SkillNode {
  id: string;
  name: string;
  branch: SkillBranch;
  pointsReq: number;
  type: 'Guardbreak' | 'Hyperarmor' | 'Combo Extender' | 'Finisher' | 'Passive' | 'Counter';
  desc: string;
  keybind?: string;
  prereq?: string;
}

const SKILL_NODES: Record<SkillBranch, SkillNode[]> = {
  kendo: [
    { id: 'kendo_5', name: 'Mortal Slash', branch: 'kendo', pointsReq: 5, type: 'Combo Extender', desc: 'Fast diagonal slash that staggers blocking enemies.' },
    { id: 'kendo_10', name: 'Vertical Down', branch: 'kendo', pointsReq: 10, type: 'Guardbreak', desc: 'Heavy downward cleave that crushes blocking posture.', prereq: 'kendo_5' },
    { id: 'kendo_20', name: 'Swift Sweep', branch: 'kendo', pointsReq: 20, type: 'Combo Extender', desc: 'Low 360-degree sweep tripping nearby opponents.', prereq: 'kendo_10' },
    { id: 'kendo_30', name: 'Flowering Spiral', branch: 'kendo', pointsReq: 30, type: 'Hyperarmor', desc: 'Spinning blade flurry granting hyperarmor through hits.', prereq: 'kendo_20' },
    { id: 'kendo_40', name: 'Split Gate', branch: 'kendo', pointsReq: 40, type: 'Guardbreak', desc: 'High-speed lunging two-handed strike that shatters guard completely.', prereq: 'kendo_30' },
    { id: 'kendo_50', name: 'Senmaioroshi', branch: 'kendo', pointsReq: 50, type: 'Finisher', desc: '1,000 continuous slashes lifting target into the air for massive physical damage.', prereq: 'kendo_40' },
  ],
  hakuda: [
    { id: 'hakuda_5', name: 'Gashing Cleave', branch: 'hakuda', pointsReq: 5, type: 'Combo Extender', desc: 'Quick palm strike dealing heavy stamina damage.' },
    { id: 'hakuda_10', name: 'Brutal Stomp', branch: 'hakuda', pointsReq: 10, type: 'Guardbreak', desc: 'Ground-cracking kick that breaks guard on standing opponents.', prereq: 'hakuda_5' },
    { id: 'hakuda_20', name: 'Head Crusher', branch: 'hakuda', pointsReq: 20, type: 'Combo Extender', desc: 'Grapple leap driving opponent head-first into the dirt.', prereq: 'hakuda_10' },
    { id: 'hakuda_30', name: 'Hakuda Counter', branch: 'hakuda', pointsReq: 30, type: 'Counter', desc: 'Timed parry stance that deflects incoming physical hits and counters.', prereq: 'hakuda_20' },
    { id: 'hakuda_40', name: 'Collapsing Mountain', branch: 'hakuda', pointsReq: 40, type: 'Hyperarmor', desc: 'Shoulder barge with full hyperarmor knocking enemies backward.', prereq: 'hakuda_30' },
    { id: 'hakuda_50', name: 'Thousand Hand Strike', branch: 'hakuda', pointsReq: 50, type: 'Finisher', desc: 'Rapid-fire fist barrage that locks enemy in untechable hitstun.', prereq: 'hakuda_40' },
  ],
  speed: [
    { id: 'speed_5', name: 'Flash Step Mastery', branch: 'speed', pointsReq: 5, type: 'Passive', desc: 'Extends flash step dash distance and lowers stamina cost.' },
    { id: 'speed_10', name: 'Senka', branch: 'speed', pointsReq: 10, type: 'Combo Extender', desc: 'Teleport behind target and strike the soul sleep node.', prereq: 'speed_5' },
    { id: 'speed_20', name: 'Ghost Walk', branch: 'speed', pointsReq: 20, type: 'Passive', desc: 'Increases sprint velocity and gives 0.5s iframe on initial dash.', prereq: 'speed_10' },
    { id: 'speed_30', name: 'Waterfall Slash', branch: 'speed', pointsReq: 30, type: 'Guardbreak', desc: 'Mid-air descending vertical drop that catches rolling enemies.', prereq: 'speed_20' },
    { id: 'speed_40', name: 'Flash Mirage', branch: 'speed', pointsReq: 40, type: 'Hyperarmor', desc: 'Triple afterimage dash confusing locked camera angles.', prereq: 'speed_30' },
    { id: 'speed_50', name: 'Thousand Blades', branch: 'speed', pointsReq: 50, type: 'Finisher', desc: 'Blinks around target in 10 directions landing rapid critical strikes.', prereq: 'speed_40' },
  ],
  kido: [
    { id: 'kido_5', name: 'Hado 31: Shakkaho', branch: 'kido', pointsReq: 5, type: 'Combo Extender', desc: 'Fires a sphere of crimson spiritual flame.' },
    { id: 'kido_10', name: 'Hado 4: Byakurai', branch: 'kido', pointsReq: 10, type: 'Guardbreak', desc: 'High-penetration lightning ray piercing guards in a straight line.', prereq: 'kido_5' },
    { id: 'kido_20', name: 'Hado 33: Sokatsui', branch: 'kido', pointsReq: 20, type: 'Combo Extender', desc: 'Broad blast of blue spiritual energy with heavy knockback.', prereq: 'kido_10' },
    { id: 'kido_30', name: 'Bakudo 39: Enkosen', branch: 'kido', pointsReq: 30, type: 'Counter', desc: 'Condensed spiritual shield absorbing projectile and physical attacks.', prereq: 'kido_20' },
    { id: 'kido_40', name: 'Hado 88: Hiryu Gekizoku', branch: 'kido', pointsReq: 40, type: 'Hyperarmor', desc: 'Devastating dragon beam dealing continuous ticking damage.', prereq: 'kido_30' },
    { id: 'kido_50', name: 'Hado 90: Kurohitsugi', branch: 'kido', pointsReq: 50, type: 'Finisher', desc: 'Encloses target in a black sarcophagus of spiritual gravity blades.', prereq: 'kido_40' },
  ],
  medic: [
    { id: 'medic_5', name: 'Kaido: Self Mend', branch: 'medic', pointsReq: 5, type: 'Passive', desc: 'Restores a portion of missing health over 5 seconds.' },
    { id: 'medic_10', name: 'Cleansing Wave', branch: 'medic', pointsReq: 10, type: 'Passive', desc: 'Removes active burn, poison, and bleeding status effects.', prereq: 'medic_5' },
    { id: 'medic_20', name: 'Healing Aura', branch: 'medic', pointsReq: 20, type: 'Passive', desc: 'Generates an area-of-effect healing puddle for allies.', prereq: 'medic_10' },
    { id: 'medic_30', name: 'Resurrection Touch', branch: 'medic', pointsReq: 30, type: 'Finisher', desc: 'Revives an unconscious teammate during raids or clan wars.', prereq: 'medic_20' },
    { id: 'medic_40', name: 'Spirit Armor Aegis', branch: 'medic', pointsReq: 40, type: 'Hyperarmor', desc: 'Temporarily envelops character in a barrier absorbing 30% damage.', prereq: 'medic_30' },
    { id: 'medic_50', name: 'Nectar of Life', branch: 'medic', pointsReq: 50, type: 'Passive', desc: 'Increases all incoming and outgoing healing by 40%.', prereq: 'medic_40' },
  ]
};

export default function TypeSoulStatTreeAllocator() {
  const [activeBranch, setActiveBranch] = useState<SkillBranch>('kendo');
  const [unlockedNodeIds, setUnlockedNodeIds] = useState<string[]>([
    'kendo_5', 'kendo_10', 'kendo_20', 'kendo_30', 'kendo_40', 'speed_5', 'speed_10', 'speed_20'
  ]);
  const [copied, setCopied] = useState<boolean>(false);

  const maxPoints = 60; // Elite Grade 60-point cap

  // Calculate allocated points per branch
  const allocatedPoints = useMemo(() => {
    const points: Record<SkillBranch, number> = {
      kendo: 0,
      hakuda: 0,
      speed: 0,
      kido: 0,
      medic: 0
    };

    (Object.keys(SKILL_NODES) as SkillBranch[]).forEach(branch => {
      const nodes = SKILL_NODES[branch];
      const highestNode = nodes
        .filter(n => unlockedNodeIds.includes(n.id))
        .sort((a, b) => b.pointsReq - a.pointsReq)[0];
      if (highestNode) {
        points[branch] = highestNode.pointsReq;
      }
    });

    return points;
  }, [unlockedNodeIds]);

  const totalSpent = useMemo(() => {
    return Object.values(allocatedPoints).reduce((acc, curr) => acc + curr, 0);
  }, [allocatedPoints]);

  const remainingBudget = Math.max(0, maxPoints - totalSpent);

  const toggleNode = (node: SkillNode) => {
    const isUnlocked = unlockedNodeIds.includes(node.id);

    if (isUnlocked) {
      // Remove node and all dependent successor nodes in this branch
      const branchNodes = SKILL_NODES[node.branch];
      const idsToRemove = branchNodes
        .filter(n => n.pointsReq >= node.pointsReq)
        .map(n => n.id);
      setUnlockedNodeIds(prev => prev.filter(id => !idsToRemove.includes(id)));
    } else {
      // Check if prereq is met
      if (node.prereq && !unlockedNodeIds.includes(node.prereq)) {
        return;
      }
      // Calculate how much more points this would cost
      const currentBranchPts = allocatedPoints[node.branch];
      const additionalPts = Math.max(0, node.pointsReq - currentBranchPts);
      if (totalSpent + additionalPts > maxPoints) {
        return; // Exceeds 60 cap
      }

      // Unlock this node and all preceding nodes in the branch
      const branchNodes = SKILL_NODES[node.branch];
      const idsToAdd = branchNodes
        .filter(n => n.pointsReq <= node.pointsReq)
        .map(n => n.id);
      setUnlockedNodeIds(prev => Array.from(new Set([...prev, ...idsToAdd])));
    }
  };

  const handleCopy = () => {
    const unlockedList = unlockedNodeIds.join(', ');
    const text = `Roblox Type Soul Skill Tree Build:
Cap: 60 Points (Elite Grade)
Points Spent: ${totalSpent} / 60
Allocations:
• Kendo: ${allocatedPoints.kendo}
• Hakuda: ${allocatedPoints.hakuda}
• Speed: ${allocatedPoints.speed}
• Kido: ${allocatedPoints.kido}
• Medic: ${allocatedPoints.medic}
Unlocked Abilities: ${unlockedList}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentNodes = SKILL_NODES[activeBranch];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-800">
              SKILL TREE ALLOCATOR
            </span>
            <span className="text-xs text-slate-400">Elite Grade 60-Point Cap Matrix</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Type Soul Skill Tree Node Allocator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Interactively allocate skills across Kendo, Hakuda, Speed, Kido, and Medic branches. Verify move requirements, hyperarmor perks, and guardbreak openers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 text-right">
            <div className="text-[10px] text-slate-400 uppercase font-mono">Skill Point Budget</div>
            <div className="text-2xl font-black font-mono text-red-400">
              {totalSpent} <span className="text-xs text-slate-500 font-normal">/ {maxPoints} PTS</span>
            </div>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
            <span>{copied ? 'Copied' : 'Share Tree'}</span>
          </button>
        </div>
      </div>

      {/* Branch Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {([
          { id: 'kendo', name: 'Kendo (Swords)', icon: Swords, pts: allocatedPoints.kendo },
          { id: 'hakuda', name: 'Hakuda (Martial)', icon: Zap, pts: allocatedPoints.hakuda },
          { id: 'speed', name: 'Speed (Agility)', icon: Sparkles, pts: allocatedPoints.speed },
          { id: 'kido', name: 'Kido (Spells)', icon: Shield, pts: allocatedPoints.kido },
          { id: 'medic', name: 'Medic (Healing)', icon: Heart, pts: allocatedPoints.medic },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveBranch(tab.id as SkillBranch)}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              activeBranch === tab.id
                ? 'bg-red-950/80 border-red-500 shadow-md ring-1 ring-red-500'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <tab.icon className="w-4 h-4 text-red-400" />
              <span className="font-mono text-xs font-bold text-white">{tab.pts} Pts</span>
            </div>
            <div className="font-bold text-xs text-white mt-1.5">{tab.name}</div>
          </button>
        ))}
      </div>

      {/* Main Interactive Node Tree */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Skill Nodes Timeline */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-white capitalize flex items-center gap-2">
                <Award className="w-4 h-4 text-red-400" />
                {activeBranch} Skill Progression Branch
              </h3>
              <span className="text-xs text-slate-400">
                {allocatedPoints[activeBranch]} Points Allocated in {activeBranch}
              </span>
            </div>

            <div className="space-y-3">
              {currentNodes.map((node, index) => {
                const isUnlocked = unlockedNodeIds.includes(node.id);
                const isPrereqMet = !node.prereq || unlockedNodeIds.includes(node.prereq);
                const canAfford = remainingBudget >= Math.max(0, node.pointsReq - allocatedPoints[activeBranch]);

                return (
                  <div
                    key={node.id}
                    onClick={() => toggleNode(node)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isUnlocked
                        ? 'bg-red-950/40 border-red-500 shadow-sm'
                        : isPrereqMet && canAfford
                        ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-950/60 border-slate-850 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-red-400">
                            [{node.pointsReq} PTS]
                          </span>
                          <span className="font-bold text-sm text-white font-serif">{node.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            node.type === 'Guardbreak' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            node.type === 'Hyperarmor' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                            node.type === 'Finisher' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                            node.type === 'Counter' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                            'bg-slate-800 text-slate-300'
                          }`}>
                            {node.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{node.desc}</p>
                      </div>

                      <div className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1.5 ${
                        isUnlocked
                          ? 'bg-red-600 text-white shadow'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {isUnlocked ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        {isUnlocked ? 'LEARNED' : 'UNLOCK'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Active Loadout & Build Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Build Distribution
            </h4>

            <div className="space-y-2 text-xs">
              {(['kendo', 'hakuda', 'speed', 'kido', 'medic'] as const).map(b => (
                <div key={b} className="flex justify-between items-center p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                  <span className="capitalize text-slate-300">{b}:</span>
                  <span className="font-mono font-bold text-red-400">{allocatedPoints[b]} Points</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-400">Remaining Budget:</span>
                <span className="font-mono font-bold text-emerald-400">{remainingBudget} Points</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-red-500 h-full rounded-full transition-all"
                  style={{ width: `${(totalSpent / maxPoints) * 100}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-red-950/30 border border-red-500/20 rounded-xl text-[11px] text-slate-300 space-y-1">
              <strong className="text-red-300">Meta Rule:</strong> In Type Soul, hybrid builds typically allocate 40 Kendo / 20 Speed or 40 Hakuda / 20 Speed to obtain both a branch finisher (Split Gate / Thousand Hand) and Senka flash step!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
