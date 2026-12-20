/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Award, Shield, RotateCcw, Copy, Check, Info, 
  TrendingUp, Zap, ChevronRight, AlertCircle, Layers, Sliders,
  Coins, DollarSign, Wallet, Scale, ArrowDownRight, ArrowUpRight
} from 'lucide-react';

export default function WuwaShellCreditOptimizer() {
  const [currentCredits, setCurrentCredits] = useState<number>(850000);
  const [charLevelTarget, setCharLevelTarget] = useState<'70' | '80' | '90'>('90');
  const [weaponLevelTarget, setWeaponLevelTarget] = useState<'70' | '80' | '90'>('90');
  const [forteLevelTarget, setForteLevelTarget] = useState<'6' | '8' | '10'>('10');
  const [echoesToLevel, setEchoesToLevel] = useState<number>(5);
  const [copied, setCopied] = useState<boolean>(false);

  // Exact credit costs breakdown as specified in Prompt B7
  const costs = useMemo(() => {
    // Character level 1 to 90 exact cost ~1.02M (code previously 1.45M)
    const charCost = charLevelTarget === '90' 
      ? 1020000 
      : charLevelTarget === '80' 
      ? 750000 
      : 350000;

    // Weapon ascension exact cost ~330k (code previously 1.2M)
    const weaponCost = weaponLevelTarget === '90' 
      ? 330000 
      : weaponLevelTarget === '80' 
      ? 220000 
      : 110000;

    // Forte skills (5 skills) ~1.4M (code previously 2.0M)
    const forteCost = forteLevelTarget === '10' 
      ? 1400000 
      : forteLevelTarget === '8' 
      ? 800000 
      : 350000;

    // Echo leveling (+0 to +25 and tuning)
    const echoCost = echoesToLevel * 145000;

    const totalCost = charCost + weaponCost + forteCost + echoCost;
    const deficit = Math.max(0, totalCost - currentCredits);

    // Waveplates needed to farm deficit (Simulation Challenge: 80,000 per 40 waveplates)
    const simulationRunsNeeded = Math.ceil(deficit / 80000);
    const waveplatesNeeded = simulationRunsNeeded * 40;
    const daysOfWaveplates = Number((waveplatesNeeded / 240).toFixed(1));

    const maxCost = 1020000 + 330000 + 1400000 + (5 * 145000);
    const potentialSavings = maxCost - totalCost;

    let riskLabel = 'Low Risk';
    let riskColor = 'text-emerald-400 bg-emerald-950/40 border-emerald-500/40';
    if (deficit > 2500000) {
      riskLabel = 'Severe Deficit';
      riskColor = 'text-rose-400 bg-rose-950/40 border-rose-500/40';
    } else if (deficit > 800000) {
      riskLabel = 'Moderate Deficit';
      riskColor = 'text-amber-400 bg-amber-950/40 border-amber-500/40';
    } else if (deficit === 0) {
      riskLabel = 'Fully Funded';
      riskColor = 'text-cyan-400 bg-cyan-950/40 border-cyan-500/40';
    }

    return {
      charCost,
      weaponCost,
      forteCost,
      echoCost,
      totalCost,
      deficit,
      simulationRunsNeeded,
      waveplatesNeeded,
      daysOfWaveplates,
      potentialSavings,
      riskLabel,
      riskColor
    };
  }, [currentCredits, charLevelTarget, weaponLevelTarget, forteLevelTarget, echoesToLevel]);

  const handleCopy = () => {
    const text = `Wuthering Waves Shell Credit Spending Plan:
Current Balance: ${currentCredits.toLocaleString()} Credits
Targets: Char Lv${charLevelTarget} | Weapon Lv${weaponLevelTarget} | Forte Lv${forteLevelTarget} | ${echoesToLevel} Echoes
Total Required: ${costs.totalCost.toLocaleString()} Credits
Status: ${costs.deficit > 0 ? `Deficit of ${costs.deficit.toLocaleString()} Credits` : 'Fully Funded!'}
Waveplates to Farm: ${costs.waveplatesNeeded} Waveplates (${costs.simulationRunsNeeded} Runs = ~${costs.daysOfWaveplates} Days)`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
              EXACT COSTS: LV90 CHAR (~1.02M) & WEAPON (~330K)
            </span>
            <span className="text-xs text-slate-400">80,000 Credits / 40 Waveplates Simulation</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Shell Credit Grid Spend Optimizer
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Accurate Wuthering Waves economic cost models (Char Lv90 ~1.02M, Weapon Ascension ~330k, 5 Forte Skills ~1.4M).
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Budget'}
        </button>
      </div>

      {/* Current Balance Input Bar */}
      <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-cyan-400" /> Current Shell Credits in Inventory
          </label>
          <p className="text-xs text-slate-400">Check inventory currency balance in-game</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="number"
            min={0}
            step={50000}
            value={currentCredits}
            onChange={(e) => setCurrentCredits(Math.max(0, parseInt(e.target.value) || 0))}
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-base text-cyan-300 font-black focus:outline-none focus:border-cyan-500 w-48 text-right"
          />
          <span className="text-sm font-bold text-slate-400">Credits</span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Target Selectors (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-3">
              Resonator Upgrade Targets
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Character Level Target</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['70', '80', '90'] as const).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setCharLevelTarget(lvl)}
                      className={`py-2 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                        charLevelTarget === lvl
                          ? 'bg-cyan-600 text-white shadow-lg'
                          : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      Lv {lvl}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-cyan-400/80 font-mono mt-1 block">Lv90 Cost: ~1,020,000 Credits</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Weapon Ascension Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['70', '80', '90'] as const).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setWeaponLevelTarget(lvl)}
                      className={`py-2 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                        weaponLevelTarget === lvl
                          ? 'bg-cyan-600 text-white shadow-lg'
                          : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      Lv {lvl}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-cyan-400/80 font-mono mt-1 block">Lv90 Weapon Cost: ~330,000 Credits</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Forte Skills (5 Branches)</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['6', '8', '10'] as const).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setForteLevelTarget(lvl)}
                      className={`py-2 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                        forteLevelTarget === lvl
                          ? 'bg-cyan-600 text-white shadow-lg'
                          : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      Lv {lvl}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-cyan-400/80 font-mono mt-1 block">5 Skills Lv10 Cost: ~1,400,000 Credits</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Echoes to Tune & Level ({echoesToLevel})</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={15}
                    value={echoesToLevel}
                    onChange={(e) => setEchoesToLevel(parseInt(e.target.value) || 0)}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <span className="font-mono font-bold text-cyan-400 text-sm">{echoesToLevel}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">~145k Credits per Echo (+25)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Financial Ledger (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Financial Ledger</h3>
              <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${costs.riskColor}`}>
                {costs.riskLabel}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Character Level ({charLevelTarget}):</span>
                <span className="font-mono font-bold text-white">💎 {costs.charCost.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Weapon Level ({weaponLevelTarget}):</span>
                <span className="font-mono font-bold text-white">💎 {costs.weaponCost.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Forte Skills (5x Lv{forteLevelTarget}):</span>
                <span className="font-mono font-bold text-white">💎 {costs.forteCost.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Echo Tuning ({echoesToLevel} echoes):</span>
                <span className="font-mono font-bold text-white">💎 {costs.echoCost.toLocaleString()}</span>
              </div>

              <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-sm">
                <span className="font-bold text-white">Total Required:</span>
                <span className="font-mono font-black text-cyan-400">{costs.totalCost.toLocaleString()} Credits</span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-400">Inventory Deficit:</span>
                <span className={`font-mono font-bold ${costs.deficit > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {costs.deficit > 0 ? `${costs.deficit.toLocaleString()} Credits` : '0 (Fully Funded)'}
                </span>
              </div>
            </div>

            {costs.deficit > 0 && (
              <div className="bg-cyan-950/40 border border-cyan-500/30 rounded-xl p-4 space-y-2 text-xs text-cyan-200">
                <div className="font-bold flex items-center gap-1.5 text-cyan-300">
                  <Coins className="w-4 h-4 text-cyan-400" /> Simulation Challenge Farming Required
                </div>
                <p className="leading-relaxed text-slate-300 text-[11px]">
                  To clear this deficit, you need <strong className="text-white">{costs.waveplatesNeeded} Waveplates</strong> ({costs.simulationRunsNeeded} Simulation runs = ~{costs.daysOfWaveplates} days of energy).
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
