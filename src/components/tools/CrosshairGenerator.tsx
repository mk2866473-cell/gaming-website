/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  Download,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
} from 'lucide-react';

export interface CrosshairConfig {
  color: string;
  lineLength: number;
  lineThickness: number;
  centerGap: number;
  centerDot: boolean;
  dotSize: number;
  outline: boolean;
  outlineThickness: number;
  tStyle: boolean;
  opacity: number;
}

export interface CrosshairRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CrosshairGeometry {
  outlineRects: CrosshairRect[];
  fillRects: CrosshairRect[];
}

export const CROSSHAIR_COLOR_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Green', hex: '#00FF00' },
  { name: 'Cyan', hex: '#00FFFF' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Red', hex: '#FF3B30' },
  { name: 'Pink', hex: '#FF4DFF' },
  { name: 'Orange', hex: '#FF8C00' },
  { name: 'Lime', hex: '#A3FF12' },
];

export const DEFAULT_CROSSHAIR_CONFIG: CrosshairConfig = {
  color: '#00FF88',
  lineLength: 10,
  lineThickness: 2,
  centerGap: 4,
  centerDot: false,
  dotSize: 3,
  outline: true,
  outlineThickness: 1,
  tStyle: false,
  opacity: 1,
};

export const CROSSHAIR_EXPORT_SIZE = 256;

function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function normalizeHexColor(color: string): string {
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return DEFAULT_CROSSHAIR_CONFIG.color;
}

export function sanitizeCrosshairConfig(config: CrosshairConfig): CrosshairConfig {
  return {
    color: normalizeHexColor(config.color),
    lineLength: Math.round(clampNumber(config.lineLength, 0, 40, DEFAULT_CROSSHAIR_CONFIG.lineLength)),
    lineThickness: Math.round(
      clampNumber(config.lineThickness, 1, 12, DEFAULT_CROSSHAIR_CONFIG.lineThickness)
    ),
    centerGap: Math.round(clampNumber(config.centerGap, 0, 30, DEFAULT_CROSSHAIR_CONFIG.centerGap)),
    centerDot: Boolean(config.centerDot),
    dotSize: Math.round(clampNumber(config.dotSize, 1, 12, DEFAULT_CROSSHAIR_CONFIG.dotSize)),
    outline: Boolean(config.outline),
    outlineThickness: Math.round(
      clampNumber(config.outlineThickness, 1, 5, DEFAULT_CROSSHAIR_CONFIG.outlineThickness)
    ),
    tStyle: Boolean(config.tStyle),
    opacity: Number(clampNumber(config.opacity, 0.1, 1, DEFAULT_CROSSHAIR_CONFIG.opacity).toFixed(2)),
  };
}

export function computeCrosshairGeometry(
  rawConfig: CrosshairConfig,
  centerX: number,
  centerY: number,
  scale = 1
): CrosshairGeometry {
  const cfg = sanitizeCrosshairConfig(rawConfig);
  const s = clampNumber(scale, 0.5, 4, 1);

  const length = cfg.lineLength * s;
  const thickness = cfg.lineThickness * s;
  const gap = cfg.centerGap * s;
  const dot = cfg.dotSize * s;
  const outlinePad = cfg.outline ? cfg.outlineThickness * s : 0;

  const fillRects: CrosshairRect[] = [];

  if (length > 0) {
    // Bottom arm
    fillRects.push({
      x: centerX - thickness / 2,
      y: centerY + gap,
      width: thickness,
      height: length,
    });

    // Top arm (omitted in T-style)
    if (!cfg.tStyle) {
      fillRects.push({
        x: centerX - thickness / 2,
        y: centerY - gap - length,
        width: thickness,
        height: length,
      });
    }

    // Left arm
    fillRects.push({
      x: centerX - gap - length,
      y: centerY - thickness / 2,
      width: length,
      height: thickness,
    });

    // Right arm
    fillRects.push({
      x: centerX + gap,
      y: centerY - thickness / 2,
      width: length,
      height: thickness,
    });
  }

  if (cfg.centerDot) {
    fillRects.push({
      x: centerX - dot / 2,
      y: centerY - dot / 2,
      width: dot,
      height: dot,
    });
  }

  const outlineRects: CrosshairRect[] =
    outlinePad > 0
      ? fillRects.map((rect) => ({
          x: rect.x - outlinePad,
          y: rect.y - outlinePad,
          width: rect.width + outlinePad * 2,
          height: rect.height + outlinePad * 2,
        }))
      : [];

  return { outlineRects, fillRects };
}

