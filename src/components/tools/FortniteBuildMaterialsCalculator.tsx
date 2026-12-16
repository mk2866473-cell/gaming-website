/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Boxes,
  Clock,
  Hammer,
  Info,
  Layers,
  Package,
  RotateCcw,
  Shield,
} from 'lucide-react';

export const MATS_PER_PIECE = 10;
export const MATERIAL_CAP_PER_TYPE = 500;
export const MAX_TOTAL_CARRY_MATS = MATERIAL_CAP_PER_TYPE * 3; // 1,500 (500 Wood + 500 Brick + 500 Metal)

export type InputMode = 'preset' | 'custom';
export type StructurePresetId = 'tower_1x1' | 'box' | 'ramp_rush';
export type SplitStrategyId = 'balanced' | 'wood_first' | 'metal_first';

export interface StructurePreset {
  id: StructurePresetId;
  name: string;
  unitSingular: string;
  unitPlural: string;
  wallsPerUnit: number;
  floorsPerUnit: number;
  rampsPerUnit: number;
  roofsPerUnit: number;
  matsPerUnit: number;
  recipeLabel: string;
}

export const STRUCTURE_PRESETS: StructurePreset[] = [
  {
    id: 'tower_1x1',
    name: '1×1 Tower',
    unitSingular: 'level',
    unitPlural: 'levels',
    wallsPerUnit: 4,
    floorsPerUnit: 1,
    rampsPerUnit: 1,
    roofsPerUnit: 0,
    matsPerUnit: 60,
    recipeLabel: '4 walls + 1 ramp + 1 floor = 60 mats / level',
  },
  {
    id: 'box',
    name: 'Box',
    unitSingular: 'box',
    unitPlural: 'boxes',
    wallsPerUnit: 4,
    floorsPerUnit: 0,
    rampsPerUnit: 0,
    roofsPerUnit: 1,
    matsPerUnit: 50,
    recipeLabel: '4 walls + 1 roof = 50 mats / box',
  },
  {
    id: 'ramp_rush',
    name: 'Ramp Rush',
    unitSingular: 'tile',
    unitPlural: 'tiles',
    wallsPerUnit: 1,
    floorsPerUnit: 1,
    rampsPerUnit: 1,
    roofsPerUnit: 0,
    matsPerUnit: 30,
    recipeLabel: '1 ramp + 1 wall + 1 floor ≈ 30 mats / tile',
  },
];

export interface MaterialTypeInfo {
  id: 'wood' | 'brick' | 'metal';
  name: string;
  approxWallHpLabel: string;
  roleNote: string;
}

export const MATERIAL_TYPES: MaterialTypeInfo[] = [
  {
    id: 'wood',
    name: 'Wood',
    approxWallHpLabel: '~200 HP (approx.)',
    roleNote: 'Fastest initial build speed; ideal for ramp rushes and quick cover edits.',
  },
  {
    id: 'brick',
    name: 'Brick',
    approxWallHpLabel: '~300 HP (approx.)',
    roleNote: 'Balanced mid-game durability; good for multi-level towers and rotations.',
  },
  {
    id: 'metal',
    name: 'Metal',
    approxWallHpLabel: '~400+ HP (approx.)',
    roleNote: 'Highest finished HP; best reserved for final defensive boxes and tarping.',
  },
];

export interface MaterialAllocationRow extends MaterialTypeInfo {
  suggestedMats: number;
  piecesCovered: number;
  capPercent: number;
}

export interface FortniteBuildMaterialsInput {
  walls: number;
  floors: number;
  ramps: number;
  roofs: number;
  matsPerMinute: number;
  splitStrategy: SplitStrategyId;
}

export interface FortniteBuildMaterialsResult {
  valid: boolean;
  error?: string;
  wallsUsed: number;
  floorsUsed: number;
  rampsUsed: number;
  roofsUsed: number;
  totalPieces: number;
  totalMaterials: number;
  fullStacks500: number;
  remainderMats: number;
  exactStacks500: number;
  exceedsSingleTypeCap: boolean;
  exceedsTotalCarryCap: boolean;
  overflowBeyond1500: number;
  matsPerMinuteUsed: number;
  estimatedFarmMinutes: number;
  estimatedFarmSeconds: number;
  allocations: MaterialAllocationRow[];
}

