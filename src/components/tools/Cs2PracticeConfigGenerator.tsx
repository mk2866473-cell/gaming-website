/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Ban,
  Bomb,
  Bot,
  Check,
  Clock,
  Copy,
  Crosshair,
  Download,
  FileCode2,
  HeartHandshake,
  Info,
  Infinity as InfinityIcon,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  CS2_DEAD_PRACTICE_COMMANDS,
  Cs2InfiniteAmmoMode,
  Cs2PracticeConfigState,
  DEFAULT_CS2_PRACTICE_CONFIG,
  buildCs2PracticeConfig,
  sanitizePracticeKey,
} from '../../data/cs2PracticeAndBombData';

interface PracticePreset {
  id: string;
  label: string;
  description: string;
  state: Cs2PracticeConfigState;
}

const PRACTICE_PRESETS: PracticePreset[] = [
  {
    id: 'full-practice',
    label: 'Full Practice Server',
    description: 'Grenades + Infinite Ammo 1 + Buy Anywhere + Bots Off + Endless + Respawn + Impacts + Noclip',
    state: { ...DEFAULT_CS2_PRACTICE_CONFIG },
  },
  {
    id: 'smoke-lineups-minimal',
    label: 'Grenade Lineups Minimal',
    description: 'Grenade practice + Infinite Ammo (1) + Buy anywhere + Bots off',
    state: {
      grenadePractice: true,
      trailTime: 8,
      rethrowKey: 'n',
      infiniteAmmoMode: 1,
      buyAnywhereAndMoney: true,
      botsOff: true,
      endlessRound: false,
      respawnOnDeath: false,
      impactMarkers: false,
      impactsTime: 10,
      noclipBindEnabled: false,
      noclipKey: 'v',
      godMode: false,
      godKey: 'p',
      restartGameAtEnd: true,
    },
  },
  {
    id: 'aim-dm-bots',
    label: 'Spray & Impact Lab',
    description: 'Infinite Ammo (2) + Impact Markers (10s) + Respawn + Endless Round',
    state: {
      grenadePractice: false,
      trailTime: 8,
      rethrowKey: 'n',
      infiniteAmmoMode: 2,
      buyAnywhereAndMoney: true,
      botsOff: false,
      endlessRound: true,
      roundTimeMinutes: 60,
      respawnOnDeath: true,
      impactMarkers: true,
      impactsTime: 10,
      noclipBindEnabled: false,
      noclipKey: 'v',
      godMode: false,
      godKey: 'p',
      restartGameAtEnd: true,
    },
  },
];

