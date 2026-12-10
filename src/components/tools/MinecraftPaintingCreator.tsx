/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileArchive,
  Frame,
  Grid,
  Image as ImageIcon,
  Layers,
  Move,
  RotateCcw,
  Upload,
  ZoomIn,
} from 'lucide-react';
import {
  PAINTING_JAVA_VERSIONS,
  PAINTING_SIZES,
  PaintingSizeId,
  PaintingVersionTarget,
  createPaintingResourcePackZip,
  drawCroppedPainting,
  getPaintingTexturePath,
  getPaintingsForSize,
} from '../../utils/minecraftPaintingData';

interface Props {
  onNavigate?: (path: string) => void;
}

function createSampleArtworkCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  // Sunset mountain landscape sample so users can test crop/pan before uploading
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.55, '#7c3aed');
  sky.addColorStop(1, '#f97316');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // Sun
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(340, 210, 68, 0, Math.PI * 2);
  ctx.fill();

  // Distant mountain range
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.lineTo(110, 220);
  ctx.lineTo(220, 310);
  ctx.lineTo(355, 195);
  ctx.lineTo(512, 320);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Foreground hills
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.lineTo(170, 305);
  ctx.lineTo(310, 385);
  ctx.lineTo(440, 320);
  ctx.lineTo(512, 370);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Water reflection strip
  ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
  ctx.fillRect(295, 395, 90, 12);
  ctx.fillRect(310, 420, 60, 10);
  ctx.fillRect(322, 442, 36, 8);

  return c;
}

