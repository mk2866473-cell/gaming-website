/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, RotateCcw, Info, Layers, CheckCircle2 } from 'lucide-react';
import VisualKeyboardGrid from './VisualKeyboardGrid';
import {
  KEY_LABELS_BY_CODE,
  SUGGESTED_GHOSTING_COMBOS,
  computeRolloverSummary,
  normalizeKeyCode
} from '../../data/keyboardTestData';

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

export default function KeyboardGhostingTest() {
  const [activeCodes, setActiveCodes] = useState<Set<string>>(() => new Set());
  const [maxRollover, setMaxRollover] = useState<number>(0);
  const [selectedComboId, setSelectedComboId] = useState<string>(
    SUGGESTED_GHOSTING_COMBOS[0].id
  );
  const [completedCombos, setCompletedCombos] = useState<Set<string>>(() => new Set());

  const activeCodesRef = useRef<Set<string>>(new Set());
  const maxRolloverRef = useRef<number>(0);

  const clearHeldKeys = useCallback(() => {
    activeCodesRef.current = new Set();
    setActiveCodes(new Set());
  }, []);

  const resetSession = useCallback(() => {
    activeCodesRef.current = new Set();
    maxRolloverRef.current = 0;
    setActiveCodes(new Set());
    setMaxRollover(0);
    setCompletedCombos(new Set());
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

      // Allow browser search shortcut (Ctrl/Cmd+K) and F12 dev tools
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') return;

      if (PREVENT_DEFAULT_CODES.has(e.code)) {
        e.preventDefault();
      }

      if (e.repeat) return;

      const code = normalizeKeyCode(e.code || e.key);
      if (!code) return;

      const next = new Set(activeCodesRef.current);
      next.add(code);
      activeCodesRef.current = next;

      const summary = computeRolloverSummary(next, maxRolloverRef.current);
      maxRolloverRef.current = summary.maxRollover;

      setActiveCodes(next);
      setMaxRollover(summary.maxRollover);

      // Mark any suggested test combo whose full set of keys is held simultaneously
      for (const combo of SUGGESTED_GHOSTING_COMBOS) {
        if (combo.codes.every((reqCode) => next.has(reqCode))) {
          setCompletedCombos((prev) => {
            if (prev.has(combo.id)) return prev;
            const updated = new Set(prev);
            updated.add(combo.id);
            return updated;
          });
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = normalizeKeyCode(e.code || e.key);
      if (!code) return;

      // On some OS/browsers, releasing Shift clears both or Meta holds keys: remove released code cleanly
      if (activeCodesRef.current.has(code)) {
        const next = new Set(activeCodesRef.current);
        next.delete(code);
        activeCodesRef.current = next;
        setActiveCodes(next);
      }
    };

    const handleBlurOrHide = () => {
      clearHeldKeys();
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
  }, [clearHeldKeys]);

  const activeList = useMemo(() => {
    return Array.from(activeCodes).map((code) => ({
      code,
      label: KEY_LABELS_BY_CODE[code] || code
    }));
  }, [activeCodes]);

  const targetCombo = useMemo(() => {
    return (
      SUGGESTED_GHOSTING_COMBOS.find((c) => c.id === selectedComboId) ||
      SUGGESTED_GHOSTING_COMBOS[0]
    );
  }, [selectedComboId]);

  const targetCodes = useMemo(() => {
    return new Set(targetCombo.codes);
  }, [targetCombo]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Keyboard className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Keyboard Ghosting &amp; Rollover Test
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Hold multiple keys simultaneously — every key delivered by your OS stays lit while held
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={clearHeldKeys}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Clear Stuck Keys
          </button>
          <button
            type="button"
            onClick={resetSession}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Max</span>
          </button>
        </div>
      </div>

      {/* Live Rollover Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Keys Held Simultaneously
          </span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-400">
            {activeCodes.size} {activeCodes.size === 1 ? 'key' : 'keys'} simultaneously
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
          <span className="text-xs text-[var(--muted)] block mb-1">
            Max Simultaneous (Session)
          </span>
          <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[var(--primary-light)]">
            {maxRollover}
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-center">
          <span className="text-xs text-[var(--muted)] block mb-1 text-center sm:text-left">
            Currently Registered Keys
          </span>
          <div className="text-xs font-mono text-[var(--text-soft)] truncate text-center sm:text-left tabular-nums">
            {activeList.length > 0
              ? activeList.map((k) => `${k.label} (${k.code})`).join(' · ')
              : 'Press and hold keys on your physical keyboard...'}
          </div>
        </div>
      </div>

      {/* Suggested Combination Tests */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--primary-light)] shrink-0" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Suggested Combination Tests
            </h3>
          </div>
          <span className="text-xs text-[var(--muted)]">
            Select a combination to highlight target keys on the visual keyboard
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {SUGGESTED_GHOSTING_COMBOS.map((combo) => {
            const isSelected = combo.id === selectedComboId;
            const isVerifiedHeld = completedCombos.has(combo.id);
            return (
              <button
                key={combo.id}
                type="button"
                onClick={() => setSelectedComboId(combo.id)}
                className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-violet-500/10 border-[var(--primary)]'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono font-bold text-[var(--text)] whitespace-nowrap shrink-0">
                    {combo.label}
                  </span>
                  {isVerifiedHeld && (
                    <span className="text-[11px] font-medium text-emerald-400 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>All Held</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--muted)] leading-snug">
                  {combo.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Visual Keyboard */}
      <VisualKeyboardGrid
        activeCodes={activeCodes}
        targetCodes={targetCodes}
        mode="ghosting"
      />

      {/* Legend Line */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)] px-1">
        <div className="flex flex-wrap items-center gap-4">
          <span>Green solid = Currently held &amp; delivered by OS</span>
          <span aria-hidden="true">·</span>
          <span>Violet dashed = Selected suggested chord key</span>
        </div>
        <span className="font-mono">Tracked by KeyboardEvent.code</span>
      </div>

      {/* Verified Data §6A Context & Matrix Ghosting Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              What Ghosting / Matrix Blocking Looks Like
            </span>
            <p>
              If you press an additional key while holding a combination and it never lights up on screen (or an unintended phantom key appears), that is <strong>ghosting or blocking in the keyboard&apos;s switch matrix</strong>. It is a hardware-matrix property, not a software fault.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              USB HID 6KRO vs. NKRO Product Classes
            </span>
            <p>
              Keyboard events report every key the operating system delivers to the browser. The USB HID boot protocol guarantees <strong>6 simultaneous non-modifier keys (6KRO)</strong> plus modifiers, while gaming keyboards with <strong>N-key rollover (NKRO)</strong> register all keys. Neither class receives a pass/fail grade because 6KRO and NKRO are legitimate product classes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
