/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  LockOpen,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  VALORANT_AP_BAND_ESTIMATES,
  VALORANT_AP_PER_LEVEL,
  VALORANT_AP_UNLOCK_NOTES,
  VALORANT_COMPETITIVE_UNLOCK_LEVEL,
  VALORANT_TOTAL_AP_LEVEL_1_TO_20,
  ValorantApPaceMode,
  calculateValorantAccountAp,
} from '../../data/valorantRankProgressionData';

interface ApPreset {
  id: string;
  label: string;
  level: number;
  apProgress: number;
  targetLevel: number;
  paceMode: ValorantApPaceMode;
  paceValue: number;
}

const AP_QUICK_PRESETS: ApPreset[] = [
  {
    id: 'lv17-2k-day',
    label: 'Lv 17 @ 2,000 AP (4,000 AP/day → 4 days)',
    level: 17,
    apProgress: 2000,
    targetLevel: 20,
    paceMode: 'per_day',
    paceValue: 4000,
  },
  {
    id: 'fresh-lv1',
    label: 'Fresh Account: Lv 1 @ 0 AP (95,000 AP to Lv 20)',
    level: 1,
    apProgress: 0,
    targetLevel: 20,
    paceMode: 'per_day',
    paceValue: 5000,
  },
  {
    id: 'lv12-per-game',
    label: 'Lv 12 @ 1,500 AP (1,050 AP/game)',
    level: 12,
    apProgress: 1500,
    targetLevel: 20,
    paceMode: 'per_game',
    paceValue: 1050,
  },
];

