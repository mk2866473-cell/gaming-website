/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Download,
  Clock,
  ListPlus,
  Gauge,
  Trash2,
  Plus,
  Info
} from 'lucide-react';
import {
  DEFAULT_DOWNLOAD_EFFICIENCY_PCT,
  FileSizeUnit,
  MAX_DOWNLOAD_EFFICIENCY_PCT,
  MAX_DOWNLOAD_QUEUE_ITEMS,
  MIN_DOWNLOAD_EFFICIENCY_PCT,
  SizeStandard,
  SpeedUnit,
  calculateDownloadTimeFromBytes,
  calculateRequiredSpeedMbps,
  fileSizeToBytes
} from '../../data/pcAndDeviceToolsData';

type CalculatorMode = 'time' | 'queue' | 'speed';

interface QueueFileItem {
  id: string;
  label: string;
  sizeInput: string;
  unit: FileSizeUnit;
}

const SIZE_UNITS: FileSizeUnit[] = ['MB', 'GB', 'TB'];
const SPEED_UNITS: SpeedUnit[] = ['Mbps', 'Gbps', 'MB/s'];

function getDisplaySizeUnit(unit: FileSizeUnit, standard: SizeStandard): string {
  if (standard === 'si') return unit;
  if (unit === 'MB') return 'MiB';
  if (unit === 'GB') return 'GiB';
  return 'TiB';
}

