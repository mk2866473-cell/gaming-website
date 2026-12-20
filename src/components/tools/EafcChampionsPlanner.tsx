/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Copy,
  Info,
  RefreshCw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import {
  calculateChampionsLiveRun,
  calculateChampionsRequalification,
  CHAMPIONS_QUALIFICATION_CQP,
  CHAMPIONS_REWARDS_TABLE,
  CHAMPIONS_TOKENS_LABEL,
  CHAMPIONS_TOTAL_MATCHES,
  getChampionsRankByWins,
} from '../../data/eafcSeasonAndChampionsData';

type ChampionsTab = 'lookup' | 'live-run' | 'requalification';

export default function EafcChampionsPlanner() {
  const [activeTab, setActiveTab] = useState<ChampionsTab>('lookup');

  // 1. Rewards Lookup State
  const [lookupWins, setLookupWins] = useState<number>(7);

  // 2. Live-Run Mode State
  const [matchesPlayed, setMatchesPlayed] = useState<number>(9);
  const [winsSoFar, setWinsSoFar] = useState<number>(5);

  // 3. Re-qualification Check State
  const [currentCqp, setCurrentCqp] = useState<number>(640);
  const [projectedWins, setProjectedWins] = useState<number>(9);

  const [copied, setCopied] = useState<boolean>(false);

  const selectedRank = useMemo(() => getChampionsRankByWins(lookupWins), [lookupWins]);
  const nextRankRow = useMemo(
    () => (lookupWins < CHAMPIONS_TOTAL_MATCHES ? getChampionsRankByWins(lookupWins + 1) : null),
    [lookupWins]
  );

  const liveRun = useMemo(
    () => calculateChampionsLiveRun(winsSoFar, matchesPlayed),
    [winsSoFar, matchesPlayed]
  );

  const requal = useMemo(
    () => calculateChampionsRequalification(currentCqp, projectedWins),
    [currentCqp, projectedWins]
  );

  const handleCopy = () => {
    let lines: string[] = [];
    if (activeTab === 'lookup') {
      lines = [
        `EA FC 27 FUT Champions (${selectedRank.wins} Wins) — ${selectedRank.rank}`,
        `Coins: ${selectedRank.coins.toLocaleString()}`,
        `${CHAMPIONS_TOKENS_LABEL}: ${selectedRank.tokens}`,
        `CQP Paid Back: ${selectedRank.cqpBack.toLocaleString()}`,
      ];
    } else if (activeTab === 'live-run') {
      lines = [
        `EA FC 27 Champions Live Run (${liveRun.winsSoFar}W / ${liveRun.matchesPlayed} played, ${liveRun.matchesRemaining} left)`,
        `Current Rank: ${liveRun.currentRow.rank}`,
        `Best Possible: ${liveRun.bestRow.wins} wins (${liveRun.bestRow.rank})`,
        `Worst Guaranteed: ${liveRun.worstRow.wins} wins (${liveRun.worstRow.rank})`,
      ];
    } else {
      lines = [
        `EA FC 27 Champions Re-Qualification Check`,
        `Current CQP: ${requal.currentCqp} + ${requal.projectedWins}W Finish (${requal.projectedRow.cqpBack} CQP back) = ${requal.totalCqpAfterFinish} CQP`,
        `CQP Still Needed for 1,000 Entry: ${requal.cqpStillNeeded}`,
      ];
    }

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Header & Tabs */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono font-bold text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>EA FC 27 FUT Champions — 15 Finals Matches</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Champions Planner, Rewards Lookup &amp; Re-Qualification Calculator
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
              Check verified 0–15 win rank rewards, track live run best/worst finish bounds, and
              verify CQP needed toward your next 1,000 CQP Finals entry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('lookup')}
              className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'lookup'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Rewards Lookup</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('live-run')}
              className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'live-run'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Live-Run Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('requalification')}
              className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'requalification'
                  ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-Qualification</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* TAB 1: Rewards Lookup (0-15 wins) */}
        {activeTab === 'lookup' && (
          <div className="space-y-5 pt-3 border-t border-[var(--border)]">
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 block">
                Select Finals Wins (0–15)
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-1.5">
                {Array.from({ length: 16 }, (_, w) => {
                  const active = lookupWins === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setLookupWins(w)}
                      className={`py-2 rounded-lg border text-xs font-mono font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-violet-500/40'
                      }`}
                    >
                      {w}W
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-4">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">
                  Rank ({selectedRank.wins} Wins)
                </span>
                <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">
                  {selectedRank.rank}
                </span>
                <span className="text-[11px] text-emerald-200/80 block">
                  {selectedRank.tier === 'None' ? 'No tier reward' : `${selectedRank.tier} Tier`}
                </span>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                  UT Coins
                </span>
                <span className="text-2xl font-extrabold font-mono text-[var(--text)] tabular-nums mt-1 block">
                  {selectedRank.coins.toLocaleString()}
                </span>
                {nextRankRow && (
                  <span className="text-[11px] text-[var(--muted)] font-mono">
                    {nextRankRow.wins}W: +{(nextRankRow.coins - selectedRank.coins).toLocaleString()}
                  </span>
                )}
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                  {CHAMPIONS_TOKENS_LABEL}
                </span>
                <span className="text-2xl font-extrabold font-mono text-violet-300 tabular-nums mt-1 block">
                  {selectedRank.tokens}
                </span>
                <span className="text-[11px] text-[var(--muted)] font-mono block">
                  {nextRankRow
                    ? `${nextRankRow.wins}W: +${nextRankRow.tokens - selectedRank.tokens} · `
                    : ''}
                  Seasons 1–2 payout (verify later seasons)
                </span>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                <span className="text-[10px] uppercase font-bold text-[var(--muted)] block">
                  CQP Paid Back
                </span>
                <span className="text-2xl font-extrabold font-mono text-emerald-400 tabular-nums mt-1 block">
                  {selectedRank.cqpBack.toLocaleString()}
                </span>
                <span className="text-[11px] text-[var(--muted)] font-mono">
                  {selectedRank.cqpBack >= CHAMPIONS_QUALIFICATION_CQP
                    ? 'Full 1,000 CQP re-qualification'
                    : nextRankRow
                    ? `${nextRankRow.wins}W: +${nextRankRow.cqpBack - selectedRank.cqpBack} CQP`
                    : ''}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Live-Run Mode */}
        {activeTab === 'live-run' && (
          <div className="space-y-5 pt-3 border-t border-[var(--border)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label
                  htmlFor="champ-matches-played"
                  className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
                >
                  Matches Played (0–15)
                </label>
                <input
                  id="champ-matches-played"
                  type="number"
                  min={0}
                  max={15}
                  value={matchesPlayed}
                  onChange={(e) => {
                    const m = Math.max(0, Math.min(15, Math.floor(Number(e.target.value) || 0)));
                    setMatchesPlayed(m);
                    if (winsSoFar > m) setWinsSoFar(m);
                  }}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label
                  htmlFor="champ-wins-so-far"
                  className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
                >
                  Wins So Far (0–{matchesPlayed})
                </label>
                <input
                  id="champ-wins-so-far"
                  type="number"
                  min={0}
                  max={matchesPlayed}
                  value={winsSoFar}
                  onChange={(e) =>
                    setWinsSoFar(
                      Math.max(0, Math.min(matchesPlayed, Math.floor(Number(e.target.value) || 0)))
                    )
                  }
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setMatchesPlayed(9);
                  setWinsSoFar(5);
                }}
                className="px-4 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono font-semibold text-violet-300 cursor-pointer"
              >
                Example: 9 Played · 5 Wins
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                  Current Rank ({liveRun.winsSoFar}W–{liveRun.lossesSoFar}L)
                </span>
                <div className="text-2xl font-extrabold text-[var(--text)]">
                  {liveRun.currentRow.rank}
                </div>
                <p className="text-xs text-[var(--muted)] font-mono">
                  {liveRun.matchesRemaining} match{liveRun.matchesRemaining === 1 ? '' : 'es'} left ·{' '}
                  {liveRun.currentRow.coins.toLocaleString()} coins · {liveRun.currentRow.tokens}{' '}
                  Champions Tokens (Seasons 1–2)
                </p>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-2xl p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                  Best Rank Still Reachable
                </span>
                <div className="text-2xl font-extrabold text-emerald-400">
                  {liveRun.bestRow.wins} Wins ({liveRun.bestRow.rank})
                </div>
                <p className="text-xs text-emerald-200/80 font-mono">
                  {liveRun.bestRow.coins.toLocaleString()} coins · {liveRun.bestRow.tokens}{' '}
                  Champions Tokens (Seasons 1–2) · {liveRun.bestRow.cqpBack} CQP
                </p>
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                  Worst Guaranteed Rank
                </span>
                <div className="text-2xl font-extrabold text-violet-300">
                  {liveRun.worstRow.wins} Wins ({liveRun.worstRow.rank})
                </div>
                <p className="text-xs text-[var(--muted)] font-mono">
                  {liveRun.worstRow.tokens} Champions Tokens (Seasons 1–2) · Guaranteed if 0 of{' '}
                  {liveRun.matchesRemaining} won
                </p>
              </div>
            </div>

            {/* Next Rank & Next Tier Targets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 text-xs space-y-1">
                <span className="font-bold text-violet-400 uppercase tracking-wider block">
                  Next Rank Target
                </span>
                {liveRun.nextRankRow ? (
                  <p className="text-[var(--text-soft)]">
                    Need <strong className="font-mono text-[var(--text)]">1 more win</strong> (
                    {liveRun.nextRankRow.wins}W) for{' '}
                    <strong className="text-[var(--text)]">{liveRun.nextRankRow.rank}</strong> —{' '}
                    {liveRun.nextRankReachable
                      ? `reachable (${liveRun.matchesRemaining} left)`
                      : 'out of remaining matches'}
                    .
                  </p>
                ) : (
                  <p className="text-emerald-400 font-semibold">Already at Elite I (15 wins).</p>
                )}
              </div>

              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 text-xs space-y-1">
                <span className="font-bold text-violet-400 uppercase tracking-wider block">
                  Next Tier Target
                </span>
                {liveRun.nextTierName && liveRun.nextTierStartRow ? (
                  <p className="text-[var(--text-soft)]">
                    Need{' '}
                    <strong className="font-mono text-[var(--text)]">
                      {liveRun.winsNeededForNextTier} more win
                      {liveRun.winsNeededForNextTier === 1 ? '' : 's'}
                    </strong>{' '}
                    ({liveRun.nextTierStartRow.wins}W) for{' '}
                    <strong className="text-[var(--text)]">
                      {liveRun.nextTierName} Tier ({liveRun.nextTierStartRow.rank})
                    </strong>{' '}
                    —{' '}
                    {liveRun.nextTierReachable
                      ? `reachable (${liveRun.matchesRemaining} left)`
                      : 'not reachable this run'}
                    .
                  </p>
                ) : (
                  <p className="text-emerald-400 font-semibold">
                    Already inside top Elite Tier (11–15 wins).
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Re-Qualification Check */}
        {activeTab === 'requalification' && (
          <div className="space-y-5 pt-3 border-t border-[var(--border)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label
                  htmlFor="champ-current-cqp"
                  className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
                >
                  Current CQP (Before Finish)
                </label>
                <input
                  id="champ-current-cqp"
                  type="number"
                  min={0}
                  max={5000}
                  value={currentCqp}
                  onChange={(e) => setCurrentCqp(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-base font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label
                  htmlFor="champ-proj-wins"
                  className="text-xs font-bold text-[var(--text-soft)] block mb-1.5"
                >
                  Projected Finals Finish (0–15 Wins)
                </label>
                <select
                  id="champ-proj-wins"
                  value={projectedWins}
                  onChange={(e) => setProjectedWins(Number(e.target.value))}
                  className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-violet-500"
                >
                  {CHAMPIONS_REWARDS_TABLE.map((row) => (
                    <option key={row.wins} value={row.wins}>
                      {row.wins} Wins — {row.rank} ({row.cqpBack} CQP back)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentCqp(640);
                    setProjectedWins(9);
                  }}
                  className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-violet-300 cursor-pointer"
                >
                  640 + 9W
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentCqp(300);
                    setProjectedWins(6);
                  }}
                  className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-violet-300 cursor-pointer"
                >
                  300 + 6W
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                requal.qualified
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-[var(--surface)] border-violet-500/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {requal.qualified && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  <span className="text-lg font-extrabold text-[var(--text)]">
                    CQP Still Needed for Next 1,000 CQP Entry:{' '}
                    <span
                      className={`font-mono ${
                        requal.qualified ? 'text-emerald-400' : 'text-violet-300'
                      }`}
                    >
                      {requal.cqpStillNeeded.toLocaleString()} CQP
                    </span>
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] font-mono">
                  {requal.currentCqp.toLocaleString()} current + {requal.projectedRow.cqpBack} back
                  from {requal.projectedRow.wins}W ({requal.projectedRow.rank}) ={' '}
                  {requal.totalCqpAfterFinish.toLocaleString()} total CQP
                  {requal.surplusCqp > 0 ? ` (+${requal.surplusCqp} over 1,000)` : ''}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EA FC 27 Qualification Change Explainer */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-400">
          <Info className="w-4 h-4" />
          <span>EA FC 27 Qualification Change &amp; Tier Breakdown</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[var(--muted)] leading-relaxed">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="font-bold text-[var(--text)]">
              Rivals &amp; Squad Battles CQP — No Minimum Division
            </div>
            <p>
              In EA FC 27, Champions qualification requires{' '}
              <strong className="text-[var(--text-soft)]">1,000 CQP</strong> earned in{' '}
              <strong className="text-[var(--text-soft)]">
                Division Rivals and Squad Battles
              </strong>
              , and <strong className="text-[var(--text-soft)]">there is no minimum division anymore</strong>.
              Every Finals finish pays CQP back — hitting 15 wins grants 1,000 CQP for full
              re-qualification.
            </p>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="font-bold text-[var(--text)]">
              15-Match Finals Tiers Set Purely by Wins
            </div>
            <p>
              Rank placement depends strictly on match wins out of 15:{' '}
              <strong className="text-[var(--text-soft)]">Contender (1–5 wins)</strong>,{' '}
              <strong className="text-[var(--text-soft)]">Champions (6–10 wins)</strong>, and{' '}
              <strong className="text-[var(--text-soft)]">Elite (11–15 wins)</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Full Verified 0-15 Rewards Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm sm:text-base font-bold text-[var(--text)]">
              EA FC 27 FUT Champions Rewards Table (0–15 Wins)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            Tokens column: Champions Tokens (Seasons 1–2 only — verify later seasons in-game)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)] uppercase tracking-wider text-[11px]">
                <th className="py-2.5 pr-4 font-bold">Wins</th>
                <th className="py-2.5 pr-4 font-bold">Rank</th>
                <th className="py-2.5 pr-4 font-bold">Tier</th>
                <th className="py-2.5 pr-4 font-bold">Coins</th>
                <th className="py-2.5 pr-4 font-bold">{CHAMPIONS_TOKENS_LABEL}</th>
                <th className="py-2.5 font-bold">CQP Back</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {CHAMPIONS_REWARDS_TABLE.map((row) => (
                <tr key={row.wins} className="hover:bg-[var(--surface)]/40">
                  <td className="py-2 pr-4 font-mono font-bold text-[var(--text)]">
                    {row.wins}
                  </td>
                  <td className="py-2 pr-4 font-bold text-[var(--text)]">{row.rank}</td>
                  <td className="py-2 pr-4 text-[var(--text-soft)]">{row.tier}</td>
                  <td className="py-2 pr-4 font-mono text-[var(--text-soft)]">
                    {row.coins.toLocaleString()}
                  </td>
                  <td className="py-2 pr-4 font-mono text-violet-300">{row.tokens}</td>
                  <td className="py-2 font-mono text-emerald-400">
                    {row.cqpBack.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
