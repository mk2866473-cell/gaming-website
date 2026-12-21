/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Trophy, ShieldAlert, Coins, Crosshair, Info, Lock
} from 'lucide-react';

type DifficultyTier = 'Normal' | 'Hard' | 'Pro' | 'Nightmare' | 'Apocalypse';

interface BossEncounter {
  id: string;
  name: string;
  location: string;
  type: 'Monolith Boss' | 'Prime War' | 'Endgame Lab';
  recommendedLevel: number;
  allowedDifficulties: DifficultyTier[];
  weakspot: string;
  counterFocus: string;
  mechanicsNote: string;
  keyDrops: string[];
  estStardustPerClear: number;
  estElPerClear: number;
}

const ENCOUNTERS: BossEncounter[] = [
  {
    id: 'ravenous-hunter',
    name: 'Ravenous Hunter',
    location: 'Monolith of Greed (Dayton Wetlands)',
    type: 'Monolith Boss',
    recommendedLevel: 10,
    allowedDifficulties: ['Normal', 'Hard', 'Pro'],
    weakspot: 'Gatling gun arm & exposed yellow slime head/sac after shield break',
    counterFocus: 'Physical / Power Surge / Shrapnel',
    mechanicsNote:
      'Break the Gatling gun on its right arm to drop its heavy shield, then shoot the yellow head sac. You can pick up the dropped Gatling gun to return fire.',
    keyDrops: ['Weapon & Armor Mods', 'Stardust Source', 'Energy Links', 'Calibration Drops'],
    estStardustPerClear: 45,
    estElPerClear: 1500
  },
  {
    id: 'treant',
    name: 'Treant',
    location: 'Gaia Cliff Monolith (Broken Delta)',
    type: 'Monolith Boss',
    recommendedLevel: 20,
    allowedDifficulties: ['Normal', 'Hard', 'Pro'],
    weakspot: 'Root tendril maws first, then the upper fused humanoid torso',
    counterFocus: 'Long-Range Precision / Burn / Power Surge',
    mechanicsNote:
      'Protected by immune shield until all root tendrils are destroyed. Burst the upper humanoid torso during vulnerable windows.',
    keyDrops: ['Weapon & Armor Mods', 'Stardust Source', 'Energy Links'],
    estStardustPerClear: 70,
    estElPerClear: 2600
  },
  {
    id: 'arachsiam',
    name: 'Arachsiam',
    location: 'Mirage Monolith (Iron River)',
    type: 'Monolith Boss',
    recommendedLevel: 30,
    allowedDifficulties: ['Normal', 'Hard', 'Pro'],
    weakspot: 'Head cluster & glowing abdominal weakpoints',
    counterFocus: 'Mid-to-Long Range / Cleansing & Mobility',
    mechanicsNote:
      'Utilizes venom pools and web crowd control. Stay mobile around central pillars and clear spider hatchlings quickly.',
    keyDrops: ['Weapon & Armor Mods', 'Stardust Source', 'Energy Links'],
    estStardustPerClear: 95,
    estElPerClear: 4000
  },
  {
    id: 'shadow-hound',
    name: 'Shadow Hound',
    location: 'Monolith of Thirst (Chalk Peak)',
    type: 'Monolith Boss',
    recommendedLevel: 40,
    allowedDifficulties: ['Normal', 'Hard', 'Pro'],
    weakspot: 'Floating rotating orb during shield phase, then head & exposed core',
    counterFocus: 'High Burst DPS (Shrapnel / Unstable Bomber)',
    mechanicsNote:
      'When Shadow Hound turns into a floating energy orb, destroy the shield immediately to stagger it and prevent a wipe attack.',
    keyDrops: ['High-Tier Mods', 'Lonewolf\'s Whisper Chance', 'Stardust Source'],
    estStardustPerClear: 120,
    estElPerClear: 5500
  },
  {
    id: 'forsaken-giant',
    name: 'Forsaken Giant',
    location: 'Forsaken Monolith (Red Sands)',
    type: 'Monolith Boss',
    recommendedLevel: 50,
    allowedDifficulties: ['Normal', 'Hard', 'Pro'],
    weakspot: 'Glowing weak spots on head, shoulders, and chest core',
    counterFocus: 'Direct Physical Weakspot Damage (Precision / Shrapnel)',
    mechanicsNote:
      'Status/elemental builds struggle unless paired with strong weakspot damage. Clear spawned Arbiters and watch floor hazards.',
    keyDrops: ['Endgame Weapon & Armor Mods', 'Stardust Source', 'Weapon Calibration Drops'],
    estStardustPerClear: 160,
    estElPerClear: 8000
  },
  {
    id: 'prime-war',
    name: 'Prime War (Calamity Defense)',
    location: 'World Frontier Barriers (Manibus)',
    type: 'Prime War',
    recommendedLevel: 50,
    allowedDifficulties: ['Normal', 'Hard', 'Nightmare', 'Apocalypse'],
    weakspot: 'Silver Calamity Shield (Biomass Missiles / Red Plasma Rounds)',
    counterFocus: 'Gatling Cannons + Biomass / Red Plasma Missiles',
    mechanicsNote:
      'Conventional gunfire deals negligible damage until the Silver Calamity Shield is shattered by turret-fired Biomass or Red Plasma Missiles.',
    keyDrops: ['First-Clear Starchrom Crates', 'Mod Crates', 'Stardust Source'],
    estStardustPerClear: 200,
    estElPerClear: 10000
  },
  {
    id: 'lea-research-lab',
    name: 'LEA Research Lab (Mother of Life)',
    location: 'Red Sands / Chalk Peak Border Lab',
    type: 'Endgame Lab',
    recommendedLevel: 50,
    allowedDifficulties: ['Pro'],
    weakspot: 'Mother of Life central pod & elemental barrier phases',
    counterFocus: 'Coordinated Team / Element Color Decontamination',
    mechanicsNote:
      'Fixed endgame 4-player challenge dungeon. Coordinate colored mob decontamination mechanics to strip boss immunity barriers.',
    keyDrops: ['Endgame Tier V Mods', 'Stardust Source', 'Deviant / Blueprint Drops'],
    estStardustPerClear: 220,
    estElPerClear: 12000
  }
];

