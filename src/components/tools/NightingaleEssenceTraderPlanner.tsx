import React, { useState, useMemo } from 'react';
import {
  Coins,
  ShoppingCart,
  CheckSquare,
  Square,
  Search,
  Zap,
  Info,
  RotateCcw
} from 'lucide-react';

interface ProgressionNode {
  id: string;
  name: string;
  realmStage: 'Abeyance (T1)' | 'Sylvan & Antiquarian (T2)' | 'Provisioner, Gloom & Hunt (T3)' | 'Ascended & The Watch (T4)';
  category: 'Workstation' | 'Weapon / Tool' | 'Realm Card' | 'Augmentation';
  essenceTier: 'T1' | 'T2' | 'T3' | 'T4';
  estimatedCost: number;
  description: string;
}

// Verified Realms Rebuilt Progression Tree tiers (Yellow T1 -> Green T2 -> Blue T3 -> Purple T4).
// Note: Exact per-node progression unlock prices vary by patch & branch order; costs below are planning estimates
// aligned with Realms Rebuilt's progression scale (where maxing the T3 tree totals ~8,000+ T3 Essence).
const PROGRESSION_NODES: ProgressionNode[] = [
  // Tier 1 Essence (Yellow) — Abeyance
  {
    id: 'rb-t1-bench',
    name: 'Simple Crafting & Sewing Benches',
    realmStage: 'Abeyance (T1)',
    category: 'Workstation',
    essenceTier: 'T1',
    estimatedCost: 25,
    description: 'Tier 1 workstations for makeshift/simple gear and clothing in your Abeyance estate.'
  },
  {
    id: 'rb-t1-saw',
    name: 'Simple Saw Table & Mortar Station',
    realmStage: 'Abeyance (T1)',
    category: 'Workstation',
    essenceTier: 'T1',
    estimatedCost: 35,
    description: 'Refines Wood Bundles into Paper and pigments into basic Ink for Realm Card crafting.'
  },
  {
    id: 'rb-t1-focus',
    name: "Simple Enchanter's Focus",
    realmStage: 'Abeyance (T1)',
    category: 'Workstation',
    essenceTier: 'T1',
    estimatedCost: 40,
    description: 'Essential station for inscribing Biome, Major, and Minor Realm Cards plus basic charms.'
  },
  {
    id: 'rb-t1-tools',
    name: 'Simple Climbing Picks, Sickle & Umbrella',
    realmStage: 'Abeyance (T1)',
    category: 'Weapon / Tool',
    essenceTier: 'T1',
    estimatedCost: 50,
    description: 'Core T1 traversal and gathering tools needed before entering T2 Story Realms.'
  },

  // Tier 2 Essence (Green) — Sylvan's Cradle, Welkin's Reach, Antiquarian, Astrolabe
  {
    id: 'rb-t2-refined',
    name: 'Refined Crafting, Smithing & Upgrade Benches',
    realmStage: 'Sylvan & Antiquarian (T2)',
    category: 'Workstation',
    essenceTier: 'T2',
    estimatedCost: 180,
    description: "Required in Sylvan's Cradle to craft Tier 2 gear and upgrade items toward Uncommon rarity."
  },
  {
    id: 'rb-t2-coat',
    name: 'Refined Saw Table & Coated Paper Recipe',
    realmStage: 'Sylvan & Antiquarian (T2)',
    category: 'Realm Card',
    essenceTier: 'T2',
    estimatedCost: 140,
    description: 'Unlocks Coated Paper & Vibrant Ink production for mid-tier Major and Minor cards.'
  },
  {
    id: 'rb-t2-aug',
    name: 'Workshop Augmentations (Bellows / Grindstone)',
    realmStage: 'Sylvan & Antiquarian (T2)',
    category: 'Augmentation',
    essenceTier: 'T2',
    estimatedCost: 160,
    description: 'Station proximity augmentations that unlock advanced ammo, metal, and blade schematics.'
  },
  {
    id: 'rb-t2-guns',
    name: 'Revolver & Bolt-Action Firearm Line',
    realmStage: 'Sylvan & Antiquarian (T2)',
    category: 'Weapon / Tool',
    essenceTier: 'T2',
    estimatedCost: 220,
    description: 'Tier 2 ranged firearms for clearing T2 Sites of Power in Welkin’s Reach and Astrolabe realms.'
  },

  // Tier 3 Essence (Blue) — Magwytch Marshes, Gloriana's Tears, Hollowed Moor, Provisioner, Herbarium, Gloom, Hunt
  {
    id: 'rb-t3-excel',
    name: 'Excellent Workstations & Upgrade Bench',
    realmStage: 'Provisioner, Gloom & Hunt (T3)',
    category: 'Workstation',
    essenceTier: 'T3',
    estimatedCost: 650,
    description: 'Tier 3 benches unlocking Rare/Excellent equipment, Foil Paper, and Lustrous Ink.'
  },
  {
    id: 'rb-t3-rifles',
    name: 'Lancaster & Dauntless Weapon Schematics',
    realmStage: 'Provisioner, Gloom & Hunt (T3)',
    category: 'Weapon / Tool',
    essenceTier: 'T3',
    estimatedCost: 900,
    description: 'High-damage Tier 3 firearms and melee tools tuned for Gloom and Hunt encounters.'
  },
  {
    id: 'rb-t3-clothing',
    name: 'Druidic / Explorer Tier 3 Clothing Set',
    realmStage: 'Provisioner, Gloom & Hunt (T3)',
    category: 'Weapon / Tool',
    essenceTier: 'T3',
    estimatedCost: 1100,
    description: 'Full 7-slot T3 clothing schematics supporting Magick, Crit, or Movement Speed heritage builds.'
  },
  {
    id: 'rb-t3-cards',
    name: 'Provisioner, Herbarium, Gloom & Hunt Major Cards',
    realmStage: 'Provisioner, Gloom & Hunt (T3)',
    category: 'Realm Card',
    essenceTier: 'T3',
    estimatedCost: 450,
    description: 'Portal cards for farming T3 Essence POIs and wild Hunt materials like Humbaba and Harpy drops.'
  },

  // Tier 4 Essence (Purple) — The Watch, The Gauntlet, Ascended Realms, Apex Vaults
  {
    id: 'rb-t4-mystic',
    name: 'Ascended / Mystic Weapon & Tool Tree',
    realmStage: 'Ascended & The Watch (T4)',
    category: 'Weapon / Tool',
    essenceTier: 'T4',
    estimatedCost: 1800,
    description: 'Endgame Tier 4/5 weapon schematics farmed via The Watch, Ascended Realms, and Apex Vaults.'
  },
  {
    id: 'rb-t4-legend',
    name: 'Epic & Legendary Rarity Upgrade Unlocks',
    realmStage: 'Ascended & The Watch (T4)',
    category: 'Augmentation',
    essenceTier: 'T4',
    estimatedCost: 2200,
    description: 'Endgame Upgrade Bench and Infusion tiers required to push equipped Gear Score near the ~135 ceiling.'
  },
  {
    id: 'rb-t4-cards',
    name: 'Ascended Realm Cards & Eminent Minor Cards',
    realmStage: 'Ascended & The Watch (T4)',
    category: 'Realm Card',
    essenceTier: 'T4',
    estimatedCost: 1200,
    description: 'Endgame Foil Paper & Lustrous Ink card schematics used for Ascended farming and Gauntlet runs.'
  }
];

