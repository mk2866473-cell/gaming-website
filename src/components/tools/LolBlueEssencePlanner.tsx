/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  LOL_BE_DEFAULT_NEW_RELEASE_COUNT,
  LOL_BE_FIXED_ROSTER_COST,
  LOL_BE_FULL_ROSTER_COST,
  LOL_BE_NOTES,
  LOL_BE_RANKED_20_FROM_ZERO,
  LOL_BE_TIERS,
  LolBePlanMap,
  LolBeTierId,
  calculateLolBePlan,
} from '../../data/lolEconomyData';

type PlanMode = 'full_roster' | 'ranked_20' | 'custom';

const ZERO_MAP: LolBePlanMap = {
  beginner: 0,
  early: 0,
  mid: 0,
  majority: 0,
  new_release: 0,
};

const DEFAULT_FULL_TARGET_MAP: LolBePlanMap = {
  beginner: 23,
  early: 32,
  mid: 47,
  majority: 64,
  new_release: LOL_BE_DEFAULT_NEW_RELEASE_COUNT,
};

export default function LolBlueEssencePlanner() {
  const [planMode, setPlanMode] = useState<PlanMode>('full_roster');
  const [newReleaseAvailInput, setNewReleaseAvailInput] = useState<string>(
    String(LOL_BE_DEFAULT_NEW_RELEASE_COUNT)
  );
  const [currentBeInput, setCurrentBeInput] = useState<string>('0');
  const [ownedMap, setOwnedMap] = useState<LolBePlanMap>({ ...ZERO_MAP });
  const [customTargetMap, setCustomTargetMap] = useState<LolBePlanMap>({
    ...DEFAULT_FULL_TARGET_MAP,
  });
  const [shardsMap, setShardsMap] = useState<LolBePlanMap>({ ...ZERO_MAP });
  const [includeJhinDiscount, setIncludeJhinDiscount] = useState<boolean>(true);
  const [includeVelKozDiscount, setIncludeVelKozDiscount] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedNewReleaseAvail = useMemo(() => {
    const val = parseInt(newReleaseAvailInput, 10);
    return Number.isFinite(val) && val >= 0 ? Math.min(50, val) : 0;
  }, [newReleaseAvailInput]);

  const parsedCurrentBe = useMemo(() => {
    const val = parseInt(currentBeInput, 10);
    return Number.isFinite(val) && val >= 0 ? Math.min(10_000_000, val) : 0;
  }, [currentBeInput]);

  const effectiveTargetMap: LolBePlanMap = useMemo(() => {
    if (planMode === 'full_roster') {
      return {
        beginner: 23,
        early: 32,
        mid: 47,
        majority: 64,
        new_release: parsedNewReleaseAvail,
      };
    }
    if (planMode === 'ranked_20') {
      // Target 20 cheapest champions total starting from current owned
      let remaining = 20;
      const out: LolBePlanMap = { ...ZERO_MAP };
      for (const tier of LOL_BE_TIERS) {
        const cap = tier.fixedChampionCount ?? parsedNewReleaseAvail;
        const already = Math.min(cap, ownedMap[tier.id] || 0);
        const takeAlready = Math.min(remaining, already);
        out[tier.id] = takeAlready;
        remaining -= takeAlready;
      }
      if (remaining > 0) {
        for (const tier of LOL_BE_TIERS) {
          if (remaining <= 0) break;
          const cap = tier.fixedChampionCount ?? parsedNewReleaseAvail;
          const room = Math.max(0, cap - out[tier.id]);
          const add = Math.min(remaining, room);
          out[tier.id] += add;
          remaining -= add;
        }
      }
      return out;
    }
    return customTargetMap;
  }, [planMode, parsedNewReleaseAvail, ownedMap, customTargetMap]);

  const result = useMemo(
    () =>
      calculateLolBePlan({
        targetPerTier: effectiveTargetMap,
        ownedPerTier: ownedMap,
        shardsPerTier: shardsMap,
        currentBeBalance: parsedCurrentBe,
        newReleaseAvailableCount: parsedNewReleaseAvail,
        includeJhinDiscount,
        includeVelKozDiscount,
      }),
    [
      effectiveTargetMap,
      ownedMap,
      shardsMap,
      parsedCurrentBe,
      parsedNewReleaseAvail,
      includeJhinDiscount,
      includeVelKozDiscount,
    ]
  );

  const updateMap = (
    setter: React.Dispatch<React.SetStateAction<LolBePlanMap>>,
    tierId: LolBeTierId,
    rawVal: string,
    maxCap: number
  ) => {
    const num = parseInt(rawVal, 10);
    const safe = Number.isFinite(num) && num >= 0 ? Math.min(maxCap, num) : 0;
    setter((prev) => ({ ...prev, [tierId]: safe }));
  };

  const handleReset = () => {
    setPlanMode('full_roster');
    setNewReleaseAvailInput(String(LOL_BE_DEFAULT_NEW_RELEASE_COUNT));
    setCurrentBeInput('0');
    setOwnedMap({ ...ZERO_MAP });
    setCustomTargetMap({ ...DEFAULT_FULL_TARGET_MAP });
    setShardsMap({ ...ZERO_MAP });
    setIncludeJhinDiscount(true);
    setIncludeVelKozDiscount(true);
  };

  const handleCopy = async () => {
    const lines = [
      `LoL Blue Essence Planner (Mode: ${planMode === 'full_roster' ? 'Full Roster Tiers' : planMode === 'ranked_20' ? '20-Champ Ranked Minimum' : 'Custom Goal'})`,
      `Full Store BE Cost: ${result.totalFullStoreCostBe.toLocaleString()} BE (${result.totalStillNeeded} champions needed)`,
      `After Shard Plan (60% upgrade / 40% disenchant): ${result.netBeRequiredAfterShards.toLocaleString()} BE`,
      `Current BE Balance: ${result.currentBeBalance.toLocaleString()} BE → Remaining Gap: ${result.remainingBeGap.toLocaleString()} BE`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Layers className="w-4 h-4 shrink-0" />
            <span>§8 Patch 25.05+ BE Tiers · 40% Disenchant / 60% Shard Upgrade</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Blue Essence Champion Planner
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Plan</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Mode Selector + Global Balance/New-Release Inputs */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] gap-1">
            <button
              type="button"
              onClick={() => setPlanMode('full_roster')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                planMode === 'full_roster'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              Full Roster ({LOL_BE_FULL_ROSTER_COST.toLocaleString()} BE w/ 5 New Releases)
            </button>
            <button
              type="button"
              onClick={() => setPlanMode('ranked_20')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                planMode === 'ranked_20'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              Cheapest 20-Champ Ranked Minimum
            </button>
            <button
              type="button"
              onClick={() => setPlanMode('custom')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                planMode === 'custom'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              Custom Goal Per Tier
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="lol-be-balance" className="block text-[11px] text-[var(--muted)] mb-1">
              Current Blue Essence Balance
            </label>
            <input
              id="lol-be-balance"
              type="number"
              min={0}
              max={10000000}
              step={100}
              value={currentBeInput}
              onChange={(e) => setCurrentBeInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-be-newrel" className="block text-[11px] text-[var(--muted)] mb-1">
              Current 3,150 BE New-Release Champions (Default: {LOL_BE_DEFAULT_NEW_RELEASE_COUNT})
            </label>
            <input
              id="lol-be-newrel"
              type="number"
              min={0}
              max={50}
              value={newReleaseAvailInput}
              onChange={(e) => setNewReleaseAvailInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--text-soft)]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeJhinDiscount}
              onChange={(e) => setIncludeJhinDiscount(e.target.checked)}
              className="rounded border-[var(--border)] accent-[var(--primary)]"
            />
            <span>Still need Jhin (2,222 BE instead of 2,400 BE)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeVelKozDiscount}
              onChange={(e) => setIncludeVelKozDiscount(e.target.checked)}
              className="rounded border-[var(--border)] accent-[var(--primary)]"
            />
            <span>Still need Vel’Koz (1,570 BE instead of 2,400 BE)</span>
          </label>
        </div>
      </div>

      {/* Interactive Tier Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Owned Champions &amp; Shards by §8 BE Tier
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            Upgrade shard (60% cost) first · Disenchant surplus (40% yield)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2.5 px-3 font-semibold">Tier (BE / RP)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Target Owned</th>
                <th className="py-2.5 px-3 font-semibold text-right">Owned Now</th>
                <th className="py-2.5 px-3 font-semibold text-right">Still Needed</th>
                <th className="py-2.5 px-3 font-semibold text-right">Shards Owned</th>
                <th className="py-2.5 px-3 font-semibold text-right">Upgraded (60%)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Net Tier BE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {result.rows.map((row) => {
                const maxCap = row.tier.fixedChampionCount ?? parsedNewReleaseAvail;
                return (
                  <tr key={row.tier.id} className="text-[var(--text)]">
                    <td className="py-2.5 px-3">
                      <div className="font-bold">{row.tier.label}</div>
                      <div className="text-[11px] text-[var(--muted)] font-mono">
                        {row.tier.rpPrice} RP · Up {row.tier.upgradeBe} / Dis {row.tier.disenchantBe} BE
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {planMode === 'custom' ? (
                        <input
                          type="number"
                          min={0}
                          max={maxCap}
                          value={customTargetMap[row.tier.id]}
                          onChange={(e) =>
                            updateMap(setCustomTargetMap, row.tier.id, e.target.value, maxCap)
                          }
                          aria-label={`Target champions for ${row.tier.label}`}
                          className="w-16 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right font-mono font-bold text-[var(--text)] tabular-nums"
                        />
                      ) : (
                        <span className="font-mono font-bold tabular-nums">
                          {row.targetCount}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        max={maxCap}
                        value={ownedMap[row.tier.id]}
                        onChange={(e) =>
                          updateMap(setOwnedMap, row.tier.id, e.target.value, maxCap)
                        }
                        aria-label={`Owned champions in ${row.tier.label}`}
                        className="w-16 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {row.stillNeeded}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={shardsMap[row.tier.id]}
                        onChange={(e) =>
                          updateMap(setShardsMap, row.tier.id, e.target.value, 500)
                        }
                        aria-label={`Shards owned in ${row.tier.label}`}
                        className="w-16 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-right font-mono font-bold text-emerald-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-400 tabular-nums">
                      {row.upgradedWithShards}{' '}
                      {row.surplusShards > 0 ? `(+${row.surplusShards} dis)` : ''}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                      {(row.optimizedSpendBe - row.surplusDisenchantBe).toLocaleString()} BE
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Remaining BE Gap
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.remainingBeGap.toLocaleString()} BE
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            After {result.currentBeBalance.toLocaleString()} BE balance
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Net Cost After Shards
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.netBeRequiredAfterShards.toLocaleString()} BE
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Full store: {result.totalFullStoreCostBe.toLocaleString()} BE
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Shard Savings + Disenchant
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {result.shardSavingsBe.toLocaleString()} BE
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Surplus disenchants: +{result.totalSurplusDisenchantBe.toLocaleString()} BE
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Cheapest 20-Champ Ranked Path
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.ranked20.cheapestStoreCostBe.toLocaleString()} BE
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.ranked20.championsNeededFor20} needed (from 0 = {LOL_BE_RANKED_20_FROM_ZERO.toLocaleString()} BE)
          </div>
        </div>
      </div>

      {/* §8 Reference Notes */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>§8 Blue Essence Tier Reference &amp; Store Exceptions</span>
        </div>
        <p>
          <strong className="text-[var(--text)]">Fixed-Tier &amp; Full Roster Cost:</strong>{' '}
          23 × 225 + 32 × 675 + 47 × 1,575 + 62 × 2,400 + 2,222 (Jhin) + 1,570 (Vel’Koz) ={' '}
          <span className="font-mono font-bold text-[var(--accent)]">
            {LOL_BE_FIXED_ROSTER_COST.toLocaleString()} BE
          </span>{' '}
          for all 166 fixed-tier champions, or{' '}
          <span className="font-mono font-bold text-[var(--accent)]">
            {LOL_BE_FULL_ROSTER_COST.toLocaleString()} BE
          </span>{' '}
          across 171 champions with 5 × 3,150 BE new releases. Cheapest 20-champion Ranked minimum from 0 owned = 20 × 225 ={' '}
          <span className="font-mono font-bold text-[var(--accent)]">
            {LOL_BE_RANKED_20_FROM_ZERO.toLocaleString()} BE
          </span>.
        </p>
        <p>{LOL_BE_NOTES.rpExceptions}</p>
        <p>{LOL_BE_NOTES.jokePriceFootnote}</p>
        <p className="text-[11px] text-[var(--muted)]">{LOL_BE_NOTES.sources2026}</p>
      </div>
    </div>
  );
}
