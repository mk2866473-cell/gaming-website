/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Users, Shield, Zap, Sparkles, Trash2, Award, Info, RefreshCw, Layers } from 'lucide-react';

interface CookieData {
  id: string;
  name: string;
  rarity: 'Beast' | 'Ancient' | 'Legendary' | 'Super Epic' | 'Epic' | 'Special';
  position: 'Front' | 'Middle' | 'Rear';
  classType: 'Charge' | 'Defense' | 'Ambush' | 'Magic' | 'Ranged' | 'Bomber' | 'Support' | 'Healing';
  basePower: number;
  baseAtk: number;
  baseHp: number;
  skillName: string;
  skillCdSec: number;
  description: string;
}

const COOKIE_DATABASE: CookieData[] = [
  // Front
  { id: 'dark_cacao_awakened', name: 'Dark Cacao Cookie (Dragon City Awakened)', rarity: 'Ancient', position: 'Front', classType: 'Charge', basePower: 112000, baseAtk: 32000, baseHp: 215000, skillName: 'Dragon-Sundering Cleave', skillCdSec: 13, description: 'Awakened form dealing enormous lightning slash damage, injury stacks, and dispelling shields.' },
  { id: 'burning_spice', name: 'Burning Spice Cookie', rarity: 'Beast', position: 'Front', classType: 'Charge', basePower: 118000, baseAtk: 34500, baseHp: 228000, skillName: 'Wrath of Destruction', skillCdSec: 14, description: 'Beast of Destruction: unleashes fiery explosions, inflicts Burn and destroys enemy barriers.' },
  { id: 'elder_fae', name: 'Elder Faerie Cookie', rarity: 'Super Epic', position: 'Front', classType: 'Defense', basePower: 86000, baseAtk: 16500, baseHp: 195000, skillName: 'Guardian Banner', skillCdSec: 14, description: 'Taunts enemies and grants Prism Shield absorbing damage equal to Max HP.' },
  { id: 'financier', name: 'Financier Cookie', rarity: 'Epic', position: 'Front', classType: 'Defense', basePower: 82000, baseAtk: 14200, baseHp: 188000, skillName: 'Paladin’s Protection (Magic Candy)', skillCdSec: 13, description: 'Shields and heals highest ATK ally, granting Light DMG boost and CRIT RES.' },
  { id: 'rebel', name: 'Rebel Cookie', rarity: 'Epic', position: 'Front', classType: 'Ambush', basePower: 84000, baseAtk: 24200, baseHp: 152000, skillName: 'Shadow Clone Decoy', skillCdSec: 12, description: 'Shreds enemy DEF% by up to 35% and distracts foes with shadow decoy clones.' },
  { id: 'hollyberry', name: 'Hollyberry Cookie', rarity: 'Ancient', position: 'Front', classType: 'Defense', basePower: 81000, baseAtk: 13800, baseHp: 198000, skillName: 'Oath on the Shield', skillCdSec: 15, description: 'Absorbs portion of damage suffered by all allies and delivers a stunning shield rush.' },

  // Middle
  { id: 'wind_archer', name: 'Wind Archer Cookie', rarity: 'Legendary', position: 'Middle', classType: 'Ranged', basePower: 115000, baseAtk: 38500, baseHp: 142000, skillName: 'Purifying Wind Gale', skillCdSec: 12, description: 'Shoots rapid-fire purifying arrows dealing massive piercing physical/wind damage.' },
  { id: 'white_lily', name: 'White Lily Cookie', rarity: 'Ancient', position: 'Middle', classType: 'Bomber', basePower: 108000, baseAtk: 35000, baseHp: 148000, skillName: 'Lily of Hope', skillCdSec: 13, description: 'Entangles enemies in vine brambles, pauses skill cooldowns, and heals injured teammates.' },
  { id: 'golden_cheese', name: 'Golden Cheese Cookie', rarity: 'Ancient', position: 'Middle', classType: 'Ranged', basePower: 106000, baseAtk: 36200, baseHp: 138000, skillName: 'Spear of Radiance', skillCdSec: 14, description: 'Piercing golden spears with revival tombstone passive providing a second life.' },
  { id: 'frost_queen', name: 'Frost Queen Cookie', rarity: 'Legendary', position: 'Middle', classType: 'Magic', basePower: 98000, baseAtk: 32000, baseHp: 135000, skillName: 'Freezing Wave (Crystal Jam)', skillCdSec: 15, description: 'Blizzard freezing entire enemy squad and pausing their skill cooldown timers.' },
  { id: 'creme_brulee', name: 'Crème Brûlée Cookie', rarity: 'Epic', position: 'Middle', classType: 'Ranged', basePower: 96000, baseAtk: 33500, baseHp: 126000, skillName: 'Accelerando Cadenza', skillCdSec: 11, description: 'Exponential attack speed ramping with piercing light beam single-target obliteration.' },
  { id: 'stardust', name: 'Stardust Cookie', rarity: 'Super Epic', position: 'Middle', classType: 'Ambush', basePower: 91000, baseAtk: 29500, baseHp: 139000, skillName: 'Wrath of the Stars', skillCdSec: 13, description: 'Inflicts Sign of the Stars, blocking enemy buffs and causing sleep vulnerability.' },

  // Rear
  { id: 'mystic_flour', name: 'Mystic Flour Cookie', rarity: 'Beast', position: 'Rear', classType: 'Healing', basePower: 119000, baseAtk: 22000, baseHp: 195000, skillName: 'Realm of Apathy', skillCdSec: 14, description: 'Beast of Apathy: slow-fields enemy attack speed and resets ally skill cooldown timers.' },
  { id: 'snapdragon', name: 'Snapdragon Cookie', rarity: 'Special', position: 'Rear', classType: 'Support', basePower: 82000, baseAtk: 13500, baseHp: 168000, skillName: 'Arcane Blossom', skillCdSec: 12, description: 'Safely invulnerable; grants constant party ATK, DEF, Stun Resistance, and HP Shields.' },
  { id: 'icicle_yeti', name: 'Icicle Yeti Cookie', rarity: 'Special', position: 'Rear', classType: 'Defense', basePower: 83000, baseAtk: 12800, baseHp: 182000, skillName: 'Yeti’s Warm Hug', skillCdSec: 12, description: 'Invulnerable guardian; protects lowest HP ally and boosts team Ice Damage.' },
  { id: 'pure_vanilla', name: 'Pure Vanilla Cookie', rarity: 'Ancient', position: 'Rear', classType: 'Healing', basePower: 80000, baseAtk: 14500, baseHp: 162000, skillName: 'Love & Peace', skillCdSec: 15, description: 'Massive burst team heal and thick shields scaling with target Max HP.' }
];

