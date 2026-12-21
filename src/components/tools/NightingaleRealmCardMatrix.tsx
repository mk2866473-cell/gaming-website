import React, { useState, useMemo } from 'react';
import {
  Compass,
  Layers,
  Scroll,
  Package,
  Boxes,
  CheckCircle2,
  Info
} from 'lucide-react';

interface BiomeCard {
  id: string;
  name: string;
  description: string;
  weather: string;
  hazards: string[];
  keyResources: string[];
  paperType: string;
  inkType: string;
  essenceDustCost: number;
}

type DifficultyMode = 'Explorer' | 'Balanced' | 'Champion' | 'Nightmare';

interface MajorCard {
  id: string;
  name: string;
  progressionTier: string;
  essenceEarned: string;
  gearScoreByDifficulty: Record<DifficultyMode, number>;
  paperType: string;
  inkType: string;
  dustCost: number;
  extraCatalyst?: string;
  description: string;
}

const BIOMES: BiomeCard[] = [
  {
    id: 'forest',
    name: 'Forest Biome Card',
    description: 'Temperate woodlands rich in hardwood timber, fey flora, and freshwater lakes.',
    weather: 'Temperate Rain & Light Fog',
    hazards: ['Wetness Drain', 'Cold Nights'],
    keyResources: ['Hardwood / Timber', 'Plant Fiber', 'Quartz', 'Bound Drops'],
    paperType: 'Paper',
    inkType: 'Ink',
    essenceDustCost: 25
  },
  {
    id: 'swamp',
    name: 'Swamp Biome Card',
    description: 'Flooded wetlands home to miasma hazards, Harpies, Humbaba, and Jana encounters.',
    weather: 'Miasma Fog & Heavy Rain',
    hazards: ['Poison Miasma', 'Disease', 'Wetness'],
    keyResources: ['Humbaba / Jana Drops', 'Fabled Harpy Loot', 'Grendel Druid Wood', 'Swamp Fibers'],
    paperType: 'Paper',
    inkType: 'Ink',
    essenceDustCost: 25
  },
  {
    id: 'desert',
    name: 'Desert Biome Card',
    description: 'Arid mesas and dunes where scorching heat requires shade and Sun Giants roam.',
    weather: 'Scorching Heat & Sandstorms',
    hazards: ['Heat / Sunstroke', 'Stamina Drain', 'Cold Nights'],
    keyResources: ['Pellucidic Ore', 'Sun Giant Loot', 'Pursuit / Gems', 'Arid Stone'],
    paperType: 'Paper',
    inkType: 'Ink',
    essenceDustCost: 25
  }
];

