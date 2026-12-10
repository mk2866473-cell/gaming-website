/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Info,
  Layers,
  Palette,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Type,
} from 'lucide-react';
import {
  COLOR_THEMES,
  ClanLogoState,
  FONT_OPTIONS,
  FRAME_OPTIONS,
  ICON_OPTIONS,
  LOGO_EXPORT_SIZE,
  LogoBgMode,
  LogoFontId,
  LogoFrameId,
  LogoIconId,
  buildClanLogoExportCanvas,
  renderClanLogoToCanvas,
  renderFramePreview,
  renderIconPreview,
} from '../../utils/clanLogoShapes';

const DEFAULT_STATE: ClanLogoState = {
  frame: 'classic-shield',
  icon: 'dragon',
  clanName: 'APEX VANGUARD',
  tagline: 'EST. 2026',
  font: 'arena-impact',
  primaryColor: COLOR_THEMES[0].primaryColor,
  secondaryColor: COLOR_THEMES[0].secondaryColor,
  frameFillColor: COLOR_THEMES[0].frameFillColor,
  iconColor: COLOR_THEMES[0].iconColor,
  textColor: COLOR_THEMES[0].textColor,
  iconScalePct: 100,
  bgMode: 'transparent',
  solidBgColor: COLOR_THEMES[0].solidBgColor,
  gradientEndColor: COLOR_THEMES[0].gradientEndColor,
};

function MiniFrameThumb({
  frame,
  primaryColor,
  secondaryColor,
  frameFillColor,
}: {
  frame: LogoFrameId;
  primaryColor: string;
  secondaryColor: string;
  frameFillColor: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFramePreview(ctx, canvas.width, frame, primaryColor, secondaryColor, frameFillColor);
  }, [frame, primaryColor, secondaryColor, frameFillColor]);
  return <canvas ref={ref} width={44} height={44} className="w-9 h-9 mx-auto block" />;
}

function MiniIconThumb({
  icon,
  iconColor,
  secondaryColor,
  frameFillColor,
}: {
  icon: LogoIconId;
  iconColor: string;
  secondaryColor: string;
  frameFillColor: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderIconPreview(ctx, canvas.width, icon, iconColor, secondaryColor, frameFillColor);
  }, [icon, iconColor, secondaryColor, frameFillColor]);
  return <canvas ref={ref} width={44} height={44} className="w-9 h-9 mx-auto block" />;
}

function ColorPickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 bg-[#0b101d] border border-slate-800 rounded-xl px-3 py-2 cursor-pointer hover:border-slate-700 transition-colors">
      <span className="text-xs font-medium text-slate-300 truncate">{label}</span>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-[11px] font-mono uppercase text-slate-400">{value}</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-7 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0"
          aria-label={label}
        />
      </div>
    </label>
  );
}

