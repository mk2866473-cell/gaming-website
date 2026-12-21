import React, { useState, useMemo } from 'react';
import { Users, Search, Info, MapPin } from 'lucide-react';

interface SurvivorNpc {
  id: string;
  name: string;
  title: string;
  vaultLocation: string;
  flameLevelReq: number;
  stationsUnlocked: string[];
  description: string;
}

interface RecipeItem {
  id: string;
  name: string;
  category: 'armor' | 'consumable' | 'weapon' | 'utility';
  survivorId: string;
  stationRequired: string;
  ingredients: Array<{ name: string; count: number }>;
  effect: string;
}

const SURVIVORS: SurvivorNpc[] = [
  {
    id: 'blacksmith',
    name: 'Oswald Anders',
    title: 'The Blacksmith',
    vaultLocation: 'Ancient Vault – Blacksmith (Springlands, North of Braelyn Bridge)',
    flameLevelReq: 1,
    stationsUnlocked: ['Charcoal Kiln', 'Forge', 'Smelter', 'Blast Furnace'],
    description: 'Forges melee weapons, shields, metal plate armors, nails, and copper/bronze/iron ingots.'
  },
  {
    id: 'alchemist',
    name: 'Balthazar',
    title: 'The Alchemist',
    vaultLocation: 'Ancient Vault – Alchemist (Springlands, NW of Harvest Homestead)',
    flameLevelReq: 1,
    stationsUnlocked: ['Mortar', 'Alchemy Station', 'Laboratory', 'Althanor'],
    description: 'Brews healing potions, shroud flasks, staff charges, black powder, and mage armor.'
  },
  {
    id: 'carpenter',
    name: 'Cade Hawthorn',
    title: 'The Carpenter',
    vaultLocation: 'Ancient Vault – Carpenter (Revelwood, East of Diadwyn)',
    flameLevelReq: 2,
    stationsUnlocked: ['Kiln', 'Table Saw'],
    description: 'Crafts comfort furniture, larger Magic Chests, Gliders, Improved Grappling Hook, and refined blocks.'
  },
  {
    id: 'farmer',
    name: 'Emily Fray',
    title: 'The Farmer',
    vaultLocation: 'Ancient Vault – Farmer (Springlands, East of Ancient Spire)',
    flameLevelReq: 1,
    stationsUnlocked: ['Seedbed', 'Fireplace', 'Beehive', 'Oven'],
    description: 'Cultivates crop seedlings, extracts honey/wax, and cooks long-duration buff meals and teas.'
  },
  {
    id: 'hunter',
    name: 'Athalan Skree',
    title: 'The Hunter',
    vaultLocation: 'Ancient Vault – Hunter (Revelwood, North of Ancient Spire)',
    flameLevelReq: 2,
    stationsUnlocked: ['Drying Rack', 'Hand Spindle', 'Tanning Station', 'Loom'],
    description: 'Produces dried fur, linen, leather, fabric, bows, specialized arrows, backpacks, and trophies.'
  },
  {
    id: 'collector',
    name: 'Alden Crowley',
    title: 'The Collector',
    vaultLocation: 'Springlands Hollow Halls (Crypt Vault, West of Braelyn Bridge)',
    flameLevelReq: 2,
    stationsUnlocked: ['Ectoplasm Press'],
    description: 'Processes Ectoplasm and Bone for Hollow Halls dungeon keys, Ectoplasm Soup, and skeletal decor.'
  },
  {
    id: 'bard',
    name: 'Valory',
    title: 'The Bard',
    vaultLocation: 'Blackmire / Heartland Caravan Camp (Northwest Biome)',
    flameLevelReq: 3,
    stationsUnlocked: ['Bard Craft Menu (Musical Instruments & Vanity)'],
    description: 'Crafts playable musical instruments (Lute, Harp, Flute, Drum) for temporary comfort buffs plus cosmetic outfits & large backpacks.'
  }
];