export function formatCrosshairSettingsText(rawConfig: CrosshairConfig): string {
  const cfg = sanitizeCrosshairConfig(rawConfig);
  const lines = [
    'Custom Crosshair Settings (Visual Designer)',
    `Color: ${cfg.color}`,
    `Opacity: ${Math.round(cfg.opacity * 100)}%`,
    `Line Length: ${cfg.lineLength} px`,
    `Line Thickness: ${cfg.lineThickness} px`,
    `Center Gap: ${cfg.centerGap} px`,
    `Center Dot: ${cfg.centerDot ? `On (${cfg.dotSize} px)` : 'Off'}`,
    `Outline: ${cfg.outline ? `On (${cfg.outlineThickness} px)` : 'Off'}`,
    `T-Style (No Top Line): ${cfg.tStyle ? 'On' : 'Off'}`,
  ];
  return lines.join('\n');
}

export function createRandomCrosshairConfig(previous?: CrosshairConfig): CrosshairConfig {
  const prevSafe = previous ? sanitizeCrosshairConfig(previous) : null;
  const availableSwatches = prevSafe
    ? CROSSHAIR_COLOR_SWATCHES.filter((s) => s.hex !== prevSafe.color)
    : CROSSHAIR_COLOR_SWATCHES;
  const swatchPool = availableSwatches.length > 0 ? availableSwatches : CROSSHAIR_COLOR_SWATCHES;

  for (let attempt = 0; attempt < 6; attempt++) {
    const swatch = swatchPool[Math.floor(Math.random() * swatchPool.length)];
    const useDotOnly = Math.random() < 0.15;
    const centerDot = useDotOnly ? true : Math.random() < 0.45;

    const candidate = sanitizeCrosshairConfig({
      color: swatch.hex,
      lineLength: useDotOnly ? 0 : Math.floor(Math.random() * 17) + 4, // 4..20
      lineThickness: Math.floor(Math.random() * 4) + 1, // 1..4
      centerGap: Math.floor(Math.random() * 11), // 0..10
      centerDot,
      dotSize: Math.floor(Math.random() * 5) + 2, // 2..6
      outline: Math.random() < 0.75,
      outlineThickness: Math.floor(Math.random() * 2) + 1, // 1..2
      tStyle: useDotOnly ? false : Math.random() < 0.25,
      opacity: Number((0.7 + Math.random() * 0.3).toFixed(2)),
    });

    if (
      !prevSafe ||
      candidate.color !== prevSafe.color ||
      candidate.lineLength !== prevSafe.lineLength ||
      candidate.centerGap !== prevSafe.centerGap
    ) {
      return candidate;
    }
  }

  return sanitizeCrosshairConfig({
    ...(prevSafe ?? DEFAULT_CROSSHAIR_CONFIG),
    color: swatchPool[0].hex,
    lineLength: prevSafe && prevSafe.lineLength === 12 ? 16 : 12,
    centerGap: prevSafe && prevSafe.centerGap === 6 ? 3 : 6,
  });
}

export function renderCrosshairToPngDataUrl(
  config: CrosshairConfig,
  size = CROSSHAIR_EXPORT_SIZE
): string {
  const cfg = sanitizeCrosshairConfig(config);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Render onto an offscreen canvas at full opacity first, then composite with cfg.opacity
  // so overlapping outlines and fills stay uniform.
  const buffer = document.createElement('canvas');
  buffer.width = size;
  buffer.height = size;
  const bctx = buffer.getContext('2d');
  if (!bctx) return '';

  const geometry = computeCrosshairGeometry(cfg, size / 2, size / 2, 1);

  if (geometry.outlineRects.length > 0) {
    bctx.fillStyle = '#000000';
    for (const r of geometry.outlineRects) {
      bctx.fillRect(r.x, r.y, r.width, r.height);
    }
  }

  bctx.fillStyle = cfg.color;
  for (const r of geometry.fillRects) {
    bctx.fillRect(r.x, r.y, r.width, r.height);
  }

  ctx.clearRect(0, 0, size, size);
  ctx.globalAlpha = cfg.opacity;
  ctx.drawImage(buffer, 0, 0);
  ctx.globalAlpha = 1;

  return canvas.toDataURL('image/png');
}

