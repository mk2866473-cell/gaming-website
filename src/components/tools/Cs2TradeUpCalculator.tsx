/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  DollarSign,
  Info,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  CS2_RARITY_LADDER,
  CS2_WEAR_BANDS,
  Cs2CandidateCollection,
  Cs2TradeUpInputRow,
  Cs2TradeUpMode,
  Cs2WearBandName,
  analyzeTargetWearReachability,
  computeNormalizedInputFloat,
  evaluateCs2TradeUp,
} from '../../data/cs2DamageAndTradeUpData';

function createInitialStandardInputs(): Cs2TradeUpInputRow[] {
  return Array.from({ length: 10 }, (_, idx) =>
    idx < 5
      ? { id: idx + 1, floatValue: 0.1, minFloat: 0.0, maxFloat: 0.5 }
      : { id: idx + 1, floatValue: 0.5, minFloat: 0.0, maxFloat: 1.0 }
  );
}

function createInitialStandardCandidates(): Cs2CandidateCollection[] {
  return [
    {
      id: 'col-a',
      collectionName: 'Collection A',
      outMin: 0.06,
      outMax: 0.8,
      inputsFromCollection: 7,
      nextRaritySkinsCount: 2,
      optionalOutputPrice: 0,
    },
    {
      id: 'col-b',
      collectionName: 'Collection B',
      outMin: 0.0,
      outMax: 0.7,
      inputsFromCollection: 3,
      nextRaritySkinsCount: 1,
      optionalOutputPrice: 0,
    },
  ];
}

function createInitialCovertCandidates(): Cs2CandidateCollection[] {
  return [
    {
      id: 'covert-1',
      collectionName: 'Knife / Gloves Pool',
      outMin: 0.0,
      outMax: 0.63,
      inputsFromCollection: 5,
      nextRaritySkinsCount: 1,
      optionalOutputPrice: 0,
    },
  ];
}