interface Treasure {
  id: string;
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic';
  atkBonus: number;
  cdBonus: number;
  desc: string;
}

const TREASURES: Treasure[] = [
  { id: 'watch_epic', name: 'Sleepy Jelly Watch', rarity: 'Epic', atkBonus: 9, cdBonus: 25.4, desc: 'Decreases Cooldown by 25.4% and increases team ATK by 9%.' },
  { id: 'scroll_epic', name: 'Old Pilgrim’s Scroll', rarity: 'Epic', atkBonus: 59.7, cdBonus: 0, desc: 'Increases ATK of all Cookies by up to 59.7%.' },
  { id: 'whistle', name: 'Dreamy Conductor’s Whistle', rarity: 'Epic', atkBonus: 15, cdBonus: 0, desc: 'Increases CRIT % and boosts 2 highest ATK cookies by +20% ATK.' },
  { id: 'feather', name: 'Sugar Swan’s Shining Feather', rarity: 'Epic', atkBonus: 0, cdBonus: 0, desc: 'Revives the first fallen Cookie with 100% HP and reset skill CD.' },
  { id: 'monocle', name: 'Bookseller’s Monocle', rarity: 'Epic', atkBonus: 0, cdBonus: 0, desc: 'Removes all debuffs and restores 30% HP for the entire team.' }
];

