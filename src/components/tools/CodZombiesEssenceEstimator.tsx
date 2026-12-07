/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Skull,
  Coins,
  Wrench,
  Target,
  Clock,
  RotateCcw,
  Copy,
  Check,
  Shield,
  HelpCircle,
  Crosshair,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  calculateZombiesEstimator,
  PAP_TIER_COSTS,
  RARITY_STEP_COSTS,
  ALL_13_PERKS_TOTAL_ESSENCE,
} from '../../data/codZombiesData';

export default function CodZombiesEssenceEstimator() {
  const [targetEssenceInput, setTargetEssenceInput] = useState<string>('30900');
  const [targetSalvageInput, setTargetSalvageInput] = useState<string>('16750');

  // STRICT RULE: No earn-rate defaults may appear — earn rates are user inputs only.
  const [essencePerKillInput, setEssencePerKillInput] = useState<string>('');
  const [salvagePerKillInput, setSalvagePerKillInput] = useState<string>('');

  // Optional per-round inputs
  const [essencePerRoundInput, setEssencePerRoundInput] = useState<string>('');
  const [salvagePerRoundInput, setSalvagePerRoundInput] = useState<string>('');

  const [copied, setCopied] = useState<boolean>(false);

  const parsedTargetEssence = useMemo(() => {
    const v = parseInt(targetEssenceInput.replace(/,/g, ''), 10);
    return isNaN(v) || v < 0 ? 0 : v;
  }, [targetEssenceInput]);

  const parsedTargetSalvage = useMemo(() => {
    const v = parseInt(targetSalvageInput.replace(/,/g, ''), 10);
    return isNaN(v) || v < 0 ? 0 : v;
  }, [targetSalvageInput]);

  const parsedEssencePerKill = useMemo(() => {
    const v = parseFloat(essencePerKillInput.replace(/,/g, ''));
    return isNaN(v) || v <= 0 ? null : v;
  }, [essencePerKillInput]);

  const parsedSalvagePerKill = useMemo(() => {
    const v = parseFloat(salvagePerKillInput.replace(/,/g, ''));
    return isNaN(v) || v <= 0 ? null : v;
  }, [salvagePerKillInput]);

  const parsedEssencePerRound = useMemo(() => {
    const v = parseFloat(essencePerRoundInput.replace(/,/g, ''));
    return isNaN(v) || v <= 0 ? null : v;
  }, [essencePerRoundInput]);

  const parsedSalvagePerRound = useMemo(() => {
    const v = parseFloat(salvagePerRoundInput.replace(/,/g, ''));
    return isNaN(v) || v <= 0 ? null : v;
  }, [salvagePerRoundInput]);

  const estimation = useMemo(() => {
    return calculateZombiesEstimator({
      targetEssence: parsedTargetEssence,
      targetSalvage: parsedTargetSalvage,
      essencePerKill: parsedEssencePerKill,
      salvagePerKill: parsedSalvagePerKill,
      essencePerRound: parsedEssencePerRound,
      salvagePerRound: parsedSalvagePerRound,
    });
  }, [
    parsedTargetEssence,
    parsedTargetSalvage,
    parsedEssencePerKill,
    parsedSalvagePerKill,
    parsedEssencePerRound,
    parsedSalvagePerRound,
  ]);

  const handleReset = () => {
    setTargetEssenceInput('30900');
    setTargetSalvageInput('16750');
    setEssencePerKillInput('');
    setSalvagePerKillInput('');
    setEssencePerRoundInput('');
    setSalvagePerRoundInput('');
  };

  const handleCopy = () => {
    const lines = [
      `[Black Ops 7 Zombies Essence & Salvage Estimation (Standard Mode)]`,
      `Target Essence: ${parsedTargetEssence.toLocaleString()} Essence`,
      parsedEssencePerKill
        ? `Essence Kills Needed: ${estimation.essenceKillsNeeded?.toLocaleString()} kills (@ ${parsedEssencePerKill}/kill)`
        : `Essence Kills: (enter average Essence per kill)`,
      parsedEssencePerRound
        ? `Essence Rounds Needed: ${estimation.essenceRoundsNeeded?.toLocaleString()} rounds (@ ${parsedEssencePerRound}/round)`
        : '',
      `Target Salvage: ${parsedTargetSalvage.toLocaleString()} Salvage`,
      parsedSalvagePerKill
        ? `Salvage Kills Needed: ${estimation.salvageKillsNeeded?.toLocaleString()} kills (@ ${parsedSalvagePerKill}/kill)`
        : `Salvage Kills: (enter average Salvage per kill)`,
      parsedSalvagePerRound
        ? `Salvage Rounds Needed: ${estimation.salvageRoundsNeeded?.toLocaleString()} rounds (@ ${parsedSalvagePerRound}/round)`
        : '',
      `Calculated on GamingToolsHub.com/tools/cod-zombies-essence-estimator`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(lines);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                <Skull className="w-3.5 h-3.5" />
                Black Ops 7 round-based Zombies, standard mode
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">Zombies Essence & Salvage Estimator</h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Calculate exact kills and rounds needed to afford any weapon upgrade, Pack-a-Punch tier, perk ladder, or
              Arsenal rarity based on your custom session earn rates.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
              title="Reset inputs"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Informative Rate Architecture Notice */}
        <div className="mt-4 p-3.5 rounded-xl bg-violet-950/30 border border-violet-800/40 text-xs text-violet-200/90 leading-relaxed flex items-start gap-3">
          <Shield className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white">Why Earn Rates Are User Inputs:</span> In Black Ops 7
            round-based Zombies (standard mode), Essence per kill varies by elimination type (body shots, critical headshots,
            melee knife kills, or lethal equipment), while Salvage drops are chance-based random item pickups from defeated
            undead. Because the game has no single fixed earn rate, you type in your observed average rates to compute exact
            kills and rounds.
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Targets & Earn Rate Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Target Currencies Card */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Target className="w-5 h-5 text-violet-400" />
              <div>
                <h3 className="font-semibold text-white">Target Currency Goals</h3>
                <p className="text-xs text-slate-400">
                  Enter target amounts or tap quick-fill buttons from verified upgrade costs.
                </p>
              </div>
            </div>

            {/* Target Essence */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-violet-400" />
                  Target Essence
                </label>
                <span className="text-xs font-mono font-bold text-violet-400">
                  {parsedTargetEssence.toLocaleString()} Essence
                </span>
              </div>
              <input
                type="text"
                value={targetEssenceInput}
                onChange={(e) => setTargetEssenceInput(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
              {/* Quick Fill Essence */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-slate-400 mr-1">Quick-fill:</span>
                <button
                  type="button"
                  onClick={() => setTargetEssenceInput('50000')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  PaP III (50,000)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetEssenceInput('30900')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  PaP I+II + 3 Perks + 2 Box (30,900)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetEssenceInput('100000')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  Both PaP III (100,000)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetEssenceInput('71500')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  All 13 Perks (71,500)
                </button>
              </div>
            </div>

            {/* Target Salvage */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-amber-400" />
                  Target Salvage
                </label>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {parsedTargetSalvage.toLocaleString()} Salvage
                </span>
              </div>
              <input
                type="text"
                value={targetSalvageInput}
                onChange={(e) => setTargetSalvageInput(e.target.value)}
                placeholder="e.g. 16750"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {/* Quick Fill Salvage */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-slate-400 mr-1">Quick-fill:</span>
                <button
                  type="button"
                  onClick={() => setTargetSalvageInput('16750')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  Legendary (16,750)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetSalvageInput('17250')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  Legendary + Ammo Mod (17,250)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetSalvageInput('34500')}
                  className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 font-mono"
                >
                  Both Weapons Full (34,500)
                </button>
              </div>
            </div>
          </div>

          {/* User Earn Rate Inputs Card (Strict: empty by default, no pre-filled rates) */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Crosshair className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-semibold text-white">Your Earn Rates</h3>
                <p className="text-xs text-slate-400">
                  Every earn rate is typed directly by you. No averages are hardcoded or pre-filled.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Average Essence Per Kill <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={essencePerKillInput}
                  onChange={(e) => setEssencePerKillInput(e.target.value)}
                  placeholder="e.g. 90 (user input)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="text-[11px] text-slate-400">Quick set:</span>
                  {[75, 90, 115].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setEssencePerKillInput(val.toString())}
                      className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Average Salvage Per Kill <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={salvagePerKillInput}
                  onChange={(e) => setSalvagePerKillInput(e.target.value)}
                  placeholder="e.g. 25 (user input)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="text-[11px] text-slate-400">Quick set:</span>
                  {[15, 20, 25, 30].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSalvagePerKillInput(val.toString())}
                      className="px-2 py-0.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Per-Round Rates */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Optional: Average Currency Per Round
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Essence Per Round (Optional)</label>
                  <input
                    type="text"
                    value={essencePerRoundInput}
                    onChange={(e) => setEssencePerRoundInput(e.target.value)}
                    placeholder="e.g. 3500 (optional)"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Salvage Per Round (Optional)</label>
                  <input
                    type="text"
                    value={salvagePerRoundInput}
                    onChange={(e) => setSalvagePerRoundInput(e.target.value)}
                    placeholder="e.g. 800 (optional)"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Estimations Output (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/40 border border-violet-500/30 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Required Elimination Projections
              </span>
              <span className="text-xs text-slate-400 font-mono">Standard Mode</span>
            </div>

            {/* Essence Output Card */}
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-violet-400" />
                  Essence Goal
                </span>
                <span className="text-xs font-mono text-violet-300 font-bold">
                  {parsedTargetEssence.toLocaleString()} Essence
                </span>
              </div>

              <div className="text-3xl font-extrabold text-violet-300 tracking-tight font-mono">
                {estimation.essenceKillsNeeded !== null ? (
                  <>
                    {estimation.essenceKillsNeeded.toLocaleString()}{' '}
                    <span className="text-sm font-sans font-semibold text-slate-400">kills</span>
                  </>
                ) : (
                  <span className="text-sm font-sans text-slate-500">Enter per-kill rate</span>
                )}
              </div>

              {estimation.essenceRoundsNeeded !== null && (
                <div className="text-xs text-slate-400 pt-1 border-t border-slate-700/60 flex items-center justify-between font-mono">
                  <span>Rounds Needed:</span>
                  <span className="text-white font-bold">{estimation.essenceRoundsNeeded.toLocaleString()} rounds</span>
                </div>
              )}
            </div>

            {/* Salvage Output Card */}
            <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-amber-400" />
                  Salvage Goal
                </span>
                <span className="text-xs font-mono text-amber-300 font-bold">
                  {parsedTargetSalvage.toLocaleString()} Salvage
                </span>
              </div>

              <div className="text-3xl font-extrabold text-amber-400 tracking-tight font-mono">
                {estimation.salvageKillsNeeded !== null ? (
                  <>
                    {estimation.salvageKillsNeeded.toLocaleString()}{' '}
                    <span className="text-sm font-sans font-semibold text-slate-400">kills</span>
                  </>
                ) : (
                  <span className="text-sm font-sans text-slate-500">Enter per-kill rate</span>
                )}
              </div>

              {estimation.salvageRoundsNeeded !== null && (
                <div className="text-xs text-slate-400 pt-1 border-t border-slate-700/60 flex items-center justify-between font-mono">
                  <span>Rounds Needed:</span>
                  <span className="text-white font-bold">{estimation.salvageRoundsNeeded.toLocaleString()} rounds</span>
                </div>
              )}
            </div>

            {/* Status note */}
            {parsedEssencePerKill === null || parsedSalvagePerKill === null ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                <span className="font-semibold">Rate Input Required:</span> Please enter your average Essence and Salvage
                earned per kill on the left to compute exact zombie elimination counts.
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 text-xs text-slate-300 space-y-1">
                <div className="flex justify-between font-mono">
                  <span className="text-slate-400">Essence Rate:</span>
                  <span className="text-violet-300 font-semibold">{parsedEssencePerKill} Essence/kill</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span className="text-slate-400">Salvage Rate:</span>
                  <span className="text-amber-300 font-semibold">{parsedSalvagePerKill} Salvage/kill</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition shadow-lg shadow-violet-600/30"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  Copied Estimation to Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Elimination Estimation
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
