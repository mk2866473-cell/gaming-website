/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crosshair,
  Flame,
  Info,
  Play,
  RotateCcw,
  Target,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';

export type TrainerDifficultyId = 'easy' | 'medium' | 'hard';

interface DifficultyConfig {
  id: TrainerDifficultyId;
  label: string;
  rounds: number;
  windowMs: number;
  targetSizePx: number;
  description: string;
}

interface GoalZone {
  id: string;
  name: string;
  shortName: string;
  row: 'top' | 'bottom';
  col: 'left' | 'center' | 'right';
  whenToShoot: string;
  carTip: string;
  defenderRead: string;
}

interface RoundResult {
  round: number;
  targetZoneId: string;
  clickedZoneId: string | null;
  outcome: 'bullseye' | 'hit' | 'miss' | 'timeout';
  reactionMs: number;
  points: number;
}

interface CompletedSession {
  id: string;
  difficulty: TrainerDifficultyId;
  score: number;
  accuracyPct: number;
  avgReactionMs: number;
  bestStreak: number;
  grade: string;
}

const DIFFICULTIES: Record<TrainerDifficultyId, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy (Warmup)',
    rounds: 10,
    windowMs: 2600,
    targetSizePx: 70,
    description: '10 rounds · 2.60s window · larger target ring',
  },
  medium: {
    id: 'medium',
    label: 'Medium (Ranked)',
    rounds: 12,
    windowMs: 1750,
    targetSizePx: 54,
    description: '12 rounds · 1.75s window · standard competitive speed',
  },
  hard: {
    id: 'hard',
    label: 'Hard (SSL Drills)',
    rounds: 15,
    windowMs: 1150,
    targetSizePx: 42,
    description: '15 rounds · 1.15s window · tight top-bin precision target',
  },
};

const GOAL_ZONES: GoalZone[] = [
  {
    id: 'top-left',
    name: 'Top-Left Bin',
    shortName: 'Top Left',
    row: 'top',
    col: 'left',
    whenToShoot: 'Best when the goalie sits backpost on the right side or cheats toward midfield.',
    carTip: 'Strike just below the ball’s horizontal equator with a diagonal forward-left flip or air-roll shot.',
    defenderRead: 'Forces an awkward backwards fast-aerial; hardest corner for grounded keepers to reach.',
  },
  {
    id: 'top-center',
    name: 'Top-Center Bar-Down',
    shortName: 'Bar Down',
    row: 'top',
    col: 'center',
    whenToShoot: 'Ideal over a rushing defender or goalie parked flat on the goal line.',
    carTip: 'Half-volley directly after the bounce or chip softly off a low dribble so the ball dips right under the crossbar.',
    defenderRead: 'Beats defenders who jump late or flip horizontally across the crease.',
  },
  {
    id: 'top-right',
    name: 'Top-Right Bin',
    shortName: 'Top Right',
    row: 'top',
    col: 'right',
    whenToShoot: 'Optimal far-post slot when attacking from the left midfield lane.',
    carTip: 'Air-roll slightly right before contact so your bumper corner redirects cleanly toward the upper 90.',
    defenderRead: 'Punishes defenders rotating from the left corner who turn too wide inside net.',
  },
  {
    id: 'bottom-left',
    name: 'Bottom-Left Corner',
    shortName: 'Bottom Left',
    row: 'bottom',
    col: 'left',
    whenToShoot: 'Use for fast ground powershots or fake-high low-driven placements under pre-jumping keepers.',
    carTip: 'Hit cleanly at or slightly above the ball’s center line with a front-flip to keep trajectory low and blistering.',
    defenderRead: 'Slides underneath aerial pre-jumps where the goalie commits too high too early.',
  },
  {
    id: 'bottom-center',
    name: 'Bottom-Center (5-Hole)',
    shortName: 'Low Center',
    row: 'bottom',
    col: 'center',
    whenToShoot: 'Best immediately after faking wide or punishing a goalie already diving toward a corner post.',
    carTip: 'Delay your flip by 0.15s or single-jump hook shot straight through the open center lane.',
    defenderRead: 'Catches defenders mid-momentum as they over-rotate past the center spine.',
  },
  {
    id: 'bottom-right',
    name: 'Bottom-Right Corner',
    shortName: 'Bottom Right',
    row: 'bottom',
    col: 'right',
    whenToShoot: 'Clean open-net finisher or side-post pass redirect while rolling across the crease.',
    carTip: 'Match speed and strike on the outside left face of the ball so it hugs the inside post without hitting woodwork.',
    defenderRead: 'Beats keepers shadowing near-post left who cannot recover back across the goal mouth.',
  },
];

