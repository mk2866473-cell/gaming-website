/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Trophy,
  Crosshair,
  Award,
  Sparkles,
  Target,
  Info,
} from 'lucide-react';

export interface ApexRankTier {
  id: string;
  name: string;
  minRp: number;
  maxRp: number; // next major tier start
  divSize: number;
  entryCost: number;
  nextTierName: string;
  colorClass: string;
}

export const APEX_RANK_TIERS: ApexRankTier[] = [
  {
    id: 'rookie',
    name: 'Rookie',
    minRp: 0,
    maxRp: 1000,
    divSize: 250,
    entryCost: 0,
    nextTierName: 'Bronze IV',
    colorClass: 'text-zinc-300',
  },
  {
    id: 'bronze',
    name: 'Bronze',
    minRp: 1000,
    maxRp: 4000,
    divSize: 750,
    entryCost: 20,
    nextTierName: 'Silver IV',
    colorClass: 'text-amber-600',
  },
  {
    id: 'silver',
    name: 'Silver',
    minRp: 4000,
    maxRp: 7000,
    divSize: 750,
    entryCost: 35,
    nextTierName: 'Gold IV',
    colorClass: 'text-slate-300',
  },
  {
    id: 'gold',
    name: 'Gold',
    minRp: 7000,
    maxRp: 10000,
    divSize: 750,
    entryCost: 50,
    nextTierName: 'Platinum IV',
    colorClass: 'text-amber-400',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    minRp: 10000,
    maxRp: 14000,
    divSize: 1000,
    entryCost: 65,
    nextTierName: 'Diamond IV',
    colorClass: 'text-cyan-400',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    minRp: 14000,
    maxRp: 18000,
    divSize: 1000,
    entryCost: 80,
    nextTierName: 'Master',
    colorClass: 'text-sky-400',
  },
  {
    id: 'master',
    name: 'Master / Predator',
    minRp: 18000,
    maxRp: 0,
    divSize: 1000,
    entryCost: 100,
    nextTierName: 'Top 750 Predator (Dynamic)',
    colorClass: 'text-purple-400',
  },
];

export function getPlacementRp(placement: number): number {
  if (placement === 1) return 125;
  if (placement === 2) return 95;
  if (placement === 3) return 75;
  if (placement === 4) return 55;
  if (placement === 5) return 45;
  if (placement <= 8) return 30;
  if (placement <= 10) return 20;
  if (placement <= 13) return 5;
  return 0;
}

export function getKpValueByPlacement(placement: number): number {
  if (placement === 1) return 26;
  if (placement <= 3) return 22;
  if (placement <= 5) return 18;
  if (placement <= 8) return 14;
  if (placement <= 10) return 12;
  if (placement <= 13) return 8;
  return 4;
}

export function getRankInfoFromRp(rp: number): {
  tier: ApexRankTier;
  divisionLabel: string;
  divProgressPct: number;
  rpToNextDiv: number;
  rpToNextTier: number | null;
} {
  const safeRp = Math.max(0, Math.floor(rp));
  const tier =
    [...APEX_RANK_TIERS].reverse().find((t) => safeRp >= t.minRp) || APEX_RANK_TIERS[0];

  if (tier.id === 'master') {
    return {
      tier,
      divisionLabel: 'Master (Top 750 / Platform = Predator)',
      divProgressPct: 100,
      rpToNextDiv: 0,
      rpToNextTier: null,
    };
  }

  const offset = safeRp - tier.minRp;
  const divIdx = Math.min(3, Math.floor(offset / tier.divSize));
  const roman = ['IV', 'III', 'II', 'I'][divIdx];
  const divEndRp = tier.minRp + (divIdx + 1) * tier.divSize;
  const divStartRp = tier.minRp + divIdx * tier.divSize;
  const divProgressPct = Math.min(
    100,
    Math.round(((safeRp - divStartRp) / tier.divSize) * 100)
  );

  return {
    tier,
    divisionLabel: `${tier.name} ${roman}`,
    divProgressPct,
    rpToNextDiv: Math.max(0, divEndRp - safeRp),
    rpToNextTier: Math.max(0, tier.maxRp - safeRp),
  };
}

