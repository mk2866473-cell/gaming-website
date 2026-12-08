/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gamepad2, Vibrate, Square, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import {
  VIBRATION_PATTERNS,
  VibrationPatternKey,
  DualRumbleEffectStep
} from '../../data/pcAndDeviceToolsData';

interface VibrationActuatorLike {
  playEffect?: (
    type: string,
    params: {
      startDelay?: number;
      duration: number;
      weakMagnitude: number;
      strongMagnitude: number;
    }
  ) => Promise<string>;
  reset?: () => Promise<string>;
}

type GamepadWithVibration = Gamepad & {
  vibrationActuator?: VibrationActuatorLike | null;
};

interface ConnectedControllerInfo {
  index: number;
  id: string;
  mapping: string;
  hasPlayEffect: boolean;
  hasReset: boolean;
}

function readControllers(): ConnectedControllerInfo[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  const rawList = navigator.getGamepads();
  const list: ConnectedControllerInfo[] = [];
  for (let i = 0; i < rawList.length; i++) {
    const pad = rawList[i] as GamepadWithVibration | null;
    if (!pad || !pad.connected) continue;
    const actuator = pad.vibrationActuator;
    list.push({
      index: pad.index,
      id: pad.id || `Controller ${pad.index}`,
      mapping: pad.mapping || 'non-standard',
      hasPlayEffect: Boolean(actuator && typeof actuator.playEffect === 'function'),
      hasReset: Boolean(actuator && typeof actuator.reset === 'function')
    });
  }
  return list;
}

function getLiveGamepadByIndex(index: number): GamepadWithVibration | null {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return null;
  }
  const rawList = navigator.getGamepads();
  const direct = rawList[index] as GamepadWithVibration | null | undefined;
  if (direct && direct.connected) return direct;

  for (let i = 0; i < rawList.length; i++) {
    const candidate = rawList[i] as GamepadWithVibration | null;
    if (candidate && candidate.connected) return candidate;
  }
  return null;
}

export default function ControllerVibrationTest() {
  const [controllers, setControllers] = useState<ConnectedControllerInfo[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activePattern, setActivePattern] = useState<VibrationPatternKey | null>(null);
  const [activeWeakMag, setActiveWeakMag] = useState<number>(0);
  const [activeStrongMag, setActiveStrongMag] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [runtimeWarning, setRuntimeWarning] = useState<string>('');

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const rafRef = useRef<number | null>(null);
  const prevSignatureRef = useRef<string>('');

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const syncControllers = useCallback(() => {
    const list = readControllers();
    const signature = list
      .map((c) => `${c.index}:${c.id}:${c.hasPlayEffect ? '1' : '0'}:${c.hasReset ? '1' : '0'}`)
      .join('|');
    if (signature !== prevSignatureRef.current) {
      prevSignatureRef.current = signature;
      setControllers(list);
      if (list.length > 0) {
        setSelectedIndex((prev) => (list.some((c) => c.index === prev) ? prev : list[0].index));
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const poll = () => {
      if (!active) return;
      syncControllers();
      rafRef.current = requestAnimationFrame(poll);
    };

    syncControllers();
    rafRef.current = requestAnimationFrame(poll);

    const onChange = () => syncControllers();
    window.addEventListener('gamepadconnected', onChange);
    window.addEventListener('gamepaddisconnected', onChange);

    return () => {
      active = false;
      clearScheduledTimers();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      window.removeEventListener('gamepadconnected', onChange);
      window.removeEventListener('gamepaddisconnected', onChange);
    };
  }, [clearScheduledTimers, syncControllers]);

  const activeController =
    controllers.find((c) => c.index === selectedIndex) ?? controllers[0] ?? null;

  const canVibrate = Boolean(activeController && activeController.hasPlayEffect);

  const stopVibration = useCallback(async () => {
    clearScheduledTimers();
    setActivePattern(null);
    setActiveWeakMag(0);
    setActiveStrongMag(0);
    setRuntimeWarning('');

    const pad = activeController ? getLiveGamepadByIndex(activeController.index) : null;
    const actuator = pad?.vibrationActuator;
    if (!actuator) {
      setStatusMessage('Stopped active rumble playback.');
      return;
    }

    try {
      if (typeof actuator.reset === 'function') {
        await actuator.reset();
      } else if (typeof actuator.playEffect === 'function') {
        await actuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: 10,
          weakMagnitude: 0.0,
          strongMagnitude: 0.0
        });
      }
      setStatusMessage('Vibration stopped.');
    } catch {
      setStatusMessage('Cleared pending rumble steps.');
    }
  }, [activeController, clearScheduledTimers]);

  const triggerStepOnActuator = useCallback(
    async (
      controllerIdx: number,
      patternKey: VibrationPatternKey,
      step: DualRumbleEffectStep,
      stepNumber: number,
      totalSteps: number
    ) => {
      const pad = getLiveGamepadByIndex(controllerIdx);
      const actuator = pad?.vibrationActuator;
      if (!actuator || typeof actuator.playEffect !== 'function') {
        clearScheduledTimers();
        setActivePattern(null);
        setActiveWeakMag(0);
        setActiveStrongMag(0);
        setRuntimeWarning('This controller/browser does not expose vibration to web pages');
        return;
      }

      setActiveWeakMag(step.weakMagnitude);
      setActiveStrongMag(step.strongMagnitude);
      setStatusMessage(
        totalSteps > 1
          ? `Running ${VIBRATION_PATTERNS[patternKey].label}: pulse ${stepNumber} of ${totalSteps} (${step.duration} ms)`
          : `Running ${VIBRATION_PATTERNS[patternKey].label}: weak ${step.weakMagnitude.toFixed(1)} · strong ${step.strongMagnitude.toFixed(1)} (${step.duration} ms)`
      );

      try {
        await actuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: step.duration,
          weakMagnitude: step.weakMagnitude,
          strongMagnitude: step.strongMagnitude
        });
      } catch {
        setRuntimeWarning(
          'Browser or controller rejected the dual-rumble command. Driver or browser support may be limited.'
        );
      }
    },
    [clearScheduledTimers]
  );

  const runPattern = useCallback(
    async (patternKey: VibrationPatternKey) => {
      if (!activeController || !activeController.hasPlayEffect) return;

      clearScheduledTimers();
      setRuntimeWarning('');

      // Reset any active effect immediately before starting the new command
      const pad = getLiveGamepadByIndex(activeController.index);
      const actuator = pad?.vibrationActuator;
      if (!actuator || typeof actuator.playEffect !== 'function') {
        setRuntimeWarning('This controller/browser does not expose vibration to web pages');
        return;
      }

      if (typeof actuator.reset === 'function') {
        try {
          await actuator.reset();
        } catch {
          // Proceed to playEffect if reset rejects
        }
      }

      const pattern = VIBRATION_PATTERNS[patternKey];
      setActivePattern(patternKey);

      const targetIndex = activeController.index;
      const steps = pattern.steps;

      steps.forEach((step, idx) => {
        const startTimer = setTimeout(() => {
          void triggerStepOnActuator(targetIndex, patternKey, step, idx + 1, steps.length);
        }, step.startDelay);
        timersRef.current.push(startTimer);

        // Clear live meter between pulse gaps
        if (idx < steps.length - 1) {
          const gapStartTimer = setTimeout(() => {
            setActiveWeakMag(0);
            setActiveStrongMag(0);
          }, step.startDelay + step.duration);
          timersRef.current.push(gapStartTimer);
        }
      });

      const lastStep = steps[steps.length - 1];
      const endMs = lastStep.startDelay + lastStep.duration;
      const doneTimer = setTimeout(() => {
        setActivePattern(null);
        setActiveWeakMag(0);
        setActiveStrongMag(0);
        setStatusMessage(`Completed ${pattern.label} (${pattern.summary}).`);
      }, endMs);
      timersRef.current.push(doneTimer);
    },
    [activeController, clearScheduledTimers, triggerStepOnActuator]
  );

  useEffect(() => {
    clearScheduledTimers();
    setActivePattern(null);
    setActiveWeakMag(0);
    setActiveStrongMag(0);
    setRuntimeWarning('');
    setStatusMessage('');
  }, [activeController?.index, clearScheduledTimers]);

  const apiSupported = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Vibrate className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Controller Dual-Rumble Motor Tester
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Independently test weak and strong rumble actuators via the browser vibrationActuator API
            </p>
          </div>
        </div>

        {controllers.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="vibration-controller-select" className="text-xs text-[var(--muted)]">
              Active Slot:
            </label>
            <select
              id="vibration-controller-select"
              value={activeController?.index ?? 0}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
            >
              {controllers.map((c) => (
                <option key={c.index} value={c.index}>
                  Slot {c.index + 1}: {c.id.slice(0, 32)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Unsupported Browser Guard */}
      {!apiSupported && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            This browser does not expose the Gamepad API (navigator.getGamepads). Try a current desktop
            Chromium-based browser with USB or Bluetooth controller permissions enabled.
          </span>
        </div>
      )}

      {/* Waiting vs Connected State */}
      {!activeController ? (
        <div className="p-10 rounded-2xl bg-[var(--bg)] border border-dashed border-[var(--border)] text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center mx-auto">
            <Gamepad2 className="w-7 h-7 text-[var(--primary-light)]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Connect your controller and press any button
          </p>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-md mx-auto leading-relaxed">
            Browsers keep connected gamepads hidden until you press a button or move a stick. Once detected,
            this tool checks whether dual-rumble vibration is exposed by your controller and browser.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Controller Banner */}
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--muted)]">
                Connected Controller (Slot {activeController.index + 1} · {activeController.mapping})
              </div>
              <div className="text-sm font-bold text-[var(--text)] font-mono truncate mt-0.5">
                {activeController.id}
              </div>
            </div>

            {canVibrate ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>vibrationActuator.playEffect ready</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-300 shrink-0">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>No vibration actuator exposed</span>
              </div>
            )}
          </div>

          {/* Honest Missing Actuator Banner */}
          {!canVibrate && (
            <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-500/40 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-rose-200">
                  This controller/browser does not expose vibration to web pages
                </p>
                <p className="text-xs text-[var(--text-soft)] leading-relaxed">
                  All motor test controls stay disabled because no{' '}
                  <code className="font-mono text-rose-200">gamepad.vibrationActuator.playEffect</code>{' '}
                  interface is exposed. Dual-rumble support varies by controller hardware, connection mode,
                  and browser.
                </p>
              </div>
            </div>
          )}

          {/* Runtime rejection warning if playEffect fails */}
          {runtimeWarning && canVibrate && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{runtimeWarning}</span>
            </div>
          )}

          {/* Pattern Trigger Buttons */}
          <div className="p-5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text)]">Rumble Test Patterns</h3>
              <span className="text-xs font-mono text-[var(--muted)]">
                Effect type: dual-rumble
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {(Object.keys(VIBRATION_PATTERNS) as VibrationPatternKey[]).map((key) => {
                const pattern = VIBRATION_PATTERNS[key];
                const isActive = activePattern === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!canVibrate}
                    onClick={() => void runPattern(key)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      !canVibrate
                        ? 'bg-[var(--surface)]/40 border-[var(--border)]/60 opacity-45 cursor-not-allowed'
                        : isActive
                        ? 'bg-violet-600/20 border-violet-400 ring-1 ring-violet-400/50 cursor-pointer'
                        : 'bg-[var(--surface-raised)]/60 border-[var(--border)] hover:border-violet-500/60 hover:bg-[var(--surface-raised)] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--text)]">{pattern.label}</span>
                      <Vibrate
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[var(--primary-light)]' : 'text-[var(--muted)]'
                        }`}
                      />
                    </div>
                    <p className="text-[11px] font-mono text-[var(--muted)] mt-1.5 leading-snug">
                      {pattern.summary}
                    </p>
                  </button>
                );
              })}

              <button
                type="button"
                disabled={!canVibrate}
                onClick={() => void stopVibration()}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  !canVibrate
                    ? 'bg-[var(--surface)]/40 border-[var(--border)]/60 opacity-45 cursor-not-allowed'
                    : 'bg-rose-950/30 border-rose-500/40 hover:border-rose-400 hover:bg-rose-950/50 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-rose-200">Stop</span>
                  <Square className="w-4 h-4 text-rose-400 shrink-0" />
                </div>
                <p className="text-[11px] font-mono text-rose-300/80 mt-1.5 leading-snug">
                  Cancel active pulses and reset motors
                </p>
              </button>
            </div>

            {/* Live Motor Activity Readout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text)]">Weak Motor (High-Frequency)</span>
                  <span className="font-mono font-bold text-[var(--primary-light)]">
                    weakMagnitude: {activeWeakMag.toFixed(1)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg)] border border-[var(--border)] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-75 ${
                      activeWeakMag > 0 ? 'w-full bg-violet-500' : 'w-0 bg-violet-500'
                    }`}
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text)]">Strong Motor (Low-Frequency)</span>
                  <span className="font-mono font-bold text-cyan-300">
                    strongMagnitude: {activeStrongMag.toFixed(1)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg)] border border-[var(--border)] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-75 ${
                      activeStrongMag > 0 ? 'w-full bg-cyan-400' : 'w-0 bg-cyan-400'
                    }`}
                  />
                </div>
              </div>
            </div>

            {statusMessage && (
              <p className="text-xs font-mono text-[var(--text-soft)]">{statusMessage}</p>
            )}
          </div>
        </div>
      )}

      {/* Educational Plain Note */}
      <div className="p-4 rounded-xl bg-[var(--surface-raised)]/40 border border-[var(--border)] flex items-start gap-2.5 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <span>
          This test confirms both rumble motors inside your controller actually respond—a dead weak motor is a
          common hardware fault that game menus rarely isolate. Availability and motor strength depend on the
          controller and web browser.
        </span>
      </div>
    </div>
  );
}
