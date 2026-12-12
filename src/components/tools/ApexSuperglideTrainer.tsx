/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Zap, Play, RotateCcw, CheckCircle2, XCircle, Settings2, Sparkles, TrendingUp } from 'lucide-react';

type FpsPreset = 60 | 120 | 144 | 240;

interface AttemptRecord {
  id: number;
  deltaMs: number;
  jumpTime: number;
  crouchTime: number;
  success: boolean;
  verdict: string;
  fps: FpsPreset;
  framesLateOrEarly: number;
}

const FPS_CONFIG: Record<FpsPreset, { label: string; frameMs: number; difficulty: string }> = {
  60: { label: '60 FPS', frameMs: 16.67, difficulty: 'Standard Window (16.7 ms)' },
  120: { label: '120 FPS', frameMs: 8.33, difficulty: 'Competitive Window (8.3 ms)' },
  144: { label: '144 FPS', frameMs: 6.94, difficulty: 'Pro Monitor Window (6.9 ms)' },
  240: { label: '240 FPS', frameMs: 4.17, difficulty: 'Ultra-Tight Window (4.2 ms)' },
};

export default function ApexSuperglideTrainer() {
  const [targetFps, setTargetFps] = useState<FpsPreset>(144);
  const [jumpKey, setJumpKey] = useState<string>('Space');
  const [crouchKey, setCrouchKey] = useState<string>('KeyC');
  const [listeningKey, setListeningKey] = useState<'jump' | 'crouch' | null>(null);

  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [lastAttempt, setLastAttempt] = useState<AttemptRecord | null>(null);

  const lastJumpTimeRef = useRef<number | null>(null);
  const lastCrouchTimeRef = useRef<number | null>(null);
  const pendingEvalRef = useRef<NodeJS.Timeout | null>(null);

  const activeFps = FPS_CONFIG[targetFps];

  const evaluateInput = useCallback(
    (jTime: number, cTime: number) => {
      const deltaMs = cTime - jTime;
      const frameMs = activeFps.frameMs;
      let success = false;
      let verdict = '';
      let framesLateOrEarly = 0;

      if (deltaMs < 0) {
        framesLateOrEarly = Math.round((deltaMs / frameMs) * 10) / 10;
        verdict = `Crouched too early (${Math.abs(deltaMs).toFixed(1)} ms before Jump)`;
      } else if (deltaMs === 0) {
        verdict = 'Same frame input (Crouch must register 1 frame after Jump)';
      } else if (deltaMs <= frameMs) {
        success = true;
        verdict = `PERFECT SUPERGLIDE! (${deltaMs.toFixed(1)} ms · within 1 frame)`;
      } else {
        framesLateOrEarly = Math.round(((deltaMs - frameMs) / frameMs) * 10) / 10;
        verdict = `Crouched too late (+${(deltaMs - frameMs).toFixed(1)} ms past 1-frame window)`;
      }

      const record: AttemptRecord = {
        id: Date.now(),
        deltaMs: Math.round(deltaMs * 10) / 10,
        jumpTime: jTime,
        crouchTime: cTime,
        success,
        verdict,
        fps: targetFps,
        framesLateOrEarly,
      };

      setLastAttempt(record);
      setAttempts((prev) => [record, ...prev.slice(0, 49)]);

      lastJumpTimeRef.current = null;
      lastCrouchTimeRef.current = null;
    },
    [activeFps.frameMs, targetFps]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (listeningKey) {
        e.preventDefault();
        if (listeningKey === 'jump') {
          setJumpKey(e.code);
        } else {
          setCrouchKey(e.code);
        }
        setListeningKey(null);
        return;
      }

      const now = performance.now();

      if (e.code === jumpKey) {
        lastJumpTimeRef.current = now;
        if (lastCrouchTimeRef.current !== null && now - lastCrouchTimeRef.current < 250) {
          if (pendingEvalRef.current) clearTimeout(pendingEvalRef.current);
          evaluateInput(now, lastCrouchTimeRef.current);
        } else {
          if (pendingEvalRef.current) clearTimeout(pendingEvalRef.current);
          pendingEvalRef.current = setTimeout(() => {
            if (lastJumpTimeRef.current !== null) {
              setLastAttempt({
                id: Date.now(),
                deltaMs: 999,
                jumpTime: lastJumpTimeRef.current,
                crouchTime: 0,
                success: false,
                verdict: 'Jump only (no crouch detected within 250 ms)',
                fps: targetFps,
                framesLateOrEarly: 0,
              });
              lastJumpTimeRef.current = null;
            }
          }, 300);
        }
      } else if (e.code === crouchKey) {
        lastCrouchTimeRef.current = now;
        if (lastJumpTimeRef.current !== null && now - lastJumpTimeRef.current < 250) {
          if (pendingEvalRef.current) clearTimeout(pendingEvalRef.current);
          evaluateInput(lastJumpTimeRef.current, now);
        } else {
          if (pendingEvalRef.current) clearTimeout(pendingEvalRef.current);
          pendingEvalRef.current = setTimeout(() => {
            if (lastCrouchTimeRef.current !== null) {
              setLastAttempt({
                id: Date.now(),
                deltaMs: -999,
                jumpTime: 0,
                crouchTime: lastCrouchTimeRef.current,
                success: false,
                verdict: 'Crouch only (no jump detected within 250 ms)',
                fps: targetFps,
                framesLateOrEarly: 0,
              });
              lastCrouchTimeRef.current = null;
            }
          }, 300);
        }
      }
    },
    [listeningKey, jumpKey, crouchKey, evaluateInput, targetFps]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const stats = useMemo(() => {
    if (attempts.length === 0) {
      return { total: 0, successes: 0, rate: 0, avgDelta: 0 };
    }
    const successes = attempts.filter((a) => a.success).length;
    const rate = Math.round((successes / attempts.length) * 100);
    const validDeltas = attempts.filter((a) => Math.abs(a.deltaMs) < 150).map((a) => a.deltaMs);
    const avgDelta = validDeltas.length
      ? Math.round((validDeltas.reduce((sum, d) => sum + d, 0) / validDeltas.length) * 10) / 10
      : 0;
    return { total: attempts.length, successes, rate, avgDelta };
  }, [attempts]);

  const simulateSuccess = () => {
    const perfectDelta = activeFps.frameMs * 0.55;
    const now = performance.now();
    evaluateInput(now, now + perfectDelta);
  };

  const clearHistory = () => {
    setAttempts([]);
    setLastAttempt(null);
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Target FPS Selector & Keybind Bar */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block mb-1">
              Select Your Target FPS Window
            </span>
            <div className="flex flex-wrap gap-2">
              {([60, 120, 144, 240] as FpsPreset[]).map((fps) => (
                <button
                  key={fps}
                  type="button"
                  onClick={() => setTargetFps(fps)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition ${
                    targetFps === fps
                      ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                  }`}
                >
                  {fps} FPS ({FPS_CONFIG[fps].frameMs.toFixed(1)} ms)
                </button>
              ))}
            </div>
          </div>

          {/* Keybind configurators */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setListeningKey('jump')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                listeningKey === 'jump'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200 animate-pulse'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
              }`}
            >
              Jump: <span className="text-white font-mono">{listeningKey === 'jump' ? 'Press Key...' : jumpKey}</span>
            </button>
            <button
              type="button"
              onClick={() => setListeningKey('crouch')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                listeningKey === 'crouch'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200 animate-pulse'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
              }`}
            >
              Crouch: <span className="text-white font-mono">{listeningKey === 'crouch' ? 'Press Key...' : crouchKey}</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-zinc-400">
          Target Window at {targetFps} FPS: <strong className="text-white">{activeFps.frameMs.toFixed(2)} ms</strong>. Press Jump ({jumpKey}) immediately followed by Crouch ({crouchKey}) within {activeFps.frameMs.toFixed(1)} ms.
        </p>
      </div>

      {/* Main Interactive Practice Pad */}
      <div
        className={`rounded-2xl border p-8 text-center transition-all duration-200 ${
          lastAttempt?.success
            ? 'border-emerald-500/60 bg-gradient-to-b from-emerald-950/40 to-zinc-950 ring-2 ring-emerald-500/30'
            : lastAttempt
            ? 'border-rose-500/50 bg-gradient-to-b from-rose-950/30 to-zinc-950'
            : 'border-zinc-800 bg-zinc-900/60'
        }`}
      >
        <div className="max-w-md mx-auto space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border border-rose-500/40 bg-rose-500/15 text-rose-300 mb-1">
            <Zap className="w-7 h-7" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {lastAttempt ? (
              lastAttempt.success ? (
                <span className="text-emerald-300 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-7 h-7" /> Superglide Success!
                </span>
              ) : (
                <span className="text-rose-300 flex items-center justify-center gap-2">
                  <XCircle className="w-7 h-7" /> Timing Missed
                </span>
              )
            ) : (
              'Ready for Input'
            )}
          </h2>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 font-mono">
            <div className="text-xs uppercase text-zinc-400 font-semibold mb-1">Input Gap (t_crouch − t_jump)</div>
            <div className="text-4xl font-black text-white">
              {lastAttempt && Math.abs(lastAttempt.deltaMs) < 500
                ? `${lastAttempt.deltaMs > 0 ? '+' : ''}${lastAttempt.deltaMs.toFixed(1)} ms`
                : '—'}
            </div>
            <div className="text-xs text-zinc-400 mt-1">
              {lastAttempt ? lastAttempt.verdict : `Target window: 0.1 ms to +${activeFps.frameMs.toFixed(1)} ms`}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={simulateSuccess}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-300 hover:border-emerald-500 hover:text-white transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Test Perfect Demo ({activeFps.frameMs.toFixed(1)} ms)
            </button>
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Stats
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-rose-500/35 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <TrendingUp className="w-3.5 h-3.5" /> Success Rate
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {stats.rate}%
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {stats.successes} / {stats.total} successful glides
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Zap className="w-3.5 h-3.5 text-sky-400" /> Avg Input Delta
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-sky-300">
            {stats.avgDelta > 0 ? `+${stats.avgDelta}` : stats.avgDelta} <span className="text-base text-zinc-400">ms</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">Target: ~{activeFps.frameMs.toFixed(1)} ms</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Total Attempts
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">
            {stats.total}
          </div>
          <div className="text-xs text-zinc-400 mt-1">Logged in this session</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Settings2 className="w-3.5 h-3.5 text-amber-400" /> Target FPS
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-amber-300">
            {targetFps} FPS
          </div>
          <div className="text-xs text-zinc-400 mt-1">{activeFps.difficulty}</div>
        </div>
      </div>

      {/* Frame Windows Breakdown Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
        <h2 className="text-base font-bold text-white">Apex Legends Superglide Frame Timing Windows by Monitor Refresh Rate</h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">Framerate</th>
                <th className="py-3 px-3 text-right">Frame Duration</th>
                <th className="py-3 px-3 text-right">Superglide Input Window</th>
                <th className="py-3 px-3">Execution Difficulty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {([60, 120, 144, 240] as FpsPreset[]).map((fps) => {
                const isSelected = fps === targetFps;
                const spec = FPS_CONFIG[fps];
                return (
                  <tr
                    key={fps}
                    onClick={() => setTargetFps(fps)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-rose-500/15' : 'hover:bg-zinc-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">{fps} FPS</td>
                    <td className="py-2.5 px-3 text-right font-mono text-sky-300">{spec.frameMs.toFixed(2)} ms</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-300">0.1 ms – {spec.frameMs.toFixed(2)} ms</td>
                    <td className="py-2.5 px-3 text-xs text-zinc-300">{spec.difficulty}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
