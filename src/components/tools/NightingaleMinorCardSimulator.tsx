import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Zap,
  CloudRain,
  Sun,
  TrendingUp,
  TrendingDown,
  Info,
  ArrowLeftRight
} from 'lucide-react';

interface MinorCard {
  id: string;
  name: string;
  category: 'Harvesting' | 'Combat' | 'Mobility' | 'Environment' | 'Crafting';
  craftSpec: string;
  description: string;
  buffs: string[];
  debuffs: string[];
  weatherEffect: string;
  lightingState: string;
}

const MINOR_CARDS: MinorCard[] = [
  {
    id: 'settler',
    name: 'Settler',
    category: 'Crafting',
    craftSpec: 'Paper + Ink + Essence Dust (Enchanter’s Focus)',
    description: 'Favors estate builders and farmers by boosting refined building outputs and crop growth.',
    buffs: ['Increased refined building material & crop yields', 'Higher structural fortitude / building durability'],
    debuffs: ['Reduced stamina recovery rate'],
    weatherEffect: 'Mild Estate Weather',
    lightingState: 'Natural Daylight Cycle'
  },
  {
    id: 'feast',
    name: 'Feast',
    category: 'Mobility',
    craftSpec: 'Paper + Ink + Essence Dust (Enchanter’s Focus)',
    description: 'Sustains Realmwalkers on long expeditions by extending food buffs and natural healing.',
    buffs: ['Extended meal & food buff duration', 'Slower hunger drain & faster health regeneration'],
    debuffs: ['None (utility sustain card)'],
    weatherEffect: 'Clear Temperate Sky',
    lightingState: 'Warm Golden Cycle'
  },
  {
    id: 'industry',
    name: 'Industry',
    category: 'Crafting',
    craftSpec: 'Coated Paper + Vibrant Ink + Gunpowder',
    description: 'Accelerates base refining workflows and ammunition production at workbenches.',
    buffs: ['Higher crafted ammunition & ingot yields', 'Reduced crafting & refinement station time'],
    debuffs: ['Higher heat/industrial focus around base stations'],
    weatherEffect: 'Crisp Dry Air',
    lightingState: 'Natural Daylight Cycle'
  },
  {
    id: 'quarry',
    name: 'Quarry',
    category: 'Harvesting',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Specializes the realm for mining stone, ore nodes, and masonry processing.',
    buffs: ['Increased stone & ore harvest yield', 'Higher quality stone crafts & faster stone refining'],
    debuffs: ['Reduced effectiveness for non-stone materials'],
    weatherEffect: 'Dry Clear Breeze',
    lightingState: 'Bright Daylight Cycle'
  },
  {
    id: 'lumber',
    name: 'Lumber Mill',
    category: 'Harvesting',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Optimizes logging runs, Saw Table outputs, and wood-heavy construction.',
    buffs: ['Increased wood harvest yield', 'Improved wood item stats & faster timber refining'],
    debuffs: ['Reduced effectiveness for non-wood materials'],
    weatherEffect: 'Light Forest Wind',
    lightingState: 'Natural Daylight Cycle'
  },
  {
    id: 'alchemist',
    name: 'Alchemist / Apothecary',
    category: 'Crafting',
    craftSpec: 'Foil Paper + Lustrous Ink + Diamond (Ascended Trader)',
    description: 'Empowers alchemy stations, Essence loot luck, and Magick-focused gear crafting.',
    buffs: ['Increased potion crafting yield', 'Higher Essence drop chance & crafted Magick Power'],
    debuffs: ['High-tier ink & Diamond crafting investment'],
    weatherEffect: 'Shimmering Fae Mist',
    lightingState: 'Arcane Twilight'
  },
  {
    id: 'warlord',
    name: 'Warlord',
    category: 'Crafting',
    craftSpec: 'Coated Paper + Vibrant Ink',
    description: 'Forces crafting stations to count as fully augmented regardless of room placement.',
    buffs: ['All crafting benches count as augmented', 'Improved durability on crafted gear'],
    debuffs: ['Requires Provisioner-tier Coated Paper & Vibrant Ink'],
    weatherEffect: 'Clear Sky',
    lightingState: 'Standard Realm Cycle'
  },
  {
    id: 'blood-moon',
    name: 'Blood Moon',
    category: 'Combat',
    craftSpec: 'Paper / Coated Paper + Ink + Essence',
    description: 'High-risk farming modifier that amplifies rare loot chances under a crimson sky.',
    buffs: ['Increased rare item drop chance from defeated enemies'],
    debuffs: ['Decreased maximum health', 'Reduced health regeneration rate'],
    weatherEffect: 'Crimson Sky Haze',
    lightingState: 'Blood Red Moonlight'
  },
  {
    id: 'dragons-hoard',
    name: "Dragon's Hoard",
    category: 'Combat',
    craftSpec: 'Paper / Coated Paper + Ink + Essence',
    description: 'Enriches Fae Chests and gem drops across the realm at the cost of personal defense.',
    buffs: ['More items inside Fae Chests', 'Higher chance to discover rare gems'],
    debuffs: ['Lowered damage resistance'],
    weatherEffect: 'Still Atmospheric Glow',
    lightingState: 'Amber Dusk'
  },
  {
    id: 'duelist',
    name: 'Duelist',
    category: 'Combat',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Turns every fight into a fast glass-cannon exchange where all damage scales upward.',
    buffs: ['Increased player damage dealt'],
    debuffs: ['Increased incoming damage taken'],
    weatherEffect: 'Tense Clear Winds',
    lightingState: 'Crisp Daylight'
  },
  {
    id: 'trickster',
    name: 'Trickster',
    category: 'Mobility',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Warps physics and resource tables: huge leaps and strength, plus chaotic swapped drops.',
    buffs: ['High jump boost, injury resistance & enemy stagger', 'Increased physical strength'],
    debuffs: ['Reduced damage dealt', 'Anomalous harvest drops (e.g. meat from trees, ore from wildlife)'],
    weatherEffect: 'Fae Refraction Shimmer',
    lightingState: 'Iridescent Twilight'
  },
  {
    id: 'thinned-veil',
    name: 'Thinned Veil',
    category: 'Mobility',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Lightens gravity and bolsters traversal across large wild realms.',
    buffs: ['Faster movement speed & high safe leaps', 'More efficient stamina consumption'],
    debuffs: ['Low-gravity traversal timing adjustment'],
    weatherEffect: 'Ethereal Wind',
    lightingState: 'Pale Twilight'
  },
  {
    id: 'tempest',
    name: 'Tempest',
    category: 'Environment',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Summons perpetual storms and rain across the realm while empowering Magick.',
    buffs: ['Increased Magick potency', 'Perpetual storm weather for weather-specific tasks'],
    debuffs: ['Constant rain, wetness & reduced visibility'],
    weatherEffect: 'Perpetual Rain & Lightning Storm',
    lightingState: 'Overcast Storm'
  },
  {
    id: 'amphibious',
    name: 'Amphibious',
    category: 'Mobility',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Tailored for flooded Swamp biomes and deep-water traversal.',
    buffs: ['Faster swimming speed & water stamina recovery', 'Improved disease resistance'],
    debuffs: ['Situational outside wet/swamp terrain'],
    weatherEffect: 'Humid Coastal Mist',
    lightingState: 'Soft Overcast'
  },
  {
    id: 'angler',
    name: 'Angler',
    category: 'Harvesting',
    craftSpec: 'Paper + Ink + Essence Dust (Abeyance unlock)',
    description: 'Boosts fishing proficiency and hides you from nearby threats while fishing.',
    buffs: ['Higher fishing skill & catch yield', 'Reduced enemy aggro while fishing'],
    debuffs: ['Focused purely on aquatic gathering'],
    weatherEffect: 'Calm Lakeside Breeze',
    lightingState: 'Morning Mist'
  },
  {
    id: 'bulwarks-workshop',
    name: "Bulwark's Workshop",
    category: 'Crafting',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Forges sturdy defensive tools with higher block capability and durability.',
    buffs: ['Higher durability & block efficiency on crafted tools'],
    debuffs: ['Higher stamina consumption'],
    weatherEffect: 'Clear Workshop Air',
    lightingState: 'Standard Daylight Cycle'
  },
  {
    id: 'combatants-workshop',
    name: "Combatant's Workshop",
    category: 'Crafting',
    craftSpec: 'Paper + Ink + Essence Dust',
    description: 'Focuses freshly crafted tools and weapons toward raw combat damage.',
    buffs: ['Higher raw damage on crafted weapons & tools'],
    debuffs: ['Lower resource gathering yield'],
    weatherEffect: 'Clear Air',
    lightingState: 'Standard Daylight Cycle'
  },
  {
    id: 'cleansing',
    name: 'Cleansing',
    category: 'Environment',
    craftSpec: '1x Paper + 1x Ink + 10x Essence Dust',
    description: 'Resets the Realmic Transmuter by wiping every active Minor Card modifier from the realm.',
    buffs: ['Clears all active Minor Card buffs & debuffs'],
    debuffs: ['Consumes 1x Cleansing Card at the Realmic Transmuter'],
    weatherEffect: 'Default Biome Weather',
    lightingState: 'Default Biome Lighting'
  }
];