export default function ApexRankedPointsCalculator() {
  const [currentRp, setCurrentRp] = useState<number>(11200);
  const [placement, setPlacement] = useState<number>(3);
  const [kills, setKills] = useState<number>(4);
  const [assists, setAssists] = useState<number>(2);
  const [participation, setParticipation] = useState<number>(1);
  const [top5Streak, setTop5Streak] = useState<number>(0);

  const rankInfo = useMemo(() => getRankInfoFromRp(currentRp), [currentRp]);

  const calc = useMemo(() => {
    const entryCost = rankInfo.tier.entryCost;
    const placementRp = getPlacementRp(placement);
    const kpValue = getKpValueByPlacement(placement);

    // Full KP from kills & assists; soft diminishing above 6 KP (0.5x after 6 KP)
    const directKp = kills + assists;
    const fullCapKp = Math.min(6, directKp);
    const overflowKp = Math.max(0, directKp - 6);
    const killAssistRp = Math.round(fullCapKp * kpValue + overflowKp * (kpValue * 0.5));

    // Participation yields 50% of per-KP value
    const participationRp = Math.round(participation * (kpValue * 0.5));

    // Consecutive Top 5 Streak Bonus (10 -> 20 -> 30 -> 40 RP max)
    const streakBonusRp = placement <= 5 ? Math.min(40, top5Streak * 10) : 0;

    const grossRp = placementRp + killAssistRp + participationRp + streakBonusRp;
    const netRp = grossRp - entryCost;

    const gamesToNextDiv =
      netRp > 0 && rankInfo.rpToNextDiv > 0 ? Math.ceil(rankInfo.rpToNextDiv / netRp) : null;
    const gamesToNextTier =
      netRp > 0 && rankInfo.rpToNextTier !== null && rankInfo.rpToNextTier > 0
        ? Math.ceil(rankInfo.rpToNextTier / netRp)
        : null;

    return {
      entryCost,
      placementRp,
      kpValue,
      killAssistRp,
      participationRp,
      streakBonusRp,
      grossRp,
      netRp,
      gamesToNextDiv,
      gamesToNextTier,
      projectedRp: Math.max(0, currentRp + netRp),
    };
  }, [currentRp, placement, kills, assists, participation, top5Streak, rankInfo]);

  const placementSweep = useMemo(() => {
    return [1, 2, 3, 5, 8, 10, 13, 16].map((pos) => {
      const pRp = getPlacementRp(pos);
      const kpV = getKpValueByPlacement(pos);
      const direct = kills + assists;
      const kpRp = Math.round(
        Math.min(6, direct) * kpV + Math.max(0, direct - 6) * kpV * 0.5 + participation * kpV * 0.5
      );
      const streak = pos <= 5 ? Math.min(40, top5Streak * 10) : 0;
      const net = pRp + kpRp + streak - calc.entryCost;
      return { pos, pRp, kpV, kpRp, net };
    });
  }, [kills, assists, participation, top5Streak, calc.entryCost]);

  return (
    <div className="space-y-6">
      {/* Quick Rank Presets */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
          <Sparkles className="w-4 h-4 text-rose-400" />
          <span>Quick Rank Presets:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Silver II (4,800 RP)', rp: 4800 },
            { label: 'Gold I (9,400 RP)', rp: 9400 },
            { label: 'Platinum III (11,200 RP)', rp: 11200 },
            { label: 'Diamond IV (14,200 RP)', rp: 14200 },
            { label: 'Master (18,500 RP)', rp: 18500 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setCurrentRp(preset.rp)}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-300 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-rose-400" />
              <span>Rank, Placement &amp; Kill Inputs</span>
            </h2>
            <span className={`text-xs font-mono font-bold ${rankInfo.tier.colorClass}`}>
              {rankInfo.divisionLabel} (−{calc.entryCost} RP)
            </span>
          </div>

          {/* Current RP Input & Slider */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="apex-current-rp" className="text-xs font-semibold text-zinc-300">
                Current Ranked Points (RP)
              </label>
              <input
                id="apex-current-rp"
                type="number"
                min={0}
                max={35000}
                step={50}
                value={currentRp}
                onChange={(e) => setCurrentRp(Math.max(0, Number(e.target.value) || 0))}
                className="w-28 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1 text-right text-sm font-mono font-bold text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <input
              type="range"
              min={0}
              max={30000}
              step={100}
              value={Math.min(30000, currentRp)}
              onChange={(e) => setCurrentRp(Number(e.target.value))}
              aria-label="Current Ranked Points slider"
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          {/* Squad Placement Slider */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="apex-placement" className="font-semibold text-zinc-300 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Squad Placement (Out of 20 Squads)</span>
              </label>
              <span className="font-mono font-bold text-amber-300">
                #{placement} ({calc.placementRp} Placement RP)
              </span>
            </div>
            <input
              id="apex-placement"
              type="range"
              min={1}
              max={20}
              step={1}
              value={placement}
              onChange={(e) => setPlacement(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[1, 2, 3, 5, 8, 10, 14].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlacement(p)}
                  className={`px-2 py-1 rounded border text-[11px] font-mono font-bold cursor-pointer ${
                    placement === p
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  #{p}
                </button>
              ))}
            </div>
          </div>

          {/* Kills, Assists & Participation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 space-y-1.5">
              <label htmlFor="apex-kills" className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                <Crosshair className="w-3.5 h-3.5 text-rose-400" />
                <span>Kills</span>
              </label>
              <input
                id="apex-kills"
                type="number"
                min={0}
                max={30}
                value={kills}
                onChange={(e) => setKills(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 space-y-1.5">
              <label htmlFor="apex-assists" className="text-xs font-semibold text-zinc-300 block">
                Assists
              </label>
              <input
                id="apex-assists"
                type="number"
                min={0}
                max={30}
                value={assists}
                onChange={(e) => setAssists(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 space-y-1.5">
              <label htmlFor="apex-part" className="text-xs font-semibold text-zinc-300 block">
                Participation (50%)
              </label>
              <input
                id="apex-part"
                type="number"
                min={0}
                max={30}
                value={participation}
                onChange={(e) => setParticipation(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Top 5 Streak Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300">Consecutive Top-5 Match Streak</span>
              <span className="font-mono text-emerald-400 font-bold">
                +{calc.streakBonusRp} RP Streak Bonus
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTop5Streak(st)}
                  className={`py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                    top5Streak === st
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {st === 0 ? 'None' : `${st}× (+${st * 10})`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Results & Progression */}
        <div className="lg:col-span-6 space-y-4">
          {/* Primary RP Result */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Match RP Summary
              </span>
              <span className="text-xs font-mono text-zinc-400">
                {calc.kpValue} RP / Kill at #{placement}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div
                className={`rounded-xl p-3.5 border ${
                  calc.netRp >= 0
                    ? 'bg-emerald-950/35 border-emerald-500/40'
                    : 'bg-red-950/35 border-red-500/40'
                }`}
              >
                <div className="text-[11px] font-semibold text-zinc-400 uppercase">Net Match RP</div>
                <div
                  className={`text-2xl sm:text-3xl font-black font-mono mt-1 tabular-nums ${
                    calc.netRp >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {calc.netRp >= 0 ? `+${calc.netRp}` : calc.netRp} RP
                </div>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5">
                <div className="text-[11px] font-semibold text-zinc-400 uppercase">Entry Cost</div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-red-400 mt-1 tabular-nums">
                  −{calc.entryCost}
                </div>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5">
                <div className="text-[11px] font-semibold text-zinc-400 uppercase">Gross RP</div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-amber-300 mt-1 tabular-nums">
                  +{calc.grossRp}
                </div>
              </div>
            </div>

            {/* Granular RP Sources */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-[10px] uppercase text-zinc-400">Placement (#{placement})</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">+{calc.placementRp} RP</div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-[10px] uppercase text-zinc-400">Kills + Assists</div>
                <div className="font-mono font-bold text-rose-300 mt-0.5">+{calc.killAssistRp} RP</div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-[10px] uppercase text-zinc-400">Participation</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">+{calc.participationRp} RP</div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-lg p-2.5">
                <div className="text-[10px] uppercase text-zinc-400">Top-5 Streak</div>
                <div className="font-mono font-bold text-emerald-300 mt-0.5">+{calc.streakBonusRp} RP</div>
              </div>
            </div>
          </div>

          {/* Climb Pace & Games to Next Rank */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <span>Climb Tracker ({rankInfo.divisionLabel})</span>
              </h3>
              <span className="font-mono text-xs text-zinc-400">
                After Match: <strong className="text-white">{calc.projectedRp.toLocaleString()} RP</strong>
              </span>
            </div>

            {/* Division Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-semibold">{rankInfo.divisionLabel}</span>
                <span className="font-mono text-zinc-400">
                  {rankInfo.rpToNextDiv > 0
                    ? `${rankInfo.rpToNextDiv.toLocaleString()} RP to Next Division`
                    : 'Uncapped — Predator is Top 750 / Platform'}
                </span>
              </div>
              <div className="h-2.5 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all"
                  style={{ width: `${rankInfo.divProgressPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5">
                <div className="text-zinc-400">Games to Next Division</div>
                <div className="text-2xl font-black font-mono text-cyan-300 mt-0.5">
                  {rankInfo.tier.id === 'master'
                    ? 'Uncapped'
                    : calc.gamesToNextDiv !== null
                    ? `${calc.gamesToNextDiv} games`
                    : 'Net RP ≤ 0'}
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  At {calc.netRp >= 0 ? `+${calc.netRp}` : calc.netRp} net RP/game
                </div>
              </div>

              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3.5">
                <div className="text-zinc-400">Games to {rankInfo.tier.nextTierName}</div>
                <div className="text-2xl font-black font-mono text-emerald-400 mt-0.5">
                  {rankInfo.rpToNextTier === null
                    ? 'Dynamic Top 750'
                    : calc.gamesToNextTier !== null
                    ? `${calc.gamesToNextTier} games`
                    : 'Net RP ≤ 0'}
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  {rankInfo.rpToNextTier === null
                    ? 'Live cutoff per platform (PC / PS / Xbox / Switch); no fixed RP cap'
                    : `${rankInfo.rpToNextTier.toLocaleString()} RP total remaining`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Placement Break-Even Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Net RP by Placement (With {kills} Kills / {assists} Assists in {rankInfo.tier.name})</span>
          </h3>
          <span className="text-[11px] text-zinc-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span>Kill value scales sharply inside Top 10 and Top 5</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {placementSweep.map((item) => (
            <button
              key={item.pos}
              type="button"
              onClick={() => setPlacement(item.pos)}
              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                placement === item.pos
                  ? 'bg-violet-950/40 border-violet-500'
                  : 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="text-xs font-bold text-white font-mono">#{item.pos}</div>
              <div
                className={`text-sm font-black font-mono mt-0.5 ${
                  item.net >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {item.net >= 0 ? `+${item.net}` : item.net} RP
              </div>
              <div className="text-[10px] text-zinc-500 font-mono">
                {item.kpV} RP/KP
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