const RECIPES: RecipeItem[] = [
  {
    id: 'health-potion-small',
    name: 'Health Potion (Small)',
    category: 'consumable',
    survivorId: 'alchemist',
    stationRequired: 'Balthazar / Alchemy',
    ingredients: [{ name: 'Red Mushroom', count: 1 }, { name: 'Purple Berries', count: 1 }, { name: 'Water', count: 1 }],
    effect: 'Restores 200 Health immediately upon use.'
  },
  {
    id: 'shroud-survival-flask',
    name: 'Shroud Survival Flask',
    category: 'consumable',
    survivorId: 'alchemist',
    stationRequired: 'Alchemy Station',
    ingredients: [{ name: 'Alchemical Base', count: 1 }, { name: 'Shroud Liquid', count: 2 }, { name: 'Mycelium', count: 1 }],
    effect: 'Temporarily extends maximum Shroud timer (+2 minutes) and increases resistance.'
  },
  {
    id: 'copper-bar-x10',
    name: 'Copper Bar (x10)',
    category: 'utility',
    survivorId: 'blacksmith',
    stationRequired: 'Smelter',
    ingredients: [{ name: 'Copper Ore', count: 20 }, { name: 'Charcoal', count: 20 }],
    effect: 'Produces 10 Copper Bars for tier 2 weapons, tools, and bronze alloying.'
  },
  {
    id: 'iron-chestplate',
    name: 'Knight Chestplate',
    category: 'armor',
    survivorId: 'blacksmith',
    stationRequired: 'Oswald Anders',
    ingredients: [{ name: 'Iron Bars', count: 4 }, { name: 'Padding', count: 2 }, { name: 'Charcoal', count: 3 }],
    effect: 'Mid-late game heavy melee chest armor with high physical defense.'
  },
  {
    id: 'medium-magic-chest',
    name: 'Medium Magic Chest',
    category: 'utility',
    survivorId: 'carpenter',
    stationRequired: 'Cade Hawthorn',
    ingredients: [{ name: 'Medium Chest', count: 1 }, { name: 'Shroud Core', count: 1 }],
    effect: '32-slot chest whose contents can be crafted from anywhere inside your Flame Altar radius.'
  },
  {
    id: 'palm-bed',
    name: 'Palm Wood Bed',
    category: 'utility',
    survivorId: 'carpenter',
    stationRequired: 'Cade Hawthorn',
    ingredients: [{ name: 'Palm Wood Logs', count: 10 }, { name: 'Fabric', count: 4 }, { name: 'Padding', count: 2 }],
    effect: 'Grants +6 Comfort Rating in the Bed category.'
  },
  {
    id: 'chamomile-tea',
    name: 'Chamomile Tea',
    category: 'consumable',
    survivorId: 'farmer',
    stationRequired: 'Farmer Fireplace',
    ingredients: [{ name: 'Chamomile', count: 1 }, { name: 'Water', count: 1 }],
    effect: 'Grants +4 Health Regeneration & +2 Stamina Regeneration for 25 minutes.'
  },
  {
    id: 'tanning-leather',
    name: 'Leather (Batch)',
    category: 'utility',
    survivorId: 'hunter',
    stationRequired: 'Tanning Station',
    ingredients: [{ name: 'Dried Fur', count: 20 }, { name: 'Tannin', count: 3 }, { name: 'Salt', count: 5 }],
    effect: 'Produces Leather needed for Extraordinary Glider, Ranger armor, and larger backpacks.'
  },
  {
    id: 'ectoplasm-press-soup',
    name: 'Ectoplasm Soup',
    category: 'consumable',
    survivorId: 'collector',
    stationRequired: 'Ectoplasm Press / Alden Crowley',
    ingredients: [{ name: 'Ectoplasm', count: 1 }, { name: 'Water', count: 1 }, { name: 'Bone', count: 2 }],
    effect: 'Special Hollow Halls buff food granting extra damage against Hollow skeletal enemies.'
  },
  {
    id: 'hand-drum-lute',
    name: 'Lute / Hand Drum',
    category: 'utility',
    survivorId: 'bard',
    stationRequired: 'Valory (The Bard)',
    ingredients: [{ name: 'Wood Logs / Planks', count: 4 }, { name: 'String', count: 4 }, { name: 'Leather', count: 2 }],
    effect: 'Playable instrument that grants a temporary Comfort bonus to nearby players.'
  }
];

