/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eraser,
  FileArchive,
  FolderOpen,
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
  Search,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react';
import {
  CURATED_TEXTURES,
  MINECRAFT_VERSIONS,
  MinecraftVersionTarget,
  TextureItemDef,
  createDefaultTextureBuffer,
  createJavaResourcePackZip,
  exportTextureBufferToPngBlob,
  getPixelRgba,
  rgbaToHex,
  setPixelRgba,
} from '../../utils/minecraftTexturePackData';

type EditorToolId = 'pencil' | 'bucket' | 'eraser' | 'eyedropper';

const PALETTE_SWATCHES = [
  '#09090b', '#18181b', '#3f3f46', '#71717a', '#a1a1aa', '#f8fafc',
  '#ef4444', '#dc2626', '#b91c1c', '#f97316', '#ea580c', '#facc15',
  '#eab308', '#ca8a04', '#84cc16', '#22c55e', '#10b981', '#059669',
  '#06b6d4', '#0891b2', '#0284c7', '#2563eb', '#1d4ed8', '#1e3a8a',
  '#6366f1', '#8b5cf6', '#7c3aed', '#a855f7', '#d946ef', '#ec4899',
  '#78350f', '#451a03',
];

interface Props {
  onNavigate?: (path: string) => void;
}

export default function MinecraftTexturePackMaker({ onNavigate }: Props) {
  const [selectedVersion, setSelectedVersion] = useState<MinecraftVersionTarget>(MINECRAFT_VERSIONS[0]);
  const [packName, setPackName] = useState<string>('MyCustomPack');
  const [packDescription, setPackDescription] = useState<string>('Custom Minecraft Resource Pack');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [activeTextureId, setActiveTextureId] = useState<string>('diamond_sword');
  const [editedTextures, setEditedTextures] = useState<Map<string, Uint8ClampedArray>>(() => new Map());

  // Active texture editing canvas state
  const activeTexture = useMemo(() => {
    return CURATED_TEXTURES.find((t) => t.id === activeTextureId) || CURATED_TEXTURES[0];
  }, [activeTextureId]);

  const [activeBuffer, setActiveBuffer] = useState<Uint8ClampedArray>(() => {
    return createDefaultTextureBuffer(CURATED_TEXTURES[0]);
  });

  const [activeTool, setActiveTool] = useState<EditorToolId>('pencil');
  const [selectedColor, setSelectedColor] = useState<string>('#22d3ee');
  const [hexInput, setHexInput] = useState<string>('#22d3ee');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(18);
  const [history, setHistory] = useState<Uint8ClampedArray[]>([]);
  const [redoStack, setRedoStack] = useState<Uint8ClampedArray[]>([]);

  const [hoverInfo, setHoverInfo] = useState<{ x: number; y: number; hex: string } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isBuildingZip, setIsBuildingZip] = useState<boolean>(false);
  const [lastDownloadedZipFiles, setLastDownloadedZipFiles] = useState<string[] | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastCellRef = useRef<{ x: number; y: number } | null>(null);

  // Switch active texture
  useEffect(() => {
    const existing = editedTextures.get(activeTexture.id);
    if (existing) {
      setActiveBuffer(new Uint8ClampedArray(existing));
    } else {
      setActiveBuffer(createDefaultTextureBuffer(activeTexture));
    }
    setHistory([]);
    setRedoStack([]);
    setSelectedColor(activeTexture.primaryColor);
    setHexInput(activeTexture.primaryColor);
  }, [activeTexture, editedTextures]);

  const filteredTextures = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return CURATED_TEXTURES.filter((t) => {
      const matchCat = categoryFilter === 'all' || t.category === categoryFilter;
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.relPath.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [categoryFilter, searchQuery]);

  const pushHistory = useCallback((current: Uint8ClampedArray) => {
    setHistory((prev) => [...prev.slice(-30), new Uint8ClampedArray(current)]);
    setRedoStack([]);
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack((r) => [...r, new Uint8ClampedArray(activeBuffer)]);
    setHistory((h) => h.slice(0, -1));
    setActiveBuffer(prev);
    // update edited map
    setEditedTextures((prevMap) => {
      const next = new Map(prevMap);
      next.set(activeTexture.id, prev);
      return next;
    });
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory((h) => [...h, new Uint8ClampedArray(activeBuffer)]);
    setRedoStack((r) => r.slice(0, -1));
    setActiveBuffer(next);
    setEditedTextures((prevMap) => {
      const map = new Map(prevMap);
      map.set(activeTexture.id, next);
      return map;
    });
  };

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
      const w = activeTexture.width;
      const h = activeTexture.height;
      if (x < 0 || x >= w || y < 0 || y >= h) return;

      if (activeTool === 'eyedropper') {
        const [r, g, b, a] = getPixelRgba(activeBuffer, w, x, y);
        if (a > 0) {
          const hex = rgbaToHex(r, g, b);
          setSelectedColor(hex);
          setHexInput(hex);
          setActiveTool('pencil');
          setStatusMessage(`Sampled ${hex.toUpperCase()}`);
        }
        return;
      }

      if (activeTool === 'bucket') {
        if (!isInitial) return;
        pushHistory(activeBuffer);
        const next = new Uint8ClampedArray(activeBuffer);
        const targetPx = getPixelRgba(next, w, x, y);
        const fillRgba = parseSelectedRgba();
        if (
          targetPx[0] === fillRgba[0] &&
          targetPx[1] === fillRgba[1] &&
          targetPx[2] === fillRgba[2] &&
          targetPx[3] === fillRgba[3]
        ) {
          return;
        }

        const queue: Array<[number, number]> = [[x, y]];
        const visited = new Uint8Array(w * h);

        while (queue.length > 0) {
          const [cx, cy] = queue.pop()!;
          const pos = cy * w + cx;
          if (visited[pos]) continue;
          visited[pos] = 1;

          const px = getPixelRgba(next, w, cx, cy);
          if (
            px[0] === targetPx[0] &&
            px[1] === targetPx[1] &&
            px[2] === targetPx[2] &&
            px[3] === targetPx[3]
          ) {
            setPixelRgba(next, w, cx, cy, fillRgba);
            if (cx + 1 < w && !visited[cy * w + (cx + 1)]) queue.push([cx + 1, cy]);
            if (cx - 1 >= 0 && !visited[cy * w + (cx - 1)]) queue.push([cx - 1, cy]);
            if (cy + 1 < h && !visited[(cy + 1) * w + cx]) queue.push([cx, cy + 1]);
            if (cy - 1 >= 0 && !visited[(cy - 1) * w + cx]) queue.push([cx, cy - 1]);
          }
        }
        setActiveBuffer(next);
        setEditedTextures((m) => new Map(m).set(activeTexture.id, next));
        return;
      }

      // Pencil or Eraser
      const next = new Uint8ClampedArray(activeBuffer);
      const paintRgba: [number, number, number, number] =
        activeTool === 'eraser' ? [0, 0, 0, 0] : parseSelectedRgba();
      setPixelRgba(next, w, x, y, paintRgba);
      setActiveBuffer(next);
      setEditedTextures((m) => new Map(m).set(activeTexture.id, next));
    },
    [activeBuffer, activeTexture, activeTool, parseSelectedRgba, pushHistory]
  );

  // Render Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = activeTexture.width;
    const h = activeTexture.height;
    const scale = zoom;
    const outW = w * scale;
    const outH = h * scale;

    if (canvas.width !== outW) canvas.width = outW;
    if (canvas.height !== outH) canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Checkered background
    ctx.clearRect(0, 0, outW, outH);
    const check = Math.max(4, Math.floor(scale / 2));
    for (let y = 0; y < outH; y += check) {
      for (let x = 0; x < outW; x += check) {
        ctx.fillStyle = ((x / check + y / check) % 2 === 0) ? '#181829' : '#0e0e1b';
        ctx.fillRect(x, y, check, check);
      }
    }

    // Texture image
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (octx) {
      const dt = octx.createImageData(w, h);
      dt.data.set(activeBuffer);
      octx.putImageData(dt, 0, 0);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, outW, outH);
    }

    // Grid lines
    if (showGrid && scale >= 8) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x++) {
        ctx.beginPath();
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, outH);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(outW, y * scale + 0.5);
        ctx.stroke();
      }
    }
  }, [activeBuffer, activeTexture, showGrid, zoom]);

  // Pointer drawing handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = activeTexture.width;
    const h = activeTexture.height;
    const x = Math.max(0, Math.min(w - 1, Math.floor(((e.clientX - rect.left) / rect.width) * w)));
    const y = Math.max(0, Math.min(h - 1, Math.floor(((e.clientY - rect.top) / rect.height) * h)));

    pushHistory(activeBuffer);
    isDrawingRef.current = true;
    lastCellRef.current = { x, y };
    applyPixelAction(x, y, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = activeTexture.width;
    const h = activeTexture.height;
    const x = Math.max(0, Math.min(w - 1, Math.floor(((e.clientX - rect.left) / rect.width) * w)));
    const y = Math.max(0, Math.min(h - 1, Math.floor(((e.clientY - rect.top) / rect.height) * h)));

    const [r, g, b, a] = getPixelRgba(activeBuffer, w, x, y);
    setHoverInfo({
      x,
      y,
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

  // Replacement image uploader
  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        const w = activeTexture.width;
        const h = activeTexture.height;
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;

        pushHistory(activeBuffer);
        const next = new Uint8ClampedArray(data);
        setActiveBuffer(next);
        setEditedTextures((m) => new Map(m).set(activeTexture.id, next));
        setStatusMessage(`Loaded and resized "${file.name}" to ${w}×${h}px.`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  // Download single active PNG
  const handleDownloadActivePng = async () => {
    try {
      const blob = await exportTextureBufferToPngBlob(activeBuffer, activeTexture.width, activeTexture.height);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeTexture.relPath.split('/').pop() || `${activeTexture.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage(`Downloaded ${activeTexture.name} PNG (${activeTexture.width}×${activeTexture.height}).`);
    } catch {
      setStatusMessage('Error downloading PNG.');
    }
  };

  // Download entire Java Resource Pack .zip
  const handleDownloadResourcePackZip = async () => {
    if (editedTextures.size === 0) {
      setStatusMessage('Please customize at least 1 texture before exporting your resource pack.');
      return;
    }

    setIsBuildingZip(true);
    try {
      const { blob, fileList } = await createJavaResourcePackZip(
        editedTextures,
        selectedVersion,
        packDescription
      );
      setLastDownloadedZipFiles(fileList);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = packName.toLowerCase().replace(/[^a-z0-9_-]/g, '_') || 'custom_pack';
      a.download = `${safeName}-${selectedVersion.id}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage(`Exported ${safeName}.zip (${editedTextures.size} custom textures + pack.mcmeta).`);
    } catch (err) {
      console.error(err);
      setStatusMessage('Error compiling resource pack .zip.');
    } finally {
      setIsBuildingZip(false);
    }
  };

  const handleResetActiveTexture = () => {
    pushHistory(activeBuffer);
    const def = createDefaultTextureBuffer(activeTexture);
    setActiveBuffer(def);
    setEditedTextures((prev) => {
      const next = new Map(prev);
      next.delete(activeTexture.id);
      return next;
    });
    setStatusMessage(`Reset ${activeTexture.name} to default texture.`);
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Scope & Fallback Notice Banner */}
      <div className="rounded-2xl border border-violet-400/30 bg-gradient-to-r from-violet-950/60 via-[#16122d] to-indigo-950/50 p-4 sm:p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-violet-600/25 p-2.5 text-violet-300 border border-violet-400/30 shrink-0">
            <Archive className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              Curated Basics Library (~100 Most-Edited Textures)
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-400/30">
                Lightweight &amp; Fast
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              This tool provides a focused, curated collection of Minecraft’s most popular PvP weapons, diamond/netherite tools, armor sets, minerals, blocks, and HUD crosshairs. <strong>Unedited textures are never included in the download</strong>: Minecraft’s resource pack system automatically falls back to default textures for anything you leave untouched!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-1.5 font-mono text-xs font-bold text-violet-200">
            {editedTextures.size} / {CURATED_TEXTURES.length} Edited
          </span>
        </div>
      </div>

      {/* Target Version & Pack Configuration Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Target Version Selector */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Minecraft Version Target (Sets pack_format):
            </label>
            <select
              value={selectedVersion.id}
              onChange={(e) => {
                const found = MINECRAFT_VERSIONS.find((v) => v.id === e.target.value);
                if (found) setSelectedVersion(found);
              }}
              className="w-full rounded-xl border border-white/15 bg-[#0c0c19] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {MINECRAFT_VERSIONS.map((v) => (
                <option key={v.id} value={v.id} className="bg-[#141426] text-white">
                  {v.label} (pack_format {v.packFormat})
                </option>
              ))}
            </select>
          </div>

          {/* Pack Name */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pack Name (.zip filename):
            </label>
            <input
              type="text"
              value={packName}
              onChange={(e) => setPackName(e.target.value)}
              placeholder="MyCustomPack"
              className="w-full rounded-xl border border-white/15 bg-[#0c0c19] px-3 py-2 text-xs font-mono text-white placeholder-slate-500"
            />
          </div>

          {/* Export Resource Pack Button */}
          <div className="md:col-span-4 flex flex-col justify-end pt-5 md:pt-0">
            <button
              type="button"
              onClick={handleDownloadResourcePackZip}
              disabled={isBuildingZip || editedTextures.size === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 py-2.5 px-4 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 transition cursor-pointer disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{isBuildingZip ? 'Packaging .zip...' : `Export Pack .zip (${editedTextures.size} textures)`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Texture Editor & Catalogue Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Pixel Editor Canvas for Selected Texture (6 cols) */}
        <div className="xl:col-span-6 rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white">{activeTexture.name}</h2>
                <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-mono text-violet-300 border border-violet-400/30">
                  {activeTexture.width}×{activeTexture.height}px
                </span>
                {editedTextures.has(activeTexture.id) && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-400/30">
                    Customized
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                assets/minecraft/textures/{selectedVersion.useLegacyPaths && activeTexture.relPath.startsWith('item/') ? activeTexture.relPath.replace('item/', 'items/') : selectedVersion.useLegacyPaths && activeTexture.relPath.startsWith('block/') ? activeTexture.relPath.replace('block/', 'blocks/') : activeTexture.relPath}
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
                onClick={() => setZoom((z) => Math.max(10, z - 2))}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:text-white"
                title="Zoom out"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-xs text-slate-400 px-1">{zoom}×</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(26, z + 2))}
                className="rounded-lg border border-white/10 bg-white/5 p-1 text-slate-300 hover:text-white"
                title="Zoom in"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tools & Palette Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTool('pencil')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  activeTool === 'pencil' ? 'border-violet-400 bg-violet-600/30 text-white font-bold' : 'border-white/10 bg-[#0c0c19] text-slate-300'
                }`}
              >
                <Pencil className="w-3 h-3" />
                Pencil
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('bucket')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  activeTool === 'bucket' ? 'border-violet-400 bg-violet-600/30 text-white font-bold' : 'border-white/10 bg-[#0c0c19] text-slate-300'
                }`}
              >
                <PaintBucket className="w-3 h-3" />
                Fill
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('eraser')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  activeTool === 'eraser' ? 'border-violet-400 bg-violet-600/30 text-white font-bold' : 'border-white/10 bg-[#0c0c19] text-slate-300'
                }`}
              >
                <Eraser className="w-3 h-3" />
                Eraser
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('eyedropper')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  activeTool === 'eyedropper' ? 'border-violet-400 bg-violet-600/30 text-white font-bold' : 'border-white/10 bg-[#0c0c19] text-slate-300'
                }`}
              >
                <Pipette className="w-3 h-3" />
                Picker
              </button>

              <button
                type="button"
                disabled={history.length === 0}
                onClick={handleUndo}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer ml-1"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={redoStack.length === 0}
                onClick={handleRedo}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Replacement Upload Button */}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageUpload(f);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-xs text-slate-300 hover:text-white transition cursor-pointer"
              >
                <Upload className="w-3 h-3 text-violet-400" />
                Upload Image
              </button>
              <button
                type="button"
                onClick={handleResetActiveTexture}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-400 hover:text-white transition cursor-pointer"
                title="Reset to default texture"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Color Palette Row */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {PALETTE_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  setSelectedColor(hex);
                  setHexInput(hex);
                  if (activeTool === 'eraser') setActiveTool('pencil');
                }}
                className={`w-4 h-4 rounded border transition cursor-pointer ${
                  selectedColor.toLowerCase() === hex.toLowerCase()
                    ? 'border-white scale-125 ring-2 ring-violet-400'
                    : 'border-white/20 hover:scale-110'
                }`}
                style={{ backgroundColor: hex }}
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
              className="w-5 h-5 rounded cursor-pointer border border-white/20 bg-transparent p-0 ml-1"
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
              className="w-16 rounded border border-white/10 bg-[#0c0c19] px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-200"
            />
          </div>

          {/* Canvas Box */}
          <div className="rounded-xl border border-white/10 bg-[#090913] p-3 flex items-center justify-center overflow-auto max-h-[380px]">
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

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-1">
            <span>
              {hoverInfo ? `Pixel (${hoverInfo.x}, ${hoverInfo.y}) • ${hoverInfo.hex}` : `Click or drag to paint pixels at native ${activeTexture.width}×${activeTexture.height} resolution.`}
            </span>
            <button
              type="button"
              onClick={handleDownloadActivePng}
              className="inline-flex items-center gap-1 text-violet-300 hover:text-white font-medium"
            >
              <Download className="w-3 h-3" />
              Download PNG
            </button>
          </div>

          {statusMessage && (
            <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3.5 py-2 text-xs text-violet-200">
              {statusMessage}
            </div>
          )}
        </div>

        {/* Right: Curated Texture Search & Library Grid (6 cols) */}
        <div className="xl:col-span-6 rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
          {/* Search & Filters */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Select Texture to Edit ({filteredTextures.length})
              </h2>
              <span className="text-xs text-slate-400 font-mono">
                {CURATED_TEXTURES.length} curated basics
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sword, pickaxe, grass, diamond, crosshair, heart..."
                className="w-full rounded-xl border border-white/15 bg-[#0c0c19] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'weapons', label: 'Weapons (12)' },
                { id: 'tools', label: 'Tools (16)' },
                { id: 'armor', label: 'Armor (12)' },
                { id: 'items', label: 'Items (20)' },
                { id: 'blocks', label: 'Blocks (28)' },
                { id: 'gui', label: 'GUI & HUD (8)' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryFilter(c.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    categoryFilter === c.id
                      ? 'border-cyan-400 bg-cyan-600/25 text-white font-bold ring-1 ring-cyan-400'
                      : 'border-white/10 bg-[#0c0c19] text-slate-400 hover:text-white'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Texture Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredTextures.map((tex) => {
              const isSelected = tex.id === activeTexture.id;
              const isEdited = editedTextures.has(tex.id);

              return (
                <button
                  key={tex.id}
                  type="button"
                  onClick={() => setActiveTextureId(tex.id)}
                  className={`rounded-xl border p-2.5 text-left transition flex items-center gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'border-violet-400 bg-violet-600/20 text-white ring-1 ring-violet-400'
                      : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/20 hover:bg-white/[0.03]'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg border border-white/20 shrink-0 flex items-center justify-center relative overflow-hidden"
                    style={{ backgroundColor: tex.primaryColor }}
                  >
                    <div
                      className="w-4 h-4 rounded-sm"
                      style={{ backgroundColor: tex.secondaryColor }}
                    />
                    {isEdited && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border border-[#141426]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate text-white">{tex.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono truncate">{tex.relPath}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Last Downloaded Zip Contents Inspect Box */}
          {lastDownloadedZipFiles && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 space-y-2 text-xs">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Pack .zip Successfully Built:
              </div>
              <ul className="list-disc list-inside text-slate-300 font-mono text-[11px] space-y-0.5">
                {lastDownloadedZipFiles.map((file) => (
                  <li key={file} className="truncate">{file}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Guide & Skin Editor Link */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-1.5 text-xs text-slate-300">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-violet-400" />
              How to Install in Minecraft:
            </div>
            <ol className="list-decimal list-inside space-y-0.5 text-slate-400 pl-1 text-[11px]">
              <li>Click <strong>Export Pack .zip</strong> above.</li>
              <li>In Minecraft: Options → <strong>Resource Packs</strong> → <strong>Open Pack Folder</strong>.</li>
              <li>Drop the downloaded .zip file directly into the folder.</li>
              <li>Move the pack to the right column in Minecraft and click <strong>Done</strong>!</li>
            </ol>
            <div className="pt-1 border-t border-white/10">
              <a
                href="/tools/minecraft-skin-editor"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    if (onNavigate) onNavigate('/tools/minecraft-skin-editor');
                    else window.location.href = '/tools/minecraft-skin-editor';
                  }
                }}
                className="text-violet-300 hover:text-white transition inline-flex items-center gap-1 font-medium"
              >
                <span>Looking to edit player skins instead? Visit the Minecraft Skin Editor</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
