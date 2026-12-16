/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Compass,
  Copy,
  DoorOpen,
  Info,
  MapPin,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

export type PortalDirection = 'overworld_to_nether' | 'nether_to_overworld';

export const NETHER_SCALE = 8;
export const OVERWORLD_SEARCH_RADIUS = 128;
export const NETHER_SEARCH_RADIUS = 16;

export interface PortalLinkerInput {
  direction: PortalDirection;
  x: number;
  y: number;
  z: number;
}

export interface SearchBoxRange {
  dimensionName: 'Overworld' | 'Nether';
  radiusBlocks: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface PortalLinkerResult {
  valid: boolean;
  error?: string;
  direction: PortalDirection;
  sourceDimension: 'Overworld' | 'Nether';
  targetDimension: 'Overworld' | 'Nether';
  sourceX: number;
  sourceY: number;
  sourceZ: number;
  exactX: number;
  exactY: number;
  exactZ: number;
  roundedX: number;
  roundedY: number;
  roundedZ: number;
  hasFractionalCoords: boolean;
  destinationSearchBox: SearchBoxRange;
  returnSearchBox: SearchBoxRange;
}

function normalizeZero(val: number): number {
  return val === 0 ? 0 : val;
}

function roundDecimal(val: number): number {
  return normalizeZero(Number(val.toFixed(3)));
}

export function calculatePortalLink(input: PortalLinkerInput): PortalLinkerResult {
  const { direction, x, y, z } = input;

  const sourceDimension: 'Overworld' | 'Nether' =
    direction === 'overworld_to_nether' ? 'Overworld' : 'Nether';
  const targetDimension: 'Overworld' | 'Nether' =
    direction === 'overworld_to_nether' ? 'Nether' : 'Overworld';

  const invalid = (error: string): PortalLinkerResult => ({
    valid: false,
    error,
    direction,
    sourceDimension,
    targetDimension,
    sourceX: 800,
    sourceY: 70,
    sourceZ: 400,
    exactX: 100,
    exactY: 70,
    exactZ: 50,
    roundedX: 100,
    roundedY: 70,
    roundedZ: 50,
    hasFractionalCoords: false,
    destinationSearchBox: {
      dimensionName: 'Nether',
      radiusBlocks: NETHER_SEARCH_RADIUS,
      minX: 84,
      maxX: 116,
      minZ: 34,
      maxZ: 66,
    },
    returnSearchBox: {
      dimensionName: 'Overworld',
      radiusBlocks: OVERWORLD_SEARCH_RADIUS,
      minX: 672,
      maxX: 928,
      minZ: 272,
      maxZ: 528,
    },
  });

  if (!Number.isFinite(x) || Math.abs(x) > 30_000_000) {
    return invalid('X coordinate must be between -30,000,000 and 30,000,000.');
  }
  if (!Number.isFinite(z) || Math.abs(z) > 30_000_000) {
    return invalid('Z coordinate must be between -30,000,000 and 30,000,000.');
  }
  if (!Number.isFinite(y) || y < -64 || y > 320) {
    return invalid('Y elevation must be between -64 and 320.');
  }

  const exactX = normalizeZero(
    direction === 'overworld_to_nether' ? x / NETHER_SCALE : x * NETHER_SCALE
  );
  const exactY = normalizeZero(y);
  const exactZ = normalizeZero(
    direction === 'overworld_to_nether' ? z / NETHER_SCALE : z * NETHER_SCALE
  );

  const roundedX = normalizeZero(Math.round(exactX));
  const roundedY = normalizeZero(Math.round(exactY));
  const roundedZ = normalizeZero(Math.round(exactZ));

  const hasFractionalCoords =
    Math.abs(exactX - roundedX) > 1e-6 ||
    Math.abs(exactZ - roundedZ) > 1e-6 ||
    Math.abs(exactY - roundedY) > 1e-6;

  const destRadius =
    targetDimension === 'Nether' ? NETHER_SEARCH_RADIUS : OVERWORLD_SEARCH_RADIUS;
  const retRadius =
    sourceDimension === 'Nether' ? NETHER_SEARCH_RADIUS : OVERWORLD_SEARCH_RADIUS;

  const destinationSearchBox: SearchBoxRange = {
    dimensionName: targetDimension,
    radiusBlocks: destRadius,
    minX: normalizeZero(roundedX - destRadius),
    maxX: normalizeZero(roundedX + destRadius),
    minZ: normalizeZero(roundedZ - destRadius),
    maxZ: normalizeZero(roundedZ + destRadius),
  };

  const sourceRoundedX = normalizeZero(Math.round(x));
  const sourceRoundedZ = normalizeZero(Math.round(z));
  const returnSearchBox: SearchBoxRange = {
    dimensionName: sourceDimension,
    radiusBlocks: retRadius,
    minX: normalizeZero(sourceRoundedX - retRadius),
    maxX: normalizeZero(sourceRoundedX + retRadius),
    minZ: normalizeZero(sourceRoundedZ - retRadius),
    maxZ: normalizeZero(sourceRoundedZ + retRadius),
  };

  return {
    valid: true,
    direction,
    sourceDimension,
    targetDimension,
    sourceX: normalizeZero(x),
    sourceY: normalizeZero(y),
    sourceZ: normalizeZero(z),
    exactX: roundDecimal(exactX),
    exactY: roundDecimal(exactY),
    exactZ: roundDecimal(exactZ),
    roundedX,
    roundedY,
    roundedZ,
    hasFractionalCoords,
    destinationSearchBox,
    returnSearchBox,
  };
}

export function parseNumStrict(raw: string): number {
  const normalized = raw
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/,/g, '')
    .replace(/^([+-])\s+/, '$1');
  if (normalized === '' || normalized === '-' || normalized === '+') {
    return Number.NaN;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? normalizeZero(parsed) : Number.NaN;
}

function toggleTextSign(raw: string): string {
  const normalized = raw.trim().replace(/[\u2212\u2013\u2014]/g, '-');
  if (normalized === '') return '-';
  if (normalized === '-') return '';
  if (normalized.startsWith('-')) return normalized.slice(1);
  if (normalized.startsWith('+')) return `-${normalized.slice(1)}`;
  return `-${normalized}`;
}

export default function MinecraftPortalLinker() {
  const [direction, setDirection] = useState<PortalDirection>('overworld_to_nether');
  const [xText, setXText] = useState<string>('800');
  const [yText, setYText] = useState<string>('70');
  const [zText, setZText] = useState<string>('400');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedX = parseNumStrict(xText);
  const parsedY = parseNumStrict(yText);
  const parsedZ = parseNumStrict(zText);

  const isXValid = Number.isFinite(parsedX) && Math.abs(parsedX) <= 30_000_000;
  const isYValid = Number.isFinite(parsedY) && parsedY >= -64 && parsedY <= 320;
  const isZValid = Number.isFinite(parsedZ) && Math.abs(parsedZ) <= 30_000_000;

  const coordsError = useMemo(() => {
    if (xText.trim() === '' || !isXValid) {
      return 'Enter a valid X coordinate (-30,000,000 to 30,000,000).';
    }
    if (yText.trim() === '' || !isYValid) {
      return 'Enter a valid Y elevation (-64 to 320).';
    }
    if (zText.trim() === '' || !isZValid) {
      return 'Enter a valid Z coordinate (-30,000,000 to 30,000,000).';
    }
    return null;
  }, [xText, yText, zText, isXValid, isYValid, isZValid]);

  const result = useMemo(
    () =>
      calculatePortalLink({
        direction,
        x: parsedX,
        y: parsedY,
        z: parsedZ,
      }),
    [direction, parsedX, parsedY, parsedZ]
  );

  const handleDirectionChange = (nextDir: PortalDirection) => {
    if (nextDir === direction) return;
    if (result.valid) {
      setXText(String(result.roundedX));
      setYText(String(result.roundedY));
      setZText(String(result.roundedZ));
    }
    setDirection(nextDir);
  };

  const handleCopyCoords = async () => {
    if (!result.valid) return;
    const coordStr = `${result.roundedX} ${result.roundedY} ${result.roundedZ}`;
    let ok = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(coordStr);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = coordStr;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setDirection('overworld_to_nether');
    setXText('800');
    setYText('70');
    setZText('400');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <DoorOpen className="w-5 h-5 text-purple-400" />
                Dimension &amp; Portal Coordinates
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Overworld &harr; Nether 8:1 horizontal scaling (Y stays unchanged).
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Dimension Direction Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Conversion Direction
              </span>
              <button
                type="button"
                onClick={() =>
                  handleDirectionChange(
                    direction === 'overworld_to_nether'
                      ? 'nether_to_overworld'
                      : 'overworld_to_nether'
                  )
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-300 hover:text-purple-200 transition-colors"
              >
                <ArrowLeftRight className="w-3 h-3" />
                Swap
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Portal conversion direction">
              <button
                type="button"
                onClick={() => setDirection('overworld_to_nether')}
                className={`rounded-xl border p-3 text-left transition-all min-h-[58px] ${
                  direction === 'overworld_to_nether'
                    ? 'border-purple-400 bg-purple-500/20 text-purple-100 ring-1 ring-purple-400'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-purple-400/40'
                }`}
              >
                <div className="text-xs font-bold">Overworld &rarr; Nether</div>
                <div className="text-[11px] font-mono text-purple-300 mt-0.5">X, Z &divide; 8</div>
              </button>

              <button
                type="button"
                onClick={() => setDirection('nether_to_overworld')}
                className={`rounded-xl border p-3 text-left transition-all min-h-[58px] ${
                  direction === 'nether_to_overworld'
                    ? 'border-purple-400 bg-purple-500/20 text-purple-100 ring-1 ring-purple-400'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-purple-400/40'
                }`}
              >
                <div className="text-xs font-bold">Nether &rarr; Overworld</div>
                <div className="text-[11px] font-mono text-purple-300 mt-0.5">X, Z &times; 8</div>
              </button>
            </div>
          </div>

          {/* X, Y, Z Coordinate Inputs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <span className="block text-xs font-semibold text-[var(--text)]">
              {direction === 'overworld_to_nether' ? 'Overworld' : 'Nether'} Portal Coordinates
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="mc-portal-x"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  X (East/West)
                </label>
                <div className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => setXText((prev) => toggleTextSign(prev))}
                    aria-label="Toggle X negative sign"
                    title="Toggle positive or negative X"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 min-h-[44px] min-w-[38px] font-mono text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] hover:border-purple-400/50 shrink-0"
                  >
                    +/&minus;
                  </button>
                  <input
                    id="mc-portal-x"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={xText}
                    onChange={(e) => setXText(e.target.value)}
                    aria-invalid={!isXValid}
                    className={`field w-full min-w-0 min-h-[44px] font-mono tabular-nums text-sm ${
                      !isXValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mc-portal-y"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Y (Height)
                </label>
                <div className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => setYText((prev) => toggleTextSign(prev))}
                    aria-label="Toggle Y negative sign"
                    title="Toggle positive or negative Y"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 min-h-[44px] min-w-[38px] font-mono text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] hover:border-purple-400/50 shrink-0"
                  >
                    +/&minus;
                  </button>
                  <input
                    id="mc-portal-y"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={yText}
                    onChange={(e) => setYText(e.target.value)}
                    aria-invalid={!isYValid}
                    className={`field w-full min-w-0 min-h-[44px] font-mono tabular-nums text-sm ${
                      !isYValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mc-portal-z"
                  className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                >
                  Z (North/South)
                </label>
                <div className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => setZText((prev) => toggleTextSign(prev))}
                    aria-label="Toggle Z negative sign"
                    title="Toggle positive or negative Z"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 min-h-[44px] min-w-[38px] font-mono text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] hover:border-purple-400/50 shrink-0"
                  >
                    +/&minus;
                  </button>
                  <input
                    id="mc-portal-z"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={zText}
                    onChange={(e) => setZText(e.target.value)}
                    aria-invalid={!isZValid}
                    className={`field w-full min-w-0 min-h-[44px] font-mono tabular-nums text-sm ${
                      !isZValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>
              </div>
            </div>

            {coordsError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{coordsError}</span>
              </p>
            )}

            {/* Quick Example Presets (Labelled Examples) */}
            <div className="pt-1 space-y-1.5">
              <span className="block text-[11px] text-[var(--muted)]">
                Example Coordinates
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDirection('overworld_to_nether');
                    setXText('800');
                    setYText('64');
                    setZText('-400');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-purple-400/50 min-h-[36px]"
                >
                  Overworld (800, 64, -400)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection('overworld_to_nether');
                    setXText('-1000');
                    setYText('64');
                    setZText('605');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-purple-400/50 min-h-[36px]"
                >
                  Fractional (-1000, 64, 605)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection('nether_to_overworld');
                    setXText('100');
                    setYText('64');
                    setZText('-50');
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--text-soft)] hover:border-purple-400/50 min-h-[36px]"
                >
                  Nether (100, 64, -50)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Outputs & Search Box */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-purple-400" />
                Target {result.targetDimension} Portal &amp; Search Range
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `Converting ${result.sourceDimension} (${result.sourceX}, ${result.sourceY}, ${result.sourceZ}) to ${result.targetDimension}`
                  : 'Enter valid X, Y, Z coordinates to compute exact portal link location.'}
              </p>
            </div>
            {result.valid && (
              <button
                type="button"
                onClick={handleCopyCoords}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 transition-colors min-h-[38px]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                {copied
                  ? `Copied ${result.roundedX} ${result.roundedY} ${result.roundedZ}`
                  : 'Copy Coordinates'}
              </button>
            )}
          </div>

