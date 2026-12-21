/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Award,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  Printer,
  ShieldCheck,
  Users,
  Trophy,
  Shuffle,
  AlertTriangle,
} from 'lucide-react';

interface Matchup {
  id: string;
  roundIndex: number;
  matchIndex: number;
  player1: string | null;
  player2: string | null;
  winner: string | null;
}

const DEFAULT_PARTICIPANTS = [
  'Cloud9',
  'Fnatic',
  'G2 Esports',
  'Team Liquid',
  'Sentinels',
  'T1',
  'DRX',
  'Paper Rex',
];

export default function TournamentBracketGenerator() {
  const [participantsText, setParticipantsText] = useState<string>(DEFAULT_PARTICIPANTS.join('\n'));
  const [shuffleSeeding, setShuffleSeeding] = useState<boolean>(false);
  const [matches, setMatches] = useState<Matchup[][]>([]);
  const [champion, setChampion] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Parse participants list
  const rawParticipants = useMemo(() => {
    return participantsText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }, [participantsText]);

  const isValidCount = rawParticipants.length >= 4 && rawParticipants.length <= 64;

  // Generate Bracket Structure
  const generateBracket = () => {
    if (!isValidCount) return;

    let list = [...rawParticipants];
    if (shuffleSeeding) {
      // Fisher-Yates shuffle
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }

    // Find next power of 2 (e.g. 5 players -> power = 8 with 3 BYEs awarded to top 3 seeds)
    let power = 2;
    while (power < list.length) {
      power *= 2;
    }

    // Standard tournament bracket seeding:
    // Generate pairing order (e.g., [1, 8, 4, 5, 2, 7, 3, 6] for 8 slots).
    // Participants occupy seeds 1..N. The remaining (power - N) seeds are BYEs.
    // This strictly guarantees BYEs are paired ONLY with top seeds (Seed 1 vs BYE, Seed 2 vs BYE, etc.)
    // and eliminates the BYE vs BYE bug completely.
    const getBracketSeedingOrder = (size: number): number[] => {
      let order = [1, 2];
      while (order.length < size) {
        const nextOrder: number[] = [];
        const currentSize = order.length * 2;
        for (const seed of order) {
          nextOrder.push(seed);
          nextOrder.push(currentSize + 1 - seed);
        }
        order = nextOrder;
      }
      return order;
    };

    const seedOrder = getBracketSeedingOrder(power);
    const seededList: string[] = seedOrder.map((seedNum) => {
      if (seedNum <= list.length) {
        return list[seedNum - 1];
      }
      return 'BYE';
    });

    const totalRounds = Math.log2(power);
    const roundMatches: Matchup[][] = [];

    // Build Round 0 (First round)
    const r0Matches: Matchup[] = [];
    for (let i = 0; i < power; i += 2) {
      const p1 = seededList[i];
      const p2 = seededList[i + 1];
      let autoWinner: string | null = null;
      if (p2 === 'BYE' && p1 !== 'BYE') autoWinner = p1;
      else if (p1 === 'BYE' && p2 !== 'BYE') autoWinner = p2;

      r0Matches.push({
        id: `r0_m${i / 2}`,
        roundIndex: 0,
        matchIndex: i / 2,
        player1: p1,
        player2: p2,
        winner: autoWinner,
      });
    }
    roundMatches.push(r0Matches);

    // Build subsequent rounds
    for (let r = 1; r < totalRounds; r++) {
      const prevRound = roundMatches[r - 1];
      const currentRoundSize = prevRound.length / 2;
      const rMatches: Matchup[] = [];

      for (let m = 0; m < currentRoundSize; m++) {
        rMatches.push({
          id: `r${r}_m${m}`,
          roundIndex: r,
          matchIndex: m,
          player1: null,
          player2: null,
          winner: null,
        });
      }
      roundMatches.push(rMatches);
    }

    // Initial propagation pass for BYEs
    let current = roundMatches;
    for (let r = 0; r < totalRounds - 1; r++) {
      const round = current[r];
      for (let i = 0; i < round.length; i++) {
        const match = round[i];
        if (match.winner) {
          const nextMatchIdx = Math.floor(i / 2);
          const isSlot2 = i % 2 === 1;
          const nextMatch = current[r + 1][nextMatchIdx];
          if (isSlot2) nextMatch.player2 = match.winner;
          else nextMatch.player1 = match.winner;
        }
      }
    }

    setMatches(roundMatches);
    setChampion(null);
  };

  // Initial generation on mount
  React.useEffect(() => {
    generateBracket();
  }, []);

  // Handle selecting a winner in a match
  const handleSelectWinner = (roundIdx: number, matchIdx: number, winningPlayer: string | null) => {
    if (!winningPlayer || winningPlayer === 'BYE') return;

    const updated = matches.map((round) => round.map((m) => ({ ...m })));
    const targetMatch = updated[roundIdx][matchIdx];

    // If clicking the already selected winner, or switching winner
    const oldWinner = targetMatch.winner;
    targetMatch.winner = winningPlayer;

    // Recursively clear downstream slots that depended on the old winner
    const clearDownstream = (r: number, m: number, displacedPlayer: string | null) => {
      if (!displacedPlayer || r >= updated.length - 1) return;
      const nextR = r + 1;
      const nextM = Math.floor(m / 2);
      const isSlot2 = m % 2 === 1;
      const downstreamMatch = updated[nextR][nextM];

      let affectedPlayer: string | null = null;
      if (isSlot2 && downstreamMatch.player2 === displacedPlayer) {
        affectedPlayer = downstreamMatch.player2;
        downstreamMatch.player2 = null;
      } else if (!isSlot2 && downstreamMatch.player1 === displacedPlayer) {
        affectedPlayer = downstreamMatch.player1;
        downstreamMatch.player1 = null;
      }

      if (affectedPlayer && downstreamMatch.winner === affectedPlayer) {
        const prevWinner = downstreamMatch.winner;
        downstreamMatch.winner = null;
        if (nextR === updated.length - 1) {
          setChampion(null);
        }
        clearDownstream(nextR, nextM, prevWinner);
      }
    };

    if (oldWinner && oldWinner !== winningPlayer) {
      clearDownstream(roundIdx, matchIdx, oldWinner);
    }

    // Propagate winner to next round
    if (roundIdx < updated.length - 1) {
      const nextRoundIdx = roundIdx + 1;
      const nextMatchIdx = Math.floor(matchIdx / 2);
      const isSlot2 = matchIdx % 2 === 1;
      const nextMatch = updated[nextRoundIdx][nextMatchIdx];

      if (isSlot2) nextMatch.player2 = winningPlayer;
      else nextMatch.player1 = winningPlayer;

      // Auto advance if other slot is BYE
      if (nextMatch.player1 === 'BYE' && nextMatch.player2) {
        nextMatch.winner = nextMatch.player2;
      } else if (nextMatch.player2 === 'BYE' && nextMatch.player1) {
        nextMatch.winner = nextMatch.player1;
      }
    } else {
      // Final round winner = Champion
      setChampion(winningPlayer);
    }

    setMatches(updated);
  };

  // Round naming helper
  const getRoundName = (roundIdx: number, totalRounds: number) => {
    const fromEnd = totalRounds - 1 - roundIdx;
    if (fromEnd === 0) return 'Finals';
    if (fromEnd === 1) return 'Semifinals';
    if (fromEnd === 2) return 'Quarterfinals';
    if (fromEnd === 3) return 'Round of 16';
    if (fromEnd === 4) return 'Round of 32';
    return `Round ${roundIdx + 1}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const text = [
      `=== Esports Tournament Bracket Summary ===`,
      `Participants: ${rawParticipants.length} teams`,
      champion ? `Tournament Champion: ${champion}` : `Tournament in progress...`,
      ``,
      ...matches.map(
        (round, rIdx) =>
          `--- ${getRoundName(rIdx, matches.length)} ---\n` +
          round.map((m) => `• ${m.player1 || 'TBD'} vs ${m.player2 || 'TBD'} ${m.winner ? `(Winner: ${m.winner})` : ''}`).join('\n')
      ),
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 py-2 px-2 sm:px-4 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800 print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Award className="w-3.5 h-3.5" />
              Esports Tournament Engine
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3" />
              Single Elimination (4–64 Teams)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Esports Tournament Bracket & Seed Generator
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Generate single-elimination brackets from 4 to 64 participants with automatic power-of-2 BYEs and robust downstream winner propagation.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Print or export PDF"
          >
            <Printer className="w-4 h-4" />
            <span>Print Bracket</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Copy bracket text summary"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={generateBracket}
            disabled={!isValidCount}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-medium border border-slate-700 transition min-h-[38px]"
            title="Reset bracket"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Controls & Setup (Left) & Bracket Canvas (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
        {/* Left Column: Participant Input & Settings (4 cols) */}
        <div className="lg:col-span-4 space-y-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl print:hidden">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <Users className="w-4 h-4 text-blue-400" />
            Participants & Seeding ({rawParticipants.length} / 4–64)
          </h2>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Enter Team / Player Names (One per line, 4 to 64):
            </label>
            <textarea
              rows={10}
              value={participantsText}
              onChange={(e) => setParticipantsText(e.target.value)}
              className={`w-full bg-slate-950 border rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:ring-2 ${
                isValidCount ? 'border-slate-700 focus:ring-blue-500' : 'border-rose-500 focus:ring-rose-500'
              }`}
              placeholder="Team 1&#10;Team 2&#10;Team 3&#10;..."
            />
          </div>

          {!isValidCount && (
            <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              Please enter between 4 and 64 participant names (currently {rawParticipants.length}).
            </p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-200">Shuffle Seeding</div>
              <div className="text-[11px] text-slate-400">Randomize initial placement</div>
            </div>
            <button
              type="button"
              onClick={() => setShuffleSeeding(!shuffleSeeding)}
              className={`w-12 h-6 rounded-full transition relative p-1 ${
                shuffleSeeding ? 'bg-blue-600' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  shuffleSeeding ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={generateBracket}
            disabled={!isValidCount}
            className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-extrabold text-sm shadow-xl transition flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px]"
          >
            <Shuffle className="w-4 h-4" />
            Generate / Re-seed Bracket
          </button>
        </div>

        {/* Right Column: Bracket Visual Tree (8 cols) with Mobile Horizontal Scroll */}
        <div className="lg:col-span-8 space-y-6 print:col-span-12">
          <div className="bg-slate-900/90 rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-2xl space-y-6 print:bg-white print:text-black print:border-none print:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800 print:border-gray-300">
              <div>
                <h2 className="text-base font-bold text-white print:text-black flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  Tournament Elimination Bracket
                </h2>
                <p className="text-xs text-slate-400 print:text-gray-600 mt-0.5">
                  Click any player/team to advance them. Changing early winners correctly resets downstream rounds.
                </p>
              </div>

              {champion && (
                <div className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 print:bg-amber-100 print:text-amber-900 flex items-center gap-2 font-bold text-xs">
                  <Trophy className="w-4 h-4 text-amber-400 animate-bounce" />
                  Champion: {champion}
                </div>
              )}
            </div>

            {/* Horizontal Bracket Tree Container with Mobile Scroll */}
            <div className="w-full overflow-x-auto pb-6 pt-2">
              <div className="flex gap-8 items-center min-w-max">
                {matches.map((round, rIdx) => (
                  <div key={rIdx} className="flex flex-col justify-around space-y-4 min-w-[240px]">
                    {/* Round Header */}
                    <div className="text-center pb-2 border-b border-slate-800 print:border-gray-300 text-xs font-bold text-slate-400 print:text-gray-700 uppercase tracking-wider">
                      {getRoundName(rIdx, matches.length)}
                    </div>

                    <div className="space-y-6 flex-1 flex flex-col justify-around">
                      {round.map((match) => (
                        <div
                          key={match.id}
                          className="bg-slate-950 print:bg-gray-50 rounded-xl border border-slate-800 print:border-gray-300 overflow-hidden shadow-md"
                        >
                          {/* Player 1 Slot */}
                          <button
                            type="button"
                            onClick={() => handleSelectWinner(rIdx, match.matchIndex, match.player1)}
                            disabled={!match.player1 || match.player1 === 'BYE'}
                            className={`w-full text-left px-3.5 py-2.5 text-xs font-mono flex items-center justify-between transition border-b border-slate-800/80 print:border-gray-200 min-h-[38px] ${
                              match.winner === match.player1 && match.player1
                                ? 'bg-emerald-950/70 print:bg-emerald-100 text-emerald-300 print:text-emerald-900 font-bold'
                                : 'hover:bg-slate-900 print:hover:bg-gray-100 text-slate-300 print:text-gray-800'
                            }`}
                          >
                            <span className="truncate">{match.player1 || 'TBD (Waiting)'}</span>
                            {match.winner === match.player1 && match.player1 && (
                              <Check className="w-3.5 h-3.5 text-emerald-400 print:text-emerald-700 flex-shrink-0" />
                            )}
                          </button>

                          {/* Player 2 Slot */}
                          <button
                            type="button"
                            onClick={() => handleSelectWinner(rIdx, match.matchIndex, match.player2)}
                            disabled={!match.player2 || match.player2 === 'BYE'}
                            className={`w-full text-left px-3.5 py-2.5 text-xs font-mono flex items-center justify-between transition min-h-[38px] ${
                              match.winner === match.player2 && match.player2
                                ? 'bg-emerald-950/70 print:bg-emerald-100 text-emerald-300 print:text-emerald-900 font-bold'
                                : 'hover:bg-slate-900 print:hover:bg-gray-100 text-slate-300 print:text-gray-800'
                            }`}
                          >
                            <span className="truncate">{match.player2 || 'TBD (Waiting)'}</span>
                            {match.winner === match.player2 && match.player2 && (
                              <Check className="w-3.5 h-3.5 text-emerald-400 print:text-emerald-700 flex-shrink-0" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Champion Trophy Column */}
                <div className="flex flex-col items-center justify-center min-w-[200px] pl-4">
                  <div className="text-center pb-2 border-b border-slate-800 print:border-gray-300 text-xs font-bold text-amber-400 uppercase tracking-wider w-full mb-6">
                    Champion
                  </div>
                  <div className="w-36 h-36 rounded-2xl bg-amber-500/10 print:bg-amber-100 border-2 border-amber-500/40 print:border-amber-400 flex flex-col items-center justify-center text-center p-3 shadow-xl">
                    <Trophy className="w-12 h-12 text-amber-400 mb-2" />
                    <div className="text-xs font-bold font-mono text-white print:text-amber-950 truncate max-w-full">
                      {champion || 'TBD'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
