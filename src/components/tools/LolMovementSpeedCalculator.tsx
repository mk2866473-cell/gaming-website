/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Gauge,
  Info,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { calculateLolMovementSpeed } from '../../data/lolCombatData';

interface ModifierRow {
  id: string;
  label: string;
  pct: string;
}

export default function LolMovementSpeedCalculator() {
  const [baseMsInput, setBaseMsInput] = useState<string>('340');
  const [flatBonusInput, setFlatBonusInput] = useState<string>('60');
  const [additiveRows, setAdditiveRows] = useState<ModifierRow[]>([
    { id: 'add-1', label: 'Additive Buff 1', pct: '50' },
  ]);
  const [multiplicativeRows, setMultiplicativeRows] = useState<ModifierRow[]>([]);
  const [strongestSlowInput, setStrongestSlowInput] = useState<string>('0');
  const [slowResistInput, setSlowResistInput] = useState<string>('0');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedBaseMs = useMemo(() => {
    const val = parseFloat(baseMsInput);
    return Number.isFinite(val) && val >= 0 ? Math.min(2000, val) : 0;
  }, [baseMsInput]);

  const parsedFlatBonus = useMemo(() => {
    const val = parseFloat(flatBonusInput);
    return Number.isFinite(val) ? Math.max(-500, Math.min(2000, val)) : 0;
  }, [flatBonusInput]);

  const parsedAdditiveList = useMemo(
    () => additiveRows.map((r) => parseFloat(r.pct) || 0),
    [additiveRows]
  );

  const parsedMultiplicativeList = useMemo(
    () => multiplicativeRows.map((r) => parseFloat(r.pct) || 0),
    [multiplicativeRows]
  );

  const parsedSlow = useMemo(() => {
    const val = parseFloat(strongestSlowInput);
    return Number.isFinite(val) && val >= 0 ? Math.min(99, val) : 0;
  }, [strongestSlowInput]);

  const parsedSlowResist = useMemo(() => {
    const val = parseFloat(slowResistInput);
    return Number.isFinite(val) && val >= 0 ? Math.min(100, val) : 0;
  }, [slowResistInput]);

  const result = useMemo(
    () =>
      calculateLolMovementSpeed({
        baseMs: parsedBaseMs,
        flatBonus: parsedFlatBonus,
        additivePctList: parsedAdditiveList,
        multiplicativePctList: parsedMultiplicativeList,
        strongestSlowPct: parsedSlow,
        slowResistPct: parsedSlowResist,
      }),
    [
      parsedBaseMs,
      parsedFlatBonus,
      parsedAdditiveList,
      parsedMultiplicativeList,
      parsedSlow,
      parsedSlowResist,
    ]
  );

  const addModifierRow = (kind: 'additive' | 'multiplicative') => {
    const nextRow: ModifierRow = {
      id: `${kind}-${Date.now()}`,
      label: kind === 'additive' ? `Additive Buff ${additiveRows.length + 1}` : `Multiplicative Buff ${multiplicativeRows.length + 1}`,
      pct: '10',
    };
    if (kind === 'additive') {
      setAdditiveRows((prev) => [...prev, nextRow]);
    } else {
      setMultiplicativeRows((prev) => [...prev, nextRow]);
    }
  };

  const updateModifierPct = (
    kind: 'additive' | 'multiplicative',
    id: string,
    pct: string
  ) => {
    const setter = kind === 'additive' ? setAdditiveRows : setMultiplicativeRows;
    setter((prev) => prev.map((r) => (r.id === id ? { ...r, pct } : r)));
  };

  const removeModifierRow = (kind: 'additive' | 'multiplicative', id: string) => {
    const setter = kind === 'additive' ? setAdditiveRows : setMultiplicativeRows;
    setter((prev) => prev.filter((r) => r.id !== id));
  };

  const loadPreset = (preset: 'wiki_600' | 'mid_450' | 'slow_204') => {
    if (preset === 'wiki_600') {
      setBaseMsInput('340');
      setFlatBonusInput('60');
      setAdditiveRows([{ id: 'add-1', label: 'Additive Buff 1', pct: '50' }]);
      setMultiplicativeRows([]);
      setStrongestSlowInput('0');
      setSlowResistInput('0');
    } else if (preset === 'mid_450') {
      setBaseMsInput('340');
      setFlatBonusInput('35');
      setAdditiveRows([{ id: 'add-1', label: 'Additive Buff 1', pct: '20' }]);
      setMultiplicativeRows([]);
      setStrongestSlowInput('0');
      setSlowResistInput('0');
    } else {
      setBaseMsInput('340');
      setFlatBonusInput('0');
      setAdditiveRows([]);
      setMultiplicativeRows([]);
      setStrongestSlowInput('40');
      setSlowResistInput('0');
    }
  };

  const handleReset = () => loadPreset('wiki_600');

  const handleCopy = async () => {
    const lines = [
      `LoL Movement Speed Calculator (${result.capBand})`,
      `Raw MS: ${result.rawMs.toFixed(1)} → Final MS: ${result.finalMs.toFixed(1)}`,
      `Base (${result.baseMs}) + Flat (${result.flatBonus}) | Additive Σ: +${result.sumAdditivePct}% | Multiplicative Π: ×${result.multiplicativeProduct.toFixed(3)} | Effective Slow: ${result.effectiveSlowPct.toFixed(1)}%`,
      `Applied Formula: ${result.capFormulaLabel}`,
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
            <Gauge className="w-4 h-4 shrink-0" />
            <span>§5 Soft Caps (&lt;220 Floor · 415 · 490) &amp; Slow Resist</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            League of Legends Movement Speed Calculator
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

      {/* Inputs & Lists */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="lol-ms-base" className="block text-[11px] text-[var(--muted)] mb-1">
              Base MS (User-Entered)
            </label>
            <input
              id="lol-ms-base"
              type="number"
              min={0}
              max={2000}
              step="5"
              value={baseMsInput}
              onChange={(e) => setBaseMsInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-ms-flat" className="block text-[11px] text-[var(--muted)] mb-1">
              Flat MS Bonuses (User-Entered)
            </label>
            <input
              id="lol-ms-flat"
              type="number"
              min={-500}
              max={2000}
              step="5"
              value={flatBonusInput}
              onChange={(e) => setFlatBonusInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-ms-slow" className="block text-[11px] text-[var(--muted)] mb-1">
              Strongest Slow % (0–99%)
            </label>
            <input
              id="lol-ms-slow"
              type="number"
              min={0}
              max={99}
              step="1"
              value={strongestSlowInput}
              onChange={(e) => setStrongestSlowInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-rose-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="lol-ms-slowres" className="block text-[11px] text-[var(--muted)] mb-1">
              Slow Resist % (0–100%)
            </label>
            <input
              id="lol-ms-slowres"
              type="number"
              min={0}
              max={100}
              step="1"
              value={slowResistInput}
              onChange={(e) => setSlowResistInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-emerald-400 tabular-nums focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {/* Dynamic Additive & Multiplicative Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-[var(--border)]">
          <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[var(--text)]">
                  Additive % Bonuses (Σ Summed)
                </div>
                <div className="text-[11px] text-[var(--muted)] font-mono">
                  Total: +{result.sumAdditivePct.toFixed(1)}% (×{(1 + result.sumAdditivePct / 100).toFixed(3)})
                </div>
              </div>
              <button
                type="button"
                onClick={() => addModifierRow('additive')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--accent)] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add %</span>
              </button>
            </div>

            {additiveRows.length === 0 ? (
              <div className="text-[11px] text-[var(--muted)]">No additive % buffs added.</div>
            ) : (
              <div className="space-y-1.5">
                {additiveRows.map((row, idx) => (
                  <div key={row.id} className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--muted)] w-28 truncate">
                      Additive #{idx + 1}
                    </span>
                    <input
                      type="number"
                      step="1"
                      value={row.pct}
                      onChange={(e) => updateModifierPct('additive', row.id, e.target.value)}
                      aria-label={`Additive MS bonus ${idx + 1} percentage`}
                      className="flex-1 px-2.5 py-1 rounded bg-[var(--bg)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                    />
                    <span className="text-xs text-[var(--muted)]">%</span>
                    <button
                      type="button"
                      onClick={() => removeModifierRow('additive', row.id)}
                      className="p-1 text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                      aria-label={`Remove additive bonus ${idx + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[var(--text)]">
                  Multiplicative % Bonuses (Π Multiplied)
                </div>
                <div className="text-[11px] text-[var(--muted)] font-mono">
                  Product Factor: ×{result.multiplicativeProduct.toFixed(3)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => addModifierRow('multiplicative')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] font-semibold text-[var(--accent)] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add %</span>
              </button>
            </div>

            {multiplicativeRows.length === 0 ? (
              <div className="text-[11px] text-[var(--muted)]">
                No multiplicative % buffs added (factor ×1.000).
              </div>
            ) : (
              <div className="space-y-1.5">
                {multiplicativeRows.map((row, idx) => (
                  <div key={row.id} className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--muted)] w-28 truncate">
                      Multi #{idx + 1}
                    </span>
                    <input
                      type="number"
                      step="1"
                      value={row.pct}
                      onChange={(e) =>
                        updateModifierPct('multiplicative', row.id, e.target.value)
                      }
                      aria-label={`Multiplicative MS bonus ${idx + 1} percentage`}
                      className="flex-1 px-2.5 py-1 rounded bg-[var(--bg)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)] tabular-nums focus:outline-none focus:border-[var(--primary)]"
                    />
                    <span className="text-xs text-[var(--muted)]">%</span>
                    <button
                      type="button"
                      onClick={() => removeModifierRow('multiplicative', row.id)}
                      className="p-1 text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                      aria-label={`Remove multiplicative bonus ${idx + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* §5 Worked Check Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)] text-xs">
          <span className="text-[var(--muted)] mr-1">§5 Worked Presets:</span>
          <button
            type="button"
            onClick={() => loadPreset('wiki_600')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Wiki Raw 600 → 530 Final
          </button>
          <button
            type="button"
            onClick={() => loadPreset('mid_450')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Mid Band Raw 450 → 443 Final
          </button>
          <button
            type="button"
            onClick={() => loadPreset('slow_204')}
            className="px-2.5 py-1 rounded-md font-mono border bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            340 Base + 40% Slow → 212 Final
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--primary)]/40 space-y-1">
          <div className="text-xs font-semibold text-[var(--primary-light)]">
            Final Movement Speed
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.finalMs.toFixed(1)} MS
          </div>
          <div className="text-xs text-[var(--muted)] font-mono tabular-nums">
            {result.capFormulaLabel}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Raw Speed (Pre-Cap)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)] tabular-nums">
            {result.rawMs.toFixed(1)} MS
          </div>
          <div className="text-xs text-[var(--muted)] font-mono tabular-nums">
            Cap delta: {result.speedDeltaFromRaw >= 0 ? '+' : ''}
            {result.speedDeltaFromRaw.toFixed(1)} MS
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
          <div className="text-xs font-semibold text-[var(--text-soft)]">
            Applied Soft-Cap Band
          </div>
          <div className="text-lg font-bold text-emerald-400">
            {result.capBand}
          </div>
          <div className="text-xs text-[var(--muted)] tabular-nums">
            Effective Slow: {result.effectiveSlowPct.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Soft-Cap Reference Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-[var(--text)]">
            League of Legends Movement Speed Soft-Cap Bands (§5)
          </h3>
          <span className="text-xs font-mono text-[var(--muted)]">
            Only the strongest slow applies · Slow Resist reduces it multiplicatively
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                <th className="py-2 px-4 font-semibold">Raw MS Band</th>
                <th className="py-2 px-4 font-semibold">Formula</th>
                <th className="py-2 px-4 font-semibold">Scaling Efficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {[
                {
                  band: 'Floor Dampening (< 220)',
                  range: 'Raw MS < 220',
                  formula: '110 + Raw MS × 0.5',
                  eff: '50% below 220 (soft floor cushion)',
                },
                {
                  band: 'Uncapped Band (220–415)',
                  range: '220 ≤ Raw MS ≤ 415',
                  formula: 'Raw MS (unchanged)',
                  eff: '100% (no penalty or dampening)',
                },
                {
                  band: 'Soft Cap I (415–490 · 80%)',
                  range: '415 < Raw MS ≤ 490',
                  formula: 'Raw MS × 0.8 + 83',
                  eff: '80% efficiency above 415',
                },
                {
                  band: 'Soft Cap II (> 490 · 50%)',
                  range: 'Raw MS > 490',
                  formula: 'Raw MS × 0.5 + 230',
                  eff: '50% efficiency above 490',
                },
              ].map((row) => {
                const isActive = row.band === result.capBand;
                return (
                  <tr
                    key={row.band}
                    className={
                      isActive
                        ? 'bg-[var(--surface-raised)] text-[var(--text)] font-bold'
                        : 'text-[var(--text-soft)]'
                    }
                  >
                    <td className="py-2.5 px-4 font-mono text-[var(--accent)]">{row.range}</td>
                    <td className="py-2.5 px-4 font-mono">{row.formula}</td>
                    <td className="py-2.5 px-4">{row.eff}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted)]">
          <Info className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            Raw MS = (Base + Flat) × (1 + Σ Additive %) × Π (1 + Each Multiplicative %) × (1 − Strongest Slow % × (1 − Slow Resist %)).
          </span>
        </div>
      </div>
    </div>
  );
}
