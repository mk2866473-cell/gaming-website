/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Copy, Check, Info
} from 'lucide-react';
import {
  POLYCHROME_PER_SEARCH,
  ZZZ_CHANNELS,
  getZzzSRankProbability,
  type ZzzChannelType
} from '../../data/zzzSignalSearchData';

/**
 * Exact Dynamic Programming solver for obtaining `requiredFeatured` featured drops
 * within `pulls` searches, using per-channel pity probabilities from zzzSignalSearchData.
 */
function computeBannerSuccessProbability(
  pulls: number,
  initialPity: number,
  initialGuaranteed: boolean,
  channel: ZzzChannelType,
  requiredFeatured: number
): number {
  const cfg = ZZZ_CHANNELS[channel];
  const hardPity = cfg.hardPity;
  const maxStates = hardPity * 2; // pity (0..hardPity-1) x guaranteed (0|1)

  if (requiredFeatured <= 0) return 1;
  if (pulls <= 0) return 0;

  // dp[needed][stateIdx] = probability of having that state
  // For small pull counts (<= 540), exact DP over pity states takes <0.5ms.
  const clampedPity = Math.max(0, Math.min(hardPity - 1, initialPity));
  let cur: Float64Array[] = Array.from({ length: requiredFeatured + 1 }, () => new Float64Array(maxStates));
  const initIdx = clampedPity * 2 + (initialGuaranteed ? 1 : 0);
  cur[requiredFeatured][initIdx] = 1.0;

  let probSuccess = 0;

  for (let step = 0; step < pulls; step++) {
    const next: Float64Array[] = Array.from({ length: requiredFeatured + 1 }, () => new Float64Array(maxStates));

    for (let rem = 1; rem <= requiredFeatured; rem++) {
      const row = cur[rem];
      for (let pity = 0; pity < hardPity; pity++) {
        for (let g = 0; g <= 1; g++) {
          const pState = row[pity * 2 + g];
          if (pState <= 1e-12) continue;

          const pS = getZzzSRankProbability(channel, pity + 1);
          const pNoS = 1 - pS;

          // Miss S-Rank -> pity + 1, same guarantee
          if (pNoS > 0 && pity + 1 < hardPity) {
            next[rem][(pity + 1) * 2 + g] += pState * pNoS;
          }

          // Hit S-Rank
          const pWinFeatured = g === 1 ? 1.0 : cfg.featuredChance;
          const pLoseFeatured = 1.0 - pWinFeatured;

          if (pWinFeatured > 0) {
            const nextRem = rem - 1;
            if (nextRem === 0) {
              probSuccess += pState * pS * pWinFeatured;
            } else {
              next[nextRem][0] += pState * pS * pWinFeatured; // pity=0, guaranteed=false
            }
          }

          if (pLoseFeatured > 0) {
            next[rem][1] += pState * pS * pLoseFeatured; // pity=0, guaranteed=true
          }
        }
      }
    }
    cur = next;
  }

  return Math.min(1, Math.max(0, probSuccess));
}

/**
 * Exact Bangboo channel probability (100% target guarantee at 80 hard pity, ~1% base / soft pity ~65 model).
 */
function computeBangbooSuccessProbability(pulls: number, initialPity: number): number {
  const hardPity = 80;
  const clampedPity = Math.max(0, Math.min(hardPity - 1, initialPity));
  if (pulls >= hardPity - clampedPity) return 1;
  if (pulls <= 0) return 0;

  let probStillMissing = 1;
  for (let i = 1; i <= pulls; i++) {
    const pIdx = clampedPity + i;
    const pS = getZzzSRankProbability('w-engine', pIdx);
    probStillMissing *= 1 - pS;
  }
  return Math.min(1, Math.max(0, 1 - probStillMissing));
}

