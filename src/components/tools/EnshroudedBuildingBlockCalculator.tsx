import React, { useMemo, useState } from 'react';
import {
  Boxes,
  Ruler,
  Hammer,
  CheckCircle2,
  Copy,
  Info,
  Flame
} from 'lucide-react';
import {
  ENSHROUDED_BLOCK_RECIPES,
  calculateSingleBlockRequirements
} from '../../data/enshroudedData';

/**
 * Dedicated Voxel & Building Block Geometry Calculator
 * (1 Enshrouded building voxel = 0.5m x 0.5m x 0.5m -> 4 blocks per m^2 on single-voxel surfaces, 8 blocks/m^3 solid)
 */
export const EnshroudedBuildingBlockCalculator: React.FC = () => {
  const [lengthM, setLengthM] = useState<number>(12);
  const [widthM, setWidthM] = useState<number>(8);
  const [heightM, setHeightM] = useState<number>(4);
  const [wallThicknessVoxels, setWallThicknessVoxels] = useState<1 | 2>(1);
  const [openingsPct, setOpeningsPct] = useState<number>(10);
  const [includeFloor, setIncludeFloor] = useState<boolean>(true);
  const [includeRoof, setIncludeRoof] = useState<boolean>(true);

  const [wallBlockId, setWallBlockId] = useState<string>('refined_stone_block');
  const [floorBlockId, setFloorBlockId] = useState<string>('refined_wood_block');
  const [roofBlockId, setRoofBlockId] = useState<string>('tar_roof_block');
  const [copied, setCopied] = useState(false);

  const geometry = useMemo(() => {
    const L = Math.max(1, lengthM);
    const W = Math.max(1, widthM);
    const H = Math.max(1, heightM);

    // Enshrouded grid: 1 voxel = 0.5m => 2 voxels per meter => 4 voxels per m^2 on single-layer walls/floors
    const perimeterM = 2 * (L + W);
    const grossWallAreaM2 = perimeterM * H;
    const netWallAreaM2 = grossWallAreaM2 * (1 - Math.min(50, Math.max(0, openingsPct)) / 100);
    const wallBlocks = Math.ceil(netWallAreaM2 * 4 * wallThicknessVoxels);

    const floorAreaM2 = L * W;
    const floorBlocks = includeFloor ? Math.ceil(floorAreaM2 * 4) : 0;
    const roofBlocks = includeRoof ? Math.ceil(floorAreaM2 * 4 * 1.15) : 0; // ~15% slope overhang allowance

    const maxFootprint = Math.max(L, W);
    const requiredAltarRadiusTier =
      maxFootprint <= 40
        ? 'Base Size Lv 1 (40×40m)'
        : maxFootprint <= 80
        ? '1 Shroud Core (80×80m)'
        : maxFootprint <= 120
        ? '5 Shroud Cores (120×120m)'
        : maxFootprint <= 160
        ? '10 Shroud Cores (160×160m)'
        : 'Exceeds 160×160m single-altar max';

    const wallReq = wallBlocks > 0 ? calculateSingleBlockRequirements(wallBlockId, wallBlocks) : null;
    const floorReq = floorBlocks > 0 ? calculateSingleBlockRequirements(floorBlockId, floorBlocks) : null;
    const roofReq = roofBlocks > 0 ? calculateSingleBlockRequirements(roofBlockId, roofBlocks) : null;

    const aggregatedMaterials: Record<string, number> = {};
    [wallReq, floorReq, roofReq].forEach((req) => {
      if (!req) return;
      req.rawMaterials.forEach((m) => {
        aggregatedMaterials[m.name] = (aggregatedMaterials[m.name] || 0) + m.quantity;
      });
    });

    return {
      wallBlocks,
      floorBlocks,
      roofBlocks,
      totalBlocks: wallBlocks + floorBlocks + roofBlocks,
      wallReq,
      floorReq,
      roofReq,
      aggregatedMaterials,
      requiredAltarRadiusTier
    };
  }, [
    lengthM,
    widthM,
    heightM,
    wallThicknessVoxels,
    openingsPct,
    includeFloor,
    includeRoof,
    wallBlockId,
    floorBlockId,
    roofBlockId
  ]);

  const handleCopy = () => {
    const lines = [
      `ENSHROUDED BUILDING BLOCK GEOMETRY (${lengthM}m x ${widthM}m x ${heightM}m)`,
      `Total Blocks: ${geometry.totalBlocks} (Walls: ${geometry.wallBlocks}, Floor: ${geometry.floorBlocks}, Roof: ${geometry.roofBlocks})`,
      `Altar Size Needed: ${geometry.requiredAltarRadiusTier}`,
      `Raw Resources:`,
      ...Object.entries(geometry.aggregatedMaterials).map(([name, qty]) => `- ${name}: x${qty}`)
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Boxes className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">
              Voxel Structure &amp; Building Block Material Calculator
            </h2>
            <p className="text-xs text-slate-400">
              Convert room dimensions (meters) into Enshrouded 0.5m voxels (4 blocks/m²), 100-block craft bundles, and raw materials.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="px-3.5 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 self-start sm:self-center shrink-0"
        >
          {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy Block List'}
        </button>
      </div>

      {/* Dimensions & Geometry Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Ruler className="w-4 h-4" /> Building Shell Dimensions (Meters)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Length (m)</label>
              <input
                type="number"
                min={2}
                max={160}
                value={lengthM}
                onChange={(e) => setLengthM(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Width (m)</label>
              <input
                type="number"
                min={2}
                max={160}
                value={widthM}
                onChange={(e) => setWidthM(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Wall Height (m)</label>
              <input
                type="number"
                min={2}
                max={80}
                value={heightM}
                onChange={(e) => setHeightM(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Doors/Windows (%)</label>
              <input
                type="number"
                min={0}
                max={50}
                value={openingsPct}
                onChange={(e) => setOpeningsPct(Math.max(0, Math.min(50, parseInt(e.target.value, 10) || 0)))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono font-bold text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setWallThicknessVoxels(wallThicknessVoxels === 1 ? 2 : 1)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                wallThicknessVoxels === 2
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              Wall Thickness: {wallThicknessVoxels === 1 ? 'Single Voxel (0.5m)' : 'Double Voxel (1.0m)'}
            </button>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg">
              <input type="checkbox" checked={includeFloor} onChange={(e) => setIncludeFloor(e.target.checked)} className="accent-amber-500" />
              Include Floor
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg">
              <input type="checkbox" checked={includeRoof} onChange={(e) => setIncludeRoof(e.target.checked)} className="accent-amber-500" />
              Include Pitched Roof
            </label>
          </div>

          {/* Material Assignments */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Wall Material</label>
              <select
                value={wallBlockId}
                onChange={(e) => setWallBlockId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-bold text-white"
              >
                {Object.values(ENSHROUDED_BLOCK_RECIPES).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Floor Material</label>
              <select
                value={floorBlockId}
                onChange={(e) => setFloorBlockId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-bold text-white"
              >
                {Object.values(ENSHROUDED_BLOCK_RECIPES).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 block mb-1">Roof Material</label>
              <select
                value={roofBlockId}
                onChange={(e) => setRoofBlockId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-bold text-white"
              >
                {Object.values(ENSHROUDED_BLOCK_RECIPES).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary & Raw Materials */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Hammer className="w-4 h-4" /> Block &amp; Bundle Estimate
          </h3>

          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Total Voxels</span>
              <p className="text-xl font-mono font-bold text-amber-400">{geometry.totalBlocks.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-bold">100-Block Crafts</span>
              <p className="text-xl font-mono font-bold text-emerald-400">
                {(geometry.wallReq?.bundlesNeeded || 0) +
                  (geometry.floorReq?.bundlesNeeded || 0) +
                  (geometry.roofReq?.bundlesNeeded || 0)}
              </p>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-300 bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="flex justify-between"><span>Walls:</span><span className="text-white font-bold">{geometry.wallBlocks} ({geometry.wallReq?.bundlesNeeded || 0} crafts)</span></div>
            <div className="flex justify-between"><span>Floor:</span><span className="text-white font-bold">{geometry.floorBlocks} ({geometry.floorReq?.bundlesNeeded || 0} crafts)</span></div>
            <div className="flex justify-between"><span>Roof:</span><span className="text-white font-bold">{geometry.roofBlocks} ({geometry.roofReq?.bundlesNeeded || 0} crafts)</span></div>
          </div>

          <div className="text-xs bg-purple-950/30 border border-purple-500/30 rounded-xl p-3 flex items-start gap-2 text-purple-200">
            <Flame className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <span>Altar Footprint Fit: <strong>{geometry.requiredAltarRadiusTier}</strong></span>
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Consolidated Raw Ingredients
            </span>
            {Object.entries(geometry.aggregatedMaterials).map(([name, qty]) => (
              <div key={name} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span className="font-bold text-white">{name}</span>
                <span className="font-mono font-bold text-amber-400">x{qty.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Note */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Enshrouded building blocks snap to a 0.5m voxel grid (4 blocks per m² on single-voxel surfaces) and craft in bundles of 100 blocks per action. Pitched roofs include a +15% slope overhang estimate.
        </span>
      </div>
    </div>
  );
};

export default EnshroudedBuildingBlockCalculator;
