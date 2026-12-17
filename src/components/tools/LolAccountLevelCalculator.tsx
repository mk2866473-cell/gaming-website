/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  LOL_ACCOUNT_UNLOCK_RULES,
  LOL_ACCOUNT_XP_AT_LEVEL_29,
  LOL_ACCOUNT_XP_PRESETS,
  LOL_ACCOUNT_XP_TOTAL_TO_30,
  LOL_XP_EARN_RATE_BANDS,
  calculateLolAccountXp,
} from '../../data/lolProgressionData';

export default function LolAccountLevelCalculator() {
  const [currentLevelInput, setCurrentLevelInput] = useState<string>('1');
  const [xpEarnedInput, setXpEarnedInput] = useState<string>('0');
  const [avgXpPerGameInput, setAvgXpPerGameInput] = useState<string>('185.5');
  const [gameLengthInput, setGameLengthInput] = useState<string>('30');

  const [checkLevel30, setCheckLevel30] = useState<boolean>(false);
  const [check20Champs, setCheck20Champs] = useState<boolean>(false);
  const [check10Games, setCheck10Games] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedLevel = useMemo(() => {
    const val = parseInt(currentLevelInput, 10);
    return Number.isFinite(val) && val >= 1 ? Math.min(30, val) : 1;
  }, [currentLevelInput]);

  const parsedXpEarned = useMemo(() => {
    if (xpEarnedInput.trim() === '') return 0;
    const val = parseInt(xpEarnedInput, 10);
    return Number.isFinite(val) && val >= 0
      ? Math.min(LOL_ACCOUNT_XP_TOTAL_TO_30, val)
      : 0;
  }, [xpEarnedInput]);

  const parsedAvgXp = useMemo(() => {
    const val = parseFloat(avgXpPerGameInput);
    return Number.isFinite(val) && val > 0 ? Math.min(5000, val) : 185.5;
  }, [avgXpPerGameInput]);

  const parsedGameLength = useMemo(() => {
    const val = parseFloat(gameLengthInput);
    return Number.isFinite(val) && val >= 1 ? Math.min(120, val) : 30;
  }, [gameLengthInput]);

  const result = useMemo(
    () =>
      calculateLolAccountXp({
        currentLevel: parsedLevel,
        xpAlreadyEarned: parsedXpEarned,
        avgXpPerGame: parsedAvgXp,
        avgGameLengthMin: parsedGameLength,
      }),
    [parsedLevel, parsedXpEarned, parsedAvgXp, parsedGameLength]
  );

  const handleSelectAnchor = (level: number, xpEarned: number) => {
    setCurrentLevelInput(String(level));
    setXpEarnedInput(String(xpEarned));
  };

  const handleSelectPreset = (xpPerGame: number, gameLengthMin: number) => {
    setAvgXpPerGameInput(String(xpPerGame));
    setGameLengthInput(String(gameLengthMin));
  };

  const handleReset = () => {
    setCurrentLevelInput('1');
    setXpEarnedInput('0');
    setAvgXpPerGameInput('185.5');
    setGameLengthInput('30');
    setCheckLevel30(false);
    setCheck20Champs(false);
    setCheck10Games(false);
  };

  const handleCopy = async () => {
    const lines = [
      `League of Legends Road to Level 30 (Total XP: ${LOL_ACCOUNT_XP_TOTAL_TO_30.toLocaleString()})`,
      `Current Level: ${result.currentLevel} (${result.xpAlreadyEarned.toLocaleString()} XP earned)`,
      `XP Remaining: ${result.xpRemaining.toLocaleString()} XP`,
      `Pace: ${result.avgXpPerGame} XP/game (${result.avgGameLengthMin} min/game)`,
      `Games Needed: ${result.gamesNeeded.toLocaleString()} games (~${result.estimatedHours} hours)`,
      'Ranked Unlock: Level 30 + 20 owned champions (rotation excluded) + 10 Swiftplay/Normal Draft games on Summoner’s Rift.',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const completedChecklistCount =
    (checkLevel30 ? 1 : 0) + (check20Champs ? 1 : 0) + (check10Games ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Header & Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>Total XP to Level 30: 39,936 XP · Road to Ranked (§9)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Account Level XP Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Result</span>
              </>
            )}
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

      {/* Inputs & Presets */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="lol-xp-lvl" className="block text-[11px] text-[var(--muted)] mb-1">
              Current Account Level (1–30)
            </label>
            <input
              id="lol-xp-lvl"
              type="number"
              min={1}
              max={30}
              value={currentLevelInput}
              onChange={(e) => setCurrentLevelInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-xp-cur" className="block text-[11px] text-[var(--muted)] mb-1">
              XP Already Earned (Optional, 0–39,936)
            </label>
            <input
              id="lol-xp-cur"
              type="number"
              min={0}
              max={LOL_ACCOUNT_XP_TOTAL_TO_30}
              step={100}
              value={xpEarnedInput}
              onChange={(e) => setXpEarnedInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-xp-pergame" className="block text-[11px] text-[var(--muted)] mb-1">
              Average XP per Game (User-Entered)
            </label>
            <input
              id="lol-xp-pergame"
              type="number"
              min={1}
              max={5000}
              step="0.5"
              value={avgXpPerGameInput}
              onChange={(e) => setAvgXpPerGameInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-xp-len" className="block text-[11px] text-[var(--muted)] mb-1">
              Avg Game Length (min)
            </label>
            <input
              id="lol-xp-len"
              type="number"
              min={1}
              max={120}
              value={gameLengthInput}
              onChange={(e) => setGameLengthInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {/* §9 Verified Riot XP Presets */}
        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Riot Verified Average XP Presets (§9)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LOL_ACCOUNT_XP_PRESETS.map((preset) => {
              const isActive = Math.abs(parsedAvgXp - preset.xpPerGame) < 0.01;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.xpPerGame, preset.gameLengthMin)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* §9 Verified Level Anchors */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[var(--muted)] mr-1">Verified XP Anchors:</span>
          <button
            type="button"
            onClick={() => handleSelectAnchor(1, 0)}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Lv 1 (0 XP)
          </button>
          <button
            type="button"
            onClick={() => handleSelectAnchor(22, Math.round(LOL_ACCOUNT_XP_TOTAL_TO_30 / 2))}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            ~Lv 22 Halfway (~19,968 XP)
          </button>
          <button
            type="button"
            onClick={() => handleSelectAnchor(29, LOL_ACCOUNT_XP_AT_LEVEL_29)}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Lv 29 (2,688 XP to Lv 30)
          </button>
        </div>
      </div>

      {/* Under-7-Minute Warning */}
      {result.shortMatchWarning && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-[var(--text-soft)]">
            <strong className="text-amber-300 block mb-0.5">
              Minimum 7-Minute Match Rule (§9)
            </strong>
            {LOL_ACCOUNT_UNLOCK_RULES.minimumMatchRule}
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Games to Level 30
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.gamesNeeded.toLocaleString()} Games
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            ceil({result.xpRemaining.toLocaleString()} / {result.avgXpPerGame})
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            XP Remaining
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.xpRemaining.toLocaleString()} XP
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.progressPct}% of {LOL_ACCOUNT_XP_TOTAL_TO_30.toLocaleString()} total
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Estimated Play Time
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.estimatedHours.toLocaleString()} hrs
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.estimatedMinutes.toLocaleString()} min ({result.avgGameLengthMin}m/game)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Level {result.currentLevel} Earn Rate (Co-op vs AI)
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {result.earnRateBand.earnRatePct}% XP Rate
          </div>
          <div className="text-xs text-[var(--muted)]">
            {result.earnRateBand.levels} (Co-op vs AI only)
          </div>
        </div>
      </div>

      {/* Road to Ranked Checklist & §9 Earn-Rate Bands */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />
              <span>Ranked Unlock Checklist (§9)</span>
            </h3>
            <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
              {completedChecklistCount} / 3 complete
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={checkLevel30}
                onChange={(e) => setCheckLevel30(e.target.checked)}
                className="mt-0.5 accent-[var(--primary)]"
              />
              <div>
                <div className="font-bold text-[var(--text)]">
                  1. Reach Account Level 30
                </div>
                <div className="text-[var(--muted)]">
                  39,936 total XP (Level 30 alone requires 2,688 XP).
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={check20Champs}
                onChange={(e) => setCheck20Champs(e.target.checked)}
                className="mt-0.5 accent-[var(--primary)]"
              />
              <div>
                <div className="font-bold text-[var(--text)]">
                  2. Own 20 Champions
                </div>
                <div className="text-[var(--muted)]">
                  Free champion rotation does NOT count toward Ranked eligibility.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={check10Games}
                onChange={(e) => setCheck10Games(e.target.checked)}
                className="mt-0.5 accent-[var(--primary)]"
              />
              <div>
                <div className="font-bold text-[var(--text)]">
                  3. Play 10 Swiftplay or Normal Draft Games
                </div>
                <div className="text-[var(--muted)]">
                  Must be completed on Summoner’s Rift.
                </div>
              </div>
            </label>
          </div>

          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-xs text-[var(--text-soft)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[var(--text)]">Draft Pick Unlock:</strong>{' '}
              {LOL_ACCOUNT_UNLOCK_RULES.draftPickNote}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Co-op vs AI XP Earn-Rate Bands &amp; Match Eligibility (§9)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              100% / 90% / 80% earn-rate bands apply to Co-op vs AI only (PvP is 100% across all levels). {LOL_ACCOUNT_UNLOCK_RULES.halfwayAnchorNote}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                  <th className="py-2 px-4 font-semibold">Account Level Band (Co-op vs AI only)</th>
                  <th className="py-2 px-4 font-semibold text-right">Earn Rate</th>
                  <th className="py-2 px-4 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {LOL_XP_EARN_RATE_BANDS.map((band) => {
                  const isCurrent = band.levels === result.earnRateBand.levels;
                  return (
                    <tr
                      key={band.levels}
                      className={
                        isCurrent
                          ? 'bg-[var(--surface-raised)] text-[var(--text)] font-semibold'
                          : 'text-[var(--text)]'
                      }
                    >
                      <td className="py-2.5 px-4 font-mono">{band.levels}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                        {band.earnRatePct}%
                      </td>
                      <td className="py-2.5 px-4 text-[var(--muted)]">{band.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-[var(--border)] text-xs text-[var(--text-soft)] space-y-1">
            <div>
              <strong className="text-[var(--text)]">Riot Benchmarks:</strong> ~204 XP per 30-min win, ~167 XP per 30-min loss → ~216 games (~108 hours) at a 50% win rate.
            </div>
            <div className="text-[11px] text-[var(--muted)]">
              {LOL_ACCOUNT_UNLOCK_RULES.minimumMatchRule}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
