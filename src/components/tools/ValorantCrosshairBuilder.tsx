/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Crosshair,
  Download,
  Info,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CrosshairLineSettings,
  CrosshairPrimaryOrAdsSettings,
  CrosshairSniperSettings,
  GENERIC_CROSSHAIR_PRESETS,
  VALORANT_CROSSHAIR_COLORS,
  ValorantCrosshairProfile,
  createDefaultCrosshairProfile,
  exportValorantCrosshairCode,
  hex8ToCssHex6,
  normalizeHex8,
  parseValorantCrosshairCode,
  resolveCrosshairColorCss,
} from '../../data/valorantCrosshairData';

type EditorTab = 'P' | 'A' | 'S';
type PreviewBackdropId = 'neutral' | 'sky' | 'sand' | 'dark';

const BACKDROPS: { id: PreviewBackdropId; label: string; bgStyle: React.CSSProperties }[] = [
  {
    id: 'neutral',
    label: 'Neutral Grid',
    bgStyle: {
      backgroundColor: '#1f2937',
      backgroundImage:
        'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
      backgroundSize: '20px 20px',
    },
  },
  {
    id: 'sky',
    label: 'Bright Wall',
    bgStyle: {
      background: 'linear-gradient(160deg, #93c5fd 0%, #dbeafe 60%, #cbd5e1 100%)',
    },
  },
  {
    id: 'sand',
    label: 'Map Stone',
    bgStyle: {
      background: 'linear-gradient(160deg, #b49a78 0%, #8c7355 55%, #65523b 100%)',
    },
  },
  {
    id: 'dark',
    label: 'Shadow Alley',
    bgStyle: {
      background: 'linear-gradient(160deg, #090d16 0%, #111827 100%)',
    },
  },
];

interface NumberSliderProps {
  id: string;
  label: string;
  codeKey: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}

function NumberSliderField({
  id,
  label,
  codeKey,
  value,
  min,
  max,
  step,
  onChange,
}: NumberSliderProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-[var(--text)]">
          {label}{' '}
          <span className="font-mono text-[10px] text-[var(--muted)]">({codeKey})</span>
        </label>
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (Number.isFinite(parsed)) {
              onChange(Math.max(min, Math.min(max, parsed)));
            }
          }}
          className="w-16 px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-right text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
        />
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[var(--primary)] cursor-pointer"
      />
    </div>
  );
}

interface LineEditorProps {
  title: string;
  prefix: '0' | '1';
  line: CrosshairLineSettings;
  maxLength: number;
  maxOffset: number;
  onChange: (patch: Partial<CrosshairLineSettings>) => void;
}

