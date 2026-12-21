import React, { useState, useMemo } from 'react';
import {
  Flame,
  Sparkles,
  MapPin,
  Copy,
  Check,
  Info
} from 'lucide-react';

interface AltarLevelData {
  level: number;
  levelName: string;
  shroudPassageLevel: number;
  shroudTimeMinutes: number;
  maxAltarsCount: number;
  maxWaterSources: number;
  unlockedRegions: string[];
  requiredMaterials: Array<{
    name: string;
    count: number;
    locationTip: string;
  }>;
}

const ALTAR_LEVELS: AltarLevelData[] = [
  {
    level: 1,
    levelName: 'Awakened Flame',
    shroudPassageLevel: 1,
    shroudTimeMinutes: 5,
    maxAltarsCount: 2,
    maxWaterSources: 1,
    unlockedRegions: ['Springlands Surface'],
    requiredMaterials: []
  },
  {
    level: 2,
    levelName: 'Embervale Passage',
    shroudPassageLevel: 2,
    shroudTimeMinutes: 6,
    maxAltarsCount: 4,
    maxWaterSources: 1,
    unlockedRegions: ['Low Meadows Shroud', 'Braelyn Bridge Shroud'],
    requiredMaterials: [
      { name: 'Spark', count: 5, locationTip: 'Collect from Flame Shrines and Sanctums' },
      { name: 'Resin', count: 5, locationTip: 'Chop amber autumn trees in Springlands' },
      { name: 'Red Mushroom', count: 5, locationTip: 'Forage across Springlands forests' },
      { name: 'Bones', count: 5, locationTip: 'Loot from Wolves and Scavengers' },
      { name: 'Shroud Liquid', count: 5, locationTip: 'Harvest glowing Shroud bulbs' },
      { name: 'Animal Fur', count: 5, locationTip: 'Hunt Wolves, Rabbits, and Goats' }
    ]
  },
  {
    level: 3,
    levelName: 'Revelwood Passage',
    shroudPassageLevel: 3,
    shroudTimeMinutes: 7,
    maxAltarsCount: 6,
    maxWaterSources: 1,
    unlockedRegions: ['Revelwood Shroud', 'Blackmire Approaches'],
    requiredMaterials: [
      { name: 'Spark', count: 10, locationTip: 'Loot from Springlands & Revelwood Flame Shrines' },
      { name: 'Flintstone', count: 10, locationTip: 'Mine dark flint outcrops' },
      { name: 'Salt', count: 10, locationTip: 'Mine Salt Mines in Springlands/Revelwood' },
      { name: 'Shroud Wood', count: 10, locationTip: 'Chop trees inside the Shroud' },
      { name: 'Scavenger Matron Head', count: 1, locationTip: 'Defeat Scavenger Matron boss' }
    ]
  },
  {
    level: 4,
    levelName: 'Nomad Highlands Passage',
    shroudPassageLevel: 4,
    shroudTimeMinutes: 8,
    maxAltarsCount: 8,
    maxWaterSources: 5,
    unlockedRegions: ['Nomad Highlands Shroud', 'Umber Hollow'],
    requiredMaterials: [
      { name: 'Spark', count: 15, locationTip: 'Loot from Revelwood & Highlands Flame Shrines' },
      { name: 'Amber', count: 15, locationTip: 'Mine Amber veins inside Revelwood Shroud' },
      { name: 'Copper Ore', count: 15, locationTip: 'Mine Copper deposits in Revelwood' },
      { name: 'Shroud Liquid', count: 15, locationTip: 'Harvest Shroud roots' },
      { name: 'Fell Wispwyvern Head', count: 1, locationTip: 'Defeat Fell Wispwyvern at Pikemead\'s Reach' }
    ]
  },
  {
    level: 5,
    levelName: 'Kindlewastes Passage',
    shroudPassageLevel: 5,
    shroudTimeMinutes: 9,
    maxAltarsCount: 10,
    maxWaterSources: 10,
    unlockedRegions: ['Kindlewastes Red Shroud', 'Sun Temple'],
    requiredMaterials: [
      { name: 'Spark', count: 20, locationTip: 'Loot from Nomad Highlands Flame Shrines' },
      { name: 'Ammonia Gland', count: 20, locationTip: 'Loot from fungal Shroud monsters in Nomad Highlands' },
      { name: 'Tin Ore', count: 20, locationTip: 'Mine Tin veins in Nomad Highlands caves' },
      { name: 'Goo', count: 20, locationTip: 'Drop from Shroud Slimes and deep Wells' },
      { name: 'Fell Thunderbrute Head', count: 1, locationTip: 'Defeat elite Fell Thunderbrute boss' }
    ]
  },
  {
    level: 6,
    levelName: 'Albaneve Summits Passage',
    shroudPassageLevel: 6,
    shroudTimeMinutes: 10,
    maxAltarsCount: 11,
    maxWaterSources: 20,
    unlockedRegions: ['Deep Kindlewastes', 'Albaneve Foothills'],
    requiredMaterials: [
      { name: 'Spark', count: 30, locationTip: 'Loot from Kindlewastes Flame Shrines' },
      { name: 'Iron Ore', count: 30, locationTip: 'Mine Iron veins in Kindlewastes' },
      { name: 'Alchemical Base', count: 30, locationTip: 'Craft at Alchemist Laboratory' },
      { name: 'Shroud Sack', count: 30, locationTip: 'Loot from Kindlewastes Shroud enemies' },
      { name: 'Fell Sicklescythe Head', count: 1, locationTip: 'Defeat Fell Sicklescythe boss' }
    ]
  },
  {
    level: 7,
    levelName: 'Mountain Frost Passage',
    shroudPassageLevel: 7,
    shroudTimeMinutes: 11,
    maxAltarsCount: 12,
    maxWaterSources: 30,
    unlockedRegions: ['Albaneve High Peaks', 'Howling Peak'],
    requiredMaterials: [
      { name: 'Spark', count: 40, locationTip: 'Loot from Mountain Shrines & Sanctums' },
      { name: 'Lapis Lazuli', count: 40, locationTip: 'Mine Lapis veins in Kindlewastes/Albaneve' },
      { name: 'Obsidian', count: 40, locationTip: 'Mine Obsidian deposits in Albaneve Summits' },
      { name: 'Glass', count: 40, locationTip: 'Smelt Sand & Charcoal at Smelter' },
      { name: 'Vukah Brawler Trophy', count: 1, locationTip: 'Defeat Elite Vukah Brawler boss' }
    ]
  },
  {
    level: 8,
    levelName: 'Endgame Summit Flame',
    shroudPassageLevel: 8,
    shroudTimeMinutes: 12,
    maxAltarsCount: 13,
    maxWaterSources: 40,
    unlockedRegions: ['Deep Albaneve Shroud', 'Dragons\' Lair Approaches'],
    requiredMaterials: [
      { name: 'Spark', count: 50, locationTip: 'Loot from Albaneve Flame Sanctums' },
      { name: 'Gold Ore / Endgame Ore', count: 50, locationTip: 'Mine deep Albaneve high-tier veins' },
      { name: 'Sulfur', count: 50, locationTip: 'Mine Sulfur veins in Kindlewastes/Albaneve' },
      { name: 'Fire / Frost Elemental Core', count: 50, locationTip: 'Drop from high-tier Albaneve elementals' },
      { name: 'Endgame Boss Trophy', count: 1, locationTip: 'Defeat Albaneve region boss' }
    ]
  },
  {
    level: 9,
    levelName: 'Deep Hollow Flame',
    shroudPassageLevel: 9,
    shroudTimeMinutes: 13,
    maxAltarsCount: 14,
    maxWaterSources: 50,
    unlockedRegions: ['Expanded Endgame Zones', 'High-Level Shroud Wells'],
    requiredMaterials: [
      { name: 'Spark', count: 60, locationTip: 'Loot from Flame Sanctums & Shrines' },
      { name: 'Fossilized Bone', count: 60, locationTip: 'Harvest/mine fossil sites in Kindlewastes/Endgame' },
      { name: 'Endgame Biome Components', count: 60, locationTip: 'Late-game shroud/cave materials (varies by patch)' },
      { name: 'Regional Boss Trophy', count: 1, locationTip: 'Defeat Tier-9 progression boss' }
    ]
  },
  {
    level: 10,
    levelName: 'Awakened Cinder Flame',
    shroudPassageLevel: 10,
    shroudTimeMinutes: 14,
    maxAltarsCount: 15,
    maxWaterSources: 50,
    unlockedRegions: ['Cinder\'s Cradle / Endgame Shroud'],
    requiredMaterials: [
      { name: 'Spark', count: 75, locationTip: 'Loot from high-tier Flame Sanctums' },
      { name: 'Diamond Dust / Endgame Ore', count: 75, locationTip: 'Harvest/craft endgame biome resources' },
      { name: 'Endgame Shroud Catalysts', count: 75, locationTip: 'Loot from deep endgame Shroud zones' },
      { name: 'Boss Trophy (Tier 10)', count: 1, locationTip: 'Defeat Tier-10 endgame boss' }
    ]
  },
  {
    level: 11,
    levelName: 'Sovereign Eternal Flame (Cap)',
    shroudPassageLevel: 11,
    shroudTimeMinutes: 15,
    maxAltarsCount: 16,
    maxWaterSources: 50,
    unlockedRegions: ['Maximum Shroud Passage (15 Min Shroud Timer)', 'All Endgame Zones'],
    requiredMaterials: [
      { name: 'Spark', count: 90, locationTip: 'Collect Sparks across all Embervale Sanctums' },
      { name: 'Endgame Refined Metals / Dust', count: 90, locationTip: 'Smelt top-tier endgame metals (e.g., Celestium/Diamond tiers)' },
      { name: 'Vorgoth\'s Eye / Bound Essence', count: 1, locationTip: 'Defeat pinnacle endgame boss' }
    ]
  }
];