const META_PRESETS = [
  {
    name: 'Mystic Flour & Awakened Dark Cacao Arena Burst',
    desc: 'Dominant Arena meta pairing Awakened Dark Cacao injury shred with Mystic Flour Apathy reset.',
    cookies: ['dark_cacao_awakened', 'burning_spice', 'golden_cheese', 'mystic_flour', 'snapdragon'],
    treasures: ['watch_epic', 'scroll_epic', 'whistle']
  },
  {
    name: 'Wind Archer & White Lily Ranged Cleave',
    desc: 'High-speed backline assault melting tanks with Wind Archer gale arrows and White Lily entanglement.',
    cookies: ['financier', 'wind_archer', 'white_lily', 'mystic_flour', 'snapdragon'],
    treasures: ['watch_epic', 'scroll_epic', 'whistle']
  },
  {
    name: 'Crème Brûlée Boss Shredder',
    desc: 'Single-target melt comp shredding Guild Bosses and Story world encounters in seconds.',
    cookies: ['financier', 'rebel', 'creme_brulee', 'snapdragon', 'pure_vanilla'],
    treasures: ['watch_epic', 'scroll_epic', 'whistle']
  },
  {
    name: 'Frost Queen Freeze Lock',
    desc: 'Triple freeze CC engine pausing opponent cooldowns with Frost Queen and Icicle Yeti.',
    cookies: ['elder_fae', 'frost_queen', 'stardust', 'icicle_yeti', 'mystic_flour'],
    treasures: ['watch_epic', 'scroll_epic', 'monocle']
  }
];