function computeMaterialSplit(
  totalMaterials: number,
  strategy: SplitStrategyId
): { wood: number; brick: number; metal: number; overflow: number } {
  const cappedNeed = Math.min(totalMaterials, MAX_TOTAL_CARRY_MATS);
  const overflow = Math.max(0, totalMaterials - MAX_TOTAL_CARRY_MATS);

  if (cappedNeed <= 0) {
    return { wood: 0, brick: 0, metal: 0, overflow: 0 };
  }

  if (strategy === 'wood_first') {
    const wood = Math.min(MATERIAL_CAP_PER_TYPE, cappedNeed);
    const afterWood = cappedNeed - wood;
    const brick = Math.min(MATERIAL_CAP_PER_TYPE, afterWood);
    const metal = Math.min(MATERIAL_CAP_PER_TYPE, afterWood - brick);
    return { wood, brick, metal, overflow };
  }

  if (strategy === 'metal_first') {
    const metal = Math.min(MATERIAL_CAP_PER_TYPE, cappedNeed);
    const afterMetal = cappedNeed - metal;
    const brick = Math.min(MATERIAL_CAP_PER_TYPE, afterMetal);
    const wood = Math.min(MATERIAL_CAP_PER_TYPE, afterMetal - brick);
    return { wood, brick, metal, overflow };
  }

  // Balanced split across Wood / Brick / Metal (in 10-mat build increments where possible)
  const totalPieces = Math.floor(cappedNeed / MATS_PER_PIECE);
  const basePiecesEach = Math.floor(totalPieces / 3);
  const remainderPieces = totalPieces % 3;

  const wood = Math.min(
    MATERIAL_CAP_PER_TYPE,
    (basePiecesEach + (remainderPieces >= 1 ? 1 : 0)) * MATS_PER_PIECE
  );
  const brick = Math.min(
    MATERIAL_CAP_PER_TYPE,
    (basePiecesEach + (remainderPieces >= 2 ? 1 : 0)) * MATS_PER_PIECE
  );
  const metal = Math.min(MATERIAL_CAP_PER_TYPE, cappedNeed - wood - brick);

  return { wood, brick, metal, overflow };
}

export function calculateFortniteBuildMaterials(
  input: FortniteBuildMaterialsInput
): FortniteBuildMaterialsResult {
  const { walls, floors, ramps, roofs, matsPerMinute, splitStrategy } = input;

  const invalid = (error: string): FortniteBuildMaterialsResult => ({
    valid: false,
    error,
    wallsUsed: 20,
    floorsUsed: 5,
    rampsUsed: 5,
    roofsUsed: 0,
    totalPieces: 30,
    totalMaterials: 300,
    fullStacks500: 0,
    remainderMats: 300,
    exactStacks500: 0.6,
    exceedsSingleTypeCap: false,
    exceedsTotalCarryCap: false,
    overflowBeyond1500: 0,
    matsPerMinuteUsed: 150,
    estimatedFarmMinutes: 2,
    estimatedFarmSeconds: 120,
    allocations: MATERIAL_TYPES.map((m) => ({
      ...m,
      suggestedMats: 100,
      piecesCovered: 10,
      capPercent: 20,
    })),
  });

  const pieceChecks = [
    { label: 'Walls', val: walls },
    { label: 'Floors', val: floors },
    { label: 'Ramps', val: ramps },
    { label: 'Roofs', val: roofs },
  ];

  for (const item of pieceChecks) {
    if (!Number.isFinite(item.val) || !Number.isInteger(item.val) || item.val < 0) {
      return invalid(`${item.label} must be a whole number of 0 or more.`);
    }
    if (item.val > 2000) {
      return invalid(`${item.label} cannot exceed 2,000 pieces.`);
    }
  }

  if (!Number.isFinite(matsPerMinute) || matsPerMinute <= 0) {
    return invalid('Farming rate must be greater than 0 materials per minute.');
  }
  if (matsPerMinute > 2000) {
    return invalid('Farming rate cannot exceed 2,000 materials per minute.');
  }

  const totalPieces = walls + floors + ramps + roofs;
  const totalMaterials = totalPieces * MATS_PER_PIECE;
  const fullStacks500 = Math.floor(totalMaterials / MATERIAL_CAP_PER_TYPE);
  const remainderMats = totalMaterials % MATERIAL_CAP_PER_TYPE;
  const exactStacks500 = Number((totalMaterials / MATERIAL_CAP_PER_TYPE).toFixed(2));

  const split = computeMaterialSplit(totalMaterials, splitStrategy);
  const allocations: MaterialAllocationRow[] = MATERIAL_TYPES.map((m) => {
    const suggestedMats =
      m.id === 'wood' ? split.wood : m.id === 'brick' ? split.brick : split.metal;
    return {
      ...m,
      suggestedMats,
      piecesCovered: Math.floor(suggestedMats / MATS_PER_PIECE),
      capPercent: Number(((suggestedMats / MATERIAL_CAP_PER_TYPE) * 100).toFixed(0)),
    };
  });

  const estimatedFarmMinutes = Number((totalMaterials / matsPerMinute).toFixed(1));
  const estimatedFarmSeconds = Math.round((totalMaterials / matsPerMinute) * 60);

  return {
    valid: true,
    wallsUsed: walls,
    floorsUsed: floors,
    rampsUsed: ramps,
    roofsUsed: roofs,
    totalPieces,
    totalMaterials,
    fullStacks500,
    remainderMats,
    exactStacks500,
    exceedsSingleTypeCap: totalMaterials > MATERIAL_CAP_PER_TYPE,
    exceedsTotalCarryCap: totalMaterials > MAX_TOTAL_CARRY_MATS,
    overflowBeyond1500: split.overflow,
    matsPerMinuteUsed: matsPerMinute,
    estimatedFarmMinutes,
    estimatedFarmSeconds,
    allocations,
  };
}