          {!result.valid ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* Converted Coordinates Card + Per-Axis Breakdown */}
              <div className="rounded-xl border border-purple-500/40 bg-purple-500/10 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-purple-200">
                    Ideal {result.targetDimension} Portal Coordinates (Rounded Block)
                  </span>
                  <span className="text-[11px] font-mono text-purple-300">
                    {result.hasFractionalCoords
                      ? `Exact: (${result.exactX}, ${result.exactY}, ${result.exactZ})`
                      : 'Exact integer match'}
                  </span>
                </div>

                <div
                  data-testid="mc-portal-coords"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3"
                >
                  <div className="rounded-xl border border-purple-400/30 bg-[var(--bg)] p-3 text-center">
                    <div className="text-[11px] text-[var(--muted)]">X</div>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-purple-200 tabular-nums mt-0.5 break-all">
                      {result.roundedX}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5 tabular-nums">
                      exact {result.exactX}
                    </div>
                  </div>

                  <div className="rounded-xl border border-purple-400/30 bg-[var(--bg)] p-3 text-center">
                    <div className="text-[11px] text-[var(--muted)]">Y (Unchanged)</div>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-300 tabular-nums mt-0.5 break-all">
                      {result.roundedY}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5 tabular-nums">
                      exact {result.exactY}
                    </div>
                  </div>

