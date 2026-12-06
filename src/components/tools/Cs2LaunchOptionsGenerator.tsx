/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  Copy,
  HelpCircle,
  Info,
  Monitor,
  RotateCcw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  CS2_COMMON_RESOLUTIONS,
  CS2_DEAD_LAUNCH_OPTIONS,
  CS2_UNCONFIRMED_LAUNCH_OPTIONS,
  Cs2DisplayMode,
  Cs2LaunchOptionsState,
  DEFAULT_CS2_LAUNCH_STATE,
  buildCs2LaunchOptions,
} from '../../data/cs2LaunchAndBindData';

interface LaunchPreset {
  id: string;
  label: string;
  description: string;
  state: Cs2LaunchOptionsState;
}

const LAUNCH_PRESETS: LaunchPreset[] = [
  {
    id: 'standard-autoexec',
    label: 'Competitive Standard',
    description: '-console -fullscreen -w 1920 -h 1080 +exec autoexec.cfg',
    state: { ...DEFAULT_CS2_LAUNCH_STATE },
  },
  {
    id: 'vulkan-1080p',
    label: 'Competitive + Vulkan',
    description: 'Adds -vulkan after resolution flags',
    state: {
      ...DEFAULT_CS2_LAUNCH_STATE,
      vulkanEnabled: true,
    },
  },
  {
    id: '4-3-stretched',
    label: '4:3 1280×960 + 240Hz',
    description: '-console -fullscreen -w 1280 -h 960 -refresh 240 +exec autoexec.cfg',
    state: {
      ...DEFAULT_CS2_LAUNCH_STATE,
      width: 1280,
      height: 960,
      refreshEnabled: true,
      refreshHz: 240,
      noJoyEnabled: true,
    },
  },
  {
    id: 'minimal-console',
    label: 'Minimal (Console + Autoexec)',
    description: '-console +exec autoexec.cfg',
    state: {
      ...DEFAULT_CS2_LAUNCH_STATE,
      displayMode: 'none',
      resolutionEnabled: false,
    },
  },
];

