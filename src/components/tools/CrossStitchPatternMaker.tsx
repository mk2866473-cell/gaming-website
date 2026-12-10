/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Check,
  Copy,
  Download,
  FileText,
  Grid,
  ImagePlus,
  Info,
  Layers,
  Palette,
  Ruler,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  CrossStitchPatternResult,
  DMC_PALETTE,
  DmcColor,
  MAX_SUPPORTED_COLORS,
  STITCHES_PER_SKEIN,
  convertRgbaToCrossStitchPattern,
} from '../../utils/dmcFlossData';

type ChartStyle = 'color-symbols' | 'bw-symbols' | 'floss-preview';
type BackdropFloss = 'white' | 'ecru' | 'black';

function getContrastInk(r: number, g: number, b: number): string {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.56 ? '#0f172a' : '#ffffff';
}

/**
 * Generates an attractive folk-art floral motif locally on a clean canvas so visitors see a real
 * counted symbol chart, Aida size table, and DMC thread list immediately on load.
 */
function createStarterMotifCanvas(): HTMLCanvasElement {
  const w = 48;
  const h = 48;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.fillStyle = '#FCFBF8';
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative border frame
  ctx.strokeStyle = '#477759';
  ctx.lineWidth = 1;
  ctx.strokeRect(2.5, 2.5, w - 5, h - 5);

  // Corner leaves
  const leafPositions: Array<[number, number]> = [
    [5, 5],
    [w - 8, 5],
    [5, h - 8],
    [w - 8, h - 8],
  ];
  ctx.fillStyle = '#587141';
  leafPositions.forEach(([lx, ly]) => {
    ctx.fillRect(lx, ly, 3, 3);
  });

  // Stems & foliage
  ctx.fillStyle = '#187E56';
  ctx.fillRect(23, 24, 2, 16);
  ctx.fillStyle = '#53976A';
  ctx.fillRect(15, 31, 8, 3);
  ctx.fillRect(13, 29, 4, 3);
  ctx.fillRect(25, 33, 8, 3);
  ctx.fillRect(31, 31, 4, 3);

  // Layered crimson & rose blossom centered at (24, 18)
  const plotDisc = (cx: number, cy: number, radius: number, hex: string) => {
    ctx.fillStyle = hex;
    for (let y = cy - radius; y <= cy + radius; y++) {
      for (let x = cx - radius; x <= cx + radius; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= radius * radius) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };

  plotDisc(24, 18, 10, '#87071F');
  plotDisc(24, 18, 8, '#C72B3B');
  plotDisc(22, 16, 5, '#E04848');
  plotDisc(26, 20, 4, '#EE546E');
  plotDisc(24, 18, 2, '#FFD600');

  return c;
}

/**
 * Renders a cross-stitch counted chart (with 10×10 heavy grid lines, coordinate rulers,
 * and center midpoint arrows) onto the provided 2D canvas context.
 */
function renderStitchChartToCanvas(
  ctx: CanvasRenderingContext2D,
  pattern: CrossStitchPatternResult,
  options: {
    cellSize: number;
    style: ChartStyle;
    rulerMargin: number;
    paperBg?: string;
  }
) {
  const { cellSize, style, rulerMargin, paperBg = '#ffffff' } = options;
  const gridW = pattern.width * cellSize;
  const gridH = pattern.height * cellSize;
  const totalW = rulerMargin + gridW + 12;
  const totalH = rulerMargin + gridH + 12;

  ctx.save();
  ctx.fillStyle = paperBg;
  ctx.fillRect(0, 0, totalW, totalH);

  const ox = rulerMargin;
  const oy = rulerMargin;

  // Draw stitches
  for (let y = 0; y < pattern.height; y++) {
    for (let x = 0; x < pattern.width; x++) {
      const cell = pattern.cells[y * pattern.width + x];
      const px = ox + x * cellSize;
      const py = oy + y * cellSize;

      if (style === 'bw-symbols') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, cellSize, cellSize);
      } else if (style === 'color-symbols') {
        ctx.fillStyle = cell.hex;
        ctx.fillRect(px, py, cellSize, cellSize);
      } else {
        // Floss X embroidery look over subtle Aida canvas
        ctx.fillStyle = '#f8f5ec';
        ctx.fillRect(px, py, cellSize, cellSize);
        const pad = Math.max(1.2, cellSize * 0.16);
        ctx.strokeStyle = cell.hex;
        ctx.lineWidth = Math.max(1.6, cellSize * 0.22);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px + pad, py + pad);
        ctx.lineTo(px + cellSize - pad, py + cellSize - pad);
        ctx.moveTo(px + cellSize - pad, py + pad);
        ctx.lineTo(px + pad, py + cellSize - pad);
        ctx.stroke();
      }

      // Draw crisp symbol matching the legend 1:1
      if (style !== 'floss-preview' && cellSize >= 10) {
        const sym = pattern.symbolByCode[cell.code];
        ctx.fillStyle =
          style === 'bw-symbols'
            ? '#0f172a'
            : getContrastInk(cell.r, cell.g, cell.b);
        const fontSize = Math.max(7, Math.floor(cellSize * 0.58));
        ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sym, px + cellSize / 2, py + cellSize / 2 + 0.5);
      }
    }
  }

  // Minor 1-stitch grid lines
  ctx.strokeStyle = style === 'bw-symbols' ? 'rgba(15, 23, 42, 0.25)' : 'rgba(15, 23, 42, 0.22)';
  ctx.lineWidth = 0.7;
  for (let x = 0; x <= pattern.width; x++) {
    const px = ox + x * cellSize;
    ctx.beginPath();
    ctx.moveTo(px, oy);
    ctx.lineTo(px, oy + gridH);
    ctx.stroke();
  }
  for (let y = 0; y <= pattern.height; y++) {
    const py = oy + y * cellSize;
    ctx.beginPath();
    ctx.moveTo(ox, py);
    ctx.lineTo(ox + gridW, py);
    ctx.stroke();
  }

  // Major 10-stitch block lines (standard stitcher chart counting rule)
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.75;
  for (let x = 0; x <= pattern.width; x += 10) {
    const px = ox + x * cellSize;
    ctx.beginPath();
    ctx.moveTo(px, oy);
    ctx.lineTo(px, oy + gridH);
    ctx.stroke();
  }
  for (let y = 0; y <= pattern.height; y += 10) {
    const py = oy + y * cellSize;
    ctx.beginPath();
    ctx.moveTo(ox, py);
    ctx.lineTo(ox + gridW, py);
    ctx.stroke();
  }

  // Coordinate numbers at every 10 stitches along top & left ruler
  if (rulerMargin >= 18) {
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    for (let x = 10; x <= pattern.width; x += 10) {
      ctx.fillText(String(x), ox + x * cellSize, oy - 4);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = 10; y <= pattern.height; y += 10) {
      ctx.fillText(String(y), ox - 4, oy + y * cellSize);
    }

    // Center midpoint arrows (classic stitchers' fabric center markers)
    const midX = ox + (pattern.width / 2) * cellSize;
    const midY = oy + (pattern.height / 2) * cellSize;
    ctx.fillStyle = '#dc2626';
    // Top center triangle
    ctx.beginPath();
    ctx.moveTo(midX, oy - 1);
    ctx.lineTo(midX - 4, oy - 8);
    ctx.lineTo(midX + 4, oy - 8);
    ctx.closePath();
    ctx.fill();
    // Left center triangle
    ctx.beginPath();
    ctx.moveTo(ox - 1, midY);
    ctx.lineTo(ox - 8, midY - 4);
    ctx.lineTo(ox - 8, midY + 4);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export default function CrossStitchPatternMaker() {
  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [starterCanvas] = useState<HTMLCanvasElement | null>(() => {
    if (typeof document === 'undefined') return null;
    return createStarterMotifCanvas();
  });

  const [uploadedImg, setUploadedImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>('Starter Floral Motif (48×48)');

  const [targetWidth, setTargetWidth] = useState<number>(60);
  const [maxColors, setMaxColors] = useState<number>(16);
  const [dithering, setDithering] = useState<boolean>(false);
  const [chartStyle, setChartStyle] = useState<ChartStyle>('color-symbols');
  const [backdropChoice, setBackdropChoice] = useState<BackdropFloss>('white');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [copiedThreadList, setCopiedThreadList] = useState<boolean>(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [hoveredStitch, setHoveredStitch] = useState<{
    row: number;
    col: number;
    symbol: string;
    color: DmcColor;
  } | null>(null);

  const activeSource = useMemo<HTMLImageElement | HTMLCanvasElement | null>(() => {
    return uploadedImg ?? starterCanvas;
  }, [uploadedImg, starterCanvas]);

  const sourceDims = useMemo(() => {
    if (!activeSource) return { w: 48, h: 48 };
    return activeSource instanceof HTMLImageElement
      ? { w: activeSource.naturalWidth, h: activeSource.naturalHeight }
      : { w: activeSource.width, h: activeSource.height };
  }, [activeSource]);

  const targetHeight = useMemo(() => {
    const ratio = sourceDims.h / Math.max(1, sourceDims.w);
    return Math.max(16, Math.min(180, Math.round(targetWidth * ratio)));
  }, [targetWidth, sourceDims]);

  const backdropRgb = useMemo<[number, number, number]>(() => {
    if (backdropChoice === 'black') return [0, 0, 0];
    if (backdropChoice === 'ecru') return [240, 234, 218];
    return [255, 255, 255];
  }, [backdropChoice]);

  // Convert active image into counted DMC cross-stitch chart locally in browser
  const pattern = useMemo<CrossStitchPatternResult | null>(() => {
    if (typeof document === 'undefined' || !activeSource) return null;

    const sample = document.createElement('canvas');
    sample.width = targetWidth;
    sample.height = targetHeight;
    const sctx = sample.getContext('2d');
    if (!sctx) return null;

    sctx.fillStyle = `rgb(${backdropRgb[0]}, ${backdropRgb[1]}, ${backdropRgb[2]})`;
    sctx.fillRect(0, 0, targetWidth, targetHeight);
    sctx.imageSmoothingEnabled = sourceDims.w > targetWidth || sourceDims.h > targetHeight;
    sctx.imageSmoothingQuality = 'medium';
    sctx.drawImage(activeSource, 0, 0, targetWidth, targetHeight);

    const imgData = sctx.getImageData(0, 0, targetWidth, targetHeight);
    return convertRgbaToCrossStitchPattern(imgData.data, targetWidth, targetHeight, {
      maxColors,
      dithering,
      backdropRgb,
    });
  }, [activeSource, targetWidth, targetHeight, maxColors, dithering, backdropRgb, sourceDims]);

  const previewCellSize = useMemo(() => {
    const maxDim = Math.max(targetWidth, targetHeight);
    if (maxDim <= 48) return 18;
    if (maxDim <= 80) return 14;
    if (maxDim <= 115) return 12;
    return 10;
  }, [targetWidth, targetHeight]);

  const rulerMargin = 24;

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas || !pattern) return;

    canvas.width = rulerMargin + pattern.width * previewCellSize + 12;
    canvas.height = rulerMargin + pattern.height * previewCellSize + 12;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderStitchChartToCanvas(ctx, pattern, {
      cellSize: previewCellSize,
      style: chartStyle,
      rulerMargin,
      paperBg: '#ffffff',
    });
  }, [pattern, previewCellSize, chartStyle]);

  const handleLoadImage = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setStatusNote('Please select a valid PNG, JPG, WebP, or SVG image.');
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
        setStatusNote(`Matched "${file.name}" (${img.naturalWidth}×${img.naturalHeight} px) to DMC floss colours locally.`);
      };
      img.onerror = () => {
        setStatusNote('Could not read that image in your browser. Try another PNG or JPG.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = chartCanvasRef.current;
    if (!canvas || !pattern) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    const cx = (e.clientX - rect.left) * scaleX - rulerMargin;
    const cy = (e.clientY - rect.top) * scaleY - rulerMargin;
    const col = Math.floor(cx / previewCellSize);
    const row = Math.floor(cy / previewCellSize);

    if (col < 0 || col >= pattern.width || row < 0 || row >= pattern.height) {
      setHoveredStitch(null);
      return;
    }
    const color = pattern.cells[row * pattern.width + col];
    const symbol = pattern.symbolByCode[color.code];
    setHoveredStitch({ row: row + 1, col: col + 1, symbol, color });
  };

  const handleCopyThreadList = async () => {
    if (!pattern) return;
    const aida14 = pattern.aidaSizes.find((s) => s.aidaCount === 14);
    const lines = [
      `Cross Stitch Thread List — ${pattern.width}×${pattern.height} stitches (${pattern.totalStitches.toLocaleString()} total, ${pattern.threadList.length} DMC colours)`,
      aida14 ? `14-ct Aida Finished Size: ${aida14.widthInches.toFixed(1)}" × ${aida14.heightInches.toFixed(1)}" (${aida14.widthCm.toFixed(1)} × ${aida14.heightCm.toFixed(1)} cm)` : '',
      '',
      ...pattern.threadList.map(
        (t) => `[${t.symbol}] DMC ${t.color.code} — ${t.color.name}: ${t.stitchCount.toLocaleString()} stitches (~${t.skeins} skein${t.skeins > 1 ? 's' : ''})`
      ),
      '',
      `Total Stitches: ${pattern.totalStitches.toLocaleString()}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedThreadList(true);
      setTimeout(() => setCopiedThreadList(false), 2000);
    } catch {
      setStatusNote('Copy failed — use the PDF or PNG export instead.');
    }
  };

  /**
   * Exports the counted stitch chart + ruler coordinates + legend as a high-res printable PNG.
   */
  const handleDownloadChartPng = () => {
    if (!pattern) return;
    const cellSize = pattern.width <= 70 ? 18 : pattern.width <= 115 ? 14 : 11;
    const exportStyle: ChartStyle = chartStyle === 'floss-preview' ? 'color-symbols' : chartStyle;
    const ruler = 28;
    const pad = 36;
    const headerH = 62;
    const chartW = ruler + pattern.width * cellSize + 12;
    const chartH = ruler + pattern.height * cellSize + 12;

    const cols = Math.max(2, Math.min(4, Math.floor(Math.max(chartW, 720) / 225)));
    const rows = Math.ceil(pattern.threadList.length / cols);
    const legendH = Math.max(84, rows * 24 + 54);

    const sheetW = Math.max(chartW + pad * 2, 780);
    const sheetH = pad + headerH + chartH + legendH + pad;

    const out = document.createElement('canvas');
    out.width = sheetW;
    out.height = sheetH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Header
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('Counted Cross Stitch Pattern (DMC Stranded Cotton)', pad, pad + 18);

    const a14 = pattern.aidaSizes[0];
    ctx.fillStyle = '#475569';
    ctx.font = '13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(
      `Chart: ${pattern.width} × ${pattern.height} stitches (${pattern.totalStitches.toLocaleString()} total) • ${pattern.threadList.length} DMC colours • 14ct Aida: ${a14.widthInches.toFixed(1)}" × ${a14.heightInches.toFixed(1)}"`,
      pad,
      pad + 40
    );

    // Chart grid centered
    const chartCanvas = document.createElement('canvas');
    chartCanvas.width = chartW;
    chartCanvas.height = chartH;
    const cctx = chartCanvas.getContext('2d');
    if (cctx) {
      renderStitchChartToCanvas(cctx, pattern, {
        cellSize,
        style: exportStyle,
        rulerMargin: ruler,
        paperBg: '#ffffff',
      });
    }
    const cx = Math.floor((sheetW - chartW) / 2);
    const cy = pad + headerH;
    ctx.drawImage(chartCanvas, cx, cy);

    // Legend below chart
    const legY = cy + chartH + 24;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('Symbol Legend & DMC Thread Key (Full cross-stitches only)', pad, legY);

    const colW = (sheetW - pad * 2) / cols;
    pattern.threadList.forEach((entry, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = pad + c * colW;
      const y = legY + 18 + r * 24;

      ctx.fillStyle = entry.color.hex;
      ctx.fillRect(x, y, 16, 16);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, 16, 16);

      ctx.fillStyle = getContrastInk(entry.color.r, entry.color.g, entry.color.b);
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(entry.symbol, x + 8, y + 8.5);

      ctx.fillStyle = '#0f172a';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `DMC ${entry.color.code} ${entry.color.name} (${entry.stitchCount})`,
        x + 22,
        y + 8.5
      );
    });

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cross-stitch-chart-${pattern.width}x${pattern.height}-${pattern.threadList.length}dmc.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusNote(`Downloaded printable ${sheetW}×${sheetH} px PNG symbol chart.`);
    }, 'image/png');
  };

  /**
   * Builds a multi-page print-friendly PDF in-browser (Overview Chart + Symbol Legend & Thread List).
   */
  const handleDownloadPrintablePdf = () => {
    if (!pattern) return;

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 14;
    const availW = pageW - margin * 2;

    // --- PAGE 1: Counted Symbol Chart & Aida Sizing ---
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(15, 23, 42);
    doc.text('Cross Stitch Pattern & DMC Chart', margin, 17);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Dimensions: ${pattern.width} × ${pattern.height} stitches (${pattern.totalStitches.toLocaleString()} stitches)   |   Colours: ${pattern.threadList.length} DMC shades`,
      margin,
      23.5
    );

    const aidaSummary = pattern.aidaSizes
      .map((s) => `${s.aidaCount}ct: ${s.widthInches.toFixed(1)}"×${s.heightInches.toFixed(1)}" (${s.widthCm.toFixed(1)}×${s.heightCm.toFixed(1)}cm)`)
      .join('   |   ');
    doc.text(`Aida Finished Size — ${aidaSummary}`, margin, 29);

    // Render crisp symbol chart to offscreen canvas
    const exportStyle: ChartStyle = chartStyle === 'floss-preview' ? 'color-symbols' : chartStyle;
    const cellPx = pattern.width <= 60 ? 20 : pattern.width <= 110 ? 15 : 12;
    const rulerPx = 26;
    const chartCanvas = document.createElement('canvas');
    chartCanvas.width = rulerPx + pattern.width * cellPx + 10;
    chartCanvas.height = rulerPx + pattern.height * cellPx + 10;
    const cctx = chartCanvas.getContext('2d');
    if (cctx) {
      renderStitchChartToCanvas(cctx, pattern, {
        cellSize: cellPx,
        style: exportStyle,
        rulerMargin: rulerPx,
        paperBg: '#ffffff',
      });
    }

    const availH = pageH - 66;
    const aspect = chartCanvas.width / Math.max(1, chartCanvas.height);
    let drawW = availW;
    let drawH = drawW / aspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * aspect;
    }
    const drawX = (pageW - drawW) / 2;
    const drawY = 34;

    doc.addImage(chartCanvas.toDataURL('image/png'), 'PNG', drawX, drawY, drawW, drawH);

    // Footer note on Page 1
    doc.setDrawColor(148, 163, 184);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, pageH - 22, availW, 12, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text('Chart Note:', margin + 3, pageH - 16.5);
    doc.setFont('helvetica', 'normal');
    doc.text(
      'Generated as full cross-stitches only (backstitching and French knots not included). Add 2-3 inches margin per side when cutting Aida.',
      margin + 22,
      pageH - 16.5
    );
    doc.text(
      `Red arrows along top/left rulers mark exact stitch midpoint (${Math.round(pattern.width / 2)}, ${Math.round(pattern.height / 2)}).`,
      margin + 3,
      pageH - 12
    );

    // --- PAGE 2+: Symbol Legend & DMC Thread Shopping List ---
    doc.addPage();
    let y = 18;

    const drawLegendHeader = (continued: boolean) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.setTextColor(15, 23, 42);
      doc.text(
        continued ? 'DMC Floss Legend & Thread List (continued)' : 'DMC Floss Legend & Thread List',
        margin,
        y
      );
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Pattern: ${pattern.width}×${pattern.height} (${pattern.totalStitches.toLocaleString()} stitches) | ${pattern.threadList.length} DMC Colours | Est. Skeins @ ~${STITCHES_PER_SKEIN} stitches / 8m skein`,
        margin,
        y
      );
      y += 7;

      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, availW, 7.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('Symbol', margin + 2, y + 5.2);
      doc.text('Swatch', margin + 18, y + 5.2);
      doc.text('DMC #', margin + 34, y + 5.2);
      doc.text('Floss Colour Name', margin + 56, y + 5.2);
      doc.text('Stitches', margin + 132, y + 5.2);
      doc.text('Est. Skeins', margin + 158, y + 5.2);
      y += 9;
    };

    drawLegendHeader(false);

    pattern.threadList.forEach((entry, idx) => {
      if (y > pageH - 22) {
        doc.addPage();
        y = 18;
        drawLegendHeader(true);
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4.2, availW, 6.5, 'F');
      }

      // Symbol
      doc.setFont('courier', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(entry.symbol, margin + 6, y);

      // Swatch box
      doc.setFillColor(entry.color.r, entry.color.g, entry.color.b);
      doc.setDrawColor(100, 116, 139);
      doc.rect(margin + 20, y - 3.3, 4.5, 4.5, 'FD');

      // DMC Code & Name
      doc.setFont('courier', 'bold');
      doc.setFontSize(9);
      doc.text(entry.color.code, margin + 34, y);

      doc.setFont('helvetica', 'normal');
      doc.text(entry.color.name, margin + 56, y);

      doc.text(entry.stitchCount.toLocaleString(), margin + 132, y);
      doc.text(String(entry.skeins), margin + 162, y);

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

    const totalSkeins = pattern.threadList.reduce((acc, t) => acc + t.skeins, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Total Stitches: ${pattern.totalStitches.toLocaleString()} across ${pattern.threadList.length} DMC colours (${totalSkeins} total skeins est.)`,
      margin,
      y
    );

    doc.save(`cross-stitch-${pattern.width}x${pattern.height}-${pattern.threadList.length}dmc.pdf`);
    setStatusNote(`Generated print-friendly PDF with chart + ${pattern.threadList.length}-colour DMC legend.`);
  };

  const stitchSumCheck = useMemo(() => {
    if (!pattern) return 0;
    return pattern.threadList.reduce((acc, t) => acc + t.stitchCount, 0);
  }, [pattern]);

  const totalSkeinsEst = useMemo(() => {
    if (!pattern) return 0;
    return pattern.threadList.reduce((acc, t) => acc + t.skeins, 0);
  }, [pattern]);

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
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
                setFileName('Starter Floral Motif (48×48)');
                setStatusNote('Restored starter floral cross-stitch motif.');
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
            onClick={handleDownloadChartPng}
            disabled={!pattern}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-cyan-100 transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download Chart PNG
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

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Controls + Aida Sizing + Legend / Thread List (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          {/* Chart Sizing & Max Colour Limit */}
          <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-violet-300" />
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Chart &amp; DMC Floss Settings</p>
              </div>
              <span className="text-[11px] font-mono text-cyan-300">
                {DMC_PALETTE.length} DMC shades
              </span>
            </div>

            {/* Chart Width in Stitches */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">Chart Width (Stitches)</span>
                <span className="font-mono text-cyan-300">{targetWidth} × {targetHeight} stitches</span>
              </div>
              <input
                type="range"
                min={24}
                max={150}
                value={targetWidth}
                onChange={(e) => setTargetWidth(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[40, 60, 80, 100, 120].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setTargetWidth(w)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold font-mono transition ${
                      targetWidth === w
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {w}w
                  </button>
                ))}
              </div>
            </div>

            {/* Maximum Colour Limit */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">Max DMC Colours Limit</span>
                <span className="font-mono text-violet-300">
                  Up to {maxColors} ({pattern?.threadList.length ?? 0} used)
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={60}
                maxLength={MAX_SUPPORTED_COLORS}
                value={maxColors}
                onChange={(e) => setMaxColors(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[8, 12, 16, 24, 36, 48].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setMaxColors(c)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold font-mono transition ${
                      maxColors === c
                        ? 'border-violet-400/60 bg-violet-500/25 text-white'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* View Mode + Dithering + Backdrop */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'color-symbols', label: 'Colour + Sym' },
                    { id: 'bw-symbols', label: 'B&W Print' },
                    { id: 'floss-preview', label: 'Floss X View' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setChartStyle(mode.id)}
                    className={`rounded-lg border py-1.5 px-2 text-[11px] font-semibold transition ${
                      chartStyle === mode.id
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/10 bg-[#0c0c19] text-slate-300 hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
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

                <div className="inline-flex rounded-xl border border-white/10 bg-[#0c0c19] p-0.5">
                  {(['white', 'ecru', 'black'] as BackdropFloss[]).map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setBackdropChoice(bg)}
                      className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold capitalize transition ${
                        backdropChoice === bg
                          ? 'bg-violet-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Aida Finished-Size Estimator */}
          {pattern && (
            <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-cyan-300" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Finished Fabric Size (Aida)
                  </h2>
                </div>
                <span className="text-[11px] text-slate-400">+2–3" margin advised</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {pattern.aidaSizes.map((size) => (
                  <div
                    key={size.aidaCount}
                    className="rounded-xl border border-white/10 bg-[#0c0c19] p-2.5 text-center space-y-0.5"
                  >
                    <div className="text-[11px] font-bold text-cyan-300 font-mono">
                      {size.aidaCount} Count Aida
                    </div>
                    <div className="text-xs font-bold text-white font-mono">
                      {size.widthInches.toFixed(1)}" × {size.heightInches.toFixed(1)}"
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {size.widthCm.toFixed(1)} × {size.heightCm.toFixed(1)} cm
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Symbol Legend & DMC Thread Shopping List */}
          {pattern && (
            <div className="rounded-2xl border border-white/10 bg-[#141426] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Palette className="w-4 h-4 text-emerald-300" />
                    Symbol Legend &amp; DMC Thread List ({pattern.threadList.length})
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Stitch sum: <strong className="text-white">{stitchSumCheck.toLocaleString()}</strong> / {pattern.totalStitches.toLocaleString()} stitches • ~{totalSkeinsEst} skeins total
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyThreadList}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c0c19] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-white/30 transition"
                >
                  {copiedThreadList ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedThreadList ? 'Copied' : 'Copy List'}
                </button>
              </div>

              <div className="max-h-[340px] overflow-y-auto rounded-xl border border-white/10 bg-[#090913] divide-y divide-white/5">
                {pattern.threadList.map((entry) => (
                  <div
                    key={entry.color.code}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-md border border-white/25 shrink-0 inline-flex items-center justify-center font-mono text-xs font-bold"
                        style={{
                          backgroundColor: entry.color.hex,
                          color: getContrastInk(entry.color.r, entry.color.g, entry.color.b),
                        }}
                      >
                        {entry.symbol}
                      </span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-200 shrink-0">
                        DMC {entry.color.code}
                      </span>
                      <span className="truncate font-medium text-slate-100">{entry.color.name}</span>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <span className="font-bold text-white">{entry.stitchCount.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">
                        ({entry.skeins} skein{entry.skeins > 1 ? 's' : ''})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Counted Symbol Chart Canvas + Stats + Honest Note (7 cols) */}
        <div className="xl:col-span-7 space-y-4">
          {pattern && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Chart Grid</div>
                <div className="text-base font-bold text-white font-mono mt-0.5">
                  {pattern.width} × {pattern.height}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total Stitches</div>
                <div className="text-base font-bold text-emerald-300 font-mono mt-0.5">
                  {pattern.totalStitches.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">DMC Colours</div>
                <div className="text-base font-bold text-cyan-300 font-mono mt-0.5">
                  {pattern.threadList.length} / {maxColors} max
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141426] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Est. Skeins</div>
                <div className="text-base font-bold text-violet-300 font-mono mt-0.5">
                  {totalSkeinsEst} (8m)
                </div>
              </div>
            </div>
          )}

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
                <h2 className="text-sm font-bold text-white truncate flex items-center gap-2">
                  <Grid className="w-4 h-4 text-cyan-300 shrink-0" />
                  Counted Symbol Chart ({fileName})
                </h2>
                <p className="text-xs text-slate-400">
                  {hoveredStitch
                    ? `Row ${hoveredStitch.row}, Col ${hoveredStitch.col} • Symbol [${hoveredStitch.symbol}] • DMC ${hoveredStitch.color.code} ${hoveredStitch.color.name} (${hoveredStitch.color.hex})`
                    : 'Hover any stitch square to inspect its symbol and DMC floss code, or drop a new image'}
                </p>
              </div>
              <span className="rounded-md border border-white/10 bg-[#0c0c19] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                10×10 Bold Ruling
              </span>
            </div>

            <div className="flex justify-center rounded-xl border border-white/10 bg-[#090913] p-3 overflow-auto">
              <canvas
                ref={chartCanvasRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => setHoveredStitch(null)}
                className="block max-w-full h-auto max-h-[620px] cursor-crosshair rounded-lg bg-white"
              />
            </div>

            {statusNote && (
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                {statusNote}
              </div>
            )}
          </div>

          {/* Honest Full-Stitch & Finishing Disclosure */}
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 space-y-1.5">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                <p className="font-bold text-amber-200">
                  Counted Full-Cross Chart &amp; Floss Estimate Notice (100% Browser-Only)
                </p>
                <p>
                  Charts convert your image into <strong className="text-white">full cross-stitches only</strong> — backstitching, fractional stitches, French knots, and framing/finishing instructions are not generated automatically.
                </p>
                <p className="text-xs text-amber-200/90 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Skein estimates assume ~1,500 stitches per standard 8 m (6-strand) DMC skein using 2 strands on 14-count Aida; allow extra fabric margin (+2–3" per side) and check counts before ordering floss.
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
