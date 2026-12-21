import React, { useState, useMemo } from 'react';
import { Bed, Sparkles, Info, ShieldCheck, Flame } from 'lucide-react';

type ComfortCategory =
  | 'flame'
  | 'bed'
  | 'chair'
  | 'stool'
  | 'bench'
  | 'table'
  | 'throne'
  | 'hearth'
  | 'lighting'
  | 'rug'
  | 'bathtub'
  | 'shower'
  | 'sink'
  | 'toilet'
  | 'decor'
  | 'trophy';

interface FurnitureItem {
  id: string;
  category: ComfortCategory;
  name: string;
  comfortValue: number;
  craftsmanRequired: string;
}

const CATEGORY_LABELS: Record<ComfortCategory, string> = {
  flame: 'Flame Altar',
  bed: 'Bed',
  chair: 'Chair',
  stool: 'Stool',
  bench: 'Bench',
  table: 'Table',
  throne: 'Throne',
  hearth: 'Fireplace / Hearth',
  lighting: 'Illumination',
  rug: 'Carpet / Rug',
  bathtub: 'Bathtub',
  shower: 'Shower',
  sink: 'Sink',
  toilet: 'Toilet / Lavatory',
  decor: 'Wellness / Decor',
  trophy: 'Trophy'
};

const FURNITURE_ITEMS: FurnitureItem[] = [
  // Flame
  { id: 'flame-altar', category: 'flame', name: 'Flame Altar (Active Base)', comfortValue: 1, craftsmanRequired: 'Built-in' },

  // Beds
  { id: 'straw-bed', category: 'bed', name: 'Straw Bed', comfortValue: 1, craftsmanRequired: 'Basic Crafting' },
  { id: 'wooden-bed', category: 'bed', name: 'Wooden Bed', comfortValue: 2, craftsmanRequired: 'Carpenter' },
  { id: 'palm-bed', category: 'bed', name: 'Palm Wood Bed', comfortValue: 6, craftsmanRequired: 'Carpenter' },
  { id: 'ancient-bed', category: 'bed', name: 'Ancient Bed', comfortValue: 9, craftsmanRequired: 'Carpenter' },

  // Chairs
  { id: 'wooden-chair', category: 'chair', name: 'Wooden Chair', comfortValue: 2, craftsmanRequired: 'Carpenter' },
  { id: 'palm-chair', category: 'chair', name: 'Palm Wood Armchair', comfortValue: 5, craftsmanRequired: 'Carpenter' },
  { id: 'ancient-chair', category: 'chair', name: 'Ancient Chair', comfortValue: 9, craftsmanRequired: 'Carpenter' },

  // Stools
  { id: 'wooden-stool', category: 'stool', name: 'Simple Wooden Stool', comfortValue: 1, craftsmanRequired: 'Carpenter' },
  { id: 'ancient-stool', category: 'stool', name: 'Ancient Stool', comfortValue: 9, craftsmanRequired: 'Carpenter' },

  // Benches
  { id: 'wooden-bench', category: 'bench', name: 'Wooden Bench', comfortValue: 2, craftsmanRequired: 'Carpenter' },
  { id: 'ancient-bench', category: 'bench', name: 'Ancient Temple Bench', comfortValue: 9, craftsmanRequired: 'Carpenter' },

  // Tables
  { id: 'wooden-table', category: 'table', name: 'Small Wooden Table', comfortValue: 1, craftsmanRequired: 'Carpenter' },
  { id: 'carved-table', category: 'table', name: 'Dining Table', comfortValue: 4, craftsmanRequired: 'Carpenter' },
  { id: 'ancient-table', category: 'table', name: 'Ancient Table', comfortValue: 9, craftsmanRequired: 'Carpenter' },

  // Thrones
  { id: 'stone-throne', category: 'throne', name: 'Royal Stone Throne', comfortValue: 5, craftsmanRequired: 'Blacksmith / Carpenter' },
  { id: 'granite-throne', category: 'throne', name: 'Granite Throne', comfortValue: 8, craftsmanRequired: 'Carpenter' },

  // Warmth / Hearth
  { id: 'campfire', category: 'hearth', name: 'Simple Campfire', comfortValue: 1, craftsmanRequired: 'Basic Crafting' },
  { id: 'stone-fireplace', category: 'hearth', name: 'Stone Fireplace', comfortValue: 4, craftsmanRequired: 'Blacksmith' },
  { id: 'ancient-brazier', category: 'hearth', name: 'Ancient Temple Floor Brazier', comfortValue: 7, craftsmanRequired: 'Blacksmith / Carpenter' },

  // Lighting
  { id: 'candle', category: 'lighting', name: 'Wax Candle', comfortValue: 1, craftsmanRequired: 'Farmer' },
  { id: 'iron-chandelier', category: 'lighting', name: 'Iron Chandelier', comfortValue: 4, craftsmanRequired: 'Blacksmith' },
  { id: 'ancient-wall-lamp', category: 'lighting', name: 'Ancient / Astronomy Wall Lamp', comfortValue: 7, craftsmanRequired: 'Carpenter / Alchemist' },

  // Rugs
  { id: 'linen-rug', category: 'rug', name: 'Basic Linen Rug', comfortValue: 2, craftsmanRequired: 'Hunter' },
  { id: 'carpet-rug', category: 'rug', name: 'High-Tier Carpet / Fur Rug', comfortValue: 4, craftsmanRequired: 'Hunter' },

  // Bathroom / Maritime (High Comfort Categories)
  { id: 'copper-bathtub', category: 'bathtub', name: 'Copper Bathtub', comfortValue: 4, craftsmanRequired: 'Blacksmith' },
  { id: 'maritime-bathtub', category: 'bathtub', name: 'Maritime Bathtub', comfortValue: 8, craftsmanRequired: 'Carpenter' },
  { id: 'maritime-shower', category: 'shower', name: 'Maritime Shower', comfortValue: 8, craftsmanRequired: 'Carpenter' },
  { id: 'maritime-sink', category: 'sink', name: 'Maritime Sink', comfortValue: 8, craftsmanRequired: 'Carpenter' },
  { id: 'maritime-toilet', category: 'toilet', name: 'Maritime Toilet', comfortValue: 8, craftsmanRequired: 'Carpenter' },

  // Decor
  { id: 'heart-pillow', category: 'decor', name: 'Heart Pillow / Wellness Decor', comfortValue: 6, craftsmanRequired: 'Hunter / Carpenter' },

  // Trophies
  { id: 'scavenger-trophy', category: 'trophy', name: 'Scavenger Matron Trophy', comfortValue: 3, craftsmanRequired: 'Hunter' },
  { id: 'wyvern-trophy', category: 'trophy', name: 'Fell Wyvern Trophy', comfortValue: 6, craftsmanRequired: 'Hunter' },
  { id: 'gold-cyclops-trophy', category: 'trophy', name: 'Gold Cyclops Trophy (Gold Tier)', comfortValue: 10, craftsmanRequired: 'Hunter' }
];

