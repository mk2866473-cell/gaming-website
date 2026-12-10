/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  Eye,
  EyeOff,
  Grid,
  PaintBucket,
  Pencil,
  Pipette,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  BODY_PART_OPTIONS,
  DEFAULT_SKIN_PALETTE,
  SkinBodyPartId,
  SkinLayerType,
  SkinModelType,
  convertLegacy64x32To64x64,
  createStarterSkinBuffer,
  exportSkinBufferToPngBlob,
  findSkinCellAt,
  getPixelRgba,
  getSkinRegions,
  rgbaToHex,
  setPixelRgba,
} from '../../utils/minecraftSkinUv';
import MinecraftSkinPreview3D from './MinecraftSkinPreview3D';

type EditorToolId = 'pencil' | 'bucket' | 'eraser' | 'eyedropper';

export default function MinecraftSkinEditor() {
  const [model, setModel] = useState<SkinModelType>('classic');
  const [activeLayer, setActiveLayer] = useState<'all' | SkinLayerType>('all');
  const [showBase, setShowBase] = useState<boolean>(true);
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [focusPart, setFocusPart] = useState<'all' | SkinBodyPartId>('all');
  const [activeTool, setActiveTool] = useState<EditorToolId>('pencil');
  const [selectedColor, setSelectedColor] = useState<string>('#8b5cf6');
  const [hexDraft, setHexDraft] = useState<string>('#8b5cf6');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showRegionLabels, setShowRegionLabels] = useState<boolean>(true);

  const [pixels, setPixels] = useState<Uint8ClampedArray>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('gth_skin_buffer');
        if (stored) {
          sessionStorage.removeItem('gth_skin_buffer');
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length === 64 * 64 * 4) {
            return new Uint8ClampedArray(parsed);
          }
        }
      } catch {
        // fallback
      }
    }
    return createStarterSkinBuffer('classic');
  });
  const [version, setVersion] = useState<number>(1);
  const [history, setHistory] = useState<Uint8ClampedArray[]>([]);
  const [redoStack, setRedoStack] = useState<Uint8ClampedArray[]>([]);

  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    partName: string;
    faceLabel: string;
    layer: SkinLayerType | null;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'info' | 'error'; text: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const strokeStartedRef = useRef<boolean>(false);
  const lastCellRef = useRef<{ x: number; y: number } | null>(null);

  const regions = useMemo(() => getSkinRegions(model), [model]);

  const viewBounds = useMemo(() => {
    if (focusPart === 'all') {
      return { x: 0, y: 0, w: 64, h: 64 };
    }
    const matching = regions.filter((r) => r.id === focusPart);
    if (matching.length === 0) return { x: 0, y: 0, w: 64, h: 64 };
    const minX = Math.min(...matching.map((r) => r.bounds.x));
    const minY = Math.min(...matching.map((r) => r.bounds.y));
    const maxX = Math.max(...matching.map((r) => r.bounds.x + r.bounds.w));
    const maxY = Math.max(...matching.map((r) => r.bounds.y + r.bounds.h));
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }, [focusPart, regions]);

  const pixelScale = useMemo(() => {
    if (focusPart === 'all') return 8;
    return Math.max(8, Math.min(18, Math.floor(480 / Math.max(viewBounds.w, viewBounds.h))));
  }, [focusPart, viewBounds.h, viewBounds.w]);

  const pushHistorySnapshot = useCallback((snapshot: Uint8ClampedArray) => {
    setHistory((prev) => [...prev.slice(-39), new Uint8ClampedArray(snapshot)]);
    setRedoStack([]);
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack((prev) => [...prev, new Uint8ClampedArray(pixels)]);
    setHistory((prev) => prev.slice(0, -1));
    setPixels(previous);
    setVersion((v) => v + 1);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory((prev) => [...prev, new Uint8ClampedArray(pixels)]);
    setRedoStack((prev) => prev.slice(0, -1));
    setPixels(next);
    setVersion((v) => v + 1);
  };

  const canPaintCell = useCallback(
    (x: number, y: number): boolean => {
      const hit = findSkinCellAt(x, y, model);
      if (focusPart !== 'all') {
        if (!hit || hit.part.id !== focusPart) return false;
      }
      if (activeLayer === 'all') return true;
      if (!hit) return false;
      return hit.part.layer === activeLayer;
    },
    [activeLayer, focusPart, model]
  );

  const parseColorTuple = useCallback((hex: string): [number, number, number, number] => {
    const clean = hex.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    return [
      parseInt(full.slice(0, 2), 16) || 0,
      parseInt(full.slice(2, 4), 16) || 0,
      parseInt(full.slice(4, 6), 16) || 0,
      255,
    ];
  }, []);

  const applyActionAt = useCallback(
    (x: number, y: number, isInitialClick: boolean) => {
      if (x < 0 || x >= 64 || y < 0 || y >= 64) return;

      if (activeTool === 'eyedropper') {
        const [r, g, b, a] = getPixelRgba(pixels, x, y);
        if (a > 0) {
          const picked = rgbaToHex(r, g, b);
          setSelectedColor(picked);
          setHexDraft(picked);
          setActiveTool('pencil');
          setStatusMessage({ type: 'info', text: `Picked ${picked.toUpperCase()} from (${x}, ${y})` });
        }
        return;
      }

      if (!canPaintCell(x, y)) return;

      if (activeTool === 'bucket') {
        if (!isInitialClick) return;
        const hit = findSkinCellAt(x, y, model);
        const minX = hit ? hit.face.x : 0;
        const minY = hit ? hit.face.y : 0;
        const maxX = hit ? hit.face.x + hit.face.w - 1 : 63;
        const maxY = hit ? hit.face.y + hit.face.h - 1 : 63;

        const target = getPixelRgba(pixels, x, y);
        const replacement = parseColorTuple(selectedColor);
        if (
          target[0] === replacement[0] &&
          target[1] === replacement[1] &&
          target[2] === replacement[2] &&
          target[3] === replacement[3]
        ) {
          return;
        }

        pushHistorySnapshot(pixels);
        const next = new Uint8ClampedArray(pixels);
        const stack: Array<[number, number]> = [[x, y]];
        const visited = new Set<number>();

        while (stack.length > 0) {
          const [cx, cy] = stack.pop()!;
          const key = cy * 64 + cx;
          if (visited.has(key)) continue;
          visited.add(key);
          if (cx < minX || cx > maxX || cy < minY || cy > maxY) continue;
          const cur = getPixelRgba(next, cx, cy);
          if (cur[0] !== target[0] || cur[1] !== target[1] || cur[2] !== target[2] || cur[3] !== target[3]) {
            continue;
          }
          setPixelRgba(next, cx, cy, replacement);
          stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
        }

        setPixels(next);
        setVersion((v) => v + 1);
        return;
      }

      // Pencil or Eraser
      const replacement: [number, number, number, number] =
        activeTool === 'eraser' ? [0, 0, 0, 0] : parseColorTuple(selectedColor);

      if (!strokeStartedRef.current) {
        pushHistorySnapshot(pixels);
        strokeStartedRef.current = true;
      }

      const next = new Uint8ClampedArray(pixels);
      const prev = lastCellRef.current;
      if (prev && !isInitialClick) {
        // Bresenham line interpolation so fast pointer strokes never skip pixels
        let x0 = prev.x;
        let y0 = prev.y;
        const dx = Math.abs(x - x0);
        const dy = Math.abs(y - y0);
        const sx = x0 < x ? 1 : -1;
        const sy = y0 < y ? 1 : -1;
        let err = dx - dy;
        while (true) {
          if (canPaintCell(x0, y0)) {
            setPixelRgba(next, x0, y0, replacement);
          }
          if (x0 === x && y0 === y) break;
          const e2 = 2 * err;
          if (e2 > -dy) {
            err -= dy;
            x0 += sx;
          }
          if (e2 < dx) {
            err += dx;
            y0 += sy;
          }
        }
      } else {
        setPixelRgba(next, x, y, replacement);
      }

      lastCellRef.current = { x, y };
      setPixels(next);
      setVersion((v) => v + 1);
    },
    [activeTool, canPaintCell, model, parseColorTuple, pixels, pushHistorySnapshot, selectedColor]
  );

  // Redraw 2D UV Canvas whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasW = viewBounds.w * pixelScale;
    const canvasH = viewBounds.h * pixelScale;
    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }

    ctx.clearRect(0, 0, canvasW, canvasH);

    // 1. Checkerboard transparency backdrop
    const half = pixelScale / 2;
    for (let y = 0; y < viewBounds.h; y++) {
      for (let x = 0; x < viewBounds.w; x++) {
        const ax = viewBounds.x + x;
        const ay = viewBounds.y + y;
        const hit = findSkinCellAt(ax, ay, model);
        const inLayer =
          !hit ||
          activeLayer === 'all' ||
          hit.part.layer === activeLayer;

        const px = x * pixelScale;
        const py = y * pixelScale;

        for (let cy = 0; cy < 2; cy++) {
          for (let cx = 0; cx < 2; cx++) {
            const even = (cx + cy) % 2 === 0;
            ctx.fillStyle = inLayer
              ? even
                ? '#151b30'
                : '#1c243f'
              : even
              ? '#0b0f1c'
              : '#0e1324';
            ctx.fillRect(px + cx * half, py + cy * half, half, half);
          }
        }

        const [r, g, b, a] = getPixelRgba(pixels, ax, ay);
        if (a > 0) {
          const isBaseHidden = hit?.part.layer === 'base' && !showBase;
          const isOverlayHidden = hit?.part.layer === 'overlay' && !showOverlay;
          if (!isBaseHidden && !isOverlayHidden) {
            ctx.fillStyle = `rgba(${r},${g},${b},${(a / 255) * (inLayer ? 1 : 0.35)})`;
            ctx.fillRect(px, py, pixelScale, pixelScale);
          }
        }
      }
    }

    // 2. Pixel Grid
    if (showGrid) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= viewBounds.w; x++) {
        const px = x * pixelScale + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, canvasH);
      }
      for (let y = 0; y <= viewBounds.h; y++) {
        const py = y * pixelScale + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(canvasW, py);
      }
      ctx.stroke();
    }

    // 3. Body-part region outlines & labels
    if (showRegionLabels) {
      for (const part of regions) {
        if (focusPart !== 'all' && part.id !== focusPart) continue;
        const isDimmed = activeLayer !== 'all' && part.layer !== activeLayer;

        ctx.save();
        ctx.strokeStyle = part.strokeHex;
        ctx.globalAlpha = isDimmed ? 0.25 : 0.78;
        ctx.lineWidth = 1.2;

        for (const face of part.faces) {
          const rx = (face.x - viewBounds.x) * pixelScale;
          const ry = (face.y - viewBounds.y) * pixelScale;
          const rw = face.w * pixelScale;
          const rh = face.h * pixelScale;
          ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);

          if (focusPart !== 'all') {
            ctx.fillStyle = 'rgba(7, 11, 25, 0.78)';
            ctx.fillRect(rx + 2, ry + 2, Math.min(rw - 4, 42), 12);
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(face.label, rx + 4, ry + 11);
          }
        }

        // Region title badge inside bounding box corner
        if (focusPart === 'all') {
          const bx = (part.bounds.x - viewBounds.x) * pixelScale;
          const by = (part.bounds.y - viewBounds.y) * pixelScale;
          const label = part.shortLabel;
          ctx.font = 'bold 9px sans-serif';
          const textW = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(7, 11, 25, 0.85)';
          ctx.fillRect(bx + 2, by + 2, textW + 8, 13);
          ctx.fillStyle = part.strokeHex;
          ctx.fillText(label, bx + 6, by + 11.5);
        }
        ctx.restore();
      }
    }

    // 4. Hovered cell highlight
    if (hoverInfo) {
      const hx = (hoverInfo.x - viewBounds.x) * pixelScale;
      const hy = (hoverInfo.y - viewBounds.y) * pixelScale;
      if (hx >= 0 && hy >= 0 && hx < canvasW && hy < canvasH) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hx + 0.5, hy + 0.5, pixelScale - 1, pixelScale - 1);
      }
    }
  }, [
    activeLayer,
    focusPart,
    hoverInfo,
    model,
    pixelScale,
    pixels,
    regions,
    showBase,
    showGrid,
    showOverlay,
    showRegionLabels,
    version,
    viewBounds,
  ]);

  const getCellFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = viewBounds.w / rect.width;
    const scaleY = viewBounds.h / rect.height;
    const x = Math.floor((e.clientX - rect.left) * scaleX) + viewBounds.x;
    const y = Math.floor((e.clientY - rect.top) * scaleY) + viewBounds.y;
    if (x < 0 || x >= 64 || y < 0 || y >= 64) return null;
    return { x, y };
  };

  const updateHover = (x: number, y: number) => {
    const hit = findSkinCellAt(x, y, model);
    setHoverInfo({
      x,
      y,
      partName: hit ? hit.part.name : 'Unused Margin',
      faceLabel: hit ? hit.face.label : '-',
      layer: hit ? hit.part.layer : null,
    });
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const cell = getCellFromPointer(e);
    if (!cell) return;
    isDrawingRef.current = true;
    strokeStartedRef.current = false;
    lastCellRef.current = cell;
    updateHover(cell.x, cell.y);
    applyActionAt(cell.x, cell.y, true);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = getCellFromPointer(e);
    if (!cell) {
      setHoverInfo(null);
      return;
    }
    updateHover(cell.x, cell.y);
    if (isDrawingRef.current && (activeTool === 'pencil' || activeTool === 'eraser')) {
      applyActionAt(cell.x, cell.y, false);
    }
  };

  const handleCanvasPointerUp = () => {
    isDrawingRef.current = false;
    strokeStartedRef.current = false;
    lastCellRef.current = null;
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        if (img.width === 64 && img.height === 64) {
          const off = document.createElement('canvas');
          off.width = 64;
          off.height = 64;
          const octx = off.getContext('2d');
          if (!octx) return;
          octx.drawImage(img, 0, 0);
          const data = octx.getImageData(0, 0, 64, 64).data;
          pushHistorySnapshot(pixels);
          setPixels(new Uint8ClampedArray(data));
          setVersion((v) => v + 1);
          setStatusMessage({
            type: 'info',
            text: `Loaded modern 64×64 skin "${file.name}" locally in your browser.`,
          });
        } else if (img.width === 64 && img.height === 32) {
          const off = document.createElement('canvas');
          off.width = 64;
          off.height = 32;
          const octx = off.getContext('2d');
          if (!octx) return;
          octx.drawImage(img, 0, 0);
          const legacyData = octx.getImageData(0, 0, 64, 32).data;
          const converted = convertLegacy64x32To64x64(new Uint8ClampedArray(legacyData));
          pushHistorySnapshot(pixels);
          setPixels(converted);
          setVersion((v) => v + 1);
          setStatusMessage({
            type: 'info',
            text: `Imported legacy 64×32 skin "${file.name}" and auto-converted it to the modern 64×64 layout.`,
          });
        } else {
          setStatusMessage({
            type: 'error',
            text: `Invalid skin size (${img.width}×${img.height}). Minecraft skins must be 64×64 PNG (or legacy 64×32 PNG).`,
          });
        }
      };
      img.onerror = () => {
        setStatusMessage({
          type: 'error',
          text: 'Could not read image file. Please select a valid PNG Minecraft skin.',
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPng = async () => {
    try {
      const blob = await exportSkinBufferToPngBlob(pixels);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `minecraft-skin-${model}-64x64.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage({
        type: 'info',
        text: `Downloaded 64×64 PNG skin (${model === 'classic' ? 'Classic 4px' : 'Slim 3px'}).`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'PNG export failed in this browser context.',
      });
    }
  };

  const handleResetStarter = () => {
    pushHistorySnapshot(pixels);
    setPixels(createStarterSkinBuffer(model));
    setVersion((v) => v + 1);
    setStatusMessage({ type: 'info', text: 'Reset canvas to the starter template skin.' });
  };

  const handleClearCanvas = () => {
    pushHistorySnapshot(pixels);
    setPixels(new Uint8ClampedArray(64 * 64 * 4));
    setVersion((v) => v + 1);
    setStatusMessage({ type: 'info', text: 'Cleared canvas to blank 64×64 transparent PNG.' });
  };

  const handleHexInputChange = (val: string) => {
    setHexDraft(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val.trim())) {
      setSelectedColor(val.trim().toLowerCase());
    }
  };

  const tools: Array<{ id: EditorToolId; label: string; icon: React.ReactNode }> = [
    { id: 'pencil', label: 'Pencil', icon: <Pencil className="w-4 h-4" /> },
    { id: 'bucket', label: 'Fill', icon: <PaintBucket className="w-4 h-4" /> },
    { id: 'eraser', label: 'Eraser', icon: <Eraser className="w-4 h-4" /> },
    { id: 'eyedropper', label: 'Picker', icon: <Pipette className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action & Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-2">
          {/* Model Switch: Classic 4px vs Slim 3px */}
          <div className="flex items-center p-1 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setModel('classic')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                model === 'classic'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Classic (4px arms)
            </button>
            <button
              type="button"
              onClick={() => setModel('slim')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                model === 'slim'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-white'
              }`}
            >
              Slim (3px arms)
            </button>
          </div>

          {/* Layer Visibility Toggles */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowBase((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showBase
                  ? 'bg-[var(--surface-raised)] border-[var(--primary)]/50 text-white'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)]'
              }`}
            >
              {showBase ? <Eye className="w-3.5 h-3.5 text-violet-400" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Base</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOverlay((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showOverlay
                  ? 'bg-[var(--surface-raised)] border-[var(--primary)]/50 text-white'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--muted)]'
              }`}
            >
              {showOverlay ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Overlay / Hat</span>
            </button>
          </div>
        </div>

        {/* Import & Download Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/*"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Upload Minecraft skin PNG"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] border border-[var(--border)] hover:border-[var(--primary)]/50 text-xs font-semibold text-[var(--text-soft)] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Import PNG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-4 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download 64×64 PNG</span>
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            statusMessage.type === 'error'
              ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
              : 'bg-[var(--bg)] border-[var(--primary)]/40 text-[var(--text-soft)]'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-[11px] font-semibold text-[var(--muted)] hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Workspace: 2D UV Canvas Editor + Live 3D Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 2D Editor & Controls */}
        <div className="lg:col-span-7 space-y-4">
          {/* Paint Tools & Undo/Redo Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--bg)] border border-[var(--border)] rounded-xl p-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {tools.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTool(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeTool === t.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--surface)] text-[var(--text-soft)] hover:text-white border border-[var(--border)]'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                aria-label="Undo"
                className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                aria-label="Redo"
                className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                  showGrid
                    ? 'bg-[var(--surface-raised)] border-[var(--primary)]/50 text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRegionLabels((l) => !l)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  showRegionLabels
                    ? 'bg-[var(--surface-raised)] border-[var(--primary)]/50 text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
                }`}
              >
                Labels
              </button>
            </div>
          </div>

          {/* Layer Focus & Body Part Region Selector */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[var(--text-soft)]">Active Layer Edit Target</span>
              <div className="flex items-center p-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                {(['all', 'base', 'overlay'] as const).map((layerOpt) => (
                  <button
                    key={layerOpt}
                    type="button"
                    onClick={() => setActiveLayer(layerOpt)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      activeLayer === layerOpt
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--muted)] hover:text-white'
                    }`}
                  >
                    {layerOpt === 'all' ? 'All Layers' : layerOpt === 'base' ? 'Base Only' : 'Overlay Only'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BODY_PART_OPTIONS.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setFocusPart(part.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    focusPart === part.id
                      ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-violet-200'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:text-white'
                  }`}
                >
                  {part.label}
                </button>
              ))}
            </div>
          </div>

          {/* Flat 64x64 UV Canvas */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted)]">
              <span>
                {hoverInfo ? (
                  <>
                    <strong className="text-white">{hoverInfo.partName}</strong> · {hoverInfo.faceLabel} · ({hoverInfo.x}, {hoverInfo.y})
                  </>
                ) : (
                  'Hover or paint directly on any body-part UV region'
                )}
              </span>
              <span>{viewBounds.w}×{viewBounds.h} px</span>
            </div>

            <div className="w-full overflow-hidden rounded-lg border border-[var(--border)] bg-[#090d1a] flex items-center justify-center p-2">
              <canvas
                ref={canvasRef}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                onPointerLeave={() => setHoverInfo(null)}
                aria-label="Minecraft 64x64 skin UV pixel editor canvas"
                className="max-w-full h-auto cursor-crosshair touch-none [image-rendering:pixelated]"
              />
            </div>

            {/* Region Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[var(--muted)]">
              <span>64×64 Modern UV Layout · Click a body part above to zoom into its Base + Overlay faces</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetStarter}
                  className="inline-flex items-center gap-1 text-[var(--text-soft)] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Template</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          </div>

          {/* Color Palette & Custom Color Picker */}
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <label className="text-xs font-semibold text-[var(--text-soft)]" htmlFor="skin-custom-color">
                  Brush Color
                </label>
                <input
                  id="skin-custom-color"
                  type="color"
                  value={selectedColor}
                  onChange={(e) => {
                    setSelectedColor(e.target.value);
                    setHexDraft(e.target.value);
                  }}
                  className="w-8 h-8 rounded border border-[var(--border)] bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  aria-label="Hex color code"
                  value={hexDraft}
                  onChange={(e) => handleHexInputChange(e.target.value)}
                  maxLength={7}
                  className="w-24 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-white focus:outline-none focus:border-[var(--primary)]"
                />
              </div>
              <span className="text-[11px] text-[var(--muted)]">
                100% browser-local — uploaded files never leave your device
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DEFAULT_SKIN_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select color ${hex}`}
                  onClick={() => {
                    setSelectedColor(hex);
                    setHexDraft(hex);
                    if (activeTool === 'eraser' || activeTool === 'eyedropper') {
                      setActiveTool('pencil');
                    }
                  }}
                  style={{ backgroundColor: hex }}
                  className={`w-6 h-6 rounded-md border transition-transform cursor-pointer ${
                    selectedColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-white scale-110 ring-2 ring-[var(--primary)]'
                      : 'border-white/20 hover:scale-105'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live 3D WebGL Player Model Preview */}
        <div className="lg:col-span-5 space-y-4">
          <MinecraftSkinPreview3D
            pixels={pixels}
            model={model}
            showBase={showBase}
            showOverlay={showOverlay}
            version={version}
          />

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2 text-xs text-[var(--muted)] leading-relaxed">
            <h4 className="font-bold text-white text-xs">Quick Skin Tips</h4>
            <p>
              Use <strong className="text-[var(--text-soft)]">Overlay / Hat</strong> regions to paint depth like hair strands, glasses, jackets, and sleeves above the base skin.
            </p>
            <p>
              Switch between <strong className="text-[var(--text-soft)]">Classic (4px arms)</strong> and <strong className="text-[var(--text-soft)]">Slim (3px arms)</strong> at any time—the 3D preview updates live so you can verify arm alignment before exporting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
