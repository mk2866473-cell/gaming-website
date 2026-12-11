/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Crosshair,
  Trophy,
  Flame,
  RotateCcw,
  Coins,
  Target,
  Play,
  Square,
  Eye,
  EyeOff,
  Zap,
  Shield,
} from 'lucide-react';

type CreepKind = 'Melee' | 'Ranged' | 'Siege';

interface CreepTemplate {
  kind: CreepKind;
  maxHp: number;
  bountyGold: number;
  drainRateMin: number; // HP/sec
  drainRateMax: number;
  badgeColor: string;
}

const CREEP_TEMPLATES: CreepTemplate[] = [
  {
    kind: 'Melee',
    maxHp: 550,
    bountyGold: 38,
    drainRateMin: 95,
    drainRateMax: 135,
    badgeColor: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    kind: 'Ranged',
    maxHp: 300,
    bountyGold: 48,
    drainRateMin: 75,
    drainRateMax: 110,
    badgeColor: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
  },
  {
    kind: 'Siege',
    maxHp: 935,
    bountyGold: 66,
    drainRateMin: 120,
    drainRateMax: 165,
    badgeColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
  },
];

interface HeroDamagePreset {
  id: string;
  label: string;
  damage: number;
  projectileMs: number;
}

const HERO_PRESETS: HeroDamagePreset[] = [
  { id: 'support', label: 'Support (48 Dmg · Ranged)', damage: 48, projectileMs: 140 },
  { id: 'carry', label: 'Carry (58 Dmg · Melee)', damage: 58, projectileMs: 0 },
  { id: 'quelling', label: 'Quelling Carry (66 Dmg · Melee)', damage: 66, projectileMs: 0 },
  { id: 'treant', label: 'Treant / High Base (82 Dmg)', damage: 82, projectileMs: 0 },
];

interface AttemptLog {
  id: number;
  creepKind: CreepKind;
  result: 'hit' | 'early' | 'late';
  hpAtImpact: number;
  goldEarned: number;
  message: string;
}

const BEST_STREAK_STORAGE_KEY = 'dota2_lasthit_best_streak_v1';

