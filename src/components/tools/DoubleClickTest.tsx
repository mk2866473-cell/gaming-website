/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  MousePointer,
  RotateCcw,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  Info
} from 'lucide-react';
import {
  ClickGapClassification,
  MouseButtonKey,
  classifyClickGap,
  summarizeButtonGaps
} from '../../data/pcAndDeviceToolsData';

interface GapLogEntry {
  id: number;
  button: MouseButtonKey;
  gapMs: number;
  classification: ClickGapClassification;
}

interface ButtonZoneConfig {
  key: MouseButtonKey;
  label: string;
  expectedButton: number;
  instruction: string;
  wrongButtonHint: string;
}

const BUTTON_ZONES: ButtonZoneConfig[] = [
  {
    key: 'left',
    label: 'Left Button',
    expectedButton: 0,
    instruction: 'Left-click here at normal speed',
    wrongButtonHint: 'Use the Left Mouse Button in this zone'
  },
  {
    key: 'right',
    label: 'Right Button',
    expectedButton: 2,
    instruction: 'Right-click here at normal speed',
    wrongButtonHint: 'Use the Right Mouse Button in this zone'
  },
  {
    key: 'middle',
    label: 'Middle Button',
    expectedButton: 1,
    instruction: 'Middle-click (scroll wheel) here at normal speed',
    wrongButtonHint: 'Use the Middle Mouse Button (scroll wheel click) in this zone'
  }
];

interface ButtonClickState {
  totalClicks: number;
  gaps: number[];
  lastGapMs: number | null;
  lastClassification: ClickGapClassification | null;
  hint: string | null;
}

const createInitialButtonState = (): Record<MouseButtonKey, ButtonClickState> => ({
  left: { totalClicks: 0, gaps: [], lastGapMs: null, lastClassification: null, hint: null },
  right: { totalClicks: 0, gaps: [], lastGapMs: null, lastClassification: null, hint: null },
  middle: { totalClicks: 0, gaps: [], lastGapMs: null, lastClassification: null, hint: null }
});

