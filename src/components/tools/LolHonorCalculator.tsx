/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Check,
  Clock,
  Copy,
  HeartHandshake,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  LOL_HONOR_CONSTANTS,
  LolHonorLevel,
  calculateLolHonorProgress,
} from '../../data/lolHonorDodgeData';

export default function LolHonorCalculator() {
  const [honorLevel, setHonorLevel] = useState<LolHonorLevel>(3);
  const [pointsAlreadyEarnedInput, setPointsAlreadyEarnedInput] = useState<string>('0');
  const [avgGameLengthInput, setAvgGameLengthInput] = useState<string>('30');
  const [targetObjectives, setTargetObjectives] = useState<1 | 2>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      calculateLolHonorProgress({
        honorLevel,
        pointsAlreadyEarned: parseInt(pointsAlreadyEarnedInput, 10) || 0,
        avgGameLengthMin: parseInt(avgGameLengthInput, 10) || 30,
        targetObjectives,
      }),
    [honorLevel, pointsAlreadyEarnedInput, avgGameLengthInput, targetObjectives]
  );

  const handleReset = () => {
    setHonorLevel(3);
    setPointsAlreadyEarnedInput('0');
    setAvgGameLengthInput('30');
    setTargetObjectives(1);
  };

  const handleCopy = async () => {
    const summary = result.isPaused
      ? `LoL Honor Level ${result.honorLevel} Chest Timer: Progress paused (0 pts/min). ${result.pausedNotice}`
      : `LoL Honor Level ${result.honorLevel} Chest Timer: ${result.selectedTargetHours} hrs (${result.selectedTargetMinutes} min · ~${result.selectedTargetGames} games @ ${result.avgGameLengthMin}m) to reach ${result.targetObjectives === 1 ? 'Next Chest' : 'Both Chests'} (${result.targetPointsRemaining} pts remaining @ ${result.ptsPerMin} pts/min).`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 shrink-0" />
            <span>Patch 25.04 Rebuilt Honor System · 2 Chests per Act · 1,200 Pts / Objective</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Honor Chest Timer Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Primary Input Panel */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-5">
        {/* Honor Level Selector */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[var(--text)]">
              Your Current Honor Level
            </label>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              {result.honorLevel >= 3
                ? `${result.ptsPerMin} pt${result.ptsPerMin > 1 ? 's' : ''}/min played`
                : '0 pts/min (progress paused)'}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {([1, 2, 3, 4, 5] as LolHonorLevel[]).map((lvl) => {
              const rate = LOL_HONOR_CONSTANTS.pointsPerMinuteByLevel[lvl];
              const isSelected = honorLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setHonorLevel(lvl)}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white shadow-sm'
                      : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)]'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold">Honor {lvl}</span>
                  <span className="text-[10px] sm:text-[11px] font-mono text-[var(--muted)]">
                    {rate > 0 ? `${rate} pt/m` : 'Paused'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Inputs: Points Already Earned + Average Game Minutes + Objectives Target */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--border)]/60">
          <div>
            <label htmlFor="lol-honor-points" className="block text-xs text-[var(--muted)] mb-1">
              Points Already Earned (0–1,200)
            </label>
            <input
              id="lol-honor-points"
              type="number"
              min={0}
              max={1200}
              step={50}
              value={pointsAlreadyEarnedInput}
              onChange={(e) => setPointsAlreadyEarnedInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="mt-1 text-[11px] font-mono text-[var(--muted)] tabular-nums">
              {result.pointsToNextChest} pts left for Next Chest ({result.chestProgressPct}%)
            </div>
          </div>

          <div>
            <label htmlFor="lol-honor-gamelength" className="block text-xs text-[var(--muted)] mb-1">
              Avg Game Length (Minutes)
            </label>
            <input
              id="lol-honor-gamelength"
              type="number"
              min={10}
              max={90}
              value={avgGameLengthInput}
              onChange={(e) => setAvgGameLengthInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
            <div className="mt-1 text-[11px] font-mono text-[var(--muted)]">
              Used to project match count
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">
              Target Objectives
            </label>
            <div className="inline-flex w-full p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] gap-1">
              <button
                type="button"
                onClick={() => setTargetObjectives(1)}
                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  targetObjectives === 1
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                1 Chest (1,200 pts)
              </button>
              <button
                type="button"
                onClick={() => setTargetObjectives(2)}
                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  targetObjectives === 2
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Both Chests (2,400 pts)
              </button>
            </div>
            <div className="mt-1 text-[11px] font-mono text-[var(--muted)] tabular-nums">
              {targetObjectives === 1 ? result.pointsToNextChest : result.pointsToBothChests} pts target
            </div>
          </div>
        </div>
      </div>

      {/* Honor 1–2 Warning Notice (Strictly mandated by §13) */}
      {result.isPaused && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 text-xs space-y-2 text-rose-200">
          <div className="flex items-center gap-2 font-bold text-rose-100 text-sm">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Honor {result.honorLevel} Progress Paused (0 Points / Minute)</span>
          </div>
          <p className="leading-relaxed">{result.pausedNotice}</p>
          <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-rose-300">
            {LOL_HONOR_CONSTANTS.honor1And2Penalties.map((pen) => (
              <li key={pen}>{pen}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Playtime to Next Chest
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.hoursToNextChest !== null ? `${result.hoursToNextChest} hrs` : 'Paused'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.minutesToNextChest !== null
              ? `${result.minutesToNextChest.toLocaleString()} min (${result.pointsToNextChest} pts left)`
              : 'Requires Honor 3+'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Estimated Games to Next Chest
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.gamesToNextChest !== null ? `~${result.gamesToNextChest} games` : 'Paused'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            At {result.avgGameLengthMin} min/game average
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Playtime for Both Chests
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.hoursToBothChests !== null ? `${result.hoursToBothChests} hrs` : 'Paused'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.gamesToBothChests !== null
              ? `~${result.gamesToBothChests} games (${result.pointsToBothChests} total pts)`
              : 'Requires Honor 3+'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-emerald-400">
            Per-Objective Reward
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
            1 Chest + Key
          </div>
          <div className="text-xs text-[var(--muted)]">
            + 50 Battle Pass XP (2 objectives/Act)
          </div>
        </div>
      </div>

      {/* Honor System Reference Table (Honor 1–5 comparison) */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            §13 Honor Level Comparison Table (Patch 25.04 Rebuild)
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            1,200 points per chest objective · Max 2 chests per Act
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2.5 px-4 font-semibold">Honor Level</th>
                <th className="py-2.5 px-4 font-semibold text-right">Points / Min</th>
                <th className="py-2.5 px-4 font-semibold text-right">Time per 1,200 Pt Chest</th>
                <th className="py-2.5 px-4 font-semibold text-right">Time for Both Chests</th>
                <th className="py-2.5 px-4 font-semibold">Special Standing &amp; Extras</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              <tr className={honorLevel === 5 ? 'bg-[var(--primary)]/10 font-bold' : ''}>
                <td className="py-2.5 px-4 text-[var(--text)]">Honor 5</td>
                <td className="py-2.5 px-4 font-mono text-right text-emerald-400 tabular-nums">10 pts/min</td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums">120 min (2.0 hrs)</td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums">240 min (4.0 hrs)</td>
                <td className="py-2.5 px-4 text-[var(--text-soft)]">
                  Three Honors skins, Honor recall, most frequent BXP drops, targeted ally pings
                </td>
              </tr>
              <tr className={honorLevel === 4 ? 'bg-[var(--primary)]/10 font-bold' : ''}>
                <td className="py-2.5 px-4 text-[var(--text)]">Honor 4</td>
                <td className="py-2.5 px-4 font-mono text-right text-[var(--accent)] tabular-nums">2 pts/min</td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums">600 min (10.0 hrs)</td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums">1,200 min (20.0 hrs)</td>
                <td className="py-2.5 px-4 text-[var(--text-soft)]">Full rewards eligible</td>
              </tr>
              <tr className={honorLevel === 3 ? 'bg-[var(--primary)]/10 font-bold' : ''}>
                <td className="py-2.5 px-4 text-[var(--text)]">
                  Honor 3 <span className="text-[10px] text-[var(--primary-light)]">(Starting Level)</span>
                </td>
                <td className="py-2.5 px-4 font-mono text-right text-[var(--text-soft)] tabular-nums">1 pt/min</td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums">1,200 min (20.0 hrs)</td>
                <td className="py-2.5 px-4 font-mono text-right tabular-nums">2,400 min (40.0 hrs)</td>
                <td className="py-2.5 px-4 text-[var(--text-soft)]">
                  Starting baseline; minimum level required for seasonal ranked rewards
                </td>
              </tr>
              <tr className={honorLevel === 2 ? 'bg-rose-950/20 font-bold' : ''}>
                <td className="py-2.5 px-4 text-rose-300">Honor 2</td>
                <td className="py-2.5 px-4 font-mono text-right text-rose-400 tabular-nums">0 pts/min</td>
                <td className="py-2.5 px-4 font-mono text-right text-rose-400 tabular-nums">Paused</td>
                <td className="py-2.5 px-4 font-mono text-right text-rose-400 tabular-nums">Paused</td>
                <td className="py-2.5 px-4 text-rose-300">No all-chat, no ranked rewards, no chest progress</td>
              </tr>
              <tr className={honorLevel === 1 ? 'bg-rose-950/20 font-bold' : ''}>
                <td className="py-2.5 px-4 text-rose-300">Honor 1</td>
                <td className="py-2.5 px-4 font-mono text-right text-rose-400 tabular-nums">0 pts/min</td>
                <td className="py-2.5 px-4 font-mono text-right text-rose-400 tabular-nums">Paused</td>
                <td className="py-2.5 px-4 font-mono text-right text-rose-400 tabular-nums">Paused</td>
                <td className="py-2.5 px-4 text-rose-300">No all-chat, no ranked rewards, no chest progress</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* §13 Labelled System Facts Reference */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>§13 Honor System Rules &amp; Ranked Eligibility (Labelled Reference)</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          {LOL_HONOR_CONSTANTS.systemFacts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className="pt-2 border-t border-[var(--border)]/60 flex items-center gap-2 text-[var(--text)] font-semibold">
          <Award className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Ranked Rewards Requirement: {LOL_HONOR_CONSTANTS.rankedRewardsRule}</span>
        </div>
      </div>
    </div>
  );
}