const MAJOR_CARDS: MajorCard[] = [
  {
    id: 'abeyance',
    name: 'Abeyance Card',
    progressionTier: 'Tier 1',
    essenceEarned: 'T1 Essence (Yellow)',
    gearScoreByDifficulty: { Explorer: 0, Balanced: 10, Champion: 20, Nightmare: 35 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Entry estate realm used for your main homestead, early T1 Essence gathering, and base crafting.'
  },
  {
    id: 'antiquarian',
    name: 'Antiquarian Card',
    progressionTier: 'Tier 2',
    essenceEarned: 'T2 Essence (Green)',
    gearScoreByDifficulty: { Explorer: 7, Balanced: 20, Champion: 40, Nightmare: 60 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Wild Tier 2 portal exploring ancient ruins, Fae sites, and Refined-tier progression POIs.'
  },
  {
    id: 'astrolabe',
    name: 'Astrolabe Card',
    progressionTier: 'Tier 2',
    essenceEarned: 'T2 Essence (Green)',
    gearScoreByDifficulty: { Explorer: 15, Balanced: 30, Champion: 55, Nightmare: 80 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Observatory & puzzle wild realm yielding T2 Essence and mid-tier schematic resources.'
  },
  {
    id: 'provisioner',
    name: 'Provisioner Card',
    progressionTier: 'Tier 3',
    essenceEarned: 'T3 Essence (Blue)',
    gearScoreByDifficulty: { Explorer: 22, Balanced: 40, Champion: 70, Nightmare: 100 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Entry Tier 3 wild realm offering blue T3 Essence and refined-to-excellent resource nodes.'
  },
  {
    id: 'herbarium',
    name: 'Herbarium Card',
    progressionTier: 'Tier 3',
    essenceEarned: 'T3 Essence (Blue)',
    gearScoreByDifficulty: { Explorer: 30, Balanced: 50, Champion: 85, Nightmare: 120 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Botanical wild realm rich in high-tier plants, alchemical ingredients, and T3 Essence POIs.'
  },
  {
    id: 'gloom',
    name: 'Gloom Card',
    progressionTier: 'Tier 3',
    essenceEarned: 'T3 Essence (Blue)',
    gearScoreByDifficulty: { Explorer: 37, Balanced: 60, Champion: 100, Nightmare: 140 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Dark high-tier wild realm tuned for serious T3 Essence farming and elite Bound combat.'
  },
  {
    id: 'hunt',
    name: 'Hunt Card',
    progressionTier: 'Tier 3',
    essenceEarned: 'T3 Essence (Blue)',
    gearScoreByDifficulty: { Explorer: 37, Balanced: 60, Champion: 100, Nightmare: 140 },
    paperType: 'Paper',
    inkType: 'Ink',
    dustCost: 25,
    description: 'Wild apex hunting realm featuring Sun Giants, Humbaba, and rare Fabled creature spawns.'
  },
  {
    id: 'ascended',
    name: 'Ascended Major Cards',
    progressionTier: 'Tier 4 Endgame',
    essenceEarned: 'T4 Essence (Purple)',
    gearScoreByDifficulty: { Explorer: 70, Balanced: 95, Champion: 115, Nightmare: 135 },
    paperType: 'Coated Paper / Foil Paper',
    inkType: 'Vibrant Ink / Lustrous Ink',
    dustCost: 0,
    extraCatalyst: 'Ascended Trader / T4 Essence (varies by card)',
    description: 'Endgame Ascended variations of Major Cards paired with The Watch / Apex Vaults for Tier 4–5 progression.'
  }
];

export default function NightingaleRealmCardMatrix() {
  const [selectedBiomeId, setSelectedBiomeId] = useState<string>('forest');
  const [selectedMajorId, setSelectedMajorId] = useState<string>('antiquarian');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('Balanced');
  const [batchQuantity, setBatchQuantity] = useState<number>(1);
  const [includeBiomeCard, setIncludeBiomeCard] = useState<boolean>(true);

  const selectedBiome = useMemo(
    () => BIOMES.find((b) => b.id === selectedBiomeId) || BIOMES[0],
    [selectedBiomeId]
  );

  const selectedMajor = useMemo(
    () => MAJOR_CARDS.find((m) => m.id === selectedMajorId) || MAJOR_CARDS[0],
    [selectedMajorId]
  );

  const targetGS = selectedMajor.gearScoreByDifficulty[difficulty];
  const standardPaperTotal =
    (selectedMajor.paperType === 'Paper' ? batchQuantity : 0) +
    (includeBiomeCard ? batchQuantity : 0);
  const standardInkTotal =
    (selectedMajor.inkType === 'Ink' ? batchQuantity : 0) +
    (includeBiomeCard ? batchQuantity : 0);
  const totalDustNeeded =
    selectedMajor.dustCost * batchQuantity +
    (includeBiomeCard ? selectedBiome.essenceDustCost * batchQuantity : 0);

  return (
    <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 text-slate-100 shadow-xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Realm Card Crafting Matrix & Portal Planner
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Combine Biome Cards and Major Cards at the Enchanter&apos;s Focus, check difficulty Gear Score targets, and budget real Paper, Ink, and Essence Dust costs.
            </p>
          </div>
        </div>
      </div>

      {/* Grid Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Step 1: Select Biome Card */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
            <Layers className="w-5 h-5" /> 1. Select Biome Card
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {BIOMES.map((b) => {
              const active = b.id === selectedBiomeId;
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBiomeId(b.id)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-semibold text-sm flex items-center justify-between">
                    <span>{b.name.split(' ')[0]}</span>
                    {active && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{b.weather}</p>
                </button>
              );
            })}
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-lg border border-slate-800 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Weather:</span>
              <span className="text-emerald-300 font-medium">{selectedBiome.weather}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Hazards:</span>
              <span className="text-amber-400 font-medium">{selectedBiome.hazards.join(', ')}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Key Apex & Biome Drops:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedBiome.keyResources.map((res, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700 text-[11px]"
                  >
                    {res}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Select Major Card & Difficulty */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
            <Scroll className="w-5 h-5" /> 2. Select Major Card & Portal Difficulty
          </h3>
          <select
            value={selectedMajorId}
            onChange={(e) => setSelectedMajorId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500 text-sm"
          >
            {MAJOR_CARDS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.progressionTier} · Drops {m.essenceEarned})
              </option>
            ))}
          </select>

          <div className="grid grid-cols-4 gap-1.5">
            {(['Explorer', 'Balanced', 'Champion', 'Nightmare'] as DifficultyMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setDifficulty(mode)}
                className={`py-1.5 rounded text-xs font-semibold border transition-all ${
                  difficulty === mode
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            {selectedMajor.description}
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 block">Recommended Gear Score:</span>
              <span className="text-emerald-400 font-bold text-sm">GS {targetGS}+ ({difficulty})</span>
            </div>
            <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 block">Essence Tier Farmed:</span>
              <span className="text-cyan-300 font-bold text-sm">{selectedMajor.essenceEarned}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Crafting Quantity */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Package className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <span className="font-semibold text-sm text-white block">Enchanter&apos;s Focus Batch Size</span>
            <label className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeBiomeCard}
                onChange={(e) => setIncludeBiomeCard(e.target.checked)}
                className="accent-emerald-500"
              />
              Include Biome Card materials (1x Paper, 1x Ink, 25x Dust per portal)
            </label>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {[1, 3, 5, 10, 20].map((qty) => (
            <button
              key={qty}
              onClick={() => setBatchQuantity(qty)}
              className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                batchQuantity === qty
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {qty}x
            </button>
          ))}
          <input
            type="number"
            min="1"
            max="99"
            value={batchQuantity}
            onChange={(e) => setBatchQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-16 bg-slate-900 border border-slate-700 rounded p-1.5 text-center text-xs text-white"
          />
        </div>
      </div>

      {/* Output Matrix Summary */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
              Target Portal Pair ({difficulty})
            </span>
            <h3 className="text-xl font-bold text-white mt-1">
              {selectedBiome.name.split(' ')[0]} + {selectedMajor.name}
            </h3>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-full text-xs font-semibold">
              {selectedMajor.progressionTier}
            </span>
            <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-full text-xs font-semibold">
              Rec. GS {targetGS}+
            </span>
          </div>
        </div>

        {/* Real Crafting Requirements Breakdown */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Boxes className="w-4 h-4 text-emerald-400" /> Enchanter&apos;s Focus Material Requirements ({batchQuantity}x)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs text-slate-400 block">Card Paper</span>
                <span className="font-semibold text-slate-200">{selectedMajor.paperType}</span>
              </div>
              <span className="text-lg font-bold text-emerald-400">
                {selectedMajor.paperType === 'Paper' ? `x${standardPaperTotal}` : `x${batchQuantity} + ${includeBiomeCard ? `${batchQuantity} Paper` : '0'}`}
              </span>
            </div>
            <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs text-slate-400 block">Card Ink</span>
                <span className="font-semibold text-slate-200">{selectedMajor.inkType}</span>
              </div>
              <span className="text-lg font-bold text-emerald-400">
                {selectedMajor.inkType === 'Ink' ? `x${standardInkTotal}` : `x${batchQuantity} + ${includeBiomeCard ? `${batchQuantity} Ink` : '0'}`}
              </span>
            </div>
            <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs text-slate-400 block">Essence Dust</span>
                <span className="font-semibold text-cyan-300">25 Dust per std. card</span>
              </div>
              <span className="text-lg font-bold text-cyan-400">{totalDustNeeded.toLocaleString()}</span>
            </div>
          </div>
          {selectedMajor.extraCatalyst && (
            <div className="flex items-start gap-2 text-xs text-amber-300/90 pt-1">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{selectedMajor.extraCatalyst}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
