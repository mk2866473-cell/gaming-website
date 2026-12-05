/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  Info,
  RotateCcw,
  Shield,
} from 'lucide-react';
import {
  LolDamageType,
  calculateLolDamageAndEhp,
} from '../../data/lolCombatData';

export default function LolDamageCalculator() {
  const [rawDamageInput, setRawDamageInput] = useState<string>('500');
  const [damageType, setDamageType] = useState<LolDamageType>('physical');
  const [targetResistanceInput, setTargetResistanceInput] = useState<string>('200');
  const [percentPenInput, setPercentPenInput] = useState<string>('0');
  const [flatPenInput, setFlatPenInput] = useState<string>('0');
  const [targetHpInput, setTargetHpInput] = useState<string>('2000');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedRawDamage = useMemo(() => {
    const val = parseFloat(rawDamageInput);
    return Number.isFinite(val) && val >= 0 ? Math.min(1_000_000, val) : 0;
  }, [rawDamageInput]);

  const parsedResistance = useMemo(() => {
    const val = parseFloat(targetResistanceInput);
    if (!Number.isFinite(val)) return 0;
    return Math.max(-500, Math.min(5000, val));
  }, [targetResistanceInput]);

  const parsedPercentPen = useMemo(() => {
    const val = parseFloat(percentPenInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(100, val);
  }, [percentPenInput]);

  const parsedFlatPen = useMemo(() => {
    const val = parseFloat(flatPenInput);
    if (!Number.isFinite(val) || val < 0) return 0;
    return Math.min(2000, val);
  }, [flatPenInput]);

  const parsedTargetHp = useMemo(() => {
    const val = parseFloat(targetHpInput);
    if (!Number.isFinite(val) || val < 1) return 1;
    return Math.min(1_000_000, val);
  }, [targetHpInput]);

  const result = useMemo(
    () =>
      calculateLolDamageAndEhp({
        rawDamage: parsedRawDamage,
        damageType,
        targetResistance: parsedResistance,
        percentPenPct: parsedPercentPen,
        flatPen: parsedFlatPen,
        targetHp: parsedTargetHp,
      }),
    [
      parsedRawDamage,
      damageType,
      parsedResistance,
      parsedPercentPen,
      parsedFlatPen,
      parsedTargetHp,
    ]
  );

  const resLabel = damageType === 'physical' ? 'Armor' : 'Magic Resist';

  const loadScenario = (
    raw: number,
    type: LolDamageType,
    res: number,
    pctPen: number,
    flat: number,
    hp: number
  ) => {
    setRawDamageInput(String(raw));
    setDamageType(type);
    setTargetResistanceInput(String(res));
    setPercentPenInput(String(pctPen));
    setFlatPenInput(String(flat));
    setTargetHpInput(String(hp));
  };

  const handleReset = () => {
    loadScenario(500, 'physical', 200, 0, 0, 2000);
  };

  const handleCopy = async () => {
    const lines = [
      `LoL Damage & Effective HP (${damageType === 'physical' ? 'Physical vs Armor' : 'Magic vs MR'})`,
      `Raw Damage: ${result.rawDamage} | Target ${resLabel}: ${result.targetResistance} → Effective ${resLabel}: ${result.effectiveResistance.toFixed(1)}`,
      `Damage Multiplier: ${result.damageMultiplier.toFixed(4)} | Post-Mitigation Damage: ${result.postMitigationDamage.toFixed(1)}`,
      `${result.isNegativeResistance ? 'Amplification' : 'Reduction'}: ${Math.abs(result.reductionPct).toFixed(1)}% | Hits to Kill (${parsedTargetHp} HP): ${result.hitsToKill ?? '—'}`,
      `Effective HP vs ${damageType}: ${Math.round(result.effectiveHpAfterPen).toLocaleString()} EHP`,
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
            <Crosshair className="w-4 h-4 shrink-0" />
            <span>§5 Armor / Magic Resist Mitigation &amp; Effective HP (User-Entered Stats)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Damage &amp; Effective HP Calculator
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

      {/* Inputs */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-soft)] mr-1">Damage Type:</span>
          <button
            type="button"
            onClick={() => setDamageType('physical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
              damageType === 'physical'
                ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                : 'bg-[var(--surface)] text-[var(--text-soft)] border-[var(--border)]'
            }`}
          >
            Physical (vs Armor)
          </button>
          <button
            type="button"
            onClick={() => setDamageType('magic')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
              damageType === 'magic'
                ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                : 'bg-[var(--surface)] text-[var(--text-soft)] border-[var(--border)]'
            }`}
          >
            Magic (vs Magic Resist)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label htmlFor="lol-dmg-raw" className="block text-[11px] text-[var(--muted)] mb-1">
              Raw Damage (User-Entered)
            </label>
            <input
              id="lol-dmg-raw"
              type="number"
              min={0}
              max={1000000}
              step="10"
              value={rawDamageInput}
              onChange={(e) => setRawDamageInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-dmg-res" className="block text-[11px] text-[var(--muted)] mb-1">
              Target {resLabel} (May Be Negative)
            </label>
            <input
              id="lol-dmg-res"
              type="number"
              min={-500}
              max={5000}
              step="1"
              value={targetResistanceInput}
              onChange={(e) => setTargetResistanceInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--accent)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-dmg-pctpen" className="block text-[11px] text-[var(--muted)] mb-1">
              1. % Penetration (Applied 1st)
            </label>
            <input
              id="lol-dmg-pctpen"
              type="number"
              min={0}
              max={100}
              step="1"
              value={percentPenInput}
              onChange={(e) => setPercentPenInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-dmg-flatpen" className="block text-[11px] text-[var(--muted)] mb-1">
              2. Flat Pen / Lethality (Applied 2nd)
            </label>
            <input
              id="lol-dmg-flatpen"
              type="number"
              min={0}
              max={2000}
              step="1"
              value={flatPenInput}
              onChange={(e) => setFlatPenInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-dmg-hp" className="block text-[11px] text-[var(--muted)] mb-1">
              Target HP (User-Entered)
            </label>
            <input
              id="lol-dmg-hp"
              type="number"
              min={1}
              max={1000000}
              step="50"
              value={targetHpInput}
              onChange={(e) => setTargetHpInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {/* Verified Worked-Check Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">§5 Worked Presets:</span>
          <button
            type="button"
            onClick={() => loadScenario(500, 'physical', 200, 0, 0, 2000)}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            500 vs 200 Armor (166.7 · 66.7%)
          </button>
          <button
            type="button"
            onClick={() => loadScenario(500, 'physical', 100, 0, 0, 2000)}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            2,000 HP @ 100 Armor (4,000 EHP)
          </button>
          <button
            type="button"
            onClick={() => loadScenario(500, 'physical', -20, 0, 0, 2000)}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            500 vs −20 Armor (583.3 dmg)
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Post-Mitigation Damage
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.postMitigationDamage.toFixed(1)}
          </div>
          <div className="text-xs text-[var(--muted)] font-mono tabular-nums">
            Multiplier: ×{result.damageMultiplier.toFixed(4)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            {result.isNegativeResistance ? 'Damage Amplification' : 'Damage Reduction %'}
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black font-mono tabular-nums ${
              result.isNegativeResistance ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {result.isNegativeResistance
              ? `+${Math.abs(result.reductionPct).toFixed(1)}% taken`
              : `${result.reductionPct.toFixed(1)}%`}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Effective {resLabel}: {result.effectiveResistance.toFixed(1)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Hits to Kill &amp; Effective HP
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.hitsToKill !== null ? `${result.hitsToKill} Hits` : '—'}
          </div>
          <div className="text-xs text-[var(--muted)] font-mono tabular-nums">
            EHP vs {damageType}: {Math.round(result.effectiveHpAfterPen).toLocaleString()} HP
          </div>
        </div>
      </div>

      {/* Step-by-Step Breakdown & Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <span>Penetration Order &amp; Mitigation Step-by-Step</span>
          </h3>
          <ol className="space-y-2 text-xs text-[var(--text-soft)]">
            <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <span>1. Target {resLabel} (Pre-Penetration)</span>
              <span className="font-mono font-bold text-[var(--text)] tabular-nums">
                {result.targetResistance}
              </span>
            </li>
            <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <span>2. Standard Order: % Pen ({parsedPercentPen}%) → Flat Pen ({parsedFlatPen})</span>
              <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                {result.effectiveResistance.toFixed(1)} Eff. {resLabel}
              </span>
            </li>
            <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
              <span>
                3. Mitigation Formula ({result.isNegativeResistance ? '2 − 100/(100 − R)' : '100/(100 + R)'})
              </span>
              <span className="font-mono font-bold text-[var(--text)] tabular-nums">
                ×{result.damageMultiplier.toFixed(4)}
              </span>
            </li>
            <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--primary)]/40">
              <span className="font-semibold text-[var(--text)]">
                4. Effective HP = {parsedTargetHp.toLocaleString()} × (1 + {result.effectiveResistance.toFixed(1)}/100)
              </span>
              <span className="font-mono font-bold text-[var(--accent)] tabular-nums">
                {Math.round(result.effectiveHpAfterPen).toLocaleString()} EHP
              </span>
            </li>
          </ol>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Mitigation Benchmarks &amp; Penetration Rule (§5)
          </h3>
          <div className="space-y-2 text-xs text-[var(--text-soft)] leading-relaxed">
            <p>
              <strong className="text-[var(--text)]">Diminishing Reduction %, Linear EHP:</strong>{' '}
              100 {resLabel} = <strong className="font-mono text-[var(--accent)]">50.0%</strong> reduction (2× EHP); 200 {resLabel} ={' '}
              <strong className="font-mono text-[var(--accent)]">66.7%</strong> reduction (3× EHP). Every +100 resistance adds +100% of base HP as Effective HP.
            </p>
            <p>
              <strong className="text-[var(--text)]">Negative Resistance:</strong>{' '}
              When effective {resLabel} is below 0 (from target resistance reduction entered directly, e.g. −20), multiplier becomes{' '}
              <span className="font-mono text-[var(--text)]">2 − 100 / (100 − R)</span>, increasing damage taken above 100%.
            </p>
            <p>
              <strong className="text-[var(--text)]">Standard Penetration Order:</strong>{' '}
              Percent penetration applies first, then flat penetration/lethality, floored at 0 when target resistance is positive.
            </p>
          </div>
          <div className="pt-2 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
            <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              All armor, MR, penetration, and HP values are strictly user-entered so calculations stay patch-independent without hardcoded item tables.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