export default function NightingaleMinorCardSimulator() {
  const [selectedCard1Id, setSelectedCard1Id] = useState<string>('settler');
  const [compareCardId, setCompareCardId] = useState<string>('blood-moon');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const card1 = useMemo(
    () => MINOR_CARDS.find((c) => c.id === selectedCard1Id) || MINOR_CARDS[0],
    [selectedCard1Id]
  );

  const compareCard = useMemo(
    () => MINOR_CARDS.find((c) => c.id === compareCardId),
    [compareCardId]
  );

  const filteredCards = useMemo(() => {
    if (categoryFilter === 'all') return MINOR_CARDS;
    return MINOR_CARDS.filter((c) => c.category === categoryFilter);
  }, [categoryFilter]);

  return (
    <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 text-slate-100 shadow-xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Sparkles className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Minor Card & Realmic Transmuter Reference
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Compare verified Nightingale Minor Cards, environmental effects, crafting ingredients, and buffs/trade-offs before activating a Realmic Transmuter.
            </p>
          </div>
        </div>
      </div>

      {/* Realms Rebuilt Overwrite Rule Banner */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Single-Slot Rule:</strong> A Realmic Transmuter holds <strong>one active Minor Card at a time</strong>—playing a new card overwrites the previous modifier (use a <strong>Cleansing Card</strong> to clear it). Standard vs. <strong>Eminent</strong> card variants scale modifier magnitudes further.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs border-y border-slate-800/50 py-3">
        <span className="text-slate-500 font-medium uppercase tracking-wider text-[10px]">Filter by Category:</span>
        {['all', 'Crafting', 'Harvesting', 'Combat', 'Mobility', 'Environment'].map((cat, idx, arr) => (
          <React.Fragment key={cat}>
            <button
              onClick={() => setCategoryFilter(cat)}
              className={`transition-all hover:text-emerald-400 ${
                categoryFilter === cat
                  ? 'text-emerald-400 font-bold underline underline-offset-4'
                  : 'text-slate-400 font-medium'
              }`}
            >
              {cat === 'all' ? 'All Cards' : cat}
            </button>
            {idx < arr.length - 1 && <span className="text-slate-800">|</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Active Slot & Side-by-Side Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card Slot 1 (Active in Transmuter) */}
        <div className="bg-slate-950/60 border border-emerald-500/30 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Active Transmuter Card
            </h3>
            <span className="text-xs text-slate-400">1 Active Slot per Realm</span>
          </div>

          <select
            value={selectedCard1Id}
            onChange={(e) => setSelectedCard1Id(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-emerald-500"
          >
            {filteredCards.map((c) => (
              <option key={c.id} value={c.id}>
                [{c.category}] {c.name}
              </option>
            ))}
          </select>

          <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-3 text-xs">
            <p className="text-slate-300">{card1.description}</p>
            <div className="text-[11px] text-cyan-300 bg-slate-950/70 px-2.5 py-1.5 rounded border border-slate-800">
              Recipe: {card1.craftSpec}
            </div>
            <div>
              <span className="text-emerald-400 font-semibold block mb-1">Active Buffs:</span>
              <ul className="space-y-1">
                {card1.buffs.map((b, i) => (
                  <li key={i} className="text-emerald-300 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {b}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="text-rose-400 font-semibold block mb-1">Trade-Offs / Debuffs:</span>
              <ul className="space-y-1">
                {card1.debuffs.map((d, i) => (
                  <li key={i} className="text-rose-300 flex items-center gap-1.5">
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" /> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Comparison Card (Does NOT stack) */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-cyan-400" /> Compare Alternative Card
            </h3>
            <span className="text-xs text-slate-400">Overwrites Active Card if Played</span>
          </div>

          <select
            value={compareCardId}
            onChange={(e) => setCompareCardId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-emerald-500"
          >
            <option value="none">-- Select a Card to Compare --</option>
            {MINOR_CARDS.filter((c) => c.id !== selectedCard1Id).map((c) => (
              <option key={c.id} value={c.id}>
                [{c.category}] {c.name}
              </option>
            ))}
          </select>

          {compareCard ? (
            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-3 text-xs">
              <p className="text-slate-300">{compareCard.description}</p>
              <div className="text-[11px] text-cyan-300 bg-slate-950/70 px-2.5 py-1.5 rounded border border-slate-800">
                Recipe: {compareCard.craftSpec}
              </div>
              <div>
                <span className="text-emerald-400 font-semibold block mb-1">Active Buffs:</span>
                <ul className="space-y-1">
                  {compareCard.buffs.map((b, i) => (
                    <li key={i} className="text-emerald-300 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="text-rose-400 font-semibold block mb-1">Trade-Offs / Debuffs:</span>
                <ul className="space-y-1">
                  {compareCard.debuffs.map((d, i) => (
                    <li key={i} className="text-rose-300 flex items-center gap-1.5">
                      <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 p-4 rounded-lg border border-dashed border-slate-800 text-xs text-slate-500 text-center py-8">
              Choose a second Minor Card above to compare its effects against {card1.name}.
            </div>
          )}
        </div>
      </div>

      {/* Environmental Lighting & Weather Banner */}
      <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-emerald-500/20 pb-3">
          <Sparkles className="w-5 h-5 text-emerald-400" /> Active Realm Atmosphere ({card1.name})
        </h3>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-center space-x-3">
            <CloudRain className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <span className="text-slate-400 block">Transmuted Weather Effect:</span>
              <span className="text-white font-semibold">{card1.weatherEffect}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Sun className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="text-slate-400 block">Atmospheric Lighting State:</span>
              <span className="text-white font-semibold">{card1.lightingState}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
