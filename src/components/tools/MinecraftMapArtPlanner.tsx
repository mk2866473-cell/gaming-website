/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Grid,
  Info,
  Layers,
  RotateCcw,
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MapArtConversionResult,
  MapArtMode,
  MINECRAFT_MAP_COLORS,
  ShadeLevel,
  convertImageDataToMapGrid,
  createSampleSourceCanvas,
} from '../../utils/minecraftMapColors';

const MAP_TILE_SIZE = 128;

const SIZE_PRESETS: Array<{ label: string; w: number; h: number }> = [
  { label: '1×1 (128×128)', w: 1, h: 1 },
  { label: '2×1 (256×128)', w: 2, h: 1 },
  { label: '2×2 (256×256)', w: 2, h: 2 },
  { label: '3×3 (384×384)', w: 3, h: 3 },
  { label: '4×4 (512×512)', w: 4, h: 4 },
];

const ZOOM_OPTIONS = [1, 2, 3, 4, 6, 8];

function formatStacksLabel(stacks: number, remainder: number): string {
  if (stacks === 0) return `${remainder} blocks`;
  if (remainder === 0) return `${stacks} × 64`;
  return `${stacks} × 64 + ${remainder}`;
}

function getShadeLabel(shade: ShadeLevel): string {
  if (shade === 'high') return 'Bright (+1 higher than north block)';
  if (shade === 'low') return 'Dark (−1 lower than north block)';
  return 'Mid / Flat (same height as north block)';
}

