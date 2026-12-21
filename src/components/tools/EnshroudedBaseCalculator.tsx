/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Flame,
  Hammer,
  CheckCircle2,
  Copy,
  Plus,
  Trash2,
  Layers,
  Wrench,
  Info
} from 'lucide-react';
import {
  ENSHROUDED_BLOCK_RECIPES,
  calculateSingleBlockRequirements
} from '../../data/enshroudedData';

interface WorkstationItem {
  id: string;
  name: string;
  npc: string;
  materials: Array<{ name: string; count: number }>;
}

const SURVIVOR_WORKSTATIONS: WorkstationItem[] = [
  { id: 'workbench', name: 'Workbench', npc: 'Basic', materials: [{ name: 'Wood Logs', count: 3 }, { name: 'String', count: 3 }] },
  { id: 'charcoal_kiln', name: 'Charcoal Kiln', npc: 'Blacksmith', materials: [{ name: 'Stone', count: 20 }, { name: 'Wood Logs', count: 10 }, { name: 'Dirt', count: 5 }] },
  { id: 'forge', name: 'Forge', npc: 'Blacksmith', materials: [{ name: 'Stone', count: 30 }, { name: 'Charcoal', count: 10 }, { name: 'Metal Scraps', count: 10 }] },
  { id: 'smelter', name: 'Smelter', npc: 'Blacksmith', materials: [{ name: 'Fired Brick', count: 20 }, { name: 'Charcoal', count: 10 }, { name: 'Metal Sheets', count: 6 }] },
  { id: 'table_saw', name: 'Table Saw', npc: 'Carpenter', materials: [{ name: 'Wood Logs', count: 10 }, { name: 'Nails', count: 10 }, { name: 'Sawblade', count: 1 }] },
  { id: 'kiln', name: 'Kiln', npc: 'Carpenter', materials: [{ name: 'Stone', count: 20 }, { name: 'Clay', count: 10 }, { name: 'Twigs', count: 10 }] },
  { id: 'mortar', name: 'Mortar', npc: 'Alchemist', materials: [{ name: 'Stone', count: 10 }] },
  { id: 'alchemy_station', name: 'Alchemy Station', npc: 'Alchemist', materials: [{ name: 'Fired Brick', count: 25 }, { name: 'Copper Bars', count: 3 }, { name: 'Metal Sheets', count: 3 }] },
  { id: 'seedbed', name: 'Seedbed', npc: 'Farmer', materials: [{ name: 'Wood Logs', count: 10 }, { name: 'Metal Scraps', count: 2 }, { name: 'Farm Soil', count: 10 }] },
  { id: 'tanning_station', name: 'Tanning Station', npc: 'Hunter', materials: [{ name: 'Wood Logs', count: 12 }, { name: 'Metal Scraps', count: 6 }] },
  { id: 'hand_spindle', name: 'Hand Spindle', npc: 'Hunter', materials: [{ name: 'Wood Logs', count: 10 }, { name: 'Twigs', count: 10 }] },
  { id: 'ectoplasm_press', name: 'Ectoplasm Press', npc: 'Collector', materials: [{ name: 'Stone', count: 15 }, { name: 'Wood Logs', count: 10 }, { name: 'Bone', count: 10 }] }
];

const ALTAR_SIZE_UPGRADES = [
  { tier: 1, size: '40 × 40 × 40m', shroudCores: 0, label: 'Starter Footprint' },
  { tier: 2, size: '80 × 80 × 80m', shroudCores: 1, label: 'Village Footprint' },
  { tier: 3, size: '120 × 120 × 120m', shroudCores: 5, label: 'Keep Footprint' },
  { tier: 4, size: '160 × 160 × 160m', shroudCores: 10, label: 'Max Fortress Footprint' }
];

