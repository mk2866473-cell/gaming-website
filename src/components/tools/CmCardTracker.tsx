/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { BookOpen, Search, Check, Info } from 'lucide-react';

interface CardSetDefinition {
  id: string;
  order: number;
  name: string;
  cards: string[];
  notableRares?: string;
}

// Helper for sets where only set name + verified notable rare cards are confirmed rather than all 9 names
function buildSetCards(verifiedNamed: string[]): string[] {
  const result = [...verifiedNamed];
  let idx = result.length + 1;
  while (result.length < 9) {
    result.push(`Card Slot #${idx}`);
    idx++;
  }
  return result.slice(0, 9);
}

// All 62 permanent Coin Master card collections (9 cards each = 558 permanent cards)
const COIN_MASTER_SETS: CardSetDefinition[] = [
  { id: 'pets', order: 1, name: 'Pets', cards: ['Alpaca', 'Mighty Bull', 'Puddy Cat', 'Holy Cow', 'Fluffy Panda', 'Kitty Tiger', 'Deer', 'Best Friends', 'Funky Penguin'] },
  { id: 'statues', order: 2, name: 'Statues', cards: ['Sultan', 'Caveman Joe', 'Golden Emperor', 'Troy', 'Kangaroo', 'Walrus King', 'Neptune', 'Funky Totem', 'Water Girl'] },
  { id: 'beasts', order: 3, name: 'Beasts', cards: ['Reef Guardian', 'Emu', 'Snoozy Camel', 'Mighty Eagle', 'MC Buffalo', 'Ocean King', 'Asian Elephant', 'El Tiger', 'Mighty Lion'] },
  { id: 'items', order: 4, name: 'Items', cards: ['Treasure Map', 'Book of Spells', 'Space Quest', 'Lucky Strike', 'Magical Lamp', 'White Pearl', 'Pinata', 'Tomahawk', 'Last Chest'] },
  { id: 'creatures', order: 5, name: 'Creatures', cards: ['Coin Gatherer', 'Blue Beak', 'Dino', 'Moon Crawler', 'Greedy Dragon', 'Ghost Dog', 'Lady Truffle', 'Chinese Dragon', 'Fire Bird'] },
  { id: 'sweets', order: 6, name: 'Sweets', cards: ['Chocolate Truffle', 'Sugar Rush', 'Cupcake', 'Doughnut', 'Gummy Bear', 'Ice Cream', 'Lemon Pie', 'Chocolate Bar', 'Coin Master'] },
  { id: 'bling-bling', order: 7, name: 'Bling Bling', cards: buildSetCards(['Black Gold', 'Luxury Yacht', 'Starlet', 'Butler', 'Russian Diamond', 'Nick the Greek', 'Merchant', 'Steampunk']) },
  { id: 'vikings', order: 8, name: 'Vikings', cards: ['Warrior', 'Fenrir', 'Viking Horn', 'Viking Queen', 'Golden Helmet', 'Thor', 'Olaf', 'Viking Gold', 'Viking Heart'] },
  { id: 'halloween', order: 9, name: 'Halloween', cards: ['Trick or Treat', 'Haunted House', 'El Mariachi', 'Guard Dog', 'El Diablo', 'Catrina', 'Holy Grave', 'Jack o Lantern', 'Throne of Thorns'] },
  { id: 'japan', order: 10, name: 'Japan', cards: buildSetCards(['Geishabot', 'War Machine', 'Sky Racer', 'Robocat', 'Master Shop']) },
  { id: 'plants', order: 11, name: 'Plants', cards: ['Tulips', 'Alien Plant', 'Desert Flower', 'Magic Tree', 'Lotus', 'Marshmallow', 'Oasis', 'Olive Tree', 'Jurassic Plant'] },
  { id: 'oz', order: 12, name: 'Oz', cards: buildSetCards([]) },
  { id: 'africa', order: 13, name: 'Africa', cards: buildSetCards([]) },
  { id: 'alice', order: 14, name: 'Alice', cards: ['Dodo', 'Cheshire Cat', 'Flamingo', 'Frog Servant', 'Rabbit House', "Queen's Guard", 'Caterpillar', 'White Rabbit', 'Red Queen'] },
  { id: 'legends', order: 15, name: 'Legends', cards: buildSetCards(['Jungle Jane']) },
  { id: 'ice-queen', order: 16, name: 'Ice Queen', cards: buildSetCards(['Blizz']) },
  { id: 'heroes', order: 17, name: 'Heroes', cards: buildSetCards(['Dante the Devout']) },
  { id: 'christmas', order: 18, name: 'Christmas', cards: buildSetCards(['Santa']) },
  { id: 'sand-land', order: 19, name: 'Sand Land', cards: buildSetCards(['Martian Lettuce']) },
  { id: 'egypt', order: 20, name: 'Egypt', cards: buildSetCards([]) },
  { id: 'gnomes', order: 21, name: 'Gnomes', cards: buildSetCards([]) },
  { id: 'robin-hood', order: 22, name: 'Robin Hood', cards: buildSetCards(['Archery Camp']) },
  { id: 'china', order: 23, name: 'China', cards: buildSetCards(['Farmer Feng']) },
  { id: 'mongolia', order: 24, name: 'Mongolia', cards: buildSetCards(['Kettle', 'Calm Charlie']) },
  { id: 'scotland', order: 25, name: 'Scotland', cards: buildSetCards(['Nessie']) },
  { id: 'spain', order: 26, name: 'Spain', cards: buildSetCards(['Torero', 'Don Quixote', 'Nosy Nicolás', 'Sweet Sara', 'Paella']) },
  { id: 'tribe', order: 27, name: 'Tribe', cards: buildSetCards(['Aztec Princess']) },
  { id: 'dinos', order: 28, name: 'Dinos', cards: ['Bossy Ross', 'Slow Abbot', 'Baby Triss', 'Gentle Delphi', 'Tall Tim', 'Gleeful Glenn', 'Ben the Bully', 'Rex', 'Mellow Matt'] },
  { id: 'mythical', order: 29, name: 'Mythical', cards: buildSetCards(['Satyr']) },
  { id: 'beanstalks', order: 30, name: 'Beanstalks', cards: buildSetCards(['Mythical Tune']) },
  { id: 'baba-yaga', order: 31, name: 'Baba Yaga', cards: buildSetCards(['Creaky Crow']) },
  { id: 'ocean', order: 32, name: 'Ocean', cards: buildSetCards(['Amphibious Abe']) },
  { id: 'witches', order: 33, name: 'Witches', cards: buildSetCards([]) },
  { id: 'circus', order: 34, name: 'Circus', cards: buildSetCards(['Armstrong', 'Fearsome Farini', 'Juggling Jumbo', 'Fire Ring']) },
  { id: 'goblins', order: 35, name: 'Goblins', cards: buildSetCards(['Barrel Tank', 'Brash Boris', 'Proud Pavel', 'Little Lenya', 'Cavern Keep']) },
  { id: 'space', order: 36, name: 'Space', cards: buildSetCards(['Andromeda']) },
  { id: 'space-travel', order: 37, name: 'Space Travel', cards: buildSetCards(['Crusader', 'Cosmic Carl', 'Captain Nash', 'Model Z', 'Buzz', 'Robb-E']) },
  { id: 'haunted-house', order: 38, name: 'Haunted House', cards: buildSetCards(['The Beast', 'Jolly Jasper', 'Spooky Simon', 'Haunted Harriet']) },
  { id: 'warriors', order: 39, name: 'Warriors', cards: buildSetCards(['Top Knut', 'Knight Guard', 'Pig Knight']) },
  { id: 'toys', order: 40, name: 'Toys', cards: buildSetCards(['Hobby Horse', 'Portly Pete']) },
  { id: 'sherlock', order: 41, name: 'Sherlock', cards: buildSetCards(['Smoking Pipe', 'Evidence', 'Detective', 'Watson']) },
  { id: 'steampunk', order: 42, name: 'Steampunk', cards: buildSetCards(['Dr. Ashtear', 'Machine Heart', 'Stabilizer Core']) },
  { id: 'pet-salon', order: 43, name: 'Pet Salon', cards: buildSetCards(['Catness', 'Berly', 'Punky']) },
  { id: 'route-66', order: 44, name: 'Route 66', cards: buildSetCards(['Route 66', 'Hotrod', 'Bar Hopper']) },
  { id: 'knights', order: 45, name: 'Knights', cards: buildSetCards(['Camelot Tent', 'Lucky Lance', 'Scotty Squire']) },
  { id: 'artist', order: 46, name: 'Artist', cards: buildSetCards(['Pop Art Poppa', 'Painters Palette']) },
  { id: 'swiss', order: 47, name: 'Swiss', cards: buildSetCards(['Fondue']) },
  { id: 'supervillains', order: 48, name: 'Supervillains', cards: buildSetCards(['Dr. Wicked', 'Mastermind', 'Skull Island']) },
  { id: 'forest', order: 49, name: 'Forest', cards: buildSetCards(['Elder Elk']) },
  { id: 'hot-rides', order: 50, name: 'Hot Rides', cards: buildSetCards([]) },
  { id: 'venice', order: 51, name: 'Venice', cards: buildSetCards([]) },
  { id: 'olympics', order: 52, name: 'Olympics', cards: buildSetCards(['First Prize', 'Golden Trophy']) },
  { id: 'farm', order: 53, name: 'Farm', cards: buildSetCards(['Blissful Barn']) },
  { id: 'wild-west', order: 54, name: 'Wild West', cards: buildSetCards([]) },
  { id: 'jungle', order: 55, name: 'Jungle', cards: buildSetCards([]) },
  { id: 'soccer', order: 56, name: 'Soccer', cards: buildSetCards([]) },
  { id: 'cyberpunk', order: 57, name: 'Cyberpunk', cards: buildSetCards([]) },
  { id: 'elves', order: 58, name: 'Elves', cards: buildSetCards([]) },
  { id: 'pirates', order: 59, name: 'Pirates', cards: buildSetCards([]) },
  { id: 'mexico', order: 60, name: 'Mexico', cards: buildSetCards([]) },
  { id: 'arctic', order: 61, name: 'Arctic', cards: buildSetCards([]) },
  { id: 'musketeers', order: 62, name: 'Musketeers', cards: buildSetCards([]) }
];