export default function CrkTeamBuilderTool() {
  const [selectedCookies, setSelectedCookies] = useState<(CookieData | null)[]>([
    COOKIE_DATABASE[0], // Awakened Dark Cacao
    COOKIE_DATABASE[1], // Burning Spice
    COOKIE_DATABASE[6], // Wind Archer
    COOKIE_DATABASE[12], // Mystic Flour
    COOKIE_DATABASE[13]  // Snapdragon
  ]);

  const [selectedTreasures, setSelectedTreasures] = useState<(Treasure | null)[]>([
    TREASURES[0], // Sleepy Jelly Watch
    TREASURES[1], // Pilgrim's Scroll
    TREASURES[2]  // Conductor's Whistle
  ]);

  const [filterRarity, setFilterRarity] = useState<string>('All');
  const [filterPos, setFilterPos] = useState<string>('All');

  const filteredCookies = useMemo(() => {
    return COOKIE_DATABASE.filter(c => {
      if (filterRarity !== 'All' && c.rarity !== filterRarity) return false;
      if (filterPos !== 'All' && c.position !== filterPos) return false;
      return true;
    });
  }, [filterRarity, filterPos]);

  const handleSelectCookieSlot = (slotIdx: number, cookie: CookieData | null) => {
    setSelectedCookies(prev => {
      const copy = [...prev];
      copy[slotIdx] = cookie;
      return copy;
    });
  };

  const handleSelectTreasureSlot = (slotIdx: number, treasure: Treasure | null) => {
    setSelectedTreasures(prev => {
      const copy = [...prev];
      copy[slotIdx] = treasure;
      return copy;
    });
  };

  const applyPreset = (presetIndex: number) => {
    const preset = META_PRESETS[presetIndex];
    if (!preset) return;

    const newCookies = preset.cookies.map(id => COOKIE_DATABASE.find(c => c.id === id) || null);
    const newTreasures = preset.treasures.map(id => TREASURES.find(t => t.id === id) || null);

    setSelectedCookies(newCookies);
    setSelectedTreasures(newTreasures);
  };

  const teamMetrics = useMemo(() => {
    const activeCookies = selectedCookies.filter((c): c is CookieData => c !== null);
    const activeTreasures = selectedTreasures.filter((t): t is Treasure => t !== null);

    let totalBaseAtk = 0;
    let totalBaseHp = 0;
    let rawPower = 0;

    activeCookies.forEach(c => {
      totalBaseAtk += c.baseAtk;
      totalBaseHp += c.baseHp;
      rawPower += c.basePower;
    });

    const treasureAtkMultiplier = 1 + (activeTreasures.reduce((acc, t) => acc + t.atkBonus, 0) / 100);
    const totalCdBonus = activeTreasures.reduce((acc, t) => acc + t.cdBonus, 0);

    const adjustedPower = Math.round(rawPower * treasureAtkMultiplier);

    const tanks = activeCookies.filter(c => c.classType === 'Defense' || c.classType === 'Charge').length;
    const dps = activeCookies.filter(c => ['Magic', 'Ranged', 'Bomber', 'Ambush'].includes(c.classType)).length;
    const healers = activeCookies.filter(c => ['Healing', 'Support'].includes(c.classType)).length;

    let balanceRating = 'Balanced Meta Squad';
    let balanceColor = 'text-emerald-400';

    if (tanks === 0) {
      balanceRating = 'Warning: No Frontline Tank (Fragile)';
      balanceColor = 'text-rose-400';
    } else if (healers === 0) {
      balanceRating = 'Warning: No Healer / Support (Stamina Risk)';
      balanceColor = 'text-amber-400';
    } else if (dps === 0) {
      balanceRating = 'Low Burst: Lacks Primary DPS';
      balanceColor = 'text-yellow-400';
    }

    return {
      activeCount: activeCookies.length,
      adjustedPower,
      totalBaseAtk: Math.round(totalBaseAtk * treasureAtkMultiplier),
      totalBaseHp,
      totalCdBonus: totalCdBonus.toFixed(1),
      tanks,
      dps,
      healers,
      balanceRating,
      balanceColor
    };
  }, [selectedCookies, selectedTreasures]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-zinc-900 border border-amber-500/30 rounded-xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Cookie Run: Kingdom Squad Builder
            </span>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mt-1">
              <Users className="w-6 h-6 text-amber-400" />
              Cookie Run: Kingdom Team Builder & Synergy Matrix
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              Assemble 5-cookie team rosters with verified Beast, Ancient, and Legendary meta data, position balance, and treasure multipliers.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 text-right">
            <div>
              <div className="text-xs text-zinc-400">Team Combat Power</div>
              <div className="text-2xl font-black text-amber-400">
                {teamMetrics.adjustedPower.toLocaleString()}
              </div>
            </div>
            <div className="border-l border-zinc-800 pl-4">
              <div className="text-xs text-zinc-400">Roster Capacity</div>
              <div className="text-2xl font-black text-emerald-400">
                {teamMetrics.activeCount} / 5
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meta Presets Quick-Bar */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
        <div className="text-xs font-semibold text-zinc-400 mb-2 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-amber-400" />
          Load Verified Top Meta Presets:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {META_PRESETS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => applyPreset(idx)}
              className="text-left bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800 p-2.5 rounded-lg transition-colors group cursor-pointer"
            >
              <div className="text-xs font-bold text-amber-300 group-hover:text-amber-200 truncate">
                {p.name}
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                {p.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Team Composition (5 Slots) */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-400" />
            Active Team Formation (5 Cookies)
          </h3>
          <span className={`text-xs font-semibold ${teamMetrics.balanceColor}`}>
            {teamMetrics.balanceRating}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[0, 1, 2, 3, 4].map(slotIdx => {
            const cookie = selectedCookies[slotIdx];

            return (
              <div
                key={slotIdx}
                className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5 flex flex-col justify-between min-h-[170px]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                    <span className="font-mono">Slot #{slotIdx + 1}</span>
                    {cookie && (
                      <span className="text-[10px] font-bold text-amber-400 uppercase">
                        {cookie.position}
                      </span>
                    )}
                  </div>

                  {cookie ? (
                    <div>
                      <div className="text-sm font-bold text-white truncate">{cookie.name}</div>
                      <div className="text-[11px] text-amber-300 font-mono mt-0.5">
                        {cookie.rarity} • {cookie.classType}
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-2 font-mono">
                        ATK: {cookie.baseAtk.toLocaleString()} | HP: {cookie.baseHp.toLocaleString()}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-500 py-6 text-center">Empty Slot</div>
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-zinc-900 flex items-center justify-between gap-1">
                  <select
                    value={cookie?.id || ''}
                    onChange={e => {
                      const found = COOKIE_DATABASE.find(c => c.id === e.target.value) || null;
                      handleSelectCookieSlot(slotIdx, found);
                    }}
                    className="w-full bg-zinc-900 text-xs text-zinc-200 border border-zinc-800 rounded px-2 py-1 focus:border-amber-500 outline-none truncate"
                  >
                    <option value="">-- Change Cookie --</option>
                    {COOKIE_DATABASE.map(c => (
                      <option key={c.id} value={c.id}>
                        [{c.position}] {c.name} ({c.rarity})
                      </option>
                    ))}
                  </select>
                  {cookie && (
                    <button
                      onClick={() => handleSelectCookieSlot(slotIdx, null)}
                      className="p-1 text-zinc-500 hover:text-red-400 hover:bg-zinc-900 rounded"
                      title="Clear slot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Treasures Section */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          Equipped Treasures (3 Slots)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map(tSlot => {
            const treasure = selectedTreasures[tSlot];

            return (
              <div key={tSlot} className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-zinc-500 font-mono">Treasure #{tSlot + 1}</span>
                    {treasure && (
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-tight">
                        {treasure.rarity}
                      </span>
                    )}
                  </div>
                  {treasure ? (
                    <div>
                      <div className="text-sm font-bold text-white">{treasure.name}</div>
                      <p className="text-xs text-zinc-400 mt-1">{treasure.desc}</p>
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-500 py-3">No Treasure Equipped</div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-900">
                  <select
                    value={treasure?.id || ''}
                    onChange={e => {
                      const found = TREASURES.find(t => t.id === e.target.value) || null;
                      handleSelectTreasureSlot(tSlot, found);
                    }}
                    className="w-full bg-zinc-900 text-xs text-zinc-200 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-amber-500 outline-none"
                  >
                    <option value="">-- Select Treasure --</option>
                    {TREASURES.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.rarity})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filterable Cookie Explorer Database */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            Available Cookies Library ({filteredCookies.length})
          </h3>

          <div className="flex items-center gap-2">
            <select
              value={filterRarity}
              onChange={e => setFilterRarity(e.target.value)}
              className="bg-zinc-950 text-xs text-zinc-300 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-amber-500 outline-none"
            >
              <option value="All">All Rarities</option>
              <option value="Beast">Beast</option>
              <option value="Ancient">Ancient</option>
              <option value="Legendary">Legendary</option>
              <option value="Super Epic">Super Epic</option>
              <option value="Epic">Epic</option>
            </select>

            <select
              value={filterPos}
              onChange={e => setFilterPos(e.target.value)}
              className="bg-zinc-950 text-xs text-zinc-300 border border-zinc-800 rounded px-2.5 py-1.5 focus:border-amber-500 outline-none"
            >
              <option value="All">All Positions</option>
              <option value="Front">Front</option>
              <option value="Middle">Middle</option>
              <option value="Rear">Rear</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredCookies.map(c => {
            const isDeployed = selectedCookies.some(sc => sc?.id === c.id);

            return (
              <div
                key={c.id}
                className={`bg-zinc-950/80 border p-3.5 rounded-lg flex flex-col justify-between ${
                  isDeployed ? 'border-amber-500/50 bg-amber-950/10' : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-amber-300">{c.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 border border-zinc-800 text-zinc-400 uppercase tracking-tighter">
                      {c.position} • {c.classType}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mb-2">
                    Base PWR: {c.basePower.toLocaleString()} | Base CD: {c.skillCdSec}s
                  </div>
                  <p className="text-xs text-zinc-300 line-clamp-2">
                    <strong className="text-amber-400/90">{c.skillName}:</strong> {c.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-zinc-900 flex justify-end">
                  {isDeployed ? (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" /> Deployed in Team
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        const emptyIdx = selectedCookies.findIndex(sc => sc === null);
                        const targetIdx = emptyIdx !== -1 ? emptyIdx : 0;
                        handleSelectCookieSlot(targetIdx, c);
                      }}
                      className="text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded transition-colors"
                    >
                      + Add to Team
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
