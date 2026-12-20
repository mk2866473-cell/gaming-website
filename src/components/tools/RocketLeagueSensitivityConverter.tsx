/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Sliders,
  Gamepad2,
  Keyboard,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  ArrowRightLeft,
  Info,
  Sparkles,
} from 'lucide-react';

export type InputDeviceType = 'controller' | 'keyboard';
export type ControllerProfile = 'ps5' | 'ps4' | 'xbox-series' | 'hall-effect' | 'custom';

interface ControllerPresetInfo {
  id: ControllerProfile;
  label: string;
  typicalDeadzone: number;
  note: string;
}

const CONTROLLER_PROFILES: ControllerPresetInfo[] = [
  {
    id: 'ps5',
    label: 'PS5 DualSense',
    typicalDeadzone: 0.06,
    note: 'Precise stock tension; 0.05–0.08 deadzone prevents most micro-drift.',
  },
  {
    id: 'ps4',
    label: 'PS4 DualShock 4',
    typicalDeadzone: 0.05,
    note: 'Popular RLCS choice; handles 0.05–0.07 well until potentiometers wear.',
  },
  {
    id: 'xbox-series',
    label: 'Xbox Series / One',
    typicalDeadzone: 0.08,
    note: 'Slightly looser center tension; 0.07–0.10 recommended if slight drift appears.',
  },
  {
    id: 'hall-effect',
    label: 'Hall-Effect / TMR Pad',
    typicalDeadzone: 0.04,
    note: 'Magnetic sensors allow ultra-low 0.03–0.05 deadzones without potentiometer drift.',
  },
  {
    id: 'custom',
    label: 'Custom / Other Pad',
    typicalDeadzone: 0.07,
    note: 'Manual deadzone calibration.',
  },
];

interface ProSensPreset {
  name: string;
  steer: number;
  aerial: number;
  deadzone: number;
  dodge: number;
  note: string;
}

const PRO_SENS_PRESETS: ProSensPreset[] = [
  { name: 'Zen (Est.)', steer: 1.4, aerial: 1.4, deadzone: 0.05, dodge: 0.7, note: 'Balanced 1.40 / 0.05' },
  { name: 'Vatira (Est.)', steer: 1.35, aerial: 1.35, deadzone: 0.05, dodge: 0.7, note: 'Precision control' },
  { name: 'Firstkiller (Est.)', steer: 1.5, aerial: 1.5, deadzone: 0.07, dodge: 0.65, note: 'Fast 1s/3s pivots' },
  { name: 'Daniel (Est.)', steer: 1.3, aerial: 1.3, deadzone: 0.06, dodge: 0.7, note: 'Steady aerial control' },
  { name: 'ApparentlyJack (Est.)', steer: 1.3, aerial: 1.3, deadzone: 0.07, dodge: 0.8, note: 'High dodge safety' },
];

