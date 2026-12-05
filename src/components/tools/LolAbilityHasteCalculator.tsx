/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  LOL_ABILITY_HASTE_CAP,
  LOL_HASTE_REFERENCE_POINTS,
  LOL_MAX_EFFECTIVE_CDR_PCT,
  LOL_SUMMONER_HASTE_PRESETS,
  LOL_SUMMONER_SPELL_PRESETS,
  calculateAbilityCooldown,
  calculateAhNeededForCdr,
} from '../../data/lolCombatData';

type HasteMode = 'ah_to_cd' | 'cdr_to_ah';

interface AbilityRowInput {
  id: string;
  label: string;
  baseCd: string;
}

const DEFAULT_ABILITY_ROWS: AbilityRowInput[] = [
  { id: 'row-1', label: 'Ability 1 (e.g. Q)', baseCd: '10' },
  { id: 'row-2', label: 'Ability 2 (e.g. W)', baseCd: '14' },
  { id: 'row-3', label: 'Ability 3 (e.g. E)', baseCd: '18' },
  { id: 'row-4', label: 'Ability 4 (e.g. R)', baseCd: '100' },
];

export default function LolAbilityHasteCalculator() {
  const [mode, setMode] = useState<HasteMode>('ah_to_cd');
  const [abilityHasteInput, setAbilityHasteInput] = useState<string>('100');
  const [abilityRows, setAbilityRows] = useState<AbilityRowInput[]>(DEFAULT_ABILITY_ROWS);

  const [selectedSpellId, setSelectedSpellId] = useState<string>('flash');
  const [hasCosmicInsight, setHasCosmicInsight] = useState<boolean>(true);
  const [hasLucidityBoots, setHasLucidityBoots] = useState<boolean>(false);

  const [targetCdrInput, setTargetCdrInput] = useState<string>('40');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedAbilityHaste = useMemo(() => {
    const val = parseFloat(abilityHasteInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(LOL_ABILITY_HASTE_CAP, val);
  }, [abilityHasteInput]);

  const isAhCapped = useMemo(() => {
    const val = parseFloat(abilityHasteInput);
    return Number.isFinite(val) && val > LOL_ABILITY_HASTE_CAP;
  }, [abilityHasteInput]);

  const abilityResults = useMemo(
    () =>
      abilityRows.map((row) => {
        const baseCd = Math.max(0, parseFloat(row.baseCd) || 0);
        return {
          ...row,
          result: calculateAbilityCooldown(baseCd, parsedAbilityHaste, true),
        };
      }),
    [abilityRows, parsedAbilityHaste]
  );

  const selectedSpell = useMemo(
    () =>
      LOL_SUMMONER_SPELL_PRESETS.find((s) => s.id === selectedSpellId) ??
      LOL_SUMMONER_SPELL_PRESETS[0],
    [selectedSpellId]
  );

  const summonerHasteTotal =
    (hasCosmicInsight ? 18 : 0) + (hasLucidityBoots ? 10 : 0);

  const summonerResult = useMemo(
    () =>
      calculateAbilityCooldown(selectedSpell.baseCooldownSec, summonerHasteTotal, false),
    [selectedSpell.baseCooldownSec, summonerHasteTotal]
  );

  const parsedTargetCdr = useMemo(() => {
    const val = parseFloat(targetCdrInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(99.9, val);
  }, [targetCdrInput]);

  const reverseResult = useMemo(
    () => calculateAhNeededForCdr(parsedTargetCdr),
    [parsedTargetCdr]
  );

  const primaryRowResult = abilityResults[0]?.result;

  const handleUpdateRowCd = (id: string, nextCd: string) => {
    setAbilityRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, baseCd: nextCd } : r))
    );
  };

  const handleUpdateRowLabel = (id: string, nextLabel: string) => {
    setAbilityRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, label: nextLabel } : r))
    );
  };

  const handleAddRow = () => {
    if (abilityRows.length >= 4) return;
    const nextNum = abilityRows.length + 1;
    setAbilityRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}`, label: `Ability ${nextNum}`, baseCd: '12' },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    if (abilityRows.length <= 1) return;
    setAbilityRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleReset = () => {
    setMode('ah_to_cd');
    setAbilityHasteInput('100');
    setAbilityRows(DEFAULT_ABILITY_ROWS);
    setSelectedSpellId('flash');
    setHasCosmicInsight(true);
    setHasLucidityBoots(false);
    setTargetCdrInput('40');
  };

  const handleCopy = async () => {
    const lines =
      mode === 'ah_to_cd'
        ? [
            `LoL Ability Haste Calculator (${parsedAbilityHaste} AH = ${
              primaryRowResult ? primaryRowResult.effectiveCdrPct.toFixed(1) : '0.0'
            }% CDR)`,
            ...abilityResults.map(
              (r) =>
                `${r.label}: ${r.result.baseCooldownSec}s → ${r.result.newCooldownSec.toFixed(2)}s`
            ),
            `Summoner (${selectedSpell.name}, ${selectedSpell.baseCooldownSec}s @ ${summonerHasteTotal} Summoner Haste): ${Math.round(
              summonerResult.newCooldownSec
            )}s (${summonerResult.newCooldownSec.toFixed(1)}s)`,
          ]
        : [
            `LoL Reverse CDR Calculator: Target ${reverseResult.targetCdrPct}% CDR`,
            `Ability Haste Needed: ${reverseResult.ahNeededExact.toFixed(1)} AH (${reverseResult.ahNeededRounded} AH)`,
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
            <Zap className="w-4 h-4 shrink-0" />
            <span>§5 Ability Haste &amp; §11 Summoner Spell Haste (Cap: 500 AH)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Ability Haste &amp; Cooldown Calculator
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

      {/* Mode Switcher */}
      <div className="inline-flex p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
        <button
          type="button"
          onClick={() => setMode('ah_to_cd')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            mode === 'ah_to_cd'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          Mode A: Ability Haste → Cooldown
        </button>
        <button
          type="button"
          onClick={() => setMode('cdr_to_ah')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            mode === 'cdr_to_ah'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--text-soft)] hover:text-[var(--text)]'
          }`}
        >
          Mode B: Target CDR% → AH Needed
        </button>
      </div>

      {mode === 'ah_to_cd' ? (
        <div className="space-y-6">
          {/* Ability Haste Input + Reference Presets */}
          <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="lol-ah-input" className="block text-[11px] text-[var(--muted)] mb-1">
                  Ability Haste (User-Entered, 0–500 Cap)
                </label>
                <input
                  id="lol-ah-input"
                  type="number"
                  min={0}
                  max={500}
                  step={1}
                  value={abilityHasteInput}
                  onChange={(e) => setAbilityHasteInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                />
                {isAhCapped && (
                  <p className="text-[11px] text-amber-400 mt-1">
                    Capped at maximum 500 AH ({LOL_MAX_EFFECTIVE_CDR_PCT}% CDR).
                  </p>
                )}
              </div>

              <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--primary)]/40">
                <div className="text-[11px] text-[var(--primary-light)] font-semibold">
                  Effective CDR %
                </div>
                <div className="text-xl font-black font-mono text-[var(--text)] tabular-nums">
                  {(primaryRowResult?.effectiveCdrPct ?? 0).toFixed(1)}%
                </div>
                <div className="text-[11px] text-[var(--muted)] font-mono">
                  AH / (100 + AH) × 100
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--muted)] font-semibold">
                  Cast Frequency Scaling
                </div>
                <div className="text-xl font-black font-mono text-emerald-400 tabular-nums">
                  +{parsedAbilityHaste}% Casts
                </div>
                <div className="text-[11px] text-[var(--muted)]">
                  Linear cast-rate increase
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
              <span className="text-[var(--muted)] mr-1">§5 Reference Points:</span>
              {LOL_HASTE_REFERENCE_POINTS.map((refPt) => {
                const isActive = Math.abs(parsedAbilityHaste - refPt.ah) < 0.01;
                return (
                  <button
                    key={refPt.ah}
                    type="button"
                    onClick={() => setAbilityHasteInput(String(refPt.ah))}
                    className={`px-2.5 py-1 rounded-md font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      isActive
                        ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                    }`}
                  >
                    {refPt.ah} AH = {refPt.cdrLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Up to 4 Ability Rows + 1 Summoner Spell Row */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Cooldown Output (Up to 4 User-Entered Abilities + 1 Summoner Spell)
                </h3>
                <p className="text-[11px] text-[var(--muted)]">
                  All ability base cooldowns are user-entered (no hardcoded champion kits). Formula: Base CD × 100 / (100 + Haste).
                </p>
              </div>
              {abilityRows.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--accent)] hover:bg-[var(--surface-raised)] cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Ability Row</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                    <th className="py-2.5 px-3 font-semibold">Row / Label</th>
                    <th className="py-2.5 px-3 font-semibold">Base Cooldown (s)</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Haste Applied</th>
                    <th className="py-2.5 px-3 font-semibold text-right">New Cooldown</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Time Saved</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {abilityResults.map((row) => (
                    <tr key={row.id} className="text-[var(--text)]">
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.label}
                          onChange={(e) => handleUpdateRowLabel(row.id, e.target.value)}
                          aria-label="Ability row name"
                          className="w-full max-w-[160px] px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--primary)]"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          max={3600}
                          step="0.5"
                          value={row.baseCd}
                          onChange={(e) => handleUpdateRowCd(row.id, e.target.value)}
                          aria-label={`${row.label} base cooldown seconds`}
                          className="w-24 px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[var(--muted)] tabular-nums">
                        {row.result.haste} AH
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                        {row.result.newCooldownSec.toFixed(2)}s
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-400 tabular-nums">
                        −{row.result.cooldownSavedSec.toFixed(2)}s
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {abilityRows.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(row.id)}
                            className="p-1 rounded text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                            aria-label={`Remove ${row.label}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="text-[var(--muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {/* Dedicated 5th row: Summoner Spell */}
                  <tr className="bg-[var(--surface-raised)]/60 text-[var(--text)]">
                    <td className="py-2.5 px-3 font-bold text-[var(--primary-light)]">
                      Summoner: {selectedSpell.name}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold tabular-nums">
                      {selectedSpell.baseCooldownSec}s
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[var(--muted)] tabular-nums">
                      {summonerHasteTotal} SH
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent)] tabular-nums">
                      {Math.round(summonerResult.newCooldownSec)}s{' '}
                      <span className="text-[11px] font-normal text-[var(--muted)]">
                        ({summonerResult.newCooldownSec.toFixed(1)}s)
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-400 tabular-nums">
                      −{summonerResult.cooldownSavedSec.toFixed(1)}s
                    </td>
                    <td className="py-2.5 px-3 text-right text-[11px] text-[var(--muted)]">
                      §11 Preset
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* §11 Summoner Spell Haste Section */}
          <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                <span>Summoner Spell Haste Builder (§11 Data Dragon 26.23)</span>
              </h3>
              <span className="text-xs font-mono text-[var(--accent)] tabular-nums">
                Total Summoner Haste: +{summonerHasteTotal} ({summonerResult.effectiveCdrPct.toFixed(1)}% CDR)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Select Base Summoner Spell Preset
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {LOL_SUMMONER_SPELL_PRESETS.map((spell) => {
                    const isSelected = spell.id === selectedSpellId;
                    return (
                      <button
                        key={spell.id}
                        type="button"
                        onClick={() => setSelectedSpellId(spell.id)}
                        className={`px-2.5 py-2 rounded-lg text-left border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                            : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                        }`}
                      >
                        <div className="text-xs truncate">{spell.name}</div>
                        <div className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                          {spell.baseCooldownSec}s
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-[var(--text-soft)]">
                  Stackable Summoner Spell Haste Sources (§11)
                </div>
                <div className="space-y-2">
                  {LOL_SUMMONER_HASTE_PRESETS.map((preset) => {
                    const checked =
                      preset.id === 'cosmic_insight' ? hasCosmicInsight : hasLucidityBoots;
                    const toggle =
                      preset.id === 'cosmic_insight'
                        ? () => setHasCosmicInsight((v) => !v)
                        : () => setHasLucidityBoots((v) => !v);
                    return (
                      <label
                        key={preset.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] cursor-pointer text-xs"
                      >
                        <span className="flex items-center gap-2 font-semibold text-[var(--text)]">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={toggle}
                            className="accent-[var(--primary)]"
                          />
                          <span>{preset.label}</span>
                        </span>
                        <span className="font-mono text-[var(--accent)] tabular-nums">
                          +{preset.haste} SH
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-between">
                  <div className="text-xs text-[var(--text-soft)]">
                    {selectedSpell.name} ({selectedSpell.baseCooldownSec}s) × 100 / (100 +{' '}
                    {summonerHasteTotal})
                  </div>
                  <div className="text-lg font-black font-mono text-[var(--accent)] tabular-nums">
                    {Math.round(summonerResult.newCooldownSec)}s
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
              <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
              <span>
                Base Teleport is 300s (Exhaust, Ghost, Cleanse, and Heal are all 240s in Data Dragon 26.23). Post-10:00 Unleashed Teleport cooldown is not a fixed verified value here and is entered manually in the Summoner Spell Timer.
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Mode B: Reverse Target CDR% -> Ability Haste Needed */
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="lol-target-cdr" className="block text-[11px] text-[var(--muted)] mb-1">
                Target Effective CDR % (0–83.3% Cap)
              </label>
              <input
                id="lol-target-cdr"
                type="number"
                min={0}
                max={99}
                step="0.5"
                value={targetCdrInput}
                onChange={(e) => setTargetCdrInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-base font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--primary)]/40">
              <div className="text-[11px] text-[var(--primary-light)] font-semibold">
                Ability Haste Needed
              </div>
              <div className="text-2xl font-black font-mono text-[var(--text)] tabular-nums">
                {reverseResult.ahNeededRounded} AH
                <span className="text-xs font-normal text-[var(--muted)] ml-2">
                  ({reverseResult.ahNeededExact.toFixed(1)} exact)
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[11px] text-[var(--muted)] font-semibold">
                Cap Status (Max 500 AH)
              </div>
              <div
                className={`text-sm font-bold ${
                  reverseResult.exceedsCap500 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {reverseResult.exceedsCap500
                  ? `Exceeds 500 AH cap (max ${LOL_MAX_EFFECTIVE_CDR_PCT}% CDR)`
                  : 'Within 500 AH in-game cap'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
            <span className="text-[var(--muted)] mr-1">Target CDR Presets:</span>
            {[20, 40, 50, 83.3].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setTargetCdrInput(String(pct))}
                className={`px-2.5 py-1 rounded-md font-mono border cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  Math.abs(parsedTargetCdr - pct) < 0.05
                    ? 'bg-[var(--primary)]/20 border-[var(--primary)] text-[var(--text)] font-bold'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                {pct}% CDR
              </button>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-soft)] font-mono">
            Formula: AH Needed = 100 × {reverseResult.targetCdrPct} / (100 −{' '}
            {reverseResult.targetCdrPct}) = {reverseResult.ahNeededExact.toFixed(1)} →{' '}
            {reverseResult.ahNeededRounded} AH
          </div>
        </div>
      )}

      {/* §5 Reference Milestones Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Ability Haste to Effective CDR% Reference (§5)
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            CDR% = AH / (100 + AH) × 100
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2 px-4 font-semibold">Ability Haste</th>
                <th className="py-2 px-4 font-semibold">Effective CDR %</th>
                <th className="py-2 px-4 font-semibold">Multiplier on Base CD</th>
                <th className="py-2 px-4 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {LOL_HASTE_REFERENCE_POINTS.map((pt) => (
                <tr key={pt.ah} className="text-[var(--text)]">
                  <td className="py-2 px-4 font-mono font-bold text-[var(--accent)] tabular-nums">
                    {pt.ah} AH
                  </td>
                  <td className="py-2 px-4 font-mono tabular-nums">{pt.cdrLabel}</td>
                  <td className="py-2 px-4 font-mono tabular-nums">
                    ×{(100 / (100 + pt.ah)).toFixed(3)}
                  </td>
                  <td className="py-2 px-4 text-[var(--muted)]">{pt.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