function getSessionGrade(accuracyPct: number, avgReactionMs: number): string {
  if (accuracyPct >= 92 && avgReactionMs <= 620) return 'Supersonic Legend';
  if (accuracyPct >= 85 && avgReactionMs <= 780) return 'Grand Champion';
  if (accuracyPct >= 75 && avgReactionMs <= 950) return 'Champion';
  if (accuracyPct >= 62) return 'Diamond';
  return 'Platinum';
}

export default function RocketLeagueShotPlacementTrainer() {
  const [difficultyId, setDifficultyId] = useState<TrainerDifficultyId>('medium');
  const [phase, setPhase] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [targetZoneId, setTargetZoneId] = useState<string>('top-left');
  const [targetOffset, setTargetOffset] = useState<{ xPct: number; yPct: number }>({
    xPct: 50,
    yPct: 50,
  });
  const [remainingMs, setRemainingMs] = useState<number>(DIFFICULTIES.medium.windowMs);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: 'good' | 'bullseye' | 'bad';
  } | null>(null);
  const [selectedTipZoneId, setSelectedTipZoneId] = useState<string>('top-left');
  const [sessionHistory, setSessionHistory] = useState<CompletedSession[]>([]);

  const roundStartRef = useRef<number>(Date.now());
  const roundLockRef = useRef<boolean>(false);

  const config = DIFFICULTIES[difficultyId];

  const spawnNextTarget = (prevZone?: string) => {
    const candidates = GOAL_ZONES.filter((z) => z.id !== prevZone);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || GOAL_ZONES[0];
    setTargetZoneId(chosen.id);
    setTargetOffset({
      xPct: 28 + Math.round(Math.random() * 44),
      yPct: 28 + Math.round(Math.random() * 44),
    });
    setRemainingMs(config.windowMs);
    roundStartRef.current = Date.now();
    roundLockRef.current = false;
  };

  const finalizeDrill = (finalResults: RoundResult[], maxStreak: number) => {
    setPhase('finished');
    const hits = finalResults.filter((r) => r.outcome === 'hit' || r.outcome === 'bullseye');
    const acc = finalResults.length > 0 ? Math.round((hits.length / finalResults.length) * 100) : 0;
    const avgRx =
      hits.length > 0
        ? Math.round(hits.reduce((sum, r) => sum + r.reactionMs, 0) / hits.length)
        : 0;
    const totalScore = finalResults.reduce((sum, r) => sum + r.points, 0);
    const entry: CompletedSession = {
      id: `${Date.now()}`,
      difficulty: difficultyId,
      score: totalScore,
      accuracyPct: acc,
      avgReactionMs: avgRx,
      bestStreak: maxStreak,
      grade: getSessionGrade(acc, avgRx || 1200),
    };
    setSessionHistory((prev) => [entry, ...prev].slice(0, 5));
  };

  const advanceRound = (newResult: RoundResult, nextStreak: number, nextBestStreak: number) => {
    const updatedResults = [...results, newResult];
    setResults(updatedResults);
    setStreak(nextStreak);
    setBestStreak(nextBestStreak);

    if (currentRound >= config.rounds) {
      finalizeDrill(updatedResults, nextBestStreak);
      return;
    }
    setCurrentRound((r) => r + 1);
    spawnNextTarget(targetZoneId);
  };

  // Timer loop during active rounds
  useEffect(() => {
    if (phase !== 'playing') return;

    const interval = window.setInterval(() => {
      if (roundLockRef.current) return;
      const elapsed = Date.now() - roundStartRef.current;
      const left = Math.max(0, config.windowMs - elapsed);
      setRemainingMs(left);

      if (left <= 0) {
        roundLockRef.current = true;
        setFeedback({ text: 'TOO SLOW! SAVED', tone: 'bad' });
        const timeoutResult: RoundResult = {
          round: currentRound,
          targetZoneId,
          clickedZoneId: null,
          outcome: 'timeout',
          reactionMs: config.windowMs,
          points: 0,
        };
        advanceRound(timeoutResult, 0, bestStreak);
      }
    }, 30);

    return () => window.clearInterval(interval);
  });

  const handleStartDrill = () => {
    setResults([]);
    setCurrentRound(1);
    setStreak(0);
    setBestStreak(0);
    setFeedback(null);
    setPhase('playing');
    spawnNextTarget();
  };

  const handleResetDrill = () => {
    setPhase('idle');
    setResults([]);
    setCurrentRound(1);
    setStreak(0);
    setBestStreak(0);
    setFeedback(null);
    setRemainingMs(config.windowMs);
  };

  const handleZoneClick = (zoneId: string, isDirectBallClick = false) => {
    if (phase !== 'playing') {
      setSelectedTipZoneId(zoneId);
      return;
    }
    if (roundLockRef.current) return;
    roundLockRef.current = true;

    const reactionMs = Math.max(80, Date.now() - roundStartRef.current);

    if (zoneId === targetZoneId) {
      const nextStreak = streak + 1;
      const nextBest = Math.max(bestStreak, nextStreak);
      const speedBonus = Math.max(0, Math.round(((config.windowMs - reactionMs) / config.windowMs) * 100));
      const streakBonus = Math.min(100, (nextStreak - 1) * 15);
      const basePts = isDirectBallClick ? 150 : 100;
      const totalPts = basePts + speedBonus + streakBonus;

      setFeedback({
        text: isDirectBallClick
          ? `TOP-BIN BULLSEYE! ${reactionMs}ms (+${totalPts})`
          : `GOAL! ${reactionMs}ms (+${totalPts})`,
        tone: isDirectBallClick ? 'bullseye' : 'good',
      });

      advanceRound(
        {
          round: currentRound,
          targetZoneId,
          clickedZoneId: zoneId,
          outcome: isDirectBallClick ? 'bullseye' : 'hit',
          reactionMs,
          points: totalPts,
        },
        nextStreak,
        nextBest
      );
    } else {
      setFeedback({ text: 'WRONG ZONE! DEFENDER SAVED', tone: 'bad' });
      advanceRound(
        {
          round: currentRound,
          targetZoneId,
          clickedZoneId: zoneId,
          outcome: 'miss',
          reactionMs,
          points: 0,
        },
        0,
        bestStreak
      );
    }
  };

  const liveStats = useMemo(() => {
    const score = results.reduce((s, r) => s + r.points, 0);
    const hits = results.filter((r) => r.outcome === 'hit' || r.outcome === 'bullseye');
    const bullseyes = results.filter((r) => r.outcome === 'bullseye').length;
    const accuracyPct =
      results.length > 0 ? Math.round((hits.length / results.length) * 100) : 100;
    const avgReactionMs =
      hits.length > 0
        ? Math.round(hits.reduce((s, r) => s + r.reactionMs, 0) / hits.length)
        : 0;
    const fastestMs =
      hits.length > 0 ? Math.min(...hits.map((r) => r.reactionMs)) : 0;

    return {
      score,
      hitsCount: hits.length,
      bullseyes,
      accuracyPct,
      avgReactionMs,
      fastestMs,
    };
  }, [results]);

  const activeTargetZone = useMemo(
    () => GOAL_ZONES.find((z) => z.id === targetZoneId) || GOAL_ZONES[0],
    [targetZoneId]
  );

  const selectedTipZone = useMemo(
    () => GOAL_ZONES.find((z) => z.id === selectedTipZoneId) || GOAL_ZONES[0],
    [selectedTipZoneId]
  );

  const roundProgressPct = Math.max(
    0,
    Math.min(100, Math.round((remainingMs / config.windowMs) * 100))
  );

  return (
    <div className="space-y-6">
      {/* Controls & Difficulty Header */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-zinc-400 block">
              Difficulty &amp; Reaction Window
            </span>
            <div className="flex flex-wrap gap-2">
              {(Object.values(DIFFICULTIES) as DifficultyConfig[]).map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  disabled={phase === 'playing'}
                  onClick={() => {
                    setDifficultyId(diff.id);
                    setRemainingMs(diff.windowMs);
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    difficultyId === diff.id
                      ? 'bg-violet-600 border-violet-500 text-white'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  {diff.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-zinc-400">{config.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {phase !== 'playing' ? (
              <button
                type="button"
                onClick={handleStartDrill}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {phase === 'finished' ? 'Play Drill Again' : 'Start Shot Drill'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetDrill}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Abort / Reset
              </button>
            )}
          </div>
        </div>

        {/* Live Telemetry Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-zinc-800/80 text-xs">
          <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-2.5">
            <div className="text-zinc-400 text-[11px]">Round</div>
            <div className="font-extrabold text-white text-sm">
              {phase === 'idle' ? `0 / ${config.rounds}` : `${Math.min(currentRound, config.rounds)} / ${config.rounds}`}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-2.5">
            <div className="text-zinc-400 text-[11px]">Score</div>
            <div className="font-extrabold text-amber-300 text-sm">{liveStats.score}</div>
          </div>
          <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-2.5">
            <div className="text-zinc-400 text-[11px]">Accuracy</div>
            <div className="font-extrabold text-emerald-300 text-sm">
              {results.length === 0 ? '—' : `${liveStats.accuracyPct}%`}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-2.5">
            <div className="text-zinc-400 text-[11px]">Avg Reaction</div>
            <div className="font-extrabold text-sky-300 text-sm">
              {liveStats.avgReactionMs > 0 ? `${liveStats.avgReactionMs} ms` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-zinc-950/90 border border-zinc-800 p-2.5 col-span-2 sm:col-span-1">
            <div className="text-zinc-400 text-[11px]">Streak (Best)</div>
            <div className="font-extrabold text-violet-300 text-sm">
              {streak} <span className="text-zinc-500 font-normal">({bestStreak})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Goal Frame Arena */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/95 p-4 sm:p-6 space-y-4">
        {/* Callout Banner + Feedback */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-sky-400" />
            {phase === 'playing' ? (
              <div className="text-sm sm:text-base font-extrabold text-white">
                CALLOUT:{' '}
                <span className="text-amber-300 uppercase tracking-wide">
                  {activeTargetZone.name}
                </span>
              </div>
            ) : phase === 'finished' ? (
              <div className="text-sm sm:text-base font-extrabold text-emerald-300">
                DRILL COMPLETE — GRADE: {getSessionGrade(liveStats.accuracyPct, liveStats.avgReactionMs || 1200)}
              </div>
            ) : (
              <div className="text-sm font-bold text-zinc-300">
                Click &ldquo;Start Shot Drill&rdquo; or tap any goal zone to inspect placement mechanics
              </div>
            )}
          </div>

          {feedback && (
            <span
              className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
                feedback.tone === 'bullseye'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : feedback.tone === 'good'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-rose-500/20 border-rose-400 text-rose-200'
              }`}
            >
              {feedback.text}
            </span>
          )}
        </div>

        {/* Round Timeout Progress Bar */}
        <div className="h-2 w-full rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div
            className={`h-full transition-[width] duration-75 ${
              roundProgressPct > 50
                ? 'bg-emerald-400'
                : roundProgressPct > 25
                ? 'bg-amber-400'
                : 'bg-rose-500'
            }`}
            style={{ width: phase === 'playing' ? `${roundProgressPct}%` : '100%' }}
          />
        </div>

        {/* 3x2 Rocket League Goal Crossbar Frame */}
        <div className="relative rounded-t-2xl border-t-8 border-x-8 border-zinc-200/85 bg-gradient-to-b from-sky-950/35 via-zinc-900/80 to-emerald-950/30 p-3 sm:p-4 shadow-inner">
          {/* Subtle Net Grid Overlay */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {GOAL_ZONES.map((zone) => {
              const isTarget = phase === 'playing' && targetZoneId === zone.id;
              const isTipSelected = phase !== 'playing' && selectedTipZoneId === zone.id;
              return (
                <div
                  key={zone.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleZoneClick(zone.id, false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleZoneClick(zone.id, false);
                    }
                  }}
                  className={`relative h-32 sm:h-40 rounded-xl border-2 border-dashed transition-all select-none cursor-pointer flex flex-col items-center justify-center p-2 ${
                    isTarget
                      ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                      : isTipSelected
                      ? 'border-sky-400 bg-sky-500/10'
                      : 'border-zinc-700/70 bg-zinc-950/45 hover:border-zinc-500'
                  }`}
                >
                  <span
                    className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider text-center ${
                      isTarget ? 'text-amber-200' : 'text-zinc-400'
                    }`}
                  >
                    {zone.shortName}
                  </span>

                  {/* Active Clickable Ball / Bullseye Target */}
                  {isTarget && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleZoneClick(zone.id, true);
                      }}
                      style={{
                        left: `${targetOffset.xPct}%`,
                        top: `${targetOffset.yPct}%`,
                        width: `${config.targetSizePx}px`,
                        height: `${config.targetSizePx}px`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 border-4 border-white shadow-xl shadow-amber-500/40 flex items-center justify-center animate-pulse cursor-crosshair"
                      title="Direct Bullseye (+150 base)"
                    >
                      <Crosshair className="w-5 h-5 text-zinc-950" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {/* Goal Line Grass Strip */}
          <div className="mt-3 h-2 w-full rounded-full bg-gradient-to-r from-emerald-500/60 via-white/80 to-emerald-500/60" />
        </div>

        {/* Finished Drill Report Card */}
        {phase === 'finished' && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <div className="text-zinc-400">Hits / Total Rounds</div>
              <div className="text-lg font-extrabold text-white">
                {liveStats.hitsCount} / {config.rounds}{' '}
                <span className="text-xs text-amber-300">({liveStats.bullseyes} bullseyes)</span>
              </div>
            </div>
            <div>
              <div className="text-zinc-400">Shot Accuracy</div>
              <div className="text-lg font-extrabold text-emerald-300">
                {liveStats.accuracyPct}%
              </div>
            </div>
            <div>
              <div className="text-zinc-400">Avg / Fastest Reaction</div>
              <div className="text-lg font-extrabold text-sky-300">
                {liveStats.avgReactionMs} ms{' '}
                <span className="text-xs text-zinc-400">({liveStats.fastestMs} ms)</span>
              </div>
            </div>
            <div>
              <div className="text-zinc-400">Best Streak</div>
              <div className="text-lg font-extrabold text-violet-300">
                {bestStreak} in a row
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Placement Tips Per Zone */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/65 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">
              Rocket League Shot Placement Tips by Goal Zone
            </h3>
          </div>
          <span className="text-xs text-zinc-400">Select a zone to view shooting mechanics</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {GOAL_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setSelectedTipZoneId(z.id)}
              className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                selectedTipZoneId === z.id
                  ? 'bg-sky-600/20 border-sky-500 text-white'
                  : 'bg-zinc-950/75 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {z.name}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-sky-300 uppercase tracking-wider">When To Shoot Here</div>
            <p className="text-zinc-300 leading-relaxed">{selectedTipZone.whenToShoot}</p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-amber-300 uppercase tracking-wider">Car &amp; Flip Mechanics</div>
            <p className="text-zinc-300 leading-relaxed">{selectedTipZone.carTip}</p>
          </div>
          <div className="space-y-1">
            <div className="font-bold text-emerald-300 uppercase tracking-wider">Why It Beats Keepers</div>
            <p className="text-zinc-300 leading-relaxed">{selectedTipZone.defenderRead}</p>
          </div>
        </div>
      </section>

      {/* Recent Session History */}
      {sessionHistory.length > 0 && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Trophy className="w-4 h-4 text-emerald-400" />
            Recent Drill Sessions
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {sessionHistory.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-white">
                    {DIFFICULTIES[s.difficulty].label} · {s.score} pts
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {s.accuracyPct}% acc · {s.avgReactionMs} ms avg · {s.bestStreak} streak
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold text-[11px]">
                  {s.grade}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
