/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Gem,
  Info,
  Layers,
  Lock,
  Package,
  RotateCcw,
  Shield,
  Sparkles,
} from 'lucide-react';

export type BeaconLayers = 1 | 2 | 3 | 4;
export type BeaconMaterialId = 'iron' | 'gold' | 'diamond' | 'emerald' | 'netherite';

export interface BeaconMaterialOption {
  id: BeaconMaterialId;
  name: string;
  blockName: string;
  itemSingular: string;
  itemPlural: string;
  accentClass: string;
  badgeClass: string;
  acquisitionNote: string;
}

export const BEACON_MATERIALS: Record<BeaconMaterialId, BeaconMaterialOption> = {
  iron: {
    id: 'iron',
    name: 'Iron',
    blockName: 'Block of Iron',
    itemSingular: 'Iron Ingot',
    itemPlural: 'Iron Ingots',
    accentClass: 'text-slate-200',
    badgeClass: 'border-slate-400/50 bg-slate-500/15 text-slate-100',
    acquisitionNote: 'Most practical survival choice — easy to supply from an iron farm or mining.',
  },
  gold: {
    id: 'gold',
    name: 'Gold',
    blockName: 'Block of Gold',
    itemSingular: 'Gold Ingot',
    itemPlural: 'Gold Ingots',
    accentClass: 'text-amber-300',
    badgeClass: 'border-amber-400/50 bg-amber-500/15 text-amber-100',
    acquisitionNote: 'Great mid-game choice using Nether gold ore or a Zombified Piglin farm.',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    blockName: 'Block of Emerald',
    itemSingular: 'Emerald',
    itemPlural: 'Emeralds',
    accentClass: 'text-emerald-300',
    badgeClass: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100',
    acquisitionNote: 'Fastest renewable mineral via villager trading halls.',
  },
  diamond: {
    id: 'diamond',
    name: 'Diamond',
    blockName: 'Block of Diamond',
    itemSingular: 'Diamond',
    itemPlural: 'Diamonds',
    accentClass: 'text-cyan-300',
    badgeClass: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100',
    acquisitionNote: 'High-flex prestige build; identical beacon power and range to Iron.',
  },
  netherite: {
    id: 'netherite',
    name: 'Netherite',
    blockName: 'Block of Netherite',
    itemSingular: 'Netherite Ingot',
    itemPlural: 'Netherite Ingots',
    accentClass: 'text-purple-300',
    badgeClass: 'border-purple-400/50 bg-purple-500/15 text-purple-100',
    acquisitionNote:
      'Ultra-rare flex material (each ingot crafts from 4 Netherite Scrap + 4 Gold Ingots); identical power to Iron.',
  },
};

export interface PyramidLayerSpec {
  layer: BeaconLayers;
  dimension: string;
  sideLength: number;
  layerBlocks: number;
  cumulativeBlocks: number;
  cumulativeIngots: number;
  rangeBlocks: number;
  unlockedHeadline: string;
  unlockedDetail: string;
}

export const PYRAMID_LAYER_SPECS: PyramidLayerSpec[] = [
  {
    layer: 1,
    dimension: '3×3',
    sideLength: 3,
    layerBlocks: 9,
    cumulativeBlocks: 9,
    cumulativeIngots: 81,
    rangeBlocks: 30,
    unlockedHeadline: 'Speed I or Haste I',
    unlockedDetail: 'Unlocks primary Tier 1 effects (Speed I, Haste I).',
  },
  {
    layer: 2,
    dimension: '5×5',
    sideLength: 5,
    layerBlocks: 25,
    cumulativeBlocks: 34,
    cumulativeIngots: 306,
    rangeBlocks: 40,
    unlockedHeadline: '+ Resistance I or Jump Boost I',
    unlockedDetail: 'Adds Tier 2 primary choices (Resistance I, Jump Boost I).',
  },
  {
    layer: 3,
    dimension: '7×7',
    sideLength: 7,
    layerBlocks: 49,
    cumulativeBlocks: 83,
    cumulativeIngots: 747,
    rangeBlocks: 50,
    unlockedHeadline: '+ Strength I',
    unlockedDetail: 'Adds Tier 3 primary choice (Strength I).',
  },
  {
    layer: 4,
    dimension: '9×9',
    sideLength: 9,
    layerBlocks: 81,
    cumulativeBlocks: 164,
    cumulativeIngots: 1476,
    rangeBlocks: 60,
    unlockedHeadline: 'Secondary: Regeneration I or Level II Primary',
    unlockedDetail:
      'Unlocks secondary slot: add Regeneration I alongside your primary, or upgrade your primary effect to Level II (e.g. Haste II, Speed II, Strength II).',
  },
];

