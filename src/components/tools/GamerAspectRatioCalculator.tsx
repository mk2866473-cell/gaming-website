/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Compass,
  Monitor,
  Maximize2,
  Copy,
  Check,
  RotateCcw,
  Info,
  SlidersHorizontal,
  Sparkles,
  Layers,
  Tv,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Eye,
} from 'lucide-react';

interface ResolutionPreset {
  name: string;
  width: number;
  height: number;
  category: 'Standard' | 'Esports Stretched' | 'Ultrawide';
}

interface StretchedOption {
  ratioName: string;
  targetW: number;
  targetH: number;
  stretchedWidth: number;
  stretchedHeight: number;
  megapixels: number;
  pixelReductionPercent: number;
  horizontalStretchFactor: number;
  description: string;
}

const COMMON_PRESETS: ResolutionPreset[] = [
  { name: '1080p FHD (16:9)', width: 1920, height: 1080, category: 'Standard' },
  { name: '1440p QHD (16:9)', width: 2560, height: 1440, category: 'Standard' },
  { name: '4K UHD (16:9)', width: 3840, height: 2160, category: 'Standard' },
  { name: '1440×1080 (4:3 Stretched)', width: 1440, height: 1080, category: 'Esports Stretched' },
  { name: '1280×960 (4:3 CS2 Pro)', width: 1280, height: 960, category: 'Esports Stretched' },
  { name: '1024×768 (4:3 Retro)', width: 1024, height: 768, category: 'Esports Stretched' },
  { name: '1728×1080 (16:10 Stretched)', width: 1728, height: 1080, category: 'Esports Stretched' },
  { name: '1280×1024 (5:4 Stretched)', width: 1280, height: 1024, category: 'Esports Stretched' },
  { name: '3440×1440 (21:9 UW-QHD)', width: 3440, height: 1440, category: 'Ultrawide' },
  { name: '5120×1440 (32:9 Super UW)', width: 5120, height: 1440, category: 'Ultrawide' },
];

const SCREEN_SIZE_PRESETS = [24, 24.5, 27, 32, 34];

