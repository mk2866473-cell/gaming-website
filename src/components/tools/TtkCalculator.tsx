/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Flame,
  Gauge,
  Info,
  RotateCcw,
  Target,
  Zap,
} from 'lucide-react';

export type FireRateUnit = 'rpm' | 'sps';

export interface TtkScenarioMetrics {
  label: string;
  effectiveDamagePerShot: number;
  shotsToKill: number;
  ttkSeconds: number;
  ttkMs: number;
  dps: number;
}

export interface TtkCalculationInput {
  damage: number;
  fireRate: number;
  fireRateUnit: FireRateUnit;
  targetHp: number;
  headshotDamage: number;
  headshotPct: number;
  falloffPct: number;
}

export interface TtkCalculationResult {
  valid: boolean;
  error?: string;
  shotsPerSecond: number;
  rpm: number;
  falloffFactor: number;
  effectiveBodyDamage: number;
  effectiveHeadshotDamage: number;
  bodyOnly: TtkScenarioMetrics;
  mixedHeadshot: TtkScenarioMetrics;
  allHeadshot: TtkScenarioMetrics;
  ttkDifferenceSeconds: number;
  ttkDifferenceMs: number;
  shotsSaved: number;
}

const HP_PRESETS = [100, 150, 200] as const;

function buildScenario(
  label: string,
  effectiveDamagePerShot: number,
  targetHp: number,
  shotsPerSecond: number
): TtkScenarioMetrics {
  const shotsToKill = Math.max(1, Math.ceil((targetHp - 1e-9) / effectiveDamagePerShot));
  const ttkSeconds = (shotsToKill - 1) / shotsPerSecond;
  const ttkMs = ttkSeconds * 1000;
  const dps = effectiveDamagePerShot * shotsPerSecond;

  return {
    label,
    effectiveDamagePerShot,
    shotsToKill,
    ttkSeconds,
    ttkMs,
    dps,
  };
}

export function calculateTtkMetrics(input: TtkCalculationInput): TtkCalculationResult {
  const emptyScenario: TtkScenarioMetrics = {
    label: '',
    effectiveDamagePerShot: 0,
    shotsToKill: 0,
    ttkSeconds: 0,
    ttkMs: 0,
    dps: 0,
  };

  const fail = (error: string): TtkCalculationResult => ({
    valid: false,
    error,
    shotsPerSecond: 0,
    rpm: 0,
    falloffFactor: 1,
    effectiveBodyDamage: 0,
    effectiveHeadshotDamage: 0,
    bodyOnly: emptyScenario,
    mixedHeadshot: emptyScenario,
    allHeadshot: emptyScenario,
    ttkDifferenceSeconds: 0,
    ttkDifferenceMs: 0,
    shotsSaved: 0,
  });

  if (!Number.isFinite(input.damage) || input.damage <= 0) {
    return fail('Damage per shot must be greater than 0.');
  }
  if (!Number.isFinite(input.fireRate) || input.fireRate <= 0) {
    return fail('Fire rate must be greater than 0.');
  }
  if (!Number.isFinite(input.targetHp) || input.targetHp <= 0) {
    return fail('Target HP must be greater than 0.');
  }
  if (!Number.isFinite(input.falloffPct) || input.falloffPct < 0 || input.falloffPct >= 100) {
    return fail('Damage falloff % must be between 0% and 99.9%.');
  }
  if (!Number.isFinite(input.headshotPct) || input.headshotPct < 0 || input.headshotPct > 100) {
    return fail('Headshot hit % must be between 0% and 100%.');
  }
  if (!Number.isFinite(input.headshotDamage) || input.headshotDamage <= 0) {
    return fail('Headshot damage must be greater than 0.');
  }

  const shotsPerSecond = input.fireRateUnit === 'rpm' ? input.fireRate / 60 : input.fireRate;
  const rpm = input.fireRateUnit === 'rpm' ? input.fireRate : input.fireRate * 60;
  const falloffFactor = 1 - input.falloffPct / 100;

  const effectiveBodyDamage = input.damage * falloffFactor;
  const effectiveHeadshotDamage = input.headshotDamage * falloffFactor;
  const hsRatio = input.headshotPct / 100;
  const mixedDamagePerShot =
    effectiveBodyDamage * (1 - hsRatio) + effectiveHeadshotDamage * hsRatio;

  const bodyOnly = buildScenario(
    'Body-Only (0% HS)',
    effectiveBodyDamage,
    input.targetHp,
    shotsPerSecond
  );
  const mixedHeadshot = buildScenario(
    `Mixed (${Math.round(input.headshotPct)}% HS)`,
    mixedDamagePerShot,
    input.targetHp,
    shotsPerSecond
  );
  const allHeadshot = buildScenario(
    'All Headshots (100% HS)',
    effectiveHeadshotDamage,
    input.targetHp,
    shotsPerSecond
  );

  const ttkDifferenceSeconds = bodyOnly.ttkSeconds - mixedHeadshot.ttkSeconds;
  const ttkDifferenceMs = bodyOnly.ttkMs - mixedHeadshot.ttkMs;
  const shotsSaved = bodyOnly.shotsToKill - mixedHeadshot.shotsToKill;

  return {
    valid: true,
    shotsPerSecond,
    rpm,
    falloffFactor,
    effectiveBodyDamage,
    effectiveHeadshotDamage,
    bodyOnly,
    mixedHeadshot,
    allHeadshot,
    ttkDifferenceSeconds,
    ttkDifferenceMs,
    shotsSaved,
  };
}