export const INGOTS_PER_BLOCK = 9;
export const ITEMS_PER_STACK = 64;

export interface BeaconPlanResult {
  valid: boolean;
  error?: string;
  layers: BeaconLayers;
  material: BeaconMaterialOption;
  blocksNeeded: number;
  ingotsNeeded: number;
  ingotFullStacks: number;
  ingotRemainder: number;
  ingotExactStacks: number;
  ingotStacksRoundedUp: number;
  blockFullStacks: number;
  blockRemainder: number;
  blockStacksRoundedUp: number;
  rangeBlocks: number;
  layerBreakdown: PyramidLayerSpec[];
  unlockedEffects: {
    tier: BeaconLayers;
    title: string;
    detail: string;
    unlocked: boolean;
  }[];
  netheriteScrapNeeded: number | null;
  netheriteGoldNeeded: number | null;
}

export function calculateBeaconPlan(
  layers: number,
  materialId: BeaconMaterialId
): BeaconPlanResult {
  const material = BEACON_MATERIALS[materialId] || BEACON_MATERIALS.iron;

  if (!Number.isFinite(layers) || !Number.isInteger(layers) || layers < 1 || layers > 4) {
    const fallbackSpec = PYRAMID_LAYER_SPECS[3];
    return {
      valid: false,
      error: 'Target pyramid layers must be a whole number from 1 to 4.',
      layers: 4,
      material,
      blocksNeeded: fallbackSpec.cumulativeBlocks,
      ingotsNeeded: fallbackSpec.cumulativeIngots,
      ingotFullStacks: 23,
      ingotRemainder: 4,
      ingotExactStacks: 23.06,
      ingotStacksRoundedUp: 24,
      blockFullStacks: 2,
      blockRemainder: 36,
      blockStacksRoundedUp: 3,
      rangeBlocks: 60,
      layerBreakdown: PYRAMID_LAYER_SPECS,
      unlockedEffects: PYRAMID_LAYER_SPECS.map((s) => ({
        tier: s.layer,
        title: s.unlockedHeadline,
        detail: s.unlockedDetail,
        unlocked: true,
      })),
      netheriteScrapNeeded: null,
      netheriteGoldNeeded: null,
    };
  }

  const validLayers = layers as BeaconLayers;
  const spec = PYRAMID_LAYER_SPECS.find((s) => s.layer === validLayers) || PYRAMID_LAYER_SPECS[3];

  const blocksNeeded = spec.cumulativeBlocks;
  const ingotsNeeded = blocksNeeded * INGOTS_PER_BLOCK;
  const ingotFullStacks = Math.floor(ingotsNeeded / ITEMS_PER_STACK);
  const ingotRemainder = ingotsNeeded % ITEMS_PER_STACK;
  const ingotExactStacks = Number((ingotsNeeded / ITEMS_PER_STACK).toFixed(2));
  const ingotStacksRoundedUp = Math.ceil(ingotsNeeded / ITEMS_PER_STACK);

  const blockFullStacks = Math.floor(blocksNeeded / ITEMS_PER_STACK);
  const blockRemainder = blocksNeeded % ITEMS_PER_STACK;
  const blockStacksRoundedUp = Math.ceil(blocksNeeded / ITEMS_PER_STACK);

  const rangeBlocks = 20 + 10 * validLayers;

  const unlockedEffects = PYRAMID_LAYER_SPECS.map((s) => ({
    tier: s.layer,
    title: s.unlockedHeadline,
    detail: s.unlockedDetail,
    unlocked: s.layer <= validLayers,
  }));

  return {
    valid: true,
    layers: validLayers,
    material,
    blocksNeeded,
    ingotsNeeded,
    ingotFullStacks,
    ingotRemainder,
    ingotExactStacks,
    ingotStacksRoundedUp,
    blockFullStacks,
    blockRemainder,
    blockStacksRoundedUp,
    rangeBlocks,
    layerBreakdown: PYRAMID_LAYER_SPECS,
    unlockedEffects,
    netheriteScrapNeeded: materialId === 'netherite' ? ingotsNeeded * 4 : null,
    netheriteGoldNeeded: materialId === 'netherite' ? ingotsNeeded * 4 : null,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

const TOP_DOWN_GRID_COORDS = Array.from({ length: 81 }, (_, idx) => {
  const row = Math.floor(idx / 9);
  const col = idx % 9;
  const ringDist = Math.max(Math.abs(row - 4), Math.abs(col - 4));
  const layer: BeaconLayers = ringDist <= 1 ? 1 : ringDist === 2 ? 2 : ringDist === 3 ? 3 : 4;
  const isBeaconCenter = row === 4 && col === 4;
  return { idx, row, col, layer, isBeaconCenter };
});

export default function MinecraftBeaconPlanner() {
  const [layersText, setLayersText] = useState<string>('4');
  const [materialId, setMaterialId] = useState<BeaconMaterialId>('iron');

  const parsedLayers = parseNumStrict(layersText);
  const isLayersValid =
    Number.isFinite(parsedLayers) &&
    Number.isInteger(parsedLayers) &&
    parsedLayers >= 1 &&
    parsedLayers <= 4;

  const layersError = useMemo(() => {
    if (layersText.trim() === '') return 'Enter target pyramid layers (1–4).';
    if (!Number.isFinite(parsedLayers) || !Number.isInteger(parsedLayers) || parsedLayers < 1 || parsedLayers > 4) {
      return 'Target pyramid layers must be a whole number from 1 to 4.';
    }
    return null;
  }, [layersText, parsedLayers]);

  const result = useMemo(
    () => calculateBeaconPlan(parsedLayers, materialId),
    [parsedLayers, materialId]
  );

  const activeLayerDisplay: number = isLayersValid ? parsedLayers : 0;

  const handleReset = () => {
    setLayersText('4');
    setMaterialId('iron');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-400" />
                Pyramid Layers &amp; Material
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Pick pyramid size (1–4 layers) and mineral block type.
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

          {/* Target Layers (1-4) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mc-beacon-layers-input"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Target Pyramid Layers (1–4)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="mc-beacon-layers-input"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={4}
                  step={1}
                  value={layersText}
                  onChange={(e) => setLayersText(e.target.value)}
                  aria-invalid={!isLayersValid}
                  className={`field w-20 min-h-[38px] text-center font-mono tabular-nums text-sm ${
                    !isLayersValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Target pyramid layers">
              {PYRAMID_LAYER_SPECS.map((spec) => {
                const isSelected = isLayersValid && parsedLayers === spec.layer;
                return (
                  <button
                    key={spec.layer}
                    type="button"
                    onClick={() => setLayersText(String(spec.layer))}
                    className={`rounded-xl border p-3 text-center transition-all min-h-[68px] ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-emerald-400/40'
                    }`}
                  >
                    <div className="text-xs font-bold">Layer {spec.layer}</div>
                    <div className="text-[11px] font-mono text-emerald-300 mt-0.5 tabular-nums">
                      {spec.cumulativeBlocks} blocks
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">
                      {spec.dimension} base
                    </div>
                  </button>
                );
              })}
            </div>
            {layersError && (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{layersError}</span>
              </p>
            )}
          </div>

          {/* Block Material Selector */}
          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Block Material (9 Ingots / Gems per Block)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Block material selector">
              {(Object.keys(BEACON_MATERIALS) as BeaconMaterialId[]).map((matKey) => {
                const mat = BEACON_MATERIALS[matKey];
                const isSelected = materialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setMaterialId(mat.id)}
                    className={`rounded-xl border p-3 text-left transition-all min-h-[54px] ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-500/15 text-[var(--text)] ring-1 ring-emerald-400'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-emerald-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${mat.accentClass}`}>
                        {mat.blockName}
                      </span>
                      <span className="text-[10px] text-[var(--muted)]">9 {mat.name}</span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">
                      Counts in {mat.itemPlural}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              {result.material.acquisitionNote} You can freely mix any of these 5 block types in the same pyramid.
            </p>
          </div>

          {/* Visual Layer Diagram (Top-Down Squares) */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text)]">
              <span>Top-Down Pyramid Diagram (9×9 Max)</span>
              <span className="text-[11px] font-normal text-[var(--muted)]">Concentric Squares</span>
            </div>

            <div
              className="grid grid-cols-9 gap-1 w-full max-w-[240px] mx-auto aspect-square p-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
              role="img"
              aria-label={`Top-down ${activeLayerDisplay || 4}-layer beacon pyramid diagram`}
            >
              {TOP_DOWN_GRID_COORDS.map((cell) => {
                const isActive = cell.layer <= activeLayerDisplay;
                let cellClass =
                  'border-[var(--border)]/60 bg-[var(--bg)]/40 opacity-35';
                if (cell.isBeaconCenter && isActive) {
                  cellClass = 'border-sky-300 bg-sky-400/35 text-sky-100 font-bold';
                } else if (isActive) {
                  if (cell.layer === 1) {
                    cellClass = 'border-emerald-300/80 bg-emerald-500/45';
                  } else if (cell.layer === 2) {
                    cellClass = 'border-teal-400/70 bg-teal-500/30';
                  } else if (cell.layer === 3) {
                    cellClass = 'border-cyan-400/60 bg-cyan-500/20';
                  } else {
                    cellClass = 'border-amber-400/55 bg-amber-500/15';
                  }
                }
                return (
                  <div
                    key={cell.idx}
                    title={`Layer ${cell.layer}`}
                    className={`rounded-[3px] border flex items-center justify-center text-[9px] leading-none transition-colors ${cellClass}`}
                  >
                    {cell.isBeaconCenter ? '★' : ''}
                  </div>
                );
              })}
            </div>

            {/* Layer Ring Legend */}
            <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono tabular-nums">
              {PYRAMID_LAYER_SPECS.map((spec) => {
                const isActive = spec.layer <= activeLayerDisplay;
                return (
                  <div
                    key={spec.layer}
                    className={`rounded-md border px-2 py-1 flex items-center justify-between ${
                      isActive
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] opacity-55'
                    }`}
                  >
                    <span>
                      L{spec.layer}: {spec.dimension}
                    </span>
                    <span className="text-emerald-300">+{spec.layerBlocks}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                Beacon Pyramid Cost &amp; Effects
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `${result.layers}-Layer Pyramid · ${result.material.blockName} · Plus 1 Beacon block on top`
                  : 'Enter a valid pyramid layer count (1–4) to calculate beacon costs.'}
              </p>
            </div>
            <span className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${result.material.badgeClass}`}>
              {result.material.name}
            </span>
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
              {/* 4 Key Output Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Blocks Needed */}
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
                  <div className="text-xs text-emerald-200 flex items-center justify-between">
                    <span>Total Mineral Blocks Needed</span>
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="mc-beacon-blocks"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-emerald-100 tabular-nums"
                  >
                    {result.blocksNeeded.toLocaleString()}{' '}
                    <span className="text-sm font-normal font-sans text-emerald-200/80">blocks</span>
                  </div>
                  <div className="text-[11px] text-emerald-300/80 mt-1 tabular-nums">
                    {result.blockFullStacks > 0
                      ? `${result.blockStacksRoundedUp} stacks to carry (${result.blockFullStacks} full + ${result.blockRemainder}) · +1 Beacon`
                      : `${result.blocksNeeded} blocks (1 stack to carry) · +1 Beacon`}
                  </div>
                </div>

                {/* 2. Ingots / Gems Needed */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>{result.material.itemPlural} Needed</span>
                    <Gem className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="mc-beacon-ingots"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.ingotsNeeded.toLocaleString()}{' '}
                    <span className="text-sm font-normal font-sans text-[var(--text-soft)]">
                      {result.material.itemPlural.toLowerCase()}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.blocksNeeded} blocks × 9 {result.material.itemPlural.toLowerCase()} per block
                  </div>
                </div>

                {/* 3. Stacks of Ingots (64) */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Stacks of {result.material.itemPlural} (64)</span>
                    <Package className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div
                    data-testid="mc-beacon-stacks"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-sky-300 tabular-nums"
                  >
                    {result.ingotStacksRoundedUp}{' '}
                    <span className="text-sm font-normal font-sans text-[var(--text-soft)]">
                      {result.ingotStacksRoundedUp === 1 ? 'stack' : 'stacks'} (rounded up)
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.ingotExactStacks} exact stacks ({result.ingotFullStacks} full + {result.ingotRemainder}{' '}
                    {result.material.itemPlural.toLowerCase()})
                  </div>
                </div>

                {/* 4. Effect Range */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Beacon Effect Range</span>
                    <Compass className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div
                    data-testid="mc-beacon-range"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-purple-300 tabular-nums"
                  >
                    {result.rangeBlocks}{' '}
                    <span className="text-base font-normal font-sans text-[var(--text-soft)]">blocks</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    Formula: 20 + (10 × {result.layers}) = {result.rangeBlocks} blocks horizontally
                  </div>
                </div>
              </div>

          {/* Netherite Extra Breakdown */}
          {result.netheriteScrapNeeded !== null && result.netheriteGoldNeeded !== null && (
            <div className="rounded-xl border border-purple-500/40 bg-purple-500/10 p-3.5 text-xs text-purple-200 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <span>
                <strong>Netherite Crafting Cost:</strong> {result.ingotsNeeded.toLocaleString()} Netherite Ingots require{' '}
                <strong>{result.netheriteScrapNeeded.toLocaleString()} Netherite Scrap</strong> (Ancient Debris) plus{' '}
                <strong>{result.netheriteGoldNeeded.toLocaleString()} Gold Ingots</strong>.
              </span>
            </div>
          )}

          {/* Effects Unlocked by Tier */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                <Shield className="w-4 h-4 text-emerald-400" />
                Beacon Effects Unlocked (Tier 1–4)
              </div>
              <span className="text-[11px] text-[var(--muted)]">
                {result.layers} of 4 tiers active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {result.unlockedEffects.map((eff) => (
                <div
                  key={eff.tier}
                  className={`rounded-lg border p-3 transition-colors ${
                    eff.unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-[var(--border)] bg-[var(--surface)] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
                      {eff.unlocked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
                      )}
                      Layer {eff.tier}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        eff.unlocked ? 'text-emerald-300' : 'text-[var(--muted)]'
                      }`}
                    >
                      {eff.unlocked ? 'Unlocked' : `Needs ${PYRAMID_LAYER_SPECS[eff.tier - 1].cumulativeBlocks} blocks`}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-amber-300 mt-1.5">{eff.title}</div>
                  <p className="text-[11px] text-[var(--muted)] mt-0.5 leading-snug">{eff.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Layer-by-Layer Cumulative Table */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[var(--text)]">
                Layer-by-Layer Pyramid Breakdown
              </div>
              <span className="text-[11px] text-[var(--muted)]">Cumulative totals</span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="w-full min-w-[480px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]">
                    <th className="py-2.5 px-3 font-semibold">Layers</th>
                    <th className="py-2.5 px-3 font-semibold">Added Base</th>
                    <th className="py-2.5 px-3 font-semibold">Total Blocks</th>
                    <th className="py-2.5 px-3 font-semibold">{result.material.itemPlural}</th>
                    <th className="py-2.5 px-3 font-semibold">Stacks (64)</th>
                    <th className="py-2.5 px-3 font-semibold">Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] font-mono tabular-nums">
                  {result.layerBreakdown.map((row) => {
                    const isCurrent = row.layer === result.layers;
                    const stacks = Math.floor(row.cumulativeIngots / 64);
                    const rem = row.cumulativeIngots % 64;
                    const carryStacks = Math.ceil(row.cumulativeIngots / 64);
                    return (
                      <tr
                        key={row.layer}
                        className={
                          isCurrent
                            ? 'bg-emerald-500/15 font-semibold text-[var(--text)]'
                            : 'text-[var(--text-soft)]'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          {row.layer} {row.layer === 1 ? 'Layer' : 'Layers'}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] text-emerald-300 font-bold">
                              (Selected)
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {row.dimension} (+{row.layerBlocks})
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text)] font-bold whitespace-nowrap">
                          {row.cumulativeBlocks}
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 whitespace-nowrap">
                          {row.cumulativeIngots.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {carryStacks} ({stacks}s + {rem})
                        </td>
                        <td className="py-2.5 px-3 text-purple-300 whitespace-nowrap">
                          {row.rangeBlocks} blocks
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Beacon Placement Note */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-1.5 text-xs text-[var(--text-soft)] leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
              <Info className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Pyramid Construction Notes</span>
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Every pyramid must be solid underneath the Beacon block (hollow pyramids will not activate), and the Beacon needs an unobstructed sky column (transparent blocks like glass or stained glass panes do not block the beam). Range follows <span className="font-mono text-[var(--text-soft)]">20 + 10 × layers</span> blocks (<span className="font-mono">30 / 40 / 50 / 60</span>).
            </p>
          </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