export default function ValorantAccountLevelCalculator() {
  const [levelInput, setLevelInput] = useState<string>('17');
  const [apProgressInput, setApProgressInput] = useState<string>('2000');
  const [targetLevelInput, setTargetLevelInput] = useState<string>('20');
  const [paceMode, setPaceMode] = useState<ValorantApPaceMode>('per_day');
  const [paceValueInput, setPaceValueInput] = useState<string>('4000');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedLevel = useMemo(() => {
    const val = parseInt(levelInput, 10);
    if (!Number.isFinite(val) || val < 1) return 1;
    return Math.min(1000, val);
  }, [levelInput]);

  const parsedApProgress = useMemo(() => {
    const val = parseInt(apProgressInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(VALORANT_AP_PER_LEVEL - 1, val);
  }, [apProgressInput]);

  const parsedTargetLevel = useMemo(() => {
    const val = parseInt(targetLevelInput, 10);
    if (!Number.isFinite(val) || val < VALORANT_COMPETITIVE_UNLOCK_LEVEL) {
      return VALORANT_COMPETITIVE_UNLOCK_LEVEL;
    }
    return Math.min(1000, val);
  }, [targetLevelInput]);

  const parsedPaceValue = useMemo(() => {
    const val = parseInt(paceValueInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(200000, val);
  }, [paceValueInput]);

  const result = useMemo(
    () =>
      calculateValorantAccountAp({
        currentLevel: parsedLevel,
        currentApProgress: parsedApProgress,
        targetLevel: parsedTargetLevel,
        paceMode,
        apPerPaceUnit: parsedPaceValue,
      }),
    [parsedLevel, parsedApProgress, parsedTargetLevel, paceMode, parsedPaceValue]
  );

  const applyPreset = (preset: ApPreset) => {
    setLevelInput(String(preset.level));
    setApProgressInput(String(preset.apProgress));
    setTargetLevelInput(String(preset.targetLevel));
    setPaceMode(preset.paceMode);
    setPaceValueInput(String(preset.paceValue));
  };

  const handleReset = () => {
    applyPreset(AP_QUICK_PRESETS[0]);
  };

  const handleModeSwitch = (next: ValorantApPaceMode) => {
    setPaceMode(next);
    if (next === 'per_day' && parsedPaceValue < 2000) {
      setPaceValueInput('4000');
    } else if (next === 'per_game' && parsedPaceValue > 2500) {
      setPaceValueInput(String(result.currentBand.sample30MinWinTotalAp));
    }
  };

  const handleCopy = async () => {
    const unitLabel = paceMode === 'per_day' ? 'days' : 'games';
    const paceSuffix = paceMode === 'per_day' ? 'AP/day' : 'AP/game';
    const lines = [
      `Valorant Account Level Planner: Lv ${result.currentLevel} (${result.currentApProgress.toLocaleString()} / 5,000 AP) → Lv ${result.targetLevel}`,
      `AP Remaining to Level 20 (Competitive): ${result.apRemainingToLevel20.toLocaleString()} AP`,
      result.targetLevel > 20
        ? `AP Remaining to Level ${result.targetLevel}: ${result.apRemainingToTarget.toLocaleString()} AP`
        : '',
      `Pace: ${parsedPaceValue.toLocaleString()} ${paceSuffix} → ${
        result.apRemainingToTarget === 0
          ? 'Target already reached'
          : result.paceUnitsNeededToTarget !== null
          ? `${result.paceUnitsNeededToTarget.toLocaleString()} ${unitLabel}`
          : 'Enter pace > 0'
      }`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const unitSingular = paceMode === 'per_day' ? 'Day' : 'Game';
  const unitPlural = paceMode === 'per_day' ? 'Days' : 'Games';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>Flat 5,000 AP / Level · 95,000 AP (Level 1 → 20) · Competitive Unlock</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant Account Level (AP) Calculator — Road to Level 20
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

      {/* Quick Presets */}
      <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
        <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Road-to-Competitive Scenarios</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {AP_QUICK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs & Pace Controls */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="val-ap-level"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Current Account Level
            </label>
            <input
              id="val-ap-level"
              type="number"
              min={1}
              max={1000}
              step={1}
              value={levelInput}
              onChange={(e) => setLevelInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="val-ap-progress"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Current AP Progress (out of 5,000)
            </label>
            <input
              id="val-ap-progress"
              type="number"
              min={0}
              max={4999}
              step={50}
              value={apProgressInput}
              onChange={(e) => setApProgressInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="val-ap-target"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Target Account Level (Default: 20)
            </label>
            <input
              id="val-ap-target"
              type="number"
              min={20}
              max={1000}
              step={1}
              value={targetLevelInput}
              onChange={(e) => setTargetLevelInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {/* Pace Mode Selector + User Input */}
        <div className="pt-3 border-t border-[var(--border)]/60 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] w-fit">
              <button
                type="button"
                onClick={() => handleModeSwitch('per_day')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  paceMode === 'per_day'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                AP per Day
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('per_game')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  paceMode === 'per_game'
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                AP per Game
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {[20, 50, 100].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setTargetLevelInput(String(lvl))}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    parsedTargetLevel === lvl
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  Goal: Lv {lvl}
                  {lvl === 20 ? ' (Ranked)' : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label
                htmlFor="val-ap-pace"
                className="text-xs font-semibold text-[var(--text)]"
              >
                Average AP Earned per {unitSingular} (User-Entered)
              </label>
              <span className="text-[11px] text-[var(--muted)]">
                Optional: click a community-measured band preset below to prefill
              </span>
            </div>

            <input
              id="val-ap-pace"
              type="number"
              min={1}
              max={200000}
              step={50}
              value={paceValueInput}
              onChange={(e) => setPaceValueInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />

            {/* Labelled Community-Measured Presets */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                Community-Measured Band Presets (VALORANT Wiki Estimates):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VALORANT_AP_BAND_ESTIMATES.map((band) => {
                  const presetVal =
                    paceMode === 'per_day'
                      ? band.sampleFirstWinSessionAp
                      : band.sample30MinWinTotalAp;
                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => setPaceValueInput(String(presetVal))}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                    >
                      {band.levelRangeLabel}:{' '}
                      {paceMode === 'per_day'
                        ? `First Win + 30m Win ≈ ${presetVal.toLocaleString()} AP/day`
                        : `30m Win ≈ ${presetVal.toLocaleString()} AP/game`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            {result.apRemainingToTarget === 0
              ? `Level ${result.targetLevel} Status`
              : `Estimated ${unitPlural} to Lv ${result.targetLevel}`}
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.apRemainingToTarget === 0
              ? 'Unlocked'
              : result.paceUnitsNeededToTarget !== null
              ? `${result.paceUnitsNeededToTarget.toLocaleString()} ${
                  result.paceUnitsNeededToTarget === 1 ? unitSingular.toLowerCase() : unitPlural.toLowerCase()
                }`
              : '—'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            At {parsedPaceValue.toLocaleString()} AP/{unitSingular.toLowerCase()}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            {result.targetLevel === 20
              ? 'AP Remaining to Level 20'
              : `AP Remaining to Lv ${result.targetLevel}`}
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.apRemainingToTarget.toLocaleString()} AP
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.targetLevel > 20
              ? `${result.apRemainingToLevel20.toLocaleString()} AP to Lv 20`
              : `${result.levelsRemainingTo20} full levels left + remainder`}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Road to Level 20 Progress
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.progressPctToLevel20.toFixed(1)}%
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {Math.min(result.totalCumulativeApEarned, VALORANT_TOTAL_AP_LEVEL_1_TO_20).toLocaleString()} /{' '}
            {VALORANT_TOTAL_AP_LEVEL_1_TO_20.toLocaleString()} AP
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Active Band (Est.)
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.currentBand.levelRangeLabel}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            ~{result.currentBand.apPerMatchMinute} AP/min · First Win{' '}
            {result.currentBand.firstWinOfDayAp.toLocaleString()} AP
          </div>
        </div>
      </div>

      {/* Visual Progress Bar toward Level 20 */}
      <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--text)] flex items-center gap-1.5">
            <LockOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>
              {result.competitiveAlreadyUnlocked
                ? 'Competitive Mode Unlocked (Account Level 20+)'
                : 'Account Level 20 Competitive Unlock Progress'}
            </span>
          </span>
          <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
            {result.apRemainingToLevel20 === 0
              ? '0 AP remaining'
              : `${result.apRemainingToLevel20.toLocaleString()} AP remaining`}
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
          <div
            className="h-full bg-[var(--primary)] transition-all duration-300"
            style={{ width: `${Math.max(2, result.progressPctToLevel20)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted)] tabular-nums">
          <span>Level 1 (0 AP)</span>
          <span>5,000 AP per level</span>
          <span>Level 20 (95,000 AP total)</span>
        </div>
      </div>

      {/* §3 Community-Measured Level-Band Table + Competitive Unlock Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text)]">
              AP Earning Rates by Account Level Band
            </h3>
            <p className="text-[11px] text-[var(--accent)] font-semibold">
              Community-measured estimates (VALORANT Wiki) — not Riot-published official rates
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-2 pr-2 font-semibold">Level Band</th>
                  <th className="py-2 px-2 font-semibold text-right">AP / Match Min</th>
                  <th className="py-2 px-2 font-semibold text-right">AP / Win</th>
                  <th className="py-2 pl-2 font-semibold text-right">First-Win-of-Day AP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {VALORANT_AP_BAND_ESTIMATES.map((band) => {
                  const isActive = band.id === result.currentBand.id;
                  return (
                    <tr
                      key={band.id}
                      className={isActive ? 'bg-[var(--primary)]/10 font-bold' : ''}
                    >
                      <td className="py-2 pr-2 font-mono text-[var(--text)]">
                        {band.levelRangeLabel}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-[var(--text-soft)] tabular-nums">
                        {band.apPerMatchMinute}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-[var(--text)] tabular-nums">
                        {band.apPerWin}
                      </td>
                      <td className="py-2 pl-2 text-right font-mono text-[var(--accent)] tabular-nums">
                        {band.firstWinOfDayAp.toLocaleString()} AP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
            <span>
              Riot does not publish per-minute AP multipliers; table figures above are
              community-measured estimates. Every account level strictly equals a flat{' '}
              <span className="font-mono font-semibold text-[var(--text)]">5,000 AP</span>.
            </span>
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
            <span>Competitive Unlock &amp; Account Level Rules</span>
          </h3>
          <ul className="space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
            {VALORANT_AP_UNLOCK_NOTES.map((note) => (
              <li key={note} className="flex items-start gap-2">
                <span className="text-[var(--accent)] font-mono mt-0.5">•</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
