/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, Shield, Target, AlertTriangle, Sparkles, CheckCircle2, 
  RotateCcw, Play, Pause, Zap, Award, Flame, Eye, Compass
} from 'lucide-react';

interface InvasionDungeon {
  id: string;
  name: string;
  region: string;
  mechanic: 'Drone Symbol Decoder' | 'Arche Laser Plate Defusal' | 'Tumor Biocollector Deposit';
  mechanicGuide: string[];
  goldTargetSeconds: number; // e.g. 240 seconds (4 mins)
  rewardMaterial: string;
}

const INVASION_DUNGEONS: InvasionDungeon[] = [
  {
    id: 'magister-lab',
    name: 'Magister Lab Invasion',
    region: 'Kingston',
    mechanic: 'Drone Symbol Decoder',
    mechanicGuide: [
      'Locate 3 pillar drones in the room.',
      'Read the top glyph symbol (Circle, Triangle, Cross, Diamond).',
      'Stand inside the matching drone field to discharge the disruptor.',
      'Pick up Inversion Energy Weapon and break the boss shield.'
    ],
    goldTargetSeconds: 210, // Reference benchmark (~3:30)
    rewardMaterial: '5 Hailey Parts (Gold) + 1.25M Gold'
  },
  {
    id: 'the-asylum',
    name: 'The Asylum Invasion',
    region: 'Agna Desert',
    mechanic: 'Arche Laser Plate Defusal',
    mechanicGuide: [
      'Activate the Reveal/Sight pillar to inspect color-coded symbols.',
      'Stand on matching floor plates to drop barrier locks.',
      'Step off hazardous tiles before overload bursts.',
      'Burst boss down during shield vulnerability windows.'
    ],
    goldTargetSeconds: 270, // Reference benchmark (~4:30)
    rewardMaterial: '5 Hailey Parts (Gold) + 1.25M Gold'
  },
  {
    id: 'forgotten-basin',
    name: 'Forgotten Basin Invasion',
    region: 'Sterile Land',
    mechanic: 'Tumor Biocollector Deposit',
    mechanicGuide: [
      'Destroy mutating pathogen tumors with firearm fire.',
      'Collect Arche samples dropped by defeated Vulgus.',
      'Deposit 30+ samples into the Phase Amplifier collector.',
      'Use AOE weapons or skill clearers to gather samples quickly.'
    ],
    goldTargetSeconds: 240, // Reference benchmark (~4:00)
    rewardMaterial: '5 Hailey Parts (Gold) + 1.25M Gold'
  },
  {
    id: 'caligo-ossuary',
    name: 'Caligo Ossuary Invasion',
    region: 'Hagios',
    mechanic: 'Drone Symbol Decoder',
    mechanicGuide: [
      'Inspect outer pedestals for glyph code alignment.',
      'Avoid lightning hazards while charging inside the drone sphere.',
      'Focus weakpoints during the shield-break window.',
      'All clear medals grant 1.25M Gold (up to 4 clears/day = 5M Gold).'
    ],
    goldTargetSeconds: 250, // Reference benchmark (~4:10)
    rewardMaterial: '5 Hailey Parts (Gold) + 1.25M Gold'
  }
];

interface BossMechanic {
  id: string;
  name: string;
  grappleStallSeconds: number;
  frenzyMechanic: string;
  proTip: string;
}

