/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Trophy, Plus, Trash2, AlertTriangle, RotateCcw, Users } from 'lucide-react';

interface PlacementRow {
  id: string;
  name: string;
  percent: number;
}

const EXAMPLE_PLACEMENTS: PlacementRow[] = [
  { id: 'p1', name: '1st', percent: 50 },
  { id: 'p2', name: '2nd', percent: 25 },
  { id: 'p3', name: '3rd', percent: 15 },
  { id: 'p4', name: '4th', percent: 10 }
];

function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString(undefined, {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2
  });
}

export default function EsportsPrizePoolSplitCalculator() {
  const [totalPool, setTotalPool] = useState<number>(100000);
  const [orgCutPercent, setOrgCutPercent] = useState<number>(0);
  const [teamSize, setTeamSize] = useState<number>(5);
  const [placements, setPlacements] = useState<PlacementRow[]>(EXAMPLE_PLACEMENTS);

  const calculation = useMemo(() => {
    const pool = Math.max(0, Number.isFinite(totalPool) ? totalPool : 0);
    const orgCut = Math.min(100, Math.max(0, Number.isFinite(orgCutPercent) ? orgCutPercent : 0));
    const players = Math.max(1, Math.round(Number.isFinite(teamSize) ? teamSize : 1));

    const totalPercent = placements.reduce(
      (sum, row) => sum + (Number.isFinite(row.percent) ? Math.max(0, row.percent) : 0),
      0
    );

    const rows = placements.map((row) => {
      const pct = Number.isFinite(row.percent) ? Math.max(0, row.percent) : 0;
      const gross = pool * (pct / 100);
      const afterOrg = gross * (1 - orgCut / 100);
      const perPlayer = afterOrg / players;
      return {
        ...row,
        pct,
        gross,
        afterOrg,
        perPlayer
      };
    });

    const isHundredPercent = Math.abs(totalPercent - 100) < 0.001;

    return {
      pool,
      orgCut,
      players,
      totalPercent,
      isHundredPercent,
      rows
    };
  }, [totalPool, orgCutPercent, teamSize, placements]);

  const updateRow = (id: string, field: 'name' | 'percent', value: string | number) => {
    setPlacements((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === 'name') {
          return { ...row, name: String(value) };
        }
        const parsed = typeof value === 'number' ? value : parseFloat(String(value));
        return { ...row, percent: Math.max(0, Number.isFinite(parsed) ? parsed : 0) };
      })
    );
  };

  const addRow = () => {
    const nextNum = placements.length + 1;
    setPlacements((prev) => [
      ...prev,
      { id: `p_${Date.now()}_${nextNum}`, name: `${nextNum}th`, percent: 0 }
    ]);
  };

  const removeRow = (id: string) => {
    setPlacements((prev) => prev.filter((row) => row.id !== id));
  };

  const handleReset = () => {
    setTotalPool(100000);
    setOrgCutPercent(0);
    setTeamSize(5);
    setPlacements(EXAMPLE_PLACEMENTS);
  };

  return (
    <div className="space-y-6">
      {/* Top Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="esports-total-pool"
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
          >
            Total Prize Pool ($)
          </label>
          <input
            id="esports-total-pool"
            aria-label="Total prize pool"
            type="number"
            min="0"
            step="100"
            value={totalPool}
            onChange={(e) => setTotalPool(Math.max(0, parseFloat(e.target.value) || 0))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xl font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Gross tournament prize pool amount
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="esports-org-cut"
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] block"
          >
            Organization Cut (%)
          </label>
          <input
            id="esports-org-cut"
            aria-label="Organization cut percentage"
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={orgCutPercent}
            onChange={(e) =>
              setOrgCutPercent(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))
            }
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xl font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Default 0% (deducted before player split)
          </span>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 space-y-2">
          <label
            htmlFor="esports-team-size"
            className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5 text-[var(--primary-light)]" />
            Team Size (Players)
          </label>
          <input
            id="esports-team-size"
            aria-label="Team size in players"
            type="number"
            min="1"
            step="1"
            value={teamSize}
            onChange={(e) => setTeamSize(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xl font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
          />
          <span className="text-[11px] text-[var(--muted)] block">
            Players splitting each placement equally
          </span>
        </div>
      </div>

      {/* Warning Banner when % sum != 100 (non-blocking) */}
      {!calculation.isHundredPercent && (
        <div
          role="status"
          className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-4 flex items-center gap-3 text-xs text-amber-200"
        >
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Notice: Placement percentages currently sum to{' '}
            <strong className="font-mono">{formatAmount(calculation.totalPercent)}%</strong> instead
            of 100%. All payouts above continue calculating based on your entered percentages.
          </span>
        </div>
      )}

      {/* Placements Table */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[var(--primary-light)]" />
              Placements & Payout Split
            </h3>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">
              Pre-filled rows are <strong className="text-[var(--text-soft)]">example defaults — edit freely</strong> (they are not real tournament data).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addRow}
              className="px-3 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] text-[var(--muted)] hover:text-[var(--text)] text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
                <th className="py-2 pr-3">Placement</th>
                <th className="py-2 px-3">% of Pool</th>
                <th className="py-2 px-3 text-right">Gross Payout</th>
                <th className="py-2 px-3 text-right">After Org Cut ({calculation.orgCut}%)</th>
                <th className="py-2 px-3 text-right">Per Player ({calculation.players}p)</th>
                <th className="py-2 pl-2 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {calculation.rows.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--surface)]/50">
                  <td className="py-2.5 pr-3 min-w-[110px]">
                    <input
                      type="text"
                      aria-label={`Placement name for ${row.name}`}
                      value={row.name}
                      onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                      className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                    />
                  </td>
                  <td className="py-2.5 px-3 w-28">
                    <div className="relative">
                      <input
                        type="number"
                        aria-label={`Pool percentage for ${row.name}`}
                        min="0"
                        step="0.1"
                        value={row.percent}
                        onChange={(e) => updateRow(row.id, 'percent', e.target.value)}
                        className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg pl-2.5 pr-6 py-1.5 text-xs font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] tabular-nums"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] font-mono text-[11px]">
                        %
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--text)] tabular-nums whitespace-nowrap">
                    ${formatAmount(row.gross)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-cyan-400 tabular-nums whitespace-nowrap">
                    ${formatAmount(row.afterOrg)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-400 tabular-nums whitespace-nowrap">
                    ${formatAmount(row.perPlayer)}
                  </td>
                  <td className="py-2.5 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      aria-label={`Remove ${row.name} placement row`}
                      className="p-1.5 rounded-lg text-[var(--muted)] hover:text-rose-400 hover:bg-[var(--surface)] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border)] text-xs font-mono font-bold text-[var(--text-soft)]">
                <td className="py-3 pr-3">Total</td>
                <td
                  className={`py-3 px-3 tabular-nums ${
                    calculation.isHundredPercent ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {formatAmount(calculation.totalPercent)}%
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-[var(--text)]">
                  ${formatAmount(calculation.rows.reduce((s, r) => s + r.gross, 0))}
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-cyan-400">
                  ${formatAmount(calculation.rows.reduce((s, r) => s + r.afterOrg, 0))}
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-emerald-400">
                  ${formatAmount(calculation.rows.reduce((s, r) => s + r.perPlayer, 0))}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
