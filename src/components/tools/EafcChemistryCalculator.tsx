/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import {
  calculateEafcSquadChemistry,
  createEmptySquadPreset,
  createSquadAOutOfPosPreset,
  createSquadAPreset,
  createSquadAWithFrenchIconPreset,
  createSquadBPreset,
  EAFC_COMMON_LEAGUES,
  EAFC_COMMON_NATIONS,
  EafcCardType,
  EafcManagerInput,
  EafcSquadPlayerInput,
} from '../../data/eafcChemistryData';

const CARD_TYPES: EafcCardType[] = ['Regular', 'ICON', 'Hero', 'Hall of FUT'];

function ChemDiamonds({ points }: { points: number }) {
  return (
    <div className="inline-flex items-center gap-1" aria-label={`${points} of 3 chemistry`}>
      {[1, 2, 3].map((pip) => {
        const filled = pip <= points;
        return (
          <span
            key={pip}
            className={`w-2.5 h-2.5 rotate-45 rounded-[2px] border transition-colors ${
              filled
                ? 'bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                : 'bg-[var(--bg)] border-[var(--border)]'
            }`}
          />
        );
      })}
    </div>
  );
}

export default function EafcChemistryCalculator() {
  const [players, setPlayers] = useState<EafcSquadPlayerInput[]>(() => createSquadAPreset());
  const [manager, setManager] = useState<EafcManagerInput>({ league: '', nation: '' });
  const [copiedSummary, setCopiedSummary] = useState(false);

  const result = useMemo(
    () => calculateEafcSquadChemistry(players, manager),
    [players, manager]
  );

  const updatePlayer = (
    index: number,
    patch: Partial<EafcSquadPlayerInput>
  ) => {
    setPlayers((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        const next = { ...row, ...patch };
        if (patch.cardType === 'ICON') {
          next.club = '';
          next.league = '';
        }
        return next;
      })
    );
  };

  const loadPreset = (
    preset: 'squadA' | 'squadAIcon' | 'squadAOutOfPos' | 'squadBWithMgr' | 'empty'
  ) => {
    if (preset === 'squadA') {
      setPlayers(createSquadAPreset());
      setManager({ league: '', nation: '' });
    } else if (preset === 'squadAIcon') {
      setPlayers(createSquadAWithFrenchIconPreset());
      setManager({ league: '', nation: '' });
    } else if (preset === 'squadAOutOfPos') {
      const data = createSquadAOutOfPosPreset();
      setPlayers(data.players);
      setManager(data.manager);
    } else if (preset === 'squadBWithMgr') {
      setPlayers(createSquadBPreset());
      setManager({ league: 'Premier League', nation: '' });
    } else {
      setPlayers(createEmptySquadPreset());
      setManager({ league: '', nation: '' });
    }
  };

  const handleCopySummary = () => {
    const lines = [
      `EA FC 27 Chemistry: ${result.totalChemistry} / 33 (${result.inPositionCount}/11 in position)`,
      `Manager: League=${manager.league || 'None'}, Nation=${manager.nation || 'None'}`,
      ...result.players.map(
        (p) =>
          `${p.slot}. [${p.positionLabel}] ${p.cardType} | ${
            p.cardType === 'ICON' ? 'No Club · All Leagues (+1)' : `${p.club || '—'} · ${p.league || '—'}`
          } · ${p.nation || '—'} | ${p.inPosition ? 'In Pos' : 'Out of Pos'} => ${p.totalPoints}/3`
      ),
    ];
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    }
  };

  const activeClubs = Object.values(result.clubCounts).sort((a, b) => b.count - a.count);
  const activeNations = Object.values(result.nationCounts).sort((a, b) => b.count - a.count);
  const activeLeagues = Object.values(result.leagueCounts).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      {/* Verified Banner & Total Chemistry Header */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono font-bold text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>EA FC 27 — verified Dec 2026</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Starting-XI Squad Chemistry Calculator (0–33)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
              Configure all 11 starting-XI slots and an optional manager. Only starting-XI cards
              count; Chemistry scales Chemistry Style boosts without penalizing 0-chem base stats.
            </p>
          </div>

          {/* Scoreboard */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                Team Chemistry
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tabular-nums">
                {result.totalChemistry}
                <span className="text-sm text-[var(--muted)] font-semibold"> / 33</span>
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                In Position
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-violet-400 tabular-nums">
                {result.inPositionCount}
                <span className="text-sm text-[var(--muted)] font-semibold"> / 11</span>
              </span>
            </div>
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                Avg / Player
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)] tabular-nums">
                {(result.totalChemistry / 11).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Presets & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mr-1">
              Presets:
            </span>
            <button
              type="button"
              onClick={() => loadPreset('squadA')}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
            >
              3-League Squad (26/33)
            </button>
            <button
              type="button"
              onClick={() => loadPreset('squadAIcon')}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
            >
              + French ICON (31/33)
            </button>
            <button
              type="button"
              onClick={() => loadPreset('squadAOutOfPos')}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
            >
              Out-of-Pos + Mgr (25/33)
            </button>
            <button
              type="button"
              onClick={() => loadPreset('squadBWithMgr')}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-medium text-[var(--text-soft)] hover:text-violet-300 transition-colors cursor-pointer"
            >
              Manager Breakpoint (26/33)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-violet-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedSummary ? 'Copied Breakdown' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={() => loadPreset('empty')}
              className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear XI</span>
            </button>
          </div>
        </div>
      </div>

      {/* Datalists for fast typing */}
      <datalist id="eafc-leagues-list">
        {EAFC_COMMON_LEAGUES.map((l) => (
          <option key={l} value={l} />
        ))}
      </datalist>
      <datalist id="eafc-nations-list">
        {EAFC_COMMON_NATIONS.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {/* Manager Row */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-400">
              <Users className="w-4 h-4" />
              <span>Active Manager (Optional)</span>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Adds <strong className="text-[var(--text-soft)]">+1</strong> to the League count of
              every player sharing the manager&apos;s league, and{' '}
              <strong className="text-[var(--text-soft)]">+1</strong> to the Nation count of every
              player sharing the manager&apos;s nation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto md:min-w-[420px]">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--text-soft)] mb-1">
                Manager League
              </label>
              <input
                type="text"
                list="eafc-leagues-list"
                value={manager.league}
                onChange={(e) => setManager((m) => ({ ...m, league: e.target.value }))}
                placeholder="e.g. Premier League"
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs sm:text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--text-soft)] mb-1">
                Manager Nation
              </label>
              <input
                type="text"
                list="eafc-nations-list"
                value={manager.nation}
                onChange={(e) => setManager((m) => ({ ...m, nation: e.target.value }))}
                placeholder="e.g. England"
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs sm:text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 11 Starting XI Rows */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2 bg-[var(--surface)]/50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-bold text-[var(--text)]">
              Starting XI (11 Squad Slots — Bench Excluded)
            </h3>
          </div>
          <span className="text-[11px] text-[var(--muted)] font-mono">
            Club: 2/4/7 · Nation: 2/5/8 · League: 3/5/8
          </span>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {players.map((p, idx) => {
            const res = result.players[idx];
            const isIcon = p.cardType === 'ICON';

            return (
              <div
                key={p.slot}
                className={`p-3.5 sm:p-4 transition-colors ${
                  !p.inPosition ? 'bg-rose-950/10' : 'hover:bg-[var(--surface)]/30'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                  {/* Slot + Position */}
                  <div className="lg:col-span-2 flex items-center justify-between lg:justify-start gap-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono font-bold text-[var(--text-soft)] flex items-center justify-center">
                        {p.slot}
                      </span>
                      <span className="text-xs font-bold text-[var(--text)] min-w-[36px]">
                        {p.positionLabel}
                      </span>
                    </div>

                    <select
                      aria-label={`Slot ${p.slot} card type`}
                      value={p.cardType}
                      onChange={(e) =>
                        updatePlayer(idx, { cardType: e.target.value as EafcCardType })
                      }
                      className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-violet-500"
                    >
                      {CARD_TYPES.map((ct) => (
                        <option key={ct} value={ct}>
                          {ct}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Club / League / Nation */}
                  <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      aria-label={`Slot ${p.slot} club`}
                      disabled={isIcon}
                      value={isIcon ? '' : p.club}
                      onChange={(e) => updatePlayer(idx, { club: e.target.value })}
                      placeholder={isIcon ? 'No Club (ICON)' : 'Club'}
                      className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <input
                      type="text"
                      list="eafc-leagues-list"
                      aria-label={`Slot ${p.slot} league`}
                      disabled={isIcon}
                      value={isIcon ? '' : p.league}
                      onChange={(e) => updatePlayer(idx, { league: e.target.value })}
                      placeholder={isIcon ? 'All Leagues (+1)' : 'League'}
                      className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <input
                      type="text"
                      list="eafc-nations-list"
                      aria-label={`Slot ${p.slot} nation`}
                      value={p.nation}
                      onChange={(e) => updatePlayer(idx, { nation: e.target.value })}
                      placeholder="Nation"
                      className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  {/* In Position Toggle */}
                  <div className="lg:col-span-2 flex items-center justify-between lg:justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => updatePlayer(idx, { inPosition: !p.inPosition })}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        p.inPosition
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                      }`}
                    >
                      {p.inPosition ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>In Position</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Out of Pos</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Individual Points & Breakdown */}
                  <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-3">
                    <div className="text-left lg:text-right">
                      <div className="text-[11px] font-mono text-[var(--muted)]">
                        {p.inPosition ? (
                          p.cardType === 'Regular' ? (
                            <span>
                              C:{res.clubPoints} N:{res.nationPoints} L:{res.leaguePoints}
                            </span>
                          ) : (
                            <span className="text-violet-300">{p.cardType} 3/3</span>
                          )
                        ) : (
                          <span className="text-rose-300">0 chem (links active)</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <ChemDiamonds points={res.totalPoints} />
                      <span className="text-xs font-mono font-bold text-[var(--text)] w-7 text-right tabular-nums">
                        {res.totalPoints}/3
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Threshold Counts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Clubs */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-400">
              Club Totals
            </h4>
            <span className="text-[11px] font-mono text-[var(--muted)]">2 / 4 / 7 → +1/+2/+3</span>
          </div>
          {activeClubs.length > 0 ? (
            <div className="space-y-1.5">
              {activeClubs.map((c) => (
                <div
                  key={c.label}
                  className="flex items-center justify-between text-xs bg-[var(--surface)] px-3 py-1.5 rounded-lg border border-[var(--border)]"
                >
                  <span className="text-[var(--text)] font-medium truncate">{c.label}</span>
                  <span className="font-mono text-[var(--text-soft)] tabular-nums shrink-0 ml-2">
                    {c.count} players{' '}
                    <strong className={c.points > 0 ? 'text-emerald-400' : 'text-[var(--muted)]'}>
                      (+{c.points})
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)]">Enter clubs in the starting XI to tally.</p>
          )}
        </div>

        {/* Nations */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-400">
              Nation Totals
            </h4>
            <span className="text-[11px] font-mono text-[var(--muted)]">2 / 5 / 8 → +1/+2/+3</span>
          </div>
          {activeNations.length > 0 ? (
            <div className="space-y-1.5">
              {activeNations.map((n) => (
                <div
                  key={n.label}
                  className="flex items-center justify-between text-xs bg-[var(--surface)] px-3 py-1.5 rounded-lg border border-[var(--border)]"
                >
                  <span className="text-[var(--text)] font-medium truncate">{n.label}</span>
                  <span className="font-mono text-[var(--text-soft)] tabular-nums shrink-0 ml-2">
                    {n.count} count{' '}
                    <strong className={n.points > 0 ? 'text-emerald-400' : 'text-[var(--muted)]'}>
                      (+{n.points})
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)]">Enter nations in the starting XI to tally.</p>
          )}
        </div>

        {/* Leagues */}
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-400">
              League Totals
            </h4>
            <span className="text-[11px] font-mono text-[var(--muted)]">3 / 5 / 8 → +1/+2/+3</span>
          </div>
          {activeLeagues.length > 0 ? (
            <div className="space-y-1.5">
              {activeLeagues.map((l) => (
                <div
                  key={l.label}
                  className="flex items-center justify-between text-xs bg-[var(--surface)] px-3 py-1.5 rounded-lg border border-[var(--border)]"
                >
                  <span className="text-[var(--text)] font-medium truncate">{l.label}</span>
                  <span className="font-mono text-[var(--text-soft)] tabular-nums shrink-0 ml-2">
                    {l.count} count{' '}
                    <strong className={l.points > 0 ? 'text-emerald-400' : 'text-[var(--muted)]'}>
                      (+{l.points})
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted)]">Enter leagues in the starting XI to tally.</p>
          )}
        </div>
      </div>

      {/* Verified EA FC 27 Rules Reference */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-400">
          <Info className="w-4 h-4" />
          <span>How EA FC 27 Ultimate Team Chemistry Works</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[var(--muted)] leading-relaxed">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="font-bold text-[var(--text)]">
              No Stat Penalties at 0 Chemistry &amp; Starting XI Only
            </div>
            <p>
              Chemistry only decides how much of a player&apos;s Chemistry Style boost applies. A
              player on <strong className="text-[var(--text-soft)]">0 chemistry</strong> still
              plays on full base card attributes with zero penalty. Substitutes on the bench never
              count toward squad chemistry — only the 11 starting-XI slots and your active Manager
              count.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 space-y-1">
            <div className="font-bold text-[var(--text)]">
              ICON, Hero &amp; Hall of FUT Rules + Out-of-Position
            </div>
            <p>
              <strong className="text-[var(--text-soft)]">ICONs</strong> score 3 points in
              position, have no club, add +1 to <em>every</em> league in the squad, and +1 to their
              nation. <strong className="text-[var(--text-soft)]">Hero</strong> and{' '}
              <strong className="text-[var(--text-soft)]">Hall of FUT</strong> cards follow
              identical rules: 3 points in position, normal club &amp; nation counts, and +1 to
              their own league count. Out-of-position cards get 0 points themselves yet still count
              normally toward teammates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
