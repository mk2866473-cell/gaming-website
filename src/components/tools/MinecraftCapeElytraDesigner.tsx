/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Download,
  Eraser,
  ExternalLink,
  Eye,
  EyeOff,
  Feather,
  FileArchive,
  Grid,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  PaintBucket,
  Pencil,
  Pipette,
  Redo2,
  RotateCcw,
  Shield,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  CAPE_PALETTE_PRESETS,
  CAPE_REGIONS,
  CapeRegionGuide,
  createBedrockCapeMcPack,
  createStarterCapeBuffer,
  exportCapeBufferToPngBlob,
  fillCapeRect,
  fitImageToCapeBack,
  getCapePixel,
  rgbaToHex,
  setCapePixel,
  syncCapeToElytra,
} from '../../utils/minecraftCapeUv';

type EditorToolId = 'pencil' | 'bucket' | 'eraser' | 'eyedropper';
type PreviewTab = 'both' | 'cape' | 'elytra';

interface Props {
  onNavigate?: (path: string) => void;
}

export default function MinecraftCapeElytraDesigner({ onNavigate }: Props) {
  const [pixels, setPixels] = useState<Uint8ClampedArray>(() => createStarterCapeBuffer());
  const [history, setHistory] = useState<Uint8ClampedArray[]>([]);
  const [redoStack, setRedoStack] = useState<Uint8ClampedArray[]>([]);
  const [activeTool, setActiveTool] = useState<EditorToolId>('pencil');
  const [selectedColor, setSelectedColor] = useState<string>('#eab308');
  const [hexInput, setHexInput] = useState<string>('#eab308');
  const [mirrorX, setMirrorX] = useState<boolean>(false);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [atlasZoom, setAtlasZoom] = useState<number>(12);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('both');
  const [isExportingMcPack, setIsExportingMcPack] = useState<boolean>(false);

  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    regionName: string;
    hex: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const capePreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const elytraPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastCellRef = useRef<{ x: number; y: number } | null>(null);

  const pushHistory = useCallback((current: Uint8ClampedArray) => {
    setHistory((prev) => [...prev.slice(-30), new Uint8ClampedArray(current)]);
    setRedoStack([]);
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack((r) => [...r, new Uint8ClampedArray(pixels)]);
    setHistory((h) => h.slice(0, -1));
    setPixels(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory((h) => [...h, new Uint8ClampedArray(pixels)]);
    setRedoStack((r) => r.slice(0, -1));
    setPixels(next);
  };

  // Find region at coordinate (x, y)
  const getRegionAt = useCallback((x: number, y: number): CapeRegionGuide | null => {
    for (const r of CAPE_REGIONS) {
      if (
        x >= r.bounds.x &&
        x < r.bounds.x + r.bounds.w &&
        y >= r.bounds.y &&
        y < r.bounds.y + r.bounds.h
      ) {
        return r;
      }
    }
    return null;
  }, []);

  const parseSelectedRgba = useCallback((): [number, number, number, number] => {
    const clean = selectedColor.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    return [
      parseInt(full.slice(0, 2), 16) || 0,
      parseInt(full.slice(2, 4), 16) || 0,
      parseInt(full.slice(4, 6), 16) || 0,
      255,
    ];
  }, [selectedColor]);

  const applyPixelAction = useCallback(
    (x: number, y: number, isInitial: boolean) => {
      if (x < 0 || x >= 64 || y < 0 || y >= 32) return;

      if (activeTool === 'eyedropper') {
        const [r, g, b, a] = getCapePixel(pixels, x, y);
        if (a > 0) {
          const hex = rgbaToHex(r, g, b);
          setSelectedColor(hex);
          setHexInput(hex);
          setActiveTool('pencil');
          setStatusMessage(`Picked ${hex.toUpperCase()} from (${x}, ${y})`);
        }
        return;
      }

      if (activeTool === 'bucket') {
        if (!isInitial) return;
        pushHistory(pixels);
        const next = new Uint8ClampedArray(pixels);
        const targetPx = getCapePixel(next, x, y);
        const fillRgba: [number, number, number, number] = parseSelectedRgba();
        if (
          targetPx[0] === fillRgba[0] &&
          targetPx[1] === fillRgba[1] &&
          targetPx[2] === fillRgba[2] &&
          targetPx[3] === fillRgba[3]
        ) {
          return;
        }

        // Restrict flood-fill to the same UV section (Cape back, Elytra outside, etc.)
        const currentRegion = getRegionAt(x, y);
        const minX = currentRegion ? currentRegion.bounds.x : 0;
        const maxX = currentRegion ? currentRegion.bounds.x + currentRegion.bounds.w : 64;
        const minY = currentRegion ? currentRegion.bounds.y : 0;
        const maxY = currentRegion ? currentRegion.bounds.y + currentRegion.bounds.h : 32;

        const queue: Array<[number, number]> = [[x, y]];
        const visited = new Uint8Array(64 * 32);

        while (queue.length > 0) {
          const [cx, cy] = queue.pop()!;
          const pos = cy * 64 + cx;
          if (visited[pos]) continue;
          visited[pos] = 1;

          const px = getCapePixel(next, cx, cy);
          if (
            px[0] === targetPx[0] &&
            px[1] === targetPx[1] &&
            px[2] === targetPx[2] &&
            px[3] === targetPx[3]
          ) {
            setCapePixel(next, cx, cy, fillRgba);
            if (cx + 1 < maxX && !visited[cy * 64 + (cx + 1)]) queue.push([cx + 1, cy]);
            if (cx - 1 >= minX && !visited[cy * 64 + (cx - 1)]) queue.push([cx - 1, cy]);
            if (cy + 1 < maxY && !visited[(cy + 1) * 64 + cx]) queue.push([cx, cy + 1]);
            if (cy - 1 >= minY && !visited[(cy - 1) * 64 + cx]) queue.push([cx, cy - 1]);
          }
        }
        setPixels(next);
        return;
      }

      // Pencil & Eraser
      const next = new Uint8ClampedArray(pixels);
      const paintRgba: [number, number, number, number] =
        activeTool === 'eraser' ? [0, 0, 0, 0] : parseSelectedRgba();

      setCapePixel(next, x, y, paintRgba);

      // Symmetry / Mirror on 10x16 Cape Back (x: 1..10)
      if (mirrorX && x >= 1 && x <= 10 && y >= 1 && y <= 16) {
        const mirrorCol = 10 - (x - 1); // 1 <-> 10, 2 <-> 9, etc.
        setCapePixel(next, mirrorCol, y, paintRgba);
      }
      // Symmetry on Elytra Outside (x: 36..45)
      if (mirrorX && x >= 36 && x <= 45 && y >= 2 && y <= 21) {
        const mirrorCol = 45 - (x - 36);
        setCapePixel(next, mirrorCol, y, paintRgba);
      }

      setPixels(next);
    },
    [activeTool, getRegionAt, mirrorX, parseSelectedRgba, pixels, pushHistory]
  );

  // Render 64x32 Canvas with Guides
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scale = atlasZoom;
    const width = 64 * scale;
    const height = 32 * scale;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Checkered transparent backdrop
    ctx.clearRect(0, 0, width, height);
    const check = Math.max(4, Math.floor(scale / 2));
    for (let y = 0; y < height; y += check) {
      for (let x = 0; x < width; x += check) {
        ctx.fillStyle = ((x / check + y / check) % 2 === 0) ? '#181829' : '#0f0f1b';
        ctx.fillRect(x, y, check, check);
      }
    }

    // Render 64x32 pixels
    const off = document.createElement('canvas');
    off.width = 64;
    off.height = 32;
    const octx = off.getContext('2d');
    if (octx) {
      const dt = octx.createImageData(64, 32);
      dt.data.set(pixels);
      octx.putImageData(dt, 0, 0);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, width, height);
    }

    // Grid lines
    if (showGrid && scale >= 6) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= 64; x++) {
        ctx.beginPath();
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, height);
        ctx.stroke();
      }
      for (let y = 0; y <= 32; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(width, y * scale + 0.5);
        ctx.stroke();
      }
    }

    // Region Guides & Labels
    if (showGuides) {
      CAPE_REGIONS.forEach((r) => {
        const rx = r.bounds.x * scale;
        const ry = r.bounds.y * scale;
        const rw = r.bounds.w * scale;
        const rh = r.bounds.h * scale;

        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.id === 'cape-back' || r.id === 'elytra-outside' ? 2 : 1.5;
        ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);

        if (scale >= 9) {
          ctx.fillStyle = r.color;
          ctx.font = 'bold 9px ui-sans-serif, system-ui, sans-serif';
          ctx.fillText(r.shortLabel, rx + 2, ry + 9);
        }
      });
    }
  }, [atlasZoom, pixels, showGrid, showGuides]);

  // Render Live Cape Back View (Character Back)
  useEffect(() => {
    const canvas = capePreviewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 240;
    const h = 260;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;

    // Dark backdrop with subtle spotlight
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#111124');
    grad.addColorStop(1, '#080812');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Player back silhouette
    // Head back: 8x8 blocks -> 64x64 px (centered at x: 88, y: 16)
    ctx.fillStyle = '#3b2416'; // Hair
    ctx.fillRect(88, 16, 64, 64);
    ctx.fillStyle = '#2d180d'; // Shaded crown
    ctx.fillRect(88, 16, 64, 16);

    // Torso shoulders (visible around cape top)
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(72, 80, 96, 24);
    // Arms back
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(52, 80, 20, 96);
    ctx.fillRect(168, 80, 20, 96);

    // Legs back (under cape)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(80, 184, 36, 60);
    ctx.fillRect(124, 184, 36, 60);

    // Draw Cape Back Panel (1, 1, 10x16) draped over back
    // 10x16 scaled to 80x128 px, positioned at x: 80, y: 84
    const capeX = 80;
    const capeY = 82;
    const cw = 80;
    const ch = 128;
    const scaleX = cw / 10; // 8px per block
    const scaleY = ch / 16; // 8px per block

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(capeX + 4, capeY + 4, cw, ch);

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 10; x++) {
        const [r, g, b, a] = getCapePixel(pixels, 1 + x, 1 + y);
        if (a > 0) {
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.fillRect(capeX + x * scaleX, capeY + y * scaleY, scaleX, scaleY);
        }
      }
    }

    // Cape border stroke
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(capeX, capeY, cw, ch);

    // Label
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Cape (Player Back View)', w / 2, h - 8);
  }, [pixels]);

  // Render Live Spread Elytra Wings View
  useEffect(() => {
    const canvas = elytraPreviewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 260;
    const h = 260;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#111124');
    grad.addColorStop(1, '#080812');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Spine connector
    ctx.fillStyle = '#475569';
    ctx.fillRect(124, 40, 12, 160);

    // Elytra wing dimensions: 10x20 blocks
    // Scaled to 60x120 px each, angled outward
    const wingW = 60;
    const wingH = 120;
    const scaleX = wingW / 10;
    const scaleY = wingH / 20;

    // Helper to draw wing from pixels (x: 36..45, y: 2..21)
    const drawWing = (centerX: number, centerY: number, angleDeg: number, mirrorWing: boolean) => {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((angleDeg * Math.PI) / 180);

      // Wing shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(-wingW / 2 + 3, -wingH / 2 + 3, wingW, wingH);

      for (let y = 0; y < 20; y++) {
        for (let x = 0; x < 10; x++) {
          const sampleX = mirrorWing ? 9 - x : x;
          const [r, g, b, a] = getCapePixel(pixels, 36 + sampleX, 2 + y);
          if (a > 0) {
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(-wingW / 2 + x * scaleX, -wingH / 2 + y * scaleY, scaleX, scaleY);
          }
        }
      }

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-wingW / 2, -wingH / 2, wingW, wingH);
      ctx.restore();
    };

    // Left Wing spread (-16 deg)
    drawWing(84, 110, -16, false);
    // Right Wing spread (+16 deg, mirrored)
    drawWing(176, 110, 16, true);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Spread Elytra (Flight View)', w / 2, h - 8);
  }, [pixels]);

  // Image upload handler (fits image to 10x16 Cape Back)
  const handleLoadImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        pushHistory(pixels);
        const next = new Uint8ClampedArray(pixels);
        fitImageToCapeBack(next, img, true);
        setPixels(next);
        setStatusMessage(`Fitted "${file.name}" onto 10×16 Cape Back panel & synced to Elytra.`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(63, Math.floor(((e.clientX - rect.left) / rect.width) * 64)));
    const y = Math.max(0, Math.min(31, Math.floor(((e.clientY - rect.top) / rect.height) * 32)));

    pushHistory(pixels);
    isDrawingRef.current = true;
    lastCellRef.current = { x, y };
    applyPixelAction(x, y, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(63, Math.floor(((e.clientX - rect.left) / rect.width) * 64)));
    const y = Math.max(0, Math.min(31, Math.floor(((e.clientY - rect.top) / rect.height) * 32)));

    const region = getRegionAt(x, y);
    const [r, g, b, a] = getCapePixel(pixels, x, y);
    setHoverInfo({
      x,
      y,
      regionName: region ? region.name : 'Unassigned slot',
      hex: a > 0 ? rgbaToHex(r, g, b) : 'Transparent',
    });

    if (!isDrawingRef.current) return;
    if (activeTool === 'bucket' || activeTool === 'eyedropper') return;

    if (!lastCellRef.current || lastCellRef.current.x !== x || lastCellRef.current.y !== y) {
      lastCellRef.current = { x, y };
      applyPixelAction(x, y, false);
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastCellRef.current = null;
  };

  const handleSyncToElytra = () => {
    pushHistory(pixels);
    const next = new Uint8ClampedArray(pixels);
    syncCapeToElytra(next);
    setPixels(next);
    setStatusMessage('Synchronized Cape Back (10×16) design onto Elytra Wings (10×20).');
  };

  // Download 64x32 PNG
  const handleDownloadPng = async () => {
    try {
      const blob = await exportCapeBufferToPngBlob(pixels);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'minecraft-cape-elytra-64x32.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage('Downloaded official 64×32 Cape & Elytra PNG.');
    } catch {
      setStatusMessage('Error exporting cape PNG.');
    }
  };

  // Download Bedrock .mcpack
  const handleDownloadMcPack = async () => {
    setIsExportingMcPack(true);
    try {
      const blob = await createBedrockCapeMcPack(pixels, 'Custom Cape Pack');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'custom-cape.mcpack';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage('Downloaded Bedrock .mcpack skin pack! Double-click to install into Minecraft Bedrock.');
    } catch (err) {
      console.error(err);
      setStatusMessage('Error creating Bedrock .mcpack file.');
    } finally {
      setIsExportingMcPack(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Honest Note: Java Capes Limitation & Mod/Bedrock Usage */}
      <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 sm:p-5 flex items-start gap-3 shadow-lg">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          <p className="font-bold text-white flex items-center gap-2">
            Important Note on Minecraft Cape Compatibility
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] text-amber-300 font-semibold border border-amber-400/30">
              Honest Guide
            </span>
          </p>
          <p>
            In <strong>vanilla Minecraft Java Edition</strong>, official capes are account-bound (granted for Minecon, Migrator, or 15th Anniversary events) and <em>cannot be added directly through an uploaded file</em>.
          </p>
          <p className="text-slate-300 text-xs">
            You can use this 64×32 design in three practical ways:
            <strong className="text-white block mt-1">1. Cape Mods (Java):</strong> Works with free mods such as <em>MinecraftCapes</em>, <em>OptiFine</em>, or <em>CustomSkinLoader</em> so you and other mod users see your cape on servers.
            <strong className="text-white block mt-0.5">2. Custom Elytra Resource Pack (Java):</strong> Save this file as <code className="bg-black/30 px-1 py-0.5 rounded text-amber-200">assets/minecraft/textures/entity/elytra.png</code> in any resource pack to change your glider in unmodded Java.
            <strong className="text-white block mt-0.5">3. Bedrock Edition (.mcpack):</strong> Click <strong>Download Bedrock .mcpack</strong> below and open the file on Windows, iOS, or Android to equip your custom cape in the Dressing Room!
          </p>
        </div>
      </div>

      {/* Editor Controls Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Tools & Palette (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">Tools:</span>
              <button
                type="button"
                onClick={() => setActiveTool('pencil')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTool === 'pencil'
                    ? 'border-violet-400 bg-violet-600/30 text-white ring-1 ring-violet-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                Pencil
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('bucket')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTool === 'bucket'
                    ? 'border-violet-400 bg-violet-600/30 text-white ring-1 ring-violet-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <PaintBucket className="w-3.5 h-3.5" />
                Fill
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('eraser')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTool === 'eraser'
                    ? 'border-violet-400 bg-violet-600/30 text-white ring-1 ring-violet-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                Eraser
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('eyedropper')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTool === 'eyedropper'
                    ? 'border-violet-400 bg-violet-600/30 text-white ring-1 ring-violet-400'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <Pipette className="w-3.5 h-3.5" />
                Sampler
              </button>

              <div className="h-4 w-px bg-white/15 mx-1" />

              <button
                type="button"
                disabled={history.length === 0}
                onClick={handleUndo}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1.5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={redoStack.length === 0}
                onClick={handleRedo}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1.5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>

              <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 ml-auto cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={mirrorX}
                  onChange={(e) => setMirrorX(e.target.checked)}
                  className="rounded border-white/20 bg-[#0c0c19] accent-violet-500"
                />
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Symmetry (Mirror)
              </label>
            </div>

            {/* Cape Palette */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400 mr-1">Palette:</span>
              {CAPE_PALETTE_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    setSelectedColor(color);
                    setHexInput(color);
                    if (activeTool === 'eraser') setActiveTool('pencil');
                  }}
                  className={`w-5 h-5 rounded-md border transition cursor-pointer ${
                    selectedColor.toLowerCase() === color.toLowerCase()
                      ? 'border-white scale-110 ring-2 ring-violet-400'
                      : 'border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom color picker"
                value={selectedColor}
                onChange={(e) => {
                  setSelectedColor(e.target.value);
                  setHexInput(e.target.value);
                  if (activeTool === 'eraser') setActiveTool('pencil');
                }}
                className="w-6 h-6 rounded cursor-pointer border border-white/20 bg-transparent p-0"
              />
              <input
                type="text"
                aria-label="Hex color value"
                value={hexInput}
                onChange={(e) => {
                  setHexInput(e.target.value);
                  if (/^#[0-9a-f]{6}$/i.test(e.target.value)) {
                    setSelectedColor(e.target.value);
                  }
                }}
                className="w-20 rounded border border-white/10 bg-[#0c0c19] px-2 py-0.5 font-mono text-xs uppercase text-slate-200"
              />
            </div>
          </div>

          {/* Image Import & Sync Elytra (5 cols) */}
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLoadImage(f);
                e.target.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-600/20 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-600/30 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-violet-400" />
              Fit Image to 10×16 Cape
            </button>

            <button
              type="button"
              onClick={handleSyncToElytra}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
              title="Copy the 10x16 Cape Back design onto the 10x20 Elytra wings"
            >
              <Feather className="w-3.5 h-3.5 text-emerald-400" />
              Sync Cape → Elytra
            </button>

            <button
              type="button"
              onClick={() => {
                pushHistory(pixels);
                setPixels(createStarterCapeBuffer());
                setStatusMessage('Reset to Founders Creeper & Cobalt Elytra starter design.');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-slate-400 hover:text-white transition cursor-pointer"
              title="Reset starter template"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Flat 64x32 Editor (Left) & Live Previews (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Flat 64x32 Editor Canvas (7 cols) */}
        <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Grid className="w-4 h-4 text-violet-400" />
                64×32 Cape &amp; Elytra Texture Canvas
              </h2>
              <p className="text-xs text-slate-400">
                {hoverInfo
                  ? `(${hoverInfo.x}, ${hoverInfo.y}) • ${hoverInfo.regionName} (${hoverInfo.hex})`
                  : 'Visible cape back is 10×16 (x=1..10, y=1..16). Right half maps to elytra wings.'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowGuides((g) => !g)}
                className={`rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                  showGuides
                    ? 'border-violet-400 bg-violet-600/25 text-violet-200'
                    : 'border-white/10 bg-white/5 text-slate-500'
                }`}
                title="Toggle region guide boundaries"
              >
                Guides
              </button>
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
                onClick={() => setAtlasZoom((z) => Math.max(8, z - 2))}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:text-white"
                title="Zoom out"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-xs text-slate-400 px-1">{atlasZoom}×</span>
              <button
                type="button"
                onClick={() => setAtlasZoom((z) => Math.min(18, z + 2))}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:text-white"
                title="Zoom in"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#090913] p-3 flex items-center justify-center overflow-auto max-h-[460px]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={() => {
                handlePointerUp();
                setHoverInfo(null);
              }}
              className="block rounded border border-white/10 cursor-crosshair touch-none"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>

          {statusMessage && (
            <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3.5 py-2 text-xs text-violet-200">
              {statusMessage}
            </div>
          )}

          {/* Region Legend Pill Guides */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-1">
            <div className="rounded-lg border border-violet-400/30 bg-violet-500/10 p-2">
              <span className="font-bold text-violet-300 block">Cape Back (10×16)</span>
              <span className="text-slate-400">Main visible drape panel</span>
            </div>
            <div className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 p-2">
              <span className="font-bold text-cyan-300 block">Cape Front (10×16)</span>
              <span className="text-slate-400">Inner torso lining</span>
            </div>
            <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-2">
              <span className="font-bold text-emerald-300 block">Elytra Outside (10×20)</span>
              <span className="text-slate-400">Upper wing in flight</span>
            </div>
          </div>
        </div>

        {/* Live Previews: Cape Back View & Elytra Spread (5 cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                Live Previews (Back &amp; Flight)
              </h2>
              <p className="text-xs text-slate-400">
                Inspect how your texture wraps onto a character back and spreads across elytra wings.
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPreviewTab('both')}
                className={`rounded-lg border px-2 py-0.5 text-xs transition cursor-pointer ${
                  previewTab === 'both' ? 'border-emerald-400 bg-emerald-500/25 text-white font-bold' : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                Both
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('cape')}
                className={`rounded-lg border px-2 py-0.5 text-xs transition cursor-pointer ${
                  previewTab === 'cape' ? 'border-emerald-400 bg-emerald-500/25 text-white font-bold' : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                Cape
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('elytra')}
                className={`rounded-lg border px-2 py-0.5 text-xs transition cursor-pointer ${
                  previewTab === 'elytra' ? 'border-emerald-400 bg-emerald-500/25 text-white font-bold' : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                Elytra
              </button>
            </div>
          </div>

          {/* Preview Canvases */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(previewTab === 'both' || previewTab === 'cape') && (
              <div className="rounded-xl border border-white/10 bg-[#090913] p-2 flex flex-col items-center justify-center">
                <canvas ref={capePreviewCanvasRef} className="rounded border border-white/10 max-w-full" />
              </div>
            )}
            {(previewTab === 'both' || previewTab === 'elytra') && (
              <div className="rounded-xl border border-white/10 bg-[#090913] p-2 flex flex-col items-center justify-center">
                <canvas ref={elytraPreviewCanvasRef} className="rounded border border-white/10 max-w-full" />
              </div>
            )}
          </div>

          {/* Action Downloads */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-950/40 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download 64×32 Cape PNG (Java &amp; Resource Packs)
            </button>

            <button
              type="button"
              onClick={handleDownloadMcPack}
              disabled={isExportingMcPack}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-600/20 hover:bg-emerald-600/30 py-2.5 text-xs font-bold text-emerald-200 transition cursor-pointer disabled:opacity-40"
            >
              <FileArchive className="w-4 h-4 text-emerald-400" />
              {isExportingMcPack ? 'Building .mcpack...' : 'Download Bedrock Skin Pack (.mcpack)'}
            </button>

            {/* Link to Skin Editor Companion */}
            <div className="pt-2 text-center">
              <a
                href="/tools/minecraft-skin-editor"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    if (onNavigate) onNavigate('/tools/minecraft-skin-editor');
                    else window.location.href = '/tools/minecraft-skin-editor';
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs text-violet-300 hover:text-white transition font-medium"
              >
                <span>Pair with the Minecraft Skin Editor to match your player outfit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
