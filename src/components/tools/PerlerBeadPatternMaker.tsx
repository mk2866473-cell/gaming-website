/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileText,
  Grid,
  Hash,
  ImagePlus,
  Info,
  Layers,
  Palette,
  Sparkles,
} from 'lucide-react';
import {
  BEAD_PALETTES,
  BOARD_PRESETS,
  BRAND_LABELS,
  BeadBrand,
  BeadColor,
  BeadPatternResult,
  PEGBOARD_SIDE,
  convertRgbaToBeadPattern,
} from '../../utils/perlerBeadData';

type CropMode = 'contain' | 'cover';
type BackdropChoice = 'white' | 'black' | 'sky';

function getContrastTextColor(r: number, g: number, b: number): string {
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.56 ? '#0f172a' : '#ffffff';
}

/**
 * Generates an attractive retro pixel gem / heart crest on a transparent canvas so first-time
 * visitors see a crisp 29×29 pegboard pattern and real bead shopping list immediately.
 */
function createStarterSpriteCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 29;
  c.height = 29;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.fillStyle = '#F1F2EC';
  ctx.fillRect(0, 0, 29, 29);

  // Subtle checkerboard light accent sky frame
  ctx.fillStyle = '#78B2DF';
  for (let y = 1; y <= 27; y++) {
    for (let x = 1; x <= 27; x++) {
      if (x === 1 || x === 27 || y === 1 || y === 27) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // Pixel heart silhouette (centered in 29×29)
  const heartRows = [
    '....RRRRR...RRRRR....',
    '...RRRRRRR.RRRRRRR...',
    '..RRRHHHRRRRRRRRRRR..',
    '..RRHHHHHRRRRRRRRRR..',
    '..RRHHHRRRRRRRRRRRR..',
    '..RRRRRRRRRRRRRRRRR..',
    '..RRRRRRRRRRRRRRRRR..',
    '...RRRRRRRRRRRRRRR...',
    '....RRRRRRRRRRRRR....',
    '.....RRRRRRRRRRR.....',
    '......RRRRRRRRR......',
    '.......RRRRRRR.......',
    '........RRRRR........',
    '.........RRR.........',
    '..........R..........',
  ];

  const startX = 4;
  const startY = 7;
  for (let row = 0; row < heartRows.length; row++) {
    const line = heartRows[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === '.') continue;
      // Dark outline border check
      ctx.fillStyle = ch === 'H' ? '#F4B7CE' : '#BC2832';
      ctx.fillRect(startX + col, startY + row, 1, 1);
    }
  }

  // Crown accent at top
  ctx.fillStyle = '#F4C82D';
  ctx.fillRect(10, 4, 9, 2);
  ctx.fillRect(10, 3, 2, 1);
  ctx.fillRect(13, 2, 3, 2);
  ctx.fillRect(17, 3, 2, 1);

  return c;
}

/**
 * Draws the quantized bead pattern onto an output canvas context at arbitrary cell size.
 */