interface CrosshairPreviewBoxProps {
  title: string;
  subtitle: string;
  variant: 'dark' | 'light';
  config: CrosshairConfig;
  previewZoom: number;
}

function CrosshairPreviewBox({
  title,
  subtitle,
  variant,
  config,
  previewZoom,
}: CrosshairPreviewBoxProps) {
  const svgSize = CROSSHAIR_EXPORT_SIZE;
  const center = svgSize / 2;
  const geometry = useMemo(
    () => computeCrosshairGeometry(config, center, center, previewZoom),
    [config, center, previewZoom]
  );

  const isDark = variant === 'dark';

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 sm:p-3 space-y-1.5 sm:space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] sm:text-xs font-semibold text-[var(--text)] truncate">
          {title}
        </span>
        <span className="text-[10px] sm:text-[11px] text-[var(--muted)] font-mono shrink-0">
          {subtitle}
        </span>
      </div>

      <div
        className={`relative w-full aspect-square max-h-[138px] sm:max-h-[220px] rounded-lg border overflow-hidden flex items-center justify-center ${
          isDark
            ? 'border-slate-800 bg-[#0b111c]'
            : 'border-slate-300 bg-[#e8eef7]'
        }`}
      >
        <svg
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="w-full h-full"
          role="img"
          aria-label={`${title} crosshair preview`}
        >
          {/* Subtle calibration guides */}
          <line
            x1={center}
            y1={0}
            x2={center}
            y2={svgSize}
            stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'}
            strokeDasharray="3 4"
          />
          <line
            x1={0}
            y1={center}
            x2={svgSize}
            y2={center}
            stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'}
            strokeDasharray="3 4"
          />

          <g opacity={config.opacity}>
            {geometry.outlineRects.map((rect, idx) => (
              <rect
                key={`o-${idx}`}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                fill="#000000"
              />
            ))}
            {geometry.fillRects.map((rect, idx) => (
              <rect
                key={`f-${idx}`}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                fill={config.color}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function CrosshairGenerator() {
  const [config, setConfig] = useState<CrosshairConfig>(DEFAULT_CROSSHAIR_CONFIG);
  const [previewZoom, setPreviewZoom] = useState<number>(2);
  const [copied, setCopied] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string>('');

  const safeConfig = useMemo(() => sanitizeCrosshairConfig(config), [config]);
  const settingsText = useMemo(() => formatCrosshairSettingsText(safeConfig), [safeConfig]);

  const updateConfig = <K extends keyof CrosshairConfig>(key: K, value: CrosshairConfig[K]) => {
    setConfig((prev) => sanitizeCrosshairConfig({ ...prev, [key]: value }));
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(settingsText);
      setCopied(true);
      setStatusNote('Settings text copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusNote('Copy failed — select and copy the settings block below.');
    }
  };

  const handleDownloadPng = () => {
    const dataUrl = renderCrosshairToPngDataUrl(safeConfig, CROSSHAIR_EXPORT_SIZE);
    if (!dataUrl) {
      setStatusNote('PNG export is unavailable in this environment.');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `crosshair-${safeConfig.color.replace('#', '').toLowerCase()}-256x256.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setStatusNote('Downloaded 256×256 transparent PNG.');
  };

  const handleRandomize = () => {
    setConfig((prev) => createRandomCrosshairConfig(prev));
    setStatusNote('Generated a randomized crosshair.');
  };

  const handleReset = () => {
    setConfig(DEFAULT_CROSSHAIR_CONFIG);
    setStatusNote('Reset to default crosshair settings.');
  };

  return (
    <div className="space-y-6">
      {/* Scope Clarification */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--text-soft)]">
        Visual crosshair designer for previewing reticle proportions on dark and bright surfaces, exporting a{' '}
        <strong className="text-[var(--text)]">256×256 transparent PNG</strong>, or copying dimensions as text. This generic builder does not output game-specific Valorant or CS2 import codes (use the dedicated Valorant or CS2 Crosshair Builders for game import strings).
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Preview Card: Pinned above controls on mobile, top-left on desktop */}
        <section className="sticky top-2 z-20 lg:static lg:col-start-1 lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur p-3.5 sm:p-5 space-y-3 shadow-lg lg:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Crosshair className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--primary-light)]" />
                Live Dark &amp; Light Preview
              </h2>
              <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-0.5">
                Gap {safeConfig.centerGap}px · Len {safeConfig.lineLength}px · Thick {safeConfig.lineThickness}px
                {safeConfig.centerDot ? ` · Dot ${safeConfig.dotSize}px` : ''}
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1">
              {[1, 2, 3].map((zoom) => (
                <button
                  key={zoom}
                  type="button"
                  onClick={() => setPreviewZoom(zoom)}
                  className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-xs font-medium transition-colors ${
                    previewZoom === zoom
                      ? 'bg-[var(--primary)]/20 text-[var(--primary-light)]'
                      : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  {zoom}x
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <CrosshairPreviewBox
              title="Dark Background"
              subtitle="#0B111C"
              variant="dark"
              config={safeConfig}
              previewZoom={previewZoom}
            />
            <CrosshairPreviewBox
              title="Light Background"
              subtitle="#E8EEF7"
              variant="light"
              config={safeConfig}
              previewZoom={previewZoom}
            />
          </div>
        </section>

        {/* Controls: Below pinned preview on mobile, full right column on desktop */}
        <section className="lg:col-start-7 lg:col-span-6 lg:row-start-1 lg:row-span-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-[var(--accent)]" />
              Crosshair Controls
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Customize color, geometry, center dot, outlines, T-style, and opacity.
            </p>
          </div>

          {/* Color Swatches + Custom Color Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">Crosshair Color</span>
              <span className="text-xs font-mono text-[var(--muted)]">{safeConfig.color}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CROSSHAIR_COLOR_SWATCHES.map((swatch) => {
                const active = safeConfig.color === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => updateConfig('color', swatch.hex)}
                    title={`${swatch.name} (${swatch.hex})`}
                    aria-label={`Select ${swatch.name} color`}
                    aria-pressed={active}
                    className={`w-8 h-8 rounded-lg border-2 transition-transform ${
                      active
                        ? 'border-white scale-110 shadow'
                        : 'border-[var(--border)] hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}

              <label className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text-soft)] cursor-pointer hover:border-[var(--primary)]/50">
                <input
                  type="color"
                  value={safeConfig.color}
                  onChange={(e) => updateConfig('color', e.target.value)}
                  aria-label="Custom crosshair color"
                  className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
                />
                Custom
              </label>
            </div>
          </div>

          {/* Geometry Sliders */}
          <div className="space-y-4">
            {/* Line Length */}
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <label htmlFor="ch-length" className="font-medium text-[var(--text-soft)]">
                  Line Length
                </label>
                <span className="text-xs font-mono text-[var(--text)] tabular-nums">
                  {safeConfig.lineLength} px
                </span>
              </div>
              <input
                id="ch-length"
                type="range"
                min={0}
                max={40}
                step={1}
                value={safeConfig.lineLength}
                onChange={(e) => updateConfig('lineLength', Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </div>

            {/* Line Thickness */}
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <label htmlFor="ch-thickness" className="font-medium text-[var(--text-soft)]">
                  Line Thickness
                </label>
                <span className="text-xs font-mono text-[var(--text)] tabular-nums">
                  {safeConfig.lineThickness} px
                </span>
              </div>
              <input
                id="ch-thickness"
                type="range"
                min={1}
                max={12}
                step={1}
                value={safeConfig.lineThickness}
                onChange={(e) => updateConfig('lineThickness', Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </div>

            {/* Center Gap */}
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <label htmlFor="ch-gap" className="font-medium text-[var(--text-soft)]">
                  Center Gap
                </label>
                <span className="text-xs font-mono text-[var(--text)] tabular-nums">
                  {safeConfig.centerGap} px
                </span>
              </div>
              <input
                id="ch-gap"
                type="range"
                min={0}
                max={30}
                step={1}
                value={safeConfig.centerGap}
                onChange={(e) => updateConfig('centerGap', Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </div>

            {/* Opacity */}
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <label htmlFor="ch-opacity" className="font-medium text-[var(--text-soft)]">
                  Opacity
                </label>
                <span className="text-xs font-mono text-[var(--text)] tabular-nums">
                  {Math.round(safeConfig.opacity * 100)}%
                </span>
              </div>
              <input
                id="ch-opacity"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={safeConfig.opacity}
                onChange={(e) => updateConfig('opacity', Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </div>
          </div>

          {/* Toggles + Dependent Thickness/Size */}
          <div className="space-y-3 pt-1 border-t border-[var(--border)]">
            {/* Center Dot */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-[var(--text)]">Center Dot</div>
                  <div className="text-xs text-[var(--muted)]">
                    Add a square aiming point at the exact center.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateConfig('centerDot', !safeConfig.centerDot)}
                  aria-pressed={safeConfig.centerDot}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                    safeConfig.centerDot
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                  }`}
                >
                  {safeConfig.centerDot ? 'ON' : 'OFF'}
                </button>
              </div>

              {safeConfig.centerDot && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor="ch-dot-size" className="text-[var(--text-soft)]">
                      Dot Size
                    </label>
                    <span className="font-mono text-[var(--text)] tabular-nums">
                      {safeConfig.dotSize} px
                    </span>
                  </div>
                  <input
                    id="ch-dot-size"
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={safeConfig.dotSize}
                    onChange={(e) => updateConfig('dotSize', Number(e.target.value))}
                    className="w-full accent-[var(--primary)]"
                  />
                </div>
              )}
            </div>

            {/* Outline */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-[var(--text)]">Outline</div>
                  <div className="text-xs text-[var(--muted)]">
                    Black border around lines and dot for light-background clarity.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateConfig('outline', !safeConfig.outline)}
                  aria-pressed={safeConfig.outline}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                    safeConfig.outline
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                  }`}
                >
                  {safeConfig.outline ? 'ON' : 'OFF'}
                </button>
              </div>

              {safeConfig.outline && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor="ch-outline-thickness" className="text-[var(--text-soft)]">
                      Outline Thickness
                    </label>
                    <span className="font-mono text-[var(--text)] tabular-nums">
                      {safeConfig.outlineThickness} px
                    </span>
                  </div>
                  <input
                    id="ch-outline-thickness"
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={safeConfig.outlineThickness}
                    onChange={(e) => updateConfig('outlineThickness', Number(e.target.value))}
                    className="w-full accent-[var(--primary)]"
                  />
                </div>
              )}
            </div>

            {/* T-Style */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium text-[var(--text)]">
                  T-Style (No Top Line)
                </div>
                <div className="text-xs text-[var(--muted)]">
                  Removes the top vertical bar for a clearer upper sightline.
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateConfig('tStyle', !safeConfig.tStyle)}
                aria-pressed={safeConfig.tStyle}
                className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                  safeConfig.tStyle
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                }`}
              >
                {safeConfig.tStyle ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </section>

        {/* Export Actions & Settings Summary: Below Controls on mobile, under Preview on desktop */}
        <section className="lg:col-start-1 lg:col-span-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              <Download className="w-4 h-4" />
              Download PNG (256×256)
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied Settings' : 'Copy Settings Text'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Randomize
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
            <span className="text-[11px] text-[var(--muted)]">
              PNG exports at exact 1:1 pixel dimensions with transparent background
            </span>
          </div>

          {statusNote && (
            <p className="text-xs text-[var(--primary-light)]" aria-live="polite">
              {statusNote}
            </p>
          )}

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Settings Summary (Plain Text)
            </div>
            <pre className="text-xs text-[var(--muted)] whitespace-pre-wrap font-mono leading-relaxed">
              {settingsText}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
