/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  KeyCapDef,
  MAIN_KEYBOARD_ROWS,
  NAV_CLUSTER_ROWS,
  NUMPAD_KEYS,
  NumpadKeyDef
} from '../../data/keyboardTestData';

interface VisualKeyboardGridProps {
  activeCodes: ReadonlySet<string>;
  testedCodes?: ReadonlySet<string>;
  targetCodes?: ReadonlySet<string>;
  mode: 'ghosting' | 'tester';
}

const WIDTH_U_TO_SPAN: Record<number, string> = {
  1: 'col-span-4',
  1.25: 'col-span-5',
  1.5: 'col-span-6',
  1.75: 'col-span-7',
  2: 'col-span-8',
  2.25: 'col-span-9',
  2.75: 'col-span-11',
  6.25: 'col-span-[25]'
};

const GAP_U_TO_SPAN: Record<number, string> = {
  0.5: 'col-span-2',
  1: 'col-span-4'
};

function getKeyCapClass(
  code: string,
  activeCodes: ReadonlySet<string>,
  testedCodes?: ReadonlySet<string>,
  targetCodes?: ReadonlySet<string>,
  mode: 'ghosting' | 'tester' = 'tester'
): string {
  const isActive = activeCodes.has(code);
  const isTested = testedCodes?.has(code) ?? false;
  const isTarget = targetCodes?.has(code) ?? false;

  if (isActive) {
    return mode === 'ghosting'
      ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.45)] translate-y-[1px]'
      : 'bg-[var(--primary)] text-white border-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.45)] translate-y-[1px]';
  }

  if (isTested) {
    return 'bg-emerald-500/20 text-emerald-200 border-emerald-500/60';
  }

  if (isTarget) {
    return 'bg-violet-500/15 text-violet-200 border-dashed border-[var(--primary)]';
  }

  return 'bg-[var(--surface)] text-[var(--text-soft)] border-[var(--border)]';
}

function getNumpadPlacementClass(k: NumpadKeyDef): string {
  const colStartMap: Record<number, string> = {
    1: 'col-start-1',
    2: 'col-start-2',
    3: 'col-start-3',
    4: 'col-start-4'
  };
  const rowStartMap: Record<number, string> = {
    1: 'row-start-1',
    2: 'row-start-2',
    3: 'row-start-3',
    4: 'row-start-4',
    5: 'row-start-5'
  };
  const colSpanClass = k.colSpan === 2 ? 'col-span-2' : 'col-span-1';
  const rowSpanClass = k.rowSpan === 2 ? 'row-span-2 h-full' : 'h-9 sm:h-10';
  return `${colStartMap[k.colStart]} ${rowStartMap[k.rowStart]} ${colSpanClass} ${rowSpanClass}`;
}

export default function VisualKeyboardGrid({
  activeCodes,
  testedCodes,
  targetCodes,
  mode
}: VisualKeyboardGridProps) {
  const renderKeyCap = (keyDef: KeyCapDef, spanClass: string, extraClass = '') => {
    const stateClass = getKeyCapClass(keyDef.code, activeCodes, testedCodes, targetCodes, mode);
    const isPressed = activeCodes.has(keyDef.code);

    return (
      <div
        key={keyDef.code}
        data-key-code={keyDef.code}
        aria-pressed={isPressed}
        className={`${spanClass} ${extraClass} rounded-lg border px-1 flex flex-col items-center justify-center select-none transition-all duration-75 min-w-0 ${stateClass}`}
      >
        {keyDef.subLabel && (
          <span className="text-[9px] leading-none opacity-65 font-mono mb-0.5">
            {keyDef.subLabel}
          </span>
        )}
        <span className="text-[10px] sm:text-[11px] leading-none font-mono font-semibold truncate max-w-full">
          {keyDef.label}
        </span>
      </div>
    );
  };

  return (
    <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-3 sm:p-4 overflow-x-auto">
      <div className="min-w-[820px] grid grid-cols-[15fr_3fr_4fr] gap-3">
        {/* Main Block + Function Row (60 subcolumns = 15u) */}
        <div className="space-y-1.5">
          {MAIN_KEYBOARD_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="grid grid-cols-[repeat(60,minmax(0,1fr))] gap-1 h-9 sm:h-10"
            >
              {row.map((keyDef) => (
                <React.Fragment key={keyDef.code}>
                  {keyDef.gapBeforeU && (
                    <div
                      className={GAP_U_TO_SPAN[keyDef.gapBeforeU] || 'col-span-2'}
                      aria-hidden="true"
                    />
                  )}
                  {renderKeyCap(
                    keyDef,
                    WIDTH_U_TO_SPAN[keyDef.widthU ?? 1] || 'col-span-4',
                    'h-9 sm:h-10'
                  )}
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>

        {/* Navigation Cluster + Arrow Keys (3u) */}
        <div className="space-y-1.5">
          {NAV_CLUSTER_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="grid grid-cols-3 gap-1 h-9 sm:h-10">
              {row.map((keyDef, cellIdx) =>
                keyDef ? (
                  renderKeyCap(keyDef, 'col-span-1', 'h-9 sm:h-10')
                ) : (
                  <div key={`nav-empty-${rowIdx}-${cellIdx}`} aria-hidden="true" />
                )
              )}
            </div>
          ))}
        </div>

        {/* Numpad (4u) */}
        <div className="space-y-1.5">
          {/* Aligns vertically with Function Row */}
          <div className="h-9 sm:h-10 flex items-center justify-center border border-transparent">
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Numpad
            </span>
          </div>

          <div className="grid grid-cols-4 grid-rows-5 gap-1">
            {NUMPAD_KEYS.map((keyDef) =>
              renderKeyCap(keyDef, getNumpadPlacementClass(keyDef))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
