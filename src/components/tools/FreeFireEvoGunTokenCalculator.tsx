/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Gem,
  Info,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN,
  FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL,
  FREE_FIRE_EVO_VERIFIED_NOTES,
  calculateFreeFireEvoUpgrade,
} from '../../data/freeFireEvoGunData';

export default function FreeFireEvoGunTokenCalculator() {
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [targetLevel, setTargetLevel] = useState<number>(7);
  const [ownedTokensInput, setOwnedTokensInput] = useState<string>('0');
  const [diamondsPerTokenInput, setDiamondsPerTokenInput] = useState<string>(
    String(FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN)
  );
  const [copied, setCopied] = useState<boolean>(false);

  const ownedTokens = useMemo(() => {
    const parsed = parseInt(ownedTokensInput, 10);
    return Number.isFinite(parsed) && parsed > 0 ? Math.min(99999, parsed) : 0;
  }, [ownedTokensInput]);

  const diamondsPerToken = useMemo(() => {
    const trimmed = diamondsPerTokenInput.trim();
    if (trimmed === '') return 0;
    const parsed = parseFloat(trimmed);
    return Number.isFinite(parsed) && parsed >= 0
      ? Math.min(1000, parsed)
      : FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN;
  }, [diamondsPerTokenInput]);

  const result = useMemo(
    () =>
      calculateFreeFireEvoUpgrade({
        currentLevel,
        targetLevel,
        ownedTokens,
        diamondsPerToken,
      }),
    [currentLevel, targetLevel, ownedTokens, diamondsPerToken]
  );

  const handleCurrentLevelChange = (nextCurrent: number) => {
    const clamped = Math.max(1, Math.min(8, nextCurrent));
    setCurrentLevel(clamped);
    if (targetLevel < clamped) {
      setTargetLevel(clamped);
    }
  };

  const handleTargetLevelChange = (nextTarget: number) => {
    const clamped = Math.max(currentLevel, Math.min(8, nextTarget));
    setTargetLevel(clamped);
  };

  const applyPreset = (fromLv: number, toLv: number) => {
    setCurrentLevel(fromLv);
    setTargetLevel(toLv);
    setOwnedTokensInput('0');
    setDiamondsPerTokenInput(String(FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN));
  };

  const handleReset = () => {
    applyPreset(1, 7);
  };

  const formatNum = (val: number) => val.toLocaleString('en-US');

  const handleCopy = async () => {
    const lines = [
      `Free Fire & Free Fire MAX Evo Gun Token Plan (L${result.currentLevel} → L${result.targetLevel})`,
      `Tokens Already Spent (L${result.currentLevel}): ${formatNum(result.cumulativeTokensAlreadySpent)}`,
      `Owned Inventory Tokens: ${formatNum(result.ownedTokens)}`,
      `Tokens Still Needed: ${formatNum(result.netTokensStillNeeded)} tokens`,
      `Diamond Cost (@ ${result.diamondsPerToken}💎/token editable rate): ${formatNum(result.netDiamondCost)}💎`,
      `Full L1 → L${result.targetLevel} Cumulative: ${formatNum(result.cumulativeTokensAtTarget)} tokens (${formatNum(result.cumulativeTotalDiamondCostFromL1)}💎)`,
      '',
      'Per-Level Active Path:',
      ...result.rows
        .filter((r) => r.status === 'selected_path')
        .map(
          (r) =>
            `${r.label}: ${formatNum(r.tokensRequired)} step (${formatNum(r.cumulativeFromL1)} cum. from L1) | Net needed: ${formatNum(r.netTokensNeeded)} tokens (${formatNum(r.netStepDiamonds)}💎)`
        ),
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
      {/* Header & Quick Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Layers className="w-4 h-4" />
            <span>
              §5 Verified 8-Level Evo Ladder · Universal ≈10💎/Token Editable Rate
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Evo Gun Token &amp; Upgrade Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied Plan
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Breakdown
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset (L1→L7)
          </button>
        </div>
      </div>

      {/* Quick Scenario Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
          Quick Paths:
        </span>
        <button
          type="button"
          onClick={() => applyPreset(1, 7)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            currentLevel === 1 && targetLevel === 7
              ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          L1 → L7 Classic Max (1,450)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(4, 7)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            currentLevel === 4 && targetLevel === 7
              ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          L4 (210 spent) → L7 (1,240)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(5, 8)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            currentLevel === 5 && targetLevel === 8
              ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          L5 → L8 Newer Evo (1,700)
        </button>
        <button
          type="button"
          onClick={() => applyPreset(1, 8)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
            currentLevel === 1 && targetLevel === 8
              ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
              : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          L1 → L8 Full Max (2,150)
        </button>
      </div>

      {/* Input Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Current & Target Level Card */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ff-evo-current-level"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
              >
                Current Evo Gun Level
              </label>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                {formatNum(result.cumulativeTokensAlreadySpent)} tokens spent
              </span>
            </div>
            <div
              id="ff-evo-current-level"
              className="grid grid-cols-4 sm:grid-cols-8 gap-1.5"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => handleCurrentLevelChange(lv)}
                  className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    currentLevel === lv
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  L{lv}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--border)]/60">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ff-evo-target-level"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
              >
                Target Evo Gun Level
              </label>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                L8 = newer Evo guns only
              </span>
            </div>
            <div
              id="ff-evo-target-level"
              className="grid grid-cols-4 sm:grid-cols-8 gap-1.5"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((lv) => {
                const disabled = lv < currentLevel;
                return (
                  <button
                    key={lv}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleTargetLevelChange(lv)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                      disabled
                        ? 'opacity-35 cursor-not-allowed bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
                        : targetLevel === lv
                        ? 'bg-amber-500 text-slate-950 border-amber-400 cursor-pointer'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer'
                    }`}
                  >
                    L{lv}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Owned Tokens & Editable Diamond Rate Card */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ff-evo-owned-tokens"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
              >
                Extra Tokens Already Owned (Inventory)
              </label>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Clamped at 0 min
              </span>
            </div>
            <input
              id="ff-evo-owned-tokens"
              type="number"
              min={0}
              max={99999}
              step={1}
              value={ownedTokensInput}
              onChange={(e) => setOwnedTokensInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="0"
            />
            <p className="text-[11px] text-[var(--text-muted)]">
              Tokens already spent reaching L{result.currentLevel} (
              {formatNum(FREE_FIRE_EVO_CUMULATIVE_BY_LEVEL[result.currentLevel])})
              are automatically excluded. Enter any unused Evo tokens in your
              vault/inventory above.
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[var(--border)]/60">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ff-evo-diamond-rate"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]"
              >
                Diamonds per Evo Token (Editable Rate)
              </label>
              <button
                type="button"
                onClick={() =>
                  setDiamondsPerTokenInput(
                    String(FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN)
                  )
                }
                className="text-[11px] font-mono text-[var(--accent)] hover:underline cursor-pointer"
              >
                Default: {FREE_FIRE_DEFAULT_DIAMONDS_PER_TOKEN}💎
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="ff-evo-diamond-rate"
                type="number"
                min={0}
                max={1000}
                step="0.5"
                value={diamondsPerTokenInput}
                onChange={(e) => setDiamondsPerTokenInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="10"
              />
              <div className="flex items-center gap-1 shrink-0">
                {[8, 10, 12].map((presetRate) => (
                  <button
                    key={presetRate}
                    type="button"
                    onClick={() => setDiamondsPerTokenInput(String(presetRate))}
                    className={`px-2 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                      diamondsPerToken === presetRate
                        ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {presetRate}💎
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Universal Evo tokens ≈10💎 each (BitTopup price list — editable
              default, not a fixed store price).
            </p>
          </div>
        </div>
      </div>

      {/* KPI Summary Output Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/35 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            Tokens Still Needed
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
            {formatNum(result.netTokensStillNeeded)}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Path L{result.currentLevel} → L{result.targetLevel} (
            {formatNum(result.grossPathTokensNeeded)} gross −{' '}
            {formatNum(result.ownedTokens)} owned)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            <Gem className="w-3.5 h-3.5" />
            Remaining Diamond Cost
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
            {formatNum(result.netDiamondCost)}💎
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {formatNum(result.netTokensStillNeeded)} × {result.diamondsPerToken}
            💎/token (editable)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Cumulative L1 → L{result.targetLevel}
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--text)]">
            {formatNum(result.cumulativeTokensAtTarget)} tokens
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {formatNum(result.cumulativeTotalDiamondCostFromL1)}💎 full token
            value from L1
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Already Spent / Covered
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">
            {formatNum(
              result.cumulativeTokensAlreadySpent +
                Math.min(result.grossPathTokensNeeded, result.ownedTokens)
            )}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {formatNum(result.cumulativeTokensAlreadySpent)} at L
            {result.currentLevel}
            {result.surplusOwnedTokens > 0
              ? ` · +${formatNum(result.surplusOwnedTokens)} extra surplus`
              : ''}
          </div>
        </div>
      </div>

      {/* Target Already Reached / Surplus Notice */}
      {result.currentLevel === result.targetLevel ? (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Current level matches Target L{result.targetLevel} — 0 additional
            tokens and 0💎 needed. Raise the Target Level above L
            {result.currentLevel} to inspect further upgrade steps.
          </span>
        </div>
      ) : result.netTokensStillNeeded === 0 ? (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Your {formatNum(result.ownedTokens)} owned tokens cover the full L
            {result.currentLevel} → L{result.targetLevel} path (
            {formatNum(result.grossPathTokensNeeded)} tokens required), leaving{' '}
            {formatNum(result.surplusOwnedTokens)} spare tokens and 0💎 needed.
          </span>
        </div>
      ) : null}

      {/* Per-Level & Cumulative Breakdown Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text)]">
            §5 Per-Level &amp; Cumulative Upgrade Breakdown (L1 → L8)
          </h3>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            Active Path: L{result.currentLevel} → L{result.targetLevel} (@{' '}
            {result.diamondsPerToken}💎/token)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-semibold">Level Step</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Step Tokens
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Cum. (from L1)
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Still Needed
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Cum. Path Need
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Step 💎 Cost
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Cum. Path 💎
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {result.rows.map((row) => {
                const isSelected = row.status === 'selected_path';
                const isUnlocked = row.status === 'already_unlocked';
                return (
                  <tr
                    key={row.label}
                    className={
                      isSelected
                        ? 'bg-[var(--accent)]/5 text-[var(--text)]'
                        : 'text-[var(--text-muted)] opacity-65'
                    }
                  >
                    <td className="py-2.5 px-3 font-mono font-bold whitespace-nowrap">
                      <span>{row.label}</span>
                      {row.toLevel === 8 && (
                        <span className="ml-1.5 text-[10px] font-normal text-amber-400">
                          (newer guns)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          Unlocked
                        </span>
                      ) : isSelected ? (
                        <span className="inline-flex items-center gap-1 text-[var(--accent)] font-semibold">
                          In Path
                        </span>
                      ) : (
                        <span>Beyond L{result.targetLevel}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {formatNum(row.tokensRequired)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {formatNum(row.cumulativeFromL1)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">
                      {isSelected ? formatNum(row.netTokensNeeded) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {isSelected
                        ? formatNum(row.cumulativeNetTokensNeeded)
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-amber-400">
                      {isSelected ? `${formatNum(row.netStepDiamonds)}💎` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300">
                      {isSelected
                        ? `${formatNum(row.cumulativeNetDiamonds)}💎`
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border)] bg-[var(--surface)] font-bold text-[var(--text)]">
                <td className="py-2.5 px-3 font-mono" colSpan={2}>
                  Total Active Path (L{result.currentLevel} → L
                  {result.targetLevel})
                </td>
                <td className="py-2.5 px-3 text-right font-mono">
                  {formatNum(result.grossPathTokensNeeded)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono">
                  {formatNum(result.cumulativeTokensAtTarget)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-[var(--accent)]">
                  {formatNum(result.netTokensStillNeeded)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono">
                  {formatNum(result.netTokensStillNeeded)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-amber-400">
                  {formatNum(result.netDiamondCost)}💎
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-amber-300">
                  {formatNum(result.netDiamondCost)}💎
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Verified §5 Notes & Sanity Anchor */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-2 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>Verified §5 Token Economy Notes &amp; Sanity Anchor</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>{FREE_FIRE_EVO_VERIFIED_NOTES.tokenTypeNote}</li>
          <li>{FREE_FIRE_EVO_VERIFIED_NOTES.editableRateNote}</li>
          <li>{FREE_FIRE_EVO_VERIFIED_NOTES.sanityAnchorNote}</li>
          <li>
            Baseline link to Diamond Economy: L1 → L7 = 1,450 tokens × 10💎 ={' '}
            <strong className="text-[var(--text)]">14,500💎</strong> (used as the
            standard Evo max token benchmark in diamond pack calculations).
          </li>
        </ul>
      </div>
    </div>
  );
}