                  <div className="rounded-xl border border-purple-400/30 bg-[var(--bg)] p-3 text-center">
                    <div className="text-[11px] text-[var(--muted)]">Z</div>
                    <div className="text-xl sm:text-2xl font-bold font-mono text-purple-200 tabular-nums mt-0.5 break-all">
                      {result.roundedZ}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5 tabular-nums">
                      exact {result.exactZ}
                    </div>
                  </div>
                </div>
              </div>

              {/* Portal Linking Search Box Ranges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-purple-400" />
                      {result.destinationSearchBox.dimensionName} Search Box
                    </span>
                    <span className="text-[11px] font-mono text-purple-300 font-semibold">
                      &plusmn;{result.destinationSearchBox.radiusBlocks} blocks
                    </span>
                  </div>
                  <div
                    data-testid="mc-portal-dest-box"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 font-mono text-xs space-y-1 tabular-nums"
                  >
                    <div>
                      X: <span className="text-purple-200 font-semibold">{result.destinationSearchBox.minX}</span> to{' '}
                      <span className="text-purple-200 font-semibold">{result.destinationSearchBox.maxX}</span>
                    </div>
                    <div>
                      Z: <span className="text-purple-200 font-semibold">{result.destinationSearchBox.minZ}</span> to{' '}
                      <span className="text-purple-200 font-semibold">{result.destinationSearchBox.maxZ}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--muted)] leading-snug">
                    When entering from {result.sourceDimension}, the game scans &plusmn;{result.destinationSearchBox.radiusBlocks} blocks horizontally in the {result.destinationSearchBox.dimensionName} for the closest existing portal.
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-sky-400" />
                      Return-Trip ({result.returnSearchBox.dimensionName}) Box
                    </span>
                    <span className="text-[11px] font-mono text-sky-300 font-semibold">
                      &plusmn;{result.returnSearchBox.radiusBlocks} blocks
                    </span>
                  </div>
                  <div
                    data-testid="mc-portal-return-box"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 font-mono text-xs space-y-1 tabular-nums"
                  >
                    <div>
                      X: <span className="text-sky-200 font-semibold">{result.returnSearchBox.minX}</span> to{' '}
                      <span className="text-sky-200 font-semibold">{result.returnSearchBox.maxX}</span>
                    </div>
                    <div>
                      Z: <span className="text-sky-200 font-semibold">{result.returnSearchBox.minZ}</span> to{' '}
                      <span className="text-sky-200 font-semibold">{result.returnSearchBox.maxZ}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--muted)] leading-snug">
                    When returning back to {result.returnSearchBox.dimensionName}, it scans &plusmn;{result.returnSearchBox.radiusBlocks} blocks horizontally around your original coordinates.
                  </p>
                </div>
              </div>

              {/* Clean Link Guarantee Callout */}
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-1.5 text-xs text-emerald-100 leading-relaxed">
                <div className="flex items-center gap-2 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Guaranteeing a Clean 1-to-1 Portal Link</span>
                </div>
                <p className="text-[11px] text-emerald-100/85">
                  Building and lighting your matching portal frame right at the exact converted spot{' '}
                  <strong className="font-mono">
                    ({result.roundedX}, {result.roundedY}, {result.roundedZ})
                  </strong>{' '}
                  places it at distance 0 from the game&apos;s ideal target — guaranteeing a clean link in both directions even if other portals exist inside the{' '}
                  &plusmn;{result.destinationSearchBox.radiusBlocks}-block / &plusmn;{result.returnSearchBox.radiusBlocks}-block search boxes.
                </p>
              </div>

              {/* 3D Y-Level Note */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-1.5 text-xs text-[var(--text-soft)] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                  <Info className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Why Y-Level Still Matters</span>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  The 8:1 scale applies only to horizontal X and Z coordinates — Y does not scale. However, if two portals sit near each other horizontally, Minecraft picks the closest match by full 3D distance, so matching Y (especially for Nether roof portals around Y=120–128 vs underground bases) prevents accidental cross-linking.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