function parseNumStrict(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatEstimateDuration(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0s';
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `~${secs}s`;
  if (secs === 0) return `~${mins} min`;
  return `~${mins}m ${secs}s`;
}

export default function FortniteBuildMaterialsCalculator() {
  const [inputMode, setInputMode] = useState<InputMode>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<StructurePresetId>('tower_1x1');
  const [presetUnitsText, setPresetUnitsText] = useState<string>('5');

  const [wallsText, setWallsText] = useState<string>('20');
  const [floorsText, setFloorsText] = useState<string>('5');
  const [rampsText, setRampsText] = useState<string>('5');
  const [roofsText, setRoofsText] = useState<string>('0');

  const [matsPerMinuteText, setMatsPerMinuteText] = useState<string>('150');
  const [splitStrategy, setSplitStrategy] = useState<SplitStrategyId>('balanced');

  const selectedPreset = useMemo(
    () => STRUCTURE_PRESETS.find((p) => p.id === selectedPresetId) || STRUCTURE_PRESETS[0],
    [selectedPresetId]
  );

  const presetUnits = parseNumStrict(presetUnitsText);
  const isPresetUnitsValid =
    Number.isFinite(presetUnits) &&
    Number.isInteger(presetUnits) &&
    presetUnits >= 1 &&
    presetUnits <= 200;

  const presetUnitsError = useMemo(() => {
    if (inputMode !== 'preset') return null;
    if (presetUnitsText.trim() === '') {
      return `Enter number of ${selectedPreset.unitPlural} (1–200).`;
    }
    if (!Number.isFinite(presetUnits) || !Number.isInteger(presetUnits) || presetUnits < 1) {
      return `Number of ${selectedPreset.unitPlural} must be a whole number of at least 1.`;
    }
    if (presetUnits > 200) {
      return `Number of ${selectedPreset.unitPlural} cannot exceed 200.`;
    }
    return null;
  }, [inputMode, presetUnitsText, presetUnits, selectedPreset.unitPlural]);

  const rawWalls = parseNumStrict(wallsText);
  const rawFloors = parseNumStrict(floorsText);
  const rawRamps = parseNumStrict(rampsText);
  const rawRoofs = parseNumStrict(roofsText);

  const customPiecesError = useMemo(() => {
    if (inputMode !== 'custom') return null;
    const fields = [
      { label: 'Walls', raw: wallsText, val: rawWalls },
      { label: 'Floors', raw: floorsText, val: rawFloors },
      { label: 'Ramps', raw: rampsText, val: rawRamps },
      { label: 'Roofs', raw: roofsText, val: rawRoofs },
    ];
    for (const f of fields) {
      if (f.raw.trim() === '') return `Enter ${f.label} count (0–2,000).`;
      if (!Number.isFinite(f.val) || !Number.isInteger(f.val) || f.val < 0 || f.val > 2000) {
        return `${f.label} must be a whole number from 0 to 2,000.`;
      }
    }
    return null;
  }, [inputMode, wallsText, floorsText, rampsText, roofsText, rawWalls, rawFloors, rawRamps, rawRoofs]);

  const matsPerMinute = parseNumStrict(matsPerMinuteText);
  const isRateValid =
    Number.isFinite(matsPerMinute) && matsPerMinute > 0 && matsPerMinute <= 2000;

  const rateError = useMemo(() => {
    if (matsPerMinuteText.trim() === '') return 'Enter an estimated farming rate (mats/min).';
    if (!Number.isFinite(matsPerMinute) || matsPerMinute <= 0) {
      return 'Farming rate must be greater than 0 mats/min.';
    }
    if (matsPerMinute > 2000) {
      return 'Farming rate cannot exceed 2,000 mats/min.';
    }
    return null;
  }, [matsPerMinuteText, matsPerMinute]);

  const effectivePieces = useMemo(() => {
    if (inputMode === 'preset') {
      if (!isPresetUnitsValid) {
        return { walls: -1, floors: 0, ramps: 0, roofs: 0 };
      }
      return {
        walls: selectedPreset.wallsPerUnit * presetUnits,
        floors: selectedPreset.floorsPerUnit * presetUnits,
        ramps: selectedPreset.rampsPerUnit * presetUnits,
        roofs: selectedPreset.roofsPerUnit * presetUnits,
      };
    }
    return {
      walls: rawWalls,
      floors: rawFloors,
      ramps: rawRamps,
      roofs: rawRoofs,
    };
  }, [
    inputMode,
    isPresetUnitsValid,
    selectedPreset,
    presetUnits,
    rawWalls,
    rawFloors,
    rawRamps,
    rawRoofs,
  ]);

  const result = useMemo(() => {
    if (inputMode === 'preset' && presetUnitsError) {
      return {
        ...calculateFortniteBuildMaterials({
          walls: 20,
          floors: 5,
          ramps: 5,
          roofs: 0,
          matsPerMinute: 150,
          splitStrategy,
        }),
        valid: false,
        error: presetUnitsError,
      };
    }
    return calculateFortniteBuildMaterials({
      walls: effectivePieces.walls,
      floors: effectivePieces.floors,
      ramps: effectivePieces.ramps,
      roofs: effectivePieces.roofs,
      matsPerMinute,
      splitStrategy,
    });
  }, [inputMode, presetUnitsError, effectivePieces, matsPerMinute, splitStrategy]);

  const handleSelectPreset = (preset: StructurePreset) => {
    setSelectedPresetId(preset.id);
    if (inputMode === 'custom') {
      const units = isPresetUnitsValid ? presetUnits : 1;
      setWallsText(String(preset.wallsPerUnit * units));
      setFloorsText(String(preset.floorsPerUnit * units));
      setRampsText(String(preset.rampsPerUnit * units));
      setRoofsText(String(preset.roofsPerUnit * units));
    }
  };

  const handleCustomizePresetPieces = () => {
    const units = isPresetUnitsValid ? presetUnits : 1;
    setWallsText(String(selectedPreset.wallsPerUnit * units));
    setFloorsText(String(selectedPreset.floorsPerUnit * units));
    setRampsText(String(selectedPreset.rampsPerUnit * units));
    setRoofsText(String(selectedPreset.roofsPerUnit * units));
    setInputMode('custom');
  };

  const handleReset = () => {
    setInputMode('preset');
    setSelectedPresetId('tower_1x1');
    setPresetUnitsText('5');
    setWallsText('20');
    setFloorsText('5');
    setRampsText('5');
    setRoofsText('0');
    setMatsPerMinuteText('150');
    setSplitStrategy('balanced');
  };

  const isPieceFieldValid = (val: number) =>
    Number.isFinite(val) && Number.isInteger(val) && val >= 0 && val <= 2000;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Hammer className="w-5 h-5 text-amber-400" />
                Structure &amp; Piece Inputs
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Every wall, floor, ramp, and roof costs 10 materials (500 cap per type).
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

          {/* Input Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1.5">
            <button
              type="button"
              onClick={() => setInputMode('preset')}
              className={`rounded-lg py-2 px-3 text-xs font-semibold transition-colors min-h-[40px] ${
                inputMode === 'preset'
                  ? 'bg-amber-500/20 text-amber-100 border border-amber-400/60'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              Structure Presets
            </button>
            <button
              type="button"
              onClick={() => setInputMode('custom')}
              className={`rounded-lg py-2 px-3 text-xs font-semibold transition-colors min-h-[40px] ${
                inputMode === 'custom'
                  ? 'bg-amber-500/20 text-amber-100 border border-amber-400/60'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              Custom Piece Counts
            </button>
          </div>

          {inputMode === 'preset' ? (
            <div className="space-y-4">
              {/* Structure Presets */}
              <div className="space-y-2">
                <span className="block text-sm font-medium text-[var(--text-soft)]">
                  Choose Structure Preset
                </span>
                <div className="space-y-2" role="group" aria-label="Fortnite structure presets">
                  {STRUCTURE_PRESETS.map((preset) => {
                    const isSelected = selectedPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`w-full rounded-xl border p-3 text-left transition-all min-h-[56px] ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--text)]">{preset.name}</span>
                          <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                            {preset.matsPerUnit} mats / {preset.unitSingular}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--muted)] mt-0.5">
                          {preset.recipeLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Number of Levels / Boxes / Tiles */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="fn-preset-units"
                    className="text-xs font-semibold text-[var(--text)] capitalize"
                  >
                    Number of {selectedPreset.unitPlural}
                  </label>
                  <button
                    type="button"
                    onClick={handleCustomizePresetPieces}
                    className="text-[11px] font-medium text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    Edit pieces individually
                  </button>
                </div>
                <input
                  id="fn-preset-units"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={200}
                  step={1}
                  value={presetUnitsText}
                  onChange={(e) => setPresetUnitsText(e.target.value)}
                  aria-invalid={!isPresetUnitsValid}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !isPresetUnitsValid ? 'border-rose-500/70 focus:border-rose-400' : ''
                  }`}
                />
                {presetUnitsError ? (
                  <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{presetUnitsError}</span>
                  </p>
                ) : (
                  <p className="text-[11px] text-[var(--muted)] tabular-nums">
                    Derived pieces: {effectivePieces.walls} walls · {effectivePieces.floors} floors ·{' '}
                    {effectivePieces.ramps} ramps · {effectivePieces.roofs} roofs
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Piece Counts (10 mats each)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWallsText('4');
                      setFloorsText('1');
                      setRampsText('1');
                      setRoofsText('0');
                    }}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-soft)] hover:border-amber-400/50 min-h-[32px]"
                  >
                    1×1 Level (60)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWallsText('4');
                      setFloorsText('0');
                      setRampsText('0');
                      setRoofsText('1');
                    }}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-soft)] hover:border-amber-400/50 min-h-[32px]"
                  >
                    1 Box (50)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWallsText('1');
                      setFloorsText('1');
                      setRampsText('1');
                      setRoofsText('0');
                    }}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-soft)] hover:border-amber-400/50 min-h-[32px]"
                  >
                    Ramp Tile (30)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWallsText('0');
                      setFloorsText('0');
                      setRampsText('0');
                      setRoofsText('0');
                    }}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--border)] min-h-[32px]"
                  >
                    Clear (0)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="fn-walls"
                    className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                  >
                    Walls
                  </label>
                  <input
                    id="fn-walls"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={2000}
                    step={1}
                    value={wallsText}
                    onChange={(e) => setWallsText(e.target.value)}
                    aria-invalid={!isPieceFieldValid(rawWalls)}
                    className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                      !isPieceFieldValid(rawWalls) ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="fn-floors"
                    className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                  >
                    Floors
                  </label>
                  <input
                    id="fn-floors"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={2000}
                    step={1}
                    value={floorsText}
                    onChange={(e) => setFloorsText(e.target.value)}
                    aria-invalid={!isPieceFieldValid(rawFloors)}
                    className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                      !isPieceFieldValid(rawFloors) ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="fn-ramps"
                    className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                  >
                    Ramps
                  </label>
                  <input
                    id="fn-ramps"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={2000}
                    step={1}
                    value={rampsText}
                    onChange={(e) => setRampsText(e.target.value)}
                    aria-invalid={!isPieceFieldValid(rawRamps)}
                    className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                      !isPieceFieldValid(rawRamps) ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="fn-roofs"
                    className="block text-[11px] font-medium text-[var(--text-soft)] mb-1"
                  >
                    Roofs (Cones)
                  </label>
                  <input
                    id="fn-roofs"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={2000}
                    step={1}
                    value={roofsText}
                    onChange={(e) => setRoofsText(e.target.value)}
                    aria-invalid={!isPieceFieldValid(rawRoofs)}
                    className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                      !isPieceFieldValid(rawRoofs) ? 'border-rose-500/70 focus:border-rose-400' : ''
                    }`}
                  />
                </div>
              </div>

              {customPiecesError && (
                <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{customPiecesError}</span>
                </p>
              )}
            </div>
          )}

          {/* Material Split Priority */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-soft)]">
              Material Split Priority
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                { id: 'balanced' as SplitStrategyId, label: 'Balanced', sub: 'Even Wood/Brick/Metal' },
                { id: 'wood_first' as SplitStrategyId, label: 'Wood First', sub: 'Fast farm & push' },
                { id: 'metal_first' as SplitStrategyId, label: 'Metal First', sub: 'Max box HP first' },
              ]).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSplitStrategy(s.id)}
                  className={`rounded-xl border p-2.5 text-left transition-all min-h-[54px] ${
                    splitStrategy === s.id
                      ? 'border-amber-400 bg-amber-500/15 text-amber-100 ring-1 ring-amber-400'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-amber-400/40'
                  }`}
                >
                  <div className="text-xs font-bold">{s.label}</div>
                  <div className="text-[10px] text-[var(--muted)] mt-0.5">{s.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Editable Farming Rate */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fn-farm-rate"
                className="text-xs font-semibold text-[var(--text)]"
              >
                Estimated Farming Rate (Mats / Min)
              </label>
              <span className="text-[11px] text-[var(--muted)]">Editable estimate</span>
            </div>
            <input
              id="fn-farm-rate"
              type="number"
              inputMode="decimal"
              min={1}
              max={2000}
              step={10}
              value={matsPerMinuteText}
              onChange={(e) => setMatsPerMinuteText(e.target.value)}
              aria-invalid={!isRateValid}
              className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                !isRateValid ? 'border-rose-500/70 focus:border-rose-400' : ''
              }`}
            />
            {rateError ? (
              <p role="alert" className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{rateError}</span>
              </p>
            ) : (
              <p className="text-[11px] text-[var(--muted)]">
                Default ~150 mats/min is a rough mid-POI average; adjust based on trees, brick walls, and vehicles nearby.
              </p>
            )}
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Boxes className="w-5 h-5 text-amber-400" />
                Material Cost, Stacks &amp; Farm Estimate
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {result.valid
                  ? `${result.wallsUsed} walls · ${result.floorsUsed} floors · ${result.rampsUsed} ramps · ${result.roofsUsed} roofs (${result.totalPieces} total pieces)`
                  : 'Fix the highlighted inputs to calculate building material requirements.'}
              </p>
            </div>
            {result.valid && (
              <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                10 Mats / Piece
              </span>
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
              {/* 3 Core Output Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Total Materials */}
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
                  <div className="text-xs text-amber-200 flex items-center justify-between">
                    <span>Total Materials Needed</span>
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div
                    data-testid="fn-total-mats"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-amber-100 tabular-nums"
                  >
                    {result.totalMaterials.toLocaleString()}{' '}
                    <span className="text-sm font-normal font-sans text-amber-200/80">mats</span>
                  </div>
                  <div className="text-[11px] text-amber-300/80 mt-1 tabular-nums">
                    {result.totalPieces.toLocaleString()} pieces × 10 mats each
                  </div>
                </div>

                {/* 2. Full 500-Stacks */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Full 500-Stacks</span>
                    <Package className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <div
                    data-testid="fn-full-stacks"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                  >
                    {result.fullStacks500}{' '}
                    <span className="text-sm font-normal font-sans text-[var(--text-soft)]">
                      {result.fullStacks500 === 1 ? 'full stack' : 'full stacks'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    {result.remainderMats > 0
                      ? `+ ${result.remainderMats} mats (${result.exactStacks500} stacks total)`
                      : `${result.exactStacks500} exact 500-stacks (3 max carry)`}
                  </div>
                </div>

                {/* 3. Farming Time Estimate */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                    <span>Estimated Farm Time</span>
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div
                    data-testid="fn-farm-estimate"
                    className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono text-emerald-300 tabular-nums"
                  >
                    {formatEstimateDuration(result.estimatedFarmSeconds)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1 tabular-nums">
                    Approx. at {result.matsPerMinuteUsed} mats/min (estimate)
                  </div>
                </div>
              </div>

              {/* Inventory Cap / Zero Pieces Banner */}
              {result.totalPieces === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--text-soft)] flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    All piece counts are set to 0. Add walls, floors, ramps, or roofs — or switch to Structure Presets — to see material splits and farming estimates.
                  </span>
                </div>
              ) : result.exceedsTotalCarryCap ? (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    Exceeds maximum single-player inventory carry (500 Wood + 500 Brick + 500 Metal = 1,500 mats total).
                    You will need to pick up <strong>{result.overflowBeyond1500.toLocaleString()} extra mats</strong> mid-match or split builds with a squadmate.
                  </span>
                </div>
              ) : result.exceedsSingleTypeCap ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--text-soft)] flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    Requires more than one 500-mat stack ({result.totalMaterials.toLocaleString()} mats total), so split your carry across multiple material types below.
                  </span>
                </div>
              ) : null}

              {/* Suggested Split by Material Type + Approx. Build HP */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                    <Shield className="w-4 h-4 text-amber-400" />
                    Suggested Split by Material Type &amp; Approx. Wall HP
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">500 max per type</span>
                </div>

                <div className="space-y-3">
                  {result.allocations.map((row) => (
                    <div
                      key={row.id}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-[var(--text)]">{row.name}</span>
                          <span className="ml-2 text-[11px] text-amber-300 font-medium">
                            {row.approxWallHpLabel}
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-[var(--text)] tabular-nums">
                          {row.suggestedMats} / 500 mats{' '}
                          <span className="text-[11px] font-normal text-[var(--muted)]">
                            ({row.piecesCovered} pieces)
                          </span>
                        </div>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[var(--bg)] overflow-hidden border border-[var(--border)]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            row.id === 'wood'
                              ? 'bg-amber-400'
                              : row.id === 'brick'
                                ? 'bg-orange-400'
                                : 'bg-sky-400'
                          }`}
                          style={{ width: `${Math.min(100, row.capPercent)}%` }}
                        />
                      </div>

                      <p className="text-[11px] text-[var(--muted)]">{row.roleNote}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Approximate Material Durability & Build Basics Reference */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                  <Info className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Build Cost &amp; Approximate Durability Guide</span>
                </div>
                <p>
                  Every wall, floor, ramp, and roof piece costs <strong>10 materials</strong>, with a{' '}
                  <strong>500-material cap per type</strong> (1,500 total across Wood, Brick, and Metal).
                  Edited or freshly placed walls build up over time to roughly{' '}
                  <strong>~200 HP (Wood)</strong>, <strong>~300 HP (Brick)</strong>, and{' '}
                  <strong>~400+ HP (Metal)</strong> (values are approximate and vary slightly by piece shape and patch).
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  Farming estimates divide total required materials by your chosen mats/min rate and will vary based on harvesting nodes, POI density, and mode rules.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
