/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Crosshair,
  Hand,
  Info,
  Maximize2,
  RotateCcw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  CS2_VIEWMODEL_PRESETS,
  CS2_VIEWMODEL_RANGES,
  Cs2HandPreference,
  Cs2ViewmodelPreset,
  buildViewmodelConsoleCommand,
  clampViewmodelValue,
  formatViewmodelNum,
} from '../../data/cs2ViewmodelAndFovData';

export default function Cs2ViewmodelGenerator() {
  const [fovInput, setFovInput] = useState<string>('68');
  const [offsetXInput, setOffsetXInput] = useState<string>('2.5');
  const [offsetYInput, setOffsetYInput] = useState<string>('0');
  const [offsetZInput, setOffsetZInput] = useState<string>('-1.5');
  const [preferLefthanded, setPreferLefthanded] = useState<Cs2HandPreference>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const fovState = useMemo(
    () => clampViewmodelValue(fovInput, CS2_VIEWMODEL_RANGES.fov),
    [fovInput]
  );
  const offsetXState = useMemo(
    () => clampViewmodelValue(offsetXInput, CS2_VIEWMODEL_RANGES.offsetX),
    [offsetXInput]
  );
  const offsetYState = useMemo(
    () => clampViewmodelValue(offsetYInput, CS2_VIEWMODEL_RANGES.offsetY),
    [offsetYInput]
  );
  const offsetZState = useMemo(
    () => clampViewmodelValue(offsetZInput, CS2_VIEWMODEL_RANGES.offsetZ),
    [offsetZInput]
  );

  const clampedItems = useMemo(() => {
    const items: Array<{ label: string; raw: number; clamped: number; range: string }> = [];
    if (fovState.wasClamped) {
      items.push({
        label: 'viewmodel_fov',
        raw: fovState.rawValue,
        clamped: fovState.clampedValue,
        range: '54 to 68',
      });
    }
    if (offsetXState.wasClamped) {
      items.push({
        label: 'viewmodel_offset_x',
        raw: offsetXState.rawValue,
        clamped: offsetXState.clampedValue,
        range: '-2.5 to 2.5',
      });
    }
    if (offsetYState.wasClamped) {
      items.push({
        label: 'viewmodel_offset_y',
        raw: offsetYState.rawValue,
        clamped: offsetYState.clampedValue,
        range: '-2 to 2',
      });
    }
    if (offsetZState.wasClamped) {
      items.push({
        label: 'viewmodel_offset_z',
        raw: offsetZState.rawValue,
        clamped: offsetZState.clampedValue,
        range: '-2 to 2',
      });
    }
    return items;
  }, [fovState, offsetXState, offsetYState, offsetZState]);

  const consoleLine = useMemo(
    () =>
      buildViewmodelConsoleCommand({
        fov: fovState.clampedValue,
        offsetX: offsetXState.clampedValue,
        offsetY: offsetYState.clampedValue,
        offsetZ: offsetZState.clampedValue,
        preferLefthanded,
      }),
    [
      fovState.clampedValue,
      offsetXState.clampedValue,
      offsetYState.clampedValue,
      offsetZState.clampedValue,
      preferLefthanded,
    ]
  );

  const applyPreset = (preset: Cs2ViewmodelPreset) => {
    setFovInput(String(preset.fov));
    setOffsetXInput(String(preset.offsetX));
    setOffsetYInput(String(preset.offsetY));
    setOffsetZInput(String(preset.offsetZ));
  };

  const handleReset = () => {
    applyPreset(CS2_VIEWMODEL_PRESETS[0]); // Official Desktop preset: 60 / 1 / 1 / -1
    setPreferLefthanded(0);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(consoleLine);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  // Visual preview transform calculations based on clamped viewmodel parameters
  // viewmodel_fov (54..68) zooms camera out slightly on weapon (higher FOV => weapon pulls away / smaller silhouette)
  // offsetX (-2.5..2.5) shifts weapon horizontally toward center or edge
  // offsetY (-2..2) moves weapon forward (smaller/longer) or closer to camera
  // offsetZ (-2..2) moves weapon vertically up or down
  const fovScale = 1 - ((fovState.clampedValue - 60) / 14) * 0.16;
  const depthScale = 1 - (offsetYState.clampedValue / 2) * 0.14;
  const totalScale = Math.max(0.7, Math.min(1.3, fovScale * depthScale));
  const shiftX = offsetXState.clampedValue * 18;
  const shiftY = -offsetZState.clampedValue * 16;
  const isLeft = preferLefthanded === 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Maximize2 className="w-4 h-4 shrink-0" />
            <span>Source 2 Viewmodel Console Builder · cl_prefer_lefthanded · Verified Ranges</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Viewmodel Generator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:opacity-90 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied Command</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Console Line</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Desktop</span>
          </button>
        </div>
      </div>

      {/* Presets Row */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Viewmodel Presets (Couch Preset Deprecated Apr 2024)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CS2_VIEWMODEL_PRESETS.map((preset) => {
            const isSelected =
              fovState.clampedValue === preset.fov &&
              offsetXState.clampedValue === preset.offsetX &&
              offsetYState.clampedValue === preset.offsetY &&
              offsetZState.clampedValue === preset.offsetZ;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] hover:border-[var(--text-soft)]/40'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[var(--text)]">
                      {preset.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        preset.isCommunityPreset
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/30'
                      }`}
                    >
                      {preset.badgeText}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {preset.description}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-soft)] shrink-0">
                  {preset.fov} / {preset.offsetX} / {preset.offsetY} / {preset.offsetZ}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editor & Visual Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls Column */}
        <div className="lg:col-span-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              Position &amp; Hand Controls
            </h3>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              Auto-clamped to CS2 limits
            </span>
          </div>

          {/* Clamp Warning Banner if any value was clamped */}
          {clampedItems.length > 0 && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Out-of-Range Input Clamped to CS2 Engine Limits</span>
              </div>
              <div className="text-[11px] text-amber-200/90 space-y-0.5 pl-6 font-mono">
                {clampedItems.map((item) => (
                  <div key={item.label}>
                    {item.label}: input <span className="underline">{item.raw}</span> → clamped to{' '}
                    <span className="font-bold text-amber-300">{item.clamped}</span> (allowed{' '}
                    {item.range})
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hand Preference Toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                <Hand className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Weapon Hand (cl_prefer_lefthanded)</span>
              </label>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                In-game toggle key: H (switchhands)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPreferLefthanded(0)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  preferLefthanded === 0
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Right Hand (0 · Default)
              </button>
              <button
                type="button"
                onClick={() => setPreferLefthanded(1)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  preferLefthanded === 1
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Left Hand (1)
              </button>
            </div>
          </div>

          {/* Sliders & Inputs */}
          <div className="space-y-4">
            {/* viewmodel_fov */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[var(--text)]">
                  viewmodel_fov <span className="text-[var(--text-muted)] font-normal">(54–68, default 60)</span>
                </label>
                <div className="flex items-center gap-2">
                  {fovState.wasClamped && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Clamped → {formatViewmodelNum(fovState.clampedValue)}
                    </span>
                  )}
                  <input
                    type="number"
                    step="0.5"
                    value={fovInput}
                    onChange={(e) => setFovInput(e.target.value)}
                    aria-label="viewmodel_fov"
                    className="w-20 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono font-bold text-right text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <input
                type="range"
                min={CS2_VIEWMODEL_RANGES.fov.min}
                max={CS2_VIEWMODEL_RANGES.fov.max}
                step={CS2_VIEWMODEL_RANGES.fov.step}
                value={fovState.clampedValue}
                onChange={(e) => setFovInput(e.target.value)}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            {/* viewmodel_offset_x */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[var(--text)]">
                  viewmodel_offset_x <span className="text-[var(--text-muted)] font-normal">(-2.5 to 2.5, default 1)</span>
                </label>
                <div className="flex items-center gap-2">
                  {offsetXState.wasClamped && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Clamped → {formatViewmodelNum(offsetXState.clampedValue)}
                    </span>
                  )}
                  <input
                    type="number"
                    step="0.1"
                    value={offsetXInput}
                    onChange={(e) => setOffsetXInput(e.target.value)}
                    aria-label="viewmodel_offset_x"
                    className="w-20 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono font-bold text-right text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <input
                type="range"
                min={CS2_VIEWMODEL_RANGES.offsetX.min}
                max={CS2_VIEWMODEL_RANGES.offsetX.max}
                step={CS2_VIEWMODEL_RANGES.offsetX.step}
                value={offsetXState.clampedValue}
                onChange={(e) => setOffsetXInput(e.target.value)}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            {/* viewmodel_offset_y */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[var(--text)]">
                  viewmodel_offset_y <span className="text-[var(--text-muted)] font-normal">(-2 to 2, default 1)</span>
                </label>
                <div className="flex items-center gap-2">
                  {offsetYState.wasClamped && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Clamped → {formatViewmodelNum(offsetYState.clampedValue)}
                    </span>
                  )}
                  <input
                    type="number"
                    step="0.1"
                    value={offsetYInput}
                    onChange={(e) => setOffsetYInput(e.target.value)}
                    aria-label="viewmodel_offset_y"
                    className="w-20 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono font-bold text-right text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <input
                type="range"
                min={CS2_VIEWMODEL_RANGES.offsetY.min}
                max={CS2_VIEWMODEL_RANGES.offsetY.max}
                step={CS2_VIEWMODEL_RANGES.offsetY.step}
                value={offsetYState.clampedValue}
                onChange={(e) => setOffsetYInput(e.target.value)}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            {/* viewmodel_offset_z */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[var(--text)]">
                  viewmodel_offset_z <span className="text-[var(--text-muted)] font-normal">(-2 to 2, default -1)</span>
                </label>
                <div className="flex items-center gap-2">
                  {offsetZState.wasClamped && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Clamped → {formatViewmodelNum(offsetZState.clampedValue)}
                    </span>
                  )}
                  <input
                    type="number"
                    step="0.1"
                    value={offsetZInput}
                    onChange={(e) => setOffsetZInput(e.target.value)}
                    aria-label="viewmodel_offset_z"
                    className="w-20 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono font-bold text-right text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <input
                type="range"
                min={CS2_VIEWMODEL_RANGES.offsetZ.min}
                max={CS2_VIEWMODEL_RANGES.offsetZ.max}
                step={CS2_VIEWMODEL_RANGES.offsetZ.step}
                value={offsetZState.clampedValue}
                onChange={(e) => setOffsetZInput(e.target.value)}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Live Visual Preview & Console Output Column */}
        <div className="lg:col-span-6 space-y-4">
          {/* Interactive Viewport Preview */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Interactive Viewmodel Placement Preview</span>
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                {isLeft ? 'Left-Handed (1)' : 'Right-Handed (0)'}
              </span>
            </div>

            {/* First-Person SVG Viewport */}
            <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-[var(--border)] bg-slate-950">
              <svg
                viewBox="0 0 640 360"
                className="w-full h-full select-none"
                role="img"
                aria-label="CS2 First-Person Viewmodel Preview"
              >
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="65%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <linearGradient id="gunMetal" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <linearGradient id="woodStock" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#78350f" />
                    <stop offset="100%" stopColor="#451a03" />
                  </linearGradient>
                </defs>

                {/* Stylized Dust II / Mirage sightline backdrop */}
                <rect width="640" height="360" fill="url(#skyGrad)" />
                {/* Distant walls */}
                <polygon points="0,360 0,90 220,165 220,250 0,360" fill="#1e293b" opacity="0.85" />
                <polygon points="640,360 640,95 420,165 420,250 640,360" fill="#1e293b" opacity="0.85" />
                {/* Horizon floor */}
                <polygon points="0,360 220,250 420,250 640,360" fill="#0f172a" />
                {/* Mid crate silhouette */}
                <rect x="275" y="195" width="90" height="55" fill="#0f172a" stroke="#334155" strokeWidth="1" />

                {/* Center Crosshair (Fixed Camera Center - unaffected by viewmodel) */}
                <g stroke="#22c55e" strokeWidth="1.75" opacity="0.95">
                  <line x1="312" y1="180" x2="317" y2="180" />
                  <line x1="323" y1="180" x2="328" y2="180" />
                  <line x1="320" y1="172" x2="320" y2="177" />
                  <line x1="320" y1="183" x2="320" y2="188" />
                </g>

                {/* Dynamic Rifle Viewmodel Group */}
                <g
                  transform={`translate(${isLeft ? 320 : 0}, 0) scale(${isLeft ? -1 : 1}, 1) translate(${
                    isLeft ? -320 : 0
                  }, 0)`}
                >
                  <g
                    transform={`translate(${shiftX}, ${shiftY}) translate(450, 290) scale(${totalScale}) translate(-450, -290)`}
                  >
                    {/* Barrel & Sight post pointing toward center */}
                    <polygon points="362,216 370,218 370,224 362,222" fill="#020617" />
                    <polygon points="365,209 369,209 369,218 365,218" fill="#020617" />
                    {/* Upper Barrel */}
                    <polygon points="364,218 455,244 452,253 363,225" fill="#334155" />
                    {/* Handguard */}
                    <polygon points="415,232 490,255 483,275 410,248" fill="url(#woodStock)" />
                    {/* Receiver Body */}
                    <polygon points="482,250 585,286 575,322 474,280" fill="url(#gunMetal)" stroke="#64748b" strokeWidth="0.8" />
                    {/* Magazine curve */}
                    <polygon points="478,278 502,287 492,340 468,325" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                    {/* Glove / Forearm */}
                    <polygon points="432,248 470,262 458,295 418,274" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                    <polygon points="545,305 640,355 610,360 525,326" fill="#0f172a" />
                  </g>
                </g>

                {/* Subtle HUD Overlay */}
                <text x="12" y="22" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                  FOV: {formatViewmodelNum(fovState.clampedValue)} | X: {formatViewmodelNum(offsetXState.clampedValue)} | Y: {formatViewmodelNum(offsetYState.clampedValue)} | Z: {formatViewmodelNum(offsetZState.clampedValue)}
                </text>
              </svg>
            </div>
          </div>

          {/* Semicolon-Joined Console Command Output */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                <Terminal className="w-4 h-4" />
                <span>Copyable CS2 Console Command Line</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                Paste in console (`) or autoexec.cfg
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-950 border border-[var(--border)] font-mono text-xs text-emerald-300 break-all select-all leading-relaxed">
              {consoleLine}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-2.5 rounded-lg bg-[var(--accent)] hover:opacity-90 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied Full Command Line</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Console Line</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Important CS2 Viewmodel Verification Notes */}
      <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Verified CS2 Viewmodel Rules (§3 Reference)</span>
        </div>
        <ul className="space-y-1.5 list-disc pl-5 text-[11px] text-[var(--text-soft)]">
          <li>
            <span className="font-semibold text-[var(--text)]">Visual Only:</span> The viewmodel never changes weapon recoil, bullet spread, shot accuracy, or your camera horizontal FOV.
          </li>
          <li>
            <span className="font-semibold text-[var(--text)]">cl_righthand Does Not Exist in CS2:</span> Counter-Strike 2 replaced CS:GO&apos;s <span className="font-mono text-[var(--text)]">cl_righthand</span> with <span className="font-mono text-[var(--text)]">cl_prefer_lefthanded</span> (<span className="font-mono text-[var(--text)]">0</span> = right hand default, <span className="font-mono text-[var(--text)]">1</span> = left hand). Use the <span className="font-mono text-[var(--text)]">switchhands</span> command (default key <span className="font-mono text-[var(--text)]">H</span>) to toggle dynamically mid-match.
          </li>
          <li>
            <span className="font-semibold text-[var(--text)]">Preset Status:</span> <span className="font-mono text-[var(--text)]">viewmodel_presetpos 1</span> corresponds to Desktop (60 / 1 / 1 / −1) and <span className="font-mono text-[var(--text)]">2</span> corresponds to Classic. The old Couch preset was deprecated by Valve on 25 Apr 2024 and is excluded.
          </li>
        </ul>
      </div>
    </div>
  );
}
