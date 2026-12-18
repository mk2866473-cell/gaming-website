/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Globe,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  VALORANT_RANKED_REFERENCE_FACTS,
  VALORANT_RANKS,
  VALORANT_REGION_LIST,
  VALORANT_REGION_THRESHOLDS,
  ValorantDivisionNumber,
  ValorantRankId,
  ValorantRegionId,
  calculateValorantRrClimb,
  getRegionalThresholdRrForTier,
} from '../../data/valorantRankProgressionData';

interface QuickPreset {
  id: string;
  label: string;
  currentRankId: ValorantRankId;
  currentDivision: ValorantDivisionNumber | null;
  currentRr: number;
  targetRankId: ValorantRankId;
  targetDivision: ValorantDivisionNumber | null;
  targetRr: number;
  region: ValorantRegionId;
  avgGain: number;
  avgLoss: number;
  winRate: number;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'silver2-gold1',
    label: 'Silver 2 (40 RR) → Gold 1 (+20/-15, 55% WR)',
    currentRankId: 'silver',
    currentDivision: 2,
    currentRr: 40,
    targetRankId: 'gold',
    targetDivision: 1,
    targetRr: 0,
    region: 'NA',
    avgGain: 20,
    avgLoss: 15,
    winRate: 55,
  },
  {
    id: 'plat1-dia1',
    label: 'Platinum 1 (20 RR) → Diamond 1',
    currentRankId: 'platinum',
    currentDivision: 1,
    currentRr: 20,
    targetRankId: 'diamond',
    targetDivision: 1,
    targetRr: 0,
    region: 'NA',
    avgGain: 21,
    avgLoss: 16,
    winRate: 54,
  },
  {
    id: 'asc3-imm2',
    label: 'Ascendant 3 (50 RR) → Immortal 2 (NA 90 RR)',
    currentRankId: 'ascendant',
    currentDivision: 3,
    currentRr: 50,
    targetRankId: 'immortal',
    targetDivision: 2,
    targetRr: 90,
    region: 'NA',
    avgGain: 19,
    avgLoss: 17,
    winRate: 55,
  },
  {
    id: 'breakeven-check',
    label: 'Break-Even Test (+20/-15 @ 42.9% WR)',
    currentRankId: 'silver',
    currentDivision: 2,
    currentRr: 40,
    targetRankId: 'gold',
    targetDivision: 1,
    targetRr: 0,
    region: 'NA',
    avgGain: 20,
    avgLoss: 15,
    winRate: 42.9,
  },
];

function isUncappedRank(rankId: ValorantRankId): boolean {
  return rankId === 'immortal' || rankId === 'radiant';
}

