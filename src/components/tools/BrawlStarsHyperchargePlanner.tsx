/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Zap,
  Coins,
  Gem,
  Award,
  Sparkles,
  Calendar,
  Search,
  CheckCircle2,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Filter,
  Flame,
  ArrowRight
} from 'lucide-react';

export interface HyperchargeDef {
  brawlerId: string;
  brawlerName: string;
  hyperchargeName: string;
  brawlerClass: string;
  priorityTier: 'S' | 'A' | 'B' | 'C';
  description: string;
  speedBoost: string;
  damageBoost: string;
  shieldBoost: string;
  bestModes: string[];
  whyPriority: string;
}

export const HYPERCHARGE_ROSTER: HyperchargeDef[] = [
  {
    brawlerId: 'fang',
    brawlerName: 'Fang',
    hyperchargeName: 'Dragon Kick',
    brawlerClass: 'Assassin',
    priorityTier: 'S',
    description: 'Super flies through walls, drops popcorn along the dash path, and chains aggressively.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Knockout', 'Wipeout'],
    whyPriority: 'Team-wiping potential through terrain. Completely alters engagement rules.',
  },
  {
    brawlerId: 'lou',
    brawlerName: 'Lou',
    hyperchargeName: 'Slushie Storm',
    brawlerClass: 'Controller',
    priorityTier: 'S',
    description: 'Super instantly freezes and stuns enemies upon entering the radius.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Hot Zone', 'Brawl Ball', 'Boss Fight'],
    whyPriority: 'Instant area-wide freeze denies entire objectives and stops pushes cold.',
  },
  {
    brawlerId: 'colette',
    brawlerName: 'Colette',
    hyperchargeName: 'Teenage Psych',
    brawlerClass: 'Damage Dealer',
    priorityTier: 'S',
    description: 'A dark spirit dashes with Colette, dealing massive extra damage to targets and the Heist safe.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Heist', 'Brawl Ball'],
    whyPriority: 'Unmatched 25%+ single-charge damage to the Heist safe; premier meta pick.',
  },
  {
    brawlerId: 'edgar',
    brawlerName: 'Edgar',
    hyperchargeName: 'Outburst',
    brawlerClass: 'Assassin',
    priorityTier: 'S',
    description: 'Instantly charges Super and accelerates reload and movement speed by 25% for duration.',
    speedBoost: '+24%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Solo Showdown', 'Brawl Ball', 'Heist'],
    whyPriority: 'Chains multiple jumps back-to-back, overwhelming squishy targets in seconds.',
  },
  {
    brawlerId: 'frank',
    brawlerName: 'Frank',
    hyperchargeName: 'Seismic Smash',
    brawlerClass: 'Tank',
    priorityTier: 'S',
    description: 'Super strikes in a complete 360-degree circle around Frank, breaking walls and stunning everyone.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Hot Zone', 'Gem Grab'],
    whyPriority: 'Removes Frank’s directional blind spot; guarantees multi-target lockdown.',
  },
  {
    brawlerId: 'colt',
    brawlerName: 'Colt',
    hyperchargeName: 'Dual Wield',
    brawlerClass: 'Damage Dealer',
    priorityTier: 'S',
    description: 'Super fires 120% more bullets with increased spread, shattering walls and clearing safes.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Heist', 'Brawl Ball', 'Takedown'],
    whyPriority: 'Devastating safe shredder and terrain destroyer across competitive maps.',
  },
  {
    brawlerId: 'cordelius',
    brawlerName: 'Cordelius',
    hyperchargeName: 'Complete Darkness',
    brawlerClass: 'Assassin',
    priorityTier: 'S',
    description: 'Slows the trapped opponent inside the Shadow Realm, practically guaranteeing the kill.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Knockout', 'Gem Grab'],
    whyPriority: 'Eliminates counterplay in 1v1 duels and removes enemy Hypercharge users from the match.',
  },
  {
    brawlerId: 'buzz',
    brawlerName: 'Buzz',
    hyperchargeName: 'Buzzwatch',
    brawlerClass: 'Assassin',
    priorityTier: 'S',
    description: 'Super grapple recharges continuously on wall contact, allowing infinite chain hooks.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Solo Showdown', 'Knockout'],
    whyPriority: 'Spam grapple allows rapid repositioning and inescapable target catches.',
  },
  {
    brawlerId: 'surge',
    brawlerName: 'Surge',
    hyperchargeName: 'Maximum Overdrive',
    brawlerClass: 'Damage Dealer',
    priorityTier: 'S',
    description: 'Instantly grants Level 5 upgrade during duration, granting max range and split attacks.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Hot Zone', 'Gem Grab'],
    whyPriority: 'Instant top-tier combat scaling turns close team fights into decisive sweeps.',
  },
  {
    brawlerId: 'mortis',
    brawlerName: 'Mortis',
    hyperchargeName: 'Blood Swarm',
    brawlerClass: 'Assassin',
    priorityTier: 'S',
    description: 'Bat swarm returns back to Mortis after traveling, dealing double damage and healing twice.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Gem Grab', 'Knockout'],
    whyPriority: 'Massive burst heal and return damage makes him nearly immortal in clumped fights.',
  },
  {
    brawlerId: 'jessie',
    brawlerName: 'Jessie',
    hyperchargeName: 'Scrappy 2.0',
    brawlerClass: 'Controller',
    priorityTier: 'S',
    description: 'Turret gains 50% extra HP and fires double-rate rapid volleys.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Heist', 'Hot Zone', 'Brawl Ball'],
    whyPriority: 'Scrappy melts the safe and forces enemies to retreat or expend full ammo.',
  },
  {
    brawlerId: 'dynamike',
    brawlerName: 'Dynamike',
    hyperchargeName: 'Boomer',
    brawlerClass: 'Artillery',
    priorityTier: 'S',
    description: 'Big Barrel Bomb splits into 8 secondary dynamite sticks on detonation.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Heist', 'Hot Zone'],
    whyPriority: 'Deals 6,000+ total damage, clearing out chokepoints and objectives instantly.',
  },
  {
    brawlerId: 'spike',
    brawlerName: 'Spike',
    hyperchargeName: 'Blooming Season',
    brawlerClass: 'Damage Dealer',
    priorityTier: 'A',
    description: 'Super patch area is 20% larger, applying a heavy continuous slow.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Gem Grab', 'Hot Zone'],
    whyPriority: 'Massive crowd control makes dodging attacks virtually impossible.',
  },
  {
    brawlerId: 'rosa',
    brawlerName: 'Rosa',
    hyperchargeName: 'Grasping Roots',
    brawlerClass: 'Tank',
    priorityTier: 'A',
    description: 'Super creates an aura of roots that slows all enemies near Rosa.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Gem Grab', 'Hot Zone'],
    whyPriority: 'Prevents enemies from escaping her 70% damage reduction melee rush.',
  },
  {
    brawlerId: 'crow',
    brawlerName: 'Crow',
    hyperchargeName: 'Utility Knives',
    brawlerClass: 'Assassin',
    priorityTier: 'A',
    description: 'Super daggers pierce through targets and boomerang back to Crow.',
    speedBoost: '+24%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Heist', 'Brawl Ball', 'Gem Grab'],
    whyPriority: 'Enormous safe burst damage and multi-poison coverage across lanes.',
  },
  {
    brawlerId: 'leon',
    brawlerName: 'Leon',
    hyperchargeName: 'Limbo',
    brawlerClass: 'Assassin',
    priorityTier: 'A',
    description: 'Leon stays invisible even while attacking during his Super smoke bomb.',
    speedBoost: '+24%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Knockout', 'Bounty', 'Gem Grab'],
    whyPriority: 'Sneak attacks remain completely undetected until the target is eliminated.',
  },
  {
    brawlerId: 'sandy',
    brawlerName: 'Sandy',
    hyperchargeName: 'Swift Sweep',
    brawlerClass: 'Controller',
    priorityTier: 'A',
    description: 'Sandstorm grants a 20% team speed boost and silences enemies briefly on cast.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Hot Zone', 'Gem Grab'],
    whyPriority: 'Empowers the whole team to blitz points while enemies cannot respond.',
  },
  {
    brawlerId: 'piper',
    brawlerName: 'Piper',
    hyperchargeName: 'Boppin’',
    brawlerClass: 'Marksman',
    priorityTier: 'A',
    description: 'Super knocks back surrounding enemies on launch and lands faster with denser bombs.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Bounty', 'Knockout'],
    whyPriority: 'Guarantees escape from close-range ambushes while bombing aggressors.',
  },
  {
    brawlerId: 'el-primo',
    brawlerName: 'El Primo',
    hyperchargeName: 'Gravity Leap',
    brawlerClass: 'Tank',
    priorityTier: 'A',
    description: 'Flying Elbow Drop pulls all surrounding enemies into Primo’s landing crater.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Hot Zone'],
    whyPriority: 'Sucks enemies together for devastating chained punch combos.',
  },
  {
    brawlerId: 'maisie',
    brawlerName: 'Maisie',
    hyperchargeName: 'Aftermath',
    brawlerClass: 'Marksman',
    priorityTier: 'A',
    description: 'Shockwave Super fires main attack projectiles outward in 360 degrees.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Hot Zone'],
    whyPriority: 'Knockback combined with outward projectiles results in instant multikills.',
  },
  {
    brawlerId: 'shelly',
    brawlerName: 'Shelly',
    hyperchargeName: 'Double Barrel',
    brawlerClass: 'Damage Dealer',
    priorityTier: 'B',
    description: 'Super blast is 33% wider with denser pellets and greater wall-break radius.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Brawl Ball', 'Solo Showdown'],
    whyPriority: 'Reliable tank buster, though shorter range makes cycling harder than top tiers.',
  },
  {
    brawlerId: 'bull',
    brawlerName: 'Bull',
    hyperchargeName: 'Jaws of Steel',
    brawlerClass: 'Tank',
    priorityTier: 'B',
    description: 'Bull gains an 80% damage shield while charging and can interrupt his charge early.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Heist', 'Brawl Ball'],
    whyPriority: 'Charge control allows pinpoint Heist safe stops, but easily countered by crowd control.',
  },
  {
    brawlerId: 'charlie',
    brawlerName: 'Charlie',
    hyperchargeName: 'Pestilence',
    brawlerClass: 'Controller',
    priorityTier: 'B',
    description: 'Cocoon spawns 3 aggressive spiderlings that seek out and attack the nearest enemy.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Gem Grab', 'Brawl Ball'],
    whyPriority: 'Applies lane distraction, but spiders have low health against piercing brawlers.',
  },
  {
    brawlerId: 'mico',
    brawlerName: 'Mico',
    hyperchargeName: 'Sound Check',
    brawlerClass: 'Assassin',
    priorityTier: 'B',
    description: 'Super landing stuns enemies for 1.5 seconds in addition to normal damage.',
    speedBoost: '+20%',
    damageBoost: '+25%',
    shieldBoost: '+15%',
    bestModes: ['Knockout', 'Solo Showdown'],
    whyPriority: 'Stun secures kills on landing, but long air time gives enemies time to reposition.',
  },
];