export default function Cs2LaunchOptionsGenerator() {
  const [state, setState] = useState<Cs2LaunchOptionsState>({ ...DEFAULT_CS2_LAUNCH_STATE });
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => buildCs2LaunchOptions(state), [state]);

  const updateState = <K extends keyof Cs2LaunchOptionsState>(
    key: K,
    value: Cs2LaunchOptionsState[K]
  ) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopy = async () => {
    const text = result.commandLine;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setState({ ...DEFAULT_CS2_LAUNCH_STATE });
  };

  const handleClearAll = () => {
    setState({
      ...DEFAULT_CS2_LAUNCH_STATE,
      consoleEnabled: false,
      displayMode: 'none',
      resolutionEnabled: false,
      refreshEnabled: false,
      vulkanEnabled: false,
      noJoyEnabled: false,
      allowThirdPartySoftware: false,
      autoconfigEnabled: false,
      languageEnabled: false,
      execEnabled: false,
      fpsMaxEnabled: false,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Terminal className="w-4 h-4 shrink-0" />
            <span>Steam → Counter-Strike 2 → Properties → General → Launch Options</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Launch Options Generator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Clear All</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Verified Presets</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {LAUNCH_PRESETS.map((preset) => {
            const presetLine = buildCs2LaunchOptions(preset.state).commandLine;
            const isActive = presetLine === result.commandLine;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setState({ ...preset.state })}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                  isActive
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--text)]'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                }`}
              >
                <div className="text-xs font-bold">{preset.label}</div>
                <div className="text-[11px] font-mono text-[var(--muted)] truncate">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Output Box */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              Generated Steam Launch Options
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              &ldquo;-&rdquo; options configure engine startup; &ldquo;+&rdquo; options execute console commands on load.
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.commandLine}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Launch Line</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg px-4 py-3 font-mono text-xs sm:text-sm text-[var(--accent)] break-all min-h-[46px] flex items-center">
          {result.commandLine ? (
            <code>{result.commandLine}</code>
          ) : (
            <span className="text-[var(--muted)] italic">
              No flags selected — Steam will launch CS2 with default settings.
            </span>
          )}
        </div>

        {/* Active Safety / Usage Warnings */}
        {result.warnings.length > 0 && (
          <div className="space-y-2 pt-1">
            {result.warnings.map((w) => (
              <div
                key={w.id}
                className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-amber-300">{w.title}</div>
                  <div className="text-[var(--text-soft)] mt-0.5">{w.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verified Working Options Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Startup & Display Flags */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
            <Monitor className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              Startup &amp; Display Options
            </h3>
          </div>

          {/* Console */}
          <label className="flex items-start gap-3 p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] cursor-pointer hover:border-[var(--accent)]/50 transition-colors">
            <input
              type="checkbox"
              checked={state.consoleEnabled}
              onChange={(e) => updateState('consoleEnabled', e.target.checked)}
              className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
            />
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[var(--text)] flex items-center gap-2">
                <span>Developer Console</span>
                <code className="text-[11px] font-mono text-[var(--accent)]">-console</code>
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                Enables and opens the developer console automatically at startup.
              </p>
            </div>
          </label>

          {/* Display Mode */}
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2.5">
            <div className="text-xs font-bold text-[var(--text)]">Display Mode</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'none', label: 'In-Game Default' },
                  { id: 'fullscreen', label: '-fullscreen' },
                  { id: 'windowed', label: '-windowed' },
                  { id: 'sw', label: '-sw' },
                  { id: 'windowed-noborder', label: '-windowed -noborder' },
                  { id: 'sw-noborder', label: '-sw -noborder' },
                ] as Array<{ id: Cs2DisplayMode; label: string }>
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateState('displayMode', mode.id)}
                  className={`px-2.5 py-2 rounded-lg border text-[11px] font-mono transition-colors cursor-pointer truncate ${
                    state.displayMode === mode.id
                      ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white font-semibold'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Forced Resolution */}
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.resolutionEnabled}
                  onChange={(e) => updateState('resolutionEnabled', e.target.checked)}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text)]">Forced Resolution</span>
              </div>
              <code className="text-[11px] font-mono text-[var(--accent)]">-w &lt;px&gt; -h &lt;px&gt;</code>
            </label>

            {state.resolutionEnabled && (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-[var(--muted)] block mb-1">Width (px)</label>
                    <input
                      type="number"
                      min={320}
                      max={7680}
                      value={state.width}
                      onChange={(e) => updateState('width', parseInt(e.target.value, 10) || 1920)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[var(--muted)] block mb-1">Height (px)</label>
                    <input
                      type="number"
                      min={240}
                      max={4320}
                      value={state.height}
                      onChange={(e) => updateState('height', parseInt(e.target.value, 10) || 1080)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CS2_COMMON_RESOLUTIONS.map((res) => (
                    <button
                      key={res.label}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          resolutionEnabled: true,
                          width: res.width,
                          height: res.height,
                        }))
                      }
                      className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer transition-colors ${
                        state.width === res.width && state.height === res.height
                          ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                          : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {res.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Refresh Rate */}
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2.5">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.refreshEnabled}
                  onChange={(e) => updateState('refreshEnabled', e.target.checked)}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text)]">Monitor Refresh Rate</span>
              </div>
              <code className="text-[11px] font-mono text-[var(--accent)]">-refresh / -freq</code>
            </label>

            {state.refreshEnabled && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <div className="flex rounded-lg overflow-hidden border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => updateState('refreshFlag', 'refresh')}
                    className={`px-2.5 py-1.5 text-[11px] font-mono cursor-pointer ${
                      state.refreshFlag === 'refresh'
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--bg)] text-[var(--text-soft)]'
                    }`}
                  >
                    -refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState('refreshFlag', 'freq')}
                    className={`px-2.5 py-1.5 text-[11px] font-mono cursor-pointer ${
                      state.refreshFlag === 'freq'
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--bg)] text-[var(--text-soft)]'
                    }`}
                  >
                    -freq
                  </button>
                </div>
                <input
                  type="number"
                  min={30}
                  max={1000}
                  value={state.refreshHz}
                  onChange={(e) => updateState('refreshHz', parseInt(e.target.value, 10) || 144)}
                  className="w-24 px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
                <div className="flex gap-1">
                  {[144, 165, 240, 360].map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      onClick={() => updateState('refreshHz', hz)}
                      className="px-2 py-1 rounded bg-[var(--bg)] border border-[var(--border)] text-[11px] font-mono text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                    >
                      {hz}Hz
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Engine, Config & Opt-In Flags */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
            <Terminal className="w-4 h-4 text-[var(--primary-light)]" />
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              Renderer, Config &amp; Console Commands
            </h3>
          </div>

          {/* Vulkan + Nojoy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] cursor-pointer hover:border-[var(--accent)]/50 transition-colors">
              <input
                type="checkbox"
                checked={state.vulkanEnabled}
                onChange={(e) => updateState('vulkanEnabled', e.target.checked)}
                className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-[var(--text)]">Vulkan Renderer</div>
                <code className="text-[11px] font-mono text-[var(--accent)]">-vulkan</code>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Use Vulkan API instead of DirectX 11 (required on Linux).
                </p>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] cursor-pointer hover:border-[var(--accent)]/50 transition-colors">
              <input
                type="checkbox"
                checked={state.noJoyEnabled}
                onChange={(e) => updateState('noJoyEnabled', e.target.checked)}
                className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-[var(--text)]">Disable Joystick</div>
                <code className="text-[11px] font-mono text-[var(--accent)]">-nojoy</code>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Disables controller/joystick polling at engine startup.
                </p>
              </div>
            </label>
          </div>

          {/* Autoexec (+exec) */}
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.execEnabled}
                  onChange={(e) => updateState('execEnabled', e.target.checked)}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text)]">Run Autoexec Config</span>
              </div>
              <code className="text-[11px] font-mono text-[var(--accent)]">+exec &lt;file&gt;</code>
            </label>
            {state.execEnabled && (
              <input
                type="text"
                value={state.execFile}
                onChange={(e) => updateState('execFile', e.target.value)}
                placeholder="autoexec.cfg"
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            )}
          </div>

          {/* FPS Cap (+fps_max) */}
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.fpsMaxEnabled}
                  onChange={(e) => updateState('fpsMaxEnabled', e.target.checked)}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text)]">FPS Cap (0 = uncapped)</span>
              </div>
              <code className="text-[11px] font-mono text-[var(--accent)]">+fps_max &lt;n&gt;</code>
            </label>
            {state.fpsMaxEnabled && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={2000}
                  value={state.fpsMax}
                  onChange={(e) => updateState('fpsMax', Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-28 px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
                {[0, 240, 300, 400].map((fps) => (
                  <button
                    key={fps}
                    type="button"
                    onClick={() => updateState('fpsMax', fps)}
                    className="px-2 py-1 rounded bg-[var(--bg)] border border-[var(--border)] text-[11px] font-mono text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {fps === 0 ? '0 (Uncapped)' : fps}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language */}
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.languageEnabled}
                  onChange={(e) => updateState('languageEnabled', e.target.checked)}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-[var(--text)]">Force UI Language</span>
              </div>
              <code className="text-[11px] font-mono text-[var(--accent)]">-language &lt;name&gt;</code>
            </label>
            {state.languageEnabled && (
              <input
                type="text"
                value={state.language}
                onChange={(e) => updateState('language', e.target.value)}
                placeholder="english"
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            )}
          </div>

          {/* Opt-in Warnings: Third Party Software & Autoconfig */}
          <div className="space-y-2.5 pt-1">
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/5 border border-amber-500/25 cursor-pointer">
              <input
                type="checkbox"
                checked={state.allowThirdPartySoftware}
                onChange={(e) => updateState('allowThirdPartySoftware', e.target.checked)}
                className="mt-0.5 accent-amber-500 w-4 h-4 cursor-pointer"
              />
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[var(--text)] flex flex-wrap items-center gap-1.5">
                  <span>Allow Third-Party Software (Opt-In)</span>
                  <code className="text-[11px] font-mono text-amber-300">-allow_third_party_software</code>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  Required by some overlays or capture tools, but can lower your Trust Factor. Leave unchecked unless needed.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/5 border border-amber-500/25 cursor-pointer">
              <input
                type="checkbox"
                checked={state.autoconfigEnabled}
                onChange={(e) => updateState('autoconfigEnabled', e.target.checked)}
                className="mt-0.5 accent-amber-500 w-4 h-4 cursor-pointer"
              />
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[var(--text)] flex flex-wrap items-center gap-1.5">
                  <span>Reset Settings Once</span>
                  <code className="text-[11px] font-mono text-amber-300">-autoconfig</code>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  Resets video/config settings to defaults. Remove immediately after one launch so your settings are not wiped again.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Dead in CS2 + Unconfirmed Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
        {/* Delete these — they do nothing in CS2 */}
        <div className="bg-[var(--surface)] border border-red-500/30 rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Ban className="w-4 h-4 text-red-400 shrink-0" />
              <h3 className="text-sm font-bold text-red-300">
                Delete these — they do nothing in CS2
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)]">Never emitted</span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Legacy CS:GO tutorials still recommend obsolete flags that Source 2 ignores or removed. Remove these from Steam Launch Options:
          </p>
          <div className="space-y-2">
            {CS2_DEAD_LAUNCH_OPTIONS.map((item) => (
              <div
                key={item.flag}
                className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs"
              >
                <code className="font-mono font-semibold text-red-300 shrink-0">{item.flag}</code>
                <span className="text-[11px] text-[var(--muted)] sm:text-right">{item.reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Unconfirmed Options */}
        <div className="bg-[var(--surface)] border border-amber-500/30 rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-bold text-amber-300">
                Unconfirmed Launch Flags
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[var(--muted)]">Excluded by default</span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Sources disagree on whether these CPU scheduling flags provide any consistent benefit in CS2, so this generator does not emit them:
          </p>
          <div className="space-y-2">
            {CS2_UNCONFIRMED_LAUNCH_OPTIONS.map((item) => (
              <div
                key={item.flag}
                className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] space-y-1 text-xs"
              >
                <code className="font-mono font-semibold text-amber-300 block">{item.flag}</code>
                <span className="text-[11px] text-[var(--muted)] block">{item.reason}</span>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--text-soft)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              In CS2, leaving launch options minimal (for example <code className="font-mono text-[var(--accent)]">-console +exec autoexec.cfg</code>) avoids unnecessary engine conflicts.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