export default function ZzzPolychromePityCalculator() {
  const [channelType, setChannelType] = useState<'agent' | 'wengine' | 'bangboo'>('agent');
  const [currentPity, setCurrentPity] = useState<number>(30);
  const [isGuaranteed, setIsGuaranteed] = useState<boolean>(false);
  const [isEngineGuaranteed, setIsEngineGuaranteed] = useState<boolean>(false);
  const [polychromesHeld, setPolychromesHeld] = useState<number>(5400);
  const [tapesHeld, setTapesHeld] = useState<number>(10);
  const [booponsHeld, setBooponsHeld] = useState<number>(35);
  const [targetGoal, setTargetGoal] = useState<'s0' | 's0_engine' | 's1'>('s0');
  const [daysRemaining, setDaysRemaining] = useState<number>(16);
  const [hasMembership, setHasMembership] = useState<boolean>(true);
  const [hasCityFund, setHasCityFund] = useState<boolean>(false);
  const [shiyuResets, setShiyuResets] = useState<number>(1);
  const [eventPolychromes, setEventPolychromes] = useState<number>(1200);
  const [includeMaintenance, setIncludeMaintenance] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const calculations = useMemo(() => {
    if (channelType === 'bangboo') {
      const worstCaseBoopons = Math.max(0, 80 - currentPity);
      const booponsDeficit = Math.max(0, worstCaseBoopons - booponsHeld);
      const probExact = computeBangbooSuccessProbability(booponsHeld, currentPity);
      const probability = Math.round(probExact * 1000) / 10;

      return {
        dailyIncome: 0,
        membershipIncome: 0,
        cityFundIncome: 0,
        shiyuIncome: 0,
        totalProjectedCurrency: booponsHeld,
        totalPullsAvailable: booponsHeld,
        worstCasePulls: worstCaseBoopons,
        expectedPullsApprox: Math.max(1, Math.round(54 - Math.min(53, currentPity * 0.7))),
        pullsDeficit: booponsDeficit,
        currencyDeficit: booponsDeficit,
        probability,
        statusLabel: booponsDeficit === 0 ? 'Guaranteed 100%' : probability >= 80 ? 'Very Likely' : 'Need More Boopons',
        statusColor:
          booponsDeficit === 0
            ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40'
            : 'text-amber-400 border-amber-500/40 bg-amber-950/40'
      };
    }

    const dailyIncome = 60 * daysRemaining;
    const membershipIncome = hasMembership ? 90 * daysRemaining : 0;
    const cityFundIncome = hasCityFund ? 680 : 0;
    const cityFundTapes = hasCityFund ? 4 : 0;
    const shiyuIncome = shiyuResets * 720; // Critical Node max S-rank clear
    const hollowWeekly = Math.floor(daysRemaining / 7) * 160;
    const maintenanceIncome = includeMaintenance ? 300 : 0;

    const totalProjectedCurrency =
      polychromesHeld +
      dailyIncome +
      membershipIncome +
      cityFundIncome +
      shiyuIncome +
      hollowWeekly +
      eventPolychromes +
      maintenanceIncome;

    const totalPullsAvailable = tapesHeld + cityFundTapes + Math.floor(totalProjectedCurrency / POLYCHROME_PER_SEARCH);

    let worstCasePulls = 0;
    let expectedPullsApprox = 0;
    let probExact = 0;

    if (channelType === 'wengine') {
      const firstEnginePity = Math.max(0, 80 - currentPity);
      worstCasePulls = isGuaranteed ? firstEnginePity : firstEnginePity + 80;
      expectedPullsApprox = isGuaranteed ? Math.max(1, 56 - currentPity) : Math.max(1, 56 - currentPity + Math.round(0.25 * 56));
      probExact = computeBannerSuccessProbability(totalPullsAvailable, currentPity, isGuaranteed, 'w-engine', 1);
    } else {
      const firstAgentPity = Math.max(0, 90 - currentPity);
      if (targetGoal === 's0') {
        worstCasePulls = isGuaranteed ? firstAgentPity : firstAgentPity + 90;
        expectedPullsApprox = isGuaranteed ? Math.max(1, 63 - currentPity) : Math.max(1, 63 - currentPity + Math.round(0.5 * 63));
        probExact = computeBannerSuccessProbability(totalPullsAvailable, currentPity, isGuaranteed, 'exclusive', 1);
      } else if (targetGoal === 's1') {
        const copy1 = isGuaranteed ? firstAgentPity : firstAgentPity + 90;
        worstCasePulls = copy1 + 180;
        expectedPullsApprox = Math.max(1, (isGuaranteed ? 63 - currentPity : 94 - currentPity) + 94);
        probExact = computeBannerSuccessProbability(totalPullsAvailable, currentPity, isGuaranteed, 'exclusive', 2);
      } else {
        // S0 Agent + S0 W-Engine (W-Engine 75/25: worst case 160 without guarantee, 80 with guarantee)
        const charWorst = isGuaranteed ? firstAgentPity : firstAgentPity + 90;
        const engineWorst = isEngineGuaranteed ? 80 : 160;
        worstCasePulls = charWorst + engineWorst;
        expectedPullsApprox = Math.max(1, (isGuaranteed ? 63 - currentPity : 94 - currentPity) + (isEngineGuaranteed ? 56 : 70));

        // Exact convolution over split of k pulls to Agent + (total - k) pulls to Engine isn't needed if player pulls Agent first then leftover on Engine:
        // Compute sequential exact probability: sum over agentPulls where Agent completes at exact step `k`, times Engine success in remaining `totalPullsAvailable - k`.
        const N = Math.min(totalPullsAvailable, charWorst);
        let prevCumAgent = 0;
        let combinedProb = 0;
        for (let k = 1; k <= N; k++) {
          const cumAgent = computeBannerSuccessProbability(k, currentPity, isGuaranteed, 'exclusive', 1);
          const pExactAtK = Math.max(0, cumAgent - prevCumAgent);
          prevCumAgent = cumAgent;
          if (pExactAtK > 1e-9) {
            const pEngineLeft = computeBannerSuccessProbability(
              totalPullsAvailable - k,
              0,
              isEngineGuaranteed,
              'w-engine',
              1
            );
            combinedProb += pExactAtK * pEngineLeft;
          }
        }
        probExact = Math.min(1, combinedProb);
      }
    }

    const pullsDeficit = Math.max(0, worstCasePulls - totalPullsAvailable);
    const currencyDeficit = pullsDeficit * POLYCHROME_PER_SEARCH;
    const probability = totalPullsAvailable >= worstCasePulls ? 100 : Math.min(99.9, Math.round(probExact * 1000) / 10);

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
      dailyIncome,
      membershipIncome,
      cityFundIncome,
      shiyuIncome,
      totalProjectedCurrency,
      totalPullsAvailable,
      worstCasePulls,
      expectedPullsApprox,
      pullsDeficit,
      currencyDeficit,
      probability,
      statusLabel,
      statusColor
    };
  }, [
    channelType,
    currentPity,
    isGuaranteed,
    isEngineGuaranteed,
    polychromesHeld,
    tapesHeld,
    booponsHeld,
    targetGoal,
    daysRemaining,
    hasMembership,
    hasCityFund,
    shiyuResets,
    eventPolychromes,
    includeMaintenance
  ]);

  const handleCopy = () => {
    const text = `Zenless Zone Zero Pity & Polychrome Plan:
Channel: ${channelType.toUpperCase()} | Target: ${channelType === 'agent' ? targetGoal.toUpperCase() : 'FEATURED S-RANK'}
Current Pity: ${currentPity}/${channelType === 'agent' ? 90 : 80} | Guaranteed: ${isGuaranteed ? 'YES' : 'NO'}
Projected Pulls: ${calculations.totalPullsAvailable} Pulls
Hard Pity Worst Case: ${calculations.worstCasePulls} Pulls
Modeled Success Chance: ${calculations.probability}% (${calculations.statusLabel})
${calculations.currencyDeficit > 0 ? `Hard-Pity Deficit: ${calculations.currencyDeficit.toLocaleString()} Polychromes` : 'Status: 100% Hard-Pity Secured!'}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 shadow-xl text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-500/80">
              90 AGENT (180 WORST) / 80 ENGINE (160 WORST)
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-700" />
            <span className="text-xs text-slate-500 font-medium italic">Markov Probability Model</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Polychrome &amp; Master Tape Banner Pity Calculator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Simulate Exclusive Agent 50/50s (max 180), W-Engine 75/25s (max 160), and Bangboo 100% target pulls using Markov DP probabilities.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          {copied ? 'Copied' : 'Share Pull Plan'}
        </button>
      </div>

      {/* Channel Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          onClick={() => { setChannelType('agent'); setCurrentPity(30); }}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            channelType === 'agent'
              ? 'bg-purple-950/80 border-purple-500 shadow-md ring-1 ring-purple-500'
              : 'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}
        >
          <div className="font-black text-sm text-white">Exclusive Agent Channel</div>
          <div className="text-[11px] text-purple-300 mt-0.5">0.6% Base · 90 Hard Pity (180 Max) · 50/50</div>
        </button>

        <button
          onClick={() => { setChannelType('wengine'); setCurrentPity(20); }}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            channelType === 'wengine'
              ? 'bg-amber-950/80 border-amber-500 shadow-md ring-1 ring-amber-500'
              : 'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}
        >
          <div className="font-black text-sm text-white">W-Engine Channel</div>
          <div className="text-[11px] text-amber-300 mt-0.5">1.0% Base · 80 Hard Pity (160 Max) · 75/25</div>
        </button>

        <button
          onClick={() => { setChannelType('bangboo'); setCurrentPity(15); }}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            channelType === 'bangboo'
              ? 'bg-cyan-950/80 border-cyan-500 shadow-md ring-1 ring-cyan-500'
              : 'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}
        >
          <div className="font-black text-sm text-white">Bangboo Channel</div>
          <div className="text-[11px] text-cyan-300 mt-0.5">80 Hard Pity · 100% Target Pick · Boopons Only</div>
        </button>
      </div>

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pity & Guarantee */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-400 uppercase tracking-wider">Current Pity Count</span>
              <span className="font-black text-amber-400">
                {currentPity} / {channelType === 'agent' ? 90 : 80}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={channelType === 'agent' ? 89 : 79}
              value={currentPity}
              onChange={(e) => setCurrentPity(parseInt(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0 (Fresh)</span>
              <span>Soft Pity (~{channelType === 'agent' ? 74 : 65} est.)</span>
              <span>{channelType === 'agent' ? 89 : 79} (Max)</span>
            </div>
          </div>

          {channelType !== 'bangboo' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {channelType === 'wengine' ? 'W-Engine Guarantee Status' : 'Agent Guarantee Status'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsGuaranteed(false)}
                  className={`py-2 text-xs font-semibold rounded-lg ${
                    !isGuaranteed ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {channelType === 'wengine' ? '75/25 Rate-Up' : '50/50 Chance'}
                </button>
                <button
                  onClick={() => setIsGuaranteed(true)}
                  className={`py-2 text-xs font-semibold rounded-lg ${
                    isGuaranteed ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  100% Guaranteed
                </button>
              </div>
            </div>
          )}

          {channelType === 'agent' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Objective</label>
              <select
                value={targetGoal}
                onChange={(e) => setTargetGoal(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white"
              >
                <option value="s0">M0 Agent (First Copy · up to 180)</option>
                <option value="s1">M1 Agent (2 Copies · up to 360)</option>
                <option value="s0_engine">M0 Agent + Signature W-Engine (up to 340)</option>
              </select>

              {targetGoal === 's0_engine' && (
                <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                  <span className="text-[11px] text-slate-300">W-Engine already Guaranteed (80 vs 160 max)</span>
                  <input
                    type="checkbox"
                    checked={isEngineGuaranteed}
                    onChange={(e) => setIsEngineGuaranteed(e.target.checked)}
                    className="rounded accent-amber-400 w-3.5 h-3.5"
                  />
                </label>
              )}
            </div>
          )}
        </div>

        {/* Currency Held */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-4">
          {channelType === 'bangboo' ? (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Boopons Held in Bag</label>
              <input
                type="number"
                min={0}
                value={booponsHeld}
                onChange={(e) => setBooponsHeld(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-lg text-cyan-300 font-black"
              />
              <p className="text-[11px] text-slate-400">
                Boopons are 100% free from events &amp; Hollow Zero. Polychromes cannot be spent on Bangboos.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Polychromes</label>
                  <input
                    type="number"
                    min={0}
                    step={160}
                    value={polychromesHeld}
                    onChange={(e) => setPolychromesHeld(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-amber-300 font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Encrypted Tapes</label>
                  <input
                    type="number"
                    min={0}
                    value={tapesHeld}
                    onChange={(e) => setTapesHeld(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-purple-300 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-400">Days Until Banner Ends</span>
                  <span className="font-bold text-slate-200">{daysRemaining} Days</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={42}
                  value={daysRemaining}
                  onChange={(e) => setDaysRemaining(parseInt(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </>
          )}
        </div>

        {/* Income Sources */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2.5">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Farming &amp; Subscriptions
          </span>

          <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
            <span className="text-xs font-medium text-slate-300">Inter-Knot Membership (90/d)</span>
            <input
              type="checkbox"
              checked={hasMembership}
              onChange={(e) => setHasMembership(e.target.checked)}
              className="rounded accent-amber-400 w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
            <span className="text-xs font-medium text-slate-300">New Eridu City Fund (+680 + 4 Tapes)</span>
            <input
              type="checkbox"
              checked={hasCityFund}
              onChange={(e) => setHasCityFund(e.target.checked)}
              className="rounded accent-amber-400 w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
            <span className="text-xs font-medium text-slate-300">Patch Maintenance Comp. (+300)</span>
            <input
              type="checkbox"
              checked={includeMaintenance}
              onChange={(e) => setIncludeMaintenance(e.target.checked)}
              className="rounded accent-amber-400 w-4 h-4 cursor-pointer"
            />
          </label>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Shiyu Defense</label>
              <select
                value={shiyuResets}
                onChange={(e) => setShiyuResets(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-200"
              >
                <option value={0}>0 Cycles</option>
                <option value={1}>1 Cycle (+720)</option>
                <option value={2}>2 Cycles (+1,440)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Event Polychromes</label>
              <input
                type="number"
                step={100}
                value={eventPolychromes}
                onChange={(e) => setEventPolychromes(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Output Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Total Projected Pulls</span>
          <div className="text-3xl font-black text-amber-300 mt-1">
            {calculations.totalPullsAvailable}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            = {calculations.totalProjectedCurrency.toLocaleString()} {channelType === 'bangboo' ? 'Boopons' : 'Polychrome Eqv.'}
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Hard-Pity Worst Case</span>
          <div className="text-3xl font-black text-rose-400 mt-1">
            {calculations.worstCasePulls}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Expected Mean (Est.): ~{calculations.expectedPullsApprox} pulls
          </span>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center flex flex-col justify-center">
          <span className="text-xs text-slate-400 font-semibold uppercase">Modeled Success Rate</span>
          <div className="text-3xl font-black text-white mt-1">
            {calculations.probability}%
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                calculations.probability >= 90 ? 'bg-emerald-400' : calculations.probability >= 60 ? 'bg-cyan-400' : 'bg-amber-400'
              }`}
              style={{ width: `${Math.min(100, calculations.probability)}%` }}
            />
          </div>
        </div>

        <div className={`rounded-xl p-4 text-center border flex flex-col justify-center items-center ${calculations.statusColor}`}>
          <span className="text-xs uppercase font-bold tracking-wider">Status Verdict</span>
          <span className="text-lg font-black mt-1">{calculations.statusLabel}</span>
          <span className="text-[11px] mt-1 font-medium">
            {calculations.currencyDeficit > 0
              ? channelType === 'bangboo'
                ? `Hard-Pity Deficit: ${calculations.currencyDeficit} Boopons`
                : `Hard-Pity Deficit: ${calculations.currencyDeficit.toLocaleString()} Polychromes`
              : '100% Secured at Hard Pity!'}
          </span>
        </div>
      </div>

      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Official rules: Exclusive Agent Channel has a 0.6% base S-Rank rate, 90 hard pity, and 50/50 guarantee (180 worst case); W-Engine Channel has a 1.0% base S-Rank rate, 80 hard pity, and 75/25 guarantee (160 worst case). Soft pity curves (~pull 74 on Exclusive / ~pull 65 on W-Engine) used in the Markov probability solver are community-modeled estimates.
        </p>
      </div>
    </div>
  );
}