function renderPatternToCanvas(
  ctx: CanvasRenderingContext2D,
  pattern: BeadPatternResult,
  options: {
    originX: number;
    originY: number;
    cellSize: number;
    showGrid: boolean;
    showSymbols: boolean;
    roundBeads: boolean;
    boardSeamColor?: string;
    sheetBg?: string;
  }
) {
  const {
    originX,
    originY,
    cellSize,
    showGrid,
    showSymbols,
    roundBeads,
    boardSeamColor = '#22d3ee',
    sheetBg = '#0b101d',
  } = options;

  const gridW = pattern.width * cellSize;
  const gridH = pattern.height * cellSize;

  ctx.save();
  ctx.fillStyle = sheetBg;
  ctx.fillRect(originX, originY, gridW, gridH);

  for (let y = 0; y < pattern.height; y++) {
    for (let x = 0; x < pattern.width; x++) {
      const cell = pattern.cells[y * pattern.width + x];
      const cx = originX + x * cellSize;
      const cy = originY + y * cellSize;

      ctx.fillStyle = cell.hex;
      if (roundBeads) {
        const radius = cellSize * 0.45;
        ctx.beginPath();
        ctx.arc(cx + cellSize / 2, cy + cellSize / 2, radius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle fuse-bead center hole when cells are large enough
        if (!showSymbols && cellSize >= 12) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
          ctx.beginPath();
          ctx.arc(cx + cellSize / 2, cy + cellSize / 2, Math.max(1.2, cellSize * 0.14), 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillRect(cx, cy, cellSize, cellSize);
      }

      if (showSymbols && cellSize >= 11) {
        const idx = pattern.colorIndexByCode[cell.code];
        ctx.fillStyle = getContrastTextColor(cell.r, cell.g, cell.b);
        const fontSize = idx >= 10 ? Math.max(6, Math.floor(cellSize * 0.42)) : Math.max(7, Math.floor(cellSize * 0.48));
        ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx), cx + cellSize / 2, cy + cellSize / 2 + 0.5);
      }
    }
  }

  // Thin cell lines + thicker 29×29 pegboard divider seams
  if (showGrid) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 0.75;
    for (let x = 0; x <= pattern.width; x++) {
      const px = originX + x * cellSize;
      ctx.beginPath();
      ctx.moveTo(px, originY);
      ctx.lineTo(px, originY + gridH);
      ctx.stroke();
    }
    for (let y = 0; y <= pattern.height; y++) {
      const py = originY + y * cellSize;
      ctx.beginPath();
      ctx.moveTo(originX, py);
      ctx.lineTo(originX + gridW, py);
      ctx.stroke();
    }
  }

  // 29×29 Pegboard seam dividers (highlighted cleanly on multi-board designs)
  ctx.strokeStyle = boardSeamColor;
  ctx.lineWidth = 2;
  for (let bx = PEGBOARD_SIDE; bx < pattern.width; bx += PEGBOARD_SIDE) {
    const px = originX + bx * cellSize;
    ctx.beginPath();
    ctx.moveTo(px, originY);
    ctx.lineTo(px, originY + gridH);
    ctx.stroke();
  }
  for (let by = PEGBOARD_SIDE; by < pattern.height; by += PEGBOARD_SIDE) {
    const py = originY + by * cellSize;
    ctx.beginPath();
    ctx.moveTo(originX, py);
    ctx.lineTo(originX + gridW, py);
    ctx.stroke();
  }

  // Outer border
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(originX, originY, gridW, gridH);
  ctx.restore();
}

