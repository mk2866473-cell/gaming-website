import React, { useState } from 'react';
import { Wind, Info } from 'lucide-react';

interface GliderTier {
  id: string;
  name: string;
  tierLevel: number;
  speedStat: number;
  rangePct: number;
  staminaPerSec: number;
  craftsmanRequired: string;
  unlockNote: string;
  materials: Array<{ name: string; count: number; location: string }>;
  description: string;
}

interface GrappleTier {
  id: string;
  name: string;
  tierLevel: number;
  staminaPerSwing: number;
  craftsmanRequired: string;
  unlockNote: string;
  materials: Array<{ name: string; count: number; location: string }>;
  description: string;
}

const GLIDERS: GliderTier[] = [
  {
    id: 'basic-glider',
    name: 'Basic Glider',
    tierLevel: 1,
    speedStat: 10,
    rangePct: 100,
    staminaPerSec: 4,
    craftsmanRequired: 'Workbench',
    unlockNote: 'Unlocked at start once Shroud Wood & Spores are gathered',
    materials: [
      { name: 'Shroud Wood', count: 8, location: 'Chop glowing blue trees inside the Shroud' },
      { name: 'Animal Fur', count: 2, location: 'Dropped by wolves, sheep, and wildlife' },
      { name: 'String', count: 2, location: 'Handcraft from Plant Fiber' },
      { name: 'Shroud Spores', count: 2, location: 'Dropped by Fell enemies in the Shroud' }
    ],
    description: 'Starter glider for crossing Springlands chasms and descending Ancient Spires.'
  },
  {
    id: 'advanced-glider',
    name: 'Advanced Glider',
    tierLevel: 2,
    speedStat: 15,
    rangePct: 150,
    staminaPerSec: 4,
    craftsmanRequired: 'Carpenter (Cade Hawthorn)',
    unlockNote: 'Unlocked via Revelwood / Carpenter progression',
    materials: [
      { name: 'Shroud Wood', count: 6, location: 'Shroud zone trees' },
      { name: 'Linen', count: 4, location: 'Spin Flax at the Hunter Hand Spindle' },
      { name: 'String', count: 4, location: 'Handcraft from Plant Fiber' },
      { name: 'Shroud Sack', count: 8, location: 'Loot from large Fell Mushroom enemies in Revelwood / Umber Hollow' }
    ],
    description: 'Mid-game glider increasing glide range to 150% and air speed to 15 while keeping 4/s stamina drain.'
  },
  {
    id: 'extraordinary-glider',
    name: 'Extraordinary Glider',
    tierLevel: 3,
    speedStat: 20,
    rangePct: 200,
    staminaPerSec: 5,
    craftsmanRequired: 'Carpenter (Cade Hawthorn)',
    unlockNote: 'Unlocks upon obtaining Leather / Nomad Highlands materials',
    materials: [
      { name: 'Shroud Wood', count: 4, location: 'Shroud zone trees' },
      { name: 'Leather', count: 2, location: 'Process Dried Fur at Hunter Tanning Station' },
      { name: 'Linen', count: 2, location: 'Spin Flax at Hunter Hand Spindle' },
      { name: 'Shroud Adhesive', count: 25, location: 'Crafted from Shroud Spores / Resin at Alchemist' }
    ],
    description: 'High-velocity 20 speed / 200% range glider designed for crossing Nomad Highlands canyons.'
  },
  {
    id: 'ghost-glider',
    name: 'Ghost Glider',
    tierLevel: 4,
    speedStat: 25,
    rangePct: 250,
    staminaPerSec: 5,
    craftsmanRequired: 'Kindlewastes Sun Temple / Carpenter',
    unlockNote: 'Found inside the Kindlewastes Sun Temple gold chest ("Among the Bluejays"); craftable afterwards',
    materials: [
      { name: 'Shroud Wood', count: 3, location: 'Shroud zone trees' },
      { name: 'Fabric', count: 2, location: 'Craft at the Hunter Loom' },
      { name: 'Enshrouded Oil', count: 4, location: 'Craft at Alchemist Laboratory' },
      { name: 'Sulfur', count: 1, location: 'Mine yellow Sulfur veins in Kindlewastes' },
      { name: 'String', count: 1, location: 'Handcraft from Plant Fiber' }
    ],
    description: 'Top-speed 25 / 250% range legendary glider. Pairs seamlessly with Survivor Double Jump & Updraft.'
  }
];

const GRAPPLES: GrappleTier[] = [
  {
    id: 'standard-grapple',
    name: 'Grappling Hook',
    tierLevel: 1,
    staminaPerSwing: 40,
    craftsmanRequired: 'Workbench',
    unlockNote: 'Unlocked early in Springlands to cross Braelyn Bridge & Ancient Spires',
    materials: [
      { name: 'Metal Scraps', count: 4, location: 'Scavenger camps & breakable crates' },
      { name: 'String', count: 7, location: 'Handcraft from Plant Fiber' },
      { name: 'Shroud Spores', count: 10, location: 'Fell enemies in Springlands Shroud' }
    ],
    description: 'Standard grappling hook for swinging across grapple anchors and pulling up ledges (40 Stamina per grapple).'
  },
  {
    id: 'improved-grapple',
    name: 'Improved Grappling Hook',
    tierLevel: 2,
    staminaPerSwing: 30,
    craftsmanRequired: 'Carpenter (Cade Hawthorn)',
    unlockNote: 'Unlocked via Carpenter progression once Shroud Cores & Shroud Liquid are obtained',
    materials: [
      { name: 'Grappling Hook', count: 1, location: 'Consumes your base Grappling Hook' },
      { name: 'Shroud Core', count: 1, location: 'Drop from Shroud Roots / Fell bosses or craft at Alchemist' },
      { name: 'Shroud Liquid', count: 2, location: 'Harvest glowing fungal bulbs in Shroud' },
      { name: 'Shroud Spores', count: 3, location: 'Fell enemies in Shroud' }
    ],
    description: 'Reduces grappling stamina cost by 25% (from 40 down to 30 Stamina per swing) for multi-hook Spire climbs.'
  }
];