const BOSS_MECHANICS: BossMechanic[] = [
  {
    id: 'gluttony',
    name: 'Gluttony (Void Intercept)',
    grappleStallSeconds: 10,
    frenzyMechanic: 'Frenzy builds with damage dealt. Herd cooled white orbs into Gluttony and purple vacuum anomalies before his temperature gauge triggers a wipe.',
    proTip: 'Use Spiral Tidal Wave Valby or chill gunfire to herd cooled orbs directly into Gluttony to reset his wipe buildup.'
  },
  {
    id: 'molten-fortress',
    name: 'Molten Fortress (Void Intercept)',
    grappleStallSeconds: 9,
    frenzyMechanic: 'Frenzy builds with damage dealt. During frenzy, shoot outer pillar dials until all beam arrows connect clockwise/right while intercepting meteors.',
    proTip: 'Assign 1 player per 2 pillars and destroy falling magma rocks before they reset aligned dials.'
  },
  {
    id: 'death-stalker',
    name: 'Death Stalker (Void Intercept)',
    grappleStallSeconds: 10,
    frenzyMechanic: 'Frenzy builds with damage dealt. Darkness and Max HP debuffs stack unless players destroy cursed totems and step inside glowing cleansing rings.',
    proTip: 'High-Shield Enzo/Ajax/Bunny builds thrive here because Shield bypasses Max HP curse penalties.'
  },
  {
    id: 'pyromaniac',
    name: 'Pyromaniac (Void Intercept)',
    grappleStallSeconds: 8,
    frenzyMechanic: 'Frenzy builds with damage dealt. Enters immunity with tracking fire rings while back/rear weakpoint tank opens.',
    proTip: 'Pyromaniac strongly resists firearms—rely on Chill skill damage (Viessa or Hailey) or Weakpoint hits during grapple holds.'
  }
];