function formatDecimal(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(decimals);
}

export default function TtkCalculator() {
  const [damage, setDamage] = useState<number>(30);
  const [fireRateUnit, setFireRateUnit] = useState<FireRateUnit>('rpm');
  const [fireRate, setFireRate] = useState<number>(600);
  const [targetHp, setTargetHp] = useState<number>(150);
  const [headshotEnabled, setHeadshotEnabled] = useState<boolean>(true);
  const [headshotDamage, setHeadshotDamage] = useState<number>(48);
  const [headshotPct, setHeadshotPct] = useState<number>(25);
  const [falloffPct, setFalloffPct] = useState<number>(0);

  const effectiveHsPct = headshotEnabled ? headshotPct : 0;
  const effectiveHsDamage = headshotEnabled ? headshotDamage : damage;

  const result = useMemo(
    () =>
      calculateTtkMetrics({
        damage,
        fireRate,
        fireRateUnit,
        targetHp,
        headshotDamage: effectiveHsDamage,
        headshotPct: effectiveHsPct,
        falloffPct,
      }),
    [damage, fireRate, fireRateUnit, targetHp, effectiveHsDamage, effectiveHsPct, falloffPct]
  );

  const handleToggleFireRateUnit = (nextUnit: FireRateUnit) => {
    if (nextUnit === fireRateUnit) return;
    if (Number.isFinite(fireRate) && fireRate > 0) {
      const converted =
        nextUnit === 'sps'
          ? Number((fireRate / 60).toFixed(2))
          : Math.round(fireRate * 60);
      setFireRate(converted);
    }
    setFireRateUnit(nextUnit);
  };

  const handleReset = () => {
    setDamage(30);
    setFireRateUnit('rpm');
    setFireRate(600);
    setTargetHp(150);
    setHeadshotEnabled(true);
    setHeadshotDamage(48);
    setHeadshotPct(25);
    setFalloffPct(0);
  };

  const primaryScenario =
    headshotEnabled && headshotPct > 0 ? result.mixedHeadshot : result.bodyOnly;

  const damageInvalid = !Number.isFinite(damage) || damage <= 0;
  const fireRateInvalid = !Number.isFinite(fireRate) || fireRate <= 0;
  const targetHpInvalid = !Number.isFinite(targetHp) || targetHp <= 0;
  const falloffInvalid = !Number.isFinite(falloffPct) || falloffPct < 0 || falloffPct >= 100;
  const hsDamageInvalid = headshotEnabled && (!Number.isFinite(headshotDamage) || headshotDamage <= 0);
  const hsPctInvalid = headshotEnabled && (!Number.isFinite(headshotPct) || headshotPct < 0 || headshotPct > 100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Weapon & Target Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Crosshair className="w-5 h-5 text-[var(--primary-light)]" />
                Weapon &amp; Target Inputs
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                First shot lands at t = 0 s; TTK counts intervals between shots.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Damage per Shot */}
          <div>
            <label
              htmlFor="ttk-damage-input"
              className="block text-sm font-medium text-[var(--text-soft)] mb-1.5"
            >
              Damage per Shot (Body)
            </label>
            <input
              id="ttk-damage-input"
              type="number"
              min={0.1}
              step={1}
              value={damage}
              onChange={(e) => {
                const v = Number(e.target.value);
                setDamage(Number.isFinite(v) ? v : 0);
              }}
              className="field w-full min-h-[42px]"
            />
            {damageInvalid && (
              <p className="mt-1 text-xs text-rose-300">
                Enter a positive damage value greater than 0.
              </p>
            )}
          </div>

          {/* Fire Rate with RPM / Shots-per-Second Toggle */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="ttk-firerate-input"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Fire Rate ({fireRateUnit === 'rpm' ? 'RPM' : 'Shots / sec'})
              </label>

              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleToggleFireRateUnit('rpm')}
                  aria-pressed={fireRateUnit === 'rpm'}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    fireRateUnit === 'rpm'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  RPM
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFireRateUnit('sps')}
                  aria-pressed={fireRateUnit === 'sps'}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    fireRateUnit === 'sps'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-soft)] hover:text-[var(--text)]'
                  }`}
                >
                  Shots/sec
                </button>
              </div>
            </div>

            <input
              id="ttk-firerate-input"
              type="number"
              min={0.1}
              step={fireRateUnit === 'rpm' ? 10 : 0.1}
              value={fireRate}
              onChange={(e) => {
                const v = Number(e.target.value);
                setFireRate(Number.isFinite(v) ? v : 0);
              }}
              className="field w-full min-h-[42px]"
            />
            {fireRateInvalid ? (
              <p className="mt-1 text-xs text-rose-300">
                Enter a positive fire rate greater than 0.
              </p>
            ) : (
              <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--text-soft)] flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span>
                  <strong className="text-[var(--text)]">{formatDecimal(result.rpm, 0)} RPM</strong>{' '}
                  = <strong className="text-[var(--primary-light)]">{formatDecimal(result.shotsPerSecond, 2)} shots/s (RPS)</strong>
                </span>
                <span className="text-[11px] text-[var(--muted)]">RPS = RPM ÷ 60</span>
              </div>
            )}
          </div>

          {/* Target HP */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="ttk-hp-input"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Target HP (Presets or Custom)
              </label>
              <span className="text-xs text-[var(--muted)]">{targetHp} HP</span>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-2">
              {HP_PRESETS.map((hp) => (
                <button
                  key={hp}
                  type="button"
                  onClick={() => setTargetHp(hp)}
                  aria-pressed={targetHp === hp}
                  className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                    targetHp === hp
                      ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-[var(--primary-light)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  {hp} HP
                </button>
              ))}
            </div>

            <input
              id="ttk-hp-input"
              type="number"
              min={1}
              step={5}
              value={targetHp}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTargetHp(Number.isFinite(v) ? v : 0);
              }}
              className="field w-full min-h-[42px]"
            />
            {targetHpInvalid && (
              <p className="mt-1 text-xs text-rose-300">Target HP must be greater than 0.</p>
            )}
          </div>

          {/* Optional Damage Falloff % */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="ttk-falloff-input"
                className="text-sm font-medium text-[var(--text-soft)]"
              >
                Damage Falloff % (Optional)
              </label>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                {formatDecimal(falloffPct, 0)}% reduction
              </span>
            </div>
            <input
              id="ttk-falloff-input"
              type="number"
              min={0}
              max={99}
              step={5}
              value={falloffPct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setFalloffPct(Number.isFinite(v) ? v : 0);
              }}
              className="field w-full min-h-[42px]"
            />
            {falloffInvalid && (
              <p className="mt-1 text-xs text-rose-300">
                Falloff % must be between 0% and 99.9%.
              </p>
            )}
          </div>

          {/* Optional Headshot Section */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-[var(--text)]">
                  Headshot Scenario (Optional)
                </div>
                <div className="text-xs text-[var(--muted)]">
                  Compare pure body shots against mixed headshots.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHeadshotEnabled((prev) => !prev)}
                aria-pressed={headshotEnabled}
                className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                  headshotEnabled
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                }`}
              >
                {headshotEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {headshotEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="ttk-hs-dmg"
                    className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                  >
                    Headshot Damage
                  </label>
                  <input
                    id="ttk-hs-dmg"
                    type="number"
                    min={0.1}
                    step={1}
                    value={headshotDamage}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setHeadshotDamage(Number.isFinite(v) ? v : 0);
                    }}
                    className="field w-full min-h-[40px] text-sm"
                  />
                  {hsDamageInvalid && (
                    <p className="mt-1 text-[11px] text-rose-300">Must be &gt; 0.</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ttk-hs-pct"
                    className="block text-xs font-medium text-[var(--text-soft)] mb-1"
                  >
                    Headshot Hit % (0–100)
                  </label>
                  <input
                    id="ttk-hs-pct"
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={headshotPct}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setHeadshotPct(Number.isFinite(v) ? v : 0);
                    }}
                    className="field w-full min-h-[40px] text-sm"
                  />
                  {hsPctInvalid && (
                    <p className="mt-1 text-[11px] text-rose-300">Must be 0–100%.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Results & Comparison */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[var(--accent)]" />
              TTK, Shots to Kill &amp; DPS Results
            </h2>
            <span className="text-xs text-[var(--muted)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 rounded-md tabular-nums">
              {result.valid
                ? `${formatDecimal(result.rpm, 0)} RPM (${formatDecimal(result.shotsPerSecond, 2)}/s) · ${targetHp} HP`
                : `Target: ${targetHpInvalid ? '—' : targetHp} HP`}
            </span>
          </div>

          {!result.valid ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              {/* Top Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4">
                  <div className="text-xs text-[var(--text-soft)] flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-[var(--primary-light)]" />
                    Time to Kill (TTK)
                  </div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {formatDecimal(primaryScenario.ttkSeconds, 3)}{' '}
                    <span className="text-xs font-normal text-[var(--muted)]">s</span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {formatDecimal(primaryScenario.ttkMs, 0)} ms · {primaryScenario.label}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Shots to Kill
                  </div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {primaryScenario.shotsToKill}{' '}
                    <span className="text-xs font-normal text-[var(--muted)]">
                      shot{primaryScenario.shotsToKill === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    Effective dmg: {formatDecimal(primaryScenario.effectiveDamagePerShot, 2)} / shot
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="text-xs text-[var(--muted)] flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-300" />
                    Damage Per Second (DPS)
                  </div>
                  <div className="mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--text)] tabular-nums">
                    {formatDecimal(primaryScenario.dps, 1)}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                    {formatDecimal(primaryScenario.effectiveDamagePerShot, 1)} ×{' '}
                    {formatDecimal(result.shotsPerSecond, 2)}/s
                  </div>
                </div>
              </div>

              {/* Body-Only vs Mixed Headshot Comparison */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    Body-Only vs Mixed Headshot Comparison
                  </h3>
                  {headshotEnabled && headshotPct > 0 && (
                    <span className="text-xs font-medium text-emerald-300 tabular-nums">
                      {result.ttkDifferenceMs > 0
                        ? `Saves ${formatDecimal(result.ttkDifferenceMs, 0)} ms (${result.shotsSaved} shot${result.shotsSaved === 1 ? '' : 's'})`
                        : 'Same shots to kill'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Body-Only */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-soft)]">
                        Body-Only (0% HS)
                      </span>
                      <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                        {formatDecimal(result.bodyOnly.effectiveDamagePerShot, 2)} dmg/shot
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div>
                        <div className="text-[11px] text-[var(--muted)]">Shots</div>
                        <div className="text-lg font-bold text-[var(--text)] tabular-nums">
                          {result.bodyOnly.shotsToKill}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--muted)]">TTK</div>
                        <div className="text-lg font-bold text-[var(--text)] tabular-nums">
                          {formatDecimal(result.bodyOnly.ttkSeconds, 3)}s
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--muted)]">DPS</div>
                        <div className="text-lg font-bold text-[var(--text)] tabular-nums">
                          {formatDecimal(result.bodyOnly.dps, 1)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mixed Headshot */}
                  <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--primary-light)]">
                        {result.mixedHeadshot.label}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-soft)] tabular-nums">
                        {formatDecimal(result.mixedHeadshot.effectiveDamagePerShot, 2)} avg dmg
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div>
                        <div className="text-[11px] text-[var(--muted)]">Shots</div>
                        <div className="text-lg font-bold text-[var(--text)] tabular-nums">
                          {result.mixedHeadshot.shotsToKill}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--muted)]">TTK</div>
                        <div className="text-lg font-bold text-[var(--text)] tabular-nums">
                          {formatDecimal(result.mixedHeadshot.ttkSeconds, 3)}s
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--muted)]">DPS</div>
                        <div className="text-lg font-bold text-[var(--text)] tabular-nums">
                          {formatDecimal(result.mixedHeadshot.dps, 1)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {headshotEnabled && (
                  <div className="text-xs text-[var(--muted)] flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border)] tabular-nums">
                    <span>
                      100% Headshots reference ({formatDecimal(result.allHeadshot.effectiveDamagePerShot, 2)}{' '}
                      dmg/shot):
                    </span>
                    <span className="text-[var(--text-soft)] font-medium">
                      {result.allHeadshot.shotsToKill} shot
                      {result.allHeadshot.shotsToKill === 1 ? '' : 's'} ·{' '}
                      {formatDecimal(result.allHeadshot.ttkSeconds, 3)}s ({formatDecimal(result.allHeadshot.ttkMs, 0)}{' '}
                      ms) · {formatDecimal(result.allHeadshot.dps, 1)} DPS
                    </span>
                  </div>
                )}
              </div>

              {/* Formulas Breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 space-y-2 text-xs text-[var(--text-soft)]">
                <div className="font-semibold text-[var(--text)]">Formulas Used</div>
                <div className="font-mono text-[11px] text-[var(--muted)] space-y-1 break-words">
                  <div>
                    Fire Rate = {formatDecimal(result.rpm, 0)} RPM ÷ 60 ={' '}
                    {formatDecimal(result.shotsPerSecond, 2)} shots/s (RPS)
                  </div>
                  <div>
                    Effective Damage = {damage} × (1 − {falloffPct}%) ={' '}
                    {formatDecimal(result.effectiveBodyDamage, 2)}
                  </div>
                  <div>
                    Shots to Kill = ceil({targetHp} ÷{' '}
                    {formatDecimal(primaryScenario.effectiveDamagePerShot, 2)}) ={' '}
                    {primaryScenario.shotsToKill}
                  </div>
                  <div>
                    TTK = ({primaryScenario.shotsToKill} − 1) ÷{' '}
                    {formatDecimal(result.shotsPerSecond, 2)} shots/s ={' '}
                    {formatDecimal(primaryScenario.ttkSeconds, 3)} s (
                    {formatDecimal(primaryScenario.ttkMs, 0)} ms)
                  </div>
                  <div>
                    DPS = {formatDecimal(primaryScenario.effectiveDamagePerShot, 2)} ×{' '}
                    {formatDecimal(result.shotsPerSecond, 2)} ={' '}
                    {formatDecimal(primaryScenario.dps, 1)}
                  </div>
                </div>
              </div>

              {/* Plain-language explanation of (shots - 1) */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs text-[var(--text-soft)] flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[var(--primary-light)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[var(--text)] mb-0.5">
                    Why does TTK use (shots − 1)?
                  </div>
                  <p className="text-[var(--muted)] leading-relaxed">
                    Your first shot hits immediately at <strong className="text-[var(--text)]">t = 0.00 s</strong> when you pull the trigger, so you only wait for the fire-rate intervals between the remaining{' '}
                    <strong className="text-[var(--text)]">(shots − 1)</strong> follow-up shots (for example, 3 shots have 2 intervals between shots, and a 1-shot kill has 0.00 s TTK).
                  </p>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
