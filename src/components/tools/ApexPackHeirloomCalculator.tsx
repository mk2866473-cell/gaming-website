/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Gift, Sparkles, Coins, Calculator, CheckCircle2 } from 'lucide-react';

function calcBaseLevelPacks(level: number): number {
  const lv = Math.max(1, Math.min(500, Math.floor(level)));
  let packs = 0;
  if (lv >= 2) {
    packs += Math.min(lv, 20) - 1; // Lv 2..20 => 19 packs
  }
  if (lv >= 22) {
    packs += Math.floor((Math.min(lv, 300) - 20) / 2); // Lv 22..300 => 140 packs
  }
  if (lv >= 305) {
    packs += Math.floor((lv - 300) / 5); // Lv 305..500 => 40 packs
  }
  return packs; // max 199
}

function calcPrestigePacks(prestige: number, currentLevel: number): number {
  const baseMax = 199;
  const prestigeMaxEach = 145;
  if (prestige === 0) {
    return calcBaseLevelPacks(currentLevel);
  }
  // Completed previous tiers + progress in current prestige tier (approx proportional 145 per 500 levels)
  const completedPrevious = baseMax + Math.max(0, prestige - 1) * prestigeMaxEach;
  const currentTierPacks = Math.round((Math.min(500, Math.max(1, currentLevel)) / 500) * prestigeMaxEach);
  return completedPrevious + currentTierPacks;
}

const DROP_RATE_OPTIONS = [
  { id: 'realistic', label: '0.05% (Empirical Estimate)', p: 0.0005 },
  { id: 'optimistic', label: '0.20% (1-in-500 Baseline)', p: 0.002 },
  { id: 'cap', label: '0.50% (Higher Estimate <1%)', p: 0.005 },
];