export default function TfdInvasionTimer() {
  // Tab state
  const [activeTab, setActiveTab] = useState<'invasion' | 'colossus'>('invasion');

  // Daily UTC Reset Timer (07:00 UTC)
  const [timeUntilReset, setTimeUntilReset] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateReset = () => {
      const now = new Date();
      const resetTime = new Date();
      resetTime.setUTCHours(7, 0, 0, 0); // 07:00 UTC daily reset
      if (now.getTime() > resetTime.getTime()) {
        resetTime.setUTCDate(resetTime.getUTCDate() + 1);
      }
      const diff = resetTime.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeUntilReset({ hours, minutes, seconds });
    };

    updateReset();
    const interval = setInterval(updateReset, 1000);
    return () => clearInterval(interval);
  }, []);

  // Invasion Stopwatch State
  const [selectedDungeonIndex, setSelectedDungeonIndex] = useState<number>(0);
  const [dungeonSeconds, setDungeonSeconds] = useState<number>(0);
  const [isDungeonRunning, setIsDungeonRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isDungeonRunning) {
      interval = setInterval(() => {
        setDungeonSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isDungeonRunning]);

  // Colossus Fight Stopwatch & Grapple Stall Practice State
  const [selectedBossIndex, setSelectedBossIndex] = useState<number>(0);
  const [bossElapsedSeconds, setBossElapsedSeconds] = useState<number>(0);
  const [isBossRunning, setIsBossRunning] = useState<boolean>(false);
  const [isGrappleStallActive, setIsGrappleStallActive] = useState<boolean>(false);
  const [grappleStallSecondsLeft, setGrappleStallSecondsLeft] = useState<number>(10);

  const activeBoss = BOSS_MECHANICS[selectedBossIndex];

  const handleSelectBoss = (idx: number) => {
    setSelectedBossIndex(idx);
    setBossElapsedSeconds(0);
    setIsBossRunning(false);
    setIsGrappleStallActive(false);
    setGrappleStallSecondsLeft(BOSS_MECHANICS[idx].grappleStallSeconds);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isBossRunning && !isGrappleStallActive) {
      interval = setInterval(() => {
        setBossElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBossRunning, isGrappleStallActive]);

  // Grapple Stall countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isGrappleStallActive && grappleStallSecondsLeft > 0) {
      interval = setInterval(() => {
        setGrappleStallSecondsLeft(prev => {
          if (prev <= 1) {
            setIsGrappleStallActive(false);
            return activeBoss.grappleStallSeconds;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isGrappleStallActive, grappleStallSecondsLeft, activeBoss]);

  const activeDungeon = INVASION_DUNGEONS[selectedDungeonIndex];

  const dungeonClearTier = useMemo(() => {
    if (dungeonSeconds <= activeDungeon.goldTargetSeconds) {
      return { tier: 'GOLD TIER (5 Hailey Parts + 1.25M Gold)', color: 'text-amber-400', bg: 'bg-amber-500/20 border-amber-500/50' };
    } else if (dungeonSeconds <= activeDungeon.goldTargetSeconds + 90) {
      return { tier: 'SILVER TIER (4 Hailey Parts + 1.25M Gold)', color: 'text-slate-300', bg: 'bg-slate-500/20 border-slate-500/50' };
    }
    return { tier: 'BRONZE TIER (3 Hailey Parts + 1.25M Gold)', color: 'text-amber-600', bg: 'bg-amber-900/20 border-amber-800/50' };
  }, [dungeonSeconds, activeDungeon]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-2xl">
      {/* Header with Daily Reset Countdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Clock className="w-4 h-4" />
            <span>The First Descendant • Mechanics & Timers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Daily Invasion & Void Boss Mechanics Timer
          </h2>
          <p className="text-zinc-400 text-sm mt-1 max-w-2xl">
            Live 07:00 UTC daily reset countdown, Invasion clear stopwatch (1.25M Gold/run + 5/4/3 Hailey parts), and Colossus fight stopwatch + grapple-hold practice timer.
          </p>
        </div>

        {/* Global Reset Clock Badge */}
        <div className="bg-zinc-950 border border-cyan-500/40 rounded-xl p-3 sm:text-right shrink-0">
          <div className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider flex items-center sm:justify-end gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            Daily UTC Reset In
          </div>
          <div className="text-lg font-mono font-black text-white mt-0.5">
            {timeUntilReset.hours.toString().padStart(2, '0')}:
            {timeUntilReset.minutes.toString().padStart(2, '0')}:
            {timeUntilReset.seconds.toString().padStart(2, '0')}
          </div>
          <div className="text-[10px] text-zinc-400">Resets 07:00 UTC (11:00 PM PST / 12:00 AM PDT)</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
        <button
          onClick={() => setActiveTab('invasion')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'invasion'
              ? 'bg-amber-500/20 border border-amber-500 text-amber-300 shadow-md'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Award className="w-4 h-4" />
          Daily Invasion Stopwatch
        </button>
        <button
          onClick={() => setActiveTab('colossus')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'colossus'
              ? 'bg-rose-500/20 border border-rose-500 text-rose-300 shadow-md'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Target className="w-4 h-4" />
          Colossus Fight & Grapple Stall Timer
        </button>
      </div>

      {/* TAB 1: DAILY INVASION */}
      {activeTab === 'invasion' && (
        <div className="space-y-6">
          {/* Dungeon Selection */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {INVASION_DUNGEONS.map((d, idx) => (
              <button
                key={d.id}
                onClick={() => {
                  setSelectedDungeonIndex(idx);
                  setDungeonSeconds(0);
                  setIsDungeonRunning(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedDungeonIndex === idx
                    ? 'bg-zinc-800 border-amber-500/80 shadow-lg'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="text-xs font-bold text-white truncate">{d.name}</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">{d.region}</div>
                <div className="text-[10px] text-amber-400/90 font-mono mt-1 font-semibold">
                  Ref. Gold Pace: &lt; {formatTimer(d.goldTargetSeconds)}
                </div>
              </button>
            ))}
          </div>

          {/* Stopwatch & Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Big Stopwatch Display */}
            <div className="lg:col-span-2 bg-zinc-950/70 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Invasion Dungeon Run Stopwatch (Reference Pace)
              </div>
              <div className="text-6xl sm:text-7xl font-mono font-black text-white tracking-tight">
                {formatTimer(dungeonSeconds)}
              </div>

              {/* Status Tier Badge */}
              <div className={`px-4 py-1.5 rounded-full border text-xs font-black tracking-wider ${dungeonClearTier.bg} ${dungeonClearTier.color}`}>
                ESTIMATED PACE: {dungeonClearTier.tier}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setIsDungeonRunning(!isDungeonRunning)}
                  className={`px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg ${
                    isDungeonRunning
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {isDungeonRunning ? (
                    <>
                      <Pause className="w-4 h-4" /> Pause Run
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> Start Run
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setIsDungeonRunning(false);
                    setDungeonSeconds(0);
                  }}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>

              <div className="text-xs text-zinc-400 flex flex-wrap justify-center items-center gap-2 pt-2">
                <span>Ref. Gold Cutoff: <strong className="text-amber-400">~{formatTimer(activeDungeon.goldTargetSeconds)}</strong> (varies by daily dungeon)</span>
                <span>•</span>
                <span>Clear Reward: <strong className="text-cyan-400">{activeDungeon.rewardMaterial}</strong></span>
              </div>
            </div>

            {/* Mechanics Walkthrough Guide */}
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <Compass className="w-4 h-4" />
                <h3>Mechanic: {activeDungeon.mechanic}</h3>
              </div>
              <ul className="space-y-2.5">
                {activeDungeon.mechanicGuide.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[11px] text-amber-300 leading-relaxed">
                <strong>Daily Rewards (4 Clears/Day):</strong> Gold drops <strong>5</strong>, Silver drops <strong>4</strong>, and Bronze drops <strong>3</strong> Hailey research materials per clear (max 20/day), plus a flat <strong>1.25M Gold</strong> every clear (5M/day total) regardless of clear tier.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COLOSSUS FIGHT & GRAPPLE STALL */}
      {activeTab === 'colossus' && (
        <div className="space-y-6">
          {/* Boss Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {BOSS_MECHANICS.map((b, idx) => (
              <button
                key={b.id}
                onClick={() => handleSelectBoss(idx)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedBossIndex === idx
                    ? 'bg-zinc-800 border-rose-500/80 shadow-lg'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="text-xs font-bold text-white truncate">{b.name}</div>
                <div className="text-[10px] text-rose-400 font-mono mt-1 font-semibold">
                  Stall Window: ~{b.grappleStallSeconds}s
                </div>
              </button>
            ))}
          </div>

          {/* Fight Stopwatch & Grapple Stall Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4 animate-pulse" />
                Manual Colossus Fight Stopwatch
              </div>
              <div className="text-6xl sm:text-7xl font-mono font-black tracking-tight text-white">
                {formatTimer(bossElapsedSeconds)}
              </div>
              <p className="text-[11px] text-zinc-400 max-w-sm">
                Note: Colossus Frenzy builds dynamically from non-weakpoint damage dealt (not a fixed timer). Use this stopwatch to track clear pace and practice grapple holds.
              </p>

              {/* Timer Controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsBossRunning(!isBossRunning)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg ${
                    isBossRunning
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  {isBossRunning ? (
                    <>
                      <Pause className="w-4 h-4" /> Pause Fight Clock
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> Start Fight Clock
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setIsBossRunning(false);
                    setBossElapsedSeconds(0);
                  }}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition-colors"
                >
                  Reset Clock
                </button>
              </div>

              {/* Grapple Stall Button */}
              <div className="w-full pt-4 border-t border-zinc-800">
                <div className="text-xs text-zinc-400 mb-2">
                  When a removable armor part turns Yellow, grapple on and HOLD to stall rage buildup!
                </div>
                <button
                  onClick={() => {
                    setIsGrappleStallActive(true);
                    setGrappleStallSecondsLeft(activeBoss.grappleStallSeconds);
                  }}
                  disabled={isGrappleStallActive}
                  className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    isGrappleStallActive
                      ? 'bg-yellow-500 text-zinc-950 font-black animate-pulse'
                      : 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/30'
                  }`}
                >
                  <Target className="w-4 h-4" />
                  {isGrappleStallActive 
                    ? `HOLDING PART: ${grappleStallSecondsLeft}s LEFT (DON'T BREAK EARLY!)`
                    : `PRACTICE GRAPPLE STALL (~${activeBoss.grappleStallSeconds}s WINDOW)`}
                </button>
              </div>
            </div>

            {/* Boss Specific Mechanics & Pro Tips */}
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <h3>{activeBoss.name} Mechanics Guide</h3>
              </div>
              <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
                <div className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Frenzy & Wipe Mechanics:
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {activeBoss.frenzyMechanic}
                </p>
              </div>
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl space-y-1">
                <div className="text-xs font-semibold text-yellow-300 uppercase tracking-wider">
                  Enrage Prevention Strategy:
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {activeBoss.proTip}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
