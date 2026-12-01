/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Info, Play, RotateCcw } from 'lucide-react';
import {
  OsrsDropSimRunCount,
  drawGeometricKillsToDrop,
  runOsrsDropSimulation
} from '../../data/osrsPrompt5Data';

export default function OsrsDropSimulator() {
  const [denominatorRaw, setDenominatorRaw] = useState<string>('512');
  const [plannedKillsRaw, setPlannedKillsRaw] = useState<string>('1');
  const [killsDoneRaw, setKillsDoneRaw] = useState<string>('0');
  const [runsCount, setRunsCount] = useState<OsrsDropSimRunCount>(10000);
  const [simNonce, setSimNonce] = useState<number>(0);

  // Single-run "Simulate My Grind" stepped counter state
  const [singleTargetKills, setSingleTargetKills] = useState<number | null>(null);
  const [singleDisplayKills, setSingleDisplayKills] = useState<number>(0);
  const [singleRunning, setSingleRunning] = useState<boolean>(false);
  const animTimerRef = useRef<number | null>(null);

  const parsedDenom = denominatorRaw.trim() === '' ? 1 : Number(denominatorRaw);
  const safeDenom = Number.isFinite(parsedDenom) && parsedDenom >= 1 ? parsedDenom : 1;

  const parsedPlanned = plannedKillsRaw.trim() === '' ? 1 : Number(plannedKillsRaw);
  const safePlanned =
    Number.isFinite(parsedPlanned) && parsedPlanned >= 1
      ? Math.floor(parsedPlanned)
      : 1;

  const parsedDone = killsDoneRaw.trim() === '' ? 0 : Number(killsDoneRaw);
  const safeDone =
    Number.isFinite(parsedDone) && parsedDone >= 0 ? Math.floor(parsedDone) : 0;

  const simResult = useMemo(() => {
    void simNonce;
    return runOsrsDropSimulation({
      denominatorX: safeDenom,
      plannedKills: safePlanned,
      killsAlreadyDone: safeDone,
      runsCount
    });
  }, [safeDenom, safePlanned, safeDone, runsCount, simNonce]);

  const stopSingleAnim = () => {
    if (animTimerRef.current !== null) {
      window.clearInterval(animTimerRef.current);
      animTimerRef.current = null;
    }
    setSingleRunning(false);
  };

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) {
        window.clearInterval(animTimerRef.current);
      }
    };
  }, []);

  const handleSimulateSingleGrind = () => {
    stopSingleAnim();
    const drawnKills = drawGeometricKillsToDrop(safeDenom);
    setSingleTargetKills(drawnKills);
    setSingleDisplayKills(0);
    setSingleRunning(true);

    // Finish smoothly in ~35 steps (~700ms) regardless of drop rate denominator
    const totalSteps = Math.min(drawnKills, 35);
    let step = 0;
    animTimerRef.current = window.setInterval(() => {
      step++;
      if (step >= totalSteps) {
        setSingleDisplayKills(drawnKills);
        stopSingleAnim();
      } else {
        setSingleDisplayKills(Math.max(1, Math.floor((drawnKills * step) / totalSteps)));
      }
    }, 20);
  };

  const handleReset = () => {
    stopSingleAnim();
    setSingleTargetKills(null);
    setSingleDisplayKills(0);
    setDenominatorRaw('512');
    setPlannedKillsRaw('1');
    setKillsDoneRaw('0');
    setRunsCount(10000);
    setSimNonce((n) => n + 1);
  };

  const applyRatePreset = (x: number, k: number) => {
    stopSingleAnim();
    setSingleTargetKills(null);
    setDenominatorRaw(String(x));
    setPlannedKillsRaw(String(k));
    setSimNonce((n) => n + 1);
  };

  const maxBucketPct = Math.max(
    1,
    ...simResult.buckets.map((b) => Math.max(b.simPct, b.exactPct))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            OSRS Drop Simulator (Monte Carlo &amp; Batch-1 Exact Cross-Checks)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Client-side inverse-CDF geometric Monte Carlo simulator reusing the Batch-1
            probability formulas alongside exact closed-form analytics (no preset drop
            table).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => applyRatePreset(512, 512)}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            1/512 Check
          </button>
          <button
            type="button"
            onClick={() => applyRatePreset(5000, 5000)}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            1/5,000 Check
          </button>
          <button
            type="button"
            onClick={() => applyRatePreset(100, 100)}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors"
          >
            1/100 Check
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer inline-flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-sim-denom"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Drop Rate (&ldquo;1 in X&rdquo;, User-Entered)
              </label>
              <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                p = {(simResult.p * 100).toFixed(4)}%
              </span>
            </div>
            <input
              id="osrs-sim-denom"
              type="number"
              min={1}
              step="any"
              value={denominatorRaw}
              onChange={(e) => setDenominatorRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="osrs-sim-planned"
                className="text-xs font-semibold text-[var(--text-soft)]"
              >
                Kills / Session (Planned K)
              </label>
              <button
                type="button"
                onClick={() => setPlannedKillsRaw(String(Math.round(safeDenom)))}
                className="text-[10px] font-semibold text-[var(--primary-light)] hover:underline cursor-pointer"
              >
                Set to 1/p
              </button>
            </div>
            <input
              id="osrs-sim-planned"
              type="number"
              min={1}
              step={1}
              value={plannedKillsRaw}
              onChange={(e) => setPlannedKillsRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="osrs-sim-done"
              className="text-xs font-semibold text-[var(--text-soft)] block"
            >
              Kills Already Done (Dry Streak Offset)
            </label>
            <input
              id="osrs-sim-done"
              type="number"
              min={0}
              step={1}
              value={killsDoneRaw}
              onChange={(e) => setKillsDoneRaw(e.target.value)}
              className="field w-full px-3 py-2 text-sm font-mono font-bold tabular-nums text-[var(--text)]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-soft)] block">
              Simulated Runs (N)
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {([1000, 10000, 100000] as OsrsDropSimRunCount[]).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRunsCount(n)}
                  className={`px-2 py-2 rounded-lg text-[11px] font-bold font-mono border cursor-pointer transition-colors ${
                    runsCount === n
                      ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {n === 1000 ? '1k' : n === 10000 ? '10k' : '100k'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => setSimNonce((n) => n + 1)}
            className="px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <Dices className="w-4 h-4" />
            <span>Re-Run {runsCount.toLocaleString()} Monte Carlo Trials</span>
          </button>

          <button
            type="button"
            onClick={handleSimulateSingleGrind}
            className="px-4 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-bold text-[var(--text)] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Simulate My Grind (Single Run)</span>
          </button>

          {singleTargetKills !== null && (
            <div className="px-3.5 py-1.5 rounded-xl bg-[rgba(34,211,238,0.10)] border border-[rgba(34,211,238,0.35)] text-xs font-mono tabular-nums text-[var(--text)]">
              {singleRunning ? (
                <span>
                  Rolling kills: <strong className="text-[var(--accent)]">{singleDisplayKills.toLocaleString()}</strong>...
                </span>
              ) : (
                <span>
                  Drop received on kill{' '}
                  <strong className="text-[var(--accent)]">
                    #{singleTargetKills.toLocaleString()}
                  </strong>{' '}
                  {safeDone > 0
                    ? `(Total KC: ${(safeDone + singleTargetKills).toLocaleString()}) `
                    : ''}
                  vs expected {safeDenom.toLocaleString()} ({(singleTargetKills / safeDenom).toFixed(2)}× rate)
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Simulation vs Exact Analytics KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Mean Kills · simulated estimate ({runsCount.toLocaleString()} runs)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {simResult.simMeanKills.toLocaleString(undefined, {
              maximumFractionDigits: 1
            })}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact Expected (1/p): {simResult.exactExpectedKills.toLocaleString()}
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Median Kills · simulated estimate ({runsCount.toLocaleString()} runs)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)]">
            {simResult.simMedianKills.toLocaleString(undefined, {
              maximumFractionDigits: 1
            })}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact Median: {simResult.exactMedianKills.toLocaleString()} kills
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Drop in ≤{safePlanned.toLocaleString()} Kills · simulated estimate ({runsCount.toLocaleString()} runs)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {simResult.simPctWithinPlannedK.toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact 1 − (1−p)^K: {simResult.exactPctWithinPlannedK.toFixed(2)}%
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-1">
          <span className="text-[11px] font-medium text-[var(--muted)] block">
            Dry at 2× / 3× Expected · simulated estimate ({runsCount.toLocaleString()} runs)
          </span>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text)]">
            {simResult.simPctStillDryAt2x.toFixed(2)}% /{' '}
            {simResult.simPctStillDryAt3x.toFixed(2)}%
          </div>
          <div className="text-[11px] font-mono tabular-nums text-[var(--muted)]">
            Exact Dry: {simResult.exactPctStillDryAt2x.toFixed(2)}% /{' '}
            {simResult.exactPctStillDryAt3x.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Percentiles Table */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Simulated Kill Percentiles — simulated estimate ({runsCount.toLocaleString()} runs)
          </h3>
          {safeDone > 0 && (
            <span className="text-[11px] font-mono text-[var(--accent)]">
              Includes +{safeDone.toLocaleString()} dry-streak offset in Total KC
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs font-mono tabular-nums">
          {[
            { label: '10th Percentile', val: simResult.simP10 },
            { label: '25th Percentile', val: simResult.simP25 },
            { label: '50th (Median)', val: Math.round(simResult.simMedianKills) },
            { label: '75th Percentile', val: simResult.simP75 },
            { label: '90th Percentile', val: simResult.simP90 },
            { label: '95th (Unluckiest 5%)', val: simResult.simP95 }
          ].map((p) => (
            <div
              key={p.label}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-0.5"
            >
              <span className="text-[10px] font-sans font-semibold text-[var(--muted)] block">
                {p.label}
              </span>
              <div className="text-base font-bold text-[var(--text)]">
                {p.val.toLocaleString()}
              </div>
              {safeDone > 0 && (
                <div className="text-[10px] text-[var(--primary-light)]">
                  Total KC: {(safeDone + p.val).toLocaleString()}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono tabular-nums pt-1">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 flex items-center justify-between">
            <span className="text-[var(--muted)] font-sans">
              Drop within 1× Expected (≤{Math.round(safeDenom).toLocaleString()} kills):
            </span>
            <span className="font-bold text-[var(--text)]">
              Sim {simResult.simPctWithin1xExpected.toFixed(2)}% · Exact{' '}
              {simResult.exactPctWithin1xExpected.toFixed(2)}%
            </span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 flex items-center justify-between">
            <span className="text-[var(--muted)] font-sans">
              Dry past 5× Expected (&gt;{Math.round(safeDenom * 5).toLocaleString()} kills):
            </span>
            <span className="font-bold text-[var(--text)]">
              Sim {simResult.simPctOver5xExpected.toFixed(2)}% · Exact{' '}
              {simResult.exactPctOver5xExpected.toFixed(2)}%
            </span>
          </div>
        </div>
      </section>

      {/* Log-Scale Expected-Multiple Histogram */}
      <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Kills-to-Drop Histogram (Expected-Multiple Buckets · simulated estimate ({runsCount.toLocaleString()} runs) vs Exact)
          </h3>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Range: {simResult.simMinKills.toLocaleString()} –{' '}
            {simResult.simMaxKills.toLocaleString()} kills
          </span>
        </div>

        <div className="space-y-2.5">
          {simResult.buckets.map((bucket) => (
            <div key={bucket.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-[var(--text-soft)]">
                  <strong className="text-[var(--text)]">{bucket.label}</strong>{' '}
                  <span className="text-[var(--muted)] text-[11px]">
                    (
                    {bucket.maxKills !== null
                      ? `${bucket.minKills.toLocaleString()}–${bucket.maxKills.toLocaleString()}`
                      : `>${(bucket.minKills - 1).toLocaleString()}`}{' '}
                    kills)
                  </span>
                </span>
                <span className="text-[11px]">
                  <strong className="text-[var(--primary-light)]">
                    Sim {bucket.simPct.toFixed(2)}%
                  </strong>{' '}
                  <span className="text-[var(--muted)]">
                    ({bucket.simCount.toLocaleString()} runs · Exact{' '}
                    {bucket.exactPct.toFixed(2)}%)
                  </span>
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
                <div
                  className="h-full bg-[var(--primary)] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (bucket.simPct / maxBucketPct) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Honesty & Formula Note */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-soft)]">Simulation Transparency:</strong>{' '}
          All simulated percentiles, means, medians, and histogram counts are labelled as{' '}
          <em>simulated estimate ({runsCount.toLocaleString()} runs)</em> using inverse-CDF
          sampling <code className="text-[var(--primary-light)]">floor(ln(1−U)/ln(1−p))+1</code>
          , paired side-by-side with exact closed-form Batch-1 geometric math. Drop rates
          are strictly user-entered (no preset drop tables are embedded in Batch 2).
        </p>
      </div>
    </div>
  );
}
