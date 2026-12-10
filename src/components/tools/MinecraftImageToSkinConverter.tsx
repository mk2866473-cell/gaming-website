/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Grid,
  Info,
  Maximize2,
  Minimize2,
  Paintbrush,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Upload,
  User,
  Wand2,
} from 'lucide-react';
import {
  SkinModelType,
  exportSkinBufferToPngBlob,
  findSkinCellAt,
  getSkinRegions,
} from '../../utils/minecraftSkinUv';
import {
  DEFAULT_CONVERT_OPTIONS,
  OUTFIT_COLOR_PRESETS,
  SkinConvertMode,
  SkinConvertOptions,
  convertImageToSkinBuffer,
  createSamplePortraitCanvas,
} from '../../utils/minecraftImageToSkin';
import MinecraftSkinPreview3D from './MinecraftSkinPreview3D';

interface Props {
  onNavigate?: (path: string) => void;
}

export default function MinecraftImageToSkinConverter({ onNavigate }: Props) {
  const [options, setOptions] = useState<SkinConvertOptions>(DEFAULT_CONVERT_OPTIONS);
  const [showBase, setShowBase] = useState<boolean>(true);
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showRegionLabels, setShowRegionLabels] = useState<boolean>(true);
  const [atlasZoom, setAtlasZoom] = useState<number>(7);

  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(() =>
    typeof document !== 'undefined' ? createSamplePortraitCanvas() : null
  );
  const [sourceFileName, setSourceFileName] = useState<string>('Sample Adventurer Portrait');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    partName: string;
    faceLabel: string;
  } | null>(null);

  const [version, setVersion] = useState<number>(1);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const atlasCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const regions = useMemo(() => getSkinRegions(options.model), [options.model]);

  // Convert image to 64x64 skin buffer whenever inputs change
  const skinPixels = useMemo(() => {
    if (!sourceCanvas) return new Uint8ClampedArray(64 * 64 * 4);
    return convertImageToSkinBuffer(sourceCanvas, options);
  }, [options, sourceCanvas]);

  useEffect(() => {
    setVersion((v) => v + 1);
  }, [skinPixels]);

  // Render 2D flat 64x64 UV atlas preview
  useEffect(() => {
    const canvas = atlasCanvasRef.current;
    if (!canvas || !skinPixels) return;

    const scale = atlasZoom;
    const size = 64 * scale;
    if (canvas.width !== size) canvas.width = size;
    if (canvas.height !== size) canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw checkered transparency background
    ctx.clearRect(0, 0, size, size);
    const checkSize = Math.max(4, scale);
    for (let y = 0; y < size; y += checkSize) {
      for (let x = 0; x < size; x += checkSize) {
        ctx.fillStyle = ((x / checkSize + y / checkSize) % 2 === 0) ? '#181829' : '#10101d';
        ctx.fillRect(x, y, checkSize, checkSize);
      }
    }

    // Put 64x64 skin image scaled up pixelated
    const off = document.createElement('canvas');
    off.width = 64;
    off.height = 64;
    const octx = off.getContext('2d');
    if (octx) {
      const imgData = octx.createImageData(64, 64);
      imgData.data.set(skinPixels);
      octx.putImageData(imgData, 0, 0);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, size, size);
    }

    // Grid lines
    if (showGrid && scale >= 5) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 64; i++) {
        ctx.beginPath();
        ctx.moveTo(i * scale + 0.5, 0);
        ctx.lineTo(i * scale + 0.5, size);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * scale + 0.5);
        ctx.lineTo(size, i * scale + 0.5);
        ctx.stroke();
      }
    }

    // Region boundary outlines & labels
    if (showRegionLabels) {
      regions.forEach((part) => {
        const bx = part.bounds.x * scale;
        const by = part.bounds.y * scale;
        const bw = part.bounds.w * scale;
        const bh = part.bounds.h * scale;

        ctx.strokeStyle = part.strokeHex;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

        if (scale >= 6) {
          ctx.fillStyle = part.strokeHex;
          ctx.font = 'bold 9px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(part.shortLabel, bx + 3, by + 10);
        }
      });
    }
  }, [atlasZoom, regions, showGrid, showRegionLabels, skinPixels]);

  // Load user image
  const handleLoadFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        setSourceCanvas(c);
        setSourceFileName(file.name);
        setStatusMessage(`Loaded "${file.name}" (${img.width}×${img.height} px) in browser memory.`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleLoadFile(f);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith('image/')) handleLoadFile(f);
  };

  const handleDownloadSkinPng = async () => {
    try {
      const blob = await exportSkinBufferToPngBlob(skinPixels);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `minecraft-skin-${options.mode}-${options.model}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage('Downloaded ready-to-use 64×64 Minecraft skin PNG.');
    } catch {
      setStatusMessage('Error downloading skin PNG.');
    }
  };

  const handleOpenInSkinEditor = () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('gth_skin_buffer', JSON.stringify(Array.from(skinPixels)));
      }
      if (onNavigate) {
        onNavigate('/tools/minecraft-skin-editor');
      } else {
        window.location.href = '/tools/minecraft-skin-editor';
      }
    } catch {
      if (onNavigate) onNavigate('/tools/minecraft-skin-editor');
      else window.location.href = '/tools/minecraft-skin-editor';
    }
  };

  const handleAtlasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = atlasCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(63, Math.floor(((e.clientX - rect.left) / rect.width) * 64)));
    const y = Math.max(0, Math.min(63, Math.floor(((e.clientY - rect.top) / rect.height) * 64)));
    const hit = findSkinCellAt(x, y, options.model);
    if (hit) {
      setHoverInfo({
        x,
        y,
        partName: hit.part.name,
        faceLabel: hit.face.label,
      });
    } else {
      setHoverInfo({
        x,
        y,
        partName: 'Empty UV slot',
        faceLabel: 'Transparent',
      });
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Prominent Refine in Skin Editor Callout Banner */}
      <div className="rounded-2xl border border-violet-400/30 bg-gradient-to-r from-violet-950/60 via-[#181236] to-indigo-950/50 p-4 sm:p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-violet-600/25 p-2.5 text-violet-300 border border-violet-400/30 shrink-0">
            <Paintbrush className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              Automatic Conversion is Your Starting Point
              <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300 border border-violet-400/30">
                Companion Tool
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Because Minecraft player skins are strictly limited to a <strong>64×64 pixel canvas</strong>, converting detailed photos will naturally compress fine features into clean blocks. When you have your base colors in place, refine your skin pixel-by-pixel in the{' '}
              <a
                href="/tools/minecraft-skin-editor"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    handleOpenInSkinEditor();
                  }
                }}
                className="text-violet-300 hover:text-white underline font-semibold decoration-violet-400 underline-offset-2 transition"
              >
                Minecraft Skin Editor
              </a>{' '}
              to add custom shading, hats, eyes, and overlays.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleOpenInSkinEditor}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-950/50 transition cursor-pointer"
          >
            <span>Open in Skin Editor</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Configuration Card */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-5 shadow-lg">
        {/* Row 1: Image Uploader & Mode Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Upload Area (6 cols) */}
          <div className="lg:col-span-6 space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Upload className="w-3.5 h-3.5 text-violet-400" />
              1. Upload Photo or Artwork (Browser Only)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-violet-400/40 bg-[#0c0c19] p-3"
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-500 transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceCanvas(createSamplePortraitCanvas());
                  setSourceFileName('Sample Adventurer Portrait');
                  setStatusMessage('Restored sample adventurer portrait.');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sample Portrait
              </button>
              <span className="text-[11px] text-slate-400 truncate max-w-[200px]" title={sourceFileName}>
                {sourceFileName}
              </span>
            </div>
          </div>

          {/* Mode Switch (Full Character vs Head Only) (6 cols) */}
          <div className="lg:col-span-6 space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              2. Conversion Mode &amp; Player Model
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setOptions((o) => ({ ...o, mode: 'full' }))}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  options.mode === 'full'
                    ? 'border-violet-400 bg-violet-600/25 text-white font-bold ring-1 ring-violet-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">Full Character</div>
                <div className="text-[10px] text-slate-400">Whole 64×64 body</div>
              </button>

              <button
                type="button"
                onClick={() => setOptions((o) => ({ ...o, mode: 'head' }))}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  options.mode === 'head'
                    ? 'border-cyan-400 bg-cyan-600/25 text-white font-bold ring-1 ring-cyan-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">Head Only</div>
                <div className="text-[10px] text-slate-400">Photo on styled body</div>
              </button>

              <button
                type="button"
                onClick={() => setOptions((o) => ({ ...o, model: 'classic' }))}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  options.model === 'classic'
                    ? 'border-emerald-400 bg-emerald-600/25 text-white font-bold ring-1 ring-emerald-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">Classic (4px)</div>
                <div className="text-[10px] text-slate-400">Steve model</div>
              </button>

              <button
                type="button"
                onClick={() => setOptions((o) => ({ ...o, model: 'slim' }))}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  options.model === 'slim'
                    ? 'border-amber-400 bg-amber-600/25 text-white font-bold ring-1 ring-amber-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold">Slim (3px)</div>
                <div className="text-[10px] text-slate-400">Alex model</div>
              </button>
            </div>
          </div>
        </div>

        {/* Mode-Specific Subcontrols */}
        {options.mode === 'full' ? (
          <div className="rounded-xl border border-white/10 bg-[#0c0c19] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-violet-300 flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5" />
                Full Character Mapping Strategy:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, fullStrategy: 'avatar' }))}
                  className={`rounded-lg border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    options.fullStrategy === 'avatar'
                      ? 'border-violet-400 bg-violet-600/30 text-white font-bold'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  Character Avatar Projection (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, fullStrategy: 'direct' }))}
                  className={`rounded-lg border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    options.fullStrategy === 'direct'
                      ? 'border-violet-400 bg-violet-600/30 text-white font-bold'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  Direct 64×64 Texture Stretch
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              <strong>Character Avatar Projection</strong> maps your image’s top portion to the head, middle portion to torso and arms, and lower portion to legs, wrapping sides smoothly so the character looks authentic in 3D.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-cyan-400/20 bg-[#0c0c19] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  Plain Body Outfit Color:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {OUTFIT_COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      title={preset.label}
                      onClick={() => setOptions((o) => ({ ...o, plainBodyColor: preset.hex }))}
                      className={`w-5 h-5 rounded-md border transition cursor-pointer ${
                        options.plainBodyColor.toLowerCase() === preset.hex.toLowerCase()
                          ? 'border-white scale-110 ring-2 ring-cyan-400'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom outfit color"
                    value={options.plainBodyColor}
                    onChange={(e) => setOptions((o) => ({ ...o, plainBodyColor: e.target.value }))}
                    className="w-6 h-6 rounded cursor-pointer border border-white/20 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs text-slate-300 uppercase ml-1">
                    {options.plainBodyColor}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">Style:</span>
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, outfitStyle: 'casual' }))}
                  className={`rounded border px-2.5 py-1 text-xs transition cursor-pointer ${
                    options.outfitStyle === 'casual'
                      ? 'border-cyan-400 bg-cyan-600/30 text-white font-semibold'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  Collar &amp; Belt
                </button>
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, outfitStyle: 'solid' }))}
                  className={`rounded border px-2.5 py-1 text-xs transition cursor-pointer ${
                    options.outfitStyle === 'solid'
                      ? 'border-cyan-400 bg-cyan-600/30 text-white font-semibold'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  Solid Tunic
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              In <strong>Head only mode</strong>, the uploaded face is centered onto all six head faces while the body, arms, and legs receive a clean matching survival outfit with realistic shading, boots, and skin-toned hands.
            </p>
          </div>
        )}

        {/* Adjustments & Fine-Tuning Bar */}
        <div className="pt-3 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Brightness */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Brightness</span>
                <span className="font-mono text-violet-300">{options.brightness > 0 ? `+${options.brightness}` : options.brightness}</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={options.brightness}
                onChange={(e) => setOptions((o) => ({ ...o, brightness: Number(e.target.value) }))}
                className="w-full accent-violet-500"
              />
            </div>

            {/* Contrast */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Contrast</span>
                <span className="font-mono text-violet-300">{options.contrast > 0 ? `+${options.contrast}` : options.contrast}</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={options.contrast}
                onChange={(e) => setOptions((o) => ({ ...o, contrast: Number(e.target.value) }))}
                className="w-full accent-violet-500"
              />
            </div>

            {/* Saturation */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Saturation</span>
                <span className="font-mono text-violet-300">{options.saturation}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                value={options.saturation}
                onChange={(e) => setOptions((o) => ({ ...o, saturation: Number(e.target.value) }))}
                className="w-full accent-violet-500"
              />
            </div>
          </div>

          <div className="md:col-span-4 flex flex-wrap md:justify-end items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={options.generateOverlayHair}
                onChange={(e) => setOptions((o) => ({ ...o, generateOverlayHair: e.target.checked }))}
                className="rounded border-white/20 bg-[#0c0c19] accent-violet-500"
              />
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>3D Hat/Hair Overlay</span>
            </label>

            <button
              type="button"
              onClick={() => setOptions(DEFAULT_CONVERT_OPTIONS)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-400 hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Sliders
            </button>
          </div>
        </div>
      </div>

      {/* Dual Live Preview: 3D Player Model & 2D Flat 64x64 Atlas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live 3D WebGL Player Preview (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <User className="w-4 h-4 text-violet-400" />
                Live 3D Player Model Preview
              </h2>
              <p className="text-xs text-slate-400">
                Rotate and zoom your converted skin directly on the Minecraft character model.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowBase((b) => !b)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                  showBase
                    ? 'border-violet-400 bg-violet-600/25 text-violet-200'
                    : 'border-white/10 bg-white/5 text-slate-500'
                }`}
              >
                {showBase ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                Base
              </button>
              <button
                type="button"
                onClick={() => setShowOverlay((o) => !o)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                  showOverlay
                    ? 'border-amber-400 bg-amber-600/25 text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-500'
                }`}
              >
                {showOverlay ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                Overlay
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#090913] p-2 flex items-center justify-center overflow-hidden">
            <MinecraftSkinPreview3D
              pixels={skinPixels}
              model={options.model}
              showBase={showBase}
              showOverlay={showOverlay}
              version={version}
            />
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownloadSkinPng}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Ready 64×64 Skin PNG
            </button>

            <button
              type="button"
              onClick={handleOpenInSkinEditor}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-600/20 hover:bg-violet-600/30 px-3.5 py-2.5 text-xs font-bold text-violet-200 transition cursor-pointer"
            >
              <Paintbrush className="w-4 h-4 text-violet-400" />
              Edit in Minecraft Skin Editor
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: 2D Flat 64x64 UV Atlas Preview (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Grid className="w-4 h-4 text-cyan-400" />
                Flat 64×64 Texture Atlas
              </h2>
              <p className="text-xs text-slate-400">
                {hoverInfo
                  ? `(${hoverInfo.x}, ${hoverInfo.y}) • ${hoverInfo.partName} - ${hoverInfo.faceLabel}`
                  : 'Official 64×64 Minecraft UV skin layout ready for Java & Bedrock.'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`rounded-lg border px-2 py-1 text-xs transition cursor-pointer ${
                  showGrid ? 'border-cyan-400 bg-cyan-600/25 text-cyan-200' : 'border-white/10 bg-white/5 text-slate-500'
                }`}
                title="Toggle pixel grid"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowRegionLabels((r) => !r)}
                className={`rounded-lg border px-2 py-1 text-xs transition cursor-pointer ${
                  showRegionLabels
                    ? 'border-violet-400 bg-violet-600/25 text-violet-200'
                    : 'border-white/10 bg-white/5 text-slate-500'
                }`}
                title="Toggle UV region boxes"
              >
                UV Boxes
              </button>
              <button
                type="button"
                onClick={() => setAtlasZoom((z) => Math.max(5, z - 1))}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:text-white"
                title="Zoom out"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-xs text-slate-400 px-1">{atlasZoom}×</span>
              <button
                type="button"
                onClick={() => setAtlasZoom((z) => Math.min(10, z + 1))}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:text-white"
                title="Zoom in"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#090913] p-3 flex items-center justify-center overflow-auto max-h-[460px]">
            <canvas
              ref={atlasCanvasRef}
              onPointerMove={handleAtlasPointerMove}
              onPointerLeave={() => setHoverInfo(null)}
              className="block rounded border border-white/10"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>

          {statusMessage && (
            <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3.5 py-2 text-xs text-violet-200">
              {statusMessage}
            </div>
          )}

          {/* Quick Installation Guide Note */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-1.5 text-xs text-slate-300">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              How to Apply Your Skin in Minecraft:
            </div>
            <ol className="list-decimal list-inside space-y-1 text-slate-400 pl-1">
              <li>Click <strong>Download Ready 64×64 Skin PNG</strong> above.</li>
              <li>Open the <strong>Minecraft Launcher</strong> (Java Edition) → select the <strong>Skins</strong> tab.</li>
              <li>Click <strong>New Skin</strong>, choose <strong>{options.model === 'slim' ? 'Slim' : 'Classic'}</strong>, browse to your downloaded PNG, and click <strong>Save &amp; Use</strong>.</li>
              <li>For Bedrock Edition: Pause in-game → Dressing Room → Edit Character → Owned Skins → Choose New Skin.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