export const EnshroudedComfortBuffTimer: React.FC = () => {
  const [selectedFurnitureIds, setSelectedFurnitureIds] = useState<string[]>([
    'flame-altar',
    'palm-bed',
    'palm-chair',
    'carved-table',
    'stone-fireplace',
    'carpet-rug',
    'iron-chandelier',
    'wyvern-trophy'
  ]);
  const [hasShelter, setHasShelter] = useState<boolean>(true);
  const [hasWarmth, setHasWarmth] = useState<boolean>(true);
  const [hasWellRestedSkill, setHasWellRestedSkill] = useState<boolean>(false);

  const toggleFurniture = (id: string) => {
    setSelectedFurnitureIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectMaxAllCategories = () => {
    const categories = Object.keys(CATEGORY_LABELS) as ComfortCategory[];
    const bestIds: string[] = [];
    categories.forEach((cat) => {
      const items = FURNITURE_ITEMS.filter((i) => i.category === cat);
      if (items.length > 0) {
        const best = items.reduce((a, b) => (b.comfortValue > a.comfortValue ? b : a));
        bestIds.push(best.id);
      }
    });
    setSelectedFurnitureIds(bestIds);
  };

  const comfortCalculation = useMemo(() => {
    const categories = Object.keys(CATEGORY_LABELS) as ComfortCategory[];
    let totalComfort = 0;
    const activeCategoryHighs: Partial<Record<ComfortCategory, { name: string; score: number }>> = {};

    categories.forEach((cat) => {
      const selectedInCat = FURNITURE_ITEMS.filter(
        (item) => item.category === cat && selectedFurnitureIds.includes(item.id)
      );

      if (selectedInCat.length > 0) {
        const highest = selectedInCat.reduce((max, current) =>
          current.comfortValue > max.comfortValue ? current : max
        );
        totalComfort += highest.comfortValue;
        activeCategoryHighs[cat] = { name: highest.name, score: highest.comfortValue };
      }
    });

    // Rested requires shelter + warmth to build full duration. Each Comfort level adds +1 minute; base shelter = 5 mins; Well Rested skill adds +5 mins.
    const canActivate = hasShelter && hasWarmth;
    const baseMinutes = hasShelter ? 5 : 0;
    const skillBonusMinutes = hasWellRestedSkill ? 5 : 0;
    const totalRestedMinutes = canActivate ? baseMinutes + totalComfort + skillBonusMinutes : 0;

    return {
      totalComfort,
      totalRestedMinutes,
      canActivate,
      activeCategoryHighs,
      countedCategoriesCount: Object.keys(activeCategoryHighs).length
    };
  }, [selectedFurnitureIds, hasShelter, hasWarmth, hasWellRestedSkill]);

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Bed className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">
              Comfort Level &amp; Rested Buff Timer Calculator
            </h2>
            <p className="text-xs text-slate-400">
              16 unique furniture categories (only highest per category counts). +1 min Rested duration per Comfort point.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={selectMaxAllCategories}
          className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 shrink-0 self-start sm:self-center"
        >
          Max Endgame Preset (100+ Comfort)
        </button>
      </div>

      {/* Environment & Skill Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label
          className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between transition ${
            hasShelter ? 'bg-amber-950/40 border-amber-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          <div>
            <div className="text-xs font-bold">Roof &amp; Wall Shelter</div>
            <div className="text-[11px] text-slate-400">Required (+5m baseline timer)</div>
          </div>
          <input
            type="checkbox"
            checked={hasShelter}
            onChange={(e) => setHasShelter(e.target.checked)}
            className="accent-amber-500 w-5 h-5 rounded"
          />
        </label>

        <label
          className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between transition ${
            hasWarmth ? 'bg-amber-950/40 border-amber-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          <div>
            <div className="text-xs font-bold">Active Warmth / Fire</div>
            <div className="text-[11px] text-slate-400">Required to trigger Rested buff</div>
          </div>
          <input
            type="checkbox"
            checked={hasWarmth}
            onChange={(e) => setHasWarmth(e.target.checked)}
            className="accent-amber-500 w-5 h-5 rounded"
          />
        </label>

        <label
          className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between transition ${
            hasWellRestedSkill ? 'bg-emerald-950/40 border-emerald-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          <div>
            <div className="text-xs font-bold">Well Rested (Skill)</div>
            <div className="text-[11px] text-slate-400">Survivor node (+5m duration)</div>
          </div>
          <input
            type="checkbox"
            checked={hasWellRestedSkill}
            onChange={(e) => setHasWellRestedSkill(e.target.checked)}
            className="accent-emerald-500 w-5 h-5 rounded"
          />
        </label>
      </div>

      {/* Summary Banner */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-amber-950/80 via-slate-900 to-slate-950 border-2 border-amber-500/40 shadow-xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Comfort Score</span>
            <p className="text-3xl font-mono font-bold text-amber-400">{comfortCalculation.totalComfort}</p>
            <span className="text-[10px] text-slate-400">{comfortCalculation.countedCategoriesCount} / 16 categories active</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Rested Buff Duration</span>
            <p className={`text-3xl font-mono font-bold ${comfortCalculation.canActivate ? 'text-emerald-400' : 'text-rose-400'}`}>
              {comfortCalculation.totalRestedMinutes} Mins
            </p>
            <span className="text-[10px] text-slate-400">
              {comfortCalculation.canActivate ? '5m base + 1m/Comfort' : 'Requires Shelter + Warmth'}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Stamina Regen Effect</span>
            <p className="text-2xl font-mono font-bold text-cyan-400">Rested Boost</p>
            <span className="text-[10px] text-slate-400">Fixed buff while timer &gt; 0</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Offline Decay</span>
            <p className="text-2xl font-mono font-bold text-purple-400">Paused</p>
            <span className="text-[10px] text-slate-400">Timer freezes when logged out</span>
          </div>
        </div>
      </div>

      {/* Category Winners Strip */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Highest Counted Item Per Category
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORY_LABELS) as ComfortCategory[]).map((cat) => {
            const active = comfortCalculation.activeCategoryHighs[cat];
            return (
              <span
                key={cat}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                  active
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                {CATEGORY_LABELS[cat]}: {active ? `+${active.score} (${active.name})` : '0'}
              </span>
            );
          })}
        </div>
      </div>

      {/* Furniture Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" /> Select Placed Base Furniture (Only Highest Per Category Counts)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {FURNITURE_ITEMS.map((item) => {
            const isSelected = selectedFurnitureIds.includes(item.id);
            const activeHigh = comfortCalculation.activeCategoryHighs[item.category];
            const isCountedLeader = isSelected && activeHigh?.name === item.name;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleFurniture(item.id)}
                className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  isCountedLeader
                    ? 'bg-slate-900 border-amber-500 shadow-md'
                    : isSelected
                    ? 'bg-slate-900/80 border-slate-600 opacity-85'
                    : 'bg-slate-900/40 border-slate-800/80 opacity-60 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                    {item.name}
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {item.craftsmanRequired}
                    {isSelected && !isCountedLeader && (
                      <span className="text-amber-400/80 ml-1">(Superseded by higher tier)</span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0 ml-2">
                  <span className="font-mono text-sm font-bold text-amber-400">+{item.comfortValue}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Note */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Comfort controls how long the Rested buff lasts (not the buff&apos;s stamina percentage). Duplicate items in the same category do not stack; temporary music buffs from the Bard&apos;s instruments can add brief bonus Comfort while playing nearby.
        </span>
      </div>
    </div>
  );
};

export default EnshroudedComfortBuffTimer;