export default function Cs2PracticeConfigGenerator() {
  const [state, setState] = useState<Cs2PracticeConfigState>({
    ...DEFAULT_CS2_PRACTICE_CONFIG,
  });
  const [cfgFileName, setCfgFileName] = useState<string>('practice.cfg');
  const [copied, setCopied] = useState<boolean>(false);

  const cleanFileName = useMemo(() => {
    const raw = cfgFileName.trim().replace(/[^a-zA-Z0-9._-]/g, '') || 'practice.cfg';
    return raw.endsWith('.cfg') ? raw : `${raw}.cfg`;
  }, [cfgFileName]);

  const execBaseName = useMemo(
    () => cleanFileName.replace(/\.cfg$/i, ''),
    [cleanFileName]
  );

  const cfgOutput = useMemo(() => buildCs2PracticeConfig(state), [state]);

  const updateState = <K extends keyof Cs2PracticeConfigState>(
    key: K,
    value: Cs2PracticeConfigState[K]
  ) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cfgOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([`${cfgOutput}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cleanFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setState({ ...DEFAULT_CS2_PRACTICE_CONFIG });
    setCfgFileName('practice.cfg');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <FileCode2 className="w-4 h-4 shrink-0" />
            <span>Verified Source 2 Commands · sv_cheats 1 First · Local Server Only</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Practice Config Generator
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-soft)] uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Server Presets</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {PRACTICE_PRESETS.map((preset) => {
            const matches = buildCs2PracticeConfig(preset.state) === cfgOutput;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setState({ ...preset.state })}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                  matches
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--text)]'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--text-soft)]/50'
                }`}
              >
                <div className="text-xs font-bold">{preset.label}</div>
                <div className="text-[11px] text-[var(--muted)] leading-snug">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Practice Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Grenade Practice */}
        <div
          className={`p-4 rounded-xl border space-y-3 ${
            state.grenadePractice
              ? 'bg-[var(--surface)] border-[var(--accent)]/40'
              : 'bg-[var(--bg)] border-[var(--border)] opacity-80'
          }`}
        >
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={state.grenadePractice}
                onChange={(e) => updateState('grenadePractice', e.target.checked)}
                className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
                  <Bomb className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>Grenade Practice Suite</span>
                </div>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Carry 5 grenades (<code className="font-mono text-[var(--text-soft)]">ammo_grenade_limit_total 5</code>), PIP camera preview, trail time, live arc (<code className="font-mono text-[var(--text-soft)]">cl_grenadepreview 1</code>), and rethrow bind.
                </p>
              </div>
            </div>
          </label>

          {state.grenadePractice && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] text-[var(--muted)] block mb-1">
                  Trail Time (1–8 s max)
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={state.trailTime}
                  onChange={(e) =>
                    updateState(
                      'trailTime',
                      Math.max(1, Math.min(8, parseInt(e.target.value, 10) || 8))
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-[11px] text-[var(--muted)] block mb-1">
                  Rethrow Last Grenade Key
                </label>
                <input
                  type="text"
                  value={state.rethrowKey}
                  onChange={(e) => updateState('rethrowKey', e.target.value)}
                  placeholder="n"
                  className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          )}
        </div>

        {/* 2. Infinite Ammo */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text)]">
            <InfinityIcon className="w-4 h-4 text-[var(--primary-light)]" />
            <span>Infinite Ammo Mode (<code className="font-mono text-[var(--accent)]">sv_infinite_ammo</code>)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                { mode: 1, title: 'Mode 1 (No Reload)', sub: 'Grenades & mags never deplete' },
                { mode: 2, title: 'Mode 2 (Reload)', sub: 'Infinite reserve, still reloads' },
                { mode: 0, title: 'Off', sub: 'Normal magazine & util count' },
              ] as Array<{ mode: Cs2InfiniteAmmoMode; title: string; sub: string }>
            ).map((opt) => (
              <button
                key={opt.mode}
                type="button"
                onClick={() => updateState('infiniteAmmoMode', opt.mode)}
                className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  state.infiniteAmmoMode === opt.mode
                    ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white'
                    : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">{opt.title}</div>
                <div className="text-[10px] text-[var(--muted)] mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Buy Anywhere & Big Money */}
        <label
          className={`flex items-start gap-2.5 p-4 rounded-xl border cursor-pointer ${
            state.buyAnywhereAndMoney
              ? 'bg-[var(--surface)] border-[var(--accent)]/40'
              : 'bg-[var(--bg)] border-[var(--border)] opacity-80'
          }`}
        >
          <input
            type="checkbox"
            checked={state.buyAnywhereAndMoney}
            onChange={(e) => updateState('buyAnywhereAndMoney', e.target.checked)}
            className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
          />
          <div className="space-y-1">
            <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Buy Anywhere + Long Buy Time + $60,000 Money</span>
            </div>
            <p className="text-[11px] font-mono text-[var(--muted)]">
              mp_buy_anywhere 1 · mp_buytime 9999 · mp_startmoney 60000 · mp_maxmoney 60000
            </p>
          </div>
        </label>

        {/* 4. Bots Off */}
        <label
          className={`flex items-start gap-2.5 p-4 rounded-xl border cursor-pointer ${
            state.botsOff
              ? 'bg-[var(--surface)] border-[var(--accent)]/40'
              : 'bg-[var(--bg)] border-[var(--border)] opacity-80'
          }`}
        >
          <input
            type="checkbox"
            checked={state.botsOff}
            onChange={(e) => updateState('botsOff', e.target.checked)}
            className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
          />
          <div className="space-y-1">
            <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Bots Off &amp; Remove Team Limits</span>
            </div>
            <p className="text-[11px] font-mono text-[var(--muted)]">
              bot_kick · bot_quota 0 · mp_limitteams 0 · mp_autoteambalance 0
            </p>
          </div>
        </label>

        {/* 5. Endless Round */}
        <label
          className={`flex items-start gap-2.5 p-4 rounded-xl border cursor-pointer ${
            state.endlessRound
              ? 'bg-[var(--surface)] border-[var(--accent)]/40'
              : 'bg-[var(--bg)] border-[var(--border)] opacity-80'
          }`}
        >
          <input
            type="checkbox"
            checked={state.endlessRound}
            onChange={(e) => updateState('endlessRound', e.target.checked)}
            className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
          />
          <div className="space-y-1">
            <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Endless 60-Min Round (No Freeze / Ignore Win Conditions)</span>
            </div>
            <p className="text-[11px] font-mono text-[var(--muted)]">
              mp_warmup_end · mp_freezetime 0 · mp_roundtime 60 · mp_roundtime_defuse 60 · mp_ignore_round_win_conditions 1
            </p>
          </div>
        </label>

        {/* 6. Respawn on Death */}
        <label
          className={`flex items-start gap-2.5 p-4 rounded-xl border cursor-pointer ${
            state.respawnOnDeath
              ? 'bg-[var(--surface)] border-[var(--accent)]/40'
              : 'bg-[var(--bg)] border-[var(--border)] opacity-80'
          }`}
        >
          <input
            type="checkbox"
            checked={state.respawnOnDeath}
            onChange={(e) => updateState('respawnOnDeath', e.target.checked)}
            className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
          />
          <div className="space-y-1">
            <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Instant Respawn on Death (CT &amp; T)</span>
            </div>
            <p className="text-[11px] font-mono text-[var(--muted)]">
              mp_respawn_on_death_ct 1 · mp_respawn_on_death_t 1
            </p>
          </div>
        </label>

        {/* 7. Impact Markers */}
        <div
          className={`p-4 rounded-xl border space-y-3 ${
            state.impactMarkers
              ? 'bg-[var(--surface)] border-[var(--accent)]/40'
              : 'bg-[var(--bg)] border-[var(--border)] opacity-80'
          }`}
        >
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={state.impactMarkers}
              onChange={(e) => updateState('impactMarkers', e.target.checked)}
              className="mt-0.5 accent-[var(--primary)] w-4 h-4 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Bullet Impact Markers</span>
              </div>
              <p className="text-[11px] font-mono text-[var(--muted)] mt-0.5">
                sv_showimpacts 1 · sv_showimpacts_time {state.impactsTime}
              </p>
            </div>
          </label>
          {state.impactMarkers && (
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-[var(--muted)]">Marker duration (s):</label>
              <input
                type="number"
                min={1}
                max={30}
                value={state.impactsTime}
                onChange={(e) =>
                  updateState(
                    'impactsTime',
                    Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 10))
                  )
                }
                className="w-20 px-2.5 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}
        </div>

        {/* 8. Optional Fun Toggles (Noclip, God, Restart) */}
        <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-3">
          <div className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5 text-[var(--primary-light)]" />
            <span>Optional Cheat-Flagged Controls &amp; Restart</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] space-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={state.noclipBindEnabled}
                  onChange={(e) => updateState('noclipBindEnabled', e.target.checked)}
                  className="accent-[var(--primary)] w-3.5 h-3.5 cursor-pointer"
                />
                <span>Noclip Bind</span>
              </label>
              {state.noclipBindEnabled && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[var(--muted)]">Key:</span>
                  <input
                    type="text"
                    value={state.noclipKey}
                    onChange={(e) => updateState('noclipKey', e.target.value)}
                    placeholder="v"
                    className="w-full px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              )}
              <div className="text-[10px] font-mono text-[var(--muted)]">
                bind &quot;{sanitizePracticeKey(state.noclipKey, 'v')}&quot; &quot;noclip&quot;
              </div>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={state.godMode}
                    onChange={(e) => updateState('godMode', e.target.checked)}
                    className="accent-[var(--primary)] w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>God Mode Bind (Toggle-Safe)</span>
                </label>
                {state.godMode && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-[var(--muted)]">Key:</span>
                    <input
                      type="text"
                      value={state.godKey ?? 'p'}
                      onChange={(e) => updateState('godKey', e.target.value)}
                      placeholder="p"
                      className="w-full px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                )}
                <div className="text-[10px] font-mono text-[var(--muted)]">
                  bind &quot;{sanitizePracticeKey(state.godKey ?? 'p', 'p')}&quot; &quot;god&quot; · Note: bare <code>god</code> toggles off on re-exec
                </div>
              </div>
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] cursor-pointer text-xs font-semibold text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={state.restartGameAtEnd}
                  onChange={(e) => updateState('restartGameAtEnd', e.target.checked)}
                  className="accent-[var(--primary)] w-3.5 h-3.5 cursor-pointer"
                />
                <span>Append <code>mp_restartgame 1</code></span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Generated .cfg Block + Instructions */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-xs font-bold text-[var(--text)]">Filename:</label>
            <input
              type="text"
              value={cfgFileName}
              onChange={(e) => setCfgFileName(e.target.value)}
              placeholder="practice.cfg"
              className="px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono text-[var(--accent)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {cleanFileName}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied Config</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy .cfg</span>
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="bg-[var(--surface-raised)] border border-[var(--border)] rounded-xl p-4 text-xs font-mono text-[var(--accent)] overflow-x-auto leading-relaxed whitespace-pre">
          <code>{cfgOutput}</code>
        </pre>

        {/* Save & Exec Instructions */}
        <div className="p-3.5 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-start gap-2.5 text-xs">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1 text-[var(--text-soft)]">
            <div className="font-bold text-[var(--text)]">How to load on a local practice server:</div>
            <p>
              Save this file into{' '}
              <code className="font-mono text-[var(--accent)]">game/csgo/cfg/{cleanFileName}</code>
              , start a Practice / offline map, open console, and type{' '}
              <code className="font-mono text-[var(--accent)]">exec {execBaseName}</code>. Because{' '}
              <code className="font-mono text-[var(--accent)]">sv_cheats 1</code> is listed first, all
              cheat-protected trajectory, ammo, and impact commands apply cleanly.
            </p>
          </div>
        </div>
      </div>

      {/* Dead Commands Never Emitted Panel */}
      <div className="bg-[var(--surface)] border border-red-500/30 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Ban className="w-4 h-4 text-red-400 shrink-0" />
            <h3 className="text-sm font-bold text-red-300">
              Dead CS:GO Grenade Commands — Never Emitted in CS2
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)]">Removed in Source 2</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CS2_DEAD_PRACTICE_COMMANDS.map((item) => (
            <div
              key={item.command}
              className="p-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] space-y-1 text-xs"
            >
              <code className="font-mono font-semibold text-red-300 block">{item.command}</code>
              <span className="text-[11px] text-[var(--muted)] block">{item.reason}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
