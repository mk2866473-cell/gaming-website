/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  Info,
  Maximize2,
  RefreshCw,
  Sliders,
  Sparkles,
  Terminal,
  Upload,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  Cs2CrosshairSettings,
  Cs2CrosshairOutlineMode,
  CS2_VERIFIED_STYLES,
  CS2_STYLE_NAMES,
  CS2_CROSSHAIR_PRESETS,
  createDefaultCs2Crosshair,
  decodeCs2ShareCode,
  encodeCs2ShareCode,
  buildCs2ConsoleCommands,
  formatCs2ConsoleCommandsString,
  getCs2StyleLabel,
} from '../../data/cs2CrosshairData';

type BackdropType = 'dark' | 'dust2' | 'mirage' | 'inferno' | 'smoke' | 'sky';

export default function Cs2CrosshairBuilder() {
  const [settings, setSettings] = useState<Cs2CrosshairSettings>(() => createDefaultCs2Crosshair());
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [isLegacyError, setIsLegacyError] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCommands, setCopiedCommands] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'console' | 'presets'>('editor');
  const [backdrop, setBackdrop] = useState<BackdropType>('dust2');
  const [zoom, setZoom] = useState<number>(2); // 1x, 2x, 3x, 4x
  const [simulateFiring, setSimulateFiring] = useState(false);

  // Auto-computed share code
  const currentShareCode = useMemo(() => {
    return encodeCs2ShareCode(settings);
  }, [settings]);

  // Console commands list
  const consoleCommands = useMemo(() => {
    return buildCs2ConsoleCommands(settings);
  }, [settings]);

  const consoleCommandsString = useMemo(() => {
    return formatCs2ConsoleCommandsString(settings);
  }, [settings]);

  // Handle Share Code copy
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentShareCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // fallback
    }
  };

  // Handle Console Commands copy
  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(consoleCommandsString);
      setCopiedCommands(true);
      setTimeout(() => setCopiedCommands(false), 2000);
    } catch {
      // fallback
    }
  };

  // Handle Share Code Import
  const handleImport = (codeToImport?: string) => {
    const raw = (codeToImport !== undefined ? codeToImport : importInput).trim();
    if (!raw) {
      setImportError('Please paste a CS2 share code.');
      setIsLegacyError(false);
      return;
    }

    const result = decodeCs2ShareCode(raw);
    if (!result.success) {
      setImportError(result.error || 'Failed to decode crosshair code.');
      setIsLegacyError(Boolean(result.isLegacyCsgoFormat));
      return;
    }

    if (result.settings) {
      setSettings(result.settings);
      setImportError(null);
      setIsLegacyError(false);
      setImportInput('');
    }
  };

  // Quick preset loader
  const handleLoadPreset = (code: string) => {
    const result = decodeCs2ShareCode(code);
    if (result.success && result.settings) {
      setSettings(result.settings);
      setImportError(null);
      setIsLegacyError(false);
    }
  };

  // Reset to game default
  const handleResetToDefault = () => {
    setSettings(createDefaultCs2Crosshair());
    setImportError(null);
    setIsLegacyError(false);
  };

  // CSS Color strings
  const primaryRgbaStr = `rgba(${settings.color.r}, ${settings.color.g}, ${settings.color.b}, ${settings.color.a / 255})`;
  const outlineRgbaStr = `rgba(${settings.outlineColor.r}, ${settings.outlineColor.g}, ${settings.outlineColor.b}, ${settings.outlineColor.a / 255})`;

  return (
    <div className="space-y-6">
      {/* Top Banner: Share Code & One-Click Copy */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Official CS2 Share Code
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-mono">
                30 Sep 2026 Format
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Copy directly into CS2 Settings &rarr; Game &rarr; Crosshair &rarr; Share or Import
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedCode ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
            <span>{copiedCode ? 'Copied Code!' : 'Copy Share Code'}</span>
          </button>
        </div>

        {/* Code Bar */}
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
          <input
            type="text"
            readOnly
            value={currentShareCode}
            aria-label="Current CS2 share code"
            className="w-full bg-transparent font-mono text-xs text-amber-300 tracking-wide select-all focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyCode}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer shrink-0 transition-colors"
            title="Copy code"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Canvas Preview & Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Crosshair Preview & Environment Simulator */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-amber-400" />
                <span>Live In-Game Preview</span>
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                <span>Zoom:</span>
                {[1, 2, 3, 4].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoom(z)}
                    className={`px-2 py-0.5 rounded text-xs cursor-pointer ${
                      zoom === z
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {z}x
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Box */}
            <div
              className={`relative w-full aspect-square max-h-[360px] rounded-xl overflow-hidden border border-slate-850 flex items-center justify-center transition-all ${
                backdrop === 'dust2'
                  ? 'bg-gradient-to-b from-[#e3bf88] via-[#c49a63] to-[#8d683a]'
                  : backdrop === 'mirage'
                  ? 'bg-gradient-to-b from-[#bda682] via-[#948160] to-[#5a4c37]'
                  : backdrop === 'inferno'
                  ? 'bg-gradient-to-b from-[#7d6556] via-[#524137] to-[#2c221c]'
                  : backdrop === 'smoke'
                  ? 'bg-gradient-to-b from-[#8f969c] via-[#585f66] to-[#393e42]'
                  : backdrop === 'sky'
                  ? 'bg-gradient-to-b from-[#60a5fa] via-[#38bdf8] to-[#bae6fd]'
                  : 'bg-slate-950'
              }`}
            >
              {/* Subtle Grid crossline backdrop */}
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Recoil climbing simulator indicator */}
              {settings.followRecoil && (
                <div
                  className={`absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border ${
                    simulateFiring
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                      : 'bg-slate-900/80 text-amber-300 border-amber-500/30'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span>Follow Recoil Active</span>
                </div>
              )}

              {/* Crosshair SVG renderer */}
              <svg
                viewBox="0 0 300 300"
                className="w-full h-full select-none pointer-events-none"
              >
                {/* Center Coordinates: 150, 150 */}
                {(() => {
                  const cx = 150;
                  // If simulateFiring is active and followRecoil is on, shift crosshair upward to simulate spray climb
                  const cy = settings.followRecoil && simulateFiring ? 120 : 150;
                  const z = zoom;
                  const thick = Math.max(1, settings.thickness * z);
                  const len = Math.max(0, settings.length * z);
                  const gap = settings.gap * z;
                  const outline = settings.outlineEnabled && settings.outlineMode > 0;
                  const outlineStrokeWidth = settings.outlineMode === 2 ? Math.max(1, z * 0.5) : Math.max(1, z * 1);

                  return (
                    <g>
                      {/* 1. Style 3: Static Circle */}
                      {settings.style === 3 && (
                        <g>
                          {outline && (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={Math.max(2, gap + len)}
                              fill="none"
                              stroke={outlineRgbaStr}
                              strokeWidth={thick + outlineStrokeWidth * 2}
                            />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={Math.max(2, gap + len)}
                            fill="none"
                            stroke={primaryRgbaStr}
                            strokeWidth={thick}
                          />
                        </g>
                      )}

                      {/* 2. Style 8: Static Square */}
                      {settings.style === 8 && (
                        <g>
                          {outline && (
                            <rect
                              x={cx - (gap + len)}
                              y={cy - (gap + len)}
                              width={(gap + len) * 2}
                              height={(gap + len) * 2}
                              fill="none"
                              stroke={outlineRgbaStr}
                              strokeWidth={thick + outlineStrokeWidth * 2}
                            />
                          )}
                          <rect
                            x={cx - (gap + len)}
                            y={cy - (gap + len)}
                            width={(gap + len) * 2}
                            height={(gap + len) * 2}
                            fill="none"
                            stroke={primaryRgbaStr}
                            strokeWidth={thick}
                          />
                        </g>
                      )}

                      {/* 3. Style 4 (Static Cross), Style 7 (Dynamic Quad), and others */}
                      {settings.style !== 3 && settings.style !== 8 && (
                        <g>
                          {/* Left Arm */}
                          {len > 0 && (
                            <g>
                              {outline && (
                                <rect
                                  x={cx - gap - len - outlineStrokeWidth}
                                  y={cy - thick / 2 - outlineStrokeWidth}
                                  width={len + outlineStrokeWidth * 2}
                                  height={thick + outlineStrokeWidth * 2}
                                  fill={outlineRgbaStr}
                                />
                              )}
                              <rect
                                x={cx - gap - len}
                                y={cy - thick / 2}
                                width={len}
                                height={thick}
                                fill={primaryRgbaStr}
                              />
                            </g>
                          )}

                          {/* Right Arm */}
                          {len > 0 && (
                            <g>
                              {outline && (
                                <rect
                                  x={cx + gap - outlineStrokeWidth}
                                  y={cy - thick / 2 - outlineStrokeWidth}
                                  width={len + outlineStrokeWidth * 2}
                                  height={thick + outlineStrokeWidth * 2}
                                  fill={outlineRgbaStr}
                                />
                              )}
                              <rect
                                x={cx + gap}
                                y={cy - thick / 2}
                                width={len}
                                height={thick}
                                fill={primaryRgbaStr}
                              />
                            </g>
                          )}

                          {/* Bottom Arm */}
                          {len > 0 && (
                            <g>
                              {outline && (
                                <rect
                                  x={cx - thick / 2 - outlineStrokeWidth}
                                  y={cy + gap - outlineStrokeWidth}
                                  width={thick + outlineStrokeWidth * 2}
                                  height={len + outlineStrokeWidth * 2}
                                  fill={outlineRgbaStr}
                                />
                              )}
                              <rect
                                x={cx - thick / 2}
                                y={cy + gap}
                                width={thick}
                                height={len}
                                fill={primaryRgbaStr}
                              />
                            </g>
                          )}

                          {/* Top Arm (SUPPRESSED if tShape is ON) */}
                          {len > 0 && !settings.tShape && (
                            <g>
                              {outline && (
                                <rect
                                  x={cx - thick / 2 - outlineStrokeWidth}
                                  y={cy - gap - len - outlineStrokeWidth}
                                  width={thick + outlineStrokeWidth * 2}
                                  height={len + outlineStrokeWidth * 2}
                                  fill={outlineRgbaStr}
                                />
                              )}
                              <rect
                                x={cx - thick / 2}
                                y={cy - gap - len}
                                width={thick}
                                height={len}
                                fill={primaryRgbaStr}
                              />
                            </g>
                          )}

                          {/* Dynamic Quad Outer Spread Indicators for Style 7 */}
                          {settings.style === 7 && (
                            <g opacity={simulateFiring ? 0.95 : 0.45}>
                              <circle
                                cx={cx - gap - len - 4 * z}
                                cy={cy}
                                r={Math.max(1, z * 0.75)}
                                fill={primaryRgbaStr}
                              />
                              <circle
                                cx={cx + gap + len + 4 * z}
                                cy={cy}
                                r={Math.max(1, z * 0.75)}
                                fill={primaryRgbaStr}
                              />
                              <circle
                                cx={cx}
                                cy={cy + gap + len + 4 * z}
                                r={Math.max(1, z * 0.75)}
                                fill={primaryRgbaStr}
                              />
                              {!settings.tShape && (
                                <circle
                                  cx={cx}
                                  cy={cy - gap - len - 4 * z}
                                  r={Math.max(1, z * 0.75)}
                                  fill={primaryRgbaStr}
                                />
                              )}
                            </g>
                          )}
                        </g>
                      )}

                      {/* Center Dot (if enabled) */}
                      {settings.centerDot && (
                        <g>
                          {outline && (
                            <rect
                              x={cx - thick / 2 - outlineStrokeWidth}
                              y={cy - thick / 2 - outlineStrokeWidth}
                              width={thick + outlineStrokeWidth * 2}
                              height={thick + outlineStrokeWidth * 2}
                              fill={outlineRgbaStr}
                            />
                          )}
                          <rect
                            x={cx - thick / 2}
                            y={cy - thick / 2}
                            width={thick}
                            height={thick}
                            fill={primaryRgbaStr}
                          />
                        </g>
                      )}
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Backdrop & Spray Test Controls */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Map Lighting Backdrop:</span>
                {settings.followRecoil && (
                  <button
                    type="button"
                    onClick={() => setSimulateFiring(!simulateFiring)}
                    className={`text-[11px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      simulateFiring
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {simulateFiring ? 'Stop Spray Test' : 'Test Spray Climb'}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-xs">
                {(
                  [
                    { id: 'dust2', label: 'Dust II' },
                    { id: 'mirage', label: 'Mirage' },
                    { id: 'inferno', label: 'Inferno' },
                    { id: 'smoke', label: 'Smoke' },
                    { id: 'sky', label: 'Sky' },
                    { id: 'dark', label: 'Dark' },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBackdrop(b.id)}
                    className={`px-2 py-1.5 rounded-lg font-medium text-[11px] transition-colors cursor-pointer text-center ${
                      backdrop === b.id
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Presets Bar */}
            <div className="pt-2 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-400 block mb-2">
                Quick Verified Presets
              </span>
              <div className="grid grid-cols-2 gap-2">
                {CS2_CROSSHAIR_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleLoadPreset(p.code)}
                    className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer group"
                  >
                    <div className="text-xs font-semibold text-white group-hover:text-amber-400 transition-colors truncate">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{p.badge}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Editor Controls & Import / Console Tabs */}
        <div className="lg:col-span-7 space-y-5">
          {/* Tabs: Editor vs Console Variables vs Import Code */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'editor'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Crosshair Settings</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('console')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'console'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Console Commands ({consoleCommands.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'presets'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Code</span>
            </button>
          </div>

          {/* TAB 1: Editor Controls */}
          {activeTab === 'editor' && (
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-6">
              {/* Style Selector */}
              <div className="space-y-2">
                <label
                  htmlFor="cs2-style-select"
                  className="block text-xs font-bold text-slate-300 uppercase tracking-wider"
                >
                  Crosshair Style (cl_crosshairstyle)
                </label>
                <select
                  id="cs2-style-select"
                  value={settings.style}
                  onChange={(e) =>
                    setSettings({ ...settings, style: parseInt(e.target.value, 10) || 4 })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-white focus:outline-none focus:border-amber-500"
                >
                  {CS2_VERIFIED_STYLES.map((styleId) => (
                    <option key={styleId} value={styleId}>
                      {getCs2StyleLabel(styleId)}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400">
                  Valve verified names: Style 3 (Static Circle), Style 4 (Static Cross), Style 7
                  (Dynamic Quad), Style 8 (Static Square).
                </p>
              </div>

              {/* Sliders: Length, Thickness, Gap */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                {/* Length */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="cs2-len-input" className="font-semibold text-slate-300">
                      Length (px)
                    </label>
                    <span className="font-mono text-amber-400 font-bold">{settings.length}</span>
                  </div>
                  <input
                    id="cs2-len-input"
                    type="range"
                    min={0}
                    max={30}
                    step={1}
                    value={settings.length}
                    onChange={(e) =>
                      setSettings({ ...settings, length: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Thickness */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="cs2-thick-input" className="font-semibold text-slate-300">
                      Thickness (px)
                    </label>
                    <span className="font-mono text-amber-400 font-bold">{settings.thickness}</span>
                  </div>
                  <input
                    id="cs2-thick-input"
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={settings.thickness}
                    onChange={(e) =>
                      setSettings({ ...settings, thickness: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Gap (Negative allowed) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="cs2-gap-input" className="font-semibold text-slate-300">
                      Gap (px, signed)
                    </label>
                    <span className="font-mono text-amber-400 font-bold">{settings.gap}</span>
                  </div>
                  <input
                    id="cs2-gap-input"
                    type="range"
                    min={-15}
                    max={25}
                    step={1}
                    value={settings.gap}
                    onChange={(e) =>
                      setSettings({ ...settings, gap: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Toggles: Center Dot, T Shape, Follow Recoil */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={settings.centerDot}
                    onChange={(e) => setSettings({ ...settings, centerDot: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">Center Dot</span>
                    <span className="text-[10px] text-slate-400">cl_crosshairdot</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={settings.tShape}
                    onChange={(e) => setSettings({ ...settings, tShape: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">T-Shape</span>
                    <span className="text-[10px] text-slate-400">cl_crosshair_t</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={settings.followRecoil}
                    onChange={(e) => setSettings({ ...settings, followRecoil: e.target.checked })}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">Follow Recoil</span>
                    <span className="text-[10px] text-slate-400">cl_crosshair_recoil</span>
                  </div>
                </label>
              </div>

              {/* Color Settings: RGBA Pickers */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Crosshair Color (RGBA 0–255)
                  </span>
                  <div className="flex items-center gap-1.5">
                    {/* Quick Swatches */}
                    {[
                      { r: 0, g: 255, b: 0, a: 255, label: 'Green' },
                      { r: 0, g: 255, b: 255, a: 255, label: 'Cyan' },
                      { r: 255, g: 255, b: 0, a: 255, label: 'Yellow' },
                      { r: 255, g: 0, b: 255, a: 255, label: 'Magenta' },
                      { r: 255, g: 0, b: 0, a: 255, label: 'Red' },
                      { r: 255, g: 255, b: 255, a: 255, label: 'White' },
                    ].map((swatch) => (
                      <button
                        key={swatch.label}
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            color: { r: swatch.r, g: swatch.g, b: swatch.b, a: swatch.a },
                          })
                        }
                        style={{ backgroundColor: `rgb(${swatch.r},${swatch.g},${swatch.b})` }}
                        className="w-4 h-4 rounded-full border border-slate-700 cursor-pointer hover:scale-110 transition-transform"
                        title={swatch.label}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['r', 'g', 'b', 'a'] as const).map((ch) => (
                    <div key={ch} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="uppercase text-slate-400">{ch}:</span>
                        <span className="text-white font-bold">{settings.color[ch]}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={255}
                        step={1}
                        value={settings.color[ch]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            color: {
                              ...settings.color,
                              [ch]: parseInt(e.target.value, 10) || 0,
                            },
                          })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Outlines: Mode & Outline RGBA */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Outline Mode &amp; Outline Color
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          outlineEnabled: false,
                          outlineMode: 0,
                        })
                      }
                      className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                        !settings.outlineEnabled || settings.outlineMode === 0
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      None
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          outlineEnabled: true,
                          outlineMode: 1,
                        })
                      }
                      className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                        settings.outlineEnabled && settings.outlineMode === 1
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      Full (Mode 1)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          outlineEnabled: true,
                          outlineMode: 2,
                        })
                      }
                      className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                        settings.outlineEnabled && settings.outlineMode === 2
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      Half (Mode 2)
                    </button>
                  </div>
                </div>

                {settings.outlineEnabled && settings.outlineMode > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                    {(['r', 'g', 'b', 'a'] as const).map((ch) => (
                      <div key={ch} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="uppercase text-slate-400">Outline {ch}:</span>
                          <span className="text-white font-bold">{settings.outlineColor[ch]}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={255}
                          step={1}
                          value={settings.outlineColor[ch]}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              outlineColor: {
                                ...settings.outlineColor,
                                [ch]: parseInt(e.target.value, 10) || 0,
                              },
                            })
                          }
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Advanced / Screen Height Reference */}
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <label htmlFor="cs2-screen-h" className="font-semibold text-slate-400">
                    Screen Height (Reference u16):
                  </label>
                  <input
                    id="cs2-screen-h"
                    type="number"
                    min={480}
                    max={2160}
                    step={120}
                    value={settings.screenHeight || 1080}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        screenHeight: parseInt(e.target.value, 10) || 1080,
                      })
                    }
                    className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono text-center text-xs"
                  />
                  <span className="text-[11px] text-slate-500">default 1080</span>
                </div>

                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset to Game Default</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Console Commands Output */}
          {activeTab === 'console' && (
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-amber-400" />
                    <span>Autoexec &amp; In-Game Console Commands</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Paste these commands into your console (`~`) or autoexec.cfg file
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCommands}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedCommands ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCommands ? 'Copied Commands!' : 'Copy All Commands'}</span>
                </button>
              </div>

              {/* Commands Block */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-amber-300 max-h-80 overflow-y-auto space-y-1 select-all">
                {consoleCommands.map((c) => (
                  <div key={c.command} className="hover:text-white transition-colors">
                    <span className="text-slate-400">{c.command}</span>{' '}
                    <span className="text-amber-400 font-bold">&quot;{c.value}&quot;</span>;
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  All {consoleCommands.length} console variables update automatically when you tweak
                  dimensions, colors, or styles in the editor tab.
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: Import Share Code Box */}
          {activeTab === 'presets' && (
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-amber-400" />
                  <span>Import CS2 Crosshair Code</span>
                </h4>
                <p className="text-xs text-slate-400">
                  Paste any current 46-character Counter-Strike 2 share code (starts with &quot;CS&quot;)
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importInput}
                    onChange={(e) => setImportInput(e.target.value)}
                    placeholder="e.g. CS2YzM7EJwGv3sYsU4qmobJcPLZhFjKhr5q4Wb99W5xkPG"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 font-mono text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleImport()}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Import Code
                  </button>
                </div>

                {/* Error Banner */}
                {importError && (
                  <div
                    className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs ${
                      isLegacyError
                        ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                        : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                    }`}
                  >
                    {isLegacyError ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="font-bold">
                        {isLegacyError ? 'Legacy CS:GO Format Retired' : 'Import Validation Error'}
                      </div>
                      <p className="leading-relaxed">{importError}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Worked Checks Presets list */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Load Worked Checks &amp; Official Codes
                </span>
                <div className="space-y-2">
                  {CS2_CROSSHAIR_PRESETS.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <span>{preset.name}</span>
                          {preset.badge && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono">
                              {preset.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{preset.description}</p>
                        <div className="font-mono text-[10px] text-slate-500 truncate select-all">
                          {preset.code}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleLoadPreset(preset.code)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                      >
                        Load Preset
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
