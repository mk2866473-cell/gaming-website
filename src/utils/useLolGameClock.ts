/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { formatLolClock, parseLolClockInput } from '../data/lolTimerData';

export interface LolSharedGameClockControls {
  gameClockSec: number;
  isRunning: boolean;
  clockInput: string;
  setClockInput: (val: string) => void;
  start: () => void;
  pause: () => void;
  toggleRun: () => void;
  resetClock: (targetSec?: number) => void;
  applyClockInput: () => void;
  jumpToSeconds: (sec: number) => void;
}

/**
 * Shared real-time match clock engine for Objective, Jungle Camp, and Summoner Spell timers.
 * Drift-corrected against Date.now() when running in the browser.
 */
export function useLolGameClock(initialSeconds = 0): LolSharedGameClockControls {
  const [gameClockSec, setGameClockSec] = useState<number>(initialSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [clockInput, setClockInput] = useState<string>(formatLolClock(initialSeconds));

  const lastTickMsRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      lastTickMsRef.current = null;
      return;
    }
    lastTickMsRef.current = Date.now();
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const prev = lastTickMsRef.current ?? now;
      const elapsedSec = Math.floor((now - prev) / 1000);
      if (elapsedSec >= 1) {
        lastTickMsRef.current = prev + elapsedSec * 1000;
        setGameClockSec((cur) => {
          const next = cur + elapsedSec;
          setClockInput(formatLolClock(next));
          return next;
        });
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const toggleRun = useCallback(() => setIsRunning((r) => !r), []);

  const jumpToSeconds = useCallback((sec: number) => {
    const safe = Math.max(0, Math.round(sec));
    setGameClockSec(safe);
    setClockInput(formatLolClock(safe));
    lastTickMsRef.current = Date.now();
  }, []);

  const resetClock = useCallback(
    (targetSec = initialSeconds) => {
      setIsRunning(false);
      jumpToSeconds(targetSec);
    },
    [initialSeconds, jumpToSeconds]
  );

  const applyClockInput = useCallback(() => {
    const parsed = parseLolClockInput(clockInput);
    if (parsed !== null) {
      jumpToSeconds(parsed);
    } else {
      setClockInput(formatLolClock(gameClockSec));
    }
  }, [clockInput, gameClockSec, jumpToSeconds]);

  return {
    gameClockSec,
    isRunning,
    clockInput,
    setClockInput,
    start,
    pause,
    toggleRun,
    resetClock,
    applyClockInput,
    jumpToSeconds,
  };
}