export default function DoubleClickTest() {
  const [buttonStates, setButtonStates] = useState<Record<MouseButtonKey, ButtonClickState>>(
    createInitialButtonState
  );
  const [recentLogs, setRecentLogs] = useState<GapLogEntry[]>([]);

  const lastTimestampRef = useRef<Record<MouseButtonKey, number | null>>({
    left: null,
    right: null,
    middle: null
  });
  const logSeqRef = useRef<number>(1);

  const handleResetAll = () => {
    lastTimestampRef.current = { left: null, right: null, middle: null };
    setButtonStates(createInitialButtonState());
    setRecentLogs([]);
  };

  const handleResetButton = (key: MouseButtonKey) => {
    lastTimestampRef.current[key] = null;
    setButtonStates((prev) => ({
      ...prev,
      [key]: { totalClicks: 0, gaps: [], lastGapMs: null, lastClassification: null, hint: null }
    }));
    setRecentLogs((prev) => prev.filter((entry) => entry.button !== key));
  };

  const handleZonePointerDown = (
    zone: ButtonZoneConfig,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    // Prevent middle-click scroll icon or text selection interference
    if (e.button === 1) {
      e.preventDefault();
    }

    // For mouse input, enforce matching physical button per zone (Left=0, Middle=1, Right=2)
    // For touch/pen on Left zone, allow primary tap
    const isTouchLeftFallback = zone.key === 'left' && e.pointerType !== 'mouse';
    if (!isTouchLeftFallback && e.button !== zone.expectedButton) {
      setButtonStates((prev) => ({
        ...prev,
        [zone.key]: {
          ...prev[zone.key],
          hint: zone.wrongButtonHint
        }
      }));
      return;
    }

    const now = performance.now();
    const prevTimestamp = lastTimestampRef.current[zone.key];
    lastTimestampRef.current[zone.key] = now;

    if (prevTimestamp === null) {
      setButtonStates((prev) => ({
        ...prev,
        [zone.key]: {
          ...prev[zone.key],
          totalClicks: prev[zone.key].totalClicks + 1,
          hint: null
        }
      }));
      return;
    }

    const gapMs = Math.max(0, Math.round(now - prevTimestamp));
    const classification = classifyClickGap(gapMs);
    const nextLogId = logSeqRef.current++;

    setButtonStates((prev) => ({
      ...prev,
      [zone.key]: {
        totalClicks: prev[zone.key].totalClicks + 1,
        gaps: [...prev[zone.key].gaps, gapMs],
        lastGapMs: gapMs,
        lastClassification: classification,
        hint: null
      }
    }));

    setRecentLogs((prev) => [
      { id: nextLogId, button: zone.key, gapMs, classification },
      ...prev.slice(0, 14)
    ]);
  };

  const summaries = useMemo(() => {
    return {
      left: summarizeButtonGaps(buttonStates.left.gaps, buttonStates.left.totalClicks),
      right: summarizeButtonGaps(buttonStates.right.gaps, buttonStates.right.totalClicks),
      middle: summarizeButtonGaps(buttonStates.middle.gaps, buttonStates.middle.totalClicks)
    };
  }, [buttonStates]);

  const totalFlagged =
    summaries.left.flaggedCount + summaries.right.flaggedCount + summaries.middle.flaggedCount;
  const totalGrey =
    summaries.left.greyZoneCount + summaries.right.greyZoneCount + summaries.middle.greyZoneCount;

  const renderClassificationBadge = (classification: ClickGapClassification | null) => {
    if (!classification) return null;
    if (classification === 'flagged') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-rose-400">
          <AlertTriangle className="w-3.5 h-3.5" />
          Suspected chatter (&lt; 50 ms)
        </span>
      );
    }
    if (classification === 'grey-zone') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-amber-400">
          <HelpCircle className="w-3.5 h-3.5" />
          Grey zone (50–80 ms)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Normal (&gt; 80 ms)
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Global Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <MousePointer className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Mouse Double Click Test
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Measures inter-click gaps per button · Heuristic thresholds: &lt; 50 ms chatter, 50–80 ms grey zone, &gt; 80 ms normal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
            Flagged: <strong className={totalFlagged > 0 ? 'text-rose-400' : 'text-[var(--text)]'}>{totalFlagged}</strong> · Grey: <strong className={totalGrey > 0 ? 'text-amber-400' : 'text-[var(--text)]'}>{totalGrey}</strong>
          </span>
          <button
            type="button"
            onClick={handleResetAll}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        </div>
      </div>

      {/* Three Interactive Button Test Zones (Left / Right / Middle) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {BUTTON_ZONES.map((zone) => {
          const state = buttonStates[zone.key];
          const summary = summaries[zone.key];
          const hasFlagged = summary.flaggedCount > 0;
          const hasGrey = summary.greyZoneCount > 0;

          return (
            <div
              key={zone.key}
              className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              {/* Zone Header */}
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text)]">{zone.label}</h3>
                {state.totalClicks > 0 && (
                  <button
                    type="button"
                    onClick={() => handleResetButton(zone.key)}
                    className="text-[11px] font-mono text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Click Pad */}
              <div
                role="button"
                tabIndex={0}
                aria-label={`${zone.label} test zone`}
                onPointerDown={(e) => handleZonePointerDown(zone, e)}
                onMouseDown={(e) => {
                  if (e.button === 1) e.preventDefault();
                }}
                onAuxClick={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
                className={`min-h-[150px] rounded-xl border-2 border-dashed p-4 flex flex-col items-center justify-center text-center select-none touch-manipulation cursor-pointer transition-colors ${
                  hasFlagged
                    ? 'border-rose-500/60 bg-rose-950/15 hover:border-rose-400'
                    : hasGrey
                    ? 'border-amber-500/50 bg-amber-950/10 hover:border-amber-400'
                    : 'border-[var(--border)] bg-[var(--surface)]/50 hover:border-[var(--primary)]/60 hover:bg-[var(--surface-raised)]/50'
                }`}
              >
                <span className="text-xs font-semibold text-[var(--text)] mb-1 pointer-events-none">
                  {zone.instruction}
                </span>

                {state.lastGapMs !== null ? (
                  <div className="space-y-1 mt-1 pointer-events-none">
                    <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--text)]">
                      {state.lastGapMs} ms
                    </div>
                    <div>{renderClassificationBadge(state.lastClassification)}</div>
                  </div>
                ) : (
                  <span className="text-xs font-mono text-[var(--muted)] mt-1 pointer-events-none">
                    {state.totalClicks === 1
                      ? '1 click logged · click again to measure gap'
                      : 'Waiting for clicks...'}
                  </span>
                )}

                {state.hint && (
                  <span className="text-[11px] text-amber-400 font-medium mt-2 pointer-events-none">
                    {state.hint}
                  </span>
                )}
              </div>

              {/* Per-Button Telemetry Grid */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                  <span className="text-[11px] text-[var(--muted)] block">Total Clicks</span>
                  <span className="text-base font-bold font-mono tabular-nums text-[var(--text)]">
                    {summary.totalClicks}
                  </span>
                </div>

                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                  <span className="text-[11px] text-[var(--muted)] block">Smallest Gap</span>
                  <span className="text-base font-bold font-mono tabular-nums text-[var(--primary-light)]">
                    {summary.smallestGapMs !== null ? `${summary.smallestGapMs} ms` : '—'}
                  </span>
                </div>

                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                  <span className="text-[11px] text-[var(--muted)] block">
                    Flagged (&lt; 50 ms)
                  </span>
                  <span
                    className={`text-base font-bold font-mono tabular-nums ${
                      summary.flaggedCount > 0 ? 'text-rose-400' : 'text-[var(--text)]'
                    }`}
                  >
                    {summary.flaggedCount}
                  </span>
                </div>

                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2.5">
                  <span className="text-[11px] text-[var(--muted)] block">
                    Grey Zone (50–80 ms)
                  </span>
                  <span
                    className={`text-base font-bold font-mono tabular-nums ${
                      summary.greyZoneCount > 0 ? 'text-amber-400' : 'text-[var(--text)]'
                    }`}
                  >
                    {summary.greyZoneCount}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Heuristic Legend & Recent Gap Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Heuristic Threshold Breakdown */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Inter-Click Gap Classification Heuristic
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-[var(--border)]">
              <span className="flex items-center gap-1.5 font-semibold text-rose-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                Under 50 ms
              </span>
              <span className="text-[var(--text-soft)]">Suspected double-click (chatter)</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[var(--border)]">
              <span className="flex items-center gap-1.5 font-semibold text-amber-400">
                <HelpCircle className="w-3.5 h-3.5" />
                50–80 ms
              </span>
              <span className="text-[var(--text-soft)]">Grey zone (borderline fast repeat)</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Above 80 ms
              </span>
              <span className="text-[var(--text-soft)]">Normal deliberate click spacing</span>
            </div>
          </div>
        </div>

        {/* Live Inter-Click Gap Feed */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Recent Inter-Click Gaps
            </h3>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Latest 15 measured gaps
            </span>
          </div>

          {recentLogs.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {recentLogs.map((entry) => {
                const buttonLabel =
                  entry.button === 'left' ? 'L' : entry.button === 'right' ? 'R' : 'M';
                const colorClass =
                  entry.classification === 'flagged'
                    ? 'border-rose-500/40 text-rose-400 bg-rose-950/20'
                    : entry.classification === 'grey-zone'
                    ? 'border-amber-500/40 text-amber-400 bg-amber-950/20'
                    : 'border-[var(--border)] text-[var(--text-soft)] bg-[var(--surface)]';
                return (
                  <span
                    key={entry.id}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-mono tabular-nums ${colorClass}`}
                  >
                    {buttonLabel}: {entry.gapMs} ms
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Click any zone twice or more at your normal clicking pace to see individual millisecond gaps and how each gap is classified.
            </p>
          )}
        </div>
      </div>

      {/* Honest Explanation Notice */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p>
            <strong className="text-[var(--text-soft)]">How this works: </strong>
            When a mouse switch wears out or loses tension, its contacts can bounce and register one physical press as two rapid clicks. This tool measures the exact millisecond gap between consecutive presses on Left, Right, and Middle buttons so you can observe abnormally short repeats directly.
          </p>
          <p>
            The &lt; 50 ms and 50–80 ms thresholds are a timing heuristic, not a formal hardware diagnosis. This test inspects raw pointerdown timestamps and does not use your OS double-click speed setting.
          </p>
        </div>
      </div>
    </div>
  );
}