export default function Cs2TradeUpCalculator() {
  const [mode, setMode] = useState<Cs2TradeUpMode>('standard');
  const [inputs, setInputs] = useState<Cs2TradeUpInputRow[]>(() =>
    createInitialStandardInputs()
  );
  const [candidates, setCandidates] = useState<Cs2CandidateCollection[]>(() =>
    createInitialStandardCandidates()
  );

  // Target-wear helper state
  const [helperCandidateId, setHelperCandidateId] = useState<string>('col-a');
  const [targetWearBand, setTargetWearBand] = useState<Cs2WearBandName>('Factory New');

  // Optional user-entered total contract cost (no live prices!)
  const [optionalInputCostStr, setOptionalInputCostStr] = useState<string>('');

  // Quick bulk fill helper
  const [bulkFloat, setBulkFloat] = useState<string>('0.05');
  const [bulkMin, setBulkMin] = useState<string>('0.00');
  const [bulkMax, setBulkMax] = useState<string>('0.50');

  const [copied, setCopied] = useState<boolean>(false);

  const activeInputCount = mode === 'covert' ? 5 : 10;
  const activeInputs = useMemo(() => inputs.slice(0, activeInputCount), [inputs, activeInputCount]);

  const evaluation = useMemo(
    () => evaluateCs2TradeUp(mode, activeInputs, candidates),
    [mode, activeInputs, candidates]
  );

  const selectedHelperCandidate = useMemo(
    () => candidates.find((c) => c.id === helperCandidateId) ?? candidates[0],
    [candidates, helperCandidateId]
  );

  const targetWearHelper = useMemo(() => {
    if (!selectedHelperCandidate) return null;
    return analyzeTargetWearReachability(
      selectedHelperCandidate.outMin,
      selectedHelperCandidate.outMax,
      targetWearBand
    );
  }, [selectedHelperCandidate, targetWearBand]);

  const handleModeSwitch = (nextMode: Cs2TradeUpMode) => {
    setMode(nextMode);
    if (nextMode === 'covert') {
      setInputs(
        Array.from({ length: 10 }, (_, idx) => ({
          id: idx + 1,
          floatValue: 0.05,
          minFloat: 0.0,
          maxFloat: 0.5,
        }))
      );
      const covertCands = createInitialCovertCandidates();
      setCandidates(covertCands);
      setHelperCandidateId(covertCands[0].id);
    } else {
      setInputs(createInitialStandardInputs());
      const stdCands = createInitialStandardCandidates();
      setCandidates(stdCands);
      setHelperCandidateId(stdCands[0].id);
    }
  };

  const updateInputRow = (id: number, patch: Partial<Cs2TradeUpInputRow>) => {
    setInputs((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const applyBulkToAllActive = () => {
    const f = parseFloat(bulkFloat);
    const mn = parseFloat(bulkMin);
    const mx = parseFloat(bulkMax);
    if (!Number.isFinite(f) || !Number.isFinite(mn) || !Number.isFinite(mx)) return;
    setInputs((prev) =>
      prev.map((row, idx) =>
        idx < activeInputCount
          ? {
              ...row,
              floatValue: Math.max(0, Math.min(1, f)),
              minFloat: Math.max(0, Math.min(1, mn)),
              maxFloat: Math.max(0, Math.min(1, mx)),
            }
          : row
      )
    );
  };

  const updateCandidate = (id: string, patch: Partial<Cs2CandidateCollection>) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addCandidate = () => {
    const newId = `col-${Date.now()}`;
    setCandidates((prev) => [
      ...prev,
      {
        id: newId,
        collectionName: `Collection ${String.fromCharCode(65 + prev.length)}`,
        outMin: 0.0,
        outMax: 0.8,
        inputsFromCollection: 0,
        nextRaritySkinsCount: 1,
        optionalOutputPrice: 0,
      },
    ]);
  };

  const removeCandidate = (id: string) => {
    if (candidates.length <= 1) return;
    const remaining = candidates.filter((c) => c.id !== id);
    setCandidates(remaining);
    if (helperCandidateId === id && remaining[0]) {
      setHelperCandidateId(remaining[0].id);
    }
  };

  const handleReset = () => {
    setOptionalInputCostStr('');
    handleModeSwitch(mode);
  };

  const parsedInputCost = parseFloat(optionalInputCostStr);
  const hasPriceData =
    Number.isFinite(parsedInputCost) && parsedInputCost > 0 && evaluation.expectedOutputPrice > 0;
  const expectedProfit = hasPriceData ? evaluation.expectedOutputPrice - parsedInputCost : null;
  const roiPct =
    hasPriceData && parsedInputCost > 0 && expectedProfit !== null
      ? (expectedProfit / parsedInputCost) * 100
      : null;

  const handleCopy = async () => {
    const lines = [
      `CS2 Trade-Up (${mode === 'covert' ? 'Covert 5 → Knife/Gloves' : 'Standard 10 → Next Rarity'})`,
      `Average Normalised Input Float: ${evaluation.averageNormalizedFloat.toFixed(6)}`,
      ...evaluation.candidates.map(
        (c) =>
          `${c.collectionName}: Output ${c.outputFloat.toFixed(6)} (${c.wearBand.name}) · ${c.perSkinProbabilityPct.toFixed(2)}% per skin (${c.nextRaritySkinsCount} skins = ${c.collectionProbabilityPct.toFixed(2)}%)`
      ),
      `Total Contract Odds Sum: ${evaluation.totalProbabilityPct.toFixed(2)}%`,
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[var(--accent)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>Normalised Float Formula · Exact Odds · Zero Skin DB or Live Prices</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Trade-Up Float &amp; Odds Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-raised)] text-[var(--text-soft)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher & User-Entered Transparency Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleModeSwitch('standard')}
            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
              mode === 'standard'
                ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
            }`}
          >
            <div className="text-xs font-bold">Standard Mode (10 Inputs)</div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              10 same-rarity skins → 1 next rarity
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('covert')}
            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
              mode === 'covert'
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-white'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
            }`}
          >
            <div className="text-xs font-bold">Covert Mode (5 Inputs)</div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Since 22 Oct 2025: 5 Covert → Knife/Gloves
            </div>
          </button>
        </div>

        <div className="lg:col-span-7 p-3.5 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-start gap-2.5 text-xs">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="space-y-1 text-[var(--text-soft)]">
            <div className="font-bold text-[var(--text)]">
              No skin database &amp; no live market prices — user inputs only:
            </div>
            <p>
              Read floats and min–max float caps from your own items. This calculator uses CS2&apos;s{' '}
              <strong>normalised float formula</strong>{' '}
              (<code className="font-mono text-[var(--accent)]">n_i = (float − min) ÷ (max − min)</code>)
              rather than the stale pre-Oct-2024 raw average rule. Rarity ladder:{' '}
              <span className="font-mono text-[var(--text)]">{CS2_RARITY_LADDER.join(' → ')}</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Step 1: Input Items Table */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              1. Input Skins ({activeInputCount} Required)
            </h3>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">
              Enter each item&apos;s float and skin float cap (min–max). Average normalised float:{' '}
              <strong className="font-mono text-[var(--accent)]">
                {evaluation.averageNormalizedFloat.toFixed(6)}
              </strong>
            </p>
          </div>

          {/* Bulk Fill Control */}
          <div className="flex flex-wrap items-center gap-2 bg-[var(--bg)] border border-[var(--border)] rounded-lg p-2 text-xs">
            <span className="text-[11px] text-[var(--muted)] font-semibold">Set All:</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="1"
              value={bulkFloat}
              onChange={(e) => setBulkFloat(e.target.value)}
              aria-label="Bulk float"
              placeholder="Float"
              className="w-18 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] font-mono text-xs text-[var(--text)]"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              max="1"
              value={bulkMin}
              onChange={(e) => setBulkMin(e.target.value)}
              aria-label="Bulk min float"
              placeholder="Min"
              className="w-16 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] font-mono text-xs text-[var(--text)]"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              max="1"
              value={bulkMax}
              onChange={(e) => setBulkMax(e.target.value)}
              aria-label="Bulk max float"
              placeholder="Max"
              className="w-16 px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--border)] font-mono text-xs text-[var(--text)]"
            />
            <button
              type="button"
              onClick={applyBulkToAllActive}
              className="px-2.5 py-1 rounded bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white text-[11px] font-semibold cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {activeInputs.map((row, idx) => {
            const norm = computeNormalizedInputFloat(row);
            const invalidRange = row.maxFloat <= row.minFloat;
            return (
              <div
                key={row.id}
                className="p-2.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] grid grid-cols-12 gap-2 items-center text-xs"
              >
                <div className="col-span-2 font-mono font-bold text-[var(--text-soft)]">
                  #{idx + 1}
                </div>
                <div className="col-span-3">
                  <label className="text-[10px] text-[var(--muted)] block">Float</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    max="1"
                    value={row.floatValue}
                    onChange={(e) =>
                      updateInputRow(row.id, {
                        floatValue: Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)),
                      })
                    }
                    className="w-full px-2 py-1 rounded bg-[var(--bg)] border border-[var(--border)] font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] text-[var(--muted)] block">Min</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={row.minFloat}
                    onChange={(e) =>
                      updateInputRow(row.id, {
                        minFloat: Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)),
                      })
                    }
                    className="w-full px-2 py-1 rounded bg-[var(--bg)] border border-[var(--border)] font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] text-[var(--muted)] block">Max</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={row.maxFloat}
                    onChange={(e) =>
                      updateInputRow(row.id, {
                        maxFloat: Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)),
                      })
                    }
                    className="w-full px-2 py-1 rounded bg-[var(--bg)] border border-[var(--border)] font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="col-span-3 text-right">
                  <span className="text-[10px] text-[var(--muted)] block">Normalised</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      invalidRange ? 'text-red-400' : 'text-[var(--accent)]'
                    }`}
                  >
                    {invalidRange ? 'Err' : norm.toFixed(4)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Step 2: Candidate Collections & Outcome Probabilities */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
              2. Candidate Collections &amp; Output Ranges
            </h3>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">
              Probabilities use{' '}
              <code className="font-mono text-[var(--accent)]">
                (inputs ÷ {activeInputCount}) ÷ next-rarity skins
              </code>{' '}
              and sum across all candidate skins.
            </p>
          </div>
          <button
            type="button"
            onClick={addCandidate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Candidate Pool</span>
          </button>
        </div>

        {/* Collection Input Count Validation */}
        {!evaluation.collectionCountMatchesRequired && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Collection input counts currently sum to{' '}
              <strong>{evaluation.totalCollectionInputs}</strong> / {activeInputCount}. Adjust
              &ldquo;Inputs from Collection&rdquo; so probabilities sum to 100%.
            </span>
          </div>
        )}

        {/* Candidate Editor Cards */}
        <div className="space-y-3">
          {candidates.map((cand) => {
            const evalRow = evaluation.candidates.find((r) => r.id === cand.id);
            return (
              <div
                key={cand.id}
                className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
                  <div className="lg:col-span-2">
                    <label className="text-[11px] text-[var(--muted)] block mb-1">
                      Collection / Output Label
                    </label>
                    <input
                      type="text"
                      value={cand.collectionName}
                      onChange={(e) =>
                        updateCandidate(cand.id, { collectionName: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-[var(--muted)] block mb-1">Out Min</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={cand.outMin}
                      onChange={(e) =>
                        updateCandidate(cand.id, {
                          outMin: Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-[var(--muted)] block mb-1">Out Max</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={cand.outMax}
                      onChange={(e) =>
                        updateCandidate(cand.id, {
                          outMax: Math.max(0, Math.min(1, parseFloat(e.target.value) || 0)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-[var(--muted)] block mb-1">
                      Inputs Used
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={activeInputCount}
                      value={cand.inputsFromCollection}
                      onChange={(e) =>
                        updateCandidate(cand.id, {
                          inputsFromCollection: Math.max(
                            0,
                            Math.min(activeInputCount, parseInt(e.target.value, 10) || 0)
                          ),
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className="text-[11px] text-[var(--muted)] block mb-1">
                        Next-Rarity Skins
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={cand.nextRaritySkinsCount}
                        onChange={(e) =>
                          updateCandidate(cand.id, {
                            nextRaritySkinsCount: Math.max(
                              1,
                              parseInt(e.target.value, 10) || 1
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    {candidates.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCandidate(cand.id)}
                        aria-label="Remove candidate"
                        className="p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Output Summary Bar for this Candidate */}
                {evalRow && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border)] text-xs items-center">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                        Exact Output Float
                      </span>
                      <span className="font-mono font-extrabold text-sm text-[var(--accent)] tabular-nums">
                        {evalRow.outputFloat.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                        Wear Band
                      </span>
                      <span className="font-bold text-white">{evalRow.wearBand.name}</span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                        Odds Per Specific Skin
                      </span>
                      <span className="font-mono font-bold text-white tabular-nums">
                        {evalRow.perSkinProbabilityPct.toFixed(2)}% each
                        <span className="text-[10px] text-[var(--muted)] font-normal ml-1">
                          ({evalRow.collectionProbabilityPct.toFixed(1)}% pool)
                        </span>
                      </span>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[var(--muted)] block mb-0.5">
                        Optional Avg Output Price ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00 (user input)"
                        value={cand.optionalOutputPrice ? cand.optionalOutputPrice : ''}
                        onChange={(e) =>
                          updateCandidate(cand.id, {
                            optionalOutputPrice: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-full px-2.5 py-1 rounded bg-[var(--bg)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contract Odds Sum & Optional EV/Profit Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4">
          <div className="md:col-span-4">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Total Probability Sum
            </div>
            <div
              className={`text-xl font-extrabold font-mono tabular-nums ${
                Math.abs(evaluation.totalProbabilityPct - 100) < 0.01
                  ? 'text-emerald-400'
                  : 'text-amber-300'
              }`}
            >
              {evaluation.totalProbabilityPct.toFixed(2)}%
            </div>
          </div>

          <div className="md:col-span-4 space-y-1">
            <label className="text-[11px] font-semibold text-[var(--text)] flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Optional Total Input Cost ($)</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={optionalInputCostStr}
              onChange={(e) => setOptionalInputCostStr(e.target.value)}
              placeholder="Enter total paid (user input)"
              className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-xs font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="md:col-span-4 md:text-right">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
              User-Entered Profit / EV
            </div>
            {hasPriceData && expectedProfit !== null && roiPct !== null ? (
              <div
                className={`text-sm font-bold font-mono tabular-nums ${
                  expectedProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                EV ${evaluation.expectedOutputPrice.toFixed(2)} ·{' '}
                {expectedProfit >= 0 ? '+' : '−'}${Math.abs(expectedProfit).toFixed(2)} (
                {roiPct >= 0 ? '+' : ''}
                {roiPct.toFixed(1)}%)
              </div>
            ) : (
              <div className="text-xs text-[var(--muted)]">
                Enter input cost + output prices above to compute EV
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step 3: Target-Wear Helper */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
          <Target className="w-4 h-4 text-[var(--accent)]" />
          <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">
            3. Target-Wear Reachability Helper
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text)] block">
              Candidate Output Pool
            </label>
            <select
              value={selectedHelperCandidate?.id ?? ''}
              onChange={(e) => setHelperCandidateId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            >
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.collectionName || 'Candidate'} (Range: {c.outMin.toFixed(2)} –{' '}
                  {c.outMax.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text)] block">
              Target Wear Band
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {CS2_WEAR_BANDS.map((band) => (
                <button
                  key={band.name}
                  type="button"
                  onClick={() => setTargetWearBand(band.name)}
                  className={`px-2 py-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                    targetWearBand === band.name
                      ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white'
                      : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
                  }`}
                >
                  {band.shortCode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {targetWearHelper && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
              targetWearHelper.isReachable
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100'
                : 'bg-red-500/15 border-red-500/40 text-red-100'
            }`}
          >
            {targetWearHelper.isReachable ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="font-bold text-sm">
                {targetWearHelper.isReachable ? 'Target Wear Reachable' : 'Target Wear Impossible'}
              </div>
              <div>{targetWearHelper.reason}</div>
            </div>
          </div>
        )}

        {/* Wear Bands Reference Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-[11px]">
          {CS2_WEAR_BANDS.map((band) => (
            <div
              key={band.name}
              className="p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]"
            >
              <div className="font-bold text-[var(--text)]">{band.name}</div>
              <div className="font-mono text-[var(--muted)]">{band.rangeLabel}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
