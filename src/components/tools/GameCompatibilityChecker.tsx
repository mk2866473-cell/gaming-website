/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Gamepad2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Info
} from 'lucide-react';
import {
  COMPATIBILITY_CHIP_LABEL,
  HardwareComparisonPick,
  PartCompatibilityTier,
  computeOverallCompatibility,
  evaluateRamTier,
  evaluateStorageTier,
  mapHardwareComparisonToTier
} from '../../data/pcAndDeviceToolsData';

const COMPARISON_OPTIONS: { value: HardwareComparisonPick; label: string }[] = [
  { value: 'weaker', label: 'Weaker' },
  { value: 'same', label: 'About the same' },
  { value: 'stronger', label: 'Stronger' }
];

function getTierBadgeClasses(tier: PartCompatibilityTier): string {
  if (tier === 'below-minimum') {
    return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
  }
  if (tier === 'meets-minimum') {
    return 'bg-amber-500/15 text-amber-200 border-amber-500/40';
  }
  return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
}

function renderTierIcon(tier: PartCompatibilityTier) {
  if (tier === 'below-minimum') {
    return <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
  }
  if (tier === 'meets-minimum') {
    return <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
  }
  return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
}

export default function GameCompatibilityChecker() {
  // LEFT column: Your PC
  const [pcCpuName, setPcCpuName] = useState<string>('');
  const [cpuPick, setCpuPick] = useState<HardwareComparisonPick>('same');
  const [pcGpuName, setPcGpuName] = useState<string>('');
  const [gpuPick, setGpuPick] = useState<HardwareComparisonPick>('same');
  const [pcRamInput, setPcRamInput] = useState<string>('');
  const [pcStorageInput, setPcStorageInput] = useState<string>('');

  // RIGHT column: The game (copied from its store page)
  const [gameName, setGameName] = useState<string>('');
  const [minCpuLabel, setMinCpuLabel] = useState<string>('');
  const [recCpuLabel, setRecCpuLabel] = useState<string>('');
  const [minGpuLabel, setMinGpuLabel] = useState<string>('');
  const [recGpuLabel, setRecGpuLabel] = useState<string>('');
  const [minRamInput, setMinRamInput] = useState<string>('');
  const [recRamInput, setRecRamInput] = useState<string>('');
  const [reqStorageInput, setReqStorageInput] = useState<string>('');

  const handleReset = () => {
    setPcCpuName('');
    setCpuPick('same');
    setPcGpuName('');
    setGpuPick('same');
    setPcRamInput('');
    setPcStorageInput('');
    setGameName('');
    setMinCpuLabel('');
    setRecCpuLabel('');
    setMinGpuLabel('');
    setRecGpuLabel('');
    setMinRamInput('');
    setRecRamInput('');
    setReqStorageInput('');
  };

  const parseNonNegative = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  const parsePositive = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  const pcRamGb = parseNonNegative(pcRamInput);
  const pcStorageGb = parseNonNegative(pcStorageInput);
  const minRamGb = parsePositive(minRamInput);
  const recRamGb = parsePositive(recRamInput);
  const reqStorageGb = parsePositive(reqStorageInput);

  const cpuTier = mapHardwareComparisonToTier(cpuPick);
  const gpuTier = mapHardwareComparisonToTier(gpuPick);

  const ramTier = useMemo<PartCompatibilityTier | null>(() => {
    if (pcRamGb === null || minRamGb === null) return null;
    return evaluateRamTier(pcRamGb, minRamGb, recRamGb);
  }, [pcRamGb, minRamGb, recRamGb]);

  const storageTier = useMemo<PartCompatibilityTier | null>(() => {
    if (pcStorageGb === null || reqStorageGb === null) return null;
    return evaluateStorageTier(pcStorageGb, reqStorageGb);
  }, [pcStorageGb, reqStorageGb]);

  const overallResult = useMemo(() => {
    if (ramTier === null || storageTier === null) return null;
    return computeOverallCompatibility([cpuTier, gpuTier, ramTier, storageTier]);
  }, [cpuTier, gpuTier, ramTier, storageTier]);

  const displayGameTitle = gameName.trim() || 'Entered Game';

  return (
    <div className="space-y-6">
      {/* Header & Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Store-Page Specification Checker
            </h2>
            <p className="text-xs text-[var(--muted)]">
              100% user-entered comparison · CPU/GPU use your comparison pick, RAM &amp; storage compare in GB
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 rounded-xl bg-[var(--surface-raised)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-soft)] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear All Fields</span>
        </button>
      </div>

      {/* Two Columns: LEFT = Your PC, RIGHT = The Game */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT COLUMN: Your PC */}
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[var(--primary-light)]" />
              <span>Your PC</span>
            </h3>
            <span className="text-[11px] text-[var(--muted)]">Hardware &amp; free space</span>
          </div>

          {/* CPU */}
          <div className="space-y-2">
            <label htmlFor="pc-cpu-name" className="block text-xs font-semibold text-[var(--text-soft)]">
              Your CPU (display label)
            </label>
            <input
              id="pc-cpu-name"
              type="text"
              value={pcCpuName}
              onChange={(e) => setPcCpuName(e.target.value)}
              placeholder="Enter your processor name"
              className="field w-full text-sm"
            />
            <p className="text-[11px] text-[var(--muted)]">
              Compared with the required part, mine is:
            </p>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="CPU comparison">
              {COMPARISON_OPTIONS.map((opt) => {
                const active = cpuPick === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCpuPick(opt.value)}
                    className={`px-2 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* GPU */}
          <div className="space-y-2 pt-1 border-t border-[var(--border)]">
            <label htmlFor="pc-gpu-name" className="block text-xs font-semibold text-[var(--text-soft)]">
              Your GPU (display label)
            </label>
            <input
              id="pc-gpu-name"
              type="text"
              value={pcGpuName}
              onChange={(e) => setPcGpuName(e.target.value)}
              placeholder="Enter your graphics card name"
              className="field w-full text-sm"
            />
            <p className="text-[11px] text-[var(--muted)]">
              Compared with the required part, mine is:
            </p>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="GPU comparison">
              {COMPARISON_OPTIONS.map((opt) => {
                const active = gpuPick === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGpuPick(opt.value)}
                    className={`px-2 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-soft)] hover:border-[var(--primary)]/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RAM & Free Storage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[var(--border)]">
            <div>
              <label htmlFor="pc-ram-gb" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Your RAM (GB)
              </label>
              <input
                id="pc-ram-gb"
                type="number"
                min="0"
                step="1"
                value={pcRamInput}
                onChange={(e) => setPcRamInput(e.target.value)}
                placeholder="GB"
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pc-storage-gb" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Free Storage (GB)
              </label>
              <input
                id="pc-storage-gb"
                type="number"
                min="0"
                step="1"
                value={pcStorageInput}
                onChange={(e) => setPcStorageInput(e.target.value)}
                placeholder="GB"
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: The Game */}
        <section className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[var(--primary-light)]" />
              <span>The Game</span>
            </h3>
            <span className="text-[11px] text-[var(--muted)]">Copied from store page</span>
          </div>

          <div>
            <label htmlFor="game-name" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
              Game Name
            </label>
            <input
              id="game-name"
              type="text"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              placeholder="Type game title from its store page"
              className="field w-full text-sm"
            />
          </div>

          {/* Minimum & Recommended CPU labels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[var(--border)]">
            <div>
              <label htmlFor="min-cpu-label" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Minimum CPU (store label)
              </label>
              <input
                id="min-cpu-label"
                type="text"
                value={minCpuLabel}
                onChange={(e) => setMinCpuLabel(e.target.value)}
                placeholder="Required min CPU"
                className="field w-full text-sm"
              />
            </div>

            <div>
              <label htmlFor="rec-cpu-label" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Recommended CPU (store label)
              </label>
              <input
                id="rec-cpu-label"
                type="text"
                value={recCpuLabel}
                onChange={(e) => setRecCpuLabel(e.target.value)}
                placeholder="Recommended CPU"
                className="field w-full text-sm"
              />
            </div>
          </div>

          {/* Minimum & Recommended GPU labels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="min-gpu-label" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Minimum GPU (store label)
              </label>
              <input
                id="min-gpu-label"
                type="text"
                value={minGpuLabel}
                onChange={(e) => setMinGpuLabel(e.target.value)}
                placeholder="Required min GPU"
                className="field w-full text-sm"
              />
            </div>

            <div>
              <label htmlFor="rec-gpu-label" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Recommended GPU (store label)
              </label>
              <input
                id="rec-gpu-label"
                type="text"
                value={recGpuLabel}
                onChange={(e) => setRecGpuLabel(e.target.value)}
                placeholder="Recommended GPU"
                className="field w-full text-sm"
              />
            </div>
          </div>

          {/* Min RAM, Rec RAM, Required Storage */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-[var(--border)]">
            <div>
              <label htmlFor="min-ram-gb" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Minimum RAM (GB)
              </label>
              <input
                id="min-ram-gb"
                type="number"
                min="1"
                step="1"
                value={minRamInput}
                onChange={(e) => setMinRamInput(e.target.value)}
                placeholder="GB"
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="rec-ram-gb" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Recommended RAM (GB)
              </label>
              <input
                id="rec-ram-gb"
                type="number"
                min="1"
                step="1"
                value={recRamInput}
                onChange={(e) => setRecRamInput(e.target.value)}
                placeholder="GB"
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="req-storage-gb" className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                Required Storage (GB)
              </label>
              <input
                id="req-storage-gb"
                type="number"
                min="1"
                step="1"
                value={reqStorageInput}
                onChange={(e) => setReqStorageInput(e.target.value)}
                placeholder="GB"
                className="field w-full text-sm font-mono tabular-nums"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Overall Verdict + Per-Part Breakdown */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <span className="text-xs text-[var(--muted)] block mb-1">
              Overall Compatibility Verdict ({displayGameTitle})
            </span>
            {overallResult ? (
              <p className="text-lg sm:text-xl font-extrabold text-[var(--text)] flex items-center gap-2">
                {renderTierIcon(overallResult.tier)}
                <span>{overallResult.label}</span>
              </p>
            ) : (
              <p className="text-sm font-medium text-[var(--muted)]">
                Enter your RAM (GB), free storage (GB), minimum RAM (GB), and required storage (GB) to compute the overall verdict.
              </p>
            )}
          </div>

          {overallResult && (
            <span
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap ${getTierBadgeClasses(
                overallResult.tier
              )}`}
            >
              {renderTierIcon(overallResult.tier)}
              <span>{COMPATIBILITY_CHIP_LABEL[overallResult.tier]}</span>
            </span>
          )}
        </div>

        {/* 4 Per-Part Verdict Rows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* CPU Row */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[var(--text)] block">Processor (CPU)</span>
              <span className="text-[11px] text-[var(--muted)] block truncate">
                {pcCpuName.trim() || 'Your CPU'} · {minCpuLabel.trim() ? `Min: ${minCpuLabel.trim()}` : 'User pick'}
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-md border text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${getTierBadgeClasses(
                cpuTier
              )}`}
            >
              {renderTierIcon(cpuTier)}
              <span>{COMPATIBILITY_CHIP_LABEL[cpuTier]}</span>
            </span>
          </div>

          {/* GPU Row */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[var(--text)] block">Graphics (GPU)</span>
              <span className="text-[11px] text-[var(--muted)] block truncate">
                {pcGpuName.trim() || 'Your GPU'} · {minGpuLabel.trim() ? `Min: ${minGpuLabel.trim()}` : 'User pick'}
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-md border text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${getTierBadgeClasses(
                gpuTier
              )}`}
            >
              {renderTierIcon(gpuTier)}
              <span>{COMPATIBILITY_CHIP_LABEL[gpuTier]}</span>
            </span>
          </div>

          {/* RAM Row */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[var(--text)] block">Memory (RAM)</span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block truncate">
                {pcRamGb !== null ? `${pcRamGb} GB` : '—'} vs Min{' '}
                {minRamGb !== null ? `${minRamGb} GB` : '—'}
                {recRamGb !== null ? ` / Rec ${recRamGb} GB` : ''}
              </span>
            </div>
            {ramTier ? (
              <span
                className={`px-2.5 py-1 rounded-md border text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${getTierBadgeClasses(
                  ramTier
                )}`}
              >
                {renderTierIcon(ramTier)}
                <span>{COMPATIBILITY_CHIP_LABEL[ramTier]}</span>
              </span>
            ) : (
              <span className="text-[11px] text-[var(--muted)] shrink-0">Waiting for GB</span>
            )}
          </div>

          {/* Storage Row */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-bold text-[var(--text)] block">Free Storage</span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block truncate">
                {pcStorageGb !== null ? `${pcStorageGb} GB free` : '—'} vs Req{' '}
                {reqStorageGb !== null ? `${reqStorageGb} GB` : '—'}
              </span>
            </div>
            {storageTier ? (
              <span
                className={`px-2.5 py-1 rounded-md border text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${getTierBadgeClasses(
                  storageTier
                )}`}
              >
                {renderTierIcon(storageTier)}
                <span>{COMPATIBILITY_CHIP_LABEL[storageTier]}</span>
              </span>
            ) : (
              <span className="text-[11px] text-[var(--muted)] shrink-0">Waiting for GB</span>
            )}
          </div>
        </div>
      </div>

      {/* Plain Disclaimer Copy */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
        <p>
          This compares specs on paper — it is not a benchmark and cannot promise performance; always read the game&apos;s own store-page requirements.
        </p>
      </div>
    </div>
  );
}