export default function PerlerBeadPatternMaker() {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [starterCanvas] = useState<HTMLCanvasElement | null>(() => {
    if (typeof document === 'undefined') return null;
    return createStarterSpriteCanvas();
  });

  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>('Starter Heart Crest (29×29)');

  const [brand, setBrand] = useState<BeadBrand>('perler');
  const [boardsX, setBoardsX] = useState<number>(1);
  const [boardsY, setBoardsY] = useState<number>(1);
  const [dithering, setDithering] = useState<boolean>(false);
  const [cropMode, setCropMode] = useState<CropMode>('contain');
  const [backdropChoice, setBackdropChoice] = useState<BackdropChoice>('white');

  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showSymbols, setShowSymbols] = useState<boolean>(true);
  const [roundBeads, setRoundBeads] = useState<boolean>(true);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [copiedList, setCopiedList] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    row: number;
    col: number;
    color: BeadColor;
    legendIndex: number;
    boardNum: number;
  } | null>(null);

  const widthBeads = boardsX * PEGBOARD_SIDE;
  const heightBeads = boardsY * PEGBOARD_SIDE;

  const activeSource = useMemo<HTMLImageElement | HTMLCanvasElement | null>(() => {
    return uploadedImg ?? starterCanvas;
  }, [uploadedImg, starterCanvas]);

  const backdropRgb = useMemo<[number, number, number]>(() => {
    if (backdropChoice === 'black') return [28, 29, 34];
    if (backdropChoice === 'sky') return [120, 178, 223];
    return [244, 244, 240];
  }, [backdropChoice]);

  // Quantize active image at exact (widthBeads × heightBeads) whenever settings change
  const pattern = useMemo<BeadPatternResult | null>(() => {
    if (typeof document === 'undefined' || !activeSource) return null;

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = widthBeads;
    sampleCanvas.height = heightBeads;
    const sctx = sampleCanvas.getContext('2d');
    if (!sctx) return null;

    // Fill backdrop behind image in case source has alpha or letterbox bars
    sctx.fillStyle = `rgb(${backdropRgb[0]}, ${backdropRgb[1]}, ${backdropRgb[2]})`;
    sctx.fillRect(0, 0, widthBeads, heightBeads);

    const srcW = activeSource instanceof HTMLImageElement ? activeSource.naturalWidth : activeSource.width;
    const srcH = activeSource instanceof HTMLImageElement ? activeSource.naturalHeight : activeSource.height;

    if (srcW > 0 && srcH > 0) {
      const scale =
        cropMode === 'cover'
          ? Math.max(widthBeads / srcW, heightBeads / srcH)
          : Math.min(widthBeads / srcW, heightBeads / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const dx = (widthBeads - drawW) / 2;
      const dy = (heightBeads - drawH) / 2;

      // Preserve crisp pixel art if upscaling tiny sprites, smooth downsampling for photos
      sctx.imageSmoothingEnabled = srcW > widthBeads || srcH > heightBeads;
      sctx.imageSmoothingQuality = 'medium';
      sctx.drawImage(activeSource, dx, dy, drawW, drawH);
    }

    const imageData = sctx.getImageData(0, 0, widthBeads, heightBeads);
    return convertRgbaToBeadPattern(imageData.data, widthBeads, heightBeads, brand, {
      dithering,
      backdropRgb,
    });
  }, [activeSource, widthBeads, heightBeads, brand, dithering, cropMode, backdropRgb]);

  // Keep canvas sizing sharp for interactive inspection
  const previewCellSize = useMemo(() => {
    const maxDim = Math.max(widthBeads, heightBeads);
    if (maxDim <= 29) return 22;
    if (maxDim <= 58) return 14;
    return 10;
  }, [widthBeads, heightBeads]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !pattern) return;

    canvas.width = pattern.width * previewCellSize;
    canvas.height = pattern.height * previewCellSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderPatternToCanvas(ctx, pattern, {
      originX: 0,
      originY: 0,
      cellSize: previewCellSize,
      showGrid,
      showSymbols,
      roundBeads,
      boardSeamColor: '#22d3ee',
      sheetBg: '#090d16',
    });
  }, [pattern, previewCellSize, showGrid, showSymbols, roundBeads]);

  const handleLoadImage = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setStatusNote('Please choose a valid PNG, JPG, WebP, or SVG image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setUploadedImg(img);
        setFileName(file.name);
        setStatusNote(`Converted "${file.name}" (${img.naturalWidth}×${img.naturalHeight} px) locally in your browser.`);
      };
      img.onerror = () => {
        setStatusNote('Unable to read that image in your browser. Try another PNG or JPG.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !pattern) return;
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * pattern.width);
    const row = Math.floor(((e.clientY - rect.top) / rect.height) * pattern.height);
    if (col < 0 || col >= pattern.width || row < 0 || row >= pattern.height) {
      setHoveredCell(null);
      return;
    }
    const color = pattern.cells[row * pattern.width + col];
    const legendIndex = pattern.colorIndexByCode[color.code];
    const bx = Math.floor(col / PEGBOARD_SIDE);
    const by = Math.floor(row / PEGBOARD_SIDE);
    const boardNum = by * pattern.boardsX + bx + 1;
    setHoveredCell({ row: row + 1, col: col + 1, color, legendIndex, boardNum });
  };

  const handlePresetSelect = (bx: number, by: number) => {
    setBoardsX(bx);
    setBoardsY(by);
  };

  const handleCopyShoppingList = async () => {
    if (!pattern) return;
    const lines = [
      `Perler Bead Pattern — ${BRAND_LABELS[pattern.brand].name} (${pattern.width}×${pattern.height}, ${pattern.totalBoards} pegboards, ${pattern.totalBeads} beads)`,
      '',
      ...pattern.shoppingList.map(
        (item) => `#${item.index} | ${item.color.code} ${item.color.name}: ${item.count} beads (+10% margin: ${item.withSpare})`
      ),
      '',
      `Total: ${pattern.totalBeads} beads across ${pattern.shoppingList.length} colours.`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedList(true);
      setTimeout(() => setCopiedList(false), 2000);
    } catch {
      setStatusNote('Copy failed — use the PDF or PNG download instead.');
    }
  };

  /**
   * Builds a printable high-res PNG sheet containing the bead grid + pegboard seams + compact key.
   */
  const handleDownloadPrintablePng = () => {
    if (!pattern) return;
    const cellSize = pattern.width <= 29 ? 28 : pattern.width <= 58 ? 20 : 14;
    const margin = 44;
    const headerH = 68;
    const gridW = pattern.width * cellSize;
    const gridH = pattern.height * cellSize;

    const cols = Math.max(2, Math.min(4, Math.floor(Math.max(gridW, 640) / 210)));
    const rows = Math.ceil(pattern.shoppingList.length / cols);
    const legendH = Math.max(80, rows * 24 + 54);

    const sheetW = Math.max(gridW + margin * 2, 760);
    const sheetH = margin + headerH + gridH + legendH + margin;

    const out = document.createElement('canvas');
    out.width = sheetW;
    out.height = sheetH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // White print-friendly paper sheet
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Header
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(
      `Perler Bead Pattern (${BRAND_LABELS[pattern.brand].name})`,
      margin,
      margin + 18
    );

    ctx.fillStyle = '#475569';
    ctx.font = '13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(
      `Size: ${pattern.width}×${pattern.height} beads • ${pattern.totalBoards} pegboard(s) (${pattern.boardsX}×${pattern.boardsY}) • ${pattern.totalBeads.toLocaleString()} total beads • ${pattern.shoppingList.length} colours`,
      margin,
      margin + 42
    );

    const gridOriginX = Math.floor((sheetW - gridW) / 2);
    const gridOriginY = margin + headerH;

    renderPatternToCanvas(ctx, pattern, {
      originX: gridOriginX,
      originY: gridOriginY,
      cellSize,
      showGrid: true,
      showSymbols,
      roundBeads: true,
      boardSeamColor: '#dc2626',
      sheetBg: '#f8fafc',
    });

    // Legend / shopping key below pattern
    const legendY = gridOriginY + gridH + 28;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('Bead Shopping Key (Match counts & allow ~10% spare for mistakes)', margin, legendY);

    const colW = (sheetW - margin * 2) / cols;
    pattern.shoppingList.forEach((entry, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = margin + c * colW;
      const y = legendY + 18 + r * 24;

      // Color swatch
      ctx.fillStyle = entry.color.hex;
      ctx.fillRect(x, y, 15, 15);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, 15, 15);

      ctx.fillStyle = '#0f172a';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `#${entry.index} ${entry.color.code} ${entry.color.name} (${entry.count})`,
        x + 21,
        y + 11.5
      );
    });

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bead-pattern-${pattern.brand}-${pattern.width}x${pattern.height}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusNote(`Downloaded printable ${sheetW}×${sheetH} px PNG (${pattern.totalBeads.toLocaleString()} beads).`);
    }, 'image/png');
  };

  /**
   * Builds a clean multi-page print-friendly PDF (Page 1: Pattern grid; Page 2+: Shopping list)
   * 100% locally in the browser using jsPDF.
   */
  const handleDownloadPrintablePdf = () => {
    if (!pattern) return;

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth(); // 210mm
    const pageH = doc.internal.pageSize.getHeight(); // 297mm
    const margin = 14;

    // --- PAGE 1: Pattern Grid ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(15, 23, 42);
    doc.text('Perler Bead Printable Pattern', margin, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Brand: ${BRAND_LABELS[pattern.brand].name}   |   Grid: ${pattern.width} × ${pattern.height} beads (${pattern.boardsX}×${pattern.boardsY} pegboards = ${pattern.totalBoards} boards)   |   Total: ${pattern.totalBeads.toLocaleString()} beads`,
      margin,
      25
    );

    // High-DPI offscreen pattern image for crisp PDF embedding
    const cellPx = pattern.width <= 29 ? 26 : pattern.width <= 58 ? 18 : 13;
    const gridCanvas = document.createElement('canvas');
    gridCanvas.width = pattern.width * cellPx;
    gridCanvas.height = pattern.height * cellPx;
    const gctx = gridCanvas.getContext('2d');
    if (gctx) {
      renderPatternToCanvas(gctx, pattern, {
        originX: 0,
        originY: 0,
        cellSize: cellPx,
        showGrid: true,
        showSymbols,
        roundBeads: true,
        boardSeamColor: '#dc2626',
        sheetBg: '#ffffff',
      });
    }

    const availW = pageW - margin * 2;
    const availH = pageH - 64;
    const aspect = gridCanvas.width / Math.max(1, gridCanvas.height);
    let drawW = availW;
    let drawH = drawW / aspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * aspect;
    }
    const drawX = (pageW - drawW) / 2;
    const drawY = 32;

    doc.addImage(gridCanvas.toDataURL('image/png'), 'PNG', drawX, drawY, drawW, drawH);

    // Buying & Ironing Note at bottom of Page 1
    doc.setDrawColor(217, 119, 6);
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(margin, pageH - 25, availW, 14, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(146, 64, 14);
    doc.text('Note:', margin + 3, pageH - 19);
    doc.setFont('helvetica', 'normal');
    doc.text(
      'Match bead counts on page 2 before buying — allow a small ~10% spare margin for dropped or mis-ironed beads.',
      margin + 13,
      pageH - 19
    );
    doc.text(
      'Ironing tip: Cover with parchment paper and fuse with a dry medium iron (no steam) until beads bond evenly.',
      margin + 3,
      pageH - 14
    );

    // --- PAGE 2+: Bead Shopping List ---
    doc.addPage();
    let y = 18;

    const drawShoppingHeader = (continued: boolean) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(15, 23, 42);
      doc.text(
        continued ? 'Bead Shopping List (continued)' : `Bead Shopping List — ${BRAND_LABELS[pattern.brand].name}`,
        margin,
        y
      );
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Pattern: ${pattern.width}×${pattern.height} | Pegboards Needed: ${pattern.totalBoards} (29×29) | Total Beads: ${pattern.totalBeads.toLocaleString()} | Colours: ${pattern.shoppingList.length}`,
        margin,
        y
      );
      y += 7;

      // Table Header
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, availW, 7.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('#', margin + 2, y + 5.2);
      doc.text('Swatch', margin + 12, y + 5.2);
      doc.text('Code', margin + 28, y + 5.2);
      doc.text('Colour Name', margin + 48, y + 5.2);
      doc.text('Exact Qty', margin + 128, y + 5.2);
      doc.text('+10% Margin', margin + 155, y + 5.2);
      y += 9;
    };

    drawShoppingHeader(false);

    pattern.shoppingList.forEach((entry, idx) => {
      if (y > pageH - 22) {
        doc.addPage();
        y = 18;
        drawShoppingHeader(true);
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4.2, availW, 6.5, 'F');
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(String(entry.index), margin + 2, y);

      doc.setFillColor(entry.color.r, entry.color.g, entry.color.b);
      doc.setDrawColor(100, 116, 139);
      doc.rect(margin + 14, y - 3.3, 4.5, 4.5, 'FD');

      doc.setFont('courier', 'bold');
      doc.text(entry.color.code, margin + 28, y);

      doc.setFont('helvetica', 'normal');
      doc.text(entry.color.name, margin + 48, y);
      doc.text(entry.count.toLocaleString(), margin + 128, y);
      doc.text(entry.withSpare.toLocaleString(), margin + 155, y);

      y += 6.5;
    });

    if (y > pageH - 20) {
      doc.addPage();
      y = 20;
    }

    y += 3;
    doc.setDrawColor(148, 163, 184);
    doc.line(margin, y, margin + availW, y);
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Sum Total: ${pattern.totalBeads.toLocaleString()} beads across ${pattern.shoppingList.length} ${BRAND_LABELS[pattern.brand].name} colours (${pattern.totalBoards} pegboards)`,
      margin,
      y
    );

    doc.save(`bead-pattern-${pattern.brand}-${pattern.width}x${pattern.height}.pdf`);
    setStatusNote(`Generated print-friendly PDF with pattern + ${pattern.shoppingList.length}-colour shopping list.`);
  };

  const shoppingSumCheck = useMemo(() => {
    if (!pattern) return 0;
    return pattern.shoppingList.reduce((acc, item) => acc + item.count, 0);
  }, [pattern]);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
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
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition"
          >
            <ImagePlus className="w-4 h-4" />
            {uploadedImg ? 'Upload Different Image' : 'Upload Image (In-Browser)'}
          </button>

          {uploadedImg && (
            <button
              type="button"
              onClick={() => {
                setUploadedImg(null);
                setFileName('Starter Heart Crest (29×29)');
                setStatusNote('Restored starter 29×29 heart sprite.');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-300" />
              Reset Sample
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPrintablePng}
            disabled={!pattern}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-cyan-100 transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download Printable PNG
          </button>

          <button
            type="button"
            onClick={handleDownloadPrintablePdf}
            disabled={!pattern}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition disabled:opacity-50"
          >
            <FileText className="w-4 h-4" />
            Download Print-Friendly PDF
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Controls + Shopping List (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          {/* Brand & Palette Selection */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-violet-300" />
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Bead Brand Palette</p>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {BEAD_PALETTES[brand].length} real colours
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['perler', 'hama', 'artkal'] as BeadBrand[]).map((b) => {
                const active = brand === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(b)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-violet-400 bg-violet-600/25 text-white ring-1 ring-violet-400/50'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-bold">{BRAND_LABELS[b].name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {BRAND_LABELS[b].codePrefix}-series ({BEAD_PALETTES[b].length})
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pegboard Size & Quantization Controls */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Grid className="w-4 h-4 text-cyan-300" />
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Pegboard Grid Size</p>
              </div>
              <span className="text-[11px] font-mono text-cyan-300">
                {widthBeads} × {heightBeads} ({boardsX * boardsY} boards)
              </span>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {BOARD_PRESETS.map((preset) => {
                const active = boardsX === preset.boardsX && boardsY === preset.boardsY;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetSelect(preset.boardsX, preset.boardsY)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Independent Pegboard Width / Height Steppers */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-white/10 bg-[#0c0c19] p-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Boards Wide</span>
                  <span className="font-mono text-white">{boardsX} ({widthBeads} beads)</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  value={boardsX}
                  onChange={(e) => setBoardsX(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0c0c19] p-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Boards Tall</span>
                  <span className="font-mono text-white">{boardsY} ({heightBeads} beads)</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  value={boardsY}
                  onChange={(e) => setBoardsY(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>
            </div>

            {/* Toggles: Dithering, Crop Mode, Backdrop, Symbols */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDithering((d) => !d)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  dithering
                    ? 'border-violet-400/50 bg-violet-500/20 text-white'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <span>Dithering</span>
                <span className={`font-mono text-[11px] ${dithering ? 'text-cyan-300' : 'text-slate-500'}`}>
                  {dithering ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCropMode((c) => (c === 'contain' ? 'cover' : 'contain'))}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0c0c19] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-white/25 transition"
              >
                <span>Image Fit</span>
                <span className="font-mono text-[11px] text-cyan-300">
                  {cropMode === 'contain' ? 'Fit Full' : 'Crop Fill'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowSymbols((s) => !s)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  showSymbols
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                    : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" />
                  Number Key
                </span>
                <span className="font-mono text-[11px]">{showSymbols ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => setRoundBeads((r) => !r)}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0c0c19] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-white/25 transition"
              >
                <span>Cell Shape</span>
                <span className="font-mono text-[11px] text-violet-300">
                  {roundBeads ? 'Beads' : 'Squares'}
                </span>
              </button>
            </div>

            {/* Backdrop Fill Behind Transparent Images */}
            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <span className="text-slate-400 font-medium">Empty / Alpha Fill:</span>
              <div className="inline-flex rounded-lg border border-white/10 bg-[#0c0c19] p-0.5">
                {(['white', 'sky', 'black'] as BackdropChoice[]).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setBackdropChoice(choice)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                      backdropChoice === choice
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Shopping List Panel */}
          {pattern && (
            <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-300" />
                    Bead Shopping List ({pattern.shoppingList.length} Colours)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Total summed across list: <strong className="text-white">{shoppingSumCheck.toLocaleString()}</strong> / {pattern.totalBeads.toLocaleString()} cells
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyShoppingList}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-white/30 transition"
                >
                  {copiedList ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedList ? 'Copied' : 'Copy List'}
                </button>
              </div>

              <div className="max-h-[320px] overflow-y-auto rounded-xl border border-white/10 bg-[#090913] divide-y divide-white/5">
                {pattern.shoppingList.map((entry) => (
                  <div
                    key={entry.color.code}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 text-center font-mono text-[11px] font-bold text-slate-400">
                        #{entry.index}
                      </span>
                      <span
                        className="w-5 h-5 rounded-md border border-white/25 shrink-0"
                        style={{ backgroundColor: entry.color.hex }}
                      />
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-200 shrink-0">
                        {entry.color.code}
                      </span>
                      <span className="truncate font-medium text-slate-100">{entry.color.name}</span>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <span className="font-bold text-white">{entry.count.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">
                        (+10%: {entry.withSpare.toLocaleString()})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Pattern Canvas Preview + Metrics (7 cols) */}
        <div className="xl:col-span-7 space-y-4">
          {/* Summary Stats Strip */}
          {pattern && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Grid Size</div>
                <div className="text-base font-bold text-white font-mono mt-0.5">
                  {pattern.width} × {pattern.height}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total Beads</div>
                <div className="text-base font-bold text-emerald-300 font-mono mt-0.5">
                  {pattern.totalBeads.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Pegboards (29×29)</div>
                <div className="text-base font-bold text-cyan-300 font-mono mt-0.5">
                  {pattern.totalBoards} ({pattern.boardsX}×{pattern.boardsY})
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Brand Palette</div>
                <div className="text-base font-bold text-violet-300 font-mono mt-0.5">
                  {BRAND_LABELS[pattern.brand].name} ({pattern.shoppingList.length})
                </div>
              </div>
            </div>
          )}

          {/* Pattern Grid Canvas Card */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleLoadImage(f);
            }}
            className={`rounded-2xl border bg-[#141426] p-4 space-y-3 transition ${
              isDragOver ? 'border-cyan-400 ring-2 ring-cyan-400/30' : 'border-white/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-white truncate">
                  Pegboard Bead Pattern ({fileName})
                </h2>
                <p className="text-xs text-slate-400">
                  {hoveredCell
                    ? `Row ${hoveredCell.row}, Col ${hoveredCell.col} (Board #${hoveredCell.boardNum}) • #${hoveredCell.legendIndex} ${hoveredCell.color.code} ${hoveredCell.color.name} (${hoveredCell.color.hex})`
                    : 'Hover any cell to inspect bead code & coordinates, or drop a new image'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className="rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-white/25 transition"
              >
                {showGrid ? 'Grid Lines: ON' : 'Grid Lines: OFF'}
              </button>
            </div>

            <div className="flex justify-center rounded-xl border border-white/10 bg-[#090913] p-3 overflow-auto">
              <canvas
                ref={previewCanvasRef}
                onPointerMove={handleCanvasPointerMove}
                onPointerLeave={() => setHoveredCell(null)}
                className="block max-w-full h-auto max-h-[600px] cursor-crosshair rounded-lg"
                style={{ imageRendering: 'auto' }}
              />
            </div>

            {statusNote && (
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                {statusNote}
              </div>
            )}
          </div>

          {/* Visible Warning / Buying Margin & Ironing Basics Note */}
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 space-y-2">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                <p className="font-bold text-amber-200">
                  Before Buying Beads &amp; Ironing (100% Browser-Only Tool)
                </p>
                <p>
                  <strong className="text-white">Match counts before buying beads — allow a small margin for mistakes.</strong>{' '}
                  The shopping list counts every cell cleanly ({pattern?.totalBeads.toLocaleString() ?? 841} exact beads), so adding ~10% extra helps cover dropped, cracked, or over-melted beads as well as regional dye-lot shades.
                </p>
                <p className="flex items-start gap-1.5 text-xs text-amber-200/85">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Ironing basics: cover finished boards with parchment/ironing paper, use medium dry heat (no steam) in small circular motions, and cool under a flat book to prevent warping.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
