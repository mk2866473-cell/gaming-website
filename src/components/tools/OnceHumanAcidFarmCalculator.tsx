/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Zap, Droplet, AlertTriangle, Sparkles, Gauge, Layers, Info
} from 'lucide-react';

export default function OnceHumanAcidFarmCalculator() {
  // Territory pump source setup:
  // Pumps placed in Polluted Water zones extract Polluted Water; pumps on clean water/soil extract Dirty Water for Purified Water.
  const [pollutedPumps, setPollutedPumps] = useState<number>(8); // Water pumps extracting Polluted Water (10W each)
  const [cleanPumps, setCleanPumps] = useState<number>(2); // Water pumps / Rain collectors for Purified Water (10W each)
  const [purifierCount, setPurifierCount] = useState<number>(2); // Reverse Osmosis / Water Purifiers (10W each)
  const [barrelCount, setBarrelCount] = useState<number>(2); // Brewing Barrels (10W each)

  // Power generators
  const [solarCount, setSolarCount] = useState<number>(6); // 15W base / 25W perk (daytime) or ~20W modeled
  const [deviantGenCount, setDeviantGenCount] = useState<number>(3); // 35W constant
  const [biomassCount, setBiomassCount] = useState<number>(0); // 25W

  // Memetic Specialization perks
  const [hasSulfurChemist, setHasSulfurChemist] = useState<boolean>(false);
  const [sulfurCraftsPerDay, setSulfurCraftsPerDay] = useState<number>(200); // 5 Sulfur + 50 EL -> 1 Acid
  const [hasSolarEfficiency, setHasSolarEfficiency] = useState<boolean>(false); // +10W per solar panel
  const [estMarketPriceEl, setEstMarketPriceEl] = useState<number>(80);

  const calculations = useMemo(() => {
    // 1. Power Grid (Standard Once Human wattages: Pump 10W, Purifier 10W, Barrel 10W)
    const solarWattage = hasSolarEfficiency ? 25 : 15;
    const totalPowerGen = solarCount * solarWattage + deviantGenCount * 35 + biomassCount * 25;
    const pumpPowerReq = (pollutedPumps + cleanPumps) * 10;
    const purifierPowerReq = purifierCount * 10;
    const barrelPowerReq = barrelCount * 10;
    const totalPowerReq = pumpPowerReq + purifierPowerReq + barrelPowerReq;
    const powerSurplus = totalPowerGen - totalPowerReq;
    const isBrownout = powerSurplus < 0;

    // 2. Real Once Human Extraction & Conversion Rates:
    // - Water Pump cycle: ~1 unit every 5 minutes = 12 units/hr per pump
    // - Reverse Osmosis / Water Purifier:
    //   * 2 Polluted Water -> 1 Impure Acid (~10s per craft -> up to 360 Impure Acid/hr per purifier max throughput)
    //   * 1 Dirty Water -> 1 Purified Water
    // - Brewing Barrel:
    //   * 10 Impure Acid + 10 Purified Water -> 1 Pure Acid (approx. 5 minutes = 12 Pure Acid/hr per barrel)
    const pumpRatePerHour = 12;
    const pollutedWaterPerHour = pollutedPumps * pumpRatePerHour;
    const dirtyWaterPerHour = cleanPumps * pumpRatePerHour;

    // Purifier throughput (each purifier handles Polluted Water & Dirty Water slots; conservatively 360 inputs/hr max)
    const purifierInputCapPerHour = purifierCount * 360;
    const totalRawInputsPerHour = pollutedWaterPerHour + dirtyWaterPerHour;
    const processRatio =
      totalRawInputsPerHour > purifierInputCapPerHour && totalRawInputsPerHour > 0
        ? purifierInputCapPerHour / totalRawInputsPerHour
        : 1;

    // 2 Polluted Water -> 1 Impure Acid
    const impureAcidProducedPerHour = (pollutedWaterPerHour * processRatio) / 2;
    // 1 Dirty Water -> 1 Purified Water (note: Pure Water is also needed at 10 per 1 Pure Acid!)
    const purifiedWaterProducedPerHour = dirtyWaterPerHour * processRatio;

    // Brewing Barrel fermentation capacity:
    // 10 Impure Acid + 10 Purified Water -> 1 Pure Acid in ~5 mins = up to 12 Pure Acid/hr per barrel
    // That requires up to 120 Impure Acid + 120 Purified Water/hr per barrel
    const barrelPureAcidCapPerHour = barrelCount * 12;
    const acidLimitedByImpure = impureAcidProducedPerHour / 10;
    const acidLimitedByWater = purifiedWaterProducedPerHour / 10;

    const barrelAcidOutputPerHour = isBrownout
      ? 0
      : Math.min(barrelPureAcidCapPerHour, acidLimitedByImpure, acidLimitedByWater);

    // 3. Sulfur Chemist: 5 Sulfur + 50 EL -> 1 Pure Acid at Synthesis Bench
    const sulfurAcidPerHour = hasSulfurChemist ? sulfurCraftsPerDay / 24 : 0;

    const totalAcidPerHour = Math.round((barrelAcidOutputPerHour + sulfurAcidPerHour) * 10) / 10;
    const totalAcidPerDay = Math.round(totalAcidPerHour * 24);
    const totalAcidPerWeek = totalAcidPerDay * 7;
    const energyLinksDaily = totalAcidPerDay * estMarketPriceEl;

    // Bottlenecks
    const bottlenecks: string[] = [];
    if (isBrownout) {
      bottlenecks.push(
        `Power deficit: Missing ${Math.abs(powerSurplus)}W! Unpowered pumps/purifiers/barrels will halt Acid production.`
      );
    }
    if (totalRawInputsPerHour > purifierInputCapPerHour) {
      bottlenecks.push(
        `Purifier bottleneck: Pumps produce ${totalRawInputsPerHour} water units/hr, exceeding Purifier cap (${purifierInputCapPerHour}/hr).`
      );
    }
    if (purifiedWaterProducedPerHour < impureAcidProducedPerHour) {
      bottlenecks.push(
        `Purified Water shortage: Each Pure Acid needs 10 Impure Acid AND 10 Purified Water. Add clean Water Pumps or Rainwater Collectors to match (${impureAcidProducedPerHour.toFixed(
          1
        )} Impure Acid/hr vs ${purifiedWaterProducedPerHour.toFixed(1)} Purified Water/hr).`
      );
    }
    if (Math.min(acidLimitedByImpure, acidLimitedByWater) > barrelPureAcidCapPerHour) {
      bottlenecks.push(
        `Brewing Barrel bottleneck: Barrels cap at ${barrelPureAcidCapPerHour} Pure Acid/hr (12/hr per barrel). Add more Brewing Barrels.`
      );
    }

    return {
      totalPowerGen,
      totalPowerReq,
      powerSurplus,
      isBrownout,
      pollutedWaterPerHour,
      dirtyWaterPerHour,
      impureAcidProducedPerHour: Math.round(impureAcidProducedPerHour * 10) / 10,
      purifiedWaterProducedPerHour: Math.round(purifiedWaterProducedPerHour * 10) / 10,
      barrelAcidOutputPerHour: Math.round(barrelAcidOutputPerHour * 10) / 10,
      sulfurAcidPerHour: Math.round(sulfurAcidPerHour * 10) / 10,
      totalAcidPerHour,
      totalAcidPerDay,
      totalAcidPerWeek,
      energyLinksDaily,
      bottlenecks
    };
  }, [
    pollutedPumps,
    cleanPumps,
    purifierCount,
    barrelCount,
    solarCount,
    deviantGenCount,
    biomassCount,
    hasSulfurChemist,
    sulfurCraftsPerDay,
    hasSolarEfficiency,
    estMarketPriceEl
  ]);

  return (
    <div className="space-y-8">
      {/* Overview Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
              <Droplet className="w-4 h-4 text-emerald-400" />
              <span>Once Human Acid Automation Calculator</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Base Power Grid & Acid Farming Calculator
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Verified conversion chain: <strong>2 Polluted Water → 1 Impure Acid</strong>, then{' '}
              <strong>10 Impure Acid + 10 Purified Water → 1 Pure Acid</strong> (~5 min / 12/hr per Brewing Barrel).
            </p>
          </div>

          <div className="flex flex-wrap gap-3 bg-slate-950/80 border border-emerald-500/40 rounded-xl p-4">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-2xl font-black text-emerald-400">+{calculations.totalAcidPerDay}</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Pure Acid / 24h</div>
            </div>
            <div className="text-center px-3">
              <div className="text-2xl font-black text-amber-400">~{calculations.energyLinksDaily.toLocaleString()}</div>
              <div className="text-[11px] text-slate-400 font-semibold uppercase">Est. Vendor EL / 24h</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottleneck Warning Banner */}
      {calculations.bottlenecks.length > 0 && (
        <div className="bg-rose-950/80 border border-rose-500/50 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Production Bottlenecks & Alerts:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs text-rose-200">
            {calculations.bottlenecks.map((warn, i) => (
              <li key={i}>{warn}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Grid: Inputs & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Pump Placement */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <span>1. Water Pump Split (Polluted vs. Clean Water)</span>
            </h3>
            <p className="text-xs text-slate-400">
              In-game, Water Pumps placed in a Polluted Zone extract ~12 Polluted Water/hr each, while pumps in clean water/soil extract ~12 Dirty Water/hr (refined 1:1 into Purified Water). Both 10 Impure Acid and 10 Purified Water are required per Pure Acid.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Polluted Zone Pumps</span>
                  <span className="text-purple-400 font-bold font-mono">{pollutedPumps} units</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={pollutedPumps}
                  onChange={(e) => setPollutedPumps(Math.max(0, Number(e.target.value)))}
                  className="w-full accent-purple-400"
                />
                <div className="text-[11px] text-slate-500">
                  {pollutedPumps * 12} Polluted Water/hr • {pollutedPumps * 10}W
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Clean Water Pumps</span>
                  <span className="text-cyan-400 font-bold font-mono">{cleanPumps} units</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={cleanPumps}
                  onChange={(e) => setCleanPumps(Math.max(0, Number(e.target.value)))}
                  className="w-full accent-cyan-400"
                />
                <div className="text-[11px] text-slate-500">
                  {cleanPumps * 12} Dirty/Purified Water/hr • {cleanPumps * 10}W
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Purifiers & Brewing Barrels */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>2. Refining & Fermentation Facilities</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Water Purifiers (Osmosis)</span>
                  <span className="text-cyan-400 font-bold font-mono">{purifierCount} units</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={purifierCount}
                  onChange={(e) => setPurifierCount(Math.max(1, Number(e.target.value)))}
                  className="w-full accent-cyan-400"
                />
                <div className="text-[11px] text-slate-500">10W each • 2 Polluted → 1 Impure Acid</div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Brewing Barrels</span>
                  <span className="text-emerald-400 font-bold font-mono">{barrelCount} units</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={16}
                  value={barrelCount}
                  onChange={(e) => setBarrelCount(Math.max(1, Number(e.target.value)))}
                  className="w-full accent-emerald-400"
                />
                <div className="text-[11px] text-slate-500">10W each • Up to 12 Pure Acid/hr per barrel</div>
              </div>
            </div>
          </div>

          {/* Section 3: Power Grid Generators */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>3. Territory Power Generators</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Solar Generators</span>
                  <span className="text-amber-400 font-bold">
                    {solarCount} ({solarCount * (hasSolarEfficiency ? 25 : 15)}W)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={solarCount}
                  onChange={(e) => setSolarCount(Math.max(0, Number(e.target.value)))}
                  className="w-full accent-amber-400"
                />
                <div className="text-[11px] text-slate-500">
                  {hasSolarEfficiency ? '25W (Perk)' : '15W base'} per generator
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Deviant Generators</span>
                  <span className="text-purple-400 font-bold">
                    {deviantGenCount} ({deviantGenCount * 35}W)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={deviantGenCount}
                  onChange={(e) => setDeviantGenCount(Math.max(0, Number(e.target.value)))}
                  className="w-full accent-purple-400"
                />
                <div className="text-[11px] text-slate-500">35W continuous power</div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-semibold">Biomass Generators</span>
                  <span className="text-emerald-400 font-bold">
                    {biomassCount} ({biomassCount * 25}W)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={biomassCount}
                  onChange={(e) => setBiomassCount(Math.max(0, Number(e.target.value)))}
                  className="w-full accent-emerald-400"
                />
                <div className="text-[11px] text-slate-500">25W (consumes wood/biofuel)</div>
              </div>
            </div>
          </div>

          {/* Section 4: Memetic Specializations & Market Estimate */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>4. Memetic Perks & Server Market Price</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-purple-500/50">
                <input
                  type="checkbox"
                  checked={hasSolarEfficiency}
                  onChange={(e) => setHasSolarEfficiency(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-500"
                />
                <div className="text-xs">
                  <div className="font-bold text-white">Solar Panel Output Boost</div>
                  <div className="text-slate-400">+10W power per generator</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-purple-500/50">
                <input
                  type="checkbox"
                  checked={hasSulfurChemist}
                  onChange={(e) => setHasSulfurChemist(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-emerald-500"
                />
                <div className="text-xs">
                  <div className="font-bold text-white">Sulfur Chemist</div>
                  <div className="text-slate-400">5 Sulfur + 50 EL → 1 Acid</div>
                </div>
              </label>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <label className="text-[11px] text-slate-400 font-semibold block">
                  Server Vending Price (EL/Acid, Est.):
                </label>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={estMarketPriceEl}
                  onChange={(e) => setEstMarketPriceEl(Math.max(10, Math.min(500, Number(e.target.value) || 80)))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-mono text-amber-400 font-bold"
                />
              </div>
            </div>

            {hasSulfurChemist && (
              <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-xl space-y-2 mt-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-purple-300 font-semibold">Sulfur Chemist Crafts / 24h:</span>
                  <span className="text-amber-400 font-bold">{sulfurCraftsPerDay} Acid crafts</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={50}
                  value={sulfurCraftsPerDay}
                  onChange={(e) => setSulfurCraftsPerDay(Number(e.target.value))}
                  className="w-full accent-purple-400"
                />
                <div className="text-[11px] text-slate-400 flex justify-between">
                  <span>Requires: {(sulfurCraftsPerDay * 5).toLocaleString()} Sulfur</span>
                  <span>Fee: {(sulfurCraftsPerDay * 50).toLocaleString()} EL</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Output Analytics Card */}
        <div className="space-y-6">
          <div
            className={`p-5 rounded-2xl border shadow-xl ${
              calculations.isBrownout
                ? 'bg-rose-950/80 border-rose-500/60'
                : 'bg-slate-900/90 border-emerald-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Base Power Grid</span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  calculations.isBrownout ? 'bg-rose-600 text-white' : 'bg-emerald-500/20 text-emerald-400'
                }`}
              >
                {calculations.isBrownout ? 'BROWNOUT' : 'GRID STABLE'}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Power Generated:</span>
                <span className="text-amber-400 font-bold font-mono">{calculations.totalPowerGen}W</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Power Required:</span>
                <span className="text-cyan-400 font-bold font-mono">{calculations.totalPowerReq}W</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold">
                <span className="text-slate-300">Net Balance:</span>
                <span className={`font-mono ${calculations.powerSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {calculations.powerSurplus >= 0
                    ? `+${calculations.powerSurplus}W Surplus`
                    : `${calculations.powerSurplus}W Deficit`}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Hourly Material Flow
            </h4>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Polluted Water:</span>
                <span className="text-purple-300 font-mono font-semibold">{calculations.pollutedWaterPerHour} / hr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Impure Acid (2:1):</span>
                <span className="text-amber-300 font-mono font-semibold">
                  {calculations.impureAcidProducedPerHour} / hr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Purified Water (1:1):</span>
                <span className="text-cyan-300 font-mono font-semibold">
                  {calculations.purifiedWaterProducedPerHour} / hr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Barrel Acid (10+10→1):</span>
                <span className="text-emerald-400 font-mono font-semibold">
                  {calculations.barrelAcidOutputPerHour} / hr
                </span>
              </div>
              {hasSulfurChemist && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Sulfur Chemist Acid:</span>
                  <span className="text-emerald-300 font-mono font-semibold">+{calculations.sulfurAcidPerHour} / hr</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-2xl font-black text-emerald-400 font-mono">{calculations.totalAcidPerHour}</div>
                <div className="text-[11px] text-slate-400 uppercase font-semibold">Total Pure Acid / Hour</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-2xl font-black text-emerald-300 font-mono">
                  {calculations.totalAcidPerWeek.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400 uppercase font-semibold">Estimated Acid / Week</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Modeled steady-state rates assume uninterrupted water storage piping & active power. Player vending EL prices vary by server economy.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