export const EnshroudedBaseCalculator: React.FC = () => {
  const [targetSizeTier, setTargetSizeTier] = useState<number>(3);
  const [selectedStations, setSelectedStations] = useState<string[]>([
    'workbench',
    'charcoal_kiln',
    'forge',
    'table_saw',
    'seedbed',
    'tanning_station'
  ]);
  const [projectBlocks, setProjectBlocks] = useState<Array<{ id: string; blockId: string; quantity: number }>>([
    { id: '1', blockId: 'shroud_wood_block', quantity: 600 },
    { id: '2', blockId: 'refined_stone_block', quantity: 1000 },
    { id: '3', blockId: 'tar_roof_block', quantity: 500 }
  ]);
  const [copied, setCopied] = useState(false);

  const toggleStation = (id: string) => {
    setSelectedStations((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const addProjectBlock = () => {
    setProjectBlocks((prev) => [
      ...prev,
      { id: Date.now().toString(), blockId: 'rough_wood_block', quantity: 300 }
    ]);
  };

  const removeProjectBlock = (id: string) => {
    setProjectBlocks((prev) => prev.filter((p) => p.id !== id));
  };

  const updateProjectBlock = (id: string, blockId: string, quantity: number) => {
    setProjectBlocks((prev) => prev.map((p) => (p.id === id ? { ...p, blockId, quantity } : p)));
  };

  const manifest = useMemo(() => {
    const rawTotals: Record<string, number> = {};
    const requiredNpcs = new Set<string>();
    let maxFlameLevel = 1;
    let totalBlocksCount = 0;

    // 1. Add Shroud Cores needed for Altar Size Tier (cumulative 0 + 1 + 5 + 10)
    const cumulativeCores = ALTAR_SIZE_UPGRADES.filter((u) => u.tier <= targetSizeTier).reduce(
      (sum, u) => sum + u.shroudCores,
      0
    );
    if (cumulativeCores > 0) {
      rawTotals['Shroud Core (Altar Size)'] = cumulativeCores;
    }

    // 2. Add Survivor Workstations
    SURVIVOR_WORKSTATIONS.filter((st) => selectedStations.includes(st.id)).forEach((st) => {
      if (st.npc !== 'Basic') requiredNpcs.add(st.npc);
      st.materials.forEach((m) => {
        rawTotals[m.name] = (rawTotals[m.name] || 0) + m.count;
      });
    });

    // 3. Add Multi-Block Shell Materials
    projectBlocks.forEach((item) => {
      totalBlocksCount += item.quantity;
      const res = calculateSingleBlockRequirements(item.blockId, item.quantity);
      if (res) {
        if (res.npc !== 'Workbench') requiredNpcs.add(res.npc);
        if (res.flameLevel > maxFlameLevel) maxFlameLevel = res.flameLevel;
        res.rawMaterials.forEach((m) => {
          rawTotals[m.name] = (rawTotals[m.name] || 0) + m.quantity;
        });
      }
    });

    const sizeInfo = ALTAR_SIZE_UPGRADES.find((u) => u.tier === targetSizeTier) || ALTAR_SIZE_UPGRADES[0];

    return {
      rawTotals,
      requiredNpcs: Array.from(requiredNpcs),
      maxFlameLevel,
      totalBlocksCount,
      sizeInfo,
      cumulativeCores
    };
  }, [targetSizeTier, selectedStations, projectBlocks]);

  const handleCopyProject = () => {
    const lines = [
      `ENSHROUDED SURVIVAL BASE & WORKSTATION MANIFEST`,
      `Base Footprint: ${manifest.sizeInfo.size} (${manifest.cumulativeCores} Shroud Cores)`,
      `Craftsmen Needed: ${manifest.requiredNpcs.join(', ') || 'Basic Workbench'}`,
      `Workstations: ${selectedStations.length} selected`,
      `Total Building Blocks: ${manifest.totalBlocksCount}`,
      `Unified Raw Materials:`,
      ...Object.entries(manifest.rawTotals).map(([name, qty]) => `- ${name}: x${qty}`)
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 font-sans text-slate-100">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-slate-950 via-amber-950/80 to-slate-950 border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-500/30 pb-5">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-950 border border-amber-500/60 rounded-xl text-amber-400">
              <Flame className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-500/40">
                SURVIVAL BASE MASTER PLANNER
              </span>
              <h2 className="text-2xl font-black tracking-tight text-white uppercase mt-1">
                Base Footprint, Craft Stations &amp; Multi-Block Planner
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyProject}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono flex items-center gap-1.5 shadow shrink-0"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Full Manifest'}
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Base Boundary</span>
            <span className="text-lg font-black text-white font-mono">{manifest.sizeInfo.size}</span>
            <span className="text-[11px] text-amber-400 block">{manifest.sizeInfo.label}</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Workstations</span>
            <span className="text-lg font-black text-emerald-400 font-mono">{selectedStations.length} Built</span>
            <span className="text-[11px] text-slate-400 block">{manifest.requiredNpcs.length} NPCs required</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Blocks</span>
            <span className="text-lg font-black text-amber-400 font-mono">{manifest.totalBlocksCount.toLocaleString()}</span>
            <span className="text-[11px] text-slate-400 block">{Math.ceil(manifest.totalBlocksCount / 100)} craft bundles</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Min Flame Level</span>
            <span className="text-lg font-black text-purple-400 font-mono">Level {manifest.maxFlameLevel}</span>
            <span className="text-[11px] text-slate-400 block">{manifest.cumulativeCores} Shroud Cores (size)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Altar Footprint Size */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Flame className="w-4 h-4" /> 1. Flame Altar Base Size Upgrade (Per-Altar Boundary)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ALTAR_SIZE_UPGRADES.map((u) => (
                <button
                  key={u.tier}
                  type="button"
                  onClick={() => setTargetSizeTier(u.tier)}
                  className={`p-3 rounded-xl border text-left transition ${
                    targetSizeTier === u.tier
                      ? 'bg-amber-950 border-amber-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-white">{u.size}</div>
                  <div className="text-[10px] font-mono text-amber-400 mt-0.5">
                    {u.shroudCores === 0 ? 'Starter' : `+${u.shroudCores} Shroud Cores`}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Craftsperson Workstations Checklist */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Wrench className="w-4 h-4" /> 2. Survivor Workstations to Build
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {SURVIVOR_WORKSTATIONS.map((st) => {
                const active = selectedStations.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleStation(st.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      active
                        ? 'bg-emerald-950/40 border-emerald-500/60 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{st.name}</div>
                    <div className="text-[10px] text-slate-400">{st.npc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Multi-Block Structure Budget */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Layers className="w-4 h-4" /> 3. Multi-Block Base Shell Budget
              </h3>
              <button
                type="button"
                onClick={addProjectBlock}
                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1 font-mono"
              >
                <Plus className="w-4 h-4" /> Add Block
              </button>
            </div>

            <div className="space-y-2.5">
              {projectBlocks.map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <select
                    value={item.blockId}
                    onChange={(e) => updateProjectBlock(item.id, e.target.value, item.quantity)}
                    className="w-full sm:w-auto flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                  >
                    {Object.values(ENSHROUDED_BLOCK_RECIPES).map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.npc})
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={item.quantity}
                      onChange={(e) => updateProjectBlock(item.id, item.blockId, Math.max(100, parseInt(e.target.value, 10) || 100))}
                      className="w-24 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-white text-center"
                    />
                    <span className="text-xs font-mono text-slate-400">Blocks</span>
                    <button
                      type="button"
                      onClick={() => removeProjectBlock(item.id)}
                      className="p-1.5 rounded text-slate-500 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Unified Base Manifest */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2 border-b border-slate-800 pb-3">
            <Hammer className="w-4 h-4" /> Combined Base Raw Materials
          </h3>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {Object.entries(manifest.rawTotals).map(([name, qty]) => (
              <div key={name} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <span className="font-bold text-white">{name}</span>
                <span className="font-mono font-bold text-amber-400">x{qty.toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Combines Flame Altar size upgrades, Survivor Craftsperson stations, and multi-block base shell materials into one consolidated base manifest.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnshroudedBaseCalculator;