function LineSettingsPanel({
  title,
  prefix,
  line,
  maxLength,
  maxOffset,
  onChange,
}: LineEditorProps) {
  return (
    <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
          {title}
        </h4>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text)] cursor-pointer">
          <input
            type="checkbox"
            checked={line.show}
            onChange={(e) => onChange({ show: e.target.checked })}
            className="rounded accent-[var(--primary)] cursor-pointer"
          />
          <span>Show ({prefix}b)</span>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <NumberSliderField
          id={`line-${prefix}-opacity`}
          label="Opacity"
          codeKey={`${prefix}a`}
          value={line.opacity}
          min={0}
          max={1}
          step={0.05}
          onChange={(v) => onChange({ opacity: v })}
        />
        <NumberSliderField
          id={`line-${prefix}-thickness`}
          label="Thickness"
          codeKey={`${prefix}t`}
          value={line.thickness}
          min={0}
          max={10}
          step={1}
          onChange={(v) => onChange({ thickness: v })}
        />
        <NumberSliderField
          id={`line-${prefix}-length`}
          label="Horizontal Length"
          codeKey={`${prefix}l`}
          value={line.length}
          min={0}
          max={maxLength}
          step={1}
          onChange={(v) => onChange({ length: v })}
        />
        <NumberSliderField
          id={`line-${prefix}-offset`}
          label="Offset"
          codeKey={`${prefix}o`}
          value={line.offset}
          min={0}
          max={maxOffset}
          step={1}
          onChange={(v) => onChange({ offset: v })}
        />
      </div>

      <div className="pt-2 border-t border-[var(--border)]/60 space-y-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={line.separateVerticalLength}
              onChange={(e) => onChange({ separateVerticalLength: e.target.checked })}
              className="rounded accent-[var(--primary)] cursor-pointer"
            />
            <span>Separate Vertical Length ({prefix}g)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={line.movementError}
              onChange={(e) => onChange({ movementError: e.target.checked })}
              className="rounded accent-[var(--primary)] cursor-pointer"
            />
            <span>Movement Error ({prefix}m)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={line.firingError}
              onChange={(e) => onChange({ firingError: e.target.checked })}
              className="rounded accent-[var(--primary)] cursor-pointer"
            />
            <span>Firing Error ({prefix}f)</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {line.separateVerticalLength && (
            <NumberSliderField
              id={`line-${prefix}-vlen`}
              label="Vertical Length"
              codeKey={`${prefix}v`}
              value={line.verticalLength}
              min={0}
              max={maxLength}
              step={1}
              onChange={(v) => onChange({ verticalLength: v })}
            />
          )}
          {line.movementError && (
            <NumberSliderField
              id={`line-${prefix}-mmult`}
              label="Move Multiplier"
              codeKey={`${prefix}s`}
              value={line.movementErrorMultiplier}
              min={0}
              max={3}
              step={0.1}
              onChange={(v) => onChange({ movementErrorMultiplier: v })}
            />
          )}
          {line.firingError && (
            <NumberSliderField
              id={`line-${prefix}-fmult`}
              label="Fire Multiplier"
              codeKey={`${prefix}e`}
              value={line.firingErrorMultiplier}
              min={0}
              max={3}
              step={0.1}
              onChange={(v) => onChange({ firingErrorMultiplier: v })}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ValorantCrosshairBuilder() {
  const [profile, setProfile] = useState<ValorantCrosshairProfile>(() =>
    createDefaultCrosshairProfile()
  );
  const [activeTab, setActiveTab] = useState<EditorTab>('P');
  const [backdrop, setBackdrop] = useState<PreviewBackdropId>('neutral');
  const [simulateError, setSimulateError] = useState<boolean>(false);
  const [importInput, setImportInput] = useState<string>('');
  const [importStatus, setImportStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
    warnings: string[];
  }>({ type: 'idle', message: '', warnings: [] });
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const exportedCode = useMemo(() => exportValorantCrosshairCode(profile), [profile]);

  const updateGeneral = (patch: Partial<ValorantCrosshairProfile['general']>) => {
    setProfile((prev) => ({
      ...prev,
      general: { ...prev.general, ...patch },
      keyOrderHints: undefined,
    }));
  };

  const updatePrimaryOrAds = (
    section: 'primary' | 'ads',
    patch: Partial<CrosshairPrimaryOrAdsSettings>
  ) => {
    setProfile((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...patch },
      keyOrderHints: undefined,
    }));
  };

  const updateLine = (
    section: 'primary' | 'ads',
    lineKey: 'innerLines' | 'outerLines',
    patch: Partial<CrosshairLineSettings>
  ) => {
    setProfile((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [lineKey]: { ...prev[section][lineKey], ...patch },
      },
      keyOrderHints: undefined,
    }));
  };

  const updateSniper = (patch: Partial<CrosshairSniperSettings>) => {
    setProfile((prev) => ({
      ...prev,
      sniper: { ...prev.sniper, ...patch },
      keyOrderHints: undefined,
    }));
  };

  const handleApplyGenericPreset = (code: string) => {
    const parsed = parseValorantCrosshairCode(code);
    if (parsed.ok) {
      setProfile(parsed.profile);
      setImportInput(code);
      setImportStatus({
        type: 'success',
        message: 'Applied generic §5 preset.',
        warnings: [],
      });
    }
  };

  const handleImportCode = () => {
    const res = parseValorantCrosshairCode(importInput);
    if (!res.ok) {
      setImportStatus({
        type: 'error',
        message: res.error ?? 'Could not parse crosshair code.',
        warnings: [],
      });
      return;
    }
    setProfile(res.profile);
    setImportStatus({
      type: 'success',
      message:
        res.warnings.length > 0
          ? 'Imported crosshair code with ignored malformed/unknown tokens.'
          : 'Imported valid §5 crosshair code into editor.',
      warnings: res.warnings,
    });
  };

  const handleResetAll = () => {
    setProfile(createDefaultCrosshairProfile());
    setImportInput('');
    setImportStatus({ type: 'idle', message: '', warnings: [] });
    setSimulateError(false);
    setActiveTab('P');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(exportedCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const previewSection: CrosshairPrimaryOrAdsSettings =
    activeTab === 'A' && !profile.general.copyPrimaryToAds ? profile.ads : profile.primary;

  const activeSectionKey: 'primary' | 'ads' = activeTab === 'A' ? 'ads' : 'primary';
  const activeSettings = activeTab === 'A' ? profile.ads : profile.primary;

  const activeColorCss = resolveCrosshairColorCss(
    previewSection.color,
    previewSection.customColorHex,
    previewSection.useCustomColor
  );

  const sniperColorCss = resolveCrosshairColorCss(
    profile.sniper.dotColor,
    profile.sniper.customHex,
    profile.sniper.useCustomColor
  );

  const activeBackdrop = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];

  // Scale pixels for crisp 220x220 preview box (1 Valorant unit ≈ 2 SVG px centered at 110,110)
  const SCALE = 2;
  const CENTER = 110;

  const renderCrosshairLinePrimitives = (
    line: CrosshairLineSettings,
    outlines: boolean,
    outlineThickness: number,
    outlineOpacity: number,
    colorCss: string
  ) => {
    if (!line.show || line.opacity <= 0) return null;

    const hLen = line.length * SCALE;
    const vLen = (line.separateVerticalLength ? line.verticalLength : line.length) * SCALE;
    const thick = line.thickness * SCALE;
    const errorExtra = simulateError
      ? ((line.movementError ? 4 * line.movementErrorMultiplier : 0) +
          (line.firingError ? 5 * line.firingErrorMultiplier : 0)) *
        SCALE
      : 0;
    const offset = line.offset * SCALE + errorExtra;
    const ot = outlines ? outlineThickness * SCALE : 0;

    if (thick <= 0) return null;

    const rects: Array<{ x: number; y: number; w: number; h: number }> = [];
    if (hLen > 0) {
      // Left & Right horizontal bars
      rects.push({ x: CENTER - offset - hLen, y: CENTER - thick / 2, w: hLen, h: thick });
      rects.push({ x: CENTER + offset, y: CENTER - thick / 2, w: hLen, h: thick });
    }
    if (vLen > 0) {
      // Top & Bottom vertical bars
      rects.push({ x: CENTER - thick / 2, y: CENTER - offset - vLen, w: thick, h: vLen });
      rects.push({ x: CENTER - thick / 2, y: CENTER + offset, w: thick, h: vLen });
    }

    const fadeOpacity =
      simulateError && previewSection.fadeWithFiringError && line.firingError
        ? line.opacity * 0.45
        : line.opacity;

    return (
      <g>
        {outlines &&
          outlineOpacity > 0 &&
          rects.map((r, idx) => (
            <rect
              key={`ol-${idx}`}
              x={r.x - ot / 2}
              y={r.y - ot / 2}
              width={r.w + ot}
              height={r.h + ot}
              fill={`rgba(0, 0, 0, ${outlineOpacity})`}
            />
          ))}
        {rects.map((r, idx) => (
          <rect
            key={`ln-${idx}`}
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            fill={colorCss}
            fillOpacity={fadeOpacity}
          />
        ))}
      </g>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Target className="w-4 h-4 shrink-0" />
            <span>Patch 4.05 / 5.04+ §5 Profile Format · Non-Default Keys Only · General → P → A → S</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant Crosshair Builder &amp; Code Generator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedCode ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied Code</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Import Code</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset (0)</span>
          </button>
        </div>
      </div>

      {/* Generic Style Presets (No Player Names / No Pro Library) */}
      <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
        <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Generic Crosshair Style Presets</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {GENERIC_CROSSHAIR_PRESETS.map((preset) => {
            const isActive = exportedCode === preset.code;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyGenericPreset(preset.code)}
                title={preset.description}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Preview + Export / Import Code Box */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-4 items-stretch">
        {/* Preview Canvas */}
        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Live Preview ({activeTab === 'S' ? 'Sniper' : activeTab === 'A' ? 'ADS' : 'Primary'})
            </span>
            {activeTab !== 'S' && (
              <button
                type="button"
                onClick={() => setSimulateError((v) => !v)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer transition-colors ${
                  simulateError
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                    : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]'
                }`}
              >
                {simulateError ? 'Error Sim: ON' : 'Sim Move/Fire'}
              </button>
            )}
          </div>

          <div
            className="w-full aspect-square max-w-[240px] mx-auto rounded-xl border border-[var(--border)] overflow-hidden flex items-center justify-center"
            style={activeBackdrop.bgStyle}
          >
            <svg viewBox="0 0 220 220" className="w-full h-full">
              {activeTab === 'S' ? (
                <g>
                  <line x1={0} y1={CENTER} x2={220} y2={CENTER} stroke="#000000" strokeWidth={1.5} />
                  <line x1={CENTER} y1={0} x2={CENTER} y2={220} stroke="#000000" strokeWidth={1.5} />
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={92}
                    fill="none"
                    stroke="rgba(0,0,0,0.85)"
                    strokeWidth={18}
                  />
                  {profile.sniper.centerDot && profile.sniper.dotThickness > 0 && (
                    <circle
                      cx={CENTER}
                      cy={CENTER}
                      r={Math.max(1.5, profile.sniper.dotThickness * 1.4)}
                      fill={sniperColorCss}
                      fillOpacity={profile.sniper.dotOpacity}
                    />
                  )}
                </g>
              ) : (
                <g>
                  {renderCrosshairLinePrimitives(
                    previewSection.outerLines,
                    previewSection.outlines,
                    previewSection.outlineThickness,
                    previewSection.outlineOpacity,
                    activeColorCss
                  )}
                  {renderCrosshairLinePrimitives(
                    previewSection.innerLines,
                    previewSection.outlines,
                    previewSection.outlineThickness,
                    previewSection.outlineOpacity,
                    activeColorCss
                  )}
                  {previewSection.centerDot && (
                    <g>
                      {previewSection.outlines && previewSection.outlineOpacity > 0 && (
                        <rect
                          x={
                            CENTER -
                            (previewSection.centerDotThickness * SCALE +
                              previewSection.outlineThickness * SCALE) /
                              2
                          }
                          y={
                            CENTER -
                            (previewSection.centerDotThickness * SCALE +
                              previewSection.outlineThickness * SCALE) /
                              2
                          }
                          width={
                            previewSection.centerDotThickness * SCALE +
                            previewSection.outlineThickness * SCALE
                          }
                          height={
                            previewSection.centerDotThickness * SCALE +
                            previewSection.outlineThickness * SCALE
                          }
                          fill={`rgba(0, 0, 0, ${previewSection.outlineOpacity})`}
                        />
                      )}
                      <rect
                        x={CENTER - (previewSection.centerDotThickness * SCALE) / 2}
                        y={CENTER - (previewSection.centerDotThickness * SCALE) / 2}
                        width={previewSection.centerDotThickness * SCALE}
                        height={previewSection.centerDotThickness * SCALE}
                        fill={activeColorCss}
                        fillOpacity={previewSection.centerDotOpacity}
                      />
                    </g>
                  )}
                </g>
              )}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {BACKDROPS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => setBackdrop(bg.id)}
                className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                  backdrop === bg.id
                    ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {bg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Export & Import Column */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col justify-between gap-4">
          {/* Generated Export Code */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label
                htmlFor="val-crosshair-export"
                className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]"
              >
                Generated Official Import Code
              </label>
              <span className="text-[11px] font-mono text-[var(--muted)]">
                Only non-default settings written · Game default = 0
              </span>
            </div>
            <div className="flex items-stretch gap-2">
              <textarea
                id="val-crosshair-export"
                readOnly
                rows={2}
                value={exportedCode}
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs sm:text-sm font-mono font-bold text-[var(--text)] break-all focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Import Profile Code */}
          <div className="space-y-2 pt-3 border-t border-[var(--border)]/60">
            <label
              htmlFor="val-crosshair-import"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
            >
              Import Existing Crosshair Code
            </label>
            <div className="flex flex-col sm:flex-row items-stretch gap-2">
              <input
                id="val-crosshair-import"
                type="text"
                value={importInput}
                onChange={(e) => setImportInput(e.target.value)}
                placeholder="Paste code starting with 0 (e.g. 0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0)"
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
              />
              <button
                type="button"
                onClick={handleImportCode}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Import Code</span>
              </button>
            </div>

            {importStatus.type !== 'idle' && (
              <div
                className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                  importStatus.type === 'error'
                    ? 'bg-rose-950/35 border-rose-500/40 text-rose-300'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {importStatus.type === 'error' ? (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  ) : (
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  <span>{importStatus.message}</span>
                </div>
                {importStatus.warnings.length > 0 && (
                  <ul className="pl-5 list-disc text-[11px] text-amber-300 space-y-0.5">
                    {importStatus.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* General Controls & In-Game Import Note */}
          <div className="pt-3 border-t border-[var(--border)]/60 space-y-2.5">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.general.copyPrimaryToAds}
                  onChange={(e) => updateGeneral({ copyPrimaryToAds: e.target.checked })}
                  className="rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Copy Primary to ADS (p)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.general.advancedOptions}
                  onChange={(e) => updateGeneral({ advancedOptions: e.target.checked })}
                  className="rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Advanced Options (s)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.general.overrideAllPrimaries}
                  onChange={(e) => updateGeneral({ overrideAllPrimaries: e.target.checked })}
                  className="rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Override All Primaries (c)</span>
              </label>
            </div>

            <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
              <span>
                How to import in-game: Open <strong>Settings → Crosshair → Import Profile Code</strong>,
                paste the code above, and click Import (Valorant saves up to 15 profiles; patch
                5.04+ also supports <span className="font-mono">/crosshair copy</span>).
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Section Tabs: Primary (P), ADS (A), Sniper Scope (S) */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)] w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('P')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'P'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          Primary Crosshair (P)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('A')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'A'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          ADS Crosshair (A){profile.general.copyPrimaryToAds ? ' · Mirrored' : ''}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('S')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'S'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          Sniper Scope Dot (S)
        </button>
      </div>

      {/* Section Controls */}
      {activeTab === 'S' ? (
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
              <Crosshair className="w-4 h-4 text-[var(--accent)]" />
              <span>Sniper Scope Center Dot (Section S)</span>
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text)] cursor-pointer">
              <input
                type="checkbox"
                checked={profile.sniper.centerDot}
                onChange={(e) => updateSniper({ centerDot: e.target.checked })}
                className="rounded accent-[var(--primary)] cursor-pointer"
              />
              <span>Show Sniper Center Dot (S.d)</span>
            </label>
          </div>

          {/* Sniper Color */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-soft)]">
              Sniper Dot Colour (S.c · Default 7 Red)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VALORANT_CROSSHAIR_COLORS.map((c) => {
                const isSelected = profile.sniper.dotColor === c.code;
                return (
                  <button
                    key={`s-col-${c.code}`}
                    type="button"
                    onClick={() =>
                      updateSniper({
                        dotColor: c.code,
                        useCustomColor: c.code === 8,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-sm border border-white/25"
                      style={{
                        backgroundColor:
                          c.code === 8 ? hex8ToCssHex6(profile.sniper.customHex) : c.hex,
                      }}
                    />
                    <span>
                      {c.code}: {c.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {profile.sniper.dotColor === 8 && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <input
                  type="color"
                  aria-label="Sniper custom colour picker"
                  value={hex8ToCssHex6(profile.sniper.customHex)}
                  onChange={(e) =>
                    updateSniper({
                      customHex: `${e.target.value.replace('#', '').toUpperCase()}FF`,
                      useCustomColor: true,
                    })
                  }
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border border-[var(--border)]"
                />
                <div className="space-y-1">
                  <label
                    htmlFor="sniper-custom-hex"
                    className="block text-[11px] font-semibold text-[var(--muted)]"
                  >
                    Custom Hex RRGGBBFF (S.t)
                  </label>
                  <input
                    id="sniper-custom-hex"
                    type="text"
                    maxLength={8}
                    value={profile.sniper.customHex}
                    onChange={(e) =>
                      updateSniper({
                        customHex: e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ''),
                      })
                    }
                    onBlur={() =>
                      updateSniper({ customHex: normalizeHex8(profile.sniper.customHex) })
                    }
                    className="w-32 px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer mt-4">
                  <input
                    type="checkbox"
                    checked={profile.sniper.useCustomColor}
                    onChange={(e) => updateSniper({ useCustomColor: e.target.checked })}
                    className="rounded accent-[var(--primary)] cursor-pointer"
                  />
                  <span>Use Custom Colour Flag (S.b)</span>
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <NumberSliderField
              id="sniper-thickness"
              label="Sniper Dot Thickness"
              codeKey="s"
              value={profile.sniper.dotThickness}
              min={0}
              max={4}
              step={1}
              onChange={(v) => updateSniper({ dotThickness: v })}
            />
            <NumberSliderField
              id="sniper-opacity"
              label="Sniper Dot Opacity"
              codeKey="o"
              value={profile.sniper.dotOpacity}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) => updateSniper({ dotOpacity: v })}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {activeTab === 'A' && profile.general.copyPrimaryToAds && (
            <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-soft)]">
              <span>
                <strong>Copy Primary to ADS (p=1)</strong> is enabled — your ADS crosshair currently
                mirrors Primary. Disable it to configure independent ADS keys (section A).
              </span>
              <button
                type="button"
                onClick={() => updateGeneral({ copyPrimaryToAds: false, advancedOptions: true })}
                className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white font-bold text-xs cursor-pointer shrink-0"
              >
                Enable Custom ADS
              </button>
            </div>
          )}

          {/* Color, Outlines, Center Dot & Behavior */}
          <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
                Crosshair Colour ({activeTab}.c) &amp; Custom Hex ({activeTab}.u)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VALORANT_CROSSHAIR_COLORS.map((c) => {
                  const isSelected = activeSettings.color === c.code;
                  return (
                    <button
                      key={`${activeTab}-col-${c.code}`}
                      type="button"
                      onClick={() =>
                        updatePrimaryOrAds(activeSectionKey, {
                          color: c.code,
                          useCustomColor: c.code === 8,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-sm border border-white/25"
                        style={{
                          backgroundColor:
                            c.code === 8
                              ? hex8ToCssHex6(activeSettings.customColorHex)
                              : c.hex,
                        }}
                      />
                      <span>
                        {c.code}: {c.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeSettings.color === 8 && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <input
                    type="color"
                    aria-label="Custom crosshair colour picker"
                    value={hex8ToCssHex6(activeSettings.customColorHex)}
                    onChange={(e) =>
                      updatePrimaryOrAds(activeSectionKey, {
                        customColorHex: `${e.target.value.replace('#', '').toUpperCase()}FF`,
                        useCustomColor: true,
                      })
                    }
                    className="w-9 h-9 rounded cursor-pointer bg-transparent border border-[var(--border)]"
                  />
                  <div className="space-y-1">
                    <label
                      htmlFor="primary-custom-hex"
                      className="block text-[11px] font-semibold text-[var(--muted)]"
                    >
                      Custom Hex RRGGBBFF ({activeTab}.u)
                    </label>
                    <input
                      id="primary-custom-hex"
                      type="text"
                      maxLength={8}
                      value={activeSettings.customColorHex}
                      onChange={(e) =>
                        updatePrimaryOrAds(activeSectionKey, {
                          customColorHex: e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ''),
                        })
                      }
                      onBlur={() =>
                        updatePrimaryOrAds(activeSectionKey, {
                          customColorHex: normalizeHex8(activeSettings.customColorHex),
                        })
                      }
                      className="w-32 px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer mt-4">
                    <input
                      type="checkbox"
                      checked={activeSettings.useCustomColor}
                      onChange={(e) =>
                        updatePrimaryOrAds(activeSectionKey, { useCustomColor: e.target.checked })
                      }
                      className="rounded accent-[var(--primary)] cursor-pointer"
                    />
                    <span>Use Custom Colour ({activeTab}.b)</span>
                  </label>
                </div>
              )}
            </div>

            {/* Outlines & Center Dot Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]/60">
              <div className="space-y-3">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSettings.outlines}
                    onChange={(e) =>
                      updatePrimaryOrAds(activeSectionKey, { outlines: e.target.checked })
                    }
                    className="rounded accent-[var(--primary)] cursor-pointer"
                  />
                  <span>Outlines (h)</span>
                </label>
                <NumberSliderField
                  id={`${activeTab}-outline-thick`}
                  label="Outline Thickness"
                  codeKey="t"
                  value={activeSettings.outlineThickness}
                  min={1}
                  max={6}
                  step={1}
                  onChange={(v) => updatePrimaryOrAds(activeSectionKey, { outlineThickness: v })}
                />
                <NumberSliderField
                  id={`${activeTab}-outline-op`}
                  label="Outline Opacity"
                  codeKey="o"
                  value={activeSettings.outlineOpacity}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(v) => updatePrimaryOrAds(activeSectionKey, { outlineOpacity: v })}
                />
              </div>

              <div className="space-y-3">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSettings.centerDot}
                    onChange={(e) =>
                      updatePrimaryOrAds(activeSectionKey, { centerDot: e.target.checked })
                    }
                    className="rounded accent-[var(--primary)] cursor-pointer"
                  />
                  <span>Center Dot (d)</span>
                </label>
                <NumberSliderField
                  id={`${activeTab}-dot-thick`}
                  label="Center Dot Thickness"
                  codeKey="z"
                  value={activeSettings.centerDotThickness}
                  min={1}
                  max={6}
                  step={1}
                  onChange={(v) => updatePrimaryOrAds(activeSectionKey, { centerDotThickness: v })}
                />
                <NumberSliderField
                  id={`${activeTab}-dot-op`}
                  label="Center Dot Opacity"
                  codeKey="a"
                  value={activeSettings.centerDotOpacity}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(v) => updatePrimaryOrAds(activeSectionKey, { centerDotOpacity: v })}
                />
              </div>
            </div>

            {/* Extra Behaviour Toggles */}
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[var(--border)]/60 text-xs">
              <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeSettings.fadeWithFiringError}
                  onChange={(e) =>
                    updatePrimaryOrAds(activeSectionKey, {
                      fadeWithFiringError: e.target.checked,
                    })
                  }
                  className="rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Fade With Firing Error (f)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeSettings.showSpectatedCrosshair}
                  onChange={(e) =>
                    updatePrimaryOrAds(activeSectionKey, {
                      showSpectatedCrosshair: e.target.checked,
                    })
                  }
                  className="rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Show Spectated Player Crosshair (s)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-[var(--text)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeSettings.overrideFiringErrorOffset}
                  onChange={(e) =>
                    updatePrimaryOrAds(activeSectionKey, {
                      overrideFiringErrorOffset: e.target.checked,
                    })
                  }
                  className="rounded accent-[var(--primary)] cursor-pointer"
                />
                <span>Override Firing-Error Offset (m)</span>
              </label>
            </div>
          </div>

          {/* Inner & Outer Lines Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <LineSettingsPanel
              title="Inner Lines (Prefix 0)"
              prefix="0"
              line={activeSettings.innerLines}
              maxLength={20}
              maxOffset={20}
              onChange={(patch) => updateLine(activeSectionKey, 'innerLines', patch)}
            />
            <LineSettingsPanel
              title="Outer Lines (Prefix 1)"
              prefix="1"
              line={activeSettings.outerLines}
              maxLength={10}
              maxOffset={40}
              onChange={(patch) => updateLine(activeSectionKey, 'outerLines', patch)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