// Greatest Common Divisor helper
function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export default function GamerAspectRatioCalculator() {
  // Primary inputs
  const [widthInput, setWidthInput] = useState<string>('1920');
  const [heightInput, setHeightInput] = useState<string>('1080');
  const [screenSizeInput, setScreenSizeInput] = useState<string>('27');
  const [copied, setCopied] = useState<boolean>(false);

  // Parsing & Validation
  const rawWidth = parseInt(widthInput, 10);
  const rawHeight = parseInt(heightInput, 10);
  const rawScreenSize = parseFloat(screenSizeInput);

  const isValidWidth = !isNaN(rawWidth) && rawWidth > 0 && rawWidth <= 32000;
  const isValidHeight = !isNaN(rawHeight) && rawHeight > 0 && rawHeight <= 32000;
  const isValidScreenSize =
    screenSizeInput.trim() === '' || (!isNaN(rawScreenSize) && rawScreenSize > 0 && rawScreenSize <= 200);

  const width = isValidWidth ? rawWidth : 1920;
  const height = isValidHeight ? rawHeight : 1080;
  const screenSize = isValidScreenSize && !isNaN(rawScreenSize) && rawScreenSize > 0 ? rawScreenSize : null;

  // Real Math Calculations
  const g = useMemo(() => gcd(width, height), [width, height]);

  // Simplified ratio
  const simplifiedRatio = useMemo(() => {
    let wNorm = width / g;
    let hNorm = height / g;

    // Standard commercial normalizations (e.g., 8:5 is universally labelled as 16:10 in monitors/laptops)
    if (wNorm === 8 && hNorm === 5) {
      return { w: 16, h: 10, display: '16:10 (8:5)' };
    }
    // 2560x1080 is technically 64:27 (2.37:1), 3440x1440 is 43:18 (2.388:1), commercially marketed as 21:9
    const dec = width / height;
    if (Math.abs(dec - 64 / 27) < 0.01 || Math.abs(dec - 43 / 18) < 0.01 || Math.abs(dec - 21 / 9) < 0.05) {
      return { w: wNorm, h: hNorm, display: `${wNorm}:${hNorm} (~21:9)` };
    }
    return { w: wNorm, h: hNorm, display: `${wNorm}:${hNorm}` };
  }, [width, height, g]);

  // Decimal ratio
  const decimalRatio = useMemo(() => {
    if (height === 0) return '0.00';
    return (width / height).toFixed(2);
  }, [width, height]);

  // Megapixels (width * height / 1,000,000)
  const megapixels = useMemo(() => {
    return (width * height) / 1_000_000;
  }, [width, height]);

  // Common Name / Category
  const commonName = useMemo(() => {
    const dec = width / height;
    if (Math.abs(dec - 16 / 9) < 0.01) {
      return '16:9 Widescreen (FHD / QHD / 4K Standard)';
    }
    if (Math.abs(dec - 16 / 10) < 0.02 || (width / g === 8 && height / g === 5)) {
      return '16:10 Golden Widescreen (Laptops / CS2 Stretched)';
    }
    if (Math.abs(dec - 4 / 3) < 0.01) {
      return '4:3 Classic / Esports Stretched (CS2 / Valorant)';
    }
    if (Math.abs(dec - 5 / 4) < 0.01) {
      return '5:4 Early LCD / Squareish (Retro & CS Stretched)';
    }
    if (Math.abs(dec - 1.0) < 0.01) {
      return '1:1 Square (Custom Competitive)';
    }
    if (Math.abs(dec - 21 / 9) < 0.1 || Math.abs(dec - 64 / 27) < 0.05 || Math.abs(dec - 43 / 18) < 0.05) {
      return '21:9 Ultrawide (Panoramic Gaming & Immersion)';
    }
    if (Math.abs(dec - 32 / 9) < 0.1) {
      return '32:9 Super Ultrawide (Dual 16:9 Seamless)';
    }
    if (Math.abs(dec - 9 / 16) < 0.01) {
      return '9:16 Vertical (Mobile / Shorts / Stream Chat)';
    }
    if (dec > 1.78) {
      return `Custom Ultrawide (${decimalRatio}:1)`;
    }
    if (dec < 1.33) {
      return `Custom Narrow / Portrait (${decimalRatio}:1)`;
    }
    return `Custom Aspect Ratio (${decimalRatio}:1)`;
  }, [width, height, g, decimalRatio]);

  // Diagonal PPI: sqrt(w^2 + h^2) / diagonalInches
  const ppiMetrics = useMemo(() => {
    if (!screenSize || screenSize <= 0) return null;
    const diagonalPixels = Math.sqrt(width * width + height * height);
    const ppi = diagonalPixels / screenSize;
    const dotPitchMm = 25.4 / ppi;
    return {
      ppi: ppi.toFixed(1),
      dotPitchMm: dotPitchMm.toFixed(4),
      diagonalPixels: Math.round(diagonalPixels),
    };
  }, [width, height, screenSize]);

  // Stretched Resolution Helper
  // Compute stretched resolution keeping native height H: W_stretched = round(H * targetW / targetH)
  const stretchedOptions = useMemo<StretchedOption[]>(() => {
    const targets = [
      {
        ratioName: '4:3',
        targetW: 4,
        targetH: 3,
        description: 'Most popular competitive ratio. Widens player targets by 33% for faster tracking.',
      },
      {
        ratioName: '5:4',
        targetW: 5,
        targetH: 4,
        description: 'Extreme horizontal stretch. Widens targets by 42% with lower pixel overhead.',
      },
      {
        ratioName: '16:10',
        targetW: 16,
        targetH: 10,
        description: 'Balanced hybrid stretch. Moderate widening (+11%) with superior clarity.',
      },
      {
        ratioName: '1:1',
        targetW: 1,
        targetH: 1,
        description: 'Ultra square stretch. Maximizes horizontal stretching (+78%) on wide screens.',
      },
    ];

    const nativePixels = width * height;

    return targets.map((t) => {
      const stretchedW = Math.round(height * (t.targetW / t.targetH));
      const stretchedH = height;
      const mp = (stretchedW * stretchedH) / 1_000_000;
      const reduction = ((nativePixels - stretchedW * stretchedH) / nativePixels) * 100;
      // Horizontal stretch factor relative to 16:9 aspect if stretched to fill
      const nativeAspect = width / height;
      const targetAspect = t.targetW / t.targetH;
      const stretchFactor = nativeAspect / targetAspect;

      return {
        ratioName: t.ratioName,
        targetW: t.targetW,
        targetH: t.targetH,
        stretchedWidth: stretchedW,
        stretchedHeight: stretchedH,
        megapixels: mp,
        pixelReductionPercent: reduction,
        horizontalStretchFactor: stretchFactor,
        description: t.description,
      };
    });
  }, [width, height]);

  // Apply a preset or stretched resolution
  const handleApplyResolution = (w: number, h: number) => {
    setWidthInput(w.toString());
    setHeightInput(h.toString());
  };

  // Copy Summary Handler
  const handleCopySummary = () => {
    const text = [
      `=== Gamer Aspect Ratio & Stretched Resolution Report ===`,
      `Input Resolution: ${width} × ${height} px`,
      `Simplified Aspect Ratio: ${simplifiedRatio.display}`,
      `Decimal Ratio: ${decimalRatio}:1`,
      `Classification: ${commonName}`,
      `Total Pixels: ${(width * height).toLocaleString()} px (${megapixels.toFixed(2)} MP)`,
      ppiMetrics ? `Screen Size: ${screenSize}" → Pixel Density: ${ppiMetrics.ppi} PPI (Dot pitch: ${ppiMetrics.dotPitchMm} mm)` : `Screen Size: Not specified`,
      ``,
      `--- Stretched Resolutions (Keeping Height ${height}px) ---`,
      ...stretchedOptions.map(
        (s) =>
          `• ${s.ratioName} Stretched: ${s.stretchedWidth} × ${s.stretchedHeight} (${s.megapixels.toFixed(2)} MP, ${s.pixelReductionPercent >= 0 ? `-${s.pixelReductionPercent.toFixed(1)}%` : `+${Math.abs(s.pixelReductionPercent).toFixed(1)}%`} GPU pixels, ${s.horizontalStretchFactor.toFixed(2)}x horizontal width)`
      ),
      ``,
      `* Note: Aspect ratios computed using Greatest Common Divisor (GCD). PPI computed via diagonal Pythagorean distance.`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset to default 1920x1080 27"
  const handleReset = () => {
    setWidthInput('1920');
    setHeightInput('1080');
    setScreenSizeInput('27');
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Compass className="w-3.5 h-3.5" />
              Aspect Ratio & Pixel Geometry
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3" />
              GCD Simplification & Stretched Helper
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Gamer Aspect Ratio & Stretched Resolution Calculator
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Compute exact aspect ratios via GCD, generate competitive stretched resolutions (4:3, 5:4, 16:10), and calculate screen PPI pixel density.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Copy resolution analysis"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Reset to 1080p 27-inch default"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Math Explanation Banner */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-4 sm:p-5 flex items-start gap-3.5 text-slate-300 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="font-semibold text-blue-300 text-sm sm:text-base">
            Exact Mathematical Formulas
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono text-slate-300 mt-1">
            <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
              <span className="text-blue-400 font-semibold block">Aspect Ratio:</span>
              (Width ÷ GCD) : (Height ÷ GCD)
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
              <span className="text-emerald-400 font-semibold block">Stretched Width:</span>
              round(NativeHeight × TargetW ÷ TargetH)
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
              <span className="text-cyan-400 font-semibold block">Diagonal PPI:</span>
              √(Width² + Height²) ÷ DiagonalInches
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Inputs (Left) and Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-5 bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-400" />
              Resolution & Screen Inputs
            </h2>
            <span className="text-[11px] text-slate-400">Pixel Dimensions</span>
          </div>

          {/* Width & Height inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="width-input" className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                Width (Pixels) <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="width-input"
                  type="number"
                  min="1"
                  max="32000"
                  step="1"
                  value={widthInput}
                  onChange={(e) => setWidthInput(e.target.value)}
                  placeholder="1920"
                  className={`w-full bg-slate-950 border rounded-lg px-3 py-2.5 text-white font-mono text-base font-bold focus:outline-none focus:ring-2 pr-10 ${
                    isValidWidth ? 'border-slate-700 focus:ring-blue-500' : 'border-rose-500 focus:ring-rose-500'
                  }`}
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs font-semibold pointer-events-none">
                  px
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="height-input" className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                Height (Pixels) <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="height-input"
                  type="number"
                  min="1"
                  max="32000"
                  step="1"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  placeholder="1080"
                  className={`w-full bg-slate-950 border rounded-lg px-3 py-2.5 text-white font-mono text-base font-bold focus:outline-none focus:ring-2 pr-10 ${
                    isValidHeight ? 'border-slate-700 focus:ring-blue-500' : 'border-rose-500 focus:ring-rose-500'
                  }`}
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs font-semibold pointer-events-none">
                  px
                </span>
              </div>
            </div>
          </div>

          {(!isValidWidth || !isValidHeight) && (
            <p className="text-xs text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              Please enter valid positive pixel dimensions (e.g. 1920 × 1080).
            </p>
          )}

          {/* Screen Size (Diagonal Inches) Optional */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="screen-size-input" className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                Screen Size (Diagonal Inches)
              </label>
              <span className="text-[11px] text-slate-400">Optional for PPI</span>
            </div>

            <div className="relative">
              <input
                id="screen-size-input"
                type="number"
                min="5"
                max="200"
                step="0.5"
                value={screenSizeInput}
                onChange={(e) => setScreenSizeInput(e.target.value)}
                placeholder="e.g. 27"
                className={`w-full bg-slate-950 border rounded-lg px-3.5 py-2.5 text-white font-mono text-sm font-bold focus:outline-none focus:ring-2 pr-10 ${
                  isValidScreenSize ? 'border-slate-700 focus:ring-blue-500' : 'border-rose-500 focus:ring-rose-500'
                }`}
              />
              <span className="absolute right-3.5 top-2.5 text-slate-500 text-xs font-semibold pointer-events-none">
                inches
              </span>
            </div>

            {/* Quick Screen Size Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-slate-400">Common:</span>
              {SCREEN_SIZE_PRESETS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setScreenSizeInput(sz.toString())}
                  className={`text-xs px-2.5 py-1 rounded-md font-medium transition ${
                    screenSize === sz
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {sz}"
                </button>
              ))}
              {screenSizeInput && (
                <button
                  type="button"
                  onClick={() => setScreenSizeInput('')}
                  className="text-xs px-2 py-1 rounded-md text-slate-500 hover:text-slate-300 transition"
                  title="Clear screen size"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Quick Resolution Presets */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Quick Resolution Presets</span>
              <span className="text-[10px] text-slate-500">Click to apply</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto p-1 bg-slate-950/80 rounded-xl border border-slate-800">
              {COMMON_PRESETS.map((preset) => {
                const isSelected = width === preset.width && height === preset.height;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleApplyResolution(preset.width, preset.height)}
                    className={`text-left p-2 rounded-lg text-xs transition border ${
                      isSelected
                        ? 'bg-blue-950 border-blue-500 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`}
                  >
                    <div className="font-semibold truncate">{preset.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {preset.width} × {preset.height}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Calculated Outputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Ratio Card */}
          <div className="bg-slate-900/90 rounded-2xl p-5 sm:p-6 border border-slate-800 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Calculated Aspect Ratio
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono mt-0.5 flex items-baseline gap-2">
                  <span>{simplifiedRatio.display}</span>
                  <span className="text-base sm:text-lg font-normal text-cyan-400 font-mono">
                    ({decimalRatio}:1)
                  </span>
                </div>
              </div>

              <div className="self-start sm:self-auto">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border tracking-wide uppercase bg-blue-500/20 text-blue-300 border-blue-500/40">
                  <Tv className="w-3.5 h-3.5" />
                  {commonName.split(' ')[0]}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 mt-3 font-medium">
              {commonName}
            </p>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-800/80">
              {/* Total Pixels & Megapixels */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Resolution Megapixels</span>
                <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400 mt-0.5">
                  {megapixels.toFixed(2)}{' '}
                  <span className="text-xs font-normal text-slate-400">MP</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  {(width * height).toLocaleString()} total px
                </span>
              </div>

              {/* Decimal Ratio */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Decimal Ratio</span>
                <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400 mt-0.5">
                  {decimalRatio} : 1
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  GCD: {g}
                </span>
              </div>

              {/* PPI (if size provided) */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-[11px] text-slate-400 block">
                  Pixel Density (PPI) {screenSize ? `(${screenSize}")` : ''}
                </span>
                {ppiMetrics ? (
                  <>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-amber-300 mt-0.5">
                      {ppiMetrics.ppi}{' '}
                      <span className="text-xs font-normal text-slate-400">PPI</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Dot pitch: {ppiMetrics.dotPitchMm} mm
                    </span>
                  </>
                ) : (
                  <div className="text-xs text-slate-500 italic mt-1">
                    Enter screen size to calculate PPI
                  </div>
                )}
              </div>
            </div>

            {/* Visual Aspect Ratio Proportions Box */}
            <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-1.5">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                  Geometric Proportion Preview
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {width} × {height} ({decimalRatio}:1)
                </span>
              </div>

              <div className="w-full h-28 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center p-2 relative overflow-hidden">
                {/* Visual monitor container (16:9 bounding frame) */}
                <div
                  className="bg-blue-600/20 border-2 border-blue-500 rounded-md flex items-center justify-center transition-all duration-300 shadow-lg relative"
                  style={{
                    aspectRatio: `${width} / ${height}`,
                    maxHeight: '100%',
                    maxWidth: '100%',
                  }}
                >
                  <span className="text-xs font-mono font-bold text-blue-200 px-2 py-0.5 bg-slate-900/80 rounded border border-blue-500/30">
                    {simplifiedRatio.display}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stretched Resolution Helper Section */}
          <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Stretched Resolution Helper (Native Height: {height}px)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Calculates custom resolutions maintaining full native vertical sharpness ({height}p) for competitive esports stretching.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded border border-slate-800 self-start sm:self-auto">
                round(Height × RatioW ÷ RatioH)
              </span>
            </div>

            {/* Stretched Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stretchedOptions.map((opt) => (
                <div
                  key={opt.ratioName}
                  className="bg-slate-950/80 rounded-xl p-3.5 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                          {opt.ratioName} Stretched
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          {opt.stretchedWidth} × {opt.stretchedHeight}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                        {opt.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Render Load</span>
                      <span className="text-cyan-300 font-semibold">
                        {opt.megapixels.toFixed(2)} MP ({opt.pixelReductionPercent >= 0 ? `-${opt.pixelReductionPercent.toFixed(0)}%` : `+${Math.abs(opt.pixelReductionPercent).toFixed(0)}%`})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Target Width</span>
                      <span className="text-amber-300 font-semibold">
                        {opt.horizontalStretchFactor.toFixed(2)}× horizontal
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApplyResolution(opt.stretchedWidth, opt.stretchedHeight)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                  >
                    <span>Test {opt.stretchedWidth} × {opt.stretchedHeight}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Benchmark Verification Summary */}
          <div className="bg-slate-900/90 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Benchmark Checks & Verification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px]">1920×1080 Native</span>
                <span className="text-emerald-400 font-bold font-mono">16:9 • 2.07 MP</span>
                <p className="text-[10px] text-slate-500 mt-0.5">2,073,600 total pixels</p>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px]">4:3 Stretched at 1080p</span>
                <span className="text-cyan-400 font-bold font-mono">1440 × 1080</span>
                <p className="text-[10px] text-slate-500 mt-0.5">1080 × (4÷3) = 1440px</p>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block text-[10px]">27-inch 2560×1440</span>
                <span className="text-amber-400 font-bold font-mono">PPI ≈ 108.8</span>
                <p className="text-[10px] text-slate-500 mt-0.5">√(2560²+1440²) ÷ 27</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Educational Guide: Stretched Resolution in Competitive Esports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
            <Eye className="w-4 h-4" />
            Why Pro Gamers Use 4:3 Stretched
          </div>
          <p className="text-slate-400 leading-relaxed">
            In competitive tactical shooters like Counter-Strike 2, stretching a 4:3 image onto a 16:9 display expands player character models horizontally by approximately <strong>33%</strong>. This makes heads and silhouettes appear wider and visually easier to track when holding angles.
          </p>
          <p className="text-slate-400 leading-relaxed">
            Additionally, running <code className="text-white font-mono">1440×1080</code> or <code className="text-white font-mono">1280×960</code> renders 25% to 41% fewer pixels than native 1080p, substantially boosting minimum framerates (1% lows) on CPU-bound and GPU-bound systems.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
            <Monitor className="w-4 h-4" />
            What is PPI and Why Does Screen Size Matter?
          </div>
          <p className="text-slate-400 leading-relaxed">
            <strong>Pixels Per Inch (PPI)</strong> defines the physical density of pixels on your display panel. A 27-inch 1440p monitor achieves <strong>108.8 PPI</strong>, providing significantly crispier text, distant character readability, and crosshair clarity compared to a 24-inch 1080p panel (91.8 PPI).
          </p>
          <p className="text-slate-400 leading-relaxed">
            Higher PPI also reduces jagged edges (aliasing), allowing competitive players to reduce or disable performance-heavy anti-aliasing (MSAA/TAA) without visual shimmering.
          </p>
        </div>
      </div>
    </div>
  );
}
