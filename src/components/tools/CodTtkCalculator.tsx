/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Crosshair,
  Flame,
  Info,
  Layers,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import {
  COD_HEALTH_PRESETS,
  CodHealthPreset,
  calculateCodTtk,
} from '../../data/codTtkData';

export default function CodTtkCalculator() {
  // Mode: Single Weapon vs Compare Mode
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);

  // Target Health Configuration
  const [healthPresetId, setHealthPresetId] = useState<string>('mp-100');
  const [customHpInput, setCustomHpInput] = useState<string>('100');

  // Primary Weapon Profile (Weapon A)
  const [damageInputA, setDamageInputA] = useState<string>('35');
  const [rpmInputA, setRpmInputA] = useState<string>('750');
  const [isShotgunA, setIsShotgunA] = useState<boolean>(false);
  const [pelletsA, setPelletsA] = useState<string>('8');
  const [pelletsHitA, setPelletsHitA] = useState<string>('8');
  const [isHeadshotA, setIsHeadshotA] = useState<boolean>(false);
  const [headMultA, setHeadMultA] = useState<string>('1.40');
  const [headCountA, setHeadCountA] = useState<string>('1');
  const [isBurstA, setIsBurstA] = useState<boolean>(false);
  const [burstSizeA, setBurstSizeA] = useState<string>('3');
  const [burstDelayA, setBurstDelayA] = useState<string>('150');

  // Secondary Weapon Profile (Weapon B, for Compare Mode)
  const [damageInputB, setDamageInputB] = useState<string>('40');
  const [rpmInputB, setRpmInputB] = useState<string>('600');
  const [isShotgunB, setIsShotgunB] = useState<boolean>(false);
  const [pelletsB, setPelletsB] = useState<string>('8');
  const [pelletsHitB, setPelletsHitB] = useState<string>('8');
  const [isHeadshotB, setIsHeadshotB] = useState<boolean>(false);
  const [headMultB, setHeadMultB] = useState<string>('1.40');
  const [headCountB, setHeadCountB] = useState<string>('1');
  const [isBurstB, setIsBurstB] = useState<boolean>(false);
  const [burstSizeB, setBurstSizeB] = useState<string>('3');
  const [burstDelayB, setBurstDelayB] = useState<string>('150');

  const [copied, setCopied] = useState<boolean>(false);

  // Parse Target HP
  const targetHp = useMemo(() => {
    if (healthPresetId === 'custom') {
      const val = parseInt(customHpInput, 10);
      if (!Number.isFinite(val) || val < 1) return 100;
      return Math.min(2000, val);
    }
    const preset = COD_HEALTH_PRESETS.find((p) => p.id === healthPresetId);
    return preset ? preset.hp : 100;
  }, [healthPresetId, customHpInput]);

  const activeHealthPreset: CodHealthPreset | undefined = useMemo(() => {
    return COD_HEALTH_PRESETS.find((p) => p.id === healthPresetId);
  }, [healthPresetId]);

  // Compute Weapon A TTK
  const resultA = useMemo(() => {
    const rawDmg = parseFloat(damageInputA);
    const dmg = Number.isFinite(rawDmg) && rawDmg > 0 ? rawDmg : 35;
    const rawRpm = parseInt(rpmInputA, 10);
    const rpm = Number.isFinite(rawRpm) && rawRpm > 0 ? rawRpm : 750;

    return calculateCodTtk({
      damage: dmg,
      rpm,
      targetHp,
      isShotgunMode: isShotgunA,
      pelletsPerShot: parseInt(pelletsA, 10) || 8,
      pelletsHit: parseInt(pelletsHitA, 10) || 8,
      isHeadshotMode: isHeadshotA,
      headshotMultiplier: parseFloat(headMultA) || 1.4,
      headshotCount: parseInt(headCountA, 10) || 0,
      isBurstMode: isBurstA,
      burstSize: parseInt(burstSizeA, 10) || 3,
      burstDelayMs: parseInt(burstDelayA, 10) || 150,
    });
  }, [
    damageInputA,
    rpmInputA,
    targetHp,
    isShotgunA,
    pelletsA,
    pelletsHitA,
    isHeadshotA,
    headMultA,
    headCountA,
    isBurstA,
    burstSizeA,
    burstDelayA,
  ]);

  // Compute Weapon B TTK (when compare mode is active)
  const resultB = useMemo(() => {
    const rawDmg = parseFloat(damageInputB);
    const dmg = Number.isFinite(rawDmg) && rawDmg > 0 ? rawDmg : 40;
    const rawRpm = parseInt(rpmInputB, 10);
    const rpm = Number.isFinite(rawRpm) && rawRpm > 0 ? rawRpm : 600;

    return calculateCodTtk({
      damage: dmg,
      rpm,
      targetHp,
      isShotgunMode: isShotgunB,
      pelletsPerShot: parseInt(pelletsB, 10) || 8,
      pelletsHit: parseInt(pelletsHitB, 10) || 8,
      isHeadshotMode: isHeadshotB,
      headshotMultiplier: parseFloat(headMultB) || 1.4,
      headshotCount: parseInt(headCountB, 10) || 0,
      isBurstMode: isBurstB,
      burstSize: parseInt(burstSizeB, 10) || 3,
      burstDelayMs: parseInt(burstDelayB, 10) || 150,
    });
  }, [
    damageInputB,
    rpmInputB,
    targetHp,
    isShotgunB,
    pelletsB,
    pelletsHitB,
    isHeadshotB,
    headMultB,
    headCountB,
    isBurstB,
    burstSizeB,
    burstDelayB,
  ]);

  const handleReset = () => {
    setHealthPresetId('mp-100');
    setCustomHpInput('100');
    setDamageInputA('35');
    setRpmInputA('750');
    setIsShotgunA(false);
    setIsHeadshotA(false);
    setIsBurstA(false);
    setDamageInputB('40');
    setRpmInputB('600');
    setIsShotgunB(false);
    setIsHeadshotB(false);
    setIsBurstB(false);
    setIsCompareMode(false);
  };

  const handleCopy = async () => {
    const summaryA = resultA.isDead
      ? `${resultA.shotsToKill} shots to kill | TTK: ${Math.round(resultA.ttkMs)} ms (${resultA.ttkSec.toFixed(3)} s)`
      : `250+ shots (survived 250-shot simulation cap; ${resultA.allBodyShotsToKill}+ body shots estimated)`;
    const lines = [
      `Call of Duty TTK Summary (vs ${targetHp} HP):`,
      `Profile A: ${summaryA} @ ${resultA.effectiveDamagePerShot} dmg, ${resultA.rpm} RPM`,
    ];
    if (isCompareMode) {
      const summaryB = resultB.isDead
        ? `${resultB.shotsToKill} shots to kill | TTK: ${Math.round(resultB.ttkMs)} ms (${resultB.ttkSec.toFixed(3)} s)`
        : `250+ shots (survived 250-shot simulation cap; ${resultB.allBodyShotsToKill}+ body shots estimated)`;
      lines.push(
        `Profile B: ${summaryB} @ ${resultB.effectiveDamagePerShot} dmg, ${resultB.rpm} RPM`
      );
      if (!resultA.isDead && !resultB.isDead) {
        lines.push('Comparison: Neither profile eliminated the target within 250 shots.');
      } else if (resultA.isDead && !resultB.isDead) {
        lines.push('Comparison: Profile A eliminates within 250 shots (Profile B requires 250+).');
      } else if (!resultA.isDead && resultB.isDead) {
        lines.push('Comparison: Profile B eliminates within 250 shots (Profile A requires 250+).');
      } else {
        const diffMs = Math.round(resultA.ttkMs - resultB.ttkMs);
        if (diffMs < 0) {
          lines.push(`Comparison: Profile A is ${Math.abs(diffMs)} ms faster.`);
        } else if (diffMs > 0) {
          lines.push(`Comparison: Profile B is ${diffMs} ms faster.`);
        } else {
          lines.push('Comparison: Both profiles have identical TTK.');
        }
      }
    }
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
            <Zap className="w-4 h-4 shrink-0" />
            <span>Formula-Driven TTK Engine · (Shots − 1) × (60,000 ÷ RPM) · Zero Weapon Presets</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Call of Duty TTK &amp; Shots-to-Kill Calculator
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
                <span>Copy Summary</span>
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

      {/* Target Health Presets Section */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--accent)]" />
              <span>Target Health Pool</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Select verified Core Multiplayer (100 HP), Warzone armor plate steps (MW4 era, Dec 2026), or enter custom HP.
            </p>
          </div>
          <span className="text-sm font-bold font-mono text-[var(--accent)] bg-[var(--surface-raised)] px-2.5 py-1 rounded border border-[var(--border)]">
            Active: {targetHp} HP
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {COD_HEALTH_PRESETS.map((preset) => {
            const isSelected = healthPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setHealthPresetId(preset.id)}
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-semibold shadow-sm'
                    : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
                }`}
              >
                <div className="text-xs font-bold">{preset.shortLabel}</div>
                <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                  {preset.category === 'warzone' ? `${preset.plates} plates` : 'Multiplayer'}
                </div>
              </button>
            );
          })}

          {/* Custom HP Button */}
          <button
            type="button"
            onClick={() => setHealthPresetId('custom')}
            className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
              healthPresetId === 'custom'
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)] font-semibold shadow-sm'
                : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text-soft)] hover:text-[var(--text)]'
            }`}
          >
            <div className="text-xs font-bold">Custom HP</div>
            <div className="text-[10px] text-[var(--text-muted)] mt-0.5">User-Entered</div>
          </button>
        </div>

        {healthPresetId === 'custom' && (
          <div className="p-3 bg-[var(--surface-raised)] border border-[var(--border)] rounded-lg flex items-center gap-3">
            <span className="text-xs font-semibold text-[var(--text)] whitespace-nowrap">
              Enter Custom Target Health:
            </span>
            <input
              type="number"
              min="1"
              max="2000"
              step="5"
              value={customHpInput}
              onChange={(e) => setCustomHpInput(e.target.value)}
              className="w-32 px-3 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              placeholder="100"
            />
            <span className="text-xs text-[var(--text-muted)]">Hit Points</span>
          </div>
        )}

        {activeHealthPreset && (
          <p className="text-[11px] text-[var(--text-muted)] italic">
            {activeHealthPreset.description}
          </p>
        )}
      </div>

      {/* Compare Mode Toggle Header */}
      <div className="flex items-center justify-between px-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isCompareMode}
            onChange={(e) => setIsCompareMode(e.target.checked)}
            className="rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)] w-4 h-4 cursor-pointer"
          />
          <span className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Enable Side-by-Side Weapon Comparison (Profile A vs Profile B)</span>
          </span>
        </label>
        {isCompareMode && (
          <span className="text-[10px] font-mono text-emerald-400 font-semibold">
            2 Weapons Comparing
          </span>
        )}
      </div>

      {/* Weapon Profiles Grid */}
      <div className={`grid grid-cols-1 ${isCompareMode ? 'lg:grid-cols-2' : ''} gap-6`}>
        {/* Weapon Profile A */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-[var(--accent)]" />
              <span>{isCompareMode ? 'Weapon Profile A' : 'Weapon Stats (User-Entered)'}</span>
            </h3>
            <span className="text-[10px] text-[var(--text-muted)] font-mono">
              Type Values Directly
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                Damage Per Shot
              </label>
              <input
                type="number"
                aria-label="Damage Per Shot"
                step="0.1"
                min="0.1"
                max="500"
                value={damageInputA}
                onChange={(e) => setDamageInputA(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="e.g. 35"
              />
              <span className="text-[10px] text-[var(--text-muted)]">
                Enter damage at your intended engagement range.
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text)]">
                Rate of Fire (RPM)
              </label>
              <input
                type="number"
                aria-label="Rate of Fire RPM"
                step="5"
                min="10"
                max="2500"
                value={rpmInputA}
                onChange={(e) => setRpmInputA(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                placeholder="e.g. 750"
              />
              <span className="text-[10px] text-[var(--text-muted)]">
                Cyclic rounds per minute.
              </span>
            </div>
          </div>

          {/* Advanced Toggles: Shotgun, Headshot, Burst */}
          <div className="space-y-3 pt-2 border-t border-[var(--border)]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
              Optional Mechanics (Shotgun / Headshot / Burst)
            </span>

            {/* Shotgun Mode Toggle */}
            <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Shotgun Mode (Pellets Per Trigger Pull)
                </span>
                <input
                  type="checkbox"
                  checked={isShotgunA}
                  onChange={(e) => setIsShotgunA(e.target.checked)}
                  className="rounded border-[var(--border)] text-[var(--accent)] w-4 h-4 cursor-pointer"
                />
              </label>
              {isShotgunA && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Pellets Fired
                    </span>
                    <input
                      type="number"
                      min="1"
                      max="32"
                      value={pelletsA}
                      onChange={(e) => setPelletsA(e.target.value)}
                      className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Pellets Hit (max {resultA.pelletsPerShotApplied})
                    </span>
                    <input
                      type="number"
                      min="1"
                      max={resultA.pelletsPerShotApplied}
                      value={pelletsHitA}
                      onChange={(e) => setPelletsHitA(e.target.value)}
                      className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <p className="col-span-2 text-[10px] text-[var(--text-muted)]">
                    Total damage per shot = {resultA.damagePerShot} dmg × {resultA.pelletsHitApplied} pellets = {resultA.effectiveDamagePerShot} dmg.
                    {resultA.pelletsClamped && (
                      <span className="ml-1 text-amber-400 font-semibold">
                        (Clamped to {resultA.pelletsPerShotApplied} pellets fired.)
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Headshot Mode Toggle */}
            <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Headshot Multiplier Mode
                </span>
                <input
                  type="checkbox"
                  checked={isHeadshotA}
                  onChange={(e) => setIsHeadshotA(e.target.checked)}
                  className="rounded border-[var(--border)] text-[var(--accent)] w-4 h-4 cursor-pointer"
                />
              </label>
              {isHeadshotA && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Headshot Multiplier (1.40× example default)
                    </span>
                    <input
                      type="number"
                      step="0.05"
                      min="1.0"
                      max="3.0"
                      value={headMultA}
                      onChange={(e) => setHeadMultA(e.target.value)}
                      className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Headshots in Kill
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={headCountA}
                      onChange={(e) => setHeadCountA(e.target.value)}
                      className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <p className="col-span-2 text-[10px] text-[var(--text-muted)]">
                    All-headshot STK:{' '}
                    {resultA.allHeadshotsToKill > 250
                      ? `250+ shots (${resultA.allHeadshotsToKill} exact)`
                      : `${resultA.allHeadshotsToKill} shots (${Math.round(resultA.allHeadshotsTtkMs)} ms)`}
                    .
                    <span className="block text-[10px] text-[var(--text-muted)]/80 mt-0.5">
                      1.40× is an example default — adjust to match your weapon&apos;s current headshot multiplier.
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Burst Mode Toggle */}
            <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Burst Fire Mode
                </span>
                <input
                  type="checkbox"
                  checked={isBurstA}
                  onChange={(e) => setIsBurstA(e.target.checked)}
                  className="rounded border-[var(--border)] text-[var(--accent)] w-4 h-4 cursor-pointer"
                />
              </label>
              {isBurstA && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Rounds Per Burst
                    </span>
                    <input
                      type="number"
                      min="2"
                      max="6"
                      value={burstSizeA}
                      onChange={(e) => setBurstSizeA(e.target.value)}
                      className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Burst Delay (ms · 150 ms example default)
                    </span>
                    <input
                      type="number"
                      step="10"
                      min="10"
                      max="1000"
                      value={burstDelayA}
                      onChange={(e) => setBurstDelayA(e.target.value)}
                      className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                    />
                  </div>
                  <p className="col-span-2 text-[10px] text-[var(--text-muted)]/80">
                    150 ms is an example default — adjust to your weapon&apos;s actual delay between bursts.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Hero Results for Profile A */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)]">
                Shots to Kill (STK)
              </span>
              <div
                className={`text-3xl sm:text-4xl font-black font-mono ${
                  resultA.isDead ? 'text-[var(--text)]' : 'text-amber-300'
                }`}
              >
                {resultA.isDead ? resultA.shotsToKill : '250+'}
              </div>
              <p className="text-[10px] text-[var(--text-muted)] font-mono">
                {resultA.effectiveDamagePerShot} dmg/shot
              </p>
            </div>

            {resultA.isDead ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400">
                  Time to Kill (TTK)
                </span>
                <div className="text-3xl sm:text-4xl font-black font-mono text-emerald-300">
                  {Math.round(resultA.ttkMs)}
                  <span className="text-xs text-emerald-400 font-normal ml-1">ms</span>
                </div>
                <p className="text-[10px] font-mono text-emerald-200">
                  {resultA.ttkSec.toFixed(3)} seconds
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-400">
                  Time to Kill (TTK)
                </span>
                <div className="text-2xl sm:text-3xl font-black font-mono text-amber-300">
                  &gt;250 shots
                </div>
                <p className="text-[10px] font-mono text-amber-200">
                  Target survived cap
                </p>
              </div>
            )}
          </div>

          {!resultA.isDead && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>250+ Shot Simulation Cap Reached:</strong> Target survived 250 shots (
                {resultA.shotHistory[resultA.shotHistory.length - 1]?.hpAfter.toFixed(1)} HP remaining). Increase damage
                per shot or lower target HP.
              </span>
            </div>
          )}
        </div>

        {/* Weapon Profile B (Shown in Compare Mode) */}
        {isCompareMode && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-violet-400" />
                <span>Weapon Profile B</span>
              </h3>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                Type Values Directly
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text)]">
                  Damage Per Shot
                </label>
                <input
                  type="number"
                  aria-label="Weapon B Damage Per Shot"
                  step="0.1"
                  min="0.1"
                  max="500"
                  value={damageInputB}
                  onChange={(e) => setDamageInputB(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-violet-500"
                  placeholder="e.g. 40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text)]">
                  Rate of Fire (RPM)
                </label>
                <input
                  type="number"
                  aria-label="Weapon B Rate of Fire RPM"
                  step="5"
                  min="10"
                  max="2500"
                  value={rpmInputB}
                  onChange={(e) => setRpmInputB(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono text-[var(--text)] focus:outline-none focus:border-violet-500"
                  placeholder="e.g. 600"
                />
              </div>
            </div>

            {/* Advanced Toggles for Weapon B */}
            <div className="space-y-3 pt-2 border-t border-[var(--border)]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                Optional Mechanics (Shotgun / Headshot / Burst)
              </span>

              {/* Shotgun Mode Toggle */}
              <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Shotgun Mode (Pellets Per Trigger Pull)
                  </span>
                  <input
                    type="checkbox"
                    checked={isShotgunB}
                    onChange={(e) => setIsShotgunB(e.target.checked)}
                    className="rounded border-[var(--border)] text-violet-500 w-4 h-4 cursor-pointer"
                  />
                </label>
                {isShotgunB && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Pellets Fired
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="32"
                        value={pelletsB}
                        onChange={(e) => setPelletsB(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Pellets Hit (max {resultB.pelletsPerShotApplied})
                      </span>
                      <input
                        type="number"
                        min="1"
                        max={resultB.pelletsPerShotApplied}
                        value={pelletsHitB}
                        onChange={(e) => setPelletsHitB(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                      />
                    </div>
                    <p className="col-span-2 text-[10px] text-[var(--text-muted)]">
                      Total damage per shot = {resultB.damagePerShot} dmg × {resultB.pelletsHitApplied} pellets = {resultB.effectiveDamagePerShot} dmg.
                      {resultB.pelletsClamped && (
                        <span className="ml-1 text-amber-400 font-semibold">
                          (Clamped to {resultB.pelletsPerShotApplied} pellets fired.)
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Headshot Mode Toggle */}
              <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Headshot Multiplier Mode
                  </span>
                  <input
                    type="checkbox"
                    checked={isHeadshotB}
                    onChange={(e) => setIsHeadshotB(e.target.checked)}
                    className="rounded border-[var(--border)] text-violet-500 w-4 h-4 cursor-pointer"
                  />
                </label>
                {isHeadshotB && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Headshot Multiplier (1.40× example default)
                      </span>
                      <input
                        type="number"
                        step="0.05"
                        min="1.0"
                        max="3.0"
                        value={headMultB}
                        onChange={(e) => setHeadMultB(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Headshots in Kill
                      </span>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={headCountB}
                        onChange={(e) => setHeadCountB(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                      />
                    </div>
                    <p className="col-span-2 text-[10px] text-[var(--text-muted)]/80">
                      1.40× is an example default — adjust to match your weapon&apos;s headshot multiplier.
                    </p>
                  </div>
                )}
              </div>

              {/* Burst Mode Toggle */}
              <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Burst Fire Mode
                  </span>
                  <input
                    type="checkbox"
                    checked={isBurstB}
                    onChange={(e) => setIsBurstB(e.target.checked)}
                    className="rounded border-[var(--border)] text-violet-500 w-4 h-4 cursor-pointer"
                  />
                </label>
                {isBurstB && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Rounds Per Burst
                      </span>
                      <input
                        type="number"
                        min="2"
                        max="6"
                        value={burstSizeB}
                        onChange={(e) => setBurstSizeB(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        Burst Delay (ms · 150 ms example default)
                      </span>
                      <input
                        type="number"
                        step="10"
                        min="10"
                        max="1000"
                        value={burstDelayB}
                        onChange={(e) => setBurstDelayB(e.target.value)}
                        className="w-full px-2.5 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
                      />
                    </div>
                    <p className="col-span-2 text-[10px] text-[var(--text-muted)]/80">
                      150 ms is an example default — adjust to your weapon&apos;s delay between bursts.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Hero Results for Profile B */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-4 rounded-xl bg-[var(--surface-raised)] border border-[var(--border)] space-y-1">
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)]">
                  Shots to Kill (STK)
                </span>
                <div
                  className={`text-3xl sm:text-4xl font-black font-mono ${
                    resultB.isDead ? 'text-[var(--text)]' : 'text-amber-300'
                  }`}
                >
                  {resultB.isDead ? resultB.shotsToKill : '250+'}
                </div>
                <p className="text-[10px] text-[var(--text-muted)] font-mono">
                  {resultB.effectiveDamagePerShot} dmg/shot
                </p>
              </div>

              {resultB.isDead ? (
                <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-violet-400">
                    Time to Kill (TTK)
                  </span>
                  <div className="text-3xl sm:text-4xl font-black font-mono text-violet-300">
                    {Math.round(resultB.ttkMs)}
                    <span className="text-xs text-violet-400 font-normal ml-1">ms</span>
                  </div>
                  <p className="text-[10px] font-mono text-violet-200">
                    {resultB.ttkSec.toFixed(3)} seconds
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-amber-400">
                    Time to Kill (TTK)
                  </span>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-amber-300">
                    &gt;250 shots
                  </div>
                  <p className="text-[10px] font-mono text-amber-200">
                    Target survived cap
                  </p>
                </div>
              )}
            </div>

            {!resultB.isDead && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>250+ Shot Simulation Cap Reached:</strong> Target survived 250 shots (
                  {resultB.shotHistory[resultB.shotHistory.length - 1]?.hpAfter.toFixed(1)} HP remaining). Increase damage
                  per shot or lower target HP.
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Comparison Verdict Bar (when Compare Mode is active) */}
      {isCompareMode && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h4 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              <span>Head-to-Head Elimination Speed Verdict</span>
            </h4>
            <span className="text-xs font-mono text-[var(--text-muted)]">vs {targetHp} HP</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">
                Profile A
              </span>
              <div className="text-base font-bold font-mono text-[var(--text)]">
                {resultA.isDead
                  ? `${Math.round(resultA.ttkMs)} ms (${resultA.shotsToKill} shots)`
                  : 'N/A (250+ shots)'}
              </div>
            </div>

            <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">
                Profile B
              </span>
              <div className="text-base font-bold font-mono text-[var(--text)]">
                {resultB.isDead
                  ? `${Math.round(resultB.ttkMs)} ms (${resultB.shotsToKill} shots)`
                  : 'N/A (250+ shots)'}
              </div>
            </div>

            <div className="p-3 bg-[var(--surface-raised)] rounded-lg border border-[var(--border)] space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold">
                TTK Delta
              </span>
              <div
                className={`text-base font-bold font-mono ${
                  !resultA.isDead && !resultB.isDead
                    ? 'text-amber-400'
                    : resultA.isDead && !resultB.isDead
                    ? 'text-emerald-400'
                    : !resultA.isDead && resultB.isDead
                    ? 'text-violet-400'
                    : resultA.ttkMs < resultB.ttkMs
                    ? 'text-emerald-400'
                    : resultA.ttkMs > resultB.ttkMs
                    ? 'text-violet-400'
                    : 'text-[var(--text-soft)]'
                }`}
              >
                {!resultA.isDead && !resultB.isDead
                  ? 'Both 250+ shots (N/A)'
                  : resultA.isDead && !resultB.isDead
                  ? 'Profile A faster (B is 250+ shots)'
                  : !resultA.isDead && resultB.isDead
                  ? 'Profile B faster (A is 250+ shots)'
                  : `${Math.abs(Math.round(resultA.ttkMs - resultB.ttkMs))} ms ${
                      resultA.ttkMs < resultB.ttkMs
                        ? '(Profile A Faster)'
                        : resultA.ttkMs > resultB.ttkMs
                        ? '(Profile B Faster)'
                        : '(Tie)'
                    }`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Per-Shot Health-Remaining Breakdown Table */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent)]" />
              <span>
                Per-Shot Health Depletion Table ({isCompareMode ? 'Profile A' : 'Shot Progression'})
              </span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              First bullet lands at t = 0 ms. Cyclic delay = {resultA.cyclicDelayMs.toFixed(1)} ms between shots.
            </p>
          </div>
          {resultA.isDead ? (
            <span className="text-xs font-mono font-bold text-emerald-400">
              {resultA.shotsToKill} Shots to Eliminate
            </span>
          ) : (
            <span className="text-xs font-mono font-bold text-amber-400">
              250+ Shots Required (Not Eliminated)
            </span>
          )}
        </div>

        {!resultA.isDead && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Simulation capped at 250 shots:</strong> The target is still alive at{' '}
              {resultA.shotHistory[resultA.shotHistory.length - 1]?.hpAfter.toFixed(1)} HP after 250 shots (exact
              body-shot elimination would take {resultA.allBodyShotsToKill.toLocaleString()} shots).
            </span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)] uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-2.5 px-3">Shot #</th>
                <th className="py-2.5 px-3">Damage Dealt</th>
                <th className="py-2.5 px-3">HP Before</th>
                <th className="py-2.5 px-3">HP Remaining</th>
                <th className="py-2.5 px-3">Elapsed Time</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {resultA.shotHistory.map((step) => {
                const isFinal = step.hpAfter <= 0;
                return (
                  <tr
                    key={step.shotNumber}
                    className={`transition-colors ${
                      isFinal ? 'bg-emerald-500/10 font-medium' : 'hover:bg-[var(--surface-raised)]/30'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--text)]">
                      Shot {step.shotNumber}
                      {step.isHeadshot && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                          Headshot
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text)]">
                      {step.damageDealt.toFixed(1).replace(/\.0$/, '')} dmg
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[var(--text-muted)]">
                      {step.hpBefore.toFixed(1).replace(/\.0$/, '')} HP
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold">
                      <span className={step.hpAfter <= 0 ? 'text-emerald-400' : 'text-[var(--text)]'}>
                        {step.hpAfter.toFixed(1).replace(/\.0$/, '')} HP
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-[var(--accent)]">
                      {Math.round(step.elapsedTimeMs)} ms
                      <span className="text-[10px] text-[var(--text-muted)] font-normal ml-1">
                        ({step.elapsedTimeSec.toFixed(3)} s)
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[11px]">
                      {isFinal ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Elimination{step.overkillDamage > 0 ? ` (+${step.overkillDamage.toFixed(1)} overkill)` : ''}</span>
                        </span>
                      ) : step.isBurstDelayAfter ? (
                        <span className="text-amber-400 font-mono text-[10px]">
                          +Burst Delay
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">Active</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explanatory Policy Copy Section */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-4 text-xs text-[var(--text-soft)]">
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)] text-[var(--text)] font-semibold">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span>Damage Falloff &amp; Seasonal Rebalancing Transparency Policy (§3)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1.5">
            <span className="font-bold text-[var(--text)] block">
              1. Range-Specific Damage Input
            </span>
            <p className="text-[var(--text-muted)] leading-relaxed">
              Damage falloff is per-weapon and per-range, so you should enter the exact damage value for the distance bracket you care about (e.g. maximum point-blank damage versus at-range minimum falloff damage).
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] space-y-1.5">
            <span className="font-bold text-[var(--text)] block">
              2. Deliberate Absence of Weapon Databases
            </span>
            <p className="text-[var(--text-muted)] leading-relaxed">
              This calculator deliberately ships zero hardcoded weapon databases or predefined damage tables because Call of Duty rebalances weapon damage, barrel attachment modifiers, and fire rates every seasonal patch.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-[11px] text-[var(--text-muted)] leading-relaxed space-y-1">
          <p>
            <strong className="text-[var(--text)]">Mathematical Formulation:</strong> Shots to kill = <span className="font-mono text-[var(--text)]">ceil(Health ÷ DamagePerShot)</span>. Because the initial bullet fires at <span className="font-mono text-[var(--text)]">t = 0 ms</span>, Time-to-Kill (ms) = <span className="font-mono text-[var(--text)]">(Shots − 1) × (60,000 ÷ RPM)</span>. Burst mode adds one user-entered burst delay per completed burst boundary crossed.
          </p>
          <p className="pt-1">
            <strong className="text-[var(--text)]">Warzone Health Model (MW4 era, Dec 2026):</strong> Base player health is 150 HP. Each armor plate adds 50 HP (spawn = 2 plates / 250 HP; max = 3 plates / 300 HP).
          </p>
        </div>
      </div>
    </div>
  );
}