export default function ValorantRrCalculator() {
  const [currentRankId, setCurrentRankId] = useState<ValorantRankId>('silver');
  const [currentDivision, setCurrentDivision] = useState<ValorantDivisionNumber | null>(2);
  const [currentRrInput, setCurrentRrInput] = useState<string>('40');

  const [targetRankId, setTargetRankId] = useState<ValorantRankId>('gold');
  const [targetDivision, setTargetDivision] = useState<ValorantDivisionNumber | null>(1);
  const [targetRrInput, setTargetRrInput] = useState<string>('0');

  const [region, setRegion] = useState<ValorantRegionId>('NA');
  const [avgGainInput, setAvgGainInput] = useState<string>('20');
  const [avgLossInput, setAvgLossInput] = useState<string>('15');
  const [winRateInput, setWinRateInput] = useState<string>('55');
  const [gameLengthInput, setGameLengthInput] = useState<string>('36');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedCurrentRr = useMemo(() => {
    const val = parseInt(currentRrInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return isUncappedRank(currentRankId) ? Math.min(5000, val) : Math.min(99, val);
  }, [currentRrInput, currentRankId]);

  const parsedTargetRr = useMemo(() => {
    const val = parseInt(targetRrInput, 10);
    if (!Number.isFinite(val) || val < 0) return 0;
    return isUncappedRank(targetRankId) ? Math.min(5000, val) : Math.min(99, val);
  }, [targetRrInput, targetRankId]);

  const parsedAvgGain = useMemo(() => {
    const val = parseFloat(avgGainInput);
    if (!Number.isFinite(val) || val < 1) return 1;
    return Math.min(60, val);
  }, [avgGainInput]);

  const parsedAvgLoss = useMemo(() => {
    const val = parseFloat(avgLossInput);
    if (!Number.isFinite(val) || val < 1) return 1;
    return Math.min(60, val);
  }, [avgLossInput]);

  const parsedWinRate = useMemo(() => {
    const val = parseFloat(winRateInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(100, val);
  }, [winRateInput]);

  const parsedGameLength = useMemo(() => {
    const val = parseFloat(gameLengthInput);
    if (!Number.isFinite(val) || val < 10) return 10;
    return Math.min(90, val);
  }, [gameLengthInput]);

  const result = useMemo(
    () =>
      calculateValorantRrClimb({
        currentRankId,
        currentDivision,
        currentRr: parsedCurrentRr,
        targetRankId,
        targetDivision,
        targetRr: parsedTargetRr,
        region,
        avgGainPerWin: parsedAvgGain,
        avgLossPerDefeat: parsedAvgLoss,
        winRatePct: parsedWinRate,
        avgGameLengthMin: parsedGameLength,
      }),
    [
      currentRankId,
      currentDivision,
      parsedCurrentRr,
      targetRankId,
      targetDivision,
      parsedTargetRr,
      region,
      parsedAvgGain,
      parsedAvgLoss,
      parsedWinRate,
      parsedGameLength,
    ]
  );

  const handleCurrentRankChange = (nextRank: ValorantRankId) => {
    const nextDiv: ValorantDivisionNumber | null =
      nextRank === 'radiant' ? null : currentDivision ?? 1;
    setCurrentRankId(nextRank);
    setCurrentDivision(nextDiv);
    if (isUncappedRank(nextRank)) {
      const floor = getRegionalThresholdRrForTier(nextRank, nextDiv, region);
      setCurrentRrInput(String(floor));
    } else if (parsedCurrentRr > 99) {
      setCurrentRrInput('50');
    }
  };

  const handleCurrentDivisionChange = (nextDiv: ValorantDivisionNumber) => {
    setCurrentDivision(nextDiv);
    if (currentRankId === 'immortal') {
      const floor = getRegionalThresholdRrForTier('immortal', nextDiv, region);
      setCurrentRrInput(String(floor));
    }
  };

  const handleTargetRankChange = (nextRank: ValorantRankId) => {
    const nextDiv: ValorantDivisionNumber | null =
      nextRank === 'radiant' ? null : targetDivision ?? 1;
    setTargetRankId(nextRank);
    setTargetDivision(nextDiv);
    if (isUncappedRank(nextRank)) {
      const floor = getRegionalThresholdRrForTier(nextRank, nextDiv, region);
      setTargetRrInput(String(floor));
    } else {
      setTargetRrInput('0');
    }
  };

  const handleTargetDivisionChange = (nextDiv: ValorantDivisionNumber) => {
    setTargetDivision(nextDiv);
    if (targetRankId === 'immortal') {
      const floor = getRegionalThresholdRrForTier('immortal', nextDiv, region);
      setTargetRrInput(String(floor));
    }
  };

  const handleRegionChange = (nextRegion: ValorantRegionId) => {
    setRegion(nextRegion);
    if (isUncappedRank(targetRankId)) {
      const floor = getRegionalThresholdRrForTier(targetRankId, targetDivision, nextRegion);
      setTargetRrInput(String(floor));
    }
    if (isUncappedRank(currentRankId)) {
      const floor = getRegionalThresholdRrForTier(currentRankId, currentDivision, nextRegion);
      setCurrentRrInput(String(floor));
    }
  };

  const applyPreset = (preset: QuickPreset) => {
    setCurrentRankId(preset.currentRankId);
    setCurrentDivision(preset.currentDivision);
    setCurrentRrInput(String(preset.currentRr));
    setTargetRankId(preset.targetRankId);
    setTargetDivision(preset.targetDivision);
    setTargetRrInput(String(preset.targetRr));
    setRegion(preset.region);
    setAvgGainInput(String(preset.avgGain));
    setAvgLossInput(String(preset.avgLoss));
    setWinRateInput(String(preset.winRate));
  };

  const handleReset = () => {
    applyPreset(QUICK_PRESETS[0]);
    setGameLengthInput('36');
  };

  const handleCopy = async () => {
    const lines = [
      `Valorant RR Climb (${region}): ${result.currentLabel} → ${result.targetLabel}`,
      `Net RR Needed: ${result.netRrNeeded.toLocaleString()} RR`,
      `Rate: +${parsedAvgGain} / -${parsedAvgLoss} RR at ${parsedWinRate}% WR (${result.netRrPerGame >= 0 ? '+' : ''}${result.netRrPerGame.toFixed(2)} net RR/game)`,
      `Break-even Win Rate: ${result.breakEvenWinRatePct.toFixed(1)}%`,
      result.alreadyReached
        ? 'Status: Target rank already reached'
        : result.isReachable && result.gamesNeeded !== null
        ? `Estimated Games Needed: ${result.gamesNeeded.toLocaleString()} games (~${(result.estimatedHours ?? 0).toFixed(1)} hrs)`
        : `Status: Unreachable at current win rate (need > ${result.breakEvenWinRatePct.toFixed(1)}% WR)`,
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

  const regionThresholds = VALORANT_REGION_THRESHOLDS[region];

  return (
    <div className="space-y-6">
      {/* Header & Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <Trophy className="w-4 h-4 shrink-0" />
            <span>9 Ranks · 25 Tiers (1 Lowest → 3 Highest) · 5 Regional Immortal/Radiant Floors</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Valorant RR Calculator — Games to Target Rank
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
                <span>Copy Result</span>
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

      {/* Quick Presets */}
      <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
        <div className="text-xs font-semibold text-[var(--text-soft)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Quick Climb Presets</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--surface)] border border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rank Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Current Rank */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
              Current Rank &amp; RR
            </span>
            <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
              {isUncappedRank(currentRankId) ? 'Uncapped Immortal+ RR' : '0–99 RR per tier'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="val-current-rank"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                Rank
              </label>
              <select
                id="val-current-rank"
                value={currentRankId}
                onChange={(e) => handleCurrentRankChange(e.target.value as ValorantRankId)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              >
                {VALORANT_RANKS.map((rank) => (
                  <option key={rank.id} value={rank.id}>
                    {rank.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="val-current-div"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                Tier (1 Lowest → 3 Highest)
              </label>
              {currentRankId === 'radiant' ? (
                <div className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono text-[var(--muted)]">
                  Top 500
                </div>
              ) : (
                <select
                  id="val-current-div"
                  value={currentDivision ?? 1}
                  onChange={(e) =>
                    handleCurrentDivisionChange(Number(e.target.value) as ValorantDivisionNumber)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                >
                  <option value={1}>Tier 1</option>
                  <option value={2}>Tier 2</option>
                  <option value={3}>Tier 3</option>
                </select>
              )}
            </div>

            <div>
              <label
                htmlFor="val-current-rr"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                {isUncappedRank(currentRankId) ? 'Current Immortal RR' : 'Current RR'}
              </label>
              <input
                id="val-current-rr"
                type="number"
                min={0}
                max={isUncappedRank(currentRankId) ? 5000 : 99}
                value={currentRrInput}
                onChange={(e) => setCurrentRrInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>
        </div>

        {/* Target Rank */}
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Target Rank &amp; Region
            </span>
            <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
              {isUncappedRank(targetRankId)
                ? `${region} floor prefilled (editable)`
                : '0–99 RR inside target tier'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="val-target-rank"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                Target Rank
              </label>
              <select
                id="val-target-rank"
                value={targetRankId}
                onChange={(e) => handleTargetRankChange(e.target.value as ValorantRankId)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
              >
                {VALORANT_RANKS.map((rank) => (
                  <option key={rank.id} value={rank.id}>
                    {rank.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="val-target-div"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                Target Tier
              </label>
              {targetRankId === 'radiant' ? (
                <div className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono text-[var(--muted)]">
                  Top 500
                </div>
              ) : (
                <select
                  id="val-target-div"
                  value={targetDivision ?? 1}
                  onChange={(e) =>
                    handleTargetDivisionChange(Number(e.target.value) as ValorantDivisionNumber)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                >
                  <option value={1}>Tier 1</option>
                  <option value={2}>Tier 2</option>
                  <option value={3}>Tier 3</option>
                </select>
              )}
            </div>

            <div>
              <label
                htmlFor="val-target-rr"
                className="block text-[11px] font-semibold text-[var(--muted)] mb-1"
              >
                {isUncappedRank(targetRankId) ? 'Target Immortal RR' : 'Target Tier RR'}
              </label>
              <input
                id="val-target-rr"
                type="number"
                min={0}
                max={isUncappedRank(targetRankId) ? 5000 : 99}
                value={targetRrInput}
                onChange={(e) => setTargetRrInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-[var(--muted)] flex items-center gap-1 mr-1">
              <Globe className="w-3 h-3" />
              Region (Immortal/Radiant):
            </span>
            {VALORANT_REGION_LIST.map((r) => (
              <button
                key={r.region}
                type="button"
                onClick={() => handleRegionChange(r.region)}
                className={`px-2 py-1 rounded text-[11px] font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  region === r.region
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {r.region}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* User-Entered RR Gain/Loss & Win Rate */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
            Match Pacing Inputs (Strictly User-Entered)
          </div>
          <div className="text-[11px] text-[var(--muted)]">
            Hidden MMR governs RR — this tool does not estimate MMR or predict gains.
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor="val-avg-gain"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Avg RR Gain per Win (+)
            </label>
            <input
              id="val-avg-gain"
              type="number"
              min={1}
              max={60}
              step={1}
              value={avgGainInput}
              onChange={(e) => setAvgGainInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-emerald-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="val-avg-loss"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Avg RR Loss per Defeat (−)
            </label>
            <input
              id="val-avg-loss"
              type="number"
              min={1}
              max={60}
              step={1}
              value={avgLossInput}
              onChange={(e) => setAvgLossInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-rose-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="val-win-rate"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Expected Win Rate (%)
            </label>
            <input
              id="val-win-rate"
              type="number"
              min={0}
              max={100}
              step={0.1}
              value={winRateInput}
              onChange={(e) => setWinRateInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="val-game-len"
              className="block text-xs font-semibold text-[var(--text)] mb-1"
            >
              Avg Match Length (min)
            </label>
            <input
              id="val-game-len"
              type="number"
              min={10}
              max={90}
              step={1}
              value={gameLengthInput}
              onChange={(e) => setGameLengthInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>
      </div>

      {/* Unreachable Guardrail Banner */}
      {!result.isReachable && !result.alreadyReached && (
        <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-500/40 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-sm font-bold text-rose-300">
              Unreachable at current win rate
            </div>
            <p className="text-xs text-[var(--text-soft)] leading-relaxed">
              At <span className="font-mono text-[var(--text)]">+{parsedAvgGain}</span> win /{' '}
              <span className="font-mono text-[var(--text)]">−{parsedAvgLoss}</span> loss, your
              break-even win rate is{' '}
              <span className="font-mono font-bold text-rose-300">
                {result.breakEvenWinRatePct.toFixed(1)}%
              </span>
              . At or below{' '}
              <span className="font-mono">{result.breakEvenWinRatePct.toFixed(1)}%</span>, net RR
              per game ({result.netRrPerGame >= 0 ? '+' : ''}
              {result.netRrPerGame.toFixed(2)}) cannot produce a net climb. Increase your win rate
              above{' '}
              <span className="font-mono font-bold text-[var(--text)]">
                {result.breakEvenWinRatePct.toFixed(1)}%
              </span>{' '}
              to project games needed.
            </p>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          className={`p-4 rounded-xl border space-y-1 ${
            !result.isReachable && !result.alreadyReached
              ? 'bg-rose-950/25 border-rose-500/40'
              : 'bg-[var(--surface-raised)] border-[var(--primary)]/40'
          }`}
        >
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            {result.alreadyReached
              ? 'Climb Status'
              : !result.isReachable
              ? 'Climb Status'
              : 'Estimated Games Needed'}
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.alreadyReached
              ? 'Reached'
              : !result.isReachable
              ? 'Unreachable'
              : result.gamesNeeded?.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.alreadyReached
              ? 'Target rank is at or below current RR'
              : !result.isReachable
              ? `Requires > ${result.breakEvenWinRatePct.toFixed(1)}% win rate`
              : `~${result.estimatedWins}W – ${result.estimatedLosses}L split`}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">Net RR Needed</div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.netRrNeeded.toLocaleString()} RR
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.currentLabel} → {result.targetLabel}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Net RR / Game &amp; Break-Even
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black font-mono tabular-nums ${
              result.netRrPerGame > 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {result.netRrPerGame >= 0 ? '+' : ''}
            {result.netRrPerGame.toFixed(2)} RR
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Break-even WR:{' '}
            <span className="font-mono font-bold text-[var(--text)]">
              {result.breakEvenWinRatePct.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">Estimated Play Time</div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.estimatedHours !== null ? `${result.estimatedHours.toFixed(1)}h` : '—'}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.estimatedMinutes !== null
              ? `${Math.round(result.estimatedMinutes).toLocaleString()} mins @ ${parsedGameLength}m/game`
              : 'Raise win rate above break-even'}
          </div>
        </div>
      </div>

      {/* Radiant Top 500 Callout */}
      {result.targetsTop500Radiant && (
        <div className="p-3.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] flex items-start gap-2.5 text-xs text-[var(--text-soft)]">
          <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--text)]">
              {region} Radiant Floor ({regionThresholds.radiantMinRr} RR) + Top 500 Requirement:
            </strong>{' '}
            Hitting {regionThresholds.radiantMinRr} RR inside Immortal is the minimum RR threshold —
            promoting to Radiant ALSO requires holding a Top 500 leaderboard slot in {region}.
          </div>
        </div>
      )}

      {/* Tier-by-Tier Climb Breakdown */}
      {result.steps.length > 0 && (
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Step-by-Step Tier &amp; RR Breakdown
            </h3>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              100-RR promotions · Next tier starts at ≥10 RR floor
            </span>
          </div>

          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-2 pr-3 font-semibold">Segment</th>
                  <th className="py-2 px-3 font-semibold text-right">Segment RR</th>
                  <th className="py-2 px-3 font-semibold text-right">Cumulative RR</th>
                  <th className="py-2 pl-3 font-semibold text-right">Cum. Games</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {result.steps.map((step, index) => (
                  <tr key={`${step.label}-${index}`}>
                    <td className="py-2 pr-3">
                      <div className="font-semibold text-[var(--text)]">{step.label}</div>
                      <div className="text-[11px] text-[var(--muted)]">{step.note}</div>
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[var(--text-soft)] tabular-nums">
                      +{step.rrNeededInSegment} RR
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[var(--text)] tabular-nums">
                      {step.cumulativeRr} RR
                    </td>
                    <td className="py-2 pl-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {step.projectedGames !== null ? `${step.projectedGames}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
            <span>
              Promotion floor math: Promoting at 100 RR starts your next tier at ≥10 RR (with any
              surplus carrying forward), so each subsequent tier requires up to 90 RR rather than
              100 RR.
            </span>
          </p>
        </div>
      )}

      {/* Regional Immortal & Radiant Thresholds + §2 Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[var(--accent)]" />
              <span>Immortal &amp; Radiant Regional Thresholds</span>
            </h3>
            <span className="text-[11px] font-mono text-[var(--muted)]">Uncapped RR above Imm 1</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-2 pr-2 font-semibold">Region</th>
                  <th className="py-2 px-2 font-semibold text-right">Imm 1</th>
                  <th className="py-2 px-2 font-semibold text-right">Imm 2</th>
                  <th className="py-2 px-2 font-semibold text-right">Imm 3</th>
                  <th className="py-2 pl-2 font-semibold text-right">Radiant*</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {VALORANT_REGION_LIST.map((row) => {
                  const isActive = row.region === region;
                  return (
                    <tr
                      key={row.region}
                      className={isActive ? 'bg-[var(--primary)]/10 font-bold' : ''}
                    >
                      <td className="py-2 pr-2 font-mono text-[var(--text)]">{row.region}</td>
                      <td className="py-2 px-2 text-right font-mono text-[var(--text-soft)] tabular-nums">
                        {row.immortal1MinRr} RR
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-[var(--text)] tabular-nums">
                        {row.immortal2MinRr} RR
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-[var(--text)] tabular-nums">
                        {row.immortal3MinRr} RR
                      </td>
                      <td className="py-2 pl-2 text-right font-mono text-[var(--accent)] tabular-nums">
                        {row.radiantMinRr} RR
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            *Radiant ALSO requires being in the region&apos;s Top 500 players in addition to the
            minimum RR floor above.
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
            <span>Verified Competitive Rules &amp; Mechanics</span>
          </h3>
          <ul className="space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
            {VALORANT_RANKED_REFERENCE_FACTS.summaryBullets.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-[var(--accent)] font-mono mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-[var(--muted)] pt-1 border-t border-[var(--border)]/60">
            {VALORANT_RANKED_REFERENCE_FACTS.mmrDisclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