const STAGES = [
  'all',
  'Abeyance (T1)',
  'Sylvan & Antiquarian (T2)',
  'Provisioner, Gloom & Hunt (T3)',
  'Ascended & The Watch (T4)'
];

export default function NightingaleEssenceTraderPlanner() {
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [targetIds, setTargetIds] = useState<string[]>([
    'rb-t1-bench',
    'rb-t2-refined',
    'rb-t3-excel',
    'rb-t4-mystic'
  ]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Down-Conversion Estimator (Higher Essence -> Lower Essence / Dust)
  const [higherEssenceInput, setHigherEssenceInput] = useState<number>(100);
  const [selectedExtractRate, setSelectedExtractRate] = useState<number>(25);

  const toggleTarget = (id: string) => {
    setTargetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredNodes = useMemo(() => {
    return PROGRESSION_NODES.filter((bp) => {
      const matchesStage = selectedStage === 'all' || bp.realmStage === selectedStage;
      const matchesSearch =
        bp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bp.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStage && matchesSearch;
    });
  }, [selectedStage, searchQuery]);

  const essenceTotals = useMemo(() => {
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;
    let t4 = 0;

    PROGRESSION_NODES.filter((bp) => targetIds.includes(bp.id)).forEach((bp) => {
      if (bp.essenceTier === 'T1') t1 += bp.estimatedCost;
      if (bp.essenceTier === 'T2') t2 += bp.estimatedCost;
      if (bp.essenceTier === 'T3') t3 += bp.estimatedCost;
      if (bp.essenceTier === 'T4') t4 += bp.estimatedCost;
    });

    return { t1, t2, t3, t4 };
  }, [targetIds]);

  const downConvertedOutput = higherEssenceInput * selectedExtractRate;

  return (
    <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 text-slate-100 shadow-xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Coins className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Realms Rebuilt Essence & Progression Planner
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Plan Tier 1–Tier 4 Essence progression unlocks across Abeyance, Sylvan&apos;s Cradle, Story/Wild Realms, The Watch, and Ascended Vaults.
            </p>
          </div>
        </div>
      </div>

      {/* Realms Rebuilt Honest Progression Banner */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-emerald-300">Realms Rebuilt Progression Model:</strong> Schematics unlock directly in the{' '}
          <strong>Progression Tab</strong> using <strong>T1 (Yellow)</strong>, <strong>T2 (Green)</strong>, <strong>T3 (Blue)</strong>, and{' '}
          <strong>T4 (Purple)</strong> Essences rather than legacy per-trader purchases. Full T3 tree completion takes roughly{' '}
          <strong>8,000+ T3 Essence</strong>; node figures below are planning estimates.
        </p>
      </div>

      {/* Grid: Left Catalog / Right Currency Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-emerald-400 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" /> Progression Tree Unlock Planner
            </h3>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <input
                  type="text"
                  placeholder="Search schematics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              </div>
              <button
                onClick={() => setTargetIds([])}
                title="Clear Selection"
                className="p-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-400 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs border-y border-slate-800/50 py-3">
            <span className="text-slate-500 font-medium uppercase tracking-wider text-[10px]">Realm Tier:</span>
            {STAGES.map((stage, idx, arr) => (
              <React.Fragment key={stage}>
                <button
                  onClick={() => setSelectedStage(stage)}
                  className={`transition-all hover:text-emerald-400 ${
                    selectedStage === stage
                      ? 'text-emerald-400 font-bold underline underline-offset-4'
                      : 'text-slate-400 font-medium'
                  }`}
                >
                  {stage === 'all' ? 'All Tiers' : stage}
                </button>
                {idx < arr.length - 1 && <span className="text-slate-800">|</span>}
              </React.Fragment>
            ))}
          </div>

          {/* Schematic List */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {filteredNodes.map((bp) => {
              const isTargeted = targetIds.includes(bp.id);
              return (
                <div
                  key={bp.id}
                  onClick={() => toggleTarget(bp.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between gap-3 text-xs ${
                    isTargeted
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="text-emerald-400 shrink-0">
                      {isTargeted ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-600" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <span className="font-semibold block">{bp.name}</span>
                      <span className="text-[11px] text-slate-400 block">{bp.realmStage} · {bp.description}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-emerald-400">~{bp.estimatedCost}</span>
                    <span className="text-[10px] text-cyan-300 block font-medium uppercase tracking-tight">{bp.essenceTier} ESSENCE</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Target Essence Shopping Budget */}
        <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-5 space-y-5">
          <div className="border-b border-emerald-500/20 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Coins className="w-5 h-5 text-emerald-400" /> Essence Progression Budget
            </h3>
            <span className="text-xs text-slate-400">Estimated budget for {targetIds.length} selected branches</span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-amber-300 font-medium">T1 Essence (Yellow · Abeyance):</span>
              <span className="text-base font-bold text-amber-300">~{essenceTotals.t1.toLocaleString()}</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-emerald-300 font-medium">T2 Essence (Green · Sylvan/Astrolabe):</span>
              <span className="text-base font-bold text-emerald-300">~{essenceTotals.t2.toLocaleString()}</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-cyan-300 font-medium">T3 Essence (Blue · Provisioner/Hunt):</span>
              <span className="text-base font-bold text-cyan-300">~{essenceTotals.t3.toLocaleString()}</span>
            </div>
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-purple-300 font-medium">T4 Essence (Purple · Ascended/Watch):</span>
              <span className="text-base font-bold text-purple-300">~{essenceTotals.t4.toLocaleString()}</span>
            </div>
          </div>

          {/* Down-Conversion Estimator */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Essence Down-Conversion Planner
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Higher-tier Essence can be extracted downward into lower tiers or Dust in your inventory, never converted upward.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Higher Essence Used:</label>
                <input
                  type="number"
                  min="1"
                  step="10"
                  value={higherEssenceInput}
                  onChange={(e) => setHigherEssenceInput(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Est. Extract Yield/Unit:</label>
                <input
                  type="number"
                  min="1"
                  value={selectedExtractRate}
                  onChange={(e) => setSelectedExtractRate(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white"
                />
              </div>
            </div>
            <div className="text-[11px] pt-2 border-t border-slate-800 flex justify-between items-center">
              <span className="text-slate-300">Estimated Lower Tier Output:</span>
              <span className="font-bold text-emerald-400 text-sm">{downConvertedOutput.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