// Power Level 1 to 11 Upgrade Matrix
const LEVEL_UPGRADE_COSTS: { from: number; to: number; pp: number; coins: number }[] = [
  { from: 1, to: 2, pp: 20, coins: 20 },
  { from: 2, to: 3, pp: 30, coins: 35 },
  { from: 3, to: 4, pp: 50, coins: 75 },
  { from: 4, to: 5, pp: 80, coins: 140 },
  { from: 5, to: 6, pp: 130, coins: 290 },
  { from: 6, to: 7, pp: 210, coins: 480 },
  { from: 7, to: 8, pp: 340, coins: 800 },
  { from: 8, to: 9, pp: 550, coins: 1250 },
  { from: 9, to: 10, pp: 890, coins: 1875 },
  { from: 10, to: 11, pp: 1440, coins: 2800 },
];

export const HYPERCHARGE_COIN_COST = 5000;
export const HYPERCHARGE_GEM_COST = 79;

export default function BrawlStarsHyperchargePlanner() {
  const [selectedBrawlerId, setSelectedBrawlerId] = useState<string>('fang');
  const [currentLevel, setCurrentLevel] = useState<number>(9);
  const [currentCoins, setCurrentCoins] = useState<number>(2000);
  const [currentPP, setCurrentPP] = useState<number>(1500);
  const [dailyCoins, setDailyCoins] = useState<number>(400);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [copied, setCopied] = useState<boolean>(false);

  const selectedHypercharge = useMemo(() => {
    return (
      HYPERCHARGE_ROSTER.find(h => h.brawlerId === selectedBrawlerId) ||
      HYPERCHARGE_ROSTER[0]
    );
  }, [selectedBrawlerId]);

  // Upgrade Calculations to Power 11 + Hypercharge
  const budget = useMemo(() => {
    let ppNeeded = 0;
    let upgradeCoinsNeeded = 0;

    for (const step of LEVEL_UPGRADE_COSTS) {
      if (step.from >= currentLevel) {
        ppNeeded += step.pp;
        upgradeCoinsNeeded += step.coins;
      }
    }

    const totalCoinsNeeded = upgradeCoinsNeeded + HYPERCHARGE_COIN_COST;
    const remainingCoinsToSave = Math.max(0, totalCoinsNeeded - currentCoins);
    const remainingPPToSave = Math.max(0, ppNeeded - currentPP);

    const safeDaily = Math.max(50, dailyCoins || 100);
    const daysToCoinsGoal = Math.ceil(remainingCoinsToSave / safeDaily);

    const coinProgressPct = Math.min(
      100,
      Math.round((currentCoins / totalCoinsNeeded) * 100)
    );
    const ppProgressPct =
      ppNeeded > 0
        ? Math.min(100, Math.round((currentPP / ppNeeded) * 100))
        : 100;

    return {
      ppNeeded,
      upgradeCoinsNeeded,
      hyperchargeCost: HYPERCHARGE_COIN_COST,
      totalCoinsNeeded,
      remainingCoinsToSave,
      remainingPPToSave,
      daysToCoinsGoal,
      coinProgressPct,
      ppProgressPct,
    };
  }, [currentLevel, currentCoins, currentPP, dailyCoins]);

  // Filtered Roster
  const filteredRoster = useMemo(() => {
    return HYPERCHARGE_ROSTER.filter(item => {
      const matchesSearch =
        item.brawlerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.hyperchargeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.brawlerClass.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier =
        filterTier === 'all' || item.priorityTier === filterTier;
      return matchesSearch && matchesTier;
    });
  }, [searchQuery, filterTier]);

  const handleCopyPlan = () => {
    const text = [
      `⚡ BRAWL STARS HYPERCHARGE BLUEPRINT ⚡`,
      `Brawler: ${selectedHypercharge.brawlerName} (${selectedHypercharge.brawlerClass})`,
      `Hypercharge: ${selectedHypercharge.hyperchargeName} [Tier ${selectedHypercharge.priorityTier}]`,
      `Current Level: Power ${currentLevel} ➜ Target: Power 11 + Hypercharge`,
      ``,
      `--- BUDGET BREAKDOWN ---`,
      `• Power 11 Upgrades: ${budget.upgradeCoinsNeeded.toLocaleString()} Coins + ${budget.ppNeeded.toLocaleString()} Power Points`,
      `• Hypercharge Unlock: ${budget.hyperchargeCost.toLocaleString()} Coins (or ${HYPERCHARGE_GEM_COST} Gems offer)`,
      `• Total Coins Budget: ${budget.totalCoinsNeeded.toLocaleString()} Coins`,
      `• Current Coins Stash: ${currentCoins.toLocaleString()} Coins`,
      `• Remaining Coins Needed: ${budget.remainingCoinsToSave.toLocaleString()} Coins`,
      `• Daily Income: ${dailyCoins} coins/day`,
      `• Estimated Completion: ~${budget.daysToCoinsGoal} days`,
      ``,
      `--- HYPERCHARGE STAT BOOSTS ---`,
      `• Speed: ${selectedHypercharge.speedBoost} | Damage: ${selectedHypercharge.damageBoost} | Shield: ${selectedHypercharge.shieldBoost}`,
      `• Ability Effect: ${selectedHypercharge.description}`,
      `• Priority Verdict: ${selectedHypercharge.whyPriority}`,
      `*Costs reflect standard Supercell baseline values (5,000 Coins / 79 Gems).*`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleReset = () => {
    setSelectedBrawlerId('fang');
    setCurrentLevel(9);
    setCurrentCoins(2000);
    setCurrentPP(1500);
    setDailyCoins(400);
    setSearchQuery('');
    setFilterTier('all');
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 rounded-xl border border-violet-500/30 bg-violet-950/20 text-slate-300 text-xs sm:text-sm flex items-start gap-3">
        <Zap className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-violet-200">
            Brawl Stars Hypercharge Unlock & Resource Planner
          </p>
          <p className="text-slate-400 leading-relaxed">
            Hypercharges unlock at <strong>Power Level 11</strong> for standard{' '}
            <strong>5,000 Coins</strong> (or <strong>79 Gems</strong> during release offers). Plan the exact Power Points, upgrade coins, and days required to take any brawler from their current level to hypercharged supremacy.
          </p>
        </div>
      </div>

      {/* Main Interactive Calculator */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500/20 to-amber-500/20 border border-violet-500/30 flex items-center justify-center">
              <Flame className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Hypercharge Cost & Timeline Calculator
              </h2>
              <p className="text-xs text-slate-400">
                Configure your brawler, level, and coin income to generate your unlock path
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyPlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-zinc-700/60 transition"
              title="Copy Plan Summary"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Plan'}
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800/60 hover:bg-zinc-700/60 text-slate-400 hover:text-slate-200 border border-zinc-700/40 transition"
              title="Reset inputs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Brawler Selector */}
          <div className="md:col-span-6 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Select Brawler to Hypercharge
            </label>
            <select
              value={selectedBrawlerId}
              onChange={e => setSelectedBrawlerId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-medium text-sm focus:outline-none focus:border-violet-400 transition"
            >
              {HYPERCHARGE_ROSTER.map(b => (
                <option key={b.brawlerId} value={b.brawlerId}>
                  {b.brawlerName} — {b.hyperchargeName} (Tier {b.priorityTier})
                </option>
              ))}
            </select>
          </div>

          {/* Current Power Level */}
          <div className="md:col-span-6 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300">
                Current Brawler Power Level
              </label>
              <span className="font-mono font-bold text-amber-300 text-xs">
                Power {currentLevel} {currentLevel === 11 ? '(Hypercharge Ready)' : `➜ 11`}
              </span>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {[1, 5, 7, 9, 10, 11].map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCurrentLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                    currentLevel === lvl
                      ? 'bg-violet-500/20 border-violet-400 text-violet-300 font-bold'
                      : 'bg-zinc-800/60 border-zinc-700/60 text-slate-300 hover:bg-zinc-700'
                  }`}
                >
                  Level {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Stash & Income Inputs */}
          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Current Coins Stash
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="999999"
                value={currentCoins}
                onChange={e => setCurrentCoins(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-violet-400"
              />
              <Coins className="w-4 h-4 text-amber-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Current Power Points Stash
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="999999"
                value={currentPP}
                onChange={e => setCurrentPP(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-violet-400"
              />
              <Sparkles className="w-4 h-4 text-violet-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Daily Coins Income (Quests/Drops)
            </label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="5000"
                value={dailyCoins}
                onChange={e => setDailyCoins(Math.max(50, parseInt(e.target.value, 10) || 50))}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-violet-400"
              />
              <Calendar className="w-4 h-4 text-emerald-400 absolute left-3 top-2.5" />
            </div>
          </div>
        </div>

        {/* Selected Brawler Showcase Card */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-violet-950/40 via-zinc-950/70 to-zinc-950/90 border border-violet-500/30">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black text-white">
                  {selectedHypercharge.brawlerName}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-slate-300 font-medium border border-zinc-700">
                  {selectedHypercharge.brawlerClass}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded font-black ${
                    selectedHypercharge.priorityTier === 'S'
                      ? 'bg-amber-500 text-black'
                      : selectedHypercharge.priorityTier === 'A'
                      ? 'bg-emerald-500 text-black'
                      : 'bg-zinc-700 text-white'
                  }`}
                >
                  Tier {selectedHypercharge.priorityTier}
                </span>
              </div>
              <div className="text-xs font-bold text-violet-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Hypercharge: {selectedHypercharge.hyperchargeName}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                {selectedHypercharge.description}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800 shrink-0">
              <div className="text-center px-2">
                <span className="text-[10px] text-slate-400 block uppercase">Speed</span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {selectedHypercharge.speedBoost}
                </span>
              </div>
              <div className="w-px h-6 bg-zinc-800" />
              <div className="text-center px-2">
                <span className="text-[10px] text-slate-400 block uppercase">Damage</span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {selectedHypercharge.damageBoost}
                </span>
              </div>
              <div className="w-px h-6 bg-zinc-800" />
              <div className="text-center px-2">
                <span className="text-[10px] text-slate-400 block uppercase">Shield</span>
                <span className="text-xs font-mono font-bold text-blue-400">
                  {selectedHypercharge.shieldBoost}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Stat Cards: Budget & Days Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
              <Coins className="w-3.5 h-3.5" />
              Total Coins Needed
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {budget.totalCoinsNeeded.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {budget.upgradeCoinsNeeded.toLocaleString()} upgrades + 5,000 HC
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-violet-400 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Power Points Needed
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {budget.ppNeeded.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {budget.remainingPPToSave > 0
                ? `${budget.remainingPPToSave.toLocaleString()} short of P11`
                : '100% PP covered'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              Estimated Timeline
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-300 mt-1">
              {budget.daysToCoinsGoal === 0 ? 'Ready!' : `~${budget.daysToCoinsGoal} days`}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              at {dailyCoins} coins/day
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-rose-400 font-medium">
              <Gem className="w-3.5 h-3.5" />
              Gem Shortcut Value
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-300 mt-1">
              79 Gems
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Bypasses 5,000 Coins (63.3 c/g)
            </div>
          </div>
        </div>

        {/* Progress Bars */}
        <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                Coins Goal Progress ({currentCoins.toLocaleString()} / {budget.totalCoinsNeeded.toLocaleString()})
              </span>
              <span className="font-mono font-bold text-amber-400">
                {budget.coinProgressPct}%
              </span>
            </div>
            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all duration-300"
                style={{ width: `${budget.coinProgressPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                Power Points Goal Progress ({currentPP.toLocaleString()} / {budget.ppNeeded.toLocaleString()})
              </span>
              <span className="font-mono font-bold text-violet-400">
                {budget.ppProgressPct}%
              </span>
            </div>
            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-400 rounded-full transition-all duration-300"
                style={{ width: `${budget.ppProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hypercharge Roster & Priority Tier List Section */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              Hypercharge Roster & Meta Priority Tiers
            </h3>
            <p className="text-xs text-slate-400">
              Explore all released Hypercharges, stat buffs, best game modes, and tactical rankings
            </p>
          </div>

          {/* Search & Tier Filters */}
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <div className="relative flex-1 sm:w-48">
              <input
                type="text"
                placeholder="Search brawler..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-violet-400"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            <div className="flex items-center gap-1">
              {['all', 'S', 'A', 'B'].map(tier => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFilterTier(tier)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
                    filterTier === tier
                      ? 'bg-violet-500/20 border-violet-400 text-violet-300'
                      : 'bg-zinc-800/60 border-zinc-700/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {tier === 'all' ? 'All' : `Tier ${tier}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRoster.map(item => {
            const isSelected = item.brawlerId === selectedBrawlerId;
            return (
              <div
                key={item.brawlerId}
                className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                  isSelected
                    ? 'bg-violet-950/30 border-violet-500/60 shadow-lg shadow-violet-950/20'
                    : 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-sm">
                        {item.brawlerName}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        ({item.brawlerClass})
                      </span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-black ${
                        item.priorityTier === 'S'
                          ? 'bg-amber-500 text-black'
                          : item.priorityTier === 'A'
                          ? 'bg-emerald-500 text-black'
                          : 'bg-zinc-700 text-white'
                      }`}
                    >
                      Tier {item.priorityTier}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-violet-300 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" />
                    {item.hyperchargeName}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.bestModes.map(mode => (
                      <span
                        key={mode}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-slate-400"
                      >
                        {mode}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-zinc-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Boosts: {item.speedBoost} Spd · {item.damageBoost} Dmg
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrawlerId(item.brawlerId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-violet-500 text-white'
                        : 'bg-zinc-800 text-slate-300 hover:bg-zinc-700'
                    }`}
                  >
                    {isSelected ? 'Loaded' : 'Plan'}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Disclaimers Box */}
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-[11px] text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">
          * Hypercharge Economy & Mechanics Disclaimer
        </p>
        <p>
          Brawl Stars Hypercharges require Power Level 11 to activate and standardly cost 5,000 Coins. New Hypercharge releases typically offer a 79-gem special purchase window. Stat boosts (+20% Speed, +25% Damage, +15% Shield) and tier placements represent community meta benchmarks and may change with Supercell balance updates.
        </p>
      </div>
    </div>
  );
}
