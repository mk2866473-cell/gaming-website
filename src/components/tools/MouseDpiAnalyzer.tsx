/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mouse,
  Ruler,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Info,
  AlertTriangle,
  Play,
  Square,
  Sparkles,
  Calculator,
  Compass,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import {
  DistanceUnit,
  MouseDpiPass,
  calculateMeasuredDpi,
  calculateDpiDeviation,
  calculateCompensatedSensitivity
} from '../../data/pcAndDeviceToolsData';

export default function MouseDpiAnalyzer() {
  // Input settings
  const [distance, setDistance] = useState<number>(8);
  const [unit, setUnit] = useState<DistanceUnit>('inch');
  const [configuredDpi, setConfiguredDpi] = useState<number>(800);
  const [currentSens, setCurrentSens] = useState<number>(0.500);

  // Tracking state
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [liveCounts, setLiveCounts] = useState<number>(0);
  const [dragAxis, setDragAxis] = useState<'horizontal' | 'vector'>('horizontal');
  const [statusMessage, setStatusMessage] = useState<string>(
    'Click "Begin Measurement" to lock pointer, then drag your mouse across your ruler.'
  );

  // Passes history (up to 3 passes)
  const [passes, setPasses] = useState<MouseDpiPass[]>([]);

  // Refs for tracking
  const padRef = useRef<HTMLDivElement | null>(null);
  const isCapturingRef = useRef<boolean>(false);
  const currentCountsRef = useRef<number>(0);
  const passesRef = useRef<MouseDpiPass[]>(passes);
  passesRef.current = passes;
  const distanceRef = useRef<number>(distance);
  distanceRef.current = distance;
  const unitRef = useRef<DistanceUnit>(unit);
  unitRef.current = unit;

  // Manual verify tester drawer
  const [showManualVerifier, setShowManualVerifier] = useState<boolean>(false);
  const [manualCounts, setManualCounts] = useState<number>(6400);
  const [manualDistance, setManualDistance] = useState<number>(8);
  const [manualUnit, setManualUnit] = useState<DistanceUnit>('inch');

  // Complete a measurement pass
  const finishPass = () => {
    if (!isCapturingRef.current) return;
    isCapturingRef.current = false;
    setIsCapturing(false);

    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }

    const recordedCounts = currentCountsRef.current;
    if (recordedCounts <= 0) {
      setStatusMessage('Zero movement detected. Click Begin to try again.');
      return;
    }

    const activeDistance = distanceRef.current;
    const activeUnit = unitRef.current;
    const measured = calculateMeasuredDpi(recordedCounts, activeDistance, activeUnit);
    const nextId = passesRef.current.length + 1;

    setPasses((prev) => {
      if (prev.length >= 3) return prev;
      const newPass: MouseDpiPass = {
        id: prev.length + 1,
        counts: recordedCounts,
        distance: activeDistance,
        unit: activeUnit,
        measuredDpi: measured,
        timestamp: Date.now()
      };
      const next = [...prev, newPass];
      passesRef.current = next;
      return next;
    });
    setStatusMessage(`Pass ${nextId} recorded: ${recordedCounts.toLocaleString()} counts = ${measured} DPI.`);
  };

  // Handle pointer lock and mouse movement events
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isCapturingRef.current) return;
      const count =
        dragAxis === 'horizontal'
          ? Math.abs(e.movementX || 0)
          : Math.round(Math.hypot(e.movementX || 0, e.movementY || 0));

      if (count > 0) {
        currentCountsRef.current += count;
        setLiveCounts(currentCountsRef.current);
      }
    };

    const handlePointerLockChange = () => {
      const isLocked = document.pointerLockElement === padRef.current;
      if (!isLocked && isCapturingRef.current) {
        // Pointer lock released (e.g. Esc pressed or clicked)
        finishPass();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCapturingRef.current) {
        finishPass();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dragAxis]);

  // Start a measurement pass
  const startCapture = () => {
    if (passesRef.current.length >= 3) {
      setStatusMessage('Maximum 3 passes recorded. Reset passes to start a fresh set.');
      return;
    }

    currentCountsRef.current = 0;
    setLiveCounts(0);
    isCapturingRef.current = true;
    setIsCapturing(true);
    setStatusMessage('Dragging in progress: Move slowly across your ruler distance, then click again or press Esc.');

    // Request raw pointer lock on the pad where supported
    const el = padRef.current;
    if (el && typeof el.requestPointerLock === 'function') {
      const acquireLock = async () => {
        try {
          const maybePromise = (
            el.requestPointerLock as unknown as (opts?: { unadjustedMovement?: boolean }) => Promise<void> | void
          )({ unadjustedMovement: true });
          if (maybePromise && typeof (maybePromise as Promise<void>).then === 'function') {
            await maybePromise;
          }
        } catch {
          try {
            const fallbackPromise = el.requestPointerLock() as unknown as Promise<void> | void;
            if (fallbackPromise && typeof (fallbackPromise as Promise<void>).then === 'function') {
              await fallbackPromise;
            }
          } catch {
            if (isCapturingRef.current) {
              setStatusMessage('Pointer lock restricted: Tracking movements directly within test window. Click again when done.');
            }
          }
        }
      };
      void acquireLock();
    }
  };

  // Toggle capturing on pad click
  const handlePadClick = () => {
    if (isCapturing) {
      finishPass();
    } else {
      startCapture();
    }
  };

  // Clear all passes
  const handleResetPasses = () => {
    if (isCapturing) {
      isCapturingRef.current = false;
      setIsCapturing(false);
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
    }
    setPasses([]);
    setLiveCounts(0);
    currentCountsRef.current = 0;
    setStatusMessage('Ready for Pass 1: Set physical distance, align your mouse against a ruler, and click Begin.');
  };

  // Remove single pass
  const handleRemovePass = (id: number) => {
    setPasses((prev) => prev.filter((p) => p.id !== id).map((p, idx) => ({ ...p, id: idx + 1 })));
  };

  // Load a verified worked check into passes
  const handleLoadWorkedCheck = (checkNumber: 1 | 2 | 3) => {
    if (checkNumber === 1) {
      // Worked Check 1: 6,400 counts over 8 in -> 800 DPI
      setDistance(8);
      setUnit('inch');
      setConfiguredDpi(800);
      const measured = calculateMeasuredDpi(6400, 8, 'inch');
      setPasses([
        {
          id: 1,
          counts: 6400,
          distance: 8,
          unit: 'inch',
          measuredDpi: measured,
          timestamp: Date.now()
        }
      ]);
      setStatusMessage('Loaded Worked Check 1: 6,400 counts over 8 inches = exactly 800 DPI.');
    } else if (checkNumber === 2) {
      // Worked Check 2: 12,600 counts over 20 cm (7.874 in) -> 1,600 DPI
      setDistance(20);
      setUnit('cm');
      setConfiguredDpi(1600);
      const measured = calculateMeasuredDpi(12600, 20, 'cm');
      setPasses([
        {
          id: 1,
          counts: 12600,
          distance: 20,
          unit: 'cm',
          measuredDpi: measured,
          timestamp: Date.now()
        }
      ]);
      setStatusMessage('Loaded Worked Check 2: 12,600 counts over 20 cm (7.874 in) = exactly 1,600 DPI.');
    } else if (checkNumber === 3) {
      // Worked Check 3: Configured 800, measured 840 -> +5.0% dev, sens 0.500 -> 0.476
      setDistance(8);
      setUnit('inch');
      setConfiguredDpi(800);
      setCurrentSens(0.500);
      setPasses([
        {
          id: 1,
          counts: 6720, // 6720 / 8 = 840 DPI
          distance: 8,
          unit: 'inch',
          measuredDpi: 840,
          timestamp: Date.now()
        }
      ]);
      setStatusMessage('Loaded Worked Check 3: Configured 800 DPI, Measured 840 DPI (+5.0% deviation), Sens 0.500 -> 0.476.');
    }
  };

  // Calculations
  const averageMeasuredDpi = useMemo(() => {
    if (passes.length === 0) return 0;
    const sum = passes.reduce((acc, p) => acc + p.measuredDpi, 0);
    return Math.round(sum / passes.length / 10) * 10;
  }, [passes]);

  const activeDpi = averageMeasuredDpi > 0 ? averageMeasuredDpi : configuredDpi;

  const deviationPercentage = useMemo(() => {
    if (averageMeasuredDpi === 0 || configuredDpi === 0) return 0;
    return calculateDpiDeviation(averageMeasuredDpi, configuredDpi);
  }, [averageMeasuredDpi, configuredDpi]);

  const compensatedSens = useMemo(() => {
    if (averageMeasuredDpi === 0 || configuredDpi === 0 || currentSens === 0) {
      return currentSens;
    }
    return calculateCompensatedSensitivity(currentSens, configuredDpi, averageMeasuredDpi);
  }, [currentSens, configuredDpi, averageMeasuredDpi]);

  const manualCalculatedDpi = useMemo(() => {
    return calculateMeasuredDpi(manualCounts, manualDistance, manualUnit);
  }, [manualCounts, manualDistance, manualUnit]);

  return (
    <div className="space-y-8">
      {/* 1. Header & Protocol Context Notice */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Mouse className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
                Mouse True DPI Analyzer
              </h2>
              <p className="text-xs text-[var(--muted)] font-mono">
                HTML5 Pointer Lock Raw Sensor Benchmarking · 3-Pass Averaging
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetPasses}
              className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Passes</span>
            </button>
          </div>
        </div>

        {/* Protocol Protocol Banner */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-xs text-[var(--text-soft)] space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-400">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Honest Measurement Protocol (Follow for Reliable Data)</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[var(--muted)] leading-relaxed pl-1">
            <li>
              <strong className="text-[var(--text-soft)]">Turn off Windows Pointer Acceleration:</strong> In Control Panel &gt; Mouse &gt; Pointer Options, uncheck <em>&quot;Enhance pointer precision&quot;</em>.
            </li>
            <li>
              <strong className="text-[var(--text-soft)]">Use a physical ruler or tape:</strong> Place a rigid ruler along your mousepad. Start with the edge of the mouse shell aligned at 0.
            </li>
            <li>
              <strong className="text-[var(--text-soft)]">Move slowly and steadily:</strong> Drag the mouse in one continuous straight line to the end mark, then click to finish.
            </li>
            <li>
              <strong className="text-[var(--text-soft)]">Average 3 passes:</strong> Physical human hand placement carries small start/stop variance. Completing 3 passes averages it out.
            </li>
            <li>
              <strong className="text-[var(--text-soft)]">Optical sensor variance context:</strong> Deviations of 1% to 6% are completely normal manufacturing lens tolerances, not a broken sensor.
            </li>
          </ul>
        </div>
      </div>

      {/* 2. Setup Inputs & Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Physical Drag Distance */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-emerald-400" />
              Physical Drag Distance
            </span>
            <span className="font-mono text-emerald-400">
              {unit === 'inch' ? `${distance} in` : `${distance} cm`}
            </span>
          </label>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={100}
              step={0.5}
              value={distance}
              onChange={(e) => setDistance(Math.max(0.5, parseFloat(e.target.value) || 1))}
              disabled={isCapturing}
              className="flex-1 bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono text-[var(--text)] focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <div className="flex rounded-xl bg-[var(--bg)] border border-[var(--border)] p-1">
              <button
                type="button"
                onClick={() => setUnit('inch')}
                disabled={isCapturing}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  unit === 'inch'
                    ? 'bg-emerald-500 text-black shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                in
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                disabled={isCapturing}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  unit === 'cm'
                    ? 'bg-emerald-500 text-black shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                cm
              </button>
            </div>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            {unit === 'inch'
              ? 'Recommended: 8 inches (standard mousepad width)'
              : 'Recommended: 20 cm (equivalent to 7.874 inches)'}
          </p>
        </div>

        {/* Configured / Nominal Mouse DPI */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Configured Mouse DPI
            </span>
            <span className="font-mono text-cyan-400">{configuredDpi} DPI</span>
          </label>

          <input
            type="number"
            min={100}
            max={32000}
            step={50}
            value={configuredDpi}
            onChange={(e) => setConfiguredDpi(Math.max(50, parseInt(e.target.value, 10) || 800))}
            disabled={isCapturing}
            className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono text-[var(--text)] focus:outline-none focus:border-cyan-500 transition-colors"
          />

          <div className="flex flex-wrap gap-1.5 pt-1">
            {[400, 800, 1200, 1600, 3200].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setConfiguredDpi(preset)}
                disabled={isCapturing}
                className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                  configuredDpi === preset
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold'
                    : 'bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)] border border-[var(--border)]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Drag Axis Selection */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-violet-400" />
              Motion Tracking Axis
            </span>
            <span className="font-mono text-violet-400">
              {dragAxis === 'horizontal' ? 'Horizontal (X)' : 'Vector (X+Y)'}
            </span>
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDragAxis('horizontal')}
              disabled={isCapturing}
              className={`p-2.5 rounded-xl border text-left transition-colors ${
                dragAxis === 'horizontal'
                  ? 'bg-violet-500/10 border-violet-500/40 text-violet-400 font-bold'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <div className="text-xs">Horizontal (X)</div>
              <div className="text-[10px] text-[var(--muted)] mt-0.5">Standard Ruler Drag</div>
            </button>

            <button
              type="button"
              onClick={() => setDragAxis('vector')}
              disabled={isCapturing}
              className={`p-2.5 rounded-xl border text-left transition-colors ${
                dragAxis === 'vector'
                  ? 'bg-violet-500/10 border-violet-500/40 text-violet-400 font-bold'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <div className="text-xs">Vector (Hypotenuse)</div>
              <div className="text-[10px] text-[var(--muted)] mt-0.5">Any Angle Drag</div>
            </button>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Horizontal tracks left-to-right ruler movement while ignoring minor vertical wobble.
          </p>
        </div>
      </div>

      {/* 3. Interactive Pointer Lock Drag Pad */}
      <div className="space-y-3">
        <div
          ref={padRef}
          onClick={handlePadClick}
          className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer select-none overflow-hidden ${
            isCapturing
              ? 'bg-emerald-950/20 border-emerald-500 shadow-xl shadow-emerald-950/30 ring-2 ring-emerald-500/20'
              : passes.length >= 3
              ? 'bg-[var(--surface)] border-[var(--border)] opacity-80 cursor-default'
              : 'bg-[var(--surface)] border-[var(--border)] hover:border-emerald-500/50 hover:bg-[var(--surface-raised)]'
          }`}
        >
          <div className="max-w-xl mx-auto space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
              {isCapturing ? (
                <Square className="w-8 h-8 text-emerald-400 animate-pulse" />
              ) : (
                <Play className="w-8 h-8 text-emerald-400 ml-1" />
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
                {isCapturing
                  ? 'Recording Movement...'
                  : passes.length >= 3
                  ? '3 Passes Completed'
                  : `Begin Pass ${passes.length + 1} of 3`}
              </h3>
              <p className="text-sm text-[var(--text-soft)]">
                {isCapturing
                  ? 'Pointer Locked: Drag steadily across your ruler. Click pad again or press Esc when you reach the distance marker.'
                  : passes.length >= 3
                  ? 'You have recorded all 3 passes. Review your averaged true DPI below or click Reset.'
                  : 'Click anywhere inside this area to lock the pointer and begin counting sensor counts.'}
              </p>
            </div>

            {/* Live Counts Display */}
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 inline-block min-w-[260px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                {isCapturing ? 'Live Sensor Counts' : 'Last Recorded Counts'}
              </span>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400 tabular-nums my-1">
                {liveCounts.toLocaleString()}
              </div>
              <span className="text-xs text-[var(--muted)] font-mono">
                Counts recorded during active stroke
              </span>
            </div>
          </div>
        </div>

        {/* Status text */}
        <div className="flex items-center justify-between text-xs text-[var(--muted)] px-2 font-mono">
          <span>{statusMessage}</span>
          <span>Passes: {passes.length} / 3</span>
        </div>
      </div>

      {/* 4. Multi-Pass Table & Live Results */}
      {passes.length > 0 && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg sm:text-xl font-bold text-[var(--text)]">
                Measurement Passes &amp; True Sensor DPI
              </h3>
            </div>
            <span className="text-xs font-mono text-[var(--muted)]">
              {passes.length} {passes.length === 1 ? 'pass' : 'passes'} recorded
            </span>
          </div>

          {/* Individual Passes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {passes.map((pass) => {
              const passDev = calculateDpiDeviation(pass.measuredDpi, configuredDpi);
              return (
                <div
                  key={pass.id}
                  className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400">
                      Pass #{pass.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemovePass(pass.id)}
                      className="text-xs text-[var(--muted)] hover:text-rose-400 font-mono transition-colors"
                      title="Delete this pass"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
                    {pass.measuredDpi} <span className="text-sm font-normal text-[var(--muted)]">DPI</span>
                  </div>

                  <div className="text-xs text-[var(--muted)] font-mono space-y-0.5">
                    <div>Counts: {pass.counts.toLocaleString()}</div>
                    <div>Distance: {pass.distance} {pass.unit}</div>
                    <div className={passDev >= 0 ? 'text-amber-400' : 'text-cyan-400'}>
                      Deviation: {passDev >= 0 ? `+${passDev}%` : `${passDev}%`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Multi-Pass Average Summary Banner */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] block">
                Configured DPI
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 mt-1">
                {configuredDpi}
              </div>
              <span className="text-[11px] text-[var(--muted)]">Software setting</span>
            </div>

            <div className="p-2 border-t sm:border-t-0 sm:border-x border-[var(--border)]">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] block">
                Measured True DPI
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 mt-1">
                {averageMeasuredDpi}
              </div>
              <span className="text-[11px] text-[var(--muted)]">
                {passes.length > 1 ? `Average of ${passes.length} passes` : 'Single pass result'}
              </span>
            </div>

            <div className="p-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] block">
                Sensor Deviation
              </span>
              <div
                className={`text-2xl sm:text-3xl font-extrabold font-mono mt-1 ${
                  Math.abs(deviationPercentage) <= 3
                    ? 'text-emerald-400'
                    : Math.abs(deviationPercentage) <= 6
                    ? 'text-amber-400'
                    : 'text-rose-400'
                }`}
              >
                {deviationPercentage >= 0 ? `+${deviationPercentage}%` : `${deviationPercentage}%`}
              </div>
              <span className="text-[11px] text-[var(--muted)]">
                {Math.abs(deviationPercentage) <= 6 ? 'Normal lens tolerance' : 'Notable variance'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 5. Compensated In-Game Sensitivity Helper */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Compensated Sensitivity Helper
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-[var(--text-soft)] leading-relaxed">
          Because real optical sensors deviate slightly from rated DPI, your in-game crosshair travels faster or slower than intended.
          This helper scales your in-game slider to keep your physical 360° turn distance identical to your target muscle memory.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] block">
              Current In-Game Sensitivity
            </label>
            <input
              type="number"
              min={0.001}
              max={10}
              step={0.01}
              value={currentSens}
              onChange={(e) => setCurrentSens(Math.max(0.001, parseFloat(e.target.value) || 0.5))}
              className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono text-[var(--text)] focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <span className="text-[11px] text-[var(--muted)]">e.g. 0.500 in CS2 / Valorant / Apex</span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] block">
              Compensated Sensitivity
            </label>
            <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-xl font-extrabold font-mono text-cyan-400">
              {compensatedSens}
            </div>
            <span className="text-[11px] text-[var(--muted)]">
              {compensatedSens < currentSens
                ? `Lowered by ${Math.abs(Math.round((1 - compensatedSens / currentSens) * 1000) / 10)}% to offset higher true DPI`
                : compensatedSens > currentSens
                ? `Raised by ${Math.abs(Math.round((compensatedSens / currentSens - 1) * 1000) / 10)}% to offset lower true DPI`
                : 'Identical (0% deviation)'}
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5 text-xs text-[var(--text-soft)] space-y-1">
            <span className="font-bold text-[var(--text)] block">Formula:</span>
            <code className="text-[11px] text-cyan-400 font-mono block">
              Sens × (Configured / Measured)
            </code>
            <p className="text-[11px] text-[var(--muted)] mt-1">
              At {configuredDpi} configured &amp; {averageMeasuredDpi > 0 ? averageMeasuredDpi : configuredDpi} measured DPI,
              set in-game slider to <strong className="text-cyan-400">{compensatedSens}</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* 6. Worked Benchmark Test Cases (§3A Verified Checks) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Verified Benchmark Checks (§3A Worked Protocol)
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Click any verified test case to load its exact counts, distance, and math formulas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowManualVerifier((prev) => !prev)}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold underline cursor-pointer"
          >
            {showManualVerifier ? 'Hide Manual Count Input' : 'Open Manual Count Calculator'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Check 1 */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400">Worked Check 1</span>
              <button
                type="button"
                onClick={() => handleLoadWorkedCheck(1)}
                className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--border)] text-[11px] font-bold text-[var(--text)] transition-colors"
              >
                Load
              </button>
            </div>
            <p className="text-[var(--text-soft)]">
              <strong>6,400 counts</strong> over <strong>8 inches</strong> measures exactly <strong>800 DPI</strong>.
            </p>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              6400 / 8 = 800 DPI (0.0% dev)
            </div>
          </div>

          {/* Check 2 */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-400">Worked Check 2</span>
              <button
                type="button"
                onClick={() => handleLoadWorkedCheck(2)}
                className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--border)] text-[11px] font-bold text-[var(--text)] transition-colors"
              >
                Load
              </button>
            </div>
            <p className="text-[var(--text-soft)]">
              <strong>12,600 counts</strong> over <strong>20 cm</strong> (7.874 in) measures <strong>1,600 DPI</strong>.
            </p>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              12600 / 7.874 = 1600.2 → 1,600 DPI
            </div>
          </div>

          {/* Check 3 */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-violet-400">Worked Check 3</span>
              <button
                type="button"
                onClick={() => handleLoadWorkedCheck(3)}
                className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--border)] text-[11px] font-bold text-[var(--text)] transition-colors"
              >
                Load
              </button>
            </div>
            <p className="text-[var(--text-soft)]">
              Configured 800, measured 840 (+5.0% dev); sens 0.500 → compensated <strong>0.476</strong>.
            </p>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              0.500 × (800 / 840) = 0.476
            </div>
          </div>
        </div>

        {/* Optional Manual Count Verifier Drawer */}
        {showManualVerifier && (
          <div className="mt-4 pt-4 border-t border-[var(--border)] bg-[var(--bg)] rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold text-[var(--text)] block">
              Manual Count Calculator (Enter counts directly without dragging)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="text-[11px] text-[var(--muted)] block mb-1">Counts</label>
                <input
                  type="number"
                  value={manualCounts}
                  onChange={(e) => setManualCounts(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[var(--text)]"
                />
              </div>
              <div>
                <label className="text-[11px] text-[var(--muted)] block mb-1">Distance</label>
                <input
                  type="number"
                  value={manualDistance}
                  onChange={(e) => setManualDistance(parseFloat(e.target.value) || 1)}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[var(--text)]"
                />
              </div>
              <div>
                <label className="text-[11px] text-[var(--muted)] block mb-1">Unit</label>
                <select
                  value={manualUnit}
                  onChange={(e) => setManualUnit(e.target.value as DistanceUnit)}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[var(--text)]"
                >
                  <option value="inch">Inches (in)</option>
                  <option value="cm">Centimeters (cm)</option>
                </select>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-2 text-center">
                <span className="text-[10px] text-[var(--muted)] block">Calculated DPI</span>
                <span className="text-base font-bold font-mono text-emerald-400">
                  {manualCalculatedDpi} DPI
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