export default function MinecraftPaintingCreator({ onNavigate }: Props) {
  const [selectedSizeId, setSelectedSizeId] = useState<PaintingSizeId>('2x2');
  const [selectedPaintingId, setSelectedPaintingId] = useState<string>('skull_and_roses');
  const [selectedVersion, setSelectedVersion] = useState<PaintingVersionTarget>(PAINTING_JAVA_VERSIONS[0]);
  const [resolutionMultiplier, setResolutionMultiplier] = useState<1 | 2 | 4>(1);
  const [pixelated, setPixelated] = useState<boolean>(true);
  const [showBlockGrid, setShowBlockGrid] = useState<boolean>(true);

  const [packName, setPackName] = useState<string>('CustomPaintingPack');
  const [packDescription, setPackDescription] = useState<string>('Custom Minecraft Painting Resource Pack');

  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);

  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedDimensions, setUploadedDimensions] = useState<{ w: number; h: number } | null>(null);
  const [sourceElement, setSourceElement] = useState<HTMLImageElement | HTMLCanvasElement | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPackaging, setIsPackaging] = useState<boolean>(false);
  const [lastZipManifest, setLastZipManifest] = useState<string[] | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState<boolean>(false);
  const [isDragOverDropzone, setIsDragOverDropzone] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cropPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pixelOutputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);

  const activeSize = useMemo(
    () => PAINTING_SIZES.find((s) => s.id === selectedSizeId) || PAINTING_SIZES[3],
    [selectedSizeId]
  );

  const availablePaintings = useMemo(
    () => getPaintingsForSize(selectedSizeId),
    [selectedSizeId]
  );

  const activePainting = useMemo(
    () => availablePaintings.find((p) => p.id === selectedPaintingId) || availablePaintings[0],
    [availablePaintings, selectedPaintingId]
  );

  const exportWidthPx = activeSize.baseWidthPx * resolutionMultiplier;
  const exportHeightPx = activeSize.baseHeightPx * resolutionMultiplier;
  const texturePath = getPaintingTexturePath(activePainting.id);

  // Initialize built-in sample artwork on mount
  useEffect(() => {
    const sample = createSampleArtworkCanvas();
    setSourceElement(sample);
  }, []);

  // Keep selected painting valid when changing size
  const handleSelectSize = (sizeId: PaintingSizeId) => {
    setSelectedSizeId(sizeId);
    const list = getPaintingsForSize(sizeId);
    if (list.length > 0 && !list.some((p) => p.id === selectedPaintingId)) {
      setSelectedPaintingId(list[0].id);
    }
    setPanX(0);
    setPanY(0);
  };

  // Load uploaded image strictly in-browser
  const loadImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPEG, WebP, GIF, or SVG).');
      return;
    }

    setErrorMessage(null);
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSourceElement(img);
      setUploadedFileName(file.name);
      setUploadedDimensions({ w: img.naturalWidth, h: img.naturalHeight });
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setStatusMessage(`Loaded "${file.name}" (${img.naturalWidth}×${img.naturalHeight}px) locally in your browser.`);
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = () => {
      setErrorMessage('Could not decode that image file in the browser. Try PNG or JPG.');
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
    e.target.value = '';
  };

  const handleDropFile = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverDropzone(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  // Render both the interactive crop canvas AND the exact output texture preview
  useEffect(() => {
    if (!sourceElement) return;

    const cropCanvas = cropPreviewCanvasRef.current;
    if (cropCanvas) {
      const previewScale = 96; // crisp interactive aspect preview
      const previewW = activeSize.blocksW * previewScale;
      const previewH = activeSize.blocksH * previewScale;
      if (cropCanvas.width !== previewW || cropCanvas.height !== previewH) {
        cropCanvas.width = previewW;
        cropCanvas.height = previewH;
      }
      const cctx = cropCanvas.getContext('2d');
      if (cctx) {
        drawCroppedPainting(cctx, sourceElement, previewW, previewH, {
          zoom,
          panX,
          panY,
          pixelated: false,
        });
      }
    }

    const outCanvas = pixelOutputCanvasRef.current;
    if (outCanvas) {
      if (outCanvas.width !== exportWidthPx || outCanvas.height !== exportHeightPx) {
        outCanvas.width = exportWidthPx;
        outCanvas.height = exportHeightPx;
      }
      const octx = outCanvas.getContext('2d');
      if (octx) {
        drawCroppedPainting(octx, sourceElement, exportWidthPx, exportHeightPx, {
          zoom,
          panX,
          panY,
          pixelated,
        });
      }
    }
  }, [sourceElement, activeSize, exportWidthPx, exportHeightPx, zoom, panX, panY, pixelated]);

  // Pointer drag panning inside the crop preview
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingImage(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX,
      panY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingImage || !dragStartRef.current || !cropPreviewCanvasRef.current) return;
    const rect = cropPreviewCanvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dx = (e.clientX - dragStartRef.current.clientX) / rect.width;
    const dy = (e.clientY - dragStartRef.current.clientY) / rect.height;

    setPanX(Math.max(-1, Math.min(1, dragStartRef.current.panX - dx * 2.2)));
    setPanY(Math.max(-1, Math.min(1, dragStartRef.current.panY - dy * 2.2)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDraggingImage) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      setIsDraggingImage(false);
      dragStartRef.current = null;
    }
  };

  const exportPaintingPngBlob = async (): Promise<Blob> => {
    if (!sourceElement) {
      throw new Error('No source image loaded');
    }
    const offscreen = document.createElement('canvas');
    offscreen.width = exportWidthPx;
    offscreen.height = exportHeightPx;
    const ctx = offscreen.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    drawCroppedPainting(ctx, sourceElement, exportWidthPx, exportHeightPx, {
      zoom,
      panX,
      panY,
      pixelated,
    });
    return new Promise((resolve, reject) => {
      offscreen.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode painting PNG'));
      }, 'image/png');
    });
  };

  const createPackIconBytes = async (): Promise<ArrayBuffer> => {
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 64;
    iconCanvas.height = 64;
    const ctx = iconCanvas.getContext('2d');
    if (ctx && sourceElement) {
      // Dark oak frame + cropped preview inside
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#3b2413';
      ctx.fillRect(4, 4, 56, 56);
      ctx.save();
      ctx.beginPath();
      ctx.rect(8, 8, 48, 48);
      ctx.clip();
      const coverScale = Math.max(
        48 / (sourceElement instanceof HTMLImageElement ? sourceElement.naturalWidth : sourceElement.width),
        48 / (sourceElement instanceof HTMLImageElement ? sourceElement.naturalHeight : sourceElement.height)
      );
      const sw = sourceElement instanceof HTMLImageElement ? sourceElement.naturalWidth : sourceElement.width;
      const sh = sourceElement instanceof HTMLImageElement ? sourceElement.naturalHeight : sourceElement.height;
      const dw = sw * coverScale;
      const dh = sh * coverScale;
      ctx.imageSmoothingEnabled = !pixelated;
      ctx.drawImage(sourceElement, 8 + (48 - dw) / 2, 8 + (48 - dh) / 2, dw, dh);
      ctx.restore();
    }
    const blob: Blob = await new Promise((resolve, reject) => {
      iconCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Icon error'))), 'image/png');
    });
    return blob.arrayBuffer();
  };

  const handleDownloadZip = async () => {
    if (!sourceElement) return;
    setIsPackaging(true);
    setErrorMessage(null);
    try {
      const paintingBlob = await exportPaintingPngBlob();
      const paintingBytes = await paintingBlob.arrayBuffer();
      const packIconBytes = await createPackIconBytes();

      const { blob, fileList } = await createPaintingResourcePackZip({
        paintingPngBytes: paintingBytes,
        paintingId: activePainting.id,
        packFormat: selectedVersion.packFormat,
        packDescription:
          packDescription.trim() ||
          `Replaces ${activePainting.name} (${activeSize.label}) painting`,
        packIconBytes,
      });

      setLastZipManifest(fileList);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safePack = packName.toLowerCase().replace(/[^a-z0-9_-]/g, '_') || 'custom_painting_pack';
      a.download = `${safePack}-${activePainting.id}-${selectedVersion.id}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatusMessage(
        `Downloaded ${safePack}-${activePainting.id}-${selectedVersion.id}.zip containing pack.mcmeta (pack_format ${selectedVersion.packFormat}) and ${texturePath} (${exportWidthPx}×${exportHeightPx}px).`
      );
    } catch (err) {
      console.error(err);
      setErrorMessage('Could not build the resource pack .zip. Please try another image.');
    } finally {
      setIsPackaging(false);
    }
  };

  const handleDownloadPngOnly = async () => {
    try {
      const blob = await exportPaintingPngBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activePainting.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage(`Downloaded ${activePainting.id}.png (${exportWidthPx}×${exportHeightPx}px).`);
    } catch {
      setErrorMessage('Failed to export painting PNG.');
    }
  };

  const handleResetCrop = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setStatusMessage('Reset crop zoom and position to center.');
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Scope, Privacy & Multiplayer Replacement Notice */}
      <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-950/40 via-[#16122d] to-violet-950/50 p-4 sm:p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-500/20 p-2.5 text-amber-300 border border-amber-400/30 shrink-0">
            <Frame className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-bold text-white flex flex-wrap items-center gap-2">
              Java Edition Painting Resource Pack Creator
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-400/30">
                100% Client-Side · Zero Uploads
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              <strong>Important:</strong> The pack replaces that one painting wherever it appears in the world;{' '}
              <strong>everyone who should see it needs the resource pack installed</strong> on their Minecraft Java client (or loaded via server resource pack).
            </p>
          </div>
        </div>

        <div className="shrink-0 font-mono text-xs text-violet-200 bg-violet-500/15 border border-violet-400/30 rounded-xl px-3 py-1.5">
          {activeSize.label} · {exportWidthPx}×{exportHeightPx}px
        </div>
      </div>

      {/* Step 1: Upload Image + Pick Painting Size */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Box */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-violet-400" />
              1. Upload Your Image (In-Browser Only)
            </h3>
            {uploadedFileName && (
              <span className="text-[11px] font-mono text-emerald-300 truncate max-w-[160px]" title={uploadedFileName}>
                {uploadedFileName}
              </span>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOverDropzone(true);
            }}
            onDragLeave={() => setIsDragOverDropzone(false)}
            onDrop={handleDropFile}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition cursor-pointer ${
              isDragOverDropzone
                ? 'border-violet-400 bg-violet-500/15'
                : 'border-white/15 bg-[#0c0c19] hover:border-violet-400/60 hover:bg-violet-500/5'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload painting image"
            />
            <ImageIcon className="w-8 h-8 mx-auto text-violet-400 mb-2" />
            <p className="text-xs font-semibold text-white">
              Click to select an image or drag &amp; drop here
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              PNG, JPG, WebP, GIF or SVG · Read directly in memory (never uploaded)
            </p>
            {uploadedDimensions && (
              <p className="text-[11px] font-mono text-cyan-300 mt-2">
                Source: {uploadedDimensions.w} × {uploadedDimensions.h} px
              </p>
            )}
          </div>

          {/* Step 2: Painting Size (7 standard sizes) */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              2. Standard Painting Size (16×16 px per block)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
              {PAINTING_SIZES.map((sz) => {
                const active = sz.id === selectedSizeId;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => handleSelectSize(sz.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                      active
                        ? 'border-violet-400 bg-violet-600/25 text-white shadow-md'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-violet-400/50'
                    }`}
                  >
                    <div className="text-xs font-bold font-mono">{sz.id.replace('x', '×')}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {sz.baseWidthPx}×{sz.baseHeightPx}px
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              Selected: <strong className="text-slate-200">{activeSize.label}</strong> ({activeSize.aspectNote} · vanilla texture {activeSize.baseWidthPx}×{activeSize.baseHeightPx}px)
            </p>
          </div>

          {/* Step 3: Choose Existing Vanilla Painting of Selected Size */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              3. Vanilla Painting to Replace ({availablePaintings.length} options for {activeSize.id.replace('x', '×')})
            </label>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {availablePaintings.map((p) => {
                const selected = p.id === activePainting.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPaintingId(p.id)}
                    className={`w-full rounded-xl border px-3 py-2 text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                      selected
                        ? 'border-emerald-400/70 bg-emerald-500/15 text-white'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold flex items-center gap-2">
                        <span className="truncate">{p.name}</span>
                        {p.editionNote && (
                          <span className="rounded bg-cyan-500/20 border border-cyan-400/30 px-1.5 py-0.5 text-[9px] font-mono text-cyan-300 shrink-0">
                            {p.editionNote}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        painting/{p.id}.png
                      </div>
                    </div>
                    {selected && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Cropper & Live Minecraft Frame Preview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Move className="w-4 h-4 text-cyan-400" />
                  Crop &amp; Position ({activeSize.label})
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Drag directly inside the frame or use sliders below to compose your painting.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowBlockGrid((g) => !g)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    showBlockGrid
                      ? 'border-cyan-400 bg-cyan-600/25 text-cyan-200'
                      : 'border-white/10 bg-[#0c0c19] text-slate-400'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  Block Grid
                </button>
                <button
                  type="button"
                  onClick={handleResetCrop}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1 text-xs text-slate-300 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Dual Preview: Interactive Crop + Pixel Output Inside Wooden Frame */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              {/* Interactive Crop Canvas */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 text-center">
                  Interactive Crop Frame (Drag to Position)
                </div>
                <div className="flex items-center justify-center rounded-xl bg-[#090913] border border-white/10 p-4 min-h-[240px]">
                  <div className="relative inline-block shadow-2xl border-2 border-violet-400/70 rounded overflow-hidden">
                    <canvas
                      ref={cropPreviewCanvasRef}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      style={{
                        aspectRatio: `${activeSize.blocksW} / ${activeSize.blocksH}`,
                      }}
                      className="block max-w-full max-h-[240px] w-auto h-auto cursor-grab active:cursor-grabbing touch-none"
                    />
                    {showBlockGrid && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 grid"
                        style={{
                          gridTemplateColumns: `repeat(${activeSize.blocksW}, 1fr)`,
                          gridTemplateRows: `repeat(${activeSize.blocksH}, 1fr)`,
                        }}
                      >
                        {Array.from({ length: activeSize.blocksW * activeSize.blocksH }).map((_, idx) => (
                          <div key={idx} className="border border-white/30 border-dashed" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* In-Game Pixel Output Preview */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 text-center">
                  In-Game Texture Preview ({exportWidthPx}×{exportHeightPx} px)
                </div>
                <div className="flex flex-col items-center justify-center rounded-xl bg-[#090913] border border-white/10 p-4 min-h-[240px] gap-3">
                  {/* Simulated Oak Painting Border */}
                  <div className="p-2 rounded bg-[#6b4423] border-4 border-[#4b2e16] shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
                    <canvas
                      ref={pixelOutputCanvasRef}
                      style={{
                        aspectRatio: `${activeSize.blocksW} / ${activeSize.blocksH}`,
                        imageRendering: pixelated ? 'pixelated' : 'auto',
                        width: activeSize.blocksW >= activeSize.blocksH ? '200px' : `${Math.round((200 * activeSize.blocksW) / activeSize.blocksH)}px`,
                      }}
                      className="block max-h-[200px] border border-black/40"
                    />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 text-center">
                    Replaces <strong className="text-emerald-300">{activePainting.name}</strong> ({texturePath})
                  </span>
                </div>
              </div>
            </div>

            {/* Crop Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="rounded-xl bg-[#0c0c19] border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 flex items-center gap-1">
                    <ZoomIn className="w-3.5 h-3.5 text-violet-400" /> Zoom
                  </span>
                  <span className="font-mono text-violet-300">{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
              </div>

              <div className="rounded-xl bg-[#0c0c19] border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Horizontal Pan</span>
                  <span className="font-mono text-cyan-300">{Math.round(panX * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.02}
                  value={panX}
                  onChange={(e) => setPanX(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div className="rounded-xl bg-[#0c0c19] border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Vertical Pan</span>
                  <span className="font-mono text-cyan-300">{Math.round(panY * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.02}
                  value={panY}
                  onChange={(e) => setPanY(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Resolution & Filtering Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#0c0c19] border border-white/10 p-3 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Texture Resolution
                </label>
                <div className="flex gap-2">
                  {([1, 2, 4] as const).map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setResolutionMultiplier(mult)}
                      className={`flex-1 rounded-lg border py-1.5 px-2 text-xs font-mono transition cursor-pointer ${
                        resolutionMultiplier === mult
                          ? 'border-violet-400 bg-violet-600/25 text-white font-bold'
                          : 'border-white/10 bg-[#141426] text-slate-400 hover:text-white'
                      }`}
                    >
                      {mult}× ({activeSize.baseWidthPx * mult}×{activeSize.baseHeightPx * mult})
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#0c0c19] border border-white/10 p-3 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Pixel Style
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPixelated(true)}
                    className={`flex-1 rounded-lg border py-1.5 px-2 text-xs transition cursor-pointer ${
                      pixelated
                        ? 'border-emerald-400 bg-emerald-600/20 text-emerald-200 font-bold'
                        : 'border-white/10 bg-[#141426] text-slate-400 hover:text-white'
                    }`}
                  >
                    Crisp Pixels
                  </button>
                  <button
                    type="button"
                    onClick={() => setPixelated(false)}
                    className={`flex-1 rounded-lg border py-1.5 px-2 text-xs transition cursor-pointer ${
                      !pixelated
                        ? 'border-emerald-400 bg-emerald-600/20 text-emerald-200 font-bold'
                        : 'border-white/10 bg-[#141426] text-slate-400 hover:text-white'
                    }`}
                  >
                    Smooth Photo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Resource Pack Metadata & Download Card */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-5 space-y-4 shadow-lg">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileArchive className="w-4 h-4 text-emerald-400" />
              4. Build &amp; Download Java Resource Pack (.zip)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Java Version (pack_format)
                </label>
                <select
                  value={selectedVersion.id}
                  onChange={(e) => {
                    const found = PAINTING_JAVA_VERSIONS.find((v) => v.id === e.target.value);
                    if (found) setSelectedVersion(found);
                  }}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0c19] px-3 py-2 text-xs text-white cursor-pointer"
                >
                  {PAINTING_JAVA_VERSIONS.map((v) => (
                    <option key={v.id} value={v.id} className="bg-[#141426] text-white">
                      {v.label} (pack_format {v.packFormat})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pack Name
                </label>
                <input
                  type="text"
                  value={packName}
                  onChange={(e) => setPackName(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0c19] px-3 py-2 text-xs font-mono text-white"
                  placeholder="CustomPaintingPack"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  pack.mcmeta Description
                </label>
                <input
                  type="text"
                  value={packDescription}
                  onChange={(e) => setPackDescription(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0c19] px-3 py-2 text-xs text-white"
                  placeholder="Custom Minecraft Painting"
                />
              </div>
            </div>

            {/* Download Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={isPackaging || !sourceElement}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-950/40 transition cursor-pointer disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                {isPackaging
                  ? 'Building Java Resource Pack...'
                  : 'Download Java Resource Pack (.zip)'}
              </button>

              <button
                type="button"
                onClick={handleDownloadPngOnly}
                disabled={!sourceElement}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0c0c19] hover:border-violet-400/60 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-violet-400" />
                Download {activePainting.id}.png ({exportWidthPx}×{exportHeightPx})
              </button>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('/tools/minecraft-texture-pack-maker')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-400/30 bg-violet-500/10 hover:bg-violet-500/20 px-3.5 py-2.5 text-xs font-semibold text-violet-200 transition cursor-pointer ml-auto"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Open Texture Pack Maker
                </button>
              )}
            </div>

            {/* Included Zip Structure Preview */}
            <div className="rounded-xl border border-white/10 bg-[#0b0b17] p-3.5 space-y-2 text-xs font-mono">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-sans font-bold">
                Files Packaged Inside Your .zip:
              </div>
              <ul className="space-y-1 text-slate-300">
                <li>
                  • <span className="text-emerald-300">pack.mcmeta</span>{' '}
                  <span className="text-slate-500">(pack_format: {selectedVersion.packFormat})</span>
                </li>
                <li>
                  • <span className="text-emerald-300">pack.png</span>{' '}
                  <span className="text-slate-500">(64×64 pack icon)</span>
                </li>
                <li>
                  • <span className="text-cyan-300">{texturePath}</span>{' '}
                  <span className="text-slate-500">({exportWidthPx}×{exportHeightPx}px PNG)</span>
                </li>
              </ul>
              {lastZipManifest && (
                <div className="text-[11px] text-emerald-300 pt-1 border-t border-white/10">
                  Last export verified {lastZipManifest.length} files: {lastZipManifest.join(', ')}
                </div>
              )}
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errorMessage}
              </div>
            )}

            {statusMessage && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {statusMessage}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