export const EnshroudedSurvivorRecipeFinder: React.FC = () => {
  const [selectedSurvivor, setSelectedSurvivor] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activeNpc = SURVIVORS.find((s) => s.id === selectedSurvivor) || null;

  const filteredRecipes = useMemo(() => {
    return RECIPES.filter((item) => {
      const matchesSurvivor = selectedSurvivor === 'all' || item.survivorId === selectedSurvivor;
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.effect.toLowerCase().includes(q) ||
        item.stationRequired.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.name.toLowerCase().includes(q));

      return matchesSurvivor && matchesCategory && matchesSearch;
    });
  }, [selectedSurvivor, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white uppercase tracking-tight">
              Survivor NPC Unlock &amp; Recipe Finder
            </h2>
            <p className="text-xs text-slate-400">
              All 7 Core Craftspeople (Blacksmith, Alchemist, Carpenter, Farmer, Hunter, Collector, and Bard), their Vault locations, stations, and recipes.
            </p>
          </div>
        </div>
      </div>

      {/* 7 Core Craftspeople Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SURVIVORS.map((npc) => {
          const isSelected = selectedSurvivor === npc.id;
          return (
            <button
              key={npc.id}
              type="button"
              onClick={() => setSelectedSurvivor(isSelected ? 'all' : npc.id)}
              className={`p-3.5 rounded-xl border text-left transition ${
                isSelected
                  ? 'bg-amber-950/80 border-amber-500 text-white shadow-lg shadow-amber-950/20'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-xs font-bold text-white">{npc.name}</span>
                <span className="text-[10px] font-mono text-purple-300">Flame Lv {npc.flameLevelReq}+</span>
              </div>
              <div className="text-[11px] text-amber-400 font-semibold mb-1.5">{npc.title}</div>
              <div className="text-[10px] text-slate-400 leading-relaxed">{npc.description}</div>
            </button>
          );
        })}
      </div>

      {/* Selected NPC Unlock Location & Workstations */}
      {activeNpc && (
        <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 text-xs space-y-2">
          <div className="flex items-start gap-2 text-slate-200">
            <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white">{activeNpc.name} ({activeNpc.title})</strong> — Rescue Location:{' '}
              <span className="text-amber-300">{activeNpc.vaultLocation}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {activeNpc.stationsUnlocked.map((st) => (
              <span key={st} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-300 font-mono text-[11px]">
                {st}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 border border-slate-800 rounded-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recipe, station, or ingredient..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'armor', label: 'Armor' },
            { id: 'consumable', label: 'Potions & Food' },
            { id: 'utility', label: 'Stations, Bars & Utility' }
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 border-amber-400 text-slate-950 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recipes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRecipes.map((recipe) => {
          const npc = SURVIVORS.find((s) => s.id === recipe.survivorId);
          return (
            <div
              key={recipe.id}
              className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    {recipe.name}
                    <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                      {recipe.category}
                    </span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Craftsperson: <strong className="text-emerald-400">{npc?.name}</strong> ({recipe.stationRequired})
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                {recipe.effect}
              </p>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
                  Ingredients:
                </span>
                <div className="flex flex-wrap gap-2">
                  {recipe.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800/80 text-xs font-mono text-slate-300"
                    >
                      {ing.name}: <strong className="text-amber-400">x{ing.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Note */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          Highlights curated recipes across all 7 main Craftspeople (plus non-craftsperson Townsfolk Assistants unlock extra base comfort &amp; ambient life). Exact quest prerequisites and item yields can shift slightly across major biome updates.
        </span>
      </div>
    </div>
  );
};

export default EnshroudedSurvivorRecipeFinder;
