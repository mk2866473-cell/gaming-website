/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gamepad2, Info } from 'lucide-react';
import { formatGamepadAnalog } from '../../data/pcAndDeviceToolsData';

interface GamepadSnapshotButton {
  index: number;
  pressed: boolean;
  touched: boolean;
  value: number;
}

interface GamepadSnapshot {
  index: number;
  id: string;
  mapping: string;
  buttons: GamepadSnapshotButton[];
  axes: number[];
}

const STANDARD_BUTTON_LABELS: Record<number, string> = {
  0: 'Bottom Face (B0)',
  1: 'Right Face (B1)',
  2: 'Left Face (B2)',
  3: 'Top Face (B3)',
  4: 'Left Bumper (B4)',
  5: 'Right Bumper (B5)',
  6: 'Left Trigger (B6)',
  7: 'Right Trigger (B7)',
  8: 'Back / Select (B8)',
  9: 'Start / Menu (B9)',
  10: 'Left Stick Click (B10)',
  11: 'Right Stick Click (B11)',
  12: 'D-Pad Up (B12)',
  13: 'D-Pad Down (B13)',
  14: 'D-Pad Left (B14)',
  15: 'D-Pad Right (B15)',
  16: 'Home / Guide (B16)'
};

function readConnectedSnapshots(): GamepadSnapshot[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  const rawList = navigator.getGamepads();
  const out: GamepadSnapshot[] = [];
  for (let i = 0; i < rawList.length; i++) {
    const pad = rawList[i];
    if (!pad || !pad.connected) continue;
    out.push({
      index: pad.index,
      id: pad.id || `Controller ${pad.index}`,
      mapping: pad.mapping || 'non-standard',
      buttons: Array.from(pad.buttons, (b, idx) => ({
        index: idx,
        pressed: Boolean(b.pressed),
        touched: Boolean(b.touched),
        value: typeof b.value === 'number' && Number.isFinite(b.value) ? b.value : 0
      })),
      axes: Array.from(pad.axes, (a) => (typeof a === 'number' && Number.isFinite(a) ? a : 0))
    });
  }
  return out;
}

const UI_SYNC_INTERVAL_MS = 33;

function snapshotsEqual(a: GamepadSnapshot[], b: GamepadSnapshot[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const pa = a[i];
    const pb = b[i];
    if (
      pa.index !== pb.index ||
      pa.id !== pb.id ||
      pa.mapping !== pb.mapping ||
      pa.buttons.length !== pb.buttons.length ||
      pa.axes.length !== pb.axes.length
    ) {
      return false;
    }
    for (let j = 0; j < pa.buttons.length; j++) {
      const ba = pa.buttons[j];
      const bb = pb.buttons[j];
      if (ba.pressed !== bb.pressed || ba.touched !== bb.touched || ba.value !== bb.value) {
        return false;
      }
    }
    for (let j = 0; j < pa.axes.length; j++) {
      if (pa.axes[j] !== pb.axes[j]) {
        return false;
      }
    }
  }
  return true;
}