export default function MinecraftMapArtPlanner() {
  const [mapsW, setMapsW] = useState<number>(1);
  const [mapsH, setMapsH] = useState<number>(1);
  const [mode, setMode] = useState<MapArtMode>('flat');
  const [useDithering, setUseDithering] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(3);
  const [showMapBorders, setShowMapBorders] = useState<boolean>(true);
  const [showChunkGrid, setShowChunkGrid] = useState<boolean>(false);

  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(() =>
    typeof document !== 'undefined' ? createSampleSourceCanvas() : null
  );
  const [sourceFileName, setSourceFileName] = useState<string>('Sample Sunset Landscape');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [hoverCell, setHoverCell] = useState<{
    x: number;
    y: number;
    blockName: string;
    mapColorName: string;
    shade: ShadeLevel;
    hex: string;
  } | null>(null);

  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const gridWidth = mapsW * MAP_TILE_SIZE;
  const gridHeight = mapsH * MAP_TILE_SIZE;

  const conversionResult: MapArtConversionResult | null = useMemo(() => {
    if (!sourceCanvas || typeof document === 'undefined') return null;
    const sample = document.createElement('canvas');
    sample.width = gridWidth;
    sample.height = gridHeight;
    const sctx = sample.getContext('2d');
    if (!sctx) return null;

    // White base fill in case of transparent PNG edges, then cover/fit aspect
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, gridWidth, gridHeight);
    sctx.drawImage(sourceCanvas, 0, 0, gridWidth, gridHeight);

    const imgData = sctx.getImageData(0, 0, gridWidth, gridHeight);
    return convertImageDataToMapGrid(imgData, mode, useDithering);
  }, [gridHeight, gridWidth, mode, sourceCanvas, useDithering]);

  // Paint quantized block grid onto zoomable preview canvas
  useEffect(() => {
    const canvas = displayCanvasRef.current;
    if (!canvas || !conversionResult) return;

    const scale = zoom;
    const outW = conversionResult.width * scale;
    const outH = conversionResult.height * scale;
    if (canvas.width !== outW) canvas.width = outW;
    if (canvas.height !== outH) canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw raw pixel grid to offscreen 1:1 canvas then nearest-neighbor scale
    const raw = document.createElement('canvas');
    raw.width = conversionResult.width;
    raw.height = conversionResult.height;
    const rctx = raw.getContext('2d');
    if (!rctx) return;
    const outImg = rctx.createImageData(conversionResult.width, conversionResult.height);
    outImg.data.set(conversionResult.renderedRgba);
    rctx.putImageData(outImg, 0, 0);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(raw, 0, 0, outW, outH);

    // Optional pixel outline at higher zoom (>= 6)
    if (scale >= 6) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= conversionResult.width; x++) {
        ctx.beginPath();
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, outH);
        ctx.stroke();
      }
      for (let y = 0; y <= conversionResult.height; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(outW, y * scale + 0.5);
        ctx.stroke();
      }
    }

    // Optional 16x16 chunk lines
    if (showChunkGrid) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1;
      for (let x = 16; x < conversionResult.width; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, outH);
        ctx.stroke();
      }
      for (let y = 16; y < conversionResult.height; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(outW, y * scale + 0.5);
        ctx.stroke();
      }
    }

    // Optional 128x128 map tile boundaries
    if (showMapBorders && (mapsW > 1 || mapsH > 1)) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
      ctx.lineWidth = 2;
      for (let mx = 1; mx < mapsW; mx++) {
        const px = mx * MAP_TILE_SIZE * scale;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, outH);
        ctx.stroke();
      }
      for (let my = 1; my < mapsH; my++) {
        const py = my * MAP_TILE_SIZE * scale;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(outW, py);
        ctx.stroke();
      }
    }
  }, [conversionResult, mapsH, mapsW, showChunkGrid, showMapBorders, zoom]);

  const loadUploadedFile = useCallback((file: File) => {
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
        setStatusMessage(`Loaded "${file.name}" (${img.width}×${img.height} px) locally in your browser.`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadUploadedFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      loadUploadedFile(file);
    }
  };

  const handleResetSample = () => {
    setSourceCanvas(createSampleSourceCanvas());
    setSourceFileName('Sample Sunset Landscape');
    setStatusMessage('Restored built-in sample artwork.');
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas || !conversionResult) return;
    const rect = canvas.getBoundingClientRect();
    const bx = Math.max(0, Math.min(conversionResult.width - 1, Math.floor(((e.clientX - rect.left) / rect.width) * conversionResult.width)));
    const by = Math.max(0, Math.min(conversionResult.height - 1, Math.floor(((e.clientY - rect.top) / rect.height) * conversionResult.height)));
    const palIdx = conversionResult.gridIndices[by * conversionResult.width + bx];
    const entry = conversionResult.palette[palIdx];
    if (!entry) return;
    setHoverCell({
      x: bx,
      y: by,
      blockName: entry.blockName,
      mapColorName: entry.mapColorName,
      shade: entry.shade,
      hex: entry.hex,
    });
  };

  // Export PNG Guide containing quantized map grid + rendered materials breakdown
  const handleDownloadPngGuide = () => {
    if (!conversionResult) return;

    const pad = 28;
    const gridScale = Math.max(1, Math.min(3, Math.floor(768 / Math.max(conversionResult.width, conversionResult.height))));
    const artW = conversionResult.width * gridScale;
    const artH = conversionResult.height * gridScale;

    const matCols = 2;
    const rowH = 26;
    const matRows = Math.ceil(conversionResult.materials.length / matCols);
    const headerH = 74;
    const legendHeaderH = 48;
    const legendBodyH = Math.max(60, matRows * rowH + 36);

    const sheetW = Math.max(780, artW + pad * 2);
    const sheetH = headerH + artH + legendHeaderH + legendBodyH + pad;

    const out = document.createElement('canvas');
    out.width = sheetW;
    out.height = sheetH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#0c0c19';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Title Bar
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`Minecraft Map Art Guide — ${mapsW}×${mapsH} (${conversionResult.width}×${conversionResult.height} blocks)`, pad, 34);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(
      `Mode: ${mode === 'flat' ? 'Flat (61 base colours · 1 height)' : 'Staircase (183 height-shaded colours)'} | Dithering: ${useDithering ? 'ON' : 'OFF'} | Total: ${conversionResult.totalBlocks.toLocaleString()} blocks`,
      pad,
      56
    );

    // Draw quantized pixel grid centered horizontally
    const artCanvas = document.createElement('canvas');
    artCanvas.width = conversionResult.width;
    artCanvas.height = conversionResult.height;
    const actx = artCanvas.getContext('2d');
    if (actx) {
      const img = actx.createImageData(conversionResult.width, conversionResult.height);
      img.data.set(conversionResult.renderedRgba);
      actx.putImageData(img, 0, 0);
      const artX = Math.floor((sheetW - artW) / 2);
      const artY = headerH;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(artCanvas, artX, artY, artW, artH);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(artX - 1, artY - 1, artW + 2, artH + 2);

      // Map borders in PNG guide
      if (mapsW > 1 || mapsH > 1) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 1.5;
        for (let mx = 1; mx < mapsW; mx++) {
          const px = artX + mx * MAP_TILE_SIZE * gridScale;
          ctx.beginPath();
          ctx.moveTo(px, artY);
          ctx.lineTo(px, artY + artH);
          ctx.stroke();
        }
        for (let my = 1; my < mapsH; my++) {
          const py = artY + my * MAP_TILE_SIZE * gridScale;
          ctx.beginPath();
          ctx.moveTo(artX, py);
          ctx.lineTo(artX + artW, py);
          ctx.stroke();
        }
      }
    }

    // Materials List Section
    const legTop = headerH + artH + 22;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`Materials List (${conversionResult.materials.length} block types · ${conversionResult.totalBlocks.toLocaleString()} total blocks)`, pad, legTop + 18);

    const colW = Math.floor((sheetW - pad * 2 - 20) / matCols);
    conversionResult.materials.forEach((mat, i) => {
      const col = Math.floor(i / matRows);
      const row = i % matRows;
      const rx = pad + col * (colW + 20);
      const ry = legTop + 36 + row * rowH;

      ctx.fillStyle = mat.hex;
      ctx.fillRect(rx, ry, 16, 16);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, 15, 15);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px ui-sans-serif, system-ui, sans-serif';
      const label = mat.blockName.length > 34 ? `${mat.blockName.slice(0, 32)}…` : mat.blockName;
      ctx.fillText(label, rx + 24, ry + 12);

      ctx.fillStyle = '#a78bfa';
      ctx.font = 'bold 12px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${mat.count.toLocaleString()} (${formatStacksLabel(mat.stacks, mat.remainder)})`, rx + colW, ry + 12);
      ctx.textAlign = 'left';
    });

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `minecraft-map-art-${mapsW}x${mapsH}-${mode}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage(`Exported PNG guide (${mapsW}×${mapsH}, ${conversionResult.totalBlocks.toLocaleString()} blocks + materials list).`);
    }, 'image/png');
  };

  // Export CSV Materials List
  const handleDownloadCsv = () => {
    if (!conversionResult) return;
    const totalStacks = Math.floor(conversionResult.totalBlocks / 64);
    const totalRem = conversionResult.totalBlocks % 64;

    const lines = [
      'Block Name,Map Color ID,Base Map Color,Block Count,Stacks of 64,Remainder Blocks,Share %,Hex',
      ...conversionResult.materials.map((m) => {
        const safeName = `"${m.blockName.replace(/"/g, '""')}"`;
        return `${safeName},${m.baseId},${m.mapColorName},${m.count},${m.stacks},${m.remainder},${m.pct.toFixed(2)}%,${m.hex}`;
      }),
      `TOTAL,ALL,ALL,${conversionResult.totalBlocks},${totalStacks},${totalRem},100.00%,`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minecraft-map-art-${mapsW}x${mapsH}-${mode}-materials.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded CSV materials list (${conversionResult.totalBlocks.toLocaleString()} total blocks).`);
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Controls */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Upload / Source Image */}
          <div className="lg:col-span-5">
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
              className="flex flex-wrap items-center gap-2.5 rounded-xl border border-dashed border-violet-400/40 bg-[#0c0c19] p-3"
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
                onClick={handleResetSample}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sample
              </button>
              <span className="text-[11px] text-slate-400 truncate max-w-[180px]" title={sourceFileName}>
                {sourceFileName}
              </span>
            </div>
          </div>

          {/* Map Size & Quick Presets */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {SIZE_PRESETS.map((preset) => {
                const active = mapsW === preset.w && mapsH === preset.h;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setMapsW(preset.w);
                      setMapsH(preset.h);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'border-violet-400 bg-violet-600/25 text-white'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {preset.w}×{preset.h}
                  </button>
                );
              })}
              <div className="flex items-center gap-1 ml-auto text-xs">
                <label className="text-slate-400 text-[11px]">W:</label>
                <select
                  aria-label="Map width in tiles"
                  value={mapsW}
                  onChange={(e) => setMapsW(Number(e.target.value))}
                  className="rounded-md border border-white/10 bg-[#0c0c19] px-1.5 py-1 text-xs text-white"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <label className="text-slate-400 text-[11px] ml-1">H:</label>
                <select
                  aria-label="Map height in tiles"
                  value={mapsH}
                  onChange={(e) => setMapsH(Number(e.target.value))}
                  className="rounded-md border border-white/10 bg-[#0c0c19] px-1.5 py-1 text-xs text-white"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              Grid: <strong className="text-white">{gridWidth} × {gridHeight}</strong> px ({(gridWidth * gridHeight).toLocaleString()} blocks · {Math.floor((gridWidth * gridHeight) / 64).toLocaleString()} stacks)
            </p>
          </div>

          {/* Export Actions */}
          <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2">
            <button
              type="button"
              onClick={handleDownloadPngGuide}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-violet-950/40 hover:from-violet-500 hover:to-indigo-500 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG Guide
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              CSV List
            </button>
          </div>
        </div>

        {/* Mode Switch & Dithering Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Colour Mode:</span>
            <div className="inline-flex rounded-xl border border-white/10 bg-[#0c0c19] p-1">
              <button
                type="button"
                onClick={() => setMode('flat')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  mode === 'flat' ? 'bg-violet-600 text-white shadow' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                Flat ({MINECRAFT_MAP_COLORS.length} colours)
              </button>
              <button
                type="button"
                onClick={() => setMode('staircase')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  mode === 'staircase' ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Staircase ({MINECRAFT_MAP_COLORS.length * 3} colours)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useDithering}
                onChange={(e) => setUseDithering(e.target.checked)}
                className="rounded border-white/20 bg-[#0c0c19] accent-violet-500"
              />
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Floyd–Steinberg Dithering
            </label>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showMapBorders}
                onChange={(e) => setShowMapBorders(e.target.checked)}
                className="rounded border-white/20 bg-[#0c0c19] accent-amber-400"
              />
              Map Borders
            </label>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showChunkGrid}
                onChange={(e) => setShowChunkGrid(e.target.checked)}
                className="rounded border-white/20 bg-[#0c0c19] accent-cyan-400"
              />
              16×16 Chunks
            </label>
          </div>
        </div>

        {/* Staircase Height-Difference Notice */}
        {mode === 'staircase' && (
          <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-100 leading-relaxed flex items-start gap-2.5">
            <Layers className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Staircase Mode Note:</strong> All 3 shades per base colour (183 total shades) come from{' '}
              <strong className="text-white">Y-height differences along each north-to-south column</strong> — stepping a block +1 higher than the block immediately north makes it brighter, matching height produces the mid tone, and stepping −1 lower produces the darker tone.
            </span>
          </div>
        )}
      </div>

      {/* Main Workspace: Zoomable Grid Preview + Materials List */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Zoomable Block Grid Canvas (7 cols) */}
        <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">
                Block-by-Block Map Plan ({gridWidth} × {gridHeight})
              </h2>
              <p className="text-xs text-slate-400">
                {hoverCell
                  ? `Block (${hoverCell.x}, ${hoverCell.y}) • ${hoverCell.blockName} • ${getShadeLabel(hoverCell.shade)}`
                  : 'Hover any pixel on the grid to inspect the exact Minecraft block and height shade.'}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  const idx = ZOOM_OPTIONS.indexOf(zoom);
                  if (idx > 0) setZoom(ZOOM_OPTIONS[idx - 1]);
                }}
                disabled={zoom <= ZOOM_OPTIONS[0]}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              {ZOOM_OPTIONS.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoom(z)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-mono transition ${
                    zoom === z
                      ? 'border-violet-400 bg-violet-600/25 text-white font-bold'
                      : 'border-white/10 bg-[#0c0c19] text-slate-400 hover:text-white'
                  }`}
                >
                  {z}×
                </button>
              ))}
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => {
                  const idx = ZOOM_OPTIONS.indexOf(zoom);
                  if (idx < ZOOM_OPTIONS.length - 1) setZoom(ZOOM_OPTIONS[idx + 1]);
                }}
                disabled={zoom >= ZOOM_OPTIONS[ZOOM_OPTIONS.length - 1]}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-[540px] overflow-auto rounded-xl border border-white/10 bg-[#090913] p-3 flex items-start justify-center">
            <canvas
              ref={displayCanvasRef}
              onPointerMove={handleCanvasMove}
              onPointerLeave={() => setHoverCell(null)}
              className="block rounded border border-white/10"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>

          {statusMessage && (
            <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
              {statusMessage}
            </div>
          )}
        </div>

        {/* Materials List (5 cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">Required Blocks &amp; Stacks of 64</h2>
              <p className="text-xs text-slate-400">
                {conversionResult?.materials.length ?? 0} unique block colours used
              </p>
            </div>
            <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
              {conversionResult ? conversionResult.totalBlocks.toLocaleString() : '0'} blocks
            </span>
          </div>

          <div className="max-h-[470px] overflow-y-auto rounded-xl border border-white/10 bg-[#090913]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#121224] text-[11px] uppercase tracking-wider text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-3">Block</th>
                  <th className="py-2.5 px-2 text-right">Count</th>
                  <th className="py-2.5 px-3 text-right">Stacks (64)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {conversionResult?.materials.map((mat) => (
                  <tr key={mat.baseId} className="hover:bg-white/[0.03]">
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-4 h-4 rounded border border-white/25 shrink-0"
                          style={{ backgroundColor: mat.hex }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100 truncate">{mat.blockName}</div>
                          <div className="text-[10px] font-mono text-slate-400">{mat.mapColorName} · {mat.pct.toFixed(1)}%</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-semibold text-slate-200 tabular-nums">
                      {mat.count.toLocaleString()}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-violet-300 tabular-nums whitespace-nowrap">
                      {formatStacksLabel(mat.stacks, mat.remainder)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {conversionResult && (
                <tfoot className="sticky bottom-0 bg-[#121224] border-t border-white/15 font-bold text-slate-100">
                  <tr>
                    <td className="py-2.5 px-3">Total ({mapsW}×{mapsH} Map)</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-300">
                      {conversionResult.totalBlocks.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-300">
                      {formatStacksLabel(
                        Math.floor(conversionResult.totalBlocks / 64),
                        conversionResult.totalBlocks % 64
                      )}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>

      {/* Honest In-Game Colour & Version Note */}
      <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          <strong className="text-amber-200">In-Game Map Accuracy Note:</strong> All image processing runs 100% locally in your browser (nothing is uploaded).
          Note that <strong className="text-white">in-game colours vary slightly by Minecraft version, biome tinting (grass, leaves, and water), and directional height shading</strong>. Always verify your biome and column elevation step when building survival map art.
        </p>
      </div>
    </div>
  );
}
