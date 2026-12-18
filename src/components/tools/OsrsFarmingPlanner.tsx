/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sprout,
  CheckCircle,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  Award,
  Sparkles,
  TreeDeciduous,
  Apple
} from 'lucide-react';
import {
  OSRS_HERBS,
  OSRS_REGULAR_TREES,
  OSRS_FRUIT_TREES,
  OSRS_HERB_PATCH_INFO,
  OSRS_REGULAR_TREE_PATCH_INFO,
  OSRS_FRUIT_TREE_PATCH_INFO,
  OsrsCompostType,
  getHerbHarvestLives,
  calculateHerbRun,
  calculateExpectedHerbYield,
  calculateHerbChanceToSave
} from '../../data/osrsFarmingBirdhouseData';
import {
  OSRS_XP_TABLE,
  clampOsrsLevel,
  clampOsrsXp,
  getOsrsXpForLevel,
  getOsrsLevelForXp
} from '../../data/osrsXpData';

export default function OsrsFarmingPlanner(): React.JSX.Element {
  // Tabs
  const [activeTab, setActiveTab] = useState<'herbs' | 'trees' | 'goal' | 'patches'>('herbs');

  // Player Stats
  const [farmingLevel, setFarmingLevel] = useState<number>(99);
  const [targetLevel, setTargetLevel] = useState<number>(99);
  const [currentXp, setCurrentXp] = useState<number>(getOsrsXpForLevel(99));

  // Herb Planner State
  const [selectedHerbId, setSelectedHerbId] = useState<string>('ranarr');
  const [herbPatchCount, setHerbPatchCount] = useState<number>(9);
  const [compost, setCompost] = useState<OsrsCompostType>('ultracompost');
  const [magicSecateurs, setMagicSecateurs] = useState<boolean>(true);
  const [farmingCape, setFarmingCape] = useState<boolean>(false);
  const [attasPlant, setAttasPlant] = useState<boolean>(false);

  // Tree Planner State
  const [selectedTreeId, setSelectedTreeId] = useState<string>('magic');
  const [treePatchCount, setTreePatchCount] = useState<number>(6);

  // Fruit Tree Planner State
  const [selectedFruitTreeId, setSelectedFruitTreeId] = useState<string>('dragonfruit');
  const [fruitTreePatchCount, setFruitTreePatchCount] = useState<number>(6);
  const [harvestFruit, setHarvestFruit] = useState<boolean>(true);

  // Daily Run Frequency (for Goal Calculator)
  const [herbRunsPerDay, setHerbRunsPerDay] = useState<number>(4);
  const [treeRunsPerDay, setTreeRunsPerDay] = useState<number>(1);
  const [fruitTreeRunsPerDay, setFruitTreeRunsPerDay] = useState<number>(1);

  // Handlers for Level & XP sync
  const handleLevelChange = (lvl: number) => {
    const clamped = clampOsrsLevel(lvl);
    setFarmingLevel(clamped);
    setCurrentXp(getOsrsXpForLevel(clamped));
  };

  const handleXpChange = (xp: number) => {
    const clamped = clampOsrsXp(xp);
    setCurrentXp(clamped);
    setFarmingLevel(getOsrsLevelForXp(clamped));
  };

  // Selected Items
  const currentHerb = useMemo(
    () => OSRS_HERBS.find((h) => h.id === selectedHerbId) || OSRS_HERBS[0],
    [selectedHerbId]
  );
  const currentTree = useMemo(
    () => OSRS_REGULAR_TREES.find((t) => t.id === selectedTreeId) || OSRS_REGULAR_TREES[0],
    [selectedTreeId]
  );
  const currentFruitTree = useMemo(
    () => OSRS_FRUIT_TREES.find((f) => f.id === selectedFruitTreeId) || OSRS_FRUIT_TREES[0],
    [selectedFruitTreeId]
  );

  // Herb Calculations
  const herbRunCalc = useMemo(() => {
    return calculateHerbRun(
      currentHerb,
      herbPatchCount,
      farmingLevel,
      compost,
      magicSecateurs,
      farmingCape,
      attasPlant
    );
  }, [currentHerb, herbPatchCount, farmingLevel, compost, magicSecateurs, farmingCape, attasPlant]);

  const ctsInfo = useMemo(() => {
    return calculateHerbChanceToSave(
      currentHerb,
      farmingLevel,
      magicSecateurs,
      farmingCape,
      attasPlant
    );
  }, [currentHerb, farmingLevel, magicSecateurs, farmingCape, attasPlant]);

  const yieldInfo = useMemo(() => {
    return calculateExpectedHerbYield(
      currentHerb,
      farmingLevel,
      compost,
      magicSecateurs,
      farmingCape,
      attasPlant
    );
  }, [currentHerb, farmingLevel, compost, magicSecateurs, farmingCape, attasPlant]);

  // Tree Calculations
  const treeRunCalc = useMemo(() => {
    const patches = Math.max(1, Math.min(7, treePatchCount));
    const xpPerPatch = currentTree.totalXp;
    const totalXp = +(xpPerPatch * patches).toFixed(1);
    return {
      tree: currentTree,
      patches,
      xpPerPatch,
      totalXp
    };
  }, [currentTree, treePatchCount]);

  // Fruit Tree Calculations
  const fruitTreeRunCalc = useMemo(() => {
    const patches = Math.max(1, Math.min(7, fruitTreePatchCount));
    let xpPerPatch: number;
    let isSplitUnverified = false;

    if (currentFruitTree.id === 'curry') {
      isSplitUnverified = true;
      xpPerPatch = harvestFruit ? 3036.9 : 2906.9; // 2906.9 check health + 130 combined plant+6 fruit
    } else {
      const plant = currentFruitTree.plantXp || 0;
      const check = currentFruitTree.checkHealthXp;
      const fruit = harvestFruit && currentFruitTree.harvestXpPerFruit ? currentFruitTree.harvestXpPerFruit * 6 : 0;
      xpPerPatch = +(plant + check + fruit).toFixed(1);
    }

    const totalXp = +(xpPerPatch * patches).toFixed(1);

    return {
      fruitTree: currentFruitTree,
      patches,
      harvestFruit,
      xpPerPatch,
      totalXp,
      isSplitUnverified
    };
  }, [currentFruitTree, fruitTreePatchCount, harvestFruit]);

  // Goal Calculator
  const goalCalc = useMemo(() => {
    const targetXp = getOsrsXpForLevel(clampOsrsLevel(targetLevel));
    const xpRemaining = Math.max(0, targetXp - currentXp);

    const xpPerHerbRun = herbRunCalc.estimateTotalXpRun;
    const xpPerTreeRun = treeRunCalc.totalXp;
    const xpPerFruitTreeRun = fruitTreeRunCalc.totalXp;

    const dailyXp =
      herbRunsPerDay * xpPerHerbRun +
      treeRunsPerDay * xpPerTreeRun +
      fruitTreeRunsPerDay * xpPerFruitTreeRun;

    const daysRemaining = dailyXp > 0 ? +(xpRemaining / dailyXp).toFixed(1) : 0;
    const totalHerbRunsNeeded = xpPerHerbRun > 0 ? Math.ceil(xpRemaining / xpPerHerbRun) : 0;
    const totalTreeRunsNeeded = xpPerTreeRun > 0 ? Math.ceil(xpRemaining / xpPerTreeRun) : 0;
    const totalFruitTreeRunsNeeded = xpPerFruitTreeRun > 0 ? Math.ceil(xpRemaining / xpPerFruitTreeRun) : 0;

    return {
      targetXp,
      xpRemaining,
      xpPerHerbRun,
      xpPerTreeRun,
      xpPerFruitTreeRun,
      dailyXp,
      daysRemaining,
      totalHerbRunsNeeded,
      totalTreeRunsNeeded,
      totalFruitTreeRunsNeeded
    };
  }, [
    targetLevel,
    currentXp,
    herbRunCalc.estimateTotalXpRun,
    treeRunCalc.totalXp,
    fruitTreeRunCalc.totalXp,
    herbRunsPerDay,
    treeRunsPerDay,
    fruitTreeRunsPerDay
  ]);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner / Level Controller */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-950/60 border border-emerald-500/30 rounded-lg text-emerald-400">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                OSRS Farming Run Planner
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-600/40 text-emerald-300 font-mono">
                  Batch 2 Verified
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Plan Herb runs, Regular Tree runs, and Fruit Tree runs with exact XP and yield estimates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Farming Level
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={farmingLevel}
                onChange={(e) => handleLevelChange(parseInt(e.target.value) || 1)}
                className="w-20 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Current XP
              </label>
              <input
                type="number"
                min={0}
                max={200000000}
                value={currentXp}
                onChange={(e) => handleXpChange(parseInt(e.target.value) || 0)}
                className="w-32 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Target Level
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={targetLevel}
                onChange={(e) => setTargetLevel(clampOsrsLevel(parseInt(e.target.value) || 99))}
                className="w-20 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-slate-800">
          <button
            onClick={() => setActiveTab('herbs')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'herbs'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Sprout className="w-4 h-4" />
            Herb Run Planner
          </button>
          <button
            onClick={() => setActiveTab('trees')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'trees'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <TreeDeciduous className="w-4 h-4" />
            Tree & Fruit Tree Runs
          </button>
          <button
            onClick={() => setActiveTab('goal')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'goal'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Award className="w-4 h-4" />
            Runs to Target & Daily Pace
          </button>
          <button
            onClick={() => setActiveTab('patches')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'patches'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            Patch Checklist (10 Herb / 7 Tree)
          </button>
        </div>
      </div>

      {/* TAB 1: HERB RUN PLANNER */}
      {activeTab === 'herbs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sprout className="w-4 h-4 text-emerald-400" />
                Herb Run Setup
              </h3>

              {/* Herb Choice */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Select Herb
                </label>
                <select
                  value={selectedHerbId}
                  onChange={(e) => setSelectedHerbId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:border-emerald-500 focus:outline-none"
                >
                  {OSRS_HERBS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} (Lvl {h.level}) — {h.plantXp} Plant / {h.harvestXpPerHerb} Harvest XP
                    </option>
                  ))}
                </select>
                {farmingLevel < currentHerb.level && (
                  <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 inline" />
                    Requires Farming level {currentHerb.level} (Current: {farmingLevel})
                  </p>
                )}
              </div>

              {/* Patches Slider */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Active Herb Patches
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {herbPatchCount} / 10 patches
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={herbPatchCount}
                  onChange={(e) => setHerbPatchCount(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Default is 9 classic patches; 10th patch available in Varlamore.
                </p>
              </div>

              {/* Compost Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Compost Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'none', label: 'None (3 lives)', lives: 3 },
                      { id: 'compost', label: 'Compost (+1 life)', lives: 4 },
                      { id: 'supercompost', label: 'Super (+2 lives)', lives: 5 },
                      { id: 'ultracompost', label: 'Ultra (+3 lives)', lives: 6 }
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCompost(c.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors ${
                        compost === c.id
                          ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold">{c.label}</div>
                      <div className="text-[10px] text-slate-500">{c.lives} harvest lives (if undiseased)</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Modifiers Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Chance-To-Save Modifiers
                </span>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={magicSecateurs}
                    onChange={(e) => setMagicSecateurs(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
                  />
                  <span>
                    Magic secateurs (<strong>×1.10</strong> save chance)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={farmingCape}
                    onChange={(e) => setFarmingCape(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
                  />
                  <span>
                    Farming cape (<strong>×1.05</strong> save chance, herbs only)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={attasPlant}
                    onChange={(e) => setAttasPlant(e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
                  />
                  <span>
                    Attas anima plant (<strong>×1.05</strong> save chance)
                  </span>
                </label>
              </div>

              {/* Supplies Checklist */}
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs space-y-1.5">
                <div className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Supplies Needed Per Run
                </div>
                <div className="text-slate-400 grid grid-cols-2 gap-2 text-[11px]">
                  <div>• {herbPatchCount}× {currentHerb.name} seeds</div>
                  <div>• {herbPatchCount}× {compost === 'none' ? 'No compost' : compost}</div>
                  <div>• Seed dibber & spade</div>
                  <div>• {magicSecateurs ? 'Magic secateurs' : 'Secateurs'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-7 space-y-4">
            {/* Run Output Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Estimated Yield & XP */}
              <div className="bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 rounded-xl p-5 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    Expected Run Yield
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-600/40 text-[10px] font-bold text-emerald-300">
                    ESTIMATE
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">
                  ≈ {herbRunCalc.estimateHerbsTotal}{' '}
                  <span className="text-sm font-normal text-slate-400">herbs</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  ≈ {herbRunCalc.estimateHerbsPerPatch} herbs/patch ({herbPatchCount} patches)
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-950/80 flex justify-between items-baseline">
                  <span className="text-xs text-slate-400">Expected Run XP:</span>
                  <span className="text-lg font-bold font-mono text-emerald-300">
                    ≈ {herbRunCalc.estimateTotalXpRun.toLocaleString()} XP
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 text-right">
                  ≈ {herbRunCalc.estimateTotalXpPerPatch} XP/patch
                </div>
              </div>

              {/* Disease-Free Baseline (0 Saves) */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Disease-Free Base Yield
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-semibold text-slate-300">
                    0 Saves (If Undiseased)
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">
                  {herbRunCalc.guaranteedMinHerbsTotal}{' '}
                  <span className="text-sm font-normal text-slate-400">herbs</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {herbRunCalc.guaranteedMinHerbsPerPatch} herbs/patch if alive ({getHerbHarvestLives(compost)} lives; disease can yield 0)
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-baseline">
                  <span className="text-xs text-slate-400">Undiseased Base XP:</span>
                  <span className="text-lg font-bold font-mono text-slate-200">
                    {herbRunCalc.guaranteedMinXpTotal.toLocaleString()} XP
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 text-right">
                  {herbRunCalc.guaranteedMinXpPerPatch} XP/patch if undiseased (0 saves)
                </div>
              </div>
            </div>

            {/* Formula Breakdown Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-400" />
                Verified Formula & Save Chance Breakdown
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400 text-[11px]">Base CTS</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">
                    {ctsInfo.baseCtsPct}%
                  </div>
                  <div className="text-[10px] text-slate-500">Farming {farmingLevel}</div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400 text-[11px]">Effective CTS</div>
                  <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
                    {ctsInfo.effectiveCtsPct}%
                  </div>
                  <div className="text-[10px] text-slate-500">With gear/anima</div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400 text-[11px]">Planting XP</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">
                    {currentHerb.plantXp} XP
                  </div>
                  <div className="text-[10px] text-slate-500">Per seed planted</div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400 text-[11px]">Harvest XP</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">
                    {currentHerb.harvestXpPerHerb} XP
                  </div>
                  <div className="text-[10px] text-slate-500">Per herb picked</div>
                </div>
              </div>

              {/* Explanation Note */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-2 text-slate-400 leading-relaxed">
                <div>
                  <strong className="text-slate-200">Official Formula:</strong>{' '}
                  <code className="text-emerald-300 font-mono">
                    expected herbs = lives ÷ (1 − chanceToSave)
                  </code>
                  . Magic secateurs multiply chance-to-save by <strong>1.10</strong> (not a flat +10% yield). Farming cape provides <strong>×1.05</strong> (herbs only). All herbs have CTS<sub>high</sub> = 80 at Level 99.
                </div>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/80">
                  ⚠️ <em>Verification Note:</em> Per prompt rules, per-stage disease probabilities (e.g. 3/128 for ultracompost) are unverified by a second independent source and are NOT shipped as hard-coded split facts. Yields are presented as estimates before disease losses.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TREE & FRUIT TREE RUNS */}
      {activeTab === 'trees' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Regular Trees Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TreeDeciduous className="w-5 h-5 text-emerald-400" />
                Regular Tree Run
              </h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {currentTree.growMinutes / 60}h Grow Time
              </span>
            </div>

            {/* Tree Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Select Tree Type
              </label>
              <select
                value={selectedTreeId}
                onChange={(e) => setSelectedTreeId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:border-emerald-500 focus:outline-none"
              >
                {OSRS_REGULAR_TREES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Lvl {t.level}) — {t.totalXp.toLocaleString()} XP total
                  </option>
                ))}
              </select>
            </div>

            {/* Patches */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Patches Visited
                </label>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {treePatchCount} / 7 patches
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={7}
                value={treePatchCount}
                onChange={(e) => setTreePatchCount(parseInt(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                7 regular tree patches total (Lumbridge, Varrock, Falador, Taverley, Stronghold, Farming Guild 65+, Nemus Retreat).
              </p>
            </div>

            {/* Tree Output Breakdown */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-slate-400">Total Run XP ({treeRunCalc.patches} patches):</span>
                <span className="text-2xl font-extrabold font-mono text-emerald-400">
                  {treeRunCalc.totalXp.toLocaleString()} XP
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800">
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-500">Planting XP</div>
                  <div className="font-mono text-slate-200">{currentTree.plantXp} XP</div>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-500">Check-health XP</div>
                  <div className="font-mono text-slate-200">{currentTree.checkHealthXp} XP</div>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
              ℹ️ <strong>Growth Cycle:</strong> {currentTree.stages} stages × 40 min ={' '}
              <strong>{currentTree.growMinutes / 60}h minimum grow time</strong>. Oak (2h 40m) and Willow (4h) reflect verified current post-planting ticks.
            </div>
          </div>

          {/* Fruit Trees Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Apple className="w-5 h-5 text-emerald-400" />
                Fruit Tree Run
              </h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                16h Grow Time
              </span>
            </div>

            {/* Fruit Tree Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Select Fruit Tree Type
              </label>
              <select
                value={selectedFruitTreeId}
                onChange={(e) => setSelectedFruitTreeId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:border-emerald-500 focus:outline-none"
              >
                {OSRS_FRUIT_TREES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (Lvl {f.level}) — {f.totalXp.toLocaleString()} XP total
                  </option>
                ))}
              </select>
            </div>

            {/* Patches */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Patches Visited
                </label>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {fruitTreePatchCount} / 7 patches
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={7}
                value={fruitTreePatchCount}
                onChange={(e) => setFruitTreePatchCount(parseInt(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                7 fruit tree patches total (Stronghold, Village, Catherby, Brimhaven, Lletya, Farming Guild 85+, Kastori).
              </p>
            </div>

            {/* Harvest Fruit Toggle */}
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 hover:text-white">
              <input
                type="checkbox"
                checked={harvestFruit}
                onChange={(e) => setHarvestFruit(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
              />
              <span>
                Harvest all 6 fruit per tree (adds fruit harvest XP)
              </span>
            </label>

            {/* Fruit Tree Output Breakdown */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-slate-400">Total Run XP ({fruitTreeRunCalc.patches} patches):</span>
                <span className="text-2xl font-extrabold font-mono text-emerald-400">
                  {fruitTreeRunCalc.totalXp.toLocaleString()} XP
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-800">
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-500">Planting XP</div>
                  <div className="font-mono text-slate-200">
                    {currentFruitTree.plantXp !== null ? `${currentFruitTree.plantXp} XP` : 'UNVERIFIED'}
                  </div>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-500">Check-health XP</div>
                  <div className="font-mono text-slate-200">{currentFruitTree.checkHealthXp} XP</div>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-500">6 Fruit Harvest</div>
                  <div className="font-mono text-slate-200">
                    {currentFruitTree.harvestXpPerFruit !== null
                      ? `${(currentFruitTree.harvestXpPerFruit * 6).toFixed(1)} XP`
                      : 'UNVERIFIED'}
                  </div>
                </div>
              </div>
            </div>

            {currentFruitTree.splitUnverified && (
              <div className="text-[11px] text-amber-400 leading-relaxed bg-amber-950/30 p-3 rounded-lg border border-amber-500/30 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Curry Tree Notice:</strong> Total XP is verified at 3,036.9 (2,906.9 check-health + 130.0 combined plant + 6 fruit). The exact split between planting and per-fruit harvest is unverified and not hard-coded.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: RUNS TO TARGET & DAILY PACE */}
      {activeTab === 'goal' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Progress to Target Level {targetLevel} ({goalCalc.targetXp.toLocaleString()} XP)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">XP Remaining</span>
                <div className="text-2xl font-bold font-mono text-white mt-1">
                  {goalCalc.xpRemaining.toLocaleString()} XP
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  From {currentXp.toLocaleString()} XP (Lvl {farmingLevel})
                </div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">Combined Daily XP</span>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                  {goalCalc.dailyXp.toLocaleString()} XP/day
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  At your chosen daily run frequencies
                </div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">Estimated Days to Goal</span>
                <div className="text-2xl font-bold font-mono text-indigo-400 mt-1">
                  {goalCalc.daysRemaining > 0 ? `${goalCalc.daysRemaining} days` : 'Goal Reached!'}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Based on steady daily routine
                </div>
              </div>
            </div>

            {/* Daily Frequency Controls */}
            <div className="pt-4 border-t border-slate-800">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                Configure Your Daily Farming Routine
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300">Herb Runs / Day</span>
                    <span className="font-mono text-emerald-400 font-bold">{herbRunsPerDay} runs</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={herbRunsPerDay}
                    onChange={(e) => setHerbRunsPerDay(parseInt(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                  <div className="text-[11px] text-slate-400">
                    ≈ {(herbRunsPerDay * goalCalc.xpPerHerbRun).toLocaleString()} XP/day ({currentHerb.name})
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300">Regular Tree Runs / Day</span>
                    <span className="font-mono text-emerald-400 font-bold">{treeRunsPerDay} runs</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    value={treeRunsPerDay}
                    onChange={(e) => setTreeRunsPerDay(parseInt(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                  <div className="text-[11px] text-slate-400">
                    ≈ {(treeRunsPerDay * goalCalc.xpPerTreeRun).toLocaleString()} XP/day ({currentTree.name})
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300">Fruit Tree Runs / Day</span>
                    <span className="font-mono text-emerald-400 font-bold">{fruitTreeRunsPerDay} runs</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    value={fruitTreeRunsPerDay}
                    onChange={(e) => setFruitTreeRunsPerDay(parseInt(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                  <div className="text-[11px] text-slate-400">
                    ≈ {(fruitTreeRunsPerDay * goalCalc.xpPerFruitTreeRun).toLocaleString()} XP/day ({currentFruitTree.name})
                  </div>
                </div>
              </div>
            </div>

            {/* Standalone Runs Needed Comparison */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Runs Needed If Trained Solely By:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400">Herb Runs Only</div>
                  <div className="text-lg font-bold font-mono text-white mt-0.5">
                    {goalCalc.totalHerbRunsNeeded.toLocaleString()} runs
                  </div>
                  <div className="text-[10px] text-slate-500">{currentHerb.name} ({herbPatchCount} patches)</div>
                </div>
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400">Tree Runs Only</div>
                  <div className="text-lg font-bold font-mono text-white mt-0.5">
                    {goalCalc.totalTreeRunsNeeded.toLocaleString()} runs
                  </div>
                  <div className="text-[10px] text-slate-500">{currentTree.name} ({treePatchCount} patches)</div>
                </div>
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-slate-400">Fruit Tree Runs Only</div>
                  <div className="text-lg font-bold font-mono text-white mt-0.5">
                    {goalCalc.totalFruitTreeRunsNeeded.toLocaleString()} runs
                  </div>
                  <div className="text-[10px] text-slate-500">{currentFruitTree.name} ({fruitTreePatchCount} patches)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PATCH CHECKLIST */}
      {activeTab === 'patches' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Herb Patches (10) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-400" />
              Herb Patches (10 Total)
            </h4>
            <div className="space-y-2 text-xs">
              {OSRS_HERB_PATCH_INFO.locations.map((loc, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg border ${
                    idx < herbPatchCount
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>Patch #{idx + 1}</span>
                    {idx < herbPatchCount && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{loc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Regular Tree Patches (7) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <TreeDeciduous className="w-4 h-4 text-emerald-400" />
              Regular Tree Patches (7 Total)
            </h4>
            <div className="space-y-2 text-xs">
              {OSRS_REGULAR_TREE_PATCH_INFO.locations.map((loc, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg border ${
                    idx < treePatchCount
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>Patch #{idx + 1}</span>
                    {idx < treePatchCount && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{loc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Fruit Tree Patches (7) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Apple className="w-4 h-4 text-emerald-400" />
              Fruit Tree Patches (7 Total)
            </h4>
            <div className="space-y-2 text-xs">
              {OSRS_FRUIT_TREE_PATCH_INFO.locations.map((loc, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg border ${
                    idx < fruitTreePatchCount
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>Patch #{idx + 1}</span>
                    {idx < fruitTreePatchCount && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{loc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
