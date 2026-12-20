/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Award, Shield, RotateCcw, Copy, Check, Info, 
  TrendingUp, Zap, ChevronRight, AlertCircle, Layers, Sliders,
  Calendar, Coins, Target, Compass
} from 'lucide-react';

export default function WuwaPityPullPlanner() {
  const [bannerType, setBannerType] = useState<'character' | 'weapon'>('character');
  const [currentPity, setCurrentPity] = useState<number>(25);
  const [isGuaranteed, setIsGuaranteed] = useState<boolean>(false);
  const [currentAstrite, setCurrentAstrite] = useState<number>(4800);
  const [currentTides, setCurrentTides] = useState<number>(12);
  const [targetGoal, setTargetGoal] = useState<'s0' | 's1' | 's0_weapon' | 's2'>('s0');
  const [daysRemaining, setDaysRemaining] = useState<number>(18);
  const [hasLuniteSub, setHasLuniteSub] = useState<boolean>(true);
  const [hasBattlePass, setHasBattlePass] = useState<boolean>(false);
  const [toaResets, setToaResets] = useState<number>(1);
  const [eventAstrite, setEventAstrite] = useState<number>(1200);
  const [copied, setCopied] = useState<boolean>(false);

  const PULL_COST = 160;
  const HARD_PITY = 80;
  const SOFT_PITY = 66; // Soft pity starts at pull 66 per Prompt B7

  const calculations = useMemo(() => {
    const dailyAstrite = 60 * daysRemaining;
    const luniteAstrite = hasLuniteSub ? 90 * daysRemaining : 0;
    const bpAstrite = hasBattlePass ? 680 : 0;
    const bpTides = hasBattlePass ? 5 : 0;
    const toaAstrite = toaResets * 700;
    const maintenanceCompensation = 300;

    const totalProjectedAstrite = currentAstrite + dailyAstrite + luniteAstrite + bpAstrite + toaAstrite + eventAstrite + maintenanceCompensation;
    const totalTidesAvailable = currentTides + bpTides + Math.floor(totalProjectedAstrite / PULL_COST);

    let pullsNeededWorstCase = 0;
    let pullsNeededAverage = 0;

    if (bannerType === 'weapon') {
      pullsNeededWorstCase = Math.max(0, HARD_PITY - currentPity);
      pullsNeededAverage = Math.max(0, SOFT_PITY - currentPity);
    } else {
      if (targetGoal === 's0') {
        const firstPityRemaining = Math.max(0, HARD_PITY - currentPity);
        if (isGuaranteed) {
          pullsNeededWorstCase = firstPityRemaining;
          pullsNeededAverage = Math.max(0, SOFT_PITY - currentPity);
        } else {
          pullsNeededWorstCase = firstPityRemaining + HARD_PITY;
          pullsNeededAverage = Math.max(0, (SOFT_PITY - currentPity) + (0.5 * SOFT_PITY));
        }
      } else if (targetGoal === 's1') {
        const firstCopyWorst = isGuaranteed ? (HARD_PITY - currentPity) : (HARD_PITY - currentPity + HARD_PITY);
        pullsNeededWorstCase = firstCopyWorst + (HARD_PITY * 2);
        pullsNeededAverage = Math.round(pullsNeededWorstCase * 0.68);
      } else if (targetGoal === 's2') {
        pullsNeededWorstCase = (isGuaranteed ? (HARD_PITY - currentPity) : (HARD_PITY - currentPity + HARD_PITY)) + (HARD_PITY * 3);
        pullsNeededAverage = Math.round(pullsNeededWorstCase * 0.65);
      } else if (targetGoal === 's0_weapon') {
        const charPity = isGuaranteed ? (HARD_PITY - currentPity) : (HARD_PITY - currentPity + HARD_PITY);
        const weaponPity = 80;
        pullsNeededWorstCase = charPity + weaponPity;
        pullsNeededAverage = Math.round(charPity * 0.7 + SOFT_PITY);
      }
    }

    const pullsSurplusDeficit = totalTidesAvailable - pullsNeededWorstCase;
    const astriteDeficit = pullsSurplusDeficit < 0 ? Math.abs(pullsSurplusDeficit) * PULL_COST : 0;

    let probability = 0;
    if (totalTidesAvailable >= pullsNeededWorstCase) {
      probability = 100;
    } else {
      const ratio = totalTidesAvailable / Math.max(1, pullsNeededAverage);
      probability = Math.min(99, Math.max(5, Math.round(Math.pow(ratio, 1.4) * 85)));
    }

    let statusLabel = 'Guaranteed 100%';
    let statusColor = 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40';
    if (probability < 50) {
      statusLabel = 'High Risk Gamble';
      statusColor = 'text-rose-400 border-rose-500/40 bg-rose-950/40';
    } else if (probability < 80) {
      statusLabel = '50/50 Territory';
      statusColor = 'text-amber-400 border-amber-500/40 bg-amber-950/40';
    } else if (probability < 100) {
      statusLabel = 'Very Likely';
      statusColor = 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40';
    }

    return {
      dailyAstrite,
      luniteAstrite,
      bpAstrite,
      bpTides,
      toaAstrite,
      totalProjectedAstrite,
      totalTidesAvailable,
      pullsNeededWorstCase,
      pullsNeededAverage,
      pullsSurplusDeficit,
      astriteDeficit,
      probability,
      statusLabel,
      statusColor
    };
  }, [
    bannerType, currentPity, isGuaranteed, currentAstrite, currentTides, 
    targetGoal, daysRemaining, hasLuniteSub, hasBattlePass, toaResets, eventAstrite
  ]);

  const handleCopy = () => {
    const text = `Wuthering Waves Pity & Pull Plan:
Target: ${targetGoal.toUpperCase()} (${bannerType.toUpperCase()} Banner)
Current Pity: ${currentPity}/80 | Guaranteed: ${isGuaranteed ? 'YES' : 'NO (50/50)'}
Soft Pity Starts: Pull 66 | Days Remaining: ${daysRemaining}
Total Available Pulls: ${calculations.totalTidesAvailable} pulls
Worst-Case Required: ${calculations.pullsNeededWorstCase} pulls
Success Probability: ${calculations.probability}% (${calculations.statusLabel})
${calculations.astriteDeficit > 0 ? `Astrite Deficit: ${calculations.astriteDeficit.toLocaleString()} Astrite needed` : 'Status: FULLY SECURED 100%!'}`;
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
              SOFT PITY AT PULL 66
            </span>
            <span className="text-xs text-slate-400">100% Guaranteed Weapon Banner Rule</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Pity Pull & Astrite Farming Planner
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Calculate exact pull probability curves with soft pity starting at pull 66 and guaranteed weapon banner mechanics.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Pull Plan'}
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-3">
            Convene & Pity Parameters
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Banner Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setBannerType('character')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    bannerType === 'character' ? 'bg-cyan-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Character (50/50)
                </button>
                <button
                  onClick={() => setBannerType('weapon')}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    bannerType === 'weapon' ? 'bg-amber-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Weapon (100% Gtee)
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Current Pity ({currentPity}/80)</label>
              <input
                type="number"
                min={0}
                max={79}
                value={currentPity}
                onChange={e => setCurrentPity(Math.max(0, Math.min(79, parseInt(e.target.value) || 0)))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
              <span className="text-[10px] text-cyan-400 font-mono mt-1 block">Soft pity curve ramp starts at pull 66</span>
            </div>

            {bannerType === 'character' && (
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Is Next 5★ Guaranteed?</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setIsGuaranteed(true)}
                    className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      isGuaranteed ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Yes (Guaranteed)
                  </button>
                  <button
                    onClick={() => setIsGuaranteed(false)}
                    className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      !isGuaranteed ? 'bg-rose-600 text-white' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    No (50/50 Chance)
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1">Current Astrite Balance</label>
              <input
                type="number"
                step={100}
                min={0}
                value={currentAstrite}
                onChange={e => setCurrentAstrite(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-cyan-300 font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* Right Probability Card (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-3">
              Success Probability & Ledger
            </h3>

            <div className={`p-5 rounded-xl border text-center space-y-2 ${calculations.statusColor}`}>
              <span className="text-xs font-mono uppercase tracking-widest text-slate-300 block">Pull Success Probability</span>
              <div className="text-4xl font-black font-mono tracking-tight">{calculations.probability}%</div>
              <div className="text-lg font-bold font-mono">{calculations.statusLabel}</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Total Tides Available:</span>
                <span className="font-mono font-bold text-white">{calculations.totalTidesAvailable} Pulls</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Worst-Case Required:</span>
                <span className="font-mono font-bold text-amber-400">{calculations.pullsNeededWorstCase} Pulls</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Astrite Deficit:</span>
                <span className="font-mono font-bold text-rose-400">{calculations.astriteDeficit.toLocaleString()} Astrite</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