export default function ApexPackHeirloomCalculator() {
  const [packsOpened, setPacksOpened] = useState<number>(285);
  const [dropRateId, setDropRateId] = useState<string>('realistic');

  // Optional Account Estimator Inputs
  const [prestigeTier, setPrestigeTier] = useState<number>(0);
  const [accountLevel, setAccountLevel] = useState<number>(500);
  const [paidBattlePasses, setPaidBattlePasses] = useState<number>(6);
  const [freeSeasons, setFreeSeasons] = useState<number>(8);
  const [boughtPacks, setBoughtPacks] = useState<number>(40);
  const [priorPackShards, setPriorPackShards] = useState<number>(0);
  const [packsAtLastDrop, setPacksAtLastDrop] = useState<string>('');

  const selectedRate = useMemo(
    () => DROP_RATE_OPTIONS.find((r) => r.id === dropRateId) ?? DROP_RATE_OPTIONS[0],
    [dropRateId]
  );

  const estimatorResult = useMemo(() => {
    const levelPacks = calcPrestigePacks(prestigeTier, accountLevel);
    const bpPacks = paidBattlePasses * 14 + freeSeasons * 7;
    const rawTotal = levelPacks + bpPacks + Math.max(0, boughtPacks);

    const parsedLastDrop = packsAtLastDrop.trim() === '' ? null : Math.max(0, Number(packsAtLastDrop) || 0);
    const deductedPacks =
      priorPackShards === 0
        ? 0
        : parsedLastDrop !== null
        ? parsedLastDrop
        : priorPackShards * 500;

    const rawSinceLastDrop = Math.max(0, rawTotal - deductedPacks);
    const exceedsPityCycle = rawSinceLastDrop >= 500;

    return {
      levelPacks,
      bpPacks,
      rawTotal,
      rawSinceLastDrop,
      exceedsPityCycle,
      usingConservative500: priorPackShards > 0 && parsedLastDrop === null,
      pityCandidate: Math.min(500, rawSinceLastDrop),
    };
  }, [prestigeTier, accountLevel, paidBattlePasses, freeSeasons, boughtPacks, priorPackShards, packsAtLastDrop]);

  const metrics = useMemo(() => {
    const clamped = Math.max(0, Math.min(500, packsOpened));
    const remaining = Math.max(0, 500 - clamped);
    const progressPct = (clamped / 500) * 100;
    const coinsNeeded = remaining * 100;
    const usdStandard = remaining * 1.0; // $9.99 / 1,000 AC baseline
    const usdBulk = (coinsNeeded / 11500) * 99.99; // 11,500 AC bundle ($0.869/pack)

    const p = selectedRate.p;
    const alreadyHadChancePct = clamped >= 500 ? 100 : (1 - Math.pow(1 - p, clamped)) * 100;
    // Packs strictly before the guaranteed #500 pack is (remaining - 1); at remaining <= 1, 0 non-pity packs remain before #500.
    const earlyRemainingChancePct = remaining <= 1 ? 0 : (1 - Math.pow(1 - p, remaining - 1)) * 100;

    return {
      clamped,
      remaining,
      progressPct,
      coinsNeeded,
      usdStandard,
      usdBulk,
      alreadyHadChancePct,
      earlyRemainingChancePct,
    };
  }, [packsOpened, selectedRate.p]);

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Main Pity Tracker Panel */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label htmlFor="apex-packs-input" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Apex Packs Opened Since Last Heirloom (0 – 500)
            </label>
            <p className="text-xs text-zinc-400 mt-0.5">
              Every 500th Apex Pack guarantees 150 Heirloom Shards; counter resets to 0 whenever Shards drop.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="apex-packs-input"
              type="number"
              min={0}
              max={500}
              value={packsOpened}
              onChange={(e) => setPacksOpened(Math.max(0, Math.min(500, Number(e.target.value) || 0)))}
              className="w-28 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-lg font-mono font-bold text-white text-center focus:border-rose-500 focus:outline-none"
            />
            <span className="text-sm font-mono text-zinc-400">/ 500</span>
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={500}
          value={packsOpened}
          onChange={(e) => setPacksOpened(Number(e.target.value))}
          className="w-full accent-rose-500"
        />

        {/* Pity Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-rose-300">Pity Progress: {metrics.progressPct.toFixed(1)}%</span>
            <span className="text-zinc-300 font-mono">
              {metrics.remaining === 0 ? 'Guaranteed Ready Now!' : `${metrics.remaining} packs to guarantee`}
            </span>
          </div>
          <div className="h-3.5 w-full rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-400 transition-all duration-300"
              style={{ width: `${metrics.progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-zinc-500">
            <span>0</span>
            <span>100</span>
            <span>200</span>
            <span>300</span>
            <span>400</span>
            <span>500 (150 Shards)</span>
          </div>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-950/50 to-zinc-950 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Gift className="w-3.5 h-3.5" /> Packs Remaining
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-white">{metrics.remaining}</div>
          <div className="text-xs text-zinc-400 mt-1">
            {metrics.clamped} / 500 opened ({metrics.progressPct.toFixed(1)}%)
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Coins className="w-3.5 h-3.5 text-amber-400" /> Apex Coins Needed
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-amber-300">
            {metrics.coinsNeeded.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-400 mt-1">At 100 AC per standard pack</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Remaining Cost (USD)
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-emerald-300">
            ${metrics.usdBulk.toFixed(0)}–${metrics.usdStandard.toFixed(0)}
          </div>
          <div className="text-xs text-zinc-400 mt-1">11,500 AC bulk vs $1/pack</div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Cumulative Odds So Far
          </div>
          <div className="mt-1.5 text-3xl font-extrabold font-mono text-sky-300">
            {metrics.alreadyHadChancePct.toFixed(1)}%
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {metrics.earlyRemainingChancePct.toFixed(1)}% early pull before #500
          </div>
        </div>
      </div>

      {/* Drop Rate Assumption + Account Pack Estimator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-rose-400" />
              <h2 className="text-base font-bold text-white">Estimate Packs From Your Account Stats</h2>
            </div>
            <button
              type="button"
              onClick={() => setPacksOpened(estimatorResult.pityCandidate)}
              className="rounded-xl bg-rose-600 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white transition"
            >
              Apply Estimated {estimatorResult.pityCandidate} Packs
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">Prestige Tier</label>
              <select
                value={prestigeTier}
                onChange={(e) => setPrestigeTier(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>Base (Lv 1–500)</option>
                <option value={1}>Prestige 1 (Lv 501–1000)</option>
                <option value={2}>Prestige 2 (Lv 1001–1500)</option>
                <option value={3}>Prestige 3 (Lv 1501–2000)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">Tier Level (1–500)</label>
              <input
                type="number"
                min={1}
                max={500}
                value={accountLevel}
                onChange={(e) => setAccountLevel(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">Paid Battle Passes</label>
              <input
                type="number"
                min={0}
                max={30}
                value={paidBattlePasses}
                onChange={(e) => setPaidBattlePasses(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">Free Seasons / Events</label>
              <input
                type="number"
                min={0}
                max={30}
                value={freeSeasons}
                onChange={(e) => setFreeSeasons(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">Bought / Bundle Packs</label>
              <input
                type="number"
                min={0}
                max={2000}
                value={boughtPacks}
                onChange={(e) => setBoughtPacks(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                Prior Pack-Shard Drops
              </label>
              <input
                type="number"
                min={0}
                max={20}
                value={priorPackShards}
                onChange={(e) => setPriorPackShards(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white"
              />
            </div>

            {priorPackShards > 0 && (
              <div className="col-span-2 sm:col-span-3">
                <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                  Lifetime Packs Opened When Last Pack-Shard Dropped (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  placeholder={`Leave blank to assume ${priorPackShards * 500} (max pity per drop)`}
                  value={packsAtLastDrop}
                  onChange={(e) => setPacksAtLastDrop(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono text-white placeholder:text-zinc-500"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  Only normal Apex Pack Shard drops reset the 500-pack pity counter—Collection Event or Milestone buyouts do not reset it. If an earlier Shard dropped before 500 packs, enter your lifetime packs at that drop so post-drop progress isn&apos;t undercounted.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs text-zinc-300 space-y-1.5">
            <div className="flex flex-wrap gap-4">
              <span>Level Packs: <strong className="text-white font-mono">{estimatorResult.levelPacks}</strong></span>
              <span>BP/Season Packs: <strong className="text-white font-mono">{estimatorResult.bpPacks}</strong></span>
              <span>Purchased: <strong className="text-white font-mono">{boughtPacks}</strong></span>
              <span>Est. Total: <strong className="text-white font-mono">{estimatorResult.rawTotal}</strong></span>
              <span>Est. Pity Progress: <strong className="text-rose-300 font-mono">{estimatorResult.pityCandidate} / 500</strong></span>
            </div>
            {estimatorResult.usingConservative500 && (
              <p className="text-[11px] text-zinc-400">
                Using conservative worst-case ({priorPackShards} × 500 = {priorPackShards * 500} packs deducted). Any early drop below 500 means true pity progress is higher.
              </p>
            )}
            {estimatorResult.exceedsPityCycle && (
              <p className="text-[11px] text-amber-300">
                Estimated packs since last drop ({estimatorResult.rawSinceLastDrop}) reach 500+—either a Pack-Shard drop already reset your counter or increase Prior Pack-Shard Drops above.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Pre-Pity Drop Rate Model</h3>
          <p className="text-xs text-zinc-400">
            Respawn only discloses &ldquo;&lt;1%&rdquo; per non-pity pack plus the hard 500-pack pity cap. Pick your probability assumption:
          </p>
          <div className="space-y-2">
            {DROP_RATE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDropRateId(opt.id)}
                className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  dropRateId === opt.id
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-zinc-800 text-xs text-zinc-400">
            Guaranteed at Pack #500: <span className="font-bold text-emerald-400">100.0% (150 Shards)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