export default function GamepadTester() {
  const [gamepads, setGamepads] = useState<GamepadSnapshot[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastUiSyncRef = useRef<number>(-Infinity);
  const lastCommittedPadsRef = useRef<GamepadSnapshot[]>([]);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 620,
    height: 250,
    dpr: 1
  });

  const drawControllerDiagram = useCallback((pad: GamepadSnapshot | undefined) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    if (!pad) {
      ctx.restore();
      return;
    }

    const cx = width / 2;
    const cy = height / 2 + 10;
    const scale = Math.min(width / 560, height / 250);

    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Controller body outline
    ctx.fillStyle = '#11172d';
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-200, -76, 400, 152, 56);
    ctx.fill();
    ctx.stroke();

    const btn = (i: number) => pad.buttons[i] ?? { pressed: false, value: 0 };

    // Left & Right Triggers (analog meters)
    const drawTrigger = (x: number, bIdx: number, label: string) => {
      const b = btn(bIdx);
      ctx.fillStyle = '#0a0f24';
      ctx.strokeStyle = b.pressed || b.value > 0.05 ? '#a78bfa' : '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, -112, 74, 22, 6);
      ctx.fill();
      ctx.stroke();

      if (b.value > 0) {
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.roundRect(x + 2, -110, 70 * Math.max(0, Math.min(1, b.value)), 18, 4);
        ctx.fill();
      }

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${label}: ${formatGamepadAnalog(b.value)}`, x + 37, -97);
    };
    drawTrigger(-165, 6, 'B6');
    drawTrigger(91, 7, 'B7');

    // Left & Right Bumpers
    const drawBumper = (x: number, bIdx: number, label: string) => {
      const b = btn(bIdx);
      ctx.fillStyle = b.pressed ? '#8b5cf6' : '#1e293b';
      ctx.strokeStyle = b.pressed ? '#c4b5fd' : '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, -86, 82, 16, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = b.pressed ? '#ffffff' : '#94a3b8';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + 41, -74);
    };
    drawBumper(-169, 4, 'B4');
    drawBumper(87, 5, 'B5');

    // Circular Button Helper
    const drawCircleButton = (x: number, y: number, r: number, bIdx: number, label: string) => {
      const b = btn(bIdx);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = b.pressed ? '#8b5cf6' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = b.pressed ? '#ddd6fe' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = b.pressed ? '#ffffff' : '#cbd5e1';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    };

    // Center menu buttons B8, B9, B16
    drawCircleButton(-34, -18, 11, 8, 'B8');
    drawCircleButton(34, -18, 11, 9, 'B9');
    drawCircleButton(0, 14, 13, 16, 'B16');

    // Face Buttons B0-B3 (Right)
    drawCircleButton(132, 8, 13, 0, 'B0');
    drawCircleButton(160, -20, 13, 1, 'B1');
    drawCircleButton(104, -20, 13, 2, 'B2');
    drawCircleButton(132, -48, 13, 3, 'B3');

    // D-Pad B12-B15 (Lower Left)
    drawCircleButton(-76, 10, 11, 12, '12');
    drawCircleButton(-76, 46, 11, 13, '13');
    drawCircleButton(-94, 28, 11, 14, '14');
    drawCircleButton(-58, 28, 11, 15, '15');

    // Sticks (Left: axes 0,1 + B10; Right: axes 2,3 + B11)
    const drawStick = (cxStick: number, cyStick: number, axX: number, axY: number, clickIdx: number, tag: string) => {
      const xVal = pad.axes[axX] ?? 0;
      const yVal = pad.axes[axY] ?? 0;
      const clicked = btn(clickIdx).pressed;

      ctx.beginPath();
      ctx.arc(cxStick, cyStick, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#070b19';
      ctx.fill();
      ctx.strokeStyle = clicked ? '#34d399' : '#475569';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Stick cap shifted by live axes
      const capX = cxStick + Math.max(-1, Math.min(1, xVal)) * 18;
      const capY = cyStick + Math.max(-1, Math.min(1, yVal)) * 18;
      ctx.beginPath();
      ctx.arc(capX, capY, 13, 0, Math.PI * 2);
      ctx.fillStyle = clicked ? '#10b981' : '#8b5cf6';
      ctx.fill();
      ctx.strokeStyle = '#ede9fe';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, capX, capY);
    };

    drawStick(-132, -20, 0, 1, 10, 'LS');
    drawStick(68, 28, 2, 3, 11, 'RS');

    ctx.restore();
  }, []);

  const syncCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
  }, []);

  useEffect(() => {
    syncCanvas();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvas())
        : null;
    if (observer && wrapperRef.current) {
      observer.observe(wrapperRef.current);
    }

    let running = true;
    const commitIfChanged = (pads: GamepadSnapshot[]) => {
      if (!snapshotsEqual(lastCommittedPadsRef.current, pads)) {
        lastCommittedPadsRef.current = pads;
        setGamepads(pads);
      }
    };

    const tick = (now: number) => {
      if (!running) return;
      const pads = readConnectedSnapshots();
      if (now - lastUiSyncRef.current >= UI_SYNC_INTERVAL_MS) {
        lastUiSyncRef.current = now;
        commitIfChanged(pads);
      }
      const current = pads.find((p) => p.index === selectedIndex) ?? pads[0];
      drawControllerDiagram(current);
      rafRef.current = requestAnimationFrame(tick);
    };

    const onChange = () => {
      const pads = readConnectedSnapshots();
      lastUiSyncRef.current = performance.now();
      commitIfChanged(pads);
    };

    window.addEventListener('gamepadconnected', onChange);
    window.addEventListener('gamepaddisconnected', onChange);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      running = false;
      if (observer) observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('gamepadconnected', onChange);
      window.removeEventListener('gamepaddisconnected', onChange);
    };
  }, [drawControllerDiagram, selectedIndex, syncCanvas]);

  const activePad = gamepads.find((p) => p.index === selectedIndex) ?? gamepads[0];

  return (
    <div className="space-y-6">
      {/* Header & Device Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Gamepad2 className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Live Gamepad &amp; Controller Input Monitor
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Raw Gamepad API readouts via requestAnimationFrame · Buttons (0.00–1.00) &amp; Axes (−1.00 to +1.00)
            </p>
          </div>
        </div>

        {gamepads.length > 1 && (
          <select
            aria-label="Select connected controller"
            value={activePad?.index ?? 0}
            onChange={(e) => setSelectedIndex(Number(e.target.value))}
            className="field px-3 py-2 text-xs max-w-[260px] truncate cursor-pointer"
          >
            {gamepads.map((pad) => (
              <option key={pad.index} value={pad.index}>
                #{pad.index}: {pad.id}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Waiting State vs Live Connected Dashboard */}
      {!activePad ? (
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-10 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center">
            <Gamepad2 className="w-7 h-7 text-[var(--primary-light)]" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Connect your controller and press any button
          </h3>
          <p className="text-xs text-[var(--muted)] max-w-md mx-auto leading-relaxed">
            The browser Gamepad API only exposes a connected controller after you press a button or move a stick on it.
          </p>
        </div>
      ) : (
        <>
          {/* Reported Controller Metadata */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-7 min-w-0">
              <span className="text-[11px] text-[var(--muted)] block">
                Controller Reported ID
              </span>
              <span className="text-xs sm:text-sm font-mono font-bold text-[var(--text)] break-words">
                {activePad.id}
              </span>
            </div>
            <div className="md:col-span-5 grid grid-cols-3 gap-2 text-center">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl py-2 px-2">
                <span className="text-[10px] text-[var(--muted)] block">Mapping</span>
                <span className="text-xs font-mono font-bold text-[var(--text)]">{activePad.mapping}</span>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl py-2 px-2">
                <span className="text-[10px] text-[var(--muted)] block">Buttons</span>
                <span className="text-xs font-mono font-bold tabular-nums text-[var(--primary-light)]">
                  {activePad.buttons.length}
                </span>
              </div>
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl py-2 px-2">
                <span className="text-[10px] text-[var(--muted)] block">Axes</span>
                <span className="text-xs font-mono font-bold tabular-nums text-emerald-400">
                  {activePad.axes.length}
                </span>
              </div>
            </div>
          </div>

          {/* Live Controller Diagram */}
          <div
            ref={wrapperRef}
            className="w-full rounded-2xl overflow-hidden border border-[var(--border)] bg-[#070b19]"
          >
            <canvas
              ref={canvasRef}
              aria-label="Live controller button, trigger, and stick diagram"
              className="w-full h-[250px] block"
            />
          </div>

          {/* Every Button Readout */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h3 className="text-sm font-bold text-[var(--text)]">
                All Reported Buttons (Index, State &amp; Analog Value 0.00–1.00)
              </h3>
              <span className="text-xs text-[var(--muted)]">
                Exact raw API values (never rescaled)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {activePad.buttons.map((b) => {
                const isActive = b.pressed || b.value > 0.01;
                return (
                  <div
                    key={b.index}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      b.pressed
                        ? 'bg-violet-500/20 border-violet-400 text-white'
                        : isActive
                        ? 'bg-violet-500/10 border-violet-500/40 text-[var(--text)]'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[11px] font-mono font-bold">B{b.index}</span>
                      <span className="text-[10px] font-mono">
                        {b.pressed ? 'PRESSED' : 'idle'}
                      </span>
                    </div>
                    <div className="text-sm font-mono font-extrabold tabular-nums text-[var(--primary-light)]">
                      {formatGamepadAnalog(b.value)}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] truncate mt-0.5">
                      {STANDARD_BUTTON_LABELS[b.index] ?? `Button ${b.index}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Every Axis Readout (-1.00 to +1.00) */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h3 className="text-sm font-bold text-[var(--text)]">
                All Reported Axes (−1.00 to +1.00)
              </h3>
              <span className="text-xs text-[var(--muted)]">
                Sticks are axis pairs (Axis 0/1 Left · Axis 2/3 Right)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activePad.axes.map((axisVal, idx) => {
                const clamped = Math.max(-1, Math.min(1, axisVal));
                const barLeft = clamped >= 0 ? 50 : 50 + clamped * 50;
                const barWidth = Math.abs(clamped) * 50;
                return (
                  <div
                    key={idx}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[var(--text)]">
                        Axis {idx}
                      </span>
                      <span className="font-mono font-extrabold tabular-nums text-emerald-400">
                        {clamped > 0 ? `+${formatGamepadAnalog(clamped)}` : formatGamepadAnalog(clamped)}
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 100 10"
                      className="w-full h-2.5 rounded overflow-hidden bg-[#070b19] border border-[var(--border)]"
                      aria-label={`Axis ${idx} bar`}
                    >
                      <rect x="49.5" y="0" width="1" height="10" fill="rgba(255,255,255,0.2)" />
                      <rect x={barLeft} y="0" width={barWidth} height="10" fill="#8b5cf6" />
                    </svg>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Honest API Scope Notice */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p>
          For checking that every button, trigger, and stick on a controller registers before a match or after a repair; all values shown are strictly what the browser receives from the Gamepad API with no rescaling or smoothing.
        </p>
      </div>
    </div>
  );
}
