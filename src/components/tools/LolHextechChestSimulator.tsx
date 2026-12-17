/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Dices,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  LOL_HEXTECH_BONUS_ODDS,
  LOL_HEXTECH_CONTENT_ODDS,
  LOL_HEXTECH_PRICING,
  LolHextechSimResult,
  getHextechExpectedValues,
  simulateHextechChests,
} from '../../data/lolEconomyData';

export default function LolHextechChestSimulator() {
  const [chestCountInput, setChestCountInput] = useState<string>('10');
  const [simResult, setSimResult] = useState<LolHextechSimResult>(() =>
    simulateHextechChests(10)
  );
  const [copied, setCopied] = useState<boolean>(false);

  const parsedChestCount = useMemo(() => {
    const val = parseInt(chestCountInput, 10);
    return Number.isFinite(val) && val >= 1 ? Math.min(1000, val) : 10;
  }, [chestCountInput]);

  const expected = useMemo(
    () => getHextechExpectedValues(parsedChestCount),
    [parsedChestCount]
  );

  const handleRunSimulation = (overrideCount?: number) => {
    const count = overrideCount ?? parsedChestCount;
    if (overrideCount !== undefined) {
      setChestCountInput(String(overrideCount));
    }
    setSimResult(simulateHextechChests(count));
  };

  const handleReset = () => {
    setChestCountInput('10');
    setSimResult(simulateHextechChests(10));
  };

  const handleCopy = async () => {
    const lines = [
      `LoL Hextech Chest Simulator (${simResult.requestedChests} base → ${simResult.totalChestsOpened} opened incl. ${simResult.bonusChestsTriggered} bonus chests)`,
      ...LOL_HEXTECH_CONTENT_ODDS.map(
        (row) =>
          `${row.label}: ${simResult.counts[row.id]} (expected ${expected.perContent.find((c) => c.id === row.id)?.expectedCount ?? row.probability * expected.n})`
      ),
      `Bonus Orange Essence: ${simResult.bonusOrangeEssence} OE · Mythic Essence: ${simResult.mythicEssence} ME`,
      `Protections: at least 1 skin shard in 3 chests · 50-chest Mythic Essence pity · 10% recursive bonus chests`,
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
            <Dices className="w-4 h-4 shrink-0" />
            <span>Riot’s published odds (Hextech Crafting FAQ, Mar 2026)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Hextech Chest Loot Simulator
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
                <span>Copy Run</span>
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

      {/* Controls */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 max-w-xs">
            <label htmlFor="lol-hex-count" className="block text-[11px] text-[var(--muted)] mb-1">
              Number of Chests to Open (1–1,000)
            </label>
            <input
              id="lol-hex-count"
              type="number"
              min={1}
              max={1000}
              value={chestCountInput}
              onChange={(e) => setChestCountInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <button
            type="button"
            onClick={() => handleRunSimulation()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:opacity-90 text-sm font-bold text-white cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            <span>Simulate {parsedChestCount} Chests</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">Quick Packs:</span>
          {[1, 10, 11, 50, 100, 1000].map((qty) => (
            <button
              key={qty}
              type="button"
              onClick={() => handleRunSimulation(qty)}
              className={`px-2.5 py-1 rounded-md font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                parsedChestCount === qty
                  ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
              }`}
            >
              {qty === 10
                ? '10 Chests (Free/Act Supply)'
                : qty === 11
                ? '11-Pack (1,950 RP)'
                : `${qty} Chests`}
            </button>
          ))}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Total Chests Opened
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {simResult.totalChestsOpened}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            {simResult.requestedChests} base + {simResult.bonusChestsTriggered} bonus chests (10% cascade)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Skin Shards Rolled
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {simResult.counts.skin_shard}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Expected (w/ recursion): {expected.perContent[0].expectedCount}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Bonus Orange Essence
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tabular-nums">
            {simResult.bonusOrangeEssence.toLocaleString()} OE
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            From ward/icon +150 OE drops (exp {expected.expectedBonusOeDirect} OE)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Mythic Essence Rolled
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
            {simResult.mythicEssence} ME
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            10 ME @ 3.6% bonus roll (exp {expected.expectedMythicEssenceDirect} ME)
          </div>
        </div>
      </div>

      {/* Simulated vs Expected Value Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Simulated Drops vs Expected Value (Riot’s published odds, Mar 2026)
          </h3>
          <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
            P(≥1 bonus chest in {expected.n}) = {expected.probAtLeastOneBonusChestPct}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2.5 px-4 font-semibold">Content Drop</th>
                <th className="py-2.5 px-4 font-semibold text-right">Published Odds</th>
                <th className="py-2.5 px-4 font-semibold text-right">Simulated Count</th>
                <th className="py-2.5 px-4 font-semibold text-right">Expected (w/ recursion)</th>
                <th className="py-2.5 px-4 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {expected.perContent.map((row) => (
                <tr key={row.id} className="text-[var(--text)]">
                  <td className="py-2.5 px-4 font-bold">{row.label}</td>
                  <td className="py-2.5 px-4 text-right font-mono text-[var(--accent)] tabular-nums">
                    {(row.probability * 100).toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                    {simResult.counts[row.id]}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-[var(--muted)] tabular-nums">
                    {row.expectedCount}
                  </td>
                  <td className="py-2.5 px-4 text-[var(--muted)]">{row.note}</td>
                </tr>
              ))}
              <tr className="bg-[var(--surface)]/50 text-[var(--text)]">
                <td className="py-2.5 px-4 font-bold">Bonus: Extra Chest + Key (Cascade)</td>
                <td className="py-2.5 px-4 text-right font-mono text-[var(--accent)] tabular-nums">
                  {(LOL_HEXTECH_BONUS_ODDS.extraChestAndKeyProb * 100).toFixed(1)}%
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-400 tabular-nums">
                  {simResult.bonusChestsTriggered}
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-[var(--muted)] tabular-nums">
                  {expected.expectedDirectBonusChests}
                </td>
                <td className="py-2.5 px-4 text-[var(--muted)]">
                  Bonus chests are automatically added &amp; opened in simulation
                </td>
              </tr>
              <tr className="bg-[var(--surface)]/50 text-[var(--text)]">
                <td className="py-2.5 px-4 font-bold">Bonus: 10 Mythic Essence</td>
                <td className="py-2.5 px-4 text-right font-mono text-[var(--accent)] tabular-nums">
                  {(LOL_HEXTECH_BONUS_ODDS.tenMythicEssenceProb * 100).toFixed(1)}%
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-400 tabular-nums">
                  {simResult.mythicEssence} ME
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-[var(--muted)] tabular-nums">
                  {expected.expectedMythicEssenceDirect} ME
                </td>
                <td className="py-2.5 px-4 text-[var(--muted)]">
                  Hextech-exclusive 1 in 2,500 ({simResult.hextechExclusiveRolls} hit) · Pity: 10 ME max 50 chests
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* §15 Store Cost & Free Act Supply Panel */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5 text-xs text-[var(--text-soft)]">
        <div className="font-bold text-[var(--text)] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>§15 Store Prices &amp; Free Per-Act Supply</span>
        </div>
        <p>
          <strong className="text-[var(--text)]">Store Pricing:</strong>{' '}
          Chest alone = {LOL_HEXTECH_PRICING.chestOnlyRp} RP · Chest + Key ={' '}
          {LOL_HEXTECH_PRICING.chestPlusKeyRp} RP · 11 Chests + Keys Bundle ={' '}
          {LOL_HEXTECH_PRICING.elevenPackRp.toLocaleString()} RP.{' '}
          <span className="font-semibold text-[var(--accent)]">
            {simResult.elevenPackEquivalentNote}
          </span>
        </p>
        <p>
          <strong className="text-[var(--text)]">Protection Mechanics:</strong>{' '}
          Bad-luck protection guarantees at least 1 skin shard in every 3 chests, Mythic Essence pity guarantees 10 ME at 50 chests max, and all expected values factor in 10% bonus-chest cascading recursion (×1.11 multiplier).
        </p>
      </div>
    </div>
  );
}