export default function DownloadTimeCalculator() {
  const [mode, setMode] = useState<CalculatorMode>('time');
  const [standard, setStandard] = useState<SizeStandard>('si');
  const [efficiencyPct, setEfficiencyPct] = useState<number>(DEFAULT_DOWNLOAD_EFFICIENCY_PCT);

  // Single File & Speed-Needed shared speed/size controls
  const [fileSizeInput, setFileSizeInput] = useState<string>('80');
  const [fileUnit, setFileUnit] = useState<FileSizeUnit>('GB');
  const [speedInput, setSpeedInput] = useState<string>('100');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('Mbps');

  // Speed-Needed deadline inputs
  const [deadlineHoursInput, setDeadlineHoursInput] = useState<string>('1');
  const [deadlineMinutesInput, setDeadlineMinutesInput] = useState<string>('0');

  // Multi-file queue (up to 5 items)
  const [queueItems, setQueueItems] = useState<QueueFileItem[]>([
    { id: 'q-1', label: 'File 1', sizeInput: '80', unit: 'GB' }
  ]);
  const [newQueueLabel, setNewQueueLabel] = useState<string>('');
  const [newQueueSize, setNewQueueSize] = useState<string>('');
  const [newQueueUnit, setNewQueueUnit] = useState<FileSizeUnit>('GB');
  const [queueError, setQueueError] = useState<string | null>(null);

  const singleBytes = useMemo(() => {
    const val = Number(fileSizeInput);
    return fileSizeToBytes(val, fileUnit, standard);
  }, [fileSizeInput, fileUnit, standard]);

  const speedNum = useMemo(() => {
    const n = Number(speedInput);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [speedInput]);

  const singleResult = useMemo(
    () => calculateDownloadTimeFromBytes(singleBytes, speedNum, speedUnit, efficiencyPct),
    [singleBytes, speedNum, speedUnit, efficiencyPct]
  );

  const queueBytesTotal = useMemo(() => {
    return queueItems.reduce((sum, item) => {
      return sum + fileSizeToBytes(Number(item.sizeInput), item.unit, standard);
    }, 0);
  }, [queueItems, standard]);

  const queueResult = useMemo(
    () => calculateDownloadTimeFromBytes(queueBytesTotal, speedNum, speedUnit, efficiencyPct),
    [queueBytesTotal, speedNum, speedUnit, efficiencyPct]
  );

  const deadlineSeconds = useMemo(() => {
    const h = Number(deadlineHoursInput);
    const m = Number(deadlineMinutesInput);
    const safeH = Number.isFinite(h) && h >= 0 ? h : 0;
    const safeM = Number.isFinite(m) && m >= 0 ? m : 0;
    return safeH * 3600 + safeM * 60;
  }, [deadlineHoursInput, deadlineMinutesInput]);

  const requiredSpeedMbps = useMemo(
    () => calculateRequiredSpeedMbps(singleBytes, deadlineSeconds, efficiencyPct),
    [singleBytes, deadlineSeconds, efficiencyPct]
  );

  const handleAddQueueItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (queueItems.length >= MAX_DOWNLOAD_QUEUE_ITEMS) {
      setQueueError(`Queue limit reached (up to ${MAX_DOWNLOAD_QUEUE_ITEMS} files).`);
      return;
    }
    const val = Number(newQueueSize);
    if (!Number.isFinite(val) || val <= 0) {
      setQueueError('Enter a file size greater than 0.');
      return;
    }
    const label = newQueueLabel.trim() || `File ${queueItems.length + 1}`;
    setQueueItems((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        sizeInput: String(val),
        unit: newQueueUnit
      }
    ]);
    setNewQueueLabel('');
    setNewQueueSize('');
    setQueueError(null);
  };

  const handleRemoveQueueItem = (id: string) => {
    setQueueItems((prev) => prev.filter((item) => item.id !== id));
    setQueueError(null);
  };

  const activeTimeResult = mode === 'queue' ? queueResult : singleResult;

  return (
    <div className="space-y-6">
      {/* Header + Units Standard Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Download className="w-5 h-5 text-[var(--primary-light)]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Download Time, Queue &amp; Required Speed
            </h2>
            <p className="text-xs text-[var(--muted)]">
              SI decimal (GB) or IEC binary (GiB) units · Adjustable 50–100% sustained line efficiency
            </p>
          </div>
        </div>

        {/* SI vs IEC Units Toggle */}
        <div
          role="group"
          aria-label="Unit standard"
          className="inline-flex p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)] self-start sm:self-auto"
        >
          <button
            type="button"
            aria-pressed={standard === 'si'}
            onClick={() => setStandard('si')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              standard === 'si'
                ? 'bg-violet-600 text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            SI Decimal (GB)
          </button>
          <button
            type="button"
            aria-pressed={standard === 'iec'}
            onClick={() => setStandard('iec')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              standard === 'iec'
                ? 'bg-violet-600 text-white'
                : 'text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            IEC Binary (GiB)
          </button>
        </div>
      </div>

      {/* Three Mode Tabs */}
      <div
        role="tablist"
        aria-label="Calculator modes"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'time'}
          onClick={() => setMode('time')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'time'
              ? 'bg-violet-600 text-white'
              : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>Time Mode (Single File)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'queue'}
          onClick={() => setMode('queue')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'queue'
              ? 'bg-violet-600 text-white'
              : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
          }`}
        >
          <ListPlus className="w-4 h-4 shrink-0" />
          <span>Queue Mode (Up to 5)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'speed'}
          onClick={() => setMode('speed')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'speed'
              ? 'bg-violet-600 text-white'
              : 'text-[var(--text-soft)] hover:bg-[var(--surface)]'
          }`}
        >
          <Gauge className="w-4 h-4 shrink-0" />
          <span>Speed Needed</span>
        </button>
      </div>

      {/* Inputs Workspace */}
      <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 space-y-5">
        {mode !== 'queue' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* File Size Input */}
            <div>
              <label
                htmlFor="download-file-size"
                className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
              >
                File Size ({getDisplaySizeUnit(fileUnit, standard)})
              </label>
              <div className="flex gap-2">
                <input
                  id="download-file-size"
                  type="number"
                  min="0"
                  step="any"
                  value={fileSizeInput}
                  onChange={(e) => setFileSizeInput(e.target.value)}
                  className="field flex-1 text-base font-mono tabular-nums"
                />
                <select
                  aria-label="File size unit"
                  value={fileUnit}
                  onChange={(e) => setFileUnit(e.target.value as FileSizeUnit)}
                  className="field w-28 text-sm font-mono font-semibold cursor-pointer"
                >
                  {SIZE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {getDisplaySizeUnit(u, standard)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Connection Speed OR Deadline */}
            {mode === 'time' ? (
              <div>
                <label
                  htmlFor="download-speed-value"
                  className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
                >
                  Connection Speed
                </label>
                <div className="flex gap-2">
                  <input
                    id="download-speed-value"
                    type="number"
                    min="0"
                    step="any"
                    value={speedInput}
                    onChange={(e) => setSpeedInput(e.target.value)}
                    className="field flex-1 text-base font-mono tabular-nums"
                  />
                  <select
                    aria-label="Connection speed unit"
                    value={speedUnit}
                    onChange={(e) => setSpeedUnit(e.target.value as SpeedUnit)}
                    className="field w-28 text-sm font-mono font-semibold cursor-pointer"
                  >
                    {SPEED_UNITS.map((su) => (
                      <option key={su} value={su}>
                        {su}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <span className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5">
                  Target Deadline (Hours / Minutes)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <label htmlFor="deadline-hours" className="sr-only">
                      Deadline hours
                    </label>
                    <input
                      id="deadline-hours"
                      type="number"
                      min="0"
                      step="1"
                      value={deadlineHoursInput}
                      onChange={(e) => setDeadlineHoursInput(e.target.value)}
                      className="field w-full text-base font-mono tabular-nums pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--muted)]">
                      hrs
                    </span>
                  </div>
                  <div className="relative">
                    <label htmlFor="deadline-minutes" className="sr-only">
                      Deadline minutes
                    </label>
                    <input
                      id="deadline-minutes"
                      type="number"
                      min="0"
                      max="59"
                      step="1"
                      value={deadlineMinutesInput}
                      onChange={(e) => setDeadlineMinutesInput(e.target.value)}
                      className="field w-full text-base font-mono tabular-nums pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--muted)]">
                      min
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Queue Mode Inputs */
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
              <div>
                <label
                  htmlFor="queue-speed-value"
                  className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
                >
                  Connection Speed
                </label>
                <div className="flex gap-2">
                  <input
                    id="queue-speed-value"
                    type="number"
                    min="0"
                    step="any"
                    value={speedInput}
                    onChange={(e) => setSpeedInput(e.target.value)}
                    className="field flex-1 text-base font-mono tabular-nums"
                  />
                  <select
                    aria-label="Queue speed unit"
                    value={speedUnit}
                    onChange={(e) => setSpeedUnit(e.target.value as SpeedUnit)}
                    className="field w-28 text-sm font-mono font-semibold cursor-pointer"
                  >
                    {SPEED_UNITS.map((su) => (
                      <option key={su} value={su}>
                        {su}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <form onSubmit={handleAddQueueItem} className="grid grid-cols-12 gap-2">
                <div className="col-span-5">
                  <label htmlFor="queue-item-label" className="sr-only">
                    Queue item label
                  </label>
                  <input
                    id="queue-item-label"
                    type="text"
                    value={newQueueLabel}
                    onChange={(e) => setNewQueueLabel(e.target.value)}
                    placeholder="Label (optional)"
                    className="field w-full text-sm"
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor="queue-item-size" className="sr-only">
                    Queue item size
                  </label>
                  <input
                    id="queue-item-size"
                    type="number"
                    min="0"
                    step="any"
                    value={newQueueSize}
                    onChange={(e) => setNewQueueSize(e.target.value)}
                    placeholder="Size"
                    className="field w-full text-sm font-mono tabular-nums"
                  />
                </div>
                <div className="col-span-2">
                  <select
                    aria-label="Queue item unit"
                    value={newQueueUnit}
                    onChange={(e) => setNewQueueUnit(e.target.value as FileSizeUnit)}
                    className="field w-full text-xs font-mono font-semibold cursor-pointer"
                  >
                    {SIZE_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {getDisplaySizeUnit(u, standard)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <button
                    type="submit"
                    disabled={queueItems.length >= MAX_DOWNLOAD_QUEUE_ITEMS}
                    className="btn-primary w-full h-full min-h-[40px] text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </form>
            </div>

            {queueError && (
              <p role="alert" className="text-xs text-rose-300 font-medium">
                {queueError}
              </p>
            )}

            {/* Queue Items List */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[var(--border)] flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text)]">
                  Download Queue ({queueItems.length} / {MAX_DOWNLOAD_QUEUE_ITEMS})
                </span>
                <span className="font-mono tabular-nums text-[var(--muted)]">
                  Summed total:{' '}
                  {(queueBytesTotal / (standard === 'iec' ? 1_073_741_824 : 1_000_000_000)).toFixed(2)}{' '}
                  {getDisplaySizeUnit('GB', standard)}
                </span>
              </div>

              {queueItems.length === 0 ? (
                <p className="p-4 text-xs text-[var(--muted)] text-center">
                  Queue is empty. Add up to 5 file sizes above to sum their download time.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {queueItems.map((item) => {
                    const bytes = fileSizeToBytes(Number(item.sizeInput), item.unit, standard);
                    const sub = calculateDownloadTimeFromBytes(bytes, speedNum, speedUnit, efficiencyPct);
                    return (
                      <li
                        key={item.id}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="font-semibold text-[var(--text)] truncate">
                          {item.label}
                        </span>
                        <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                          <span className="text-[var(--muted)]">
                            {item.sizeInput} {getDisplaySizeUnit(item.unit, standard)}
                          </span>
                          <span className="text-[var(--primary-light)] font-bold">
                            {sub.formattedDuration}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveQueueItem(item.id)}
                            aria-label={`Remove ${item.label}`}
                            className="p-1 rounded-md border border-[var(--border)] text-[var(--muted)] hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Line Efficiency Slider (50-100%, default 90%) */}
        <div className="pt-3 border-t border-[var(--border)] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="efficiency-slider"
              className="text-xs font-semibold text-[var(--text-soft)]"
            >
              Sustained Line Efficiency ({MIN_DOWNLOAD_EFFICIENCY_PCT}–{MAX_DOWNLOAD_EFFICIENCY_PCT}%, default {DEFAULT_DOWNLOAD_EFFICIENCY_PCT}%)
            </label>
            <span className="text-sm font-mono font-bold tabular-nums text-[var(--primary-light)]">
              {efficiencyPct}%
            </span>
          </div>
          <input
            id="efficiency-slider"
            type="range"
            min={MIN_DOWNLOAD_EFFICIENCY_PCT}
            max={MAX_DOWNLOAD_EFFICIENCY_PCT}
            step="1"
            value={efficiencyPct}
            onChange={(e) => setEfficiencyPct(Number(e.target.value))}
            className="w-full accent-violet-500 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono tabular-nums text-[var(--muted)]">
            <span>50% (Heavy overhead)</span>
            <span>90% (Recommended default)</span>
            <span>100% (Theoretical max)</span>
          </div>
        </div>
      </div>

      {/* Output KPI Cards */}
      {mode === 'speed' ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Required Nominal Speed
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-400">
              {requiredSpeedMbps > 0 ? `${requiredSpeedMbps.toLocaleString()} Mbps` : '—'}
            </span>
            <span className="text-[11px] text-[var(--muted)] block mt-0.5 tabular-nums">
              At {efficiencyPct}% sustained efficiency
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              In Gbps
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)]">
              {requiredSpeedMbps > 0 ? `${(requiredSpeedMbps / 1000).toFixed(3)} Gbps` : '—'}
            </span>
            <span className="text-[11px] text-[var(--muted)] block mt-0.5">
              1 Gbps = 1,000 Mbps
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Required Payload Rate
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
              {requiredSpeedMbps > 0
                ? `${(((requiredSpeedMbps * (efficiencyPct / 100)) / 8)).toFixed(2)} MB/s`
                : '—'}
            </span>
            <span className="text-[11px] text-[var(--muted)] block mt-0.5">
              Actual bytes written per second
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Estimated Download Time
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-400">
              {activeTimeResult.timeSeconds > 0 ? activeTimeResult.formattedDuration : '—'}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block mt-0.5">
              {activeTimeResult.timeSeconds > 0
                ? `${activeTimeResult.timeSeconds.toLocaleString()} total seconds`
                : 'Enter valid size and speed'}
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Effective Speed (Mbps)
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text)]">
              {activeTimeResult.effectiveMbps > 0
                ? `${activeTimeResult.effectiveMbps.toLocaleString()} Mbps`
                : '—'}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block mt-0.5">
              Nominal × {efficiencyPct}% efficiency
            </span>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 text-center">
            <span className="text-xs text-[var(--muted)] block mb-1">
              Effective Speed (MB/s)
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--primary-light)]">
              {activeTimeResult.effectiveMBs > 0
                ? `${activeTimeResult.effectiveMBs.toLocaleString()} MB/s`
                : '—'}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--muted)] block mt-0.5">
              Mbps ÷ 8 bits/byte
            </span>
          </div>
        </div>
      )}

      {/* Verified Bits/Bytes & Overhead Explanations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              The ×8 Bits / Bytes Difference (100 Mbps = 12.5 MB/s)
            </span>
            <p>
              Internet speeds in Mbps are decimal megabits per second (1 Mbps = 1,000,000 bit/s), while file sizes are measured in bytes (1 byte = 8 bits). At 100% theoretical line rate, a <strong>100 Mbps</strong> connection transfers <strong>12.5 MB/s</strong> before protocol overhead—not 100 MB/s.
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-4 flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
          <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--text-soft)] block mb-1">
              Why Real Lines Sustain 90–95% (Default 90%) &amp; SI vs. IEC Units
            </span>
            <p>
              100% efficiency is a perfect-line ceiling: TCP/IPv4-over-Ethernet framing alone costs ≈ 5.1%, and guides advise 5–10% total overhead, so plans typically sustain 90–95%. Under IEC binary units, 1 GiB (1,073,741,824 B) is ≈ 7.37% larger than 1 SI GB (1,000,000,000 B).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
