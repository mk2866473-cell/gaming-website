/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, RotateCcw, Info, AlertCircle } from 'lucide-react';
import VisualKeyboardGrid from './VisualKeyboardGrid';
import {
  ALL_VISUAL_KEY_CODES,
  KEY_LABELS_BY_CODE,
  TOTAL_VISUAL_KEYS_COUNT,
  normalizeKeyCode,
  recordTestedKey
} from '../../data/keyboardTestData';

interface KeyPressHistoryEntry {
  seq: number;
  code: string;
  label: string;
}

const PREVENT_DEFAULT_CODES = new Set([
  'Space',
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Backspace',
  'Slash',
  'Quote',
  'ContextMenu',
  'AltLeft',
  'AltRight'
]);

const MAX_HISTORY_ITEMS = 12;

export default function KeyboardTester() {
  const [activeCodes, setActiveCodes] = useState<Set<string>>(() => new Set());
  const [testedCodes, setTestedCodes] = useState<Set<string>>(() => new Set());
  const [history, setHistory] = useState<KeyPressHistoryEntry[]>([]);
  const [lastCode, setLastCode] = useState<string | null>(null);

  const activeCodesRef = useRef<Set<string>>(new Set());
  const testedCodesRef = useRef<Set<string>>(new Set());
  const seqRef = useRef<number>(1);

  const clearActive = useCallback(() => {
    activeCodesRef.current = new Set();
    setActiveCodes(new Set());
  }, []);

  const resetTested = useCallback(() => {
    activeCodesRef.current = new Set();
    testedCodesRef.current = new Set();
    seqRef.current = 1;
    setActiveCodes(new Set());
    setTestedCodes(new Set());
    setHistory([]);
    setLastCode(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Preserve browser global search shortcut (Ctrl/Cmd+K)
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') return;

      if (PREVENT_DEFAULT_CODES.has(e.code)) {
        e.preventDefault();
      }

      const rawCode = e.code || e.key;
      if (!rawCode) return;

      const normalizedCode = normalizeKeyCode(rawCode);

      if (!e.repeat) {
        const nextActive = new Set(activeCodesRef.current);
        nextActive.add(normalizedCode);
        activeCodesRef.current = nextActive;
        setActiveCodes(nextActive);

        const nextTested = recordTestedKey(
          testedCodesRef.current,
          normalizedCode,
          ALL_VISUAL_KEY_CODES
        );
        testedCodesRef.current = nextTested;
        setTestedCodes(nextTested);

        const label =
          KEY_LABELS_BY_CODE[normalizedCode] ||
          (e.key === ' ' ? 'Space' : e.key) ||
          normalizedCode;

        setLastCode(normalizedCode);
        setHistory((prev) => {
          const entry: KeyPressHistoryEntry = {
            seq: seqRef.current++,
            code: normalizedCode,
            label
          };
          const combined = [entry, ...prev];
          return combined.slice(0, MAX_HISTORY_ITEMS);
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const rawCode = e.code || e.key;
      if (!rawCode) return;
      const normalizedCode = normalizeKeyCode(rawCode);

      if (activeCodesRef.current.has(normalizedCode)) {
        const nextActive = new Set(activeCodesRef.current);
        nextActive.delete(normalizedCode);
        activeCodesRef.current = nextActive;
        setActiveCodes(nextActive);
      }
    };

    const handleBlurOrHide = () => {
      clearActive();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlurOrHide);
    document.addEventListener('visibilitychange', handleBlurOrHide);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlurOrHide);
      document.removeEventListener('visibilitychange', handleBlurOrHide);
    };
  }, [clearActive]);

  const testedCount = testedCodes.size;

  return (
    <div className="space-y-6">
      {/* Header & Reset Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Keyboard className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Keyboard Tester (Full Visual Layout)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Verify every key on a new or repaired keyboard · Deduplicated by physical key code
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetTested}
          className="px-4 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Tested Keys</span>
        </button>
      </div>

      {/* Telemetry Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Keys Tested</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {testedCount} / {TOTAL_VISUAL_KEYS_COUNT}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Currently Held</span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--text)]">
            {activeCodes.size}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">Last Physical Code</span>
          <span className="text-lg sm:text-xl font-bold font-mono tabular-nums text-emerald-400">
            {lastCode || '—'}
          </span>
        </div>
      </div>

      {/* Press History Line */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text-soft)] shrink-0">
          Recent Press History:
        </span>
        <div className="flex-1 text-xs font-mono tabular-nums text-[var(--muted)] overflow-x-auto whitespace-nowrap">
          {history.length > 0
            ? history.map((item) => `${item.label} [${item.code}]`).join(' · ')
            : 'Press any key to see its physical KeyboardEvent.code value'}
        </div>
      </div>

      {/* Full Visual Keyboard (Main + Function Row + Nav Cluster + Numpad) */}
      <VisualKeyboardGrid
        activeCodes={activeCodes}
        testedCodes={testedCodes}
        mode="tester"
      />

      {/* Legend Line */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)] px-1">
        <div className="flex flex-wrap items-center gap-4">
          <span>Violet solid = Currently pressed down</span>
          <span aria-hidden="true">·</span>
          <span>Emerald tint = Added to tested set</span>
        </div>
        <span className="font-mono">
          {testedCount} of {TOTAL_VISUAL_KEYS_COUNT} layout keys tested
        </span>
      </div>

      {/* Honest Notices: Purpose & Browser-Reserved Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Checking a New or Repaired Keyboard
            </span>
            <p>
              Use this layout to check that every key on a new, cleaned, or soldered keyboard registers cleanly. Pressing the same key multiple times counts it once in your tested set, and keyboard events report every key the operating system delivers to the browser without pass/fail grades.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Browser-Reserved Shortcuts Notice
            </span>
            <p>
              Browser-reserved shortcuts (such as <strong>Ctrl+W</strong>, <strong>Ctrl+T</strong>, <strong>Ctrl+N</strong>, or OS system hotkeys like PrintScreen/Fn layers) are intercepted before reaching web pages and cannot be captured by this tester.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
