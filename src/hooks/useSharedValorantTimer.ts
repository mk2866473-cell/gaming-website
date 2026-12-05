/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SharedTimerState,
  createTimerState,
  pauseTimerState,
  resetTimerState,
  seekTimerElapsedState,
  startTimerState,
  stepTimerState,
} from '../data/valorantTimerUltData';

export function useSharedValorantTimer(initialDurationMs: number) {
  const [state, setState] = useState<SharedTimerState>(() =>
    createTimerState(initialDurationMs)
  );
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (state.status !== 'running') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      const now = performance.now();
      setState((prev) => stepTimerState(prev, now));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [state.status]);

  const start = useCallback(() => {
    const now = performance.now();
    setState((prev) => startTimerState(prev, now));
  }, []);

  const startFromScratch = useCallback((durationMs?: number) => {
    const now = performance.now();
    setState((prev) => {
      const fresh = resetTimerState(prev, durationMs);
      return startTimerState(fresh, now);
    });
  }, []);

  const pause = useCallback(() => {
    const now = performance.now();
    setState((prev) => pauseTimerState(prev, now));
  }, []);

  const reset = useCallback((durationMs?: number) => {
    setState((prev) => resetTimerState(prev, durationMs));
  }, []);

  const seekElapsed = useCallback((elapsedMs: number) => {
    const now = performance.now();
    setState((prev) => seekTimerElapsedState(prev, elapsedMs, now));
  }, []);

  const remainingSeconds = state.remainingMs / 1000;
  const elapsedSeconds = (state.durationMs - state.remainingMs) / 1000;

  return {
    state,
    status: state.status,
    durationMs: state.durationMs,
    remainingMs: state.remainingMs,
    remainingSeconds,
    elapsedSeconds,
    start,
    startFromScratch,
    pause,
    reset,
    seekElapsed,
  };
}
