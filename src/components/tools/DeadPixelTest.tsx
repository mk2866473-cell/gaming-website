/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Scan, Maximize2, Info, Eye, X } from 'lucide-react';
import {
  DEAD_PIXEL_COLORS,
  getNextDeadPixelColorIndex,
  getPrevDeadPixelColorIndex
} from '../../data/pcAndDeviceToolsData';

const HINT_HIDE_DELAY_MS = 3000;

export default function DeadPixelTest() {
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [colorIndex, setColorIndex] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(true);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTestingRef = useRef<boolean>(false);

  const clearHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  const scheduleHintHide = useCallback(() => {
    clearHintTimer();
    setShowHint(true);
    hintTimerRef.current = setTimeout(() => {
      hintTimerRef.current = null;
      setShowHint(false);
    }, HINT_HIDE_DELAY_MS);
  }, [clearHintTimer]);

  const stopTest = useCallback(async () => {
    clearHintTimer();
    isTestingRef.current = false;
    setIsTesting(false);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore fullscreen exit errors if already exited
      }
    }
  }, [clearHintTimer]);

  const startTestAt = useCallback(
    (startIdx: number = 0) => {
      setColorIndex(startIdx);
      isTestingRef.current = true;
      setIsTesting(true);
      scheduleHintHide();

      requestAnimationFrame(() => {
        const el = overlayRef.current;
        if (el && typeof el.requestFullscreen === 'function' && !document.fullscreenElement) {
          el.requestFullscreen().catch(() => {
            // Fixed edge-to-edge overlay remains active even if browser blocks Fullscreen API
          });
        }
      });
    },
    [scheduleHintHide]
  );

  const advanceNext = useCallback(() => {
    setColorIndex((prev) => getNextDeadPixelColorIndex(prev));
    scheduleHintHide();
  }, [scheduleHintHide]);

  const advancePrev = useCallback(() => {
    setColorIndex((prev) => getPrevDeadPixelColorIndex(prev));
    scheduleHintHide();
  }, [scheduleHintHide]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isTestingRef.current) {
        clearHintTimer();
        isTestingRef.current = false;
        setIsTesting(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTestingRef.current) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        stopTest();
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advanceNext();
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        advancePrev();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearHintTimer();
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [advanceNext, advancePrev, clearHintTimer, stopTest]);

  const currentColor = DEAD_PIXEL_COLORS[colorIndex] || DEAD_PIXEL_COLORS[0];

  return (
    <div className="space-y-6">
      {/* Header & Start Test Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Scan className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Dead Pixel &amp; Uniformity Test
            </h2>
            <p className="text-xs text-[var(--muted)]">
              6-colour full-screen cycle: Black, White, Red, Green, Blue, Mid-Grey
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => startTestAt(0)}
          className="btn-primary text-xs font-bold inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
          <span>Start test</span>
        </button>
      </div>

      {/* 6 Verified Colour Swatches Selector */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Full-Screen Colour Cycle (Click Any Swatch to Launch)
          </h3>
          <span className="text-xs text-[var(--muted)] font-mono">
            Wraps from Mid-Grey back to Black
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {DEAD_PIXEL_COLORS.map((color, idx) => (
            <button
              key={color.id}
              type="button"
              onClick={() => startTestAt(idx)}
              className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)] p-2.5 text-left transition-colors cursor-pointer"
            >
              <div
                className={`w-full h-14 rounded-lg border border-white/15 mb-2.5 ${color.bgClass}`}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-[var(--text)]">
                  {idx + 1}. {color.name}
                </span>
                <span className="text-[10px] font-mono text-[var(--muted)]">
                  {color.hex}
                </span>
              </div>
              <p className="text-[11px] text-[var(--muted)] leading-snug mt-1">
                {color.roleNote}
              </p>
            </button>
          ))}
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)]">
            Controls in full screen: Click or press Arrow keys for next colour · Move mouse to reveal hint · Press Esc to exit
          </p>
          <button
            type="button"
            onClick={() => startTestAt(0)}
            className="px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Start Full-Screen Cycle</span>
          </button>
        </div>
      </div>

      {/* Verified Diagnostic Guidance & Honest Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Eye className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Dead vs. Stuck Pixels &amp; Mid-Grey Burn-In Check
            </span>
            <p>
              A <strong>dead pixel</strong> stays black on every colour; a <strong>stuck pixel</strong> glows the wrong colour on at least one colour field. The same six-colour cycle also checks screen uniformity and burn-in—a faint retained image shows best on <strong>mid-grey (#808080)</strong>.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Prep Steps &amp; Detection-Only Scope
            </span>
            <p>
              Check in a dim room and wipe the screen clean first so dust is not mistaken for a defect. Note: this test <strong>detects</strong> visual panel defects and uniformity issues—it does not fix or repair pixels.
            </p>
          </div>
        </div>
      </div>

      {/* Fullscreen Interactive Solid Colour Field */}
      {isTesting && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Full screen colour field: ${currentColor.name}`}
          onClick={advanceNext}
          onMouseMove={scheduleHintHide}
          className={`fixed inset-0 z-[100] w-screen h-screen select-none cursor-pointer flex items-center justify-center ${currentColor.bgClass}`}
        >
          {showHint && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-xl border backdrop-blur-md shadow-xl flex flex-wrap items-center justify-center gap-3 text-xs transition-opacity duration-200 max-w-[92vw] ${
                currentColor.hintTheme === 'dark-on-light'
                  ? 'bg-slate-900/85 border-slate-700 text-white'
                  : 'bg-slate-900/80 border-white/20 text-white'
              }`}
            >
              <span className="font-mono font-bold whitespace-nowrap">
                {colorIndex + 1}/6 · {currentColor.name} ({currentColor.hex})
              </span>
              <span className="text-slate-300">
                Click or Arrow keys for next colour · Esc to exit
              </span>
              <button
                type="button"
                onClick={stopTest}
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