export default function RocketLeagueSensitivityConverter() {
  const [device, setDevice] = useState<InputDeviceType>('controller');
  const [controllerProfile, setControllerProfile] = useState<ControllerProfile>('ps5');
  const [steeringSens, setSteeringSens] = useState<number>(1.4);
  const [aerialSens, setAerialSens] = useState<number>(1.4);
  const [controllerDeadzone, setControllerDeadzone] = useState<number>(0.07);
  const [dodgeDeadzone, setDodgeDeadzone] = useState<number>(0.7);
  const [targetDeadzone, setTargetDeadzone] = useState<number>(0.05);
  const [keyboardAccelTime, setKeyboardAccelTime] = useState<number>(0.0);
  const [keyboardAerialSafety, setKeyboardAerialSafety] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  const handleProfileChange = (id: ControllerProfile) => {
    setControllerProfile(id);
    const prof = CONTROLLER_PROFILES.find((p) => p.id === id);
    if (prof) {
      setTargetDeadzone(prof.typicalDeadzone);
    }
  };

  // Mathematical stick-response analysis
  const analysis = useMemo(() => {
    const d = Math.max(0, Math.min(0.6, controllerDeadzone));
    const dTarget = Math.max(0, Math.min(0.6, targetDeadzone));
    const steer = Math.max(1.0, Math.min(10.0, steeringSens));
    const aerial = Math.max(1.0, Math.min(10.0, aerialSens));
    const dodge = Math.max(0.1, Math.min(1.0, dodgeDeadzone));

    // Active stick range before clamping at 100% output:
    // output = S * ((r - d) / (1 - d)) => hits 1.0 at r_max = d + (1 - d) / S
    const activeRange = Math.max(0.01, 1 - d);
    const steerSaturationStick = Math.min(1.0, d + activeRange / steer);
    const aerialSaturationStick = Math.min(1.0, d + activeRange / aerial);

    // Mid-stick (50% deflection) output
    const steerMidOutput = Math.min(1.0, Math.max(0, steer * ((0.5 - d) / activeRange)));
    const aerialMidOutput = Math.min(1.0, Math.max(0, aerial * ((0.5 - d) / activeRange)));

    // Equivalent sensitivity if switching to targetDeadzone while preserving 100% saturation stick travel:
    // dTarget + (1 - dTarget)/S_eq = r_sat  => S_eq = (1 - dTarget) / max(0.05, r_sat - dTarget)
    const eqSteer = Math.max(
      1.0,
      Math.min(10.0, (1 - dTarget) / Math.max(0.05, steerSaturationStick - dTarget))
    );
    const eqAerial = Math.max(
      1.0,
      Math.min(10.0, (1 - dTarget) / Math.max(0.05, aerialSaturationStick - dTarget))
    );

    // Flags
    let dzStatus: 'low' | 'optimal' | 'moderate' | 'high' = 'optimal';
    let dzTitle = 'Optimal Pro Range (0.04 – 0.10)';
    let dzMessage =
      'Responsive inner-stick micro-adjustments for air dribbles and kickoff alignment with minimal drift risk.';
    if (d < 0.04) {
      dzStatus = 'low';
      dzTitle = 'Too Low — High Stick Drift Risk (< 0.04)';
      dzMessage =
        'Deadzones below 0.04 often trigger phantom turning on worn potentiometers, pulling straight kickoffs or flip cancels off-axis.';
    } else if (d > 0.18) {
      dzStatus = 'high';
      dzTitle = 'Too High — Sluggish Response (> 0.18)';
      dzMessage =
        `You lose ${(d * 100).toFixed(0)}% of inner stick travel before steering registers, creating heavy car feel and slow shadow defense.`;
    } else if (d > 0.10) {
      dzStatus = 'moderate';
      dzTitle = 'Slightly High — Extra Travel Required (0.11 – 0.18)';
      dzMessage =
        'Masks moderate stick drift safely, but delays rapid micro-corrections compared to standard 0.05–0.10 settings.';
    }

    let dodgeStatus: 'low' | 'optimal' | 'high' = 'optimal';
    let dodgeTitle = 'Optimal Pro Range (0.50 – 0.85)';
    let dodgeMessage =
      'Clean separation between fast double-jump aerials and intentional flips or speedflips.';
    if (dodge < 0.45) {
      dodgeStatus = 'low';
      dodgeTitle = 'Too Low — Accidental Backflip Risk (< 0.45)';
      dodgeMessage =
        'Tapping jump while holding slight pitch backward can trigger unwanted backflips instead of clean double-jump aerials.';
    } else if (dodge > 0.85) {
      dodgeStatus = 'high';
      dodgeTitle = 'Very High — Heavy Flip Requirement (> 0.85)';
      dodgeMessage =
        'Requires jamming the stick nearly to the outer rim to dodge, which can cause missed speedflips or diagonal flips.';
    }

    let sensStatus: 'optimal' | 'high' = 'optimal';
    let sensTitle = 'Controlled Pro Range (1.10 – 2.20)';
    let sensMessage =
      'High enough to reach 100% turn/air-roll speed smoothly without sacrificing fine dribble touches.';
    if (steer > 2.5 || aerial > 2.5) {
      sensStatus = 'high';
      sensTitle = 'Very High Sensitivity (> 2.50)';
      sensMessage =
        `Stick saturates at only ~${(Math.min(steerSaturationStick, aerialSaturationStick) * 100).toFixed(0)}% deflection; small thumb twitches cause sharp over-rotation.`;
    }

    return {
      d,
      dTarget,
      steer,
      aerial,
      dodge,
      steerSaturationStick,
      aerialSaturationStick,
      steerMidOutput,
      aerialMidOutput,
      eqSteer,
      eqAerial,
      dzStatus,
      dzTitle,
      dzMessage,
      dodgeStatus,
      dodgeTitle,
      dodgeMessage,
      sensStatus,
      sensTitle,
      sensMessage,
    };
  }, [controllerDeadzone, targetDeadzone, steeringSens, aerialSens, dodgeDeadzone]);

  const summaryString = useMemo(() => {
    if (device === 'keyboard') {
      return `Input: Keyboard & Mouse | Steering Sens: ${steeringSens.toFixed(2)} | Aerial Sens: ${aerialSens.toFixed(2)} | Keyboard Input Accel Time: ${keyboardAccelTime.toFixed(2)}s | Keyboard Aerial Safety: ${keyboardAerialSafety ? 'On' : 'Off'}`;
    }
    return `Input: Controller | Steering Sens: ${steeringSens.toFixed(2)} | Aerial Sens: ${aerialSens.toFixed(2)} | Controller Deadzone: ${controllerDeadzone.toFixed(2)} | Dodge Deadzone: ${dodgeDeadzone.toFixed(2)}`;
  }, [device, steeringSens, aerialSens, controllerDeadzone, dodgeDeadzone, keyboardAccelTime, keyboardAerialSafety]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const applyPreset = (p: ProSensPreset) => {
    setDevice('controller');
    setSteeringSens(p.steer);
    setAerialSens(p.aerial);
    setControllerDeadzone(p.deadzone);
    setDodgeDeadzone(p.dodge);
  };

  return (
    <div className="space-y-8">
      {/* Header & Copyable Summary */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-950/60 border border-sky-700/40 rounded-xl text-sky-400">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Rocket League Sensitivity &amp; Deadzone Calculator
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Analyze steering/aerial response curves, diagnose drift vs sluggish deadzones, and convert equivalent settings
              </p>
            </div>
          </div>

          {/* Input Device Selector */}
          <div className="flex items-center gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setDevice('controller')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                device === 'controller' ? 'bg-sky-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" /> Controller
            </button>
            <button
              type="button"
              onClick={() => setDevice('keyboard')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                device === 'keyboard' ? 'bg-sky-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" /> Keyboard &amp; Mouse
            </button>
          </div>
        </div>

        {/* Copyable Settings Bar */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Copyable Sensitivity &amp; Deadzone Summary
            </div>
            <div className="text-xs sm:text-sm font-mono text-sky-300 break-all">
              {summaryString}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="shrink-0 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Summary'}
          </button>
        </div>

        {/* Pro Benchmarks Quick Load */}
        {device === 'controller' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-zinc-500 font-medium">Approximate Pro Setups:</span>
            {PRO_SENS_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded border border-zinc-700 transition-colors cursor-pointer"
              >
                {p.name} ({p.steer.toFixed(2)} / {p.deadzone.toFixed(2)})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Controls & Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Controls */}
        <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-5 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-400" />
            1. Current Sensitivity &amp; Deadzone Inputs
          </h3>

          {/* Steering Sensitivity */}
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-200">Steering Sensitivity</span>
              <input
                type="number"
                min={1}
                max={10}
                step={0.05}
                value={steeringSens}
                onChange={(e) =>
                  setSteeringSens(Math.min(10, Math.max(1, parseFloat(e.target.value) || 1)))
                }
                className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-right font-mono text-white"
              />
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={0.05}
              value={Math.min(5, steeringSens)}
              onChange={(e) => setSteeringSens(parseFloat(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
              <span>1.00 (Linear)</span>
              <span>Pro Range: 1.20 – 2.00</span>
              <span>5.00+</span>
            </div>
          </div>

          {/* Aerial Sensitivity */}
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-200">Aerial Sensitivity</span>
              <input
                type="number"
                min={1}
                max={10}
                step={0.05}
                value={aerialSens}
                onChange={(e) =>
                  setAerialSens(Math.min(10, Math.max(1, parseFloat(e.target.value) || 1)))
                }
                className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-right font-mono text-white"
              />
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={0.05}
              value={Math.min(5, aerialSens)}
              onChange={(e) => setAerialSens(parseFloat(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
              <span>1.00 (Linear)</span>
              <span>Pro Range: 1.20 – 2.20</span>
              <span>5.00+</span>
            </div>
          </div>

          {device === 'controller' ? (
            <>
              {/* Controller Deadzone */}
              <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-200">Controller Deadzone</span>
                  <input
                    type="number"
                    min={0}
                    max={0.5}
                    step={0.01}
                    value={controllerDeadzone}
                    onChange={(e) =>
                      setControllerDeadzone(
                        Math.min(0.5, Math.max(0, parseFloat(e.target.value) || 0))
                      )
                    }
                    className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-right font-mono text-white"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.35}
                  step={0.01}
                  value={Math.min(0.35, controllerDeadzone)}
                  onChange={(e) => setControllerDeadzone(parseFloat(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
                  <span>0.00 (Drift)</span>
                  <span>Pro Range: 0.05 – 0.10</span>
                  <span>0.35 (Sluggish)</span>
                </div>
              </div>

              {/* Dodge Deadzone */}
              <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-200">Dodge Deadzone</span>
                  <input
                    type="number"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={dodgeDeadzone}
                    onChange={(e) =>
                      setDodgeDeadzone(
                        Math.min(1, Math.max(0.1, parseFloat(e.target.value) || 0.5))
                      )
                    }
                    className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-right font-mono text-white"
                  />
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={dodgeDeadzone}
                  onChange={(e) => setDodgeDeadzone(parseFloat(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
                  <span>0.10 (Backflip Risk)</span>
                  <span>Pro Range: 0.50 – 0.85</span>
                  <span>1.00 (Max Edge)</span>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-200">Keyboard Input Acceleration Time</span>
                  <span className="font-mono text-sky-400 font-bold">
                    {keyboardAccelTime.toFixed(2)}s
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={keyboardAccelTime}
                  onChange={(e) => setKeyboardAccelTime(parseFloat(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
                  <span>0.00s (Instant / Pro Std)</span>
                  <span>1.50s (Gradual Ramp)</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Controls how long a key hold takes to ramp from 0% to 100%. Competitive KBM players typically keep this at <strong className="text-zinc-200">0.00s</strong> (instant digital input) for crisp speedflips and flip cancels.
                </p>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-200">Keyboard Aerial Safety</span>
                  <div className="flex items-center gap-1.5">
                    {([false, true] as const).map((flag) => (
                      <button
                        key={String(flag)}
                        type="button"
                        onClick={() => setKeyboardAerialSafety(flag)}
                        className={`px-3 py-1 rounded text-xs font-semibold border cursor-pointer ${
                          keyboardAerialSafety === flag
                            ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {flag ? 'On' : 'Off'}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Binary in-game toggle (On/Off). When <strong className="text-zinc-200">On</strong>, holding throttle (W) upon jumping will not immediately pitch your nose down until a separate aerial pitch input is pressed.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Equivalent Response Converter + Diagnostics */}
        <div className="lg:col-span-6 space-y-6">
          {/* Diagnostics Cards */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              2. Turning, Air-Roll &amp; Deadzone Diagnostics
            </h3>

            {device === 'controller' ? (
              <div className="space-y-3">
                {/* Controller Deadzone Flag */}
                <div
                  className={`p-3.5 rounded-lg border space-y-1 ${
                    analysis.dzStatus === 'optimal'
                      ? 'bg-emerald-950/30 border-emerald-700/50'
                      : analysis.dzStatus === 'moderate'
                      ? 'bg-sky-950/30 border-sky-700/50'
                      : 'bg-amber-950/40 border-amber-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    {analysis.dzStatus === 'optimal' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <span>Controller Deadzone: {analysis.dzTitle}</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{analysis.dzMessage}</p>
                </div>

                {/* Dodge Deadzone Flag */}
                <div
                  className={`p-3.5 rounded-lg border space-y-1 ${
                    analysis.dodgeStatus === 'optimal'
                      ? 'bg-emerald-950/30 border-emerald-700/50'
                      : 'bg-amber-950/40 border-amber-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    {analysis.dodgeStatus === 'optimal' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <span>Dodge Deadzone: {analysis.dodgeTitle}</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">{analysis.dodgeMessage}</p>
                </div>

                {/* Saturation Metrics (Assumed Linear 1D Model) */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
                    <div className="text-[11px] text-zinc-400">Steering Saturation (1D Model)</div>
                    <div className="text-xl font-mono font-bold text-sky-400 mt-0.5">
                      {(analysis.steerSaturationStick * 100).toFixed(0)}% stick
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      Assumed 1D mid-stick output: {(analysis.steerMidOutput * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-3">
                    <div className="text-[11px] text-zinc-400">Air-Roll Saturation (1D Model)</div>
                    <div className="text-xl font-mono font-bold text-cyan-400 mt-0.5">
                      {(analysis.aerialSaturationStick * 100).toFixed(0)}% stick
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      Assumed 1D mid-stick output: {(analysis.aerialMidOutput * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  <strong className="text-zinc-300">Assumed Linear 1D Model:</strong> Saturation and mid-stick percentages use single-axis scaling S × (r − d) / (1 − d); real 2D cross/circular controller deadzones vary slightly on diagonal inputs.
                </p>
              </div>
            ) : (
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-4 text-xs text-zinc-300 space-y-2 leading-relaxed">
                <div className="font-bold text-sky-400">Digital Key Actuation Summary</div>
                <p>
                  Because keyboard switches register instant <strong>100% full deflection</strong>{' '}
                  when pressed, Steering and Aerial sensitivity values above 1.00 primarily alter
                  micro-tap ramp rates rather than analog stick reach. Keeping both near{' '}
                  <strong>1.00–1.40</strong> maximizes smooth ground dribbles and directional air
                  roll control.
                </p>
              </div>
            )}
          </div>

          {/* Deadzone -> Sensitivity Equivalent Converter */}
          {device === 'controller' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-sky-400" />
                  3. Controller Swap / Deadzone Equivalent Converter
                </h3>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-zinc-400 block">
                  Switching Controller or Changing Deadzone? Pick Target Pad Profile:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CONTROLLER_PROFILES.map((cp) => (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => handleProfileChange(cp.id)}
                      className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${
                        controllerProfile === cp.id
                          ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {cp.label} ({cp.typicalDeadzone.toFixed(2)})
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-zinc-950/60 border border-zinc-800 rounded-lg p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300">Target Controller Deadzone</span>
                  <span className="font-mono font-bold text-sky-400">
                    {targetDeadzone.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={0.25}
                  step={0.01}
                  value={targetDeadzone}
                  onChange={(e) => {
                    setControllerProfile('custom');
                    setTargetDeadzone(parseFloat(e.target.value));
                  }}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-sky-950/30 border border-sky-700/40 rounded-lg p-3.5">
                  <div className="text-[11px] text-zinc-400">Equivalent Steering Sens (1D Est.)</div>
                  <div className="text-2xl font-mono font-bold text-white mt-0.5">
                    {analysis.eqSteer.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-sky-400 mt-0.5">
                    Matches {(analysis.steerSaturationStick * 100).toFixed(0)}% 1D turn point
                  </div>
                </div>
                <div className="bg-sky-950/30 border border-sky-700/40 rounded-lg p-3.5">
                  <div className="text-[11px] text-zinc-400">Equivalent Aerial Sens (1D Est.)</div>
                  <div className="text-2xl font-mono font-bold text-white mt-0.5">
                    {analysis.eqAerial.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-sky-400 mt-0.5">
                    Matches {(analysis.aerialSaturationStick * 100).toFixed(0)}% 1D roll point
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pro-Range Comparison Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Info className="w-5 h-5 text-sky-400" />
            Your Settings vs Competitive RLCS Pro Ranges
          </h3>
          <span className="text-xs text-zinc-500">Controller Benchmark Reference</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-semibold">
                <th className="py-2.5 px-3">Setting</th>
                <th className="py-2.5 px-3">Your Value</th>
                <th className="py-2.5 px-3">Typical Pro Range</th>
                <th className="py-2.5 px-3">Gameplay Effect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              <tr>
                <td className="py-2.5 px-3 font-semibold text-white">Steering Sensitivity</td>
                <td className="py-2.5 px-3 font-mono text-sky-400">{steeringSens.toFixed(2)}</td>
                <td className="py-2.5 px-3 font-mono">1.20 – 2.00</td>
                <td className="py-2.5 px-3 text-zinc-400">
                  Scales ground turn speed relative to analog stick tilt; reduces stick throw needed for full lock.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-white">Aerial Sensitivity</td>
                <td className="py-2.5 px-3 font-mono text-sky-400">{aerialSens.toFixed(2)}</td>
                <td className="py-2.5 px-3 font-mono">1.20 – 2.20</td>
                <td className="py-2.5 px-3 text-zinc-400">
                  Scales pitch, yaw, and directional air-roll responsiveness while airborne.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-white">Controller Deadzone</td>
                <td className="py-2.5 px-3 font-mono text-sky-400">
                  {device === 'controller' ? controllerDeadzone.toFixed(2) : 'N/A (KBM)'}
                </td>
                <td className="py-2.5 px-3 font-mono">0.05 – 0.10</td>
                <td className="py-2.5 px-3 text-zinc-400">
                  Inner circle ignored by the game to filter stick drift without delaying micro-corrections.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-white">Dodge Deadzone</td>
                <td className="py-2.5 px-3 font-mono text-sky-400">
                  {device === 'controller' ? dodgeDeadzone.toFixed(2) : 'N/A (KBM)'}
                </td>
                <td className="py-2.5 px-3 font-mono">0.50 – 0.85</td>
                <td className="py-2.5 px-3 text-zinc-400">
                  Minimum stick deflection required for a second jump press to trigger a flip instead of a vertical double jump.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