export default function CmCardTracker() {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'incomplete' | 'completed'>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const [ownedCards, setOwnedCards] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('cm-owned-cards-v2');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cm-owned-cards-v2', JSON.stringify(ownedCards));
    } catch {
      // Ignore storage quota errors
    }
  }, [ownedCards]);

  const toggleCard = (setId: string, cardIdx: number) => {
    const key = `${setId}:${cardIdx}`;
    setOwnedCards((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getOwnedCount = (set: CardSetDefinition) =>
    set.cards.filter((_, idx) => ownedCards[`${set.id}:${idx}`]).length;

  const overallStats = useMemo(() => {
    let totalOwned = 0;
    let completedSets = 0;
    COIN_MASTER_SETS.forEach((set) => {
      const c = set.cards.filter((_, idx) => ownedCards[`${set.id}:${idx}`]).length;
      totalOwned += c;
      if (c === set.cards.length) completedSets += 1;
    });
    return {
      totalOwned,
      totalCards: COIN_MASTER_SETS.length * 9,
      completedSets,
      totalSets: COIN_MASTER_SETS.length
    };
  }, [ownedCards]);

  const filteredSets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COIN_MASTER_SETS.filter((set) => {
      const owned = getOwnedCount(set);
      if (filterMode === 'completed' && owned < 9) return false;
      if (filterMode === 'incomplete' && owned === 9) return false;
      if (!q) return true;
      return (
        set.name.toLowerCase().includes(q) ||
        set.cards.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [search, filterMode, ownedCards]);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-zinc-900 border border-amber-500/30 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Card Set Tracker (62 Sets)</h2>
              <p className="text-xs text-zinc-400">
                Track all {COIN_MASTER_SETS.length} permanent card collections ({overallStats.totalCards} card slots total). Progress saves locally.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 px-4 py-2.5 rounded-xl border border-zinc-800 text-xs font-mono">
            <div>
              <span className="text-zinc-500 block text-[10px]">CARDS OWNED</span>
              <span className="text-amber-400 font-bold text-sm">
                {overallStats.totalOwned} / {overallStats.totalCards}
              </span>
            </div>
            <div className="w-px h-7 bg-zinc-800" />
            <div>
              <span className="text-zinc-500 block text-[10px]">SETS DONE</span>
              <span className="text-emerald-400 font-bold text-sm">
                {overallStats.completedSets} / {overallStats.totalSets}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Honest Info Banner */}
      <div className="flex items-start gap-3 p-3.5 rounded-xl border border-blue-500/20 bg-blue-950/10 text-[11px] text-blue-200/85">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Classic sets list their full 9 verified card names, while newer or higher-village collections highlight confirmed rare cards alongside numbered card slots (9 cards per set). Spin completion rewards scale dynamically with village tier and Set Blast events—check your in-game album for live spin payouts.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search any of the 62 sets or rare card names..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#090d16] border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition-colors shadow-inner"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#090d16] p-1 rounded-xl border border-zinc-800">
          {([
            { id: 'all', label: `All (${COIN_MASTER_SETS.length})` },
            { id: 'incomplete', label: 'Incomplete' },
            { id: 'completed', label: 'Completed' }
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterMode === tab.id
                  ? 'bg-amber-500 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-bold text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 transition-all"
          >
            <span>Reset All</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setOwnedCards({});
                setConfirmReset(false);
              }}
              className="px-3 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all"
            >
              Confirm Clear
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2.5 bg-zinc-800 text-zinc-300 rounded-xl text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSets.map((set) => {
          const ownedCount = getOwnedCount(set);
          const progress = Math.round((ownedCount / 9) * 100);
          const isComplete = ownedCount === 9;
          return (
            <div
              key={set.id}
              className={`bg-[#090d16] border rounded-xl p-4 space-y-3 transition-all group ${
                isComplete ? 'border-emerald-500/40' : 'border-zinc-800 hover:border-amber-500/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-white group-hover:text-amber-400 transition-colors truncate">
                    #{set.order} · {set.name}
                  </h3>
                  <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                    {ownedCount} / 9 Cards Collected
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-xs font-black font-mono ${isComplete ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {progress}%
                  </div>
                  <div className="w-16 bg-zinc-900 h-1 rounded-full mt-1 overflow-hidden border border-zinc-800">
                    <div
                      className={`h-full transition-all duration-300 ${isComplete ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {set.cards.map((card, idx) => {
                  const isOwned = !!ownedCards[`${set.id}:${idx}`];
                  return (
                    <button
                      key={`${set.id}-${idx}`}
                      onClick={() => toggleCard(set.id, idx)}
                      title={card}
                      className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-all ${
                        isOwned
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <div
                        className={`w-3.5 h-3.5 border flex items-center justify-center transition-colors ${
                          isOwned ? 'bg-emerald-500 border-emerald-500' : 'bg-zinc-900 border-zinc-700'
                        }`}
                      >
                        {isOwned && <Check className="w-2.5 h-2.5 text-black stroke-[4]" />}
                      </div>
                      <span className="text-[9px] font-semibold truncate w-full text-center">{card}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