export const EnshroudedGliderGrappleUpgrader: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'glider' | 'grapple'>('glider');
  const [selectedGliderId, setSelectedGliderId] = useState<string>('ghost-glider');
  const [selectedGrappleId, setSelectedGrappleId] = useState<string>('improved-grapple');

  const currentGlider = GLIDERS.find((g) => g.id === selectedGliderId) || GLIDERS[0];
  const currentGrapple = GRAPPLES.find((g) => g.id === selectedGrappleId) || GRAPPLES[0];

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Wind className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">
              Glider &amp; Grappling Hook Tier Upgrader
            </h2>
            <p className="text-xs text-slate-400">
              Compare all 4 Gliders (Speed 10–25, Range 100%–250%) and verified Grappling Hook stamina upgrade recipes.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('glider')}
          className={`px-4 py-2 text-xs font-bold rounded-lg border transition ${
            activeTab === 'glider'
              ? 'bg-amber-500 border-amber-400 text-slate-950 font-extrabold'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Gliders (4 Tiers)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('grapple')}
          className={`px-4 py-2 text-xs font-bold rounded-lg border transition ${
            activeTab === 'grapple'
              ? 'bg-amber-500 border-amber-400 text-slate-950 font-extrabold'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Grappling Hooks (2 Main Tiers)
        </button>
      </div>

      {activeTab === 'glider' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {GLIDERS.map((item) => {
              const isSelected = item.id === selectedGliderId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedGliderId(item.id)}
                  className={`p-4 rounded-xl border text-left transition ${
                    isSelected
                      ? 'bg-amber-950/80 border-amber-500 text-white shadow-lg shadow-amber-950/20'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold text-white mb-1">
                    Tier {item.tierLevel}: {item.name}
                  </div>
                  <div className="text-xs font-mono font-bold text-amber-400 mb-1">
                    Speed {item.speedStat} | {item.rangePct}% Range
                  </div>
                  <div className="text-[11px] text-slate-400">Stamina: {item.staminaPerSec}/sec</div>
                </button>
              );
            })}
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  {currentGlider.name}
                  <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950 border border-amber-500/30 px-2 py-0.5 rounded">
                    Tier #{currentGlider.tierLevel}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">{currentGlider.description}</p>
              </div>
              <div className="sm:text-right">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Station / Unlock</span>
                <p className="text-sm font-bold text-emerald-400">{currentGlider.craftsmanRequired}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center bg-slate-950 p-4 rounded-xl border border-slate-800/80">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Glider Speed</span>
                <p className="text-2xl font-mono font-bold text-amber-400">{currentGlider.speedStat}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Glide Range</span>
                <p className="text-2xl font-mono font-bold text-emerald-400">{currentGlider.rangePct}%</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Stamina Cost</span>
                <p className="text-2xl font-mono font-bold text-cyan-400">{currentGlider.staminaPerSec} / sec</p>
              </div>
            </div>

            <div className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              <strong>Unlock Condition:</strong> {currentGlider.unlockNote}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Verified Crafting Recipe:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentGlider.materials.map((mat, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="text-white">{mat.name}</span>
                      <span className="text-amber-400 font-mono">x{mat.count}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{mat.location}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {GRAPPLES.map((item) => {
              const isSelected = item.id === selectedGrappleId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedGrappleId(item.id)}
                  className={`p-4 rounded-xl border text-left transition ${
                    isSelected
                      ? 'bg-amber-950/80 border-amber-500 text-white shadow-lg shadow-amber-950/20'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold text-white mb-1">
                    Tier {item.tierLevel}: {item.name}
                  </div>
                  <div className="text-xs font-mono font-bold text-cyan-400 mb-1">
                    {item.staminaPerSwing} Stamina per grapple
                  </div>
                  <div className="text-[11px] text-slate-400">{item.craftsmanRequired}</div>
                </button>
              );
            })}
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  {currentGrapple.name}
                  <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950 border border-amber-500/30 px-2 py-0.5 rounded">
                    Tier #{currentGrapple.tierLevel}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">{currentGrapple.description}</p>
              </div>
              <div className="sm:text-right">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Crafted At</span>
                <p className="text-sm font-bold text-emerald-400">{currentGrapple.craftsmanRequired}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center bg-slate-950 p-4 rounded-xl border border-slate-800/80">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Stamina Per Swing/Pull</span>
                <p className="text-2xl font-mono font-bold text-cyan-400">{currentGrapple.staminaPerSwing} Stamina</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Stamina Reduction</span>
                <p className="text-2xl font-mono font-bold text-emerald-400">
                  {currentGrapple.tierLevel === 2 ? '-25% vs Base' : 'Baseline'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Verified Crafting Recipe:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentGrapple.materials.map((mat, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="text-white">{mat.name}</span>
                      <span className="text-amber-400 font-mono">x{mat.count}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{mat.location}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Note */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          Grappling Hooks upgrade stamina efficiency (40 → 30 Stamina per grapple) and anchor interactions (including the specialized Underwater Grappling Hook in later zones), rather than fixed meter-tier ranges.
        </span>
      </div>
    </div>
  );
};

export default EnshroudedGliderGrappleUpgrader;
