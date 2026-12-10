/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Info,
  Maximize2,
  Minimize2,
  Move,
  Palette,
  RotateCcw,
  Shirt,
  Sparkles,
  Trash2,
} from 'lucide-react';

export const TSHIRT_SIZE = 512;

/**
 * Center torso front region inside the 512x512 canvas where artwork reliably renders
 * on classic blocky R6 / R15 torsos without edge clipping.
 */
export const SAFE_AREA_RECT = {
  x: 64,
  y: 64,
  w: 384,
  h: 384,
} as const;

const BG_SWATCHES = [
  '#0f172a',
  '#1e293b',
  '#ffffff',
  '#e2e8f0',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
];

const MANNEQUIN_SHIRT_COLORS = [
  { label: 'Slate Tee', hex: '#334155' },
  { label: 'White Tee', hex: '#f1f5f9' },
  { label: 'Charcoal', hex: '#1e293b' },
  { label: 'Crimson', hex: '#991b1b' },
  { label: 'Cobalt', hex: '#1d4ed8' },
  { label: 'Olive', hex: '#3f6212' },
];

export interface TShirtRenderState {
  image: HTMLImageElement | HTMLCanvasElement | null;
  imageWidth: number;
  imageHeight: number;
  scalePct: number;
  offsetX: number;
  offsetY: number;
  bgMode: 'transparent' | 'solid';
  bgColor: string;
}

/**
 * Computes exact draw dimensions (in 512x512 canvas coordinates) from the uploaded
 * image's natural size and user's scalePct (where 100% fits the longer side inside 512px).
 */
export function computeImageRect(
  naturalW: number,
  naturalH: number,
  scalePct: number,
  offsetX: number,
  offsetY: number
): { x: number; y: number; w: number; h: number } {
  const safeW = Math.max(1, naturalW);
  const safeH = Math.max(1, naturalH);
  const baseScale = TSHIRT_SIZE / Math.max(safeW, safeH);
  const factor = (scalePct / 100) * baseScale;
  const drawW = safeW * factor;
  const drawH = safeH * factor;
  const x = (TSHIRT_SIZE - drawW) / 2 + offsetX;
  const y = (TSHIRT_SIZE - drawH) / 2 + offsetY;
  return { x, y, w: drawW, h: drawH };
}

/**
 * Renders ONLY the exportable 512x512 T-shirt pixels (no guide lines or checkerboards)
 * onto the provided 512x512 2D canvas context.
 */
export function renderExportTShirtToContext(
  ctx: CanvasRenderingContext2D,
  state: TShirtRenderState
): void {
  ctx.clearRect(0, 0, TSHIRT_SIZE, TSHIRT_SIZE);

  if (state.bgMode === 'solid') {
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, TSHIRT_SIZE, TSHIRT_SIZE);
  }

  if (state.image && state.imageWidth > 0 && state.imageHeight > 0) {
    const rect = computeImageRect(
      state.imageWidth,
      state.imageHeight,
      state.scalePct,
      state.offsetX,
      state.offsetY
    );
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(state.image, rect.x, rect.y, rect.w, rect.h);
  }
}

/**
 * Builds an offscreen 512x512 export canvas ready for canvas.toBlob / PNG download.
 */
export function buildExportTShirtCanvas(state: TShirtRenderState): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = TSHIRT_SIZE;
  out.height = TSHIRT_SIZE;
  const ctx = out.getContext('2d');
  if (ctx) {
    renderExportTShirtToContext(ctx, state);
  }
  return out;
}

/**
 * Creates a clean transparent-background sample crest so first-time visitors immediately see
 * transparency, solid background fills, scaling, and the safe-area guide before uploading.
 */
function createSampleCrestCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 400;
  c.height = 400;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.clearRect(0, 0, 400, 400);

  // Outer shield badge
  ctx.save();
  const grad = ctx.createLinearGradient(70, 40, 330, 360);
  grad.addColorStop(0, '#7c3aed');
  grad.addColorStop(1, '#06b6d4');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(200, 36);
  ctx.lineTo(334, 88);
  ctx.lineTo(314, 240);
  ctx.quadraticCurveTo(286, 326, 200, 368);
  ctx.quadraticCurveTo(114, 326, 86, 240);
  ctx.lineTo(66, 88);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Inner geometric lightning emblem
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(216, 102);
  ctx.lineTo(150, 212);
  ctx.lineTo(202, 212);
  ctx.lineTo(182, 304);
  ctx.lineTo(256, 186);
  ctx.lineTo(204, 186);
  ctx.closePath();
  ctx.fill();

  // Subtle ribbon banner text
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(108, 250, 184, 34);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(108, 250, 184, 34);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BLOX SQUAD', 200, 268);
  ctx.restore();

  return c;
}

interface RobloxClassicTShirtMakerProps {
  onNavigate?: (path: string) => void;
}

export default function RobloxClassicTShirtMaker({ onNavigate }: RobloxClassicTShirtMakerProps) {
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sampleCanvas] = useState<HTMLCanvasElement | null>(() => {
    if (typeof document === 'undefined') return null;
    return createSampleCrestCanvas();
  });

  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>('Sample Crest (Transparent PNG)');
  const [isUsingSample, setIsUsingSample] = useState<boolean>(true);

  const [scalePct, setScalePct] = useState<number>(72);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [bgMode, setBgMode] = useState<'transparent' | 'solid'>('transparent');
  const [bgColor, setBgColor] = useState<string>('#1e293b');
  const [hexInput, setHexInput] = useState<string>('#1e293b');
  const [showSafeGuide, setShowSafeGuide] = useState<boolean>(true);
  const [mannequinShirtColor, setMannequinShirtColor] = useState<string>('#334155');
  const [isDraggingCanvas, setIsDraggingCanvas] = useState<boolean>(false);
  const [isDragOverDropzone, setIsDragOverDropzone] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    startOffsetX: number;
    startOffsetY: number;
  } | null>(null);

  const activeImage = useMemo<HTMLImageElement | HTMLCanvasElement | null>(() => {
    if (uploadedImg) return uploadedImg;
    if (isUsingSample && sampleCanvas) return sampleCanvas;
    return null;
  }, [uploadedImg, isUsingSample, sampleCanvas]);

  const activeDimensions = useMemo(() => {
    if (uploadedImg) {
      return { w: uploadedImg.naturalWidth, h: uploadedImg.naturalHeight };
    }
    if (isUsingSample && sampleCanvas) {
      return { w: sampleCanvas.width, h: sampleCanvas.height };
    }
    return { w: 0, h: 0 };
  }, [uploadedImg, isUsingSample, sampleCanvas]);

  const imageBounds = useMemo(() => {
    if (!activeImage || activeDimensions.w === 0 || activeDimensions.h === 0) return null;
    return computeImageRect(activeDimensions.w, activeDimensions.h, scalePct, offsetX, offsetY);
  }, [activeImage, activeDimensions, scalePct, offsetX, offsetY]);

  const extendsOutsideSafeArea = useMemo(() => {
    if (!imageBounds) return false;
    const margin = 2;
    return (
      imageBounds.x < SAFE_AREA_RECT.x - margin ||
      imageBounds.y < SAFE_AREA_RECT.y - margin ||
      imageBounds.x + imageBounds.w > SAFE_AREA_RECT.x + SAFE_AREA_RECT.w + margin ||
      imageBounds.y + imageBounds.h > SAFE_AREA_RECT.y + SAFE_AREA_RECT.h + margin
    );
  }, [imageBounds]);

  // Calculate exact scale % so the active image fits tightly inside the 384x384 safe box
  const fitInsideSafeScalePct = useMemo(() => {
    if (activeDimensions.w === 0 || activeDimensions.h === 0) return 75;
    // Since 100% fits the longer edge inside 512px, safe area (384px) is exactly 75%
    return 75;
  }, [activeDimensions]);

  const handleLoadImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setStatusNote('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setUploadedImg(img);
        setIsUsingSample(false);
        setFileName(file.name);
        // Default new uploads centered inside the safe area (75%) so logos aren't immediately clipped
        setScalePct(75);
        setOffsetX(0);
        setOffsetY(0);
        setStatusNote(`Loaded "${file.name}" (${img.naturalWidth} × ${img.naturalHeight} px) locally in your browser.`);
      };
      img.onerror = () => {
        setStatusNote('Could not decode that image file in the browser. Try another PNG, JPG, or WebP.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleLoadImageFile(file);
    }
    e.target.value = '';
  };

  const handleDropOnEditor = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverDropzone(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleLoadImageFile(file);
    }
  };

  // Draw live 512x512 Editor Canvas + Safe-Area Guide + Avatar Preview
  useEffect(() => {
    const renderState: TShirtRenderState = {
      image: activeImage,
      imageWidth: activeDimensions.w,
      imageHeight: activeDimensions.h,
      scalePct,
      offsetX,
      offsetY,
      bgMode,
      bgColor,
    };

    // 1. Editor Canvas (with checkerboard + optional safe-area guide)
    const ed = editorCanvasRef.current;
    if (ed) {
      const ctx = ed.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, TSHIRT_SIZE, TSHIRT_SIZE);

        // Checkerboard background for transparent areas
        const cell = 16;
        for (let y = 0; y < TSHIRT_SIZE; y += cell) {
          for (let x = 0; x < TSHIRT_SIZE; x += cell) {
            const dark = ((x / cell + y / cell) & 1) === 0;
            ctx.fillStyle = dark ? '#111827' : '#1b2436';
            ctx.fillRect(x, y, cell, cell);
          }
        }

        // Composite actual export pixels onto checkerboard
        const exportCanvas = buildExportTShirtCanvas(renderState);
        ctx.drawImage(exportCanvas, 0, 0);

        // Visual-only Safe Area Guide (NEVER included in exported PNG)
        if (showSafeGuide) {
          const { x: sx, y: sy, w: sw, h: sh } = SAFE_AREA_RECT;

          // Subtle shaded outer trim zone outside the safe area
          ctx.save();
          ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
          ctx.fillRect(0, 0, TSHIRT_SIZE, sy); // top strip
          ctx.fillRect(0, sy + sh, TSHIRT_SIZE, TSHIRT_SIZE - (sy + sh)); // bottom strip
          ctx.fillRect(0, sy, sx, sh); // left strip
          ctx.fillRect(sx + sw, sy, TSHIRT_SIZE - (sx + sw), sh); // right strip

          // Outer trim warning label
          ctx.fillStyle = 'rgba(251, 191, 36, 0.92)';
          ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('OUTER MARGIN — MAY CLIP ON TORSO EDGES', TSHIRT_SIZE / 2, 24);

          // Dashed safe area box
          ctx.setLineDash([8, 6]);
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#22d3ee';
          ctx.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2);
          ctx.setLineDash([]);

          // Crisp corner brackets
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 3;
          const b = 18;
          // Top-left
          ctx.beginPath();
          ctx.moveTo(sx, sy + b);
          ctx.lineTo(sx, sy);
          ctx.lineTo(sx + b, sy);
          ctx.stroke();
          // Top-right
          ctx.beginPath();
          ctx.moveTo(sx + sw - b, sy);
          ctx.lineTo(sx + sw, sy);
          ctx.lineTo(sx + sw, sy + b);
          ctx.stroke();
          // Bottom-left
          ctx.beginPath();
          ctx.moveTo(sx, sy + sh - b);
          ctx.lineTo(sx, sy + sh);
          ctx.lineTo(sx + b, sy + sh);
          ctx.stroke();
          // Bottom-right
          ctx.beginPath();
          ctx.moveTo(sx + sw - b, sy + sh);
          ctx.lineTo(sx + sw, sy + sh);
          ctx.lineTo(sx + sw, sy + sh - b);
          ctx.stroke();

          // Safe area badge pill at top of inner safe box
          ctx.fillStyle = 'rgba(8, 51, 68, 0.85)';
          ctx.fillRect(sx + 68, sy + 8, 248, 22);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx + 68, sy + 8, 248, 22);
          ctx.fillStyle = '#a5f3fc';
          ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('TORSO FRONT SAFE AREA (384 × 384)', TSHIRT_SIZE / 2, sy + 23);

          // Subtle center crosshair
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(TSHIRT_SIZE / 2 - 10, TSHIRT_SIZE / 2);
          ctx.lineTo(TSHIRT_SIZE / 2 + 10, TSHIRT_SIZE / 2);
          ctx.moveTo(TSHIRT_SIZE / 2, TSHIRT_SIZE / 2 - 10);
          ctx.lineTo(TSHIRT_SIZE / 2, TSHIRT_SIZE / 2 + 10);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 2. Blocky R6 Front Torso Avatar Preview
    const pv = previewCanvasRef.current;
    if (pv) {
      const pctx = pv.getContext('2d');
      if (pctx) {
        const pw = pv.width;
        const ph = pv.height;
        pctx.clearRect(0, 0, pw, ph);
        pctx.fillStyle = '#090913';
        pctx.fillRect(0, 0, pw, ph);

        const exportCanvas = buildExportTShirtCanvas(renderState);

        // Draw blocky R6 front avatar proportions centered in preview canvas
        const skin = '#e2c4a8';
        const pantsColor = '#1e293b';

        const cx = pw / 2;
        const headW = 46;
        const headH = 46;
        const torsoW = 92;
        const torsoH = 92;
        const limbW = 44;
        const limbH = 92;

        const headX = cx - headW / 2;
        const headY = 18;
        const torsoX = cx - torsoW / 2;
        const torsoY = headY + headH + 4;
        const leftArmX = torsoX - limbW - 3;
        const rightArmX = torsoX + torsoW + 3;
        const legY = torsoY + torsoH + 3;
        const leftLegX = torsoX;
        const rightLegX = torsoX + torsoW / 2 + 1;

        // Head + subtle classic face
        pctx.fillStyle = skin;
        pctx.fillRect(headX, headY, headW, headH);
        pctx.fillStyle = '#1e293b';
        pctx.fillRect(headX + 13, headY + 17, 5, 6);
        pctx.fillRect(headX + 28, headY + 17, 5, 6);
        pctx.fillRect(headX + 17, headY + 30, 12, 2.5);

        // Arms & Torso base shirt (classic T-shirt overlays only the torso front!)
        pctx.fillStyle = mannequinShirtColor;
        pctx.fillRect(leftArmX, torsoY, limbW, limbH);
        pctx.fillRect(rightArmX, torsoY, limbW, limbH);
        pctx.fillRect(torsoX, torsoY, torsoW, torsoH);

        // Legs
        pctx.fillStyle = pantsColor;
        pctx.fillRect(leftLegX, legY, torsoW / 2 - 1, limbH * 0.72);
        pctx.fillRect(rightLegX, legY, torsoW / 2 - 1, limbH * 0.72);

        // Project the 512x512 Classic T-Shirt front image onto Torso Front
        // Note: on Roblox torsos, outer edge margins clip near rounded bevels/edges;
        // we draw the central 512x512 graphic mapped to Torso Front and outline the safe zone.
        pctx.imageSmoothingEnabled = true;
        pctx.imageSmoothingQuality = 'high';
        pctx.drawImage(exportCanvas, 0, 0, TSHIRT_SIZE, TSHIRT_SIZE, torsoX, torsoY, torsoW, torsoH);

        // Block outlines
        pctx.strokeStyle = 'rgba(255,255,255,0.22)';
        pctx.lineWidth = 1;
        pctx.strokeRect(headX + 0.5, headY + 0.5, headW - 1, headH - 1);
        pctx.strokeRect(torsoX + 0.5, torsoY + 0.5, torsoW - 1, torsoH - 1);
        pctx.strokeRect(leftArmX + 0.5, torsoY + 0.5, limbW - 1, limbH - 1);
        pctx.strokeRect(rightArmX + 0.5, torsoY + 0.5, limbW - 1, limbH - 1);
        pctx.strokeRect(leftLegX + 0.5, legY + 0.5, torsoW / 2 - 2, limbH * 0.72 - 1);
        pctx.strokeRect(rightLegX + 0.5, legY + 0.5, torsoW / 2 - 2, limbH * 0.72 - 1);

        // Optional subtle cyan dashed safe-area indicator on avatar torso
        if (showSafeGuide) {
          const insetX = (SAFE_AREA_RECT.x / TSHIRT_SIZE) * torsoW;
          const insetY = (SAFE_AREA_RECT.y / TSHIRT_SIZE) * torsoH;
          const safeW = (SAFE_AREA_RECT.w / TSHIRT_SIZE) * torsoW;
          const safeH = (SAFE_AREA_RECT.h / TSHIRT_SIZE) * torsoH;
          pctx.setLineDash([4, 3]);
          pctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
          pctx.strokeRect(torsoX + insetX, torsoY + insetY, safeW, safeH);
          pctx.setLineDash([]);
        }

        // Caption
        pctx.fillStyle = '#cbd5e1';
        pctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
        pctx.textAlign = 'center';
        pctx.fillText('AVATAR FRONT TORSO PREVIEW', cx, ph - 12);
      }
    }
  }, [activeImage, activeDimensions, scalePct, offsetX, offsetY, bgMode, bgColor, showSafeGuide, mannequinShirtColor]);

  // Interactive pointer drag on canvas to move image
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCanvas(true);
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startOffsetX: offsetX,
      startOffsetY: offsetY,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingCanvas || !dragOriginRef.current || !editorCanvasRef.current) return;
    const rect = editorCanvasRef.current.getBoundingClientRect();
    const scaleRatio = TSHIRT_SIZE / Math.max(1, rect.width);
    const dx = Math.round((e.clientX - dragOriginRef.current.clientX) * scaleRatio);
    const dy = Math.round((e.clientY - dragOriginRef.current.clientY) * scaleRatio);
    setOffsetX(Math.max(-320, Math.min(320, dragOriginRef.current.startOffsetX + dx)));
    setOffsetY(Math.max(-320, Math.min(320, dragOriginRef.current.startOffsetY + dy)));
  };

  const handleCanvasPointerUp = () => {
    setIsDraggingCanvas(false);
    dragOriginRef.current = null;
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val.trim())) {
      setBgColor(val.trim());
    }
  };

  const handleDownloadPng = () => {
    const renderState: TShirtRenderState = {
      image: activeImage,
      imageWidth: activeDimensions.w,
      imageHeight: activeDimensions.h,
      scalePct,
      offsetX,
      offsetY,
      bgMode,
      bgColor,
    };
    const outCanvas = buildExportTShirtCanvas(renderState);
    outCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'roblox-classic-tshirt-512x512.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusNote(
        `Exported exact ${TSHIRT_SIZE} × ${TSHIRT_SIZE} px PNG (${bgMode === 'transparent' ? 'transparent alpha background' : `solid ${bgColor} fill`}, guide lines omitted).`
      );
    }, 'image/png');
  };

  const handleLoadSampleAgain = () => {
    setUploadedImg(null);
    setIsUsingSample(true);
    setFileName('Sample Crest (Transparent PNG)');
    setScalePct(72);
    setOffsetX(0);
    setOffsetY(0);
    setStatusNote('Loaded built-in transparent sample crest.');
  };

  const handleClearImage = () => {
    setUploadedImg(null);
    setIsUsingSample(false);
    setFileName('No image loaded (solid background only)');
    setStatusNote('Cleared artwork layer. Upload an image or pick a solid background color.');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition"
          >
            <ImagePlus className="w-4 h-4" />
            {uploadedImg ? 'Replace Image' : 'Upload Graphic (In-Browser)'}
          </button>

          <button
            type="button"
            onClick={() => setShowSafeGuide((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              showSafeGuide
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            {showSafeGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showSafeGuide ? 'Safe-Area Guide: ON' : 'Safe-Area Guide: OFF'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/tools/roblox-shirt-pants-template-maker')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0c0c19] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white transition"
            >
              <Shirt className="w-3.5 h-3.5 text-violet-300" />
              Need full-torso wrapping? Shirt &amp; Pants Maker
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition"
          >
            <Download className="w-4 h-4" />
            Download 512×512 PNG
          </button>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Controls (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          {/* Active Image Summary + Presets */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Artwork Layer</p>
                <p className="text-xs font-medium text-white truncate mt-0.5">{fileName}</p>
                {activeDimensions.w > 0 && (
                  <p className="text-[11px] text-slate-400 font-mono">
                    Source: {activeDimensions.w} × {activeDimensions.h} px → Output: 512 × 512 px
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {!isUsingSample && (
                  <button
                    type="button"
                    onClick={handleLoadSampleAgain}
                    title="Load transparent sample crest"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10 transition"
                  >
                    <Sparkles className="w-3 h-3 text-violet-300" />
                    Sample
                  </button>
                )}
                {activeImage && (
                  <button
                    type="button"
                    onClick={handleClearImage}
                    title="Clear artwork"
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/25 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-200 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Scale & Position Sliders */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-200">Scale</span>
                  <span className="font-mono text-cyan-300">{scalePct}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={250}
                  value={scalePct}
                  onChange={(e) => setScalePct(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
                <div className="grid grid-cols-3 gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setScalePct(fitInsideSafeScalePct);
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
                  >
                    <Minimize2 className="w-3 h-3" />
                    Fit Safe Box
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScalePct(100);
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#0c0c19] px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-white/25 transition"
                  >
                    <Maximize2 className="w-3 h-3" />
                    Fit 512×512
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#0c0c19] px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-white/25 transition"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Center
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>Horizontal (X)</span>
                    <span className="font-mono">{offsetX}px</span>
                  </div>
                  <input
                    type="range"
                    min={-240}
                    max={240}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>Vertical (Y)</span>
                    <span className="font-mono">{offsetY}px</span>
                  </div>
                  <input
                    type="range"
                    min={-240}
                    max={240}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Move className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                Tip: Drag directly on the 512 × 512 canvas to position your image smoothly.
              </p>
            </div>
          </div>

          {/* Background Colour Fill (behind transparent images) */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-violet-300" />
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Background Fill
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-white/10 bg-[#0c0c19] p-0.5">
                <button
                  type="button"
                  onClick={() => setBgMode('transparent')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    bgMode === 'transparent'
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Transparent PNG
                </button>
                <button
                  type="button"
                  onClick={() => setBgMode('solid')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    bgMode === 'solid'
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Solid Fill
                </button>
              </div>
            </div>

            {bgMode === 'transparent' ? (
              <p className="text-xs text-slate-300 leading-relaxed">
                Alpha transparency preserved — only your graphic is saved, letting the player&apos;s underlying Roblox shirt color show around your chest art.
              </p>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {BG_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => {
                        setBgColor(swatch);
                        setHexInput(swatch);
                      }}
                      aria-label={`Set background fill ${swatch}`}
                      className={`w-7 h-7 rounded-lg border transition ${
                        bgColor.toLowerCase() === swatch.toLowerCase()
                          ? 'border-white ring-2 ring-violet-400 scale-105'
                          : 'border-white/20 hover:border-white/60'
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Custom background fill color"
                    value={bgColor}
                    onChange={(e) => {
                      setBgColor(e.target.value);
                      setHexInput(e.target.value);
                    }}
                    className="h-9 w-11 rounded-lg border border-white/15 bg-[#0c0c19] cursor-pointer"
                  />
                  <input
                    type="text"
                    aria-label="Hex background color"
                    value={hexInput}
                    onChange={(e) => handleHexChange(e.target.value)}
                    placeholder="#1e293b"
                    className="flex-1 rounded-lg border border-white/10 bg-[#0c0c19] px-3 py-1.5 font-mono text-xs text-white focus:border-violet-400 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Safe-Area Warning Card */}
          <div
            className={`rounded-2xl border p-4 space-y-1.5 ${
              extendsOutsideSafeArea
                ? 'border-amber-400/45 bg-amber-500/12'
                : 'border-cyan-400/25 bg-cyan-500/8'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  extendsOutsideSafeArea ? 'text-amber-300' : 'text-cyan-300'
                }`}
              />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className={`font-bold ${extendsOutsideSafeArea ? 'text-amber-200' : 'text-cyan-200'}`}>
                  {extendsOutsideSafeArea
                    ? 'Artwork Extends Outside Torso Safe Area'
                    : 'Safe-Area Guide (384 × 384 px Center)'}
                </p>
                <p className="text-slate-200">
                  Classic T-shirts sit on the front torso mesh. Important logos, crests, or text placed outside the cyan safe zone can be <strong className="text-white">cropped or cut off in-game</strong> around torso edges and R15 bevels.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 512x512 Interactive Canvas + Blocky Torso Front Preview (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOverDropzone(true);
            }}
            onDragLeave={() => setIsDragOverDropzone(false)}
            onDrop={handleDropOnEditor}
            className={`rounded-2xl border bg-[#141426] p-4 space-y-3 transition ${
              isDragOverDropzone ? 'border-cyan-400 ring-2 ring-cyan-400/30' : 'border-white/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  512 × 512 Classic T-Shirt Canvas
                </h2>
                <p className="text-xs text-slate-400">
                  Drop an image here or drag artwork to center inside the cyan safe-area box
                </p>
              </div>
              <span className="rounded-md border border-white/10 bg-[#0c0c19] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                512 × 512 px PNG
              </span>
            </div>

            <div className="flex justify-center rounded-xl border border-white/10 bg-[#090913] p-3">
              <canvas
                ref={editorCanvasRef}
                width={TSHIRT_SIZE}
                height={TSHIRT_SIZE}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className="block w-full max-w-[440px] aspect-square cursor-grab active:cursor-grabbing touch-none rounded-lg border border-white/15"
              />
            </div>

            {statusNote && (
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                {statusNote}
              </div>
            )}
          </div>

          {/* Blocky R6 Front Torso Preview */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">Avatar Torso Front Preview</h2>
                <p className="text-xs text-slate-400">
                  Preview how your T-shirt sits on the front chest over an underlying shirt color
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 mr-1">Base Tee:</span>
                {MANNEQUIN_SHIRT_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.label}
                    aria-label={`Mannequin base shirt ${c.label}`}
                    onClick={() => setMannequinShirtColor(c.hex)}
                    className={`w-5 h-5 rounded-md border transition ${
                      mannequinShirtColor === c.hex
                        ? 'border-white ring-1 ring-cyan-400 scale-110'
                        : 'border-white/25 hover:border-white/60'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-center rounded-xl border border-white/10 bg-[#090913] p-3">
              <canvas
                ref={previewCanvasRef}
                width={320}
                height={250}
                className="block w-full max-w-[320px] aspect-[320/250] rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Honest On-Page Creator Dashboard & Roblox Fee Disclosure */}
      <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 sm:p-5 space-y-2">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            <p className="font-bold text-amber-200">
              Important Roblox Upload &amp; Publishing Notice (100% Browser-Only Tool)
            </p>
            <p>
              This maker only creates your <strong className="text-white">512 × 512 PNG</strong> classic T-shirt file locally in your browser — nothing is uploaded to any server.
              Uploading happens directly on <strong className="text-white">Roblox&apos;s Creator Dashboard</strong> under Roblox&apos;s current fee and verification rules (including Roblox&apos;s{' '}
              <strong className="text-white">upload fee and publishing advance</strong> to list classic clothing for sale — check Creator Dashboard for current amounts).
            </p>
            <p>
              To sell classic clothing on the Roblox Marketplace, Roblox requires{' '}
              <strong className="text-white">ID verification</strong> (or a linked verified parent account),{' '}
              <strong className="text-white">2-step verification</strong>, and an active{' '}
              <strong className="text-white">Plus/Premium subscription</strong>. You can preview and test your exported 512 × 512 PNG{' '}
              <strong className="text-white">free in Roblox Studio</strong> before uploading on Creator Dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