export default function GamingClanLogoMaker() {
  const [logo, setLogo] = useState<ClanLogoState>(DEFAULT_STATE);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const avatarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Redraw main 560x560 studio canvas & 128x128 Discord circular avatar preview
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderClanLogoToCanvas(ctx, canvas.width, logo, {
          showTransparencyGrid: logo.bgMode === 'transparent',
        });
      }
    }

    const avatar = avatarCanvasRef.current;
    if (avatar) {
      const ctx = avatar.getContext('2d');
      if (ctx) {
        renderClanLogoToCanvas(ctx, avatar.width, logo, {
          showTransparencyGrid: false,
          overrideBgMode: logo.bgMode === 'transparent' ? 'solid' : logo.bgMode,
        });
      }
    }
  }, [logo]);

  const showToast = useCallback((msg: string) => {
    setStatusNote(msg);
  }, []);

  useEffect(() => {
    if (!statusNote) return;
    const t = window.setTimeout(() => setStatusNote(null), 3200);
    return () => window.clearTimeout(t);
  }, [statusNote]);

  const updateField = useCallback(<K extends keyof ClanLogoState>(key: K, val: ClanLogoState[K]) => {
    setLogo((prev) => ({ ...prev, [key]: val }));
  }, []);

  const applyThemePreset = useCallback((theme: (typeof COLOR_THEMES)[number]) => {
    setLogo((prev) => ({
      ...prev,
      primaryColor: theme.primaryColor,
      secondaryColor: theme.secondaryColor,
      frameFillColor: theme.frameFillColor,
      iconColor: theme.iconColor,
      textColor: theme.textColor,
      solidBgColor: theme.solidBgColor,
      gradientEndColor: theme.gradientEndColor,
    }));
    showToast(`Applied ${theme.name} colour theme.`);
  }, [showToast]);

  const handleRandomize = useCallback(() => {
    const randomFrame = FRAME_OPTIONS[Math.floor(Math.random() * FRAME_OPTIONS.length)].id;
    const randomIcon = ICON_OPTIONS[Math.floor(Math.random() * ICON_OPTIONS.length)].id;
    const randomFont = FONT_OPTIONS[Math.floor(Math.random() * FONT_OPTIONS.length)].id;
    const randomTheme = COLOR_THEMES[Math.floor(Math.random() * COLOR_THEMES.length)];
    setLogo((prev) => ({
      ...prev,
      frame: randomFrame,
      icon: randomIcon,
      font: randomFont,
      primaryColor: randomTheme.primaryColor,
      secondaryColor: randomTheme.secondaryColor,
      frameFillColor: randomTheme.frameFillColor,
      iconColor: randomTheme.iconColor,
      textColor: randomTheme.textColor,
      solidBgColor: randomTheme.solidBgColor,
      gradientEndColor: randomTheme.gradientEndColor,
    }));
    showToast('Randomized shield, mascot & esports colour theme.');
  }, [showToast]);

  const handleReset = useCallback(() => {
    setLogo(DEFAULT_STATE);
    showToast('Reset logo builder to default crest.');
  }, [showToast]);

  const downloadPng = useCallback(
    (exportBgMode: LogoBgMode, variantLabel: string) => {
      const exportCanvas = buildClanLogoExportCanvas(logo, exportBgMode, LOGO_EXPORT_SIZE);
      const slug =
        (logo.clanName || 'gaming-clan-logo')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'gaming-clan-logo';
      const suffix = exportBgMode === 'transparent' ? 'transparent' : exportBgMode;

      exportCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${slug}-${suffix}-${LOGO_EXPORT_SIZE}x${LOGO_EXPORT_SIZE}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(`Downloaded ${variantLabel} (${LOGO_EXPORT_SIZE}×${LOGO_EXPORT_SIZE} PNG).`);
      }, 'image/png');
    },
    [logo, showToast]
  );

  return (
    <div className="space-y-6">
      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Builder Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Clan Name, Tagline & Font */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  1. Clan / Guild Name &amp; Esports Font
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Randomize
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="clan-name-input"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Clan / Guild Name
                </label>
                <input
                  id="clan-name-input"
                  type="text"
                  maxLength={24}
                  value={logo.clanName}
                  onChange={(e) => updateField('clanName', e.target.value)}
                  placeholder="e.g. APEX VANGUARD"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b101d] border border-slate-700/80 text-white text-sm font-semibold placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label
                  htmlFor="clan-tagline-input"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Optional Tagline / Motto
                </label>
                <input
                  id="clan-tagline-input"
                  type="text"
                  maxLength={28}
                  value={logo.tagline}
                  onChange={(e) => updateField('tagline', e.target.value)}
                  placeholder="e.g. EST. 2026 (leave blank to hide)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b101d] border border-slate-700/80 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">Bold Esports Font Style</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {FONT_OPTIONS.map((f) => {
                  const active = logo.font === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateField('font', f.id as LogoFontId)}
                      className={`px-2.5 py-2 rounded-xl border text-center transition-all ${
                        active
                          ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-sm'
                          : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className="block text-sm leading-tight truncate"
                        style={{ fontFamily: f.family, fontWeight: f.weight }}
                      >
                        CLAN
                      </span>
                      <span className="block text-[10px] mt-0.5 truncate opacity-85">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Frame / Shield Shape */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                2. Shield &amp; Crest Frame Shape
              </h2>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {FRAME_OPTIONS.map((f) => {
                const active = logo.frame === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateField('frame', f.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-sm'
                        : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <MiniFrameThumb
                      frame={f.id}
                      primaryColor={logo.primaryColor}
                      secondaryColor={logo.secondaryColor}
                      frameFillColor={logo.frameFillColor}
                    />
                    <span className="block text-[11px] font-semibold mt-1.5 truncate">
                      {f.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Built-in Vector Mascot / Icon */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  3. Vector Mascot / Emblem Icon
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <label htmlFor="icon-scale-slider" className="text-xs font-medium text-slate-400">
                  Icon Scale: <span className="text-cyan-300 font-semibold">{logo.iconScalePct}%</span>
                </label>
                <input
                  id="icon-scale-slider"
                  type="range"
                  min={60}
                  max={135}
                  step={5}
                  value={logo.iconScalePct}
                  onChange={(e) => updateField('iconScalePct', Number(e.target.value))}
                  className="w-28 accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {ICON_OPTIONS.map((ic) => {
                const active = logo.icon === ic.id;
                return (
                  <button
                    key={ic.id}
                    type="button"
                    onClick={() => updateField('icon', ic.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-sm'
                        : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <MiniIconThumb
                      icon={ic.id}
                      iconColor={logo.iconColor}
                      secondaryColor={logo.secondaryColor}
                      frameFillColor={logo.frameFillColor}
                    />
                    <span className="block text-[11px] font-semibold mt-1.5 truncate">
                      {ic.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Independent Part Recolouring & Presets */}
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                4. Part Colours &amp; Background Mode
              </h2>
            </div>

            {/* Quick Theme Presets */}
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">Quick Esports Palettes</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {COLOR_THEMES.map((theme) => (
                  <button
                    key={theme.name}
                    type="button"
                    onClick={() => applyThemePreset(theme)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0b101d] border border-slate-800 hover:border-slate-600 text-left transition-colors"
                  >
                    <span className="flex items-center -space-x-1 shrink-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-900"
                        style={{ backgroundColor: theme.primaryColor }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-900"
                        style={{ backgroundColor: theme.secondaryColor }}
                      />
                    </span>
                    <span className="text-xs font-semibold text-slate-200 truncate">
                      {theme.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Independent Part Colour Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <ColorPickerField
                label="Primary Rim"
                value={logo.primaryColor}
                onChange={(v) => updateField('primaryColor', v)}
              />
              <ColorPickerField
                label="Secondary Trim"
                value={logo.secondaryColor}
                onChange={(v) => updateField('secondaryColor', v)}
              />
              <ColorPickerField
                label="Shield Base Fill"
                value={logo.frameFillColor}
                onChange={(v) => updateField('frameFillColor', v)}
              />
              <ColorPickerField
                label="Mascot Icon"
                value={logo.iconColor}
                onChange={(v) => updateField('iconColor', v)}
              />
              <ColorPickerField
                label="Clan Name Text"
                value={logo.textColor}
                onChange={(v) => updateField('textColor', v)}
              />
            </div>

            {/* Background Mode Toggle */}
            <div className="pt-2 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Canvas Background Style</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'transparent', label: 'Transparent' },
                    { id: 'solid', label: 'Solid Colour' },
                    { id: 'gradient', label: 'Simple Gradient' },
                  ] as const
                ).map((m) => {
                  const active = logo.bgMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updateField('bgMode', m.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                        active
                          ? 'bg-cyan-500/15 border-cyan-400 text-white'
                          : 'bg-[#0b101d] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {logo.bgMode !== 'transparent' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <ColorPickerField
                    label={logo.bgMode === 'gradient' ? 'Gradient Start' : 'Solid Background'}
                    value={logo.solidBgColor}
                    onChange={(v) => updateField('solidBgColor', v)}
                  />
                  {logo.bgMode === 'gradient' && (
                    <ColorPickerField
                      label="Gradient End"
                      value={logo.gradientEndColor}
                      onChange={(v) => updateField('gradientEndColor', v)}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Live Canvas Preview & 1024×1024 Exports */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          <div className="bg-[#0f1422] border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Live Crest Preview
                </h2>
                <p className="text-xs text-slate-400">
                  Exports at {LOGO_EXPORT_SIZE}×{LOGO_EXPORT_SIZE} px crisp PNG
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-[11px] font-mono text-cyan-300">
                1024×1024 Vector Canvas
              </span>
            </div>

            {/* Live Main Square Canvas */}
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-[#080c16] flex items-center justify-center p-2">
              <canvas
                ref={previewCanvasRef}
                width={560}
                height={560}
                className="w-full max-w-[380px] aspect-square rounded-xl block"
              />
            </div>

            {/* Circular Avatar Crop Preview */}
            <div className="flex items-center justify-between gap-3 bg-[#0b101d] border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-3 min-w-0">
                <canvas
                  ref={avatarCanvasRef}
                  width={128}
                  height={128}
                  className="w-14 h-14 rounded-full border-2 border-cyan-500/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    Discord / YouTube / WhatsApp Avatar Check
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    Circular crop preview at small profile-icon scale.
                  </p>
                </div>
              </div>
            </div>

            {/* Export Buttons (≥ 1000×1000 px) */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => downloadPng('transparent', 'Transparent PNG')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-cyan-500/15 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Transparent PNG ({LOGO_EXPORT_SIZE}×{LOGO_EXPORT_SIZE})
              </button>

              <button
                type="button"
                onClick={() => downloadPng('solid', 'Solid-BG PNG')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                Download Solid-BG PNG ({LOGO_EXPORT_SIZE}×{LOGO_EXPORT_SIZE})
              </button>

              {logo.bgMode === 'gradient' && (
                <button
                  type="button"
                  onClick={() => downloadPng('gradient', 'Gradient-BG PNG')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-200 font-bold text-sm transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Gradient-BG PNG ({LOGO_EXPORT_SIZE}×{LOGO_EXPORT_SIZE})
                </button>
              )}
            </div>

            {statusNote && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusNote}</span>
              </div>
            )}

            {/* Honest Template & Commercial-Use Note */}
            <div className="flex items-start gap-2.5 bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-400 leading-relaxed">
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200">100% Client-Side Vector Builder:</strong> All 6
                shield frames and 10 esports emblems are drawn mathematically on canvas inside your
                browser—no AI generation or external image uploads. Exported {LOGO_EXPORT_SIZE}×
                {LOGO_EXPORT_SIZE} PNG files are free to use for Discord servers, YouTube channels,
                Twitch overlays, WhatsApp clan groups, and personal or commercial team branding.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