const DIFF_MULTIPLIERS: Record<DifficultyTier, { stardust: number; goldNote: string }> = {
  Normal: { stardust: 1.0, goldNote: 'Low / Rare-to-Epic Mods' },
  Hard: { stardust: 1.4, goldNote: 'Moderate Legendary Mod chance' },
  Pro: { stardust: 2.0, goldNote: 'High / Guaranteed Legendary Mod tier' },
  Nightmare: { stardust: 2.4, goldNote: 'Prime War Nightmare Crate tier' },
  Apocalypse: { stardust: 3.0, goldNote: 'Prime War Apocalypse Crate tier' }
};

export default function OnceHumanBossLootCalculator() {
  const [selectedEncounterId, setSelectedEncounterId] = useState<string>('forsaken-giant');
  const [difficultyTier, setDifficultyTier] = useState<DifficultyTier>('Pro');
  const [clearsCount, setClearsCount] = useState<number>(10);

  const encounter = useMemo(() => {
    return ENCOUNTERS.find((e) => e.id === selectedEncounterId) || ENCOUNTERS[0];
  }, [selectedEncounterId]);

  const handleSelectEncounter = (enc: BossEncounter) => {
    setSelectedEncounterId(enc.id);
    if (!enc.allowedDifficulties.includes(difficultyTier)) {
      setDifficultyTier(enc.allowedDifficulties[enc.allowedDifficulties.length - 1]);
    }
  };

  const activeDiff = encounter.allowedDifficulties.includes(difficultyTier)
    ? difficultyTier
    : encounter.allowedDifficulties[encounter.allowedDifficulties.length - 1];

  const lootEstimate = useMemo(() => {
    const mult = DIFF_MULTIPLIERS[activeDiff];
    const estStardust = Math.round(encounter.estStardustPerClear * mult.stardust * clearsCount);
    const estEl = Math.round(encounter.estElPerClear * mult.stardust * clearsCount);
    return {
      estStardust,
      estEl,
      modTierLabel: mult.goldNote
    };
  }, [encounter, activeDiff, clearsCount]);

  return (
    <div className="space-y-8">
      {/* Overview Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-rose-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-400 font-mono text-xs uppercase tracking-wider">
              <Trophy className="w-4 h-4 text-rose-400" />
              <span>Monolith Bosses & Prime War Matrix</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Monolith Boss & Prime War Loot Planner
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Verified Manibus Monolith bosses (Ravenous Hunter, Treant, Arachsiam, Shadow Hound, Forsaken Giant), Prime Wars, and LEA Lab mechanics with estimated clear yields.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 bg-slate-950/80 border border-rose-500/40 rounded-xl p-4">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-2xl font-black text-amber-400 font-mono">
                ~{lootEstimate.estStardust.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Est. Stardust Source</div>
            </div>
            <div className="text-center px-3">
              <div className="text-2xl font-black text-emerald-400 font-mono">{clearsCount}</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Unlimited Clears</div>
            </div>
          </div>
        </div>
      </div>

      {/* Controller Removal & Drop Rate Notice */}
      <div className="bg-slate-900/70 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-300">Controller System Removed:</strong> Once Human permanently phased out Controllers—Monoliths and Silos can now be farmed endlessly for full mod rewards without daily Controller caps. Exact internal RNG drop percentages are not published by Starry Studio; Stardust &amp; Energy Link totals below are modeled estimates per clear.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>1. Select Monolith Boss or Endgame Encounter</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {ENCOUNTERS.map((enc) => (
                <button
                  key={enc.id}
                  onClick={() => handleSelectEncounter(enc)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selectedEncounterId === enc.id
                      ? 'border-rose-500 bg-rose-950/60 text-white shadow-lg shadow-rose-950/50'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-xs truncate">{enc.name}</div>
                  <div className="text-[10px] text-rose-400 mt-1">
                    {enc.type} • Lv.{enc.recommendedLevel}+
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{enc.location}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>2. Encounter Difficulty & Farm Clears</span>
            </h3>

            <div className="space-y-2">
              <span className="text-xs text-slate-400 font-semibold block">
                Valid Difficulties for {encounter.name} (Invalid tiers blocked):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(['Normal', 'Hard', 'Pro', 'Nightmare', 'Apocalypse'] as DifficultyTier[]).map((diff) => {
                  const isValid = encounter.allowedDifficulties.includes(diff);
                  const isSelected = activeDiff === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      disabled={!isValid}
                      onClick={() => isValid && setDifficultyTier(diff)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                        !isValid
                          ? 'bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                          : isSelected
                          ? 'bg-rose-600 text-white border-rose-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {!isValid && <Lock className="w-3 h-3 shrink-0" />}
                      <span>{diff}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold">Planned Dungeon Clears:</span>
                <span className="text-purple-400 font-black font-mono text-base">{clearsCount} Clears</span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={clearsCount}
                onChange={(e) => setClearsCount(Math.max(1, Number(e.target.value)))}
                className="w-full accent-purple-400"
              />
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-cyan-400" />
              <span>3. Verified Mechanics & Weakspot Guide</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-400 font-semibold">Weakspot Target:</span>
                <div className="text-amber-300 font-bold">{encounter.weakspot}</div>
              </div>

              <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl">
                <span className="text-emerald-400 font-semibold block">Recommended Counter Focus:</span>
                <span className="text-white font-bold">{encounter.counterFocus}</span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <span className="text-cyan-400 font-semibold">Phase Mechanics:</span>
                <p className="text-slate-300 leading-relaxed">{encounter.mechanicsNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Summary Card */}
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-rose-500/40 rounded-2xl p-5 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Estimated Farm Summary ({clearsCount}× {activeDiff})
            </h4>

            <div className="space-y-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Stardust Source:</span>
                <span className="text-lg font-black font-mono text-amber-400">
                  ~{lootEstimate.estStardust.toLocaleString()}
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-400">Est. Energy Links:</span>
                <span className="text-lg font-black font-mono text-emerald-400">
                  ~{lootEstimate.estEl.toLocaleString()} EL
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs text-slate-400 block">Expected Mod Tier:</span>
                <span className="text-xs font-bold text-purple-300">{lootEstimate.modTierLabel}</span>
              </div>
            </div>

            <div className="pt-2 space-y-2 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-300 block">Key Rewards Pool:</span>
              <ul className="space-y-1 text-xs text-slate-400">
                {encounter.keyDrops.map((drop, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    <span>{drop}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