export default function Dota2LastHitTrainer() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('carry');
  const [heroDamage, setHeroDamage] = useState<number>(58);
  const [projectileMs, setProjectileMs] = useState<number>(0);
  const [showThresholdGuide, setShowThresholdGuide] = useState<boolean>(true);
  const [drillTargetCount, setDrillTargetCount] = useState<number>(10); // 10, 20, or 0 for Endless
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0);

  // Live Game State
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [currentCreep, setCurrentCreep] = useState<CreepTemplate>(CREEP_TEMPLATES[0]);
  const [creepHp, setCreepHp] = useState<number>(550);
  const [drainRate, setDrainRate] = useState<number>(110);

  // Scoreboard
  const [creepsSeen, setCreepsSeen] = useState<number>(0);
  const [lastHits, setLastHits] = useState<number>(0);
  const [earlyMisses, setEarlyMisses] = useState<number>(0);
  const [lateMisses, setLateMisses] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [totalGold, setTotalGold] = useState<number>(0);
  const [logs, setLogs] = useState<AttemptLog[]>([]);
  const [flashBanner, setFlashBanner] = useState<{
    type: 'hit' | 'early' | 'late';
    text: string;
  } | null>(null);
  const [swingPending, setSwingPending] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const currentHpRef = useRef<number>(550);
  const drainRateRef = useRef<number>(110);
  const creepIndexRef = useRef<number>(0);
  const lockCreepRef = useRef<boolean>(false);
  const pendingTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BEST_STREAK_STORAGE_KEY);
      if (saved) setBestStreak(Math.max(0, parseInt(saved, 10) || 0));
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const updateBestStreak = useCallback((nextStreak: number) => {
    setBestStreak((prev) => {
      const best = Math.max(prev, nextStreak);
      try {
        window.localStorage.setItem(BEST_STREAK_STORAGE_KEY, String(best));
      } catch {
        // Ignore storage errors
      }
      return best;
    });
  }, []);

  const spawnNextCreep = useCallback(
    (nextSeenCount: number) => {
      if (drillTargetCount > 0 && nextSeenCount >= drillTargetCount) {
        setIsActive(false);
        setIsFinished(true);
        lockCreepRef.current = true;
        return;
      }

      // Cycle wave pattern: 3 Melee, 1 Ranged, every 8th is Siege
      const mod = nextSeenCount % 8;
      const template =
        mod === 7
          ? CREEP_TEMPLATES[2]
          : mod === 3
          ? CREEP_TEMPLATES[1]
          : CREEP_TEMPLATES[0];

      // Start creep between 55% and 80% HP for fast, engaging last-hit cadence
      const startFraction = 0.55 + Math.random() * 0.25;
      const startHp = Math.max(
        heroDamage + 45,
        Math.round(template.maxHp * startFraction)
      );
      const rate =
        (template.drainRateMin +
          Math.random() * (template.drainRateMax - template.drainRateMin)) *
        speedMultiplier;

      currentHpRef.current = startHp;
      drainRateRef.current = rate;
      lockCreepRef.current = false;

      setCurrentCreep(template);
      setCreepHp(startHp);
      setDrainRate(rate);
      setSwingPending(false);
    },
    [drillTargetCount, heroDamage, speedMultiplier]
  );

  const recordOutcome = useCallback(
    (
      result: 'hit' | 'early' | 'late',
      hpAtImpact: number,
      template: CreepTemplate
    ) => {
      if (lockCreepRef.current) return;
      lockCreepRef.current = true;

      const nextSeen = creepIndexRef.current + 1;
      creepIndexRef.current = nextSeen;
      setCreepsSeen(nextSeen);

      if (result === 'hit') {
        setLastHits((prev) => prev + 1);
        setTotalGold((prev) => prev + template.bountyGold);
        setStreak((prev) => {
          const next = prev + 1;
          updateBestStreak(next);
          return next;
        });
        setFlashBanner({
          type: 'hit',
          text: `LAST HIT! +${template.bountyGold}g (${Math.round(hpAtImpact)} HP left)`,
        });
        setLogs((prev) => [
          {
            id: nextSeen,
            creepKind: template.kind,
            result: 'hit',
            hpAtImpact: Math.round(hpAtImpact),
            goldEarned: template.bountyGold,
            message: `Last Hit at ${Math.round(hpAtImpact)} HP (+${template.bountyGold}g)`,
          },
          ...prev.slice(0, 11),
        ]);
      } else if (result === 'early') {
        setEarlyMisses((prev) => prev + 1);
        setStreak(0);
        const remainingAfterHit = Math.max(1, Math.round(hpAtImpact - heroDamage));
        setFlashBanner({
          type: 'early',
          text: `TOO EARLY! Left creep at ${remainingAfterHit} HP (allied wave took it)`,
        });
        setLogs((prev) => [
          {
            id: nextSeen,
            creepKind: template.kind,
            result: 'early',
            hpAtImpact: Math.round(hpAtImpact),
            goldEarned: 0,
            message: `Swung early at ${Math.round(hpAtImpact)} HP (needed ≤${heroDamage})`,
          },
          ...prev.slice(0, 11),
        ]);
      } else {
        setLateMisses((prev) => prev + 1);
        setStreak(0);
        setFlashBanner({
          type: 'late',
          text: `MISSED (TOO LATE)! ${template.kind} creep died before strike`,
        });
        setLogs((prev) => [
          {
            id: nextSeen,
            creepKind: template.kind,
            result: 'late',
            hpAtImpact: 0,
            goldEarned: 0,
            message: `Expired before swing (0 HP)`,
          },
          ...prev.slice(0, 11),
        ]);
      }

      // Brief 350ms pause before next creep spawns
      window.setTimeout(() => {
        spawnNextCreep(nextSeen);
      }, 360);
    },
    [heroDamage, spawnNextCreep, updateBestStreak]
  );

  // Main 60fps animation loop
  useEffect(() => {
    if (!isActive) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const dt = Math.min(0.08, (now - lastFrameTimeRef.current) / 1000);
      lastFrameTimeRef.current = now;

      if (!lockCreepRef.current) {
        const nextHp = currentHpRef.current - drainRateRef.current * dt;
        if (nextHp <= 0) {
          currentHpRef.current = 0;
          setCreepHp(0);
          recordOutcome('late', 0, currentCreep);
        } else {
          currentHpRef.current = nextHp;
          setCreepHp(nextHp);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameTimeRef.current = null;
    };
  }, [isActive, currentCreep, recordOutcome]);

  const handleSwingAttack = useCallback(() => {
    if (!isActive || lockCreepRef.current || swingPending) return;

    const executeImpact = () => {
      if (lockCreepRef.current) return;
      const hpNow = currentHpRef.current;
      if (hpNow <= 0) {
        recordOutcome('late', 0, currentCreep);
      } else if (hpNow <= heroDamage) {
        recordOutcome('hit', hpNow, currentCreep);
      } else {
        recordOutcome('early', hpNow, currentCreep);
      }
    };

    if (projectileMs > 0) {
      setSwingPending(true);
      pendingTimeoutRef.current = window.setTimeout(() => {
        setSwingPending(false);
        executeImpact();
      }, projectileMs);
    } else {
      executeImpact();
    }
  }, [isActive, swingPending, projectileMs, heroDamage, currentCreep, recordOutcome]);

  // Keyboard hotkey support (Space or A key)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isActive) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleSwingAttack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, handleSwingAttack]);

  const startDrill = () => {
    if (pendingTimeoutRef.current) window.clearTimeout(pendingTimeoutRef.current);
    creepIndexRef.current = 0;
    setCreepsSeen(0);
    setLastHits(0);
    setEarlyMisses(0);
    setLateMisses(0);
    setStreak(0);
    setTotalGold(0);
    setLogs([]);
    setFlashBanner(null);
    setIsFinished(false);
    setIsActive(true);
    spawnNextCreep(0);
  };

  const stopDrill = () => {
    if (pendingTimeoutRef.current) window.clearTimeout(pendingTimeoutRef.current);
    setIsActive(false);
    lockCreepRef.current = true;
  };

  const handlePresetChange = (id: string) => {
    setSelectedPresetId(id);
    const preset = HERO_PRESETS.find((p) => p.id === id);
    if (preset) {
      setHeroDamage(preset.damage);
      setProjectileMs(preset.projectileMs);
    }
  };

  const accuracyPct =
    creepsSeen > 0 ? Math.round((lastHits / creepsSeen) * 100) : 0;
  const hpPct = Math.max(0, Math.min(100, (creepHp / currentCreep.maxHp) * 100));
  const lethalPct = Math.max(
    0,
    Math.min(100, (heroDamage / currentCreep.maxHp) * 100)
  );
  const isInLethalZone = creepHp > 0 && creepHp <= heroDamage;

  const rankBadge =
    accuracyPct >= 90
      ? 'Immortal Last-Hitter'
      : accuracyPct >= 75
      ? 'Divine / Ancient Precision'
      : accuracyPct >= 55
      ? 'Archon / Legend Timing'
      : 'Herald / Crusader Warmup';

  return (
    <div className="space-y-6">
      {/* Configuration Header Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Crosshair className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Dota 2 Creep Last-Hit Timing Arena
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Watch the creep HP bar drain — click the creep (or press Spacebar / A) inside the lethal damage window
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowThresholdGuide((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition cursor-pointer"
            >
              {showThresholdGuide ? (
                <Eye className="w-4 h-4 text-emerald-400" />
              ) : (
                <EyeOff className="w-4 h-4 text-zinc-400" />
              )}
              {showThresholdGuide ? 'Kill Line: Visible' : 'Pro Mode (Hidden Line)'}
            </button>

            {isActive ? (
              <button
                onClick={stopDrill}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                Stop Drill
              </button>
            ) : (
              <button
                onClick={startDrill}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/50 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {isFinished ? 'Play Again' : 'Start Drill'}
              </button>
            )}
          </div>
        </div>

        {/* Settings Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <div>
            <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
              Hero Attack Archetype
            </label>
            <select
              value={selectedPresetId}
              disabled={isActive}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none disabled:opacity-60"
            >
              {HERO_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
              Hero Attack Damage ({heroDamage} Dmg)
            </label>
            <input
              type="range"
              min="35"
              max="110"
              disabled={isActive}
              value={heroDamage}
              onChange={(e) => setHeroDamage(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
              Drill Length
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: '10 Creeps', val: 10 },
                { label: '20 Creeps', val: 20 },
                { label: 'Endless', val: 0 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  disabled={isActive}
                  onClick={() => setDrillTargetCount(opt.val)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer disabled:opacity-60 ${
                    drillTargetCount === opt.val
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
              Creep Drain Speed ({speedMultiplier.toFixed(2)}×)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Chill 0.8×', val: 0.8 },
                { label: 'Normal 1×', val: 1.0 },
                { label: 'Tower 1.5×', val: 1.5 },
              ].map((s) => (
                <button
                  key={s.label}
                  disabled={isActive}
                  onClick={() => setSpeedMultiplier(s.val)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer disabled:opacity-60 ${
                    speedMultiplier === s.val
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Interactive Creep Combat Box */}
        <div
          onClick={isActive ? handleSwingAttack : startDrill}
          className={`relative rounded-xl p-5 sm:p-8 border-2 transition select-none cursor-pointer ${
            isActive
              ? isInLethalZone && showThresholdGuide
                ? 'bg-emerald-950/35 border-emerald-400 shadow-lg shadow-emerald-950/40'
                : 'bg-zinc-950/90 border-zinc-700 hover:border-zinc-500'
              : 'bg-zinc-950/70 border-dashed border-zinc-700 hover:border-emerald-500/60'
          }`}
        >
          {!isActive && !isFinished && (
            <div className="text-center py-6 space-y-3">
              <div className="inline-flex p-3 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-white">
                Click Here or Press Start Drill to Begin
              </h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Wait until the enemy creep&apos;s HP drops below your{' '}
                <strong className="text-emerald-400">{heroDamage} Attack Damage</strong>{' '}
                threshold, then click anywhere on this arena (or tap <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700">Space</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700">A</kbd>) to secure the gold.
              </p>
            </div>
          )}

          {isFinished && (
            <div className="text-center py-6 space-y-3">
              <div className="inline-flex p-3 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-white">
                Drill Complete: {lastHits} / {creepsSeen} Last Hits ({accuracyPct}%)
              </h3>
              <p className="text-sm text-emerald-400 font-bold">
                {rankBadge} · +{totalGold.toLocaleString()} Gold Secured · Best Streak {bestStreak}
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startDrill();
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition"
              >
                <RotateCcw className="w-4 h-4" />
                Run Another Wave Drill
              </button>
            </div>
          )}

          {isActive && (
            <div className="space-y-5">
              {/* Top Creep Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${currentCreep.badgeColor}`}
                  >
                    {currentCreep.kind} Creep
                  </span>
                  <span className="text-xs text-zinc-400">
                    Creep #{creepsSeen + 1}
                    {drillTargetCount > 0 ? ` of ${drillTargetCount}` : ''}
                  </span>
                  <span className="text-xs font-semibold text-amber-400">
                    Bounty: +{currentCreep.bountyGold}g
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xs text-zinc-400 mr-2">
                    Your Strike: <strong className="text-white">{heroDamage} Dmg</strong>
                    {projectileMs > 0 ? ` (${projectileMs}ms projectile)` : ' (Melee instant)'}
                  </span>
                </div>
              </div>

              {/* Creep Health Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-semibold text-zinc-300">
                    Enemy Creep Health
                  </span>
                  <span className="text-2xl font-black text-white tabular-nums">
                    {Math.round(creepHp)}{' '}
                    <span className="text-xs font-normal text-zinc-400">
                      / {currentCreep.maxHp} HP
                    </span>
                  </span>
                </div>

                <div className="relative h-10 w-full rounded-xl bg-zinc-900 border border-zinc-700 overflow-hidden shadow-inner">
                  {/* Lethal kill zone background marker */}
                  {showThresholdGuide && (
                    <div
                      className="absolute top-0 bottom-0 left-0 bg-emerald-500/20 border-r-2 border-emerald-400 z-10 pointer-events-none"
                      style={{ width: `${lethalPct}%` }}
                      title={`Lethal threshold: ≤${heroDamage} HP`}
                    />
                  )}

                  {/* Active HP Fill */}
                  <div
                    className={`h-full transition-none ${
                      isInLethalZone && showThresholdGuide
                        ? 'bg-gradient-to-r from-emerald-500 to-lime-400'
                        : 'bg-gradient-to-r from-red-600 to-rose-500'
                    }`}
                    style={{ width: `${hpPct}%` }}
                  />

                  {/* Center overlay text */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-white drop-shadow">
                      {swingPending
                        ? 'Projectile In Flight...'
                        : isInLethalZone && showThresholdGuide
                        ? 'CLICK NOW TO LAST HIT!'
                        : `Click when HP ≤ ${heroDamage}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Cue */}
              <div className="flex items-center justify-between text-xs text-zinc-400 pt-1">
                <span>Drain rate: ~{Math.round(drainRate)} HP/sec</span>
                <span className="text-zinc-300 font-semibold">
                  Click anywhere in box or press <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700">Space</kbd>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Last Attempt Feedback Flash */}
        {flashBanner && (
          <div
            className={`mt-4 rounded-lg px-4 py-2.5 text-xs font-bold border flex items-center justify-between ${
              flashBanner.type === 'hit'
                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300'
                : flashBanner.type === 'early'
                ? 'bg-amber-950/50 border-amber-500/50 text-amber-300'
                : 'bg-red-950/50 border-red-500/50 text-red-300'
            }`}
          >
            <span>{flashBanner.text}</span>
            <span className="uppercase text-[10px] tracking-wider opacity-80">
              {flashBanner.type === 'hit' ? 'Success' : 'Missed'}
            </span>
          </div>
        )}
      </div>

      {/* Live Scoreboard 4-Card Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5 mb-1">
            <Target className="w-4 h-4 text-emerald-400" />
            Last-Hit Score
          </div>
          <div className="text-2xl font-black text-white tabular-nums">
            {lastHits} <span className="text-sm font-normal text-zinc-400">/ {creepsSeen}</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">
            {earlyMisses} early · {lateMisses} late misses
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5 mb-1">
            <Zap className="w-4 h-4 text-sky-400" />
            Accuracy %
          </div>
          <div className="text-2xl font-black text-sky-400 tabular-nums">{accuracyPct}%</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">{rankBadge}</div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5 mb-1">
            <Flame className="w-4 h-4 text-amber-400" />
            Current Streak
          </div>
          <div className="text-2xl font-black text-amber-400 tabular-nums">{streak}</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">
            Personal Best: <strong className="text-white">{bestStreak}</strong>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-md">
          <div className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5 mb-1">
            <Coins className="w-4 h-4 text-yellow-400" />
            Gold Secured
          </div>
          <div className="text-2xl font-black text-yellow-400 tabular-nums">
            +{totalGold.toLocaleString()}g
          </div>
          <div className="text-[11px] text-zinc-400 mt-0.5">
            Avg {creepsSeen > 0 ? Math.round(totalGold / creepsSeen) : 0}g / creep
          </div>
        </div>
      </div>

      {/* Recent Swing Log */}
      {logs.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-zinc-400" />
              Recent Last-Hit Timing Log
            </h3>
            <span className="text-xs text-zinc-400">Latest 12 creeps</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${
                  log.result === 'hit'
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                    : log.result === 'early'
                    ? 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                    : 'bg-red-950/20 border-red-500/30 text-red-300'
                }`}
              >
                <span className="font-bold">
                  #{log.id} {log.creepKind}
                </span>
                <span className="truncate ml-2">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