const ALTAR_SIZE_TIERS = [
  { sizeLevel: 1, area: '40 × 40 × 40 m', shroudCores: 0, note: 'Starting Altar Footprint' },
  { sizeLevel: 2, area: '80 × 80 × 80 m', shroudCores: 1, note: 'Costs 1 Shroud Core' },
  { sizeLevel: 3, area: '120 × 120 × 120 m', shroudCores: 5, note: 'Costs 5 Shroud Cores' },
  { sizeLevel: 4, area: '160 × 160 × 160 m', shroudCores: 10, note: 'Max Single-Altar Footprint (10 Shroud Cores)' }
];

export const EnshroudedFlameAltarCalculator: React.FC = () => {
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(11);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCurrentChange = (lvl: number) => {
    setCurrentLevel(lvl);
    if (targetLevel < lvl) setTargetLevel(lvl);
  };

  const upgradeSummary = useMemo(() => {
    const start = Math.min(currentLevel, targetLevel);
    const end = Math.max(currentLevel, targetLevel);

    const aggregatedMaterials: Record<string, { count: number; locationTip: string }> = {};

    for (let l = start + 1; l <= end; l++) {
      const levelData = ALTAR_LEVELS.find((a) => a.level === l);
      if (levelData) {
        levelData.requiredMaterials.forEach((mat) => {
          if (!aggregatedMaterials[mat.name]) {
            aggregatedMaterials[mat.name] = { count: 0, locationTip: mat.locationTip };
          }
          aggregatedMaterials[mat.name].count += mat.count;
        });
      }
    }

    const targetData = ALTAR_LEVELS.find((a) => a.level === end) || ALTAR_LEVELS[0];

    return {
      startLevel: start,
      targetLevel: end,
      levelsDiff: end - start,
      aggregatedMaterials,
      finalPassageLevel: targetData.shroudPassageLevel,
      finalShroudTime: targetData.shroudTimeMinutes,
      finalMaxAltars: targetData.maxAltarsCount,
      finalWaterSources: targetData.maxWaterSources,
      unlockedRegions: targetData.unlockedRegions
    };
  }, [currentLevel, targetLevel]);

  const copyManifest = () => {
    const lines = [
      `🔥 ENSHROUDED FLAME UPGRADE MANIFEST`,
      `• Strengthen Flame: Level ${upgradeSummary.startLevel} ➔ Level ${upgradeSummary.targetLevel} (Cap: 11)`,
      `• Shroud Passage Level: Level ${upgradeSummary.finalPassageLevel}`,
      `• Shroud Timer Duration: ${upgradeSummary.finalShroudTime} Minutes`,
      `• Max Active Flame Altars: ${upgradeSummary.finalMaxAltars} Altars`,
      `• Total Sacrifice Materials Required:`,
      ...Object.entries(upgradeSummary.aggregatedMaterials).map(
        ([name, obj]) => `  - ${name}: x${obj.count} (${obj.locationTip})`
      )
    ];

    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-900/90 border-2 border-amber-500/30 rounded-2xl p-6 backdrop-blur-sm">
        <div className="flex items-center gap-3.5 mb-2">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Flame className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
              Flame Altar Upgrade Cost Calculator (Level 1–11)
            </h2>
            <p className="text-xs text-slate-400">
              Plan Strengthening the Flame (Lv 1–11, up to 16 Altars &amp; 15m Shroud Time) plus individual Altar Base-Size upgrades (40m–160m via Shroud Cores).
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Current Flame Level (1–11):
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
            {ALTAR_LEVELS.map((a) => (
              <button
                key={a.level}
                onClick={() => handleCurrentChange(a.level)}
                className={`py-2 text-xs font-bold font-mono rounded-lg border transition ${
                  currentLevel === a.level
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Lv {a.level}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Target Flame Level (Up to Cap 11):
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
            {ALTAR_LEVELS.map((a) => (
              <button
                key={a.level}
                disabled={a.level < currentLevel}
                onClick={() => setTargetLevel(a.level)}
                className={`py-2 text-xs font-bold font-mono rounded-lg border transition ${
                  targetLevel === a.level
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : a.level < currentLevel
                    ? 'bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Lv {a.level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Target Level Benefit Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Shroud Passage</span>
          <p className="text-2xl font-mono font-bold text-amber-400">Level {upgradeSummary.finalPassageLevel}</p>
        </div>
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Shroud Timer</span>
          <p className="text-2xl font-mono font-bold text-cyan-400">{upgradeSummary.finalShroudTime} Mins</p>
        </div>
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Max Active Altars</span>
          <p className="text-2xl font-mono font-bold text-emerald-400">{upgradeSummary.finalMaxAltars} Altars</p>
        </div>
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Water Sources Cap</span>
          <p className="text-2xl font-mono font-bold text-purple-400">{upgradeSummary.finalWaterSources}</p>
        </div>
      </div>

      {/* Aggregated Sacrifice Materials List */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Total Flame Strengthening Materials (Level {upgradeSummary.startLevel} ➔ {upgradeSummary.targetLevel})
          </h3>
          <button
            onClick={copyManifest}
            className="px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg flex items-center gap-1.5 font-mono transition"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Manifest'}
          </button>
        </div>

        {Object.keys(upgradeSummary.aggregatedMaterials).length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-4">
            Flame is already at target level. Select a higher target level above.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(upgradeSummary.aggregatedMaterials).map(([name, obj]) => (
              <div key={name} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{name}</span>
                  <span className="font-mono text-sm font-bold text-amber-400">x{obj.count}</span>
                </div>
                <p className="text-[11px] text-slate-400">💡 {obj.locationTip}</p>
              </div>
            ))}
          </div>
        )}

        <div className="p-3 rounded-lg bg-slate-950 border border-amber-500/20 text-[11px] text-slate-400 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Endgame tiers (Lv 8–11) have received updates in recent Embervale expansions; Sparks, Shroud Timers (+1m/tier up to 15m), and Max Altars (up to 16) match Level 11 cap, while exact biome catalyst quantities may vary by patch.
          </span>
        </div>
      </div>

      {/* Part 2: Individual Altar Size Upgrades (Shroud Cores) */}
      <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-xl space-y-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Per-Altar Build Footprint Upgrades (Separate from Flame Level)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {ALTAR_SIZE_TIERS.map((tier) => (
            <div key={tier.sizeLevel} className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1 text-xs">
              <div className="font-bold text-amber-400">Altar Size Lv.{tier.sizeLevel}</div>
              <div className="font-mono font-bold text-white">{tier.area}</div>
              <div className="text-[11px] text-slate-400">{tier.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Region Unlocks Details */}
      <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-2 text-xs">
        <span className="font-bold text-amber-400 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-amber-400" />
          Unlocked Shroud Regions at Level {upgradeSummary.targetLevel}:
        </span>
        <div className="flex flex-wrap gap-2 pt-1">
          {upgradeSummary.unlockedRegions.map((region, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 border border-slate-800 text-slate-300 font-semibold uppercase tracking-tighter text-[10px]"
            >
              ✓ {region}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EnshroudedFlameAltarCalculator;
