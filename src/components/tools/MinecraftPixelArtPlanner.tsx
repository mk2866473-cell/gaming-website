/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Grid,
  Hash,
  Info,
  RotateCcw,
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BlockFamily,
  PixelArtConversionResult,
  convertImageToPixelArt,
  createSamplePixelArtCanvas,
} from '../../utils/minecraftBlockPalette';

const WIDTH_PRESETS = [16, 32, 64, 96, 128, 256, 512];
const ZOOM_LEVELS = [2, 4, 8, 12, 16, 22];

const FAMILY_LABELS: Array<{ id: BlockFamily; label: string }> = [
  { id: 'concrete', label: 'Concrete (16)' },
  { id: 'concrete_powder', label: 'Concrete Powder (16)' },
  { id: 'wool', label: 'Wool (16)' },
  { id: 'terracotta', label: 'Terracotta (17)' },
  { id: 'extra', label: 'Wood / Stone / Ores (20)' },
];

function formatStacks(stacks: number, rem: number): string {
  if (stacks === 0) return `${rem} b`;
  if (rem === 0) return `${stacks} × 64`;
  return `${stacks} × 64 + ${rem}`;
}

function getContrastTextColor(r: number, g: number, b: number): string {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.56 ? '#0f172a' : '#f8fafc';
}

