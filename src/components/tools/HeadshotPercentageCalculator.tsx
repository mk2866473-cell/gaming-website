/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Crosshair,
  Info,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react';

export interface HeadshotRankBand {
  id: string;
  label: string;
  minPct: number;
  maxPct: number | null;
  rangeText: string;
  badgeClass: string;
}

export const HEADSHOT_RANK_BANDS: HeadshotRankBand[] = [
  {
    id: 'spray',
    label: 'Spray',
    minPct: 0,
    maxPct: 20,
    rangeText: '< 20%',
    badgeClass: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
  },
  {
    id: 'average',
    label: 'Average',
    minPct: 20,
    maxPct: 35,
    rangeText: '20% – 35%',
    badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  },
  {
    id: 'sharp',
    label: 'Sharp',
    minPct: 35,
    maxPct: 50,
    rangeText: '35% – 50%',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  {
    id: 'deadly',
    label: 'Deadly',
    minPct: 50,
    maxPct: 65,
    rangeText: '50% – 65%',
    badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  {
    id: 'aimbot',
    label: 'Aimbot Accusations',
    minPct: 65,
    maxPct: null,
    rangeText: '65%+',
    badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  },
];

export interface HeadshotCalculatorInput {
  totalKills: number;
  headshotKills: number;
  shotsFired: number | null;
  shotsHit: number | null;
}

export interface HeadshotCalculatorResult {
  valid: boolean;
  error?: string;
  errorField?: 'totalKills' | 'headshotKills' | 'relation';
  headshotPct: number;
  headshotsPer100Kills: number;
  bodyKills: number;
  accuracyProvided: boolean;
  accuracyError?: string;
  accuracyErrorField?: 'shotsFired' | 'shotsHit' | 'relation' | 'pair';
  accuracyPct: number | null;
  currentBand: HeadshotRankBand;
  nextBand: HeadshotRankBand | null;
  progressToNextBandPct: number;
  pctPointsToNextBand: number;
  consecutiveHeadshotsForNextBand: number;
  sameSampleHeadshotsDelta: number;
}

export function getHeadshotRankBand(headshotPct: number): HeadshotRankBand {
  if (!Number.isFinite(headshotPct) || headshotPct < 20) {
    return HEADSHOT_RANK_BANDS[0];
  }
  if (headshotPct < 35) return HEADSHOT_RANK_BANDS[1];
  if (headshotPct < 50) return HEADSHOT_RANK_BANDS[2];
  if (headshotPct < 65) return HEADSHOT_RANK_BANDS[3];
  return HEADSHOT_RANK_BANDS[4];
}

export function calculateHeadshotStats(
  input: HeadshotCalculatorInput
): HeadshotCalculatorResult {
  const { totalKills, headshotKills, shotsFired, shotsHit } = input;

  if (!Number.isFinite(totalKills) || totalKills <= 0 || !Number.isInteger(totalKills)) {
    return {
      valid: false,
      error: 'Please enter total kills as a whole number of at least 1.',
      errorField: 'totalKills',
      headshotPct: 0,
      headshotsPer100Kills: 0,
      bodyKills: 0,
      accuracyProvided: false,
      accuracyPct: null,
      currentBand: HEADSHOT_RANK_BANDS[0],
      nextBand: HEADSHOT_RANK_BANDS[1],
      progressToNextBandPct: 0,
      pctPointsToNextBand: 20,
      consecutiveHeadshotsForNextBand: 0,
      sameSampleHeadshotsDelta: 0,
    };
  }

  if (
    !Number.isFinite(headshotKills) ||
    headshotKills < 0 ||
    !Number.isInteger(headshotKills)
  ) {
    return {
      valid: false,
      error: 'Please enter headshot kills as a whole number (0 or more).',
      errorField: 'headshotKills',
      headshotPct: 0,
      headshotsPer100Kills: 0,
      bodyKills: 0,
      accuracyProvided: false,
      accuracyPct: null,
      currentBand: HEADSHOT_RANK_BANDS[0],
      nextBand: HEADSHOT_RANK_BANDS[1],
      progressToNextBandPct: 0,
      pctPointsToNextBand: 20,
      consecutiveHeadshotsForNextBand: 0,
      sameSampleHeadshotsDelta: 0,
    };
  }

  if (headshotKills > totalKills) {
    return {
      valid: false,
      error: `Headshot kills (${headshotKills}) can't exceed total kills (${totalKills}). Headshots must be ≤ kills.`,
      errorField: 'relation',
      headshotPct: 0,
      headshotsPer100Kills: 0,
      bodyKills: 0,
      accuracyProvided: false,
      accuracyPct: null,
      currentBand: HEADSHOT_RANK_BANDS[0],
      nextBand: HEADSHOT_RANK_BANDS[1],
      progressToNextBandPct: 0,
      pctPointsToNextBand: 20,
      consecutiveHeadshotsForNextBand: 0,
      sameSampleHeadshotsDelta: 0,
    };
  }

  const headshotPct = (headshotKills / totalKills) * 100;
  const headshotsPer100Kills = headshotPct;
  const bodyKills = totalKills - headshotKills;
  const currentBand = getHeadshotRankBand(headshotPct);
  const currentIdx = HEADSHOT_RANK_BANDS.findIndex((b) => b.id === currentBand.id);
  const nextBand =
    currentIdx >= 0 && currentIdx < HEADSHOT_RANK_BANDS.length - 1
      ? HEADSHOT_RANK_BANDS[currentIdx + 1]
      : null;

  let progressToNextBandPct = 100;
  let pctPointsToNextBand = 0;
  let consecutiveHeadshotsForNextBand = 0;
  let sameSampleHeadshotsDelta = 0;

  if (nextBand) {
    const bandSpan = Math.max(1, nextBand.minPct - currentBand.minPct);
    progressToNextBandPct = Math.min(
      100,
      Math.max(0, ((headshotPct - currentBand.minPct) / bandSpan) * 100)
    );
    pctPointsToNextBand = Math.max(0, nextBand.minPct - headshotPct);

    const p = nextBand.minPct / 100;
    // Solving (H + x) / (K + x) >= p  =>  x >= (p*K - H) / (1 - p)
    const rawConsecutive = (p * totalKills - headshotKills - 1e-9) / (1 - p);
    consecutiveHeadshotsForNextBand = Math.max(1, Math.ceil(rawConsecutive));

    const rawSameSample = Math.ceil(p * totalKills - 1e-9) - headshotKills;
    sameSampleHeadshotsDelta = Math.max(1, rawSameSample);
  }

  let accuracyProvided = false;
  let accuracyError: string | undefined;
  let accuracyErrorField: HeadshotCalculatorResult['accuracyErrorField'];
  let accuracyPct: number | null = null;

  const hasFired = shotsFired !== null;
  const hasHit = shotsHit !== null;

  if (hasFired || hasHit) {
    if (!hasFired || !hasHit) {
      accuracyError =
        'Enter both Shots Fired and Shots Hit to compute accuracy %, or leave both blank.';
      accuracyErrorField = 'pair';
    } else if (!Number.isFinite(shotsFired) || shotsFired <= 0 || !Number.isInteger(shotsFired)) {
      accuracyError = 'Shots fired must be a whole number greater than 0.';
      accuracyErrorField = 'shotsFired';
    } else if (!Number.isFinite(shotsHit) || shotsHit < 0 || !Number.isInteger(shotsHit)) {
      accuracyError = 'Shots hit must be a whole number (0 or more).';
      accuracyErrorField = 'shotsHit';
    } else if (shotsHit > shotsFired) {
      accuracyError = `Shots hit (${shotsHit}) can't exceed shots fired (${shotsFired}). Hits must be ≤ fired.`;
      accuracyErrorField = 'relation';
    } else {
      accuracyProvided = true;
      accuracyPct = (shotsHit / shotsFired) * 100;
    }
  }

  return {
    valid: true,
    headshotPct,
    headshotsPer100Kills,
    bodyKills,
    accuracyProvided,
    accuracyError,
    accuracyErrorField,
    accuracyPct,
    currentBand,
    nextBand,
    progressToNextBandPct,
    pctPointsToNextBand,
    consecutiveHeadshotsForNextBand,
    sameSampleHeadshotsDelta,
  };
}

function parseRequiredInt(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function parseOptionalInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatPct(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—';
  return `${value.toFixed(decimals)}%`;
}

export default function HeadshotPercentageCalculator() {
  const [totalKillsText, setTotalKillsText] = useState<string>('250');
  const [headshotKillsText, setHeadshotKillsText] = useState<string>('100');
  const [shotsFiredText, setShotsFiredText] = useState<string>('');
  const [shotsHitText, setShotsHitText] = useState<string>('');

  const totalKills = parseRequiredInt(totalKillsText);
  const headshotKills = parseRequiredInt(headshotKillsText);
  const shotsFired = parseOptionalInt(shotsFiredText);
  const shotsHit = parseOptionalInt(shotsHitText);

  const result = useMemo(
    () =>
      calculateHeadshotStats({
        totalKills,
        headshotKills,
        shotsFired,
        shotsHit,
      }),
    [totalKills, headshotKills, shotsFired, shotsHit]
  );

  const handleReset = () => {
    setTotalKillsText('250');
    setHeadshotKillsText('100');
    setShotsFiredText('');
    setShotsHitText('');
  };

  const hasKillInputError = !result.valid;
  const hasAccuracyInputError = Boolean(result.accuracyError);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Target className="w-5 h-5 text-[var(--primary-light)]" />
                Match / Career Stats
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Enter kills and headshots; shot accuracy fields are optional.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {/* Total Kills */}
              <div>
                <label
                  htmlFor="hs-total-kills"
                  className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
                >
                  Total Kills
                </label>
                <input
                  id="hs-total-kills"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={totalKillsText}
                  onChange={(e) => setTotalKillsText(e.target.value)}
                  aria-invalid={
                    hasKillInputError &&
                    (result.errorField === 'totalKills' || result.errorField === 'relation')
                  }
                  className={`field w-full min-h-[44px] ${
                    hasKillInputError &&
                    (result.errorField === 'totalKills' || result.errorField === 'relation')
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : ''
                  }`}
                />
              </div>

              {/* Headshot Kills */}
              <div>
                <label
                  htmlFor="hs-headshot-kills"
                  className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
                >
                  Headshot Kills
                </label>
                <input
                  id="hs-headshot-kills"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={Number.isFinite(totalKills) && totalKills >= 0 ? totalKills : undefined}
                  step={1}
                  value={headshotKillsText}
                  onChange={(e) => setHeadshotKillsText(e.target.value)}
                  aria-invalid={
                    hasKillInputError &&
                    (result.errorField === 'headshotKills' || result.errorField === 'relation')
                  }
                  className={`field w-full min-h-[44px] ${
                    hasKillInputError &&
                    (result.errorField === 'headshotKills' || result.errorField === 'relation')
                      ? 'border-rose-500/70 focus:border-rose-400'
                      : ''
                  }`}
                />
              </div>
            </div>

            {!result.valid && result.error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{result.error}</span>
              </div>
            )}
          </div>

          {/* Optional Accuracy Section */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text)]">
                Shot Accuracy (Optional)
              </span>
              {(shotsFiredText !== '' || shotsHitText !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setShotsFiredText('');
                    setShotsHitText('');
                  }}
                  className="text-xs text-[var(--muted)] hover:text-[var(--text)] underline py-1 px-1.5"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="hs-shots-fired"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Shots Fired
                </label>
                <input
                  id="hs-shots-fired"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  placeholder="Optional"
                  value={shotsFiredText}
                  onChange={(e) => setShotsFiredText(e.target.value)}
                  aria-invalid={
                    hasAccuracyInputError &&
                    (result.accuracyErrorField === 'shotsFired' ||
                      result.accuracyErrorField === 'relation' ||
                      result.accuracyErrorField === 'pair')
                  }
                  className={`field w-full min-h-[44px] text-sm ${
                    hasAccuracyInputError &&
                    (result.accuracyErrorField === 'shotsFired' ||
                      result.accuracyErrorField === 'relation')
                      ? 'border-amber-500/70 focus:border-amber-400'
                      : ''
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="hs-shots-hit"
                  className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                >
                  Shots Hit
                </label>
                <input
                  id="hs-shots-hit"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="Optional"
                  value={shotsHitText}
                  onChange={(e) => setShotsHitText(e.target.value)}
                  aria-invalid={
                    hasAccuracyInputError &&
                    (result.accuracyErrorField === 'shotsHit' ||
                      result.accuracyErrorField === 'relation' ||
                      result.accuracyErrorField === 'pair')
                  }
                  className={`field w-full min-h-[44px] text-sm ${
                    hasAccuracyInputError &&
                    (result.accuracyErrorField === 'shotsHit' ||
                      result.accuracyErrorField === 'relation')
                      ? 'border-amber-500/70 focus:border-amber-400'
                      : ''
                  }`}
                />
              </div>
            </div>

            {result.accuracyError && (
              <div
                role="alert"
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 flex items-start gap-2"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-300" />
                <span>{result.accuracyError}</span>
              </div>
            )}
          </div>

          {/* Quick Match Presets */}
          <div>
            <span className="block text-xs font-medium text-[var(--muted)] mb-2">
              Quick Example Stats
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
              {[
                { label: '250K / 100HS (40%)', k: '250', hs: '100', fired: '', hit: '' },
                { label: '40K / 12HS (30%)', k: '40', hs: '12', fired: '320', hit: '96' },
                { label: '100K / 52HS (52%)', k: '100', hs: '52', fired: '600', hit: '210' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setTotalKillsText(preset.k);
                    setHeadshotKillsText(preset.hs);
                    setShotsFiredText(preset.fired);
                    setShotsHitText(preset.hit);
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs font-medium text-[var(--text-soft)] hover:border-[var(--primary)]/50 hover:text-[var(--text)] transition-colors min-h-[38px] text-center"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-[var(--accent)]" />
              Precision Breakdown
            </h2>
            <span className="text-[11px] font-medium text-[var(--muted)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md">
              Fun guideline bands — not official game ranks
            </span>
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-300" />
              <div className="space-y-1">
                <div className="font-semibold">Fix your kill inputs to see results</div>
                <p className="text-xs text-rose-200/90">{result.error}</p>
              </div>
            </div>
          ) : (
            <>
              {/* Top Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
                  <div className="text-xs text-[var(--text-soft)]">Headshot %</div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {formatPct(result.headshotPct, 1)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {headshotKills} HS / {totalKills} kills ({result.bodyKills} non-HS)
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">Headshots per 100 Kills</div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {result.headshotsPer100Kills.toFixed(1)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5">
                    Expected HS rate per 100 eliminations
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)]">Accuracy %</div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {result.accuracyProvided && result.accuracyPct !== null
                      ? formatPct(result.accuracyPct, 1)
                      : '—'}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {result.accuracyProvided && shotsHit !== null && shotsFired !== null
                      ? `${shotsHit} hits / ${shotsFired} fired`
                      : result.accuracyError
                      ? 'Check shot inputs (hits ≤ fired)'
                      : 'Optional (enter shots fired & hit)'}
                  </div>
                </div>
              </div>

              {/* Rank Band + Progress Bar + Next Band Goal */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[var(--primary-light)]" />
                    <span className="text-sm font-semibold text-[var(--text)]">
                      Current Band (Fun Guideline)
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${result.currentBand.badgeClass}`}
                  >
                    {result.currentBand.label} ({result.currentBand.rangeText})
                  </span>
                </div>

                {/* Progress Bar to Next Band */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--text-soft)]">
                      {result.nextBand
                        ? `Progress toward ${result.nextBand.label} (${result.nextBand.minPct}%+)`
                        : 'Top Band Progress'}
                    </span>
                    <span className="font-semibold text-[var(--text)] tabular-nums">
                      {result.nextBand
                        ? `${result.progressToNextBandPct.toFixed(1)}% through ${result.currentBand.label}`
                        : '100% — Top band reached'}
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={
                      result.nextBand
                        ? `Progress toward ${result.nextBand.label} band`
                        : 'Top headshot guideline band reached'
                    }
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(result.progressToNextBandPct)}
                    className="w-full h-3 rounded-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <svg
                      className="block w-full h-full"
                      viewBox="0 0 100 10"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y="0"
                        width={result.progressToNextBandPct}
                        height="10"
                        className={
                          result.nextBand
                            ? 'fill-[var(--primary)] transition-all duration-300'
                            : 'fill-emerald-500 transition-all duration-300'
                        }
                      />
                    </svg>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[var(--muted)] tabular-nums">
                    <span>
                      {result.currentBand.minPct}% ({result.currentBand.label})
                    </span>
                    {result.nextBand ? (
                      <span>
                        {result.pctPointsToNextBand.toFixed(1)}% pts left → {result.nextBand.minPct}%{' '}
                        ({result.nextBand.label})
                      </span>
                    ) : (
                      <span>65%+ ({result.currentBand.label})</span>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 flex items-start gap-2.5">
                  <TrendingUp className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  {result.nextBand ? (
                    <div className="text-xs space-y-1">
                      <div className="font-semibold text-[var(--text)]">
                        Headshots Needed to Reach {result.nextBand.label} ({result.nextBand.minPct}%+):{' '}
                        <span className="text-[var(--primary-light)] tabular-nums">
                          {result.consecutiveHeadshotsForNextBand} consecutive headshot kill
                          {result.consecutiveHeadshotsForNextBand === 1 ? '' : 's'}
                        </span>
                      </div>
                      <p className="text-[var(--muted)] tabular-nums">
                        Adding {result.consecutiveHeadshotsForNextBand} straight HS kills brings your total to{' '}
                        {headshotKills + result.consecutiveHeadshotsForNextBand}/
                        {totalKills + result.consecutiveHeadshotsForNextBand} (
                        {formatPct(
                          ((headshotKills + result.consecutiveHeadshotsForNextBand) /
                            (totalKills + result.consecutiveHeadshotsForNextBand)) *
                            100,
                          1
                        )}
                        ) — or {result.sameSampleHeadshotsDelta} more HS within a {totalKills}-kill sample.
                      </p>
                    </div>
                  ) : (
                    <div className="text-xs text-emerald-300 font-medium">
                      Top fun guideline band reached (65%+ Aimbot Accusations)!
                    </div>
                  )}
                </div>
              </div>

              {/* Band Scale Reference */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                    Fun Headshot Guideline Bands (Not Official Ranks)
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {HEADSHOT_RANK_BANDS.map((band, idx) => {
                    const active = band.id === result.currentBand.id;
                    const isLast = idx === HEADSHOT_RANK_BANDS.length - 1;
                    return (
                      <div
                        key={band.id}
                        className={`rounded-lg border p-2.5 text-center ${
                          isLast ? 'col-span-2 sm:col-span-1' : ''
                        } ${
                          active
                            ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                            : 'border-[var(--border)] bg-[var(--bg)] opacity-80'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[var(--text)]">
                          {band.label}
                        </div>
                        <div className="text-[11px] text-[var(--muted)] mt-0.5">
                          {band.rangeText}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
