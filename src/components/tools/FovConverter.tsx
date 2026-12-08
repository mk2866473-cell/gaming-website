/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, AlertTriangle, Info } from 'lucide-react';
import {
  FovOrientation,
  STANDARD_FOV_ASPECTS,
  StandardAspectId,
  computeFovMatrix
} from '../../data/pcAndDeviceToolsData';

type AspectSelection = StandardAspectId | 'custom';

export default function FovConverter() {
  const [fovInput, setFovInput] = useState<string>('103');
  const [orientation, setOrientation] = useState<FovOrientation>('horizontal');
  const [aspectSelection, setAspectSelection] = useState<AspectSelection>('16:9');
  const [customWidthInput, setCustomWidthInput] = useState<string>('16');
  const [customHeightInput, setCustomHeightInput] = useState<string>('9');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 640,
    height: 160,
    dpr: 1
  });

  const sourceAr = useMemo(() => {
    if (aspectSelection === 'custom') {
      const w = Number(customWidthInput);
      const h = Number(customHeightInput);
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        return w / h;
      }
      return 16 / 9;
    }
    const found = STANDARD_FOV_ASPECTS.find((p) => p.id === aspectSelection);
    return found ? found.ar : 16 / 9;
  }, [aspectSelection, customHeightInput, customWidthInput]);

  const parsedFov = useMemo(() => {
    const n = Number(fovInput);
    if (!Number.isFinite(n) || n <= 0) return 90;
    return Math.max(1, Math.min(179, n));
  }, [fovInput]);

  const matrix = useMemo(
    () => computeFovMatrix(parsedFov, orientation, sourceAr),
    [parsedFov, orientation, sourceAr]
  );

  // Geometric FOV cone visual
  const drawFovDiagram = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = canvasSizeRef.current;
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#070b19';
    ctx.fillRect(0, 0, width, height);

    const originX = width * 0.5;
    const originY = height - 20;
    const radius = Math.min(width * 0.42, height - 36);

    const halfHorizRad = ((matrix.sourceHFovDeg / 2) * Math.PI) / 180;
    const halfVertRad = ((matrix.vFovDeg / 2) * Math.PI) / 180;

    // Horizontal FOV wedge (upward center = -PI/2)
    const centerAngle = -Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.arc(originX, originY, radius, centerAngle - halfHorizRad, centerAngle + halfHorizRad);
    ctx.closePath();
    ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
    ctx.fill();
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner Vertical FOV cone reference
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.arc(originX, originY, radius * 0.72, centerAngle - halfVertRad, centerAngle + halfVertRad);
    ctx.closePath();
    ctx.fillStyle = 'rgba(52, 211, 153, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Center sightline
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX, originY - radius - 6);
    ctx.stroke();
    ctx.setLineDash([]);

    // Legend labels
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c4b5fd';
    ctx.fillText(`hFOV: ${matrix.sourceHFovDeg.toFixed(2)}°`, 12, 20);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(`vFOV: ${matrix.vFovDeg.toFixed(2)}°`, 12, 36);

    ctx.restore();
  }, [matrix.sourceHFovDeg, matrix.vFovDeg]);

  const syncCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = canvasWrapperRef.current;
    if (!canvas || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(260, Math.floor(rect.width));
    const height = 160;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvasSizeRef.current = { width, height, dpr };
    drawFovDiagram();
  }, [drawFovDiagram]);

  useEffect(() => {
    syncCanvas();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvas())
        : null;
    if (observer && canvasWrapperRef.current) {
      observer.observe(canvasWrapperRef.current);
    }
    return () => {
      if (observer) observer.disconnect();
    };
  }, [syncCanvas]);

  useEffect(() => {
    drawFovDiagram();
  }, [drawFovDiagram]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
          <Maximize2 className="w-5 h-5 text-[var(--primary-light)]" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Tangent FOV Converter &amp; Hor+ Aspect Matrix
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Exact radian tangent math across 4:3, 16:10, 16:9, 21:9, 32:9, and custom aspect ratios
          </p>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* FOV Input */}
          <div className="md:col-span-3">
            <label
              htmlFor="fov-angle-input"
              className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
            >
              FOV Value (degrees)
            </label>
            <input
              id="fov-angle-input"
              type="number"
              min="1"
              max="179"
              step="0.01"
              value={fovInput}
              onChange={(e) => setFovInput(e.target.value)}
              className="field w-full text-base font-mono tabular-nums"
            />
          </div>

          {/* Horizontal vs Vertical Selector */}
          <div className="md:col-span-4">
            <span className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
              Input FOV Orientation
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
              <button
                type="button"
                aria-pressed={orientation === 'horizontal'}
                onClick={() => setOrientation('horizontal')}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  orientation === 'horizontal'
                    ? 'bg-violet-600 text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Horizontal (hFOV)
              </button>
              <button
                type="button"
                aria-pressed={orientation === 'vertical'}
                onClick={() => setOrientation('vertical')}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  orientation === 'vertical'
                    ? 'bg-violet-600 text-white'
                    : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                Vertical (vFOV)
              </button>
            </div>
          </div>

          {/* Aspect Ratio Buttons */}
          <div className="md:col-span-5">
            <span className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
              Source Aspect Ratio
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {STANDARD_FOV_ASPECTS.map((preset) => {
                const active = aspectSelection === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAspectSelection(preset.id)}
                    className={`px-2 py-2 rounded-lg border text-xs font-mono font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={aspectSelection === 'custom'}
                onClick={() => setAspectSelection('custom')}
                className={`px-2 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  aspectSelection === 'custom'
                    ? 'bg-violet-600 border-violet-500 text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]/50'
                }`}
              >
                Custom
              </button>
            </div>
          </div>
        </div>

        {/* Custom W:H Inputs when Custom Selected */}
        {aspectSelection === 'custom' && (
          <div className="pt-3 border-t border-[var(--border)] grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label
                htmlFor="custom-ar-width"
                className="block text-xs font-semibold text-[var(--text-soft)] mb-1"
              >
                Custom Width
              </label>
              <input
                id="custom-ar-width"
                type="number"
                min="1"
                step="any"
                value={customWidthInput}
                onChange={(e) => setCustomWidthInput(e.target.value)}
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="custom-ar-height"
                className="block text-xs font-semibold text-[var(--text-soft)] mb-1"
              >
                Custom Height
              </label>
              <input
                id="custom-ar-height"
                type="number"
                min="1"
                step="any"
                value={customHeightInput}
                onChange={(e) => setCustomHeightInput(e.target.value)}
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>
            <div className="sm:col-span-2 text-xs font-mono tabular-nums text-[var(--muted)] pb-2">
              Computed AR = width ÷ height = <strong className="text-[var(--text)]">{matrix.sourceAr.toFixed(4)}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Headline KPI Cards + Geometric Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-center text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Vertical FOV (vFOV)
            </span>
            <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-emerald-400">
              {matrix.vFovDeg.toFixed(2)}°
            </span>
            <span className="text-[11px] text-[var(--muted)] block mt-1">
              Held constant under Hor+ scaling
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-center text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Source Horizontal FOV (hFOV)
            </span>
            <span className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
              {matrix.sourceHFovDeg.toFixed(2)}°
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block mt-1">
              AR {matrix.sourceAr.toFixed(4)}
            </span>
          </div>
        </div>

        <div
          ref={canvasWrapperRef}
          className="lg:col-span-6 rounded-2xl overflow-hidden border border-[var(--border)] bg-[#070b19] flex items-center"
        >
          <canvas
            ref={canvasRef}
            aria-label="FOV horizontal and vertical angle projection diagram"
            className="w-full h-[160px] block"
          />
        </div>
      </div>

      {/* Hor+ Multi-Aspect Conversion Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Hor+ Horizontal Equivalents Across Standard Aspect Ratios
          </h3>
          <span className="text-xs text-[var(--muted)]">
            Vertical FOV locked at {matrix.vFovDeg.toFixed(2)}°
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] text-[var(--muted)] bg-[var(--surface)]">
                <th className="py-2.5 px-5 font-semibold">Aspect Ratio</th>
                <th className="py-2.5 px-5 font-semibold text-right">AR (Width ÷ Height)</th>
                <th className="py-2.5 px-5 font-semibold text-right">Vertical FOV</th>
                <th className="py-2.5 px-5 font-semibold text-right">Horizontal FOV (Hor+)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-xs sm:text-sm font-mono tabular-nums">
              {matrix.rows.map((row) => {
                const isSelectedSource = aspectSelection === row.id;
                return (
                  <tr
                    key={row.id}
                    className={
                      isSelectedSource
                        ? 'bg-violet-500/10 text-[var(--text)]'
                        : 'text-[var(--text-soft)]'
                    }
                  >
                    <td className="py-3 px-5 font-bold">
                      {row.label}
                      {isSelectedSource && (
                        <span className="ml-2 text-[11px] font-sans font-semibold text-[var(--primary-light)]">
                          (Source)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right text-[var(--muted)]">
                      {row.ar.toFixed(4)}
                    </td>
                    <td className="py-3 px-5 text-right text-emerald-400">
                      {row.vFovDeg.toFixed(2)}°
                    </td>
                    <td className="py-3 px-5 text-right font-extrabold text-[var(--primary-light)]">
                      {row.hFovDeg.toFixed(2)}°
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scaling Mode Note & Simple Ratio Warning */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Hor+ vs. Vert− Scaling Modes
            </span>
            <p>
              Under <strong>Hor+</strong> scaling (used in the table above), vertical FOV stays fixed so wider screens let you see more to the sides. Under <strong>Vert−</strong> scaling, horizontal FOV stays fixed so wider screens crop the top and bottom.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-amber-100 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-200 block mb-1">
              Never Convert FOV With a Simple Linear Ratio
            </span>
            <p>
              Multiplying an angle linearly by aspect ratio gives wrong numbers because camera projection follows half-angle tangents: <code>vFOV = 2 × atan(tan(hFOV ÷ 2) ÷ AR)</code> and <code>hFOV = 2 × atan(tan(vFOV ÷ 2) × AR)</code>, computed in radians.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