export default function MinecraftPixelArtPlanner() {
  const [targetWidth, setTargetWidth] = useState<number>(64);
  const [enabledFamilies, setEnabledFamilies] = useState<BlockFamily[]>([
    'concrete',
    'concrete_powder',
    'wool',
    'terracotta',
    'extra',
  ]);
  const [useDithering, setUseDithering] = useState<boolean>(false);
  const [showNumbersOnGrid, setShowNumbersOnGrid] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(12);

  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(() =>
    typeof document !== 'undefined' ? createSamplePixelArtCanvas() : null
  );
  const [sourceFileName, setSourceFileName] = useState<string>('Sample Crest Artwork');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    legendNum: number;
    blockName: string;
    hex: string;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const targetHeight = useMemo(() => {
    if (!sourceCanvas || sourceCanvas.width === 0) return targetWidth;
    return Math.max(1, Math.min(1024, Math.round(targetWidth * (sourceCanvas.height / sourceCanvas.width))));
  }, [sourceCanvas, targetWidth]);

  const result: PixelArtConversionResult | null = useMemo(() => {
    if (!sourceCanvas || typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = targetWidth;
    c.height = targetHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(sourceCanvas, 0, 0, targetWidth, targetHeight);
    const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    return convertImageToPixelArt(imgData, enabledFamilies, useDithering);
  }, [enabledFamilies, sourceCanvas, targetHeight, targetWidth, useDithering]);

  // Draw numbered block grid onto zoomable canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;

    // Prevent giant browser canvas overflow on 512-wide murals at huge zoom
    const maxCanvasDim = 4096;
    const effectiveScale = Math.max(
      1,
      Math.min(zoom, Math.floor(maxCanvasDim / Math.max(result.width, result.height)))
    );

    const outW = result.width * effectiveScale;
    const outH = result.height * effectiveScale;
    if (canvas.width !== outW) canvas.width = outW;
    if (canvas.height !== outH) canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const raw = document.createElement('canvas');
    raw.width = result.width;
    raw.height = result.height;
    const rctx = raw.getContext('2d');
    if (!rctx) return;
    const outImg = rctx.createImageData(result.width, result.height);
    outImg.data.set(result.renderedRgba);
    rctx.putImageData(outImg, 0, 0);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, outW, outH);
    ctx.drawImage(raw, 0, 0, outW, outH);

    // Draw grid lines when cell size >= 6px
    if (effectiveScale >= 6) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= result.width; x++) {
        ctx.beginPath();
        ctx.moveTo(x * effectiveScale + 0.5, 0);
        ctx.lineTo(x * effectiveScale + 0.5, outH);
        ctx.stroke();
      }
      for (let y = 0; y <= result.height; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * effectiveScale + 0.5);
        ctx.lineTo(outW, y * effectiveScale + 0.5);
        ctx.stroke();
      }
    }

    // Draw block legend numbers inside every cell when cell size >= 11px
    if (showNumbersOnGrid && effectiveScale >= 11) {
      const fontSize = Math.max(7, Math.min(11, Math.floor(effectiveScale * 0.5)));
      ctx.font = `bold ${fontSize}px ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let y = 0; y < result.height; y++) {
        for (let x = 0; x < result.width; x++) {
          const matIdx = result.cellMaterialIndex[y * result.width + x];
          const mat = result.materials[matIdx];
          if (!mat) continue;
          const [r, g, b] = mat.block.rgb;
          ctx.fillStyle = getContrastTextColor(r, g, b);
          ctx.fillText(
            String(mat.legendNum),
            x * effectiveScale + effectiveScale / 2,
            y * effectiveScale + effectiveScale / 2 + 0.5
          );
        }
      }
    }
  }, [result, showNumbersOnGrid, zoom]);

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
        setStatusMessage(`Loaded "${file.name}" (${img.width}×${img.height} px) locally in your browser.`);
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

  const toggleFamily = (family: BlockFamily) => {
    setEnabledFamilies((prev) => {
      if (prev.includes(family)) {
        if (prev.length === 1) return prev; // Keep at least one family enabled
        return prev.filter((f) => f !== family);
      }
      return [...prev, family];
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !result) return;
    const rect = canvas.getBoundingClientRect();
    const bx = Math.max(0, Math.min(result.width - 1, Math.floor(((e.clientX - rect.left) / rect.width) * result.width)));
    const by = Math.max(0, Math.min(result.height - 1, Math.floor(((e.clientY - rect.top) / rect.height) * result.height)));
    const mat = result.materials[result.cellMaterialIndex[by * result.width + bx]];
    if (!mat) return;
    setHoverInfo({
      x: bx + 1,
      y: by + 1,
      legendNum: mat.legendNum,
      blockName: mat.block.name,
      hex: mat.block.hex,
    });
  };

  // Download combined PNG guide (grid + numbered block legend + stacks + shulkers)
  const handleDownloadPngGuide = () => {
    if (!result) return;

    const pad = 28;
    const cellScale = result.width <= 96 ? 14 : result.width <= 192 ? 6 : 3;
    const artW = result.width * cellScale;
    const artH = result.height * cellScale;

    const cols = 2;
    const rowH = 26;
    const rows = Math.ceil(result.materials.length / cols);
    const headerH = 74;
    const legendTopPad = 50;
    const legendH = Math.max(60, rows * rowH + 40);

    const sheetW = Math.max(840, artW + pad * 2);
    const sheetH = headerH + artH + legendTopPad + legendH + pad;

    const out = document.createElement('canvas');
    out.width = sheetW;
    out.height = sheetH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0c0c19';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Header
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`Minecraft Pixel Art Guide (${result.width} × ${result.height} blocks)`, pad, 34);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(
      `Total: ${result.totalBlocks.toLocaleString()} blocks (${Math.floor(result.totalBlocks / 64).toLocaleString()} stacks · ${(result.totalBlocks / 1728).toFixed(2)} shulker boxes) | Dithering: ${useDithering ? 'ON' : 'OFF'}`,
      pad,
      56
    );

    // Quantized Art
    const raw = document.createElement('canvas');
    raw.width = result.width;
    raw.height = result.height;
    const rctx = raw.getContext('2d');
    if (rctx) {
      const img = rctx.createImageData(result.width, result.height);
      img.data.set(result.renderedRgba);
      rctx.putImageData(img, 0, 0);

      const artX = Math.floor((sheetW - artW) / 2);
      const artY = headerH;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(raw, artX, artY, artW, artH);

      if (cellScale >= 12) {
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= result.width; x++) {
          ctx.beginPath();
          ctx.moveTo(artX + x * cellScale + 0.5, artY);
          ctx.lineTo(artX + x * cellScale + 0.5, artY + artH);
          ctx.stroke();
        }
        for (let y = 0; y <= result.height; y++) {
          ctx.beginPath();
          ctx.moveTo(artX, artY + y * cellScale + 0.5);
          ctx.lineTo(artX + artW, artY + y * cellScale + 0.5);
          ctx.stroke();
        }
        ctx.font = 'bold 8px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let y = 0; y < result.height; y++) {
          for (let x = 0; x < result.width; x++) {
            const mat = result.materials[result.cellMaterialIndex[y * result.width + x]];
            if (!mat) continue;
            const [r, g, b] = mat.block.rgb;
            ctx.fillStyle = getContrastTextColor(r, g, b);
            ctx.fillText(
              String(mat.legendNum),
              artX + x * cellScale + cellScale / 2,
              artY + y * cellScale + cellScale / 2 + 0.5
            );
          }
        }
        ctx.textAlign = 'left';
      }
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(artX - 1, artY - 1, artW + 2, artH + 2);
    }

    // Legend & Material Counts
    const legY = headerH + artH + 22;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`Block Legend & Material Counts (${result.materials.length} blocks used)`, pad, legY + 18);

    const colW = Math.floor((sheetW - pad * 2 - 24) / cols);
    result.materials.forEach((m, i) => {
      const col = Math.floor(i / rows);
      const row = i % rows;
      const rx = pad + col * (colW + 24);
      const ry = legY + 36 + row * rowH;

      ctx.fillStyle = m.block.hex;
      ctx.fillRect(rx, ry, 16, 16);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, 15, 15);

      ctx.fillStyle = '#a78bfa';
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.fillText(`#${m.legendNum}`, rx + 22, ry + 12);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px ui-sans-serif, system-ui, sans-serif';
      const nm = m.block.name.length > 22 ? `${m.block.name.slice(0, 20)}…` : m.block.name;
      ctx.fillText(nm, rx + 50, ry + 12);

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(
        `${m.count.toLocaleString()} b · ${formatStacks(m.stacks64, m.remainder64)} · ${m.shulkersExact.toFixed(2)} sh`,
        rx + colW,
        ry + 12
      );
      ctx.textAlign = 'left';
    });

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `minecraft-pixel-art-${result.width}x${result.height}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage(`Exported PNG guide (${result.width}×${result.height} blocks).`);
    }, 'image/png');
  };

  // Download CSV counts
  const handleDownloadCsv = () => {
    if (!result) return;
    const totalStacks = Math.floor(result.totalBlocks / 64);
    const totalRem = result.totalBlocks % 64;
    const totalShulkers = (result.totalBlocks / 1728).toFixed(3);

    const lines = [
      'Legend #,Block Name,Block Family,Single Blocks,Stacks of 64,Remainder Blocks,Shulker Boxes (1728),Share %,Hex',
      ...result.materials.map((m) => {
        const safeName = `"${m.block.name.replace(/"/g, '""')}"`;
        return `${m.legendNum},${safeName},${m.block.family},${m.count},${m.stacks64},${m.remainder64},${m.shulkersExact.toFixed(3)},${m.pct.toFixed(2)}%,${m.block.hex}`;
      }),
      `ALL,TOTAL,all,${result.totalBlocks},${totalStacks},${totalRem},${totalShulkers},100.00%,`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minecraft-pixel-art-${result.width}x${result.height}-materials.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded CSV counts (${result.totalBlocks.toLocaleString()} total blocks).`);
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Controls Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Upload Image */}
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
                onClick={() => {
                  setSourceCanvas(createSamplePixelArtCanvas());
                  setSourceFileName('Sample Crest Artwork');
                  setStatusMessage('Restored built-in sample artwork.');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sample
              </button>
              <span className="text-[11px] text-slate-400 truncate max-w-[170px]" title={sourceFileName}>
                {sourceFileName}
              </span>
            </div>
          </div>

          {/* Width Control (16 to 512 blocks) */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pixel-width-slider" className="font-semibold text-slate-300">
                Output Width: <strong className="text-white font-mono">{targetWidth} blocks</strong>
              </label>
              <span className="font-mono text-[11px] text-violet-300">
                {targetWidth} × {targetHeight} ({(targetWidth * targetHeight).toLocaleString()} total)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="pixel-width-slider"
                type="range"
                min={16}
                max={512}
                step={1}
                value={targetWidth}
                onChange={(e) => setTargetWidth(Number(e.target.value))}
                className="flex-1 accent-violet-500"
              />
              <input
                type="number"
                aria-label="Width in blocks"
                min={16}
                max={512}
                value={targetWidth}
                onChange={(e) => {
                  const v = Math.max(16, Math.min(512, Number(e.target.value) || 16));
                  setTargetWidth(v);
                }}
                className="w-16 rounded-lg border border-white/10 bg-[#0c0c19] px-2 py-1 font-mono text-xs text-white"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {WIDTH_PRESETS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTargetWidth(w)}
                  className={`rounded border px-2 py-0.5 text-[10px] font-mono transition cursor-pointer ${
                    targetWidth === w
                      ? 'border-violet-400 bg-violet-600/25 text-white font-bold'
                      : 'border-white/10 bg-[#0c0c19] text-slate-400 hover:text-white'
                  }`}
                >
                  {w}w
                </button>
              ))}
            </div>
          </div>

          {/* Downloads */}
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
              CSV Counts
            </button>
          </div>
        </div>

        {/* Block Family Filters & Dithering */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-400 mr-1">Block Palette:</span>
            {FAMILY_LABELS.map((fam) => {
              const active = enabledFamilies.includes(fam.id);
              return (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => toggleFamily(fam.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                      : 'border-white/10 bg-[#0c0c19] text-slate-400 hover:text-white'
                  }`}
                >
                  {fam.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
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
                checked={showNumbersOnGrid}
                onChange={(e) => setShowNumbersOnGrid(e.target.checked)}
                className="rounded border-white/20 bg-[#0c0c19] accent-cyan-400"
              />
              <Hash className="w-3.5 h-3.5 text-cyan-400" />
              Cell Legend Numbers (zoom ≥ 12×)
            </label>
          </div>
        </div>
      </div>

      {/* Main Grid & Material Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Numbered Block Grid (7 cols) */}
        <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Grid className="w-4 h-4 text-violet-400" />
                Numbered Block Mural Plan ({targetWidth} × {targetHeight})
              </h2>
              <p className="text-xs text-slate-400">
                {hoverInfo
                  ? `Cell (${hoverInfo.x}, ${hoverInfo.y}) • #${hoverInfo.legendNum} ${hoverInfo.blockName} (${hoverInfo.hex})`
                  : 'Zoom to 12× or higher to read block legend numbers directly inside each cell.'}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  const idx = ZOOM_LEVELS.indexOf(zoom);
                  if (idx > 0) setZoom(ZOOM_LEVELS[idx - 1]);
                }}
                disabled={zoom <= ZOOM_LEVELS[0]}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              {ZOOM_LEVELS.map((z) => (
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
                  const idx = ZOOM_LEVELS.indexOf(zoom);
                  if (idx < ZOOM_LEVELS.length - 1) setZoom(ZOOM_LEVELS[idx + 1]);
                }}
                disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                className="rounded-lg border border-white/10 bg-[#0c0c19] p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-[540px] overflow-auto rounded-xl border border-white/10 bg-[#090913] p-3 flex items-start justify-center">
            <canvas
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setHoverInfo(null)}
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

        {/* Block Counts Table: Single Blocks, Stacks of 64, Shulkers of 1,728 (5 cols) */}
        <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">Buildable Block Legend &amp; Counts</h2>
              <p className="text-xs text-slate-400">
                {result?.materials.length ?? 0} unique blocks · 1 Shulker Box = 1,728 blocks (27 stacks)
              </p>
            </div>
            <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
              {result ? result.totalBlocks.toLocaleString() : '0'} blocks
            </span>
          </div>

          <div className="max-h-[480px] overflow-y-auto rounded-xl border border-white/10 bg-[#090913]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#121224] text-[11px] uppercase tracking-wider text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-2.5"># · Block</th>
                  <th className="py-2.5 px-2 text-right">Blocks</th>
                  <th className="py-2.5 px-2 text-right">Stacks (64)</th>
                  <th className="py-2.5 px-2.5 text-right">Shulkers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {result?.materials.map((m) => (
                  <tr key={m.block.id} className="hover:bg-white/[0.03]">
                    <td className="py-2 px-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-violet-300 w-6 shrink-0">
                          #{m.legendNum}
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded border border-white/25 shrink-0"
                          style={{ backgroundColor: m.block.hex }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100 truncate max-w-[140px]">{m.block.name}</div>
                          <div className="text-[10px] font-mono text-slate-400 uppercase">{m.block.family} · {m.pct.toFixed(1)}%</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-semibold text-slate-200 tabular-nums">
                      {m.count.toLocaleString()}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-violet-300 tabular-nums whitespace-nowrap">
                      {formatStacks(m.stacks64, m.remainder64)}
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono text-emerald-300 tabular-nums whitespace-nowrap">
                      {m.shulkersExact.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {result && (
                <tfoot className="sticky bottom-0 bg-[#121224] border-t border-white/15 font-bold text-slate-100">
                  <tr>
                    <td className="py-2.5 px-2.5">Total ({result.width}×{result.height})</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-300">
                      {result.totalBlocks.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-300">
                      {formatStacks(Math.floor(result.totalBlocks / 64), result.totalBlocks % 64)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-emerald-300">
                      {(result.totalBlocks / 1728).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>

      {/* Placement & Wool Fire Safety Note */}
      <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/10 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed">
          <strong className="text-white">Wall vs. Floor Mural Tip:</strong> Everything runs locally in your browser. For standing pixel-art walls, Concrete and Terracotta never burn or fall; if using Concrete Powder, keep it supported from underneath or convert it to solid Concrete before stacking vertically.
        </p>
      </div>
    </div>
  );
}
