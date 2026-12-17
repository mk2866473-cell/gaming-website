/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  Info,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  LOL_DODGE_CONSTANTS,
  LolDodgeQueueType,
  getLolDodgePenalty,
} from '../../data/lolHonorDodgeData';

export default function LolDodgePenaltyChecker() {
  const [queue, setQueue] = useState<LolDodgeQueueType>('ranked');
  const [existingDodges, setExistingDodges] = useState<number>(0);
  const [isMasterPlus, setIsMasterPlus] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () =>
      getLolDodgePenalty({
        queue,
        existingDodgesLast24h: existingDodges,
        isMasterPlus,
      }),
    [queue, existingDodges, isMasterPlus]
  );

  const handleReset = () => {
    setQueue('ranked');
    setExistingDodges(0);
    setIsMasterPlus(false);
  };

  const handleCopy = async () => {
    const queueName =
      result.queue === 'ranked'
        ? `Ranked Solo/Duo/Flex${result.isMasterPlus ? ' (Master+)' : ''}`
        : result.queue === 'normal'
        ? 'Normal Game'
        : 'ARAM';
    const lines = [
      `LoL Dodge Penalty Checker (${queueName})`,
      `Previous Dodges (Last 24h): ${result.existingDodgesLast24h} → Next Dodge: ${result.nextTierLabel}`,
      `Lockout: ${result.nextLockoutDisplay}`,
      `LP Penalty: ${result.nextLpPenaltyDisplay}`,
      result.mmrAffected ? 'MMR Impact: YES (Master+ affects matchmaking rating since 26.1)' : 'MMR Impact: None (MMR preserved)',
      result.blessedCardLost ? 'ARAM Special: Blessed Card (bonus champion option) is lost' : '',
      `Reset: ${result.resetHoursDisplay}`,
      `Demotion Protection: ${LOL_DODGE_CONSTANTS.noDemotionNote}`,
    ].filter(Boolean);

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
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>§14 Queue Dodge Escalation Tiers · Rolling 24h Reset · No Demotion</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Dodge Penalty Checker
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Penalty'}</span>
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

      {/* Input Configuration Panel */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        {/* Queue Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text)]">Queue Type</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setQueue('ranked')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                queue === 'ranked'
                  ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white shadow-sm'
                  : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              <div className="font-bold text-xs sm:text-sm">Ranked Solo / Duo / Flex</div>
              <div className="text-[11px] font-mono text-[var(--muted)]">LP loss + lockout timers</div>
            </button>

            <button
              type="button"
              onClick={() => setQueue('normal')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                queue === 'normal'
                  ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white shadow-sm'
                  : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              <div className="font-bold text-xs sm:text-sm">Normal (Draft / Blind)</div>
              <div className="text-[11px] font-mono text-[var(--muted)]">0 LP · standard lockouts</div>
            </button>

            <button
              type="button"
              onClick={() => setQueue('aram')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                queue === 'aram'
                  ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white shadow-sm'
                  : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              <div className="font-bold text-xs sm:text-sm">ARAM (Howling Abyss)</div>
              <div className="text-[11px] font-mono text-[var(--muted)]">15m 1st lockout + lose Blessed Card</div>
            </button>
          </div>
        </div>

        {/* Existing Dodges in Last 24 Hours */}
        <div className="pt-2 border-t border-[var(--border)]/60 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[var(--text)]">
              Dodges Already Made in the Last 24 Hours
            </label>
            <span className="text-[11px] font-mono text-[var(--muted)]">
              Next dodge will apply: <strong className="text-[var(--accent)]">{result.nextTierLabel}</strong>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { count: 0, label: '0 Dodges (Clean Slate)', desc: 'Next dodge is 1st (Tier 1)' },
              { count: 1, label: '1 Dodge Today', desc: 'Next dodge is 2nd (Tier 2)' },
              { count: 2, label: '2+ Dodges Today', desc: 'Next dodge is 3rd+ (Tier 3)' },
            ].map((d) => (
              <button
                key={d.count}
                type="button"
                onClick={() => setExistingDodges(d.count)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  existingDodges === d.count
                    ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-white shadow-sm'
                    : 'bg-[var(--surface)] hover:bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)]'
                }`}
              >
                <div className="text-xs font-bold">{d.label}</div>
                <div className="text-[10px] sm:text-[11px] font-mono text-[var(--muted)]">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Master+ Toggle for Ranked */}
        {queue === 'ranked' && (
          <div className="pt-2 border-t border-[var(--border)]/60 flex items-center justify-between gap-3 p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
            <div>
              <div className="text-xs font-bold text-[var(--text)]">
                Master, Grandmaster, or Challenger Tier?
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                Master+ dodges cost −20 LP across all tiers and also affect your MMR (since Patch 26.1).
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isMasterPlus}
                onChange={(e) => setIsMasterPlus(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[var(--border)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary)]" />
            </label>
          </div>
        )}
      </div>

      {/* Primary Next-Dodge KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Next Dodge Escalation
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
            {result.nextTierLabel}
          </div>
          <div className="text-xs text-[var(--muted)]">
            Dodge #{result.nextDodgeNumber} in rolling 24h
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Queue Lockout Time
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--text)] tabular-nums">
            {result.nextLockoutDisplay}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {result.nextLockoutMinutes} minutes blocked from queue
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-rose-400">
            LP Penalty (Next Dodge)
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tabular-nums">
            {result.nextLpPenaltyDisplay}
          </div>
          <div className="text-xs text-[var(--muted)]">
            {queue === 'ranked' ? 'Cannot cause demotion (cap −100)' : 'No LP loss in Normal/ARAM'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Penalty Tier Reset
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            −1 Tier / 24h
          </div>
          <div className="text-xs text-[var(--muted)]">
            Drops by 1 after 24h without dodging
          </div>
        </div>
      </div>

      {/* Tier Escalation Matrix Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Full Escalation Matrix ({queue === 'ranked' ? 'Ranked Solo/Duo & Flex' : queue === 'normal' ? 'Normal Games' : 'ARAM'})
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            Current Tier: <strong className="text-[var(--accent)]">{result.nextTierLabel}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2.5 px-4 font-semibold">Tier Level</th>
                <th className="py-2.5 px-4 font-semibold">Queue Lockout</th>
                <th className="py-2.5 px-4 font-semibold">LP Penalty</th>
                <th className="py-2.5 px-4 font-semibold">MMR Impact</th>
                <th className="py-2.5 px-4 font-semibold">Special Consequences</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {result.tierEscalationTable.map((row) => {
                const isCurrent = row.tierNumber === result.nextTierNumber;
                return (
                  <tr
                    key={row.tierNumber}
                    className={
                      isCurrent
                        ? 'bg-[var(--primary)]/15 font-bold text-[var(--text)]'
                        : 'text-[var(--text-soft)]'
                    }
                  >
                    <td className="py-2.5 px-4 flex items-center gap-2">
                      {isCurrent && (
                        <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" />
                      )}
                      <span>{row.tierLabel}</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-[var(--text)]">
                      {row.lockoutDisplay}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-rose-400">
                      {row.lpPenaltyDisplay}
                    </td>
                    <td className="py-2.5 px-4 font-mono">
                      {row.mmrAffected ? (
                        <span className="text-amber-400">Yes (since 26.1)</span>
                      ) : (
                        <span className="text-[var(--muted)]">None (safe)</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      {row.blessedCardLost ? (
                        <span className="text-rose-300">Blessed Card (bonus champion) lost</span>
                      ) : isMasterPlus ? (
                        <span className="text-amber-300">
                          {row.tierNumber === 1
                            ? 'MMR decreased (−20 LP)'
                            : 'MMR decreased · 2nd/3rd LP unstated by Riot'}
                        </span>
                      ) : (
                        <span className="text-[var(--muted)]">Standard lockout</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* §14 Verified System Rules Callouts */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>§14 Verified Queue Dodge Rules &amp; Demotion Safeguards</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-[var(--text)]">Demotion Protection:</strong> {LOL_DODGE_CONSTANTS.noDemotionNote}
          </li>
          <li>
            <strong className="text-[var(--text)]">LP Loss Cap:</strong> Total cumulative dodge LP loss is hard-capped at −100 LP.
          </li>
          <li>
            <strong className="text-[var(--text)]">Shared Queue Escalation:</strong> {LOL_DODGE_CONSTANTS.sharedTiersNote}
          </li>
          <li>
            <strong className="text-[var(--text)]">Ready Check Failures:</strong> {LOL_DODGE_CONSTANTS.readyCheckNote}
          </li>
          <li>
            <strong className="text-[var(--text)]">ARAM Special:</strong> {LOL_DODGE_CONSTANTS.aramBlessedCardNote}
          </li>
          {queue === 'ranked' && (
            <li>
              <strong className="text-[var(--text)]">Master+ MMR Rule:</strong> {LOL_DODGE_CONSTANTS.masterPlusRule}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
