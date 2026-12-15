/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Footprints,
  HeartPulse,
  Info,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Timer,
  Zap,
} from 'lucide-react';

export type StormDpsOption = 1 | 2 | 5 | 8 | 10;

export const STORM_DPS_OPTIONS: { dps: StormDpsOption; phaseHint: string }[] = [
  { dps: 1, phaseHint: 'Early circles' },
  { dps: 2, phaseHint: 'Mid circles' },
  { dps: 5, phaseHint: 'Late circles' },
  { dps: 8, phaseHint: 'Endgame tick' },
  { dps: 10, phaseHint: 'Final storm' },
];

export const FORTNITE_SPRINT_SPEED_MPS = 5.5;

export interface StormSurvivalInput {
  currentHealth: number;
  currentShield: number;
  bandages: number;
  medkits: number;
  minis: number;
  bigShields: number;
  slurpCustomHp: number;
  stormDps: number;
}

export interface StormSurvivalResult {
  valid: boolean;
  error?: string;
  errorField?: 'health' | 'shield' | 'bandages' | 'medkits' | 'minis' | 'bigShields' | 'slurp' | 'stormDps';
  currentHealthUsed: number;
  currentShieldUsed: number;
  effectiveHpNoHeal: number;
  healthAfterBandages: number;
  bandageHpGain: number;
  bandageCappedNotice?: string;
  medkitHpGain: number;
  slurpHpGain: number;
  optimalWhiteHpGain: number;
  miniShieldGain: number;
  bigShieldGain: number;
  minisUsedForCap: number;
  bigShieldsUsedForCap: number;
  optimalShieldGain: number;
  miniCappedNotice?: string;
  totalOptimalHealGain: number;
  effectiveHpWithHeals: number;
  stormDpsUsed: number;
  survivalSecondsNoHeal: number;
  survivalSecondsWithHeals: number;
  whiteHpOnlySecondsNoHeal: number;
  whiteHpOnlySecondsWithHeals: number;
  sprintDistanceNoHealM: number;
  sprintDistanceWithHealsM: number;
}

export function calculateStormSurvival(input: StormSurvivalInput): StormSurvivalResult {
  const {
    currentHealth,
    currentShield,
    bandages,
    medkits,
    minis,
    bigShields,
    slurpCustomHp,
    stormDps,
  } = input;

  const invalid = (
    error: string,
    errorField?: StormSurvivalResult['errorField']
  ): StormSurvivalResult => ({
    valid: false,
    error,
    errorField,
    currentHealthUsed: 0,
    currentShieldUsed: 0,
    effectiveHpNoHeal: 0,
    healthAfterBandages: 0,
    bandageHpGain: 0,
    medkitHpGain: 0,
    slurpHpGain: 0,
    optimalWhiteHpGain: 0,
    miniShieldGain: 0,
    bigShieldGain: 0,
    minisUsedForCap: 0,
    bigShieldsUsedForCap: 0,
    optimalShieldGain: 0,
    totalOptimalHealGain: 0,
    effectiveHpWithHeals: 0,
    stormDpsUsed: 1,
    survivalSecondsNoHeal: 0,
    survivalSecondsWithHeals: 0,
    whiteHpOnlySecondsNoHeal: 0,
    whiteHpOnlySecondsWithHeals: 0,
    sprintDistanceNoHealM: 0,
    sprintDistanceWithHealsM: 0,
  });

  if (!Number.isFinite(currentHealth) || currentHealth < 1 || currentHealth > 100) {
    return invalid('Current health must be between 1 and 100.', 'health');
  }
  if (!Number.isFinite(currentShield) || currentShield < 0 || currentShield > 100) {
    return invalid('Current shield must be between 0 and 100.', 'shield');
  }
  if (!Number.isFinite(bandages) || bandages < 0 || !Number.isInteger(bandages)) {
    return invalid('Bandages must be a non-negative whole number (0 or more).', 'bandages');
  }
  if (!Number.isFinite(medkits) || medkits < 0 || !Number.isInteger(medkits)) {
    return invalid('Medkits must be a non-negative whole number (0 or more).', 'medkits');
  }
  if (!Number.isFinite(minis) || minis < 0 || !Number.isInteger(minis)) {
    return invalid('Mini shields must be a non-negative whole number (0 or more).', 'minis');
  }
  if (!Number.isFinite(bigShields) || bigShields < 0 || !Number.isInteger(bigShields)) {
    return invalid('Big shields must be a non-negative whole number (0 or more).', 'bigShields');
  }
  if (!Number.isFinite(slurpCustomHp) || slurpCustomHp < 0) {
    return invalid('Slurp / Chug custom HP must be 0 or greater.', 'slurp');
  }
  if (!Number.isFinite(stormDps) || stormDps <= 0) {
    return invalid('Storm DPS must be greater than 0.', 'stormDps');
  }

  const effectiveHpNoHeal = currentHealth + currentShield;

  // Bandages: +15 HP each, but CANNOT take HP past 75!
  // e.g. at 40 HP with 3 bandages: 40 + 3*15 = 85 -> capped at 75 not 85!
  let healthAfterBandages = currentHealth;
  let bandageHpGain = 0;
  let bandageCappedNotice: string | undefined;

  if (bandages > 0) {
    if (currentHealth < 75) {
      const uncappedHp = currentHealth + bandages * 15;
      healthAfterBandages = Math.min(75, uncappedHp);
      bandageHpGain = healthAfterBandages - currentHealth;
      if (uncappedHp > 75) {
        bandageCappedNotice = `HP capped at 75 max (uncapped would be ${uncappedHp})`;
      }
    } else {
      bandageCappedNotice = 'Cannot use bandages above 75 HP (cap reached)';
    }
  }

  // Medkits: full heal to 100 HP (+100 HP per kit in storm survival)
  const medkitHpGain = medkits * 100;
  const slurpHpGain = slurpCustomHp;
  const optimalWhiteHpGain = bandageHpGain + medkitHpGain + slurpHpGain;

  // Mini Shields: +25 Shield each, but CANNOT take Shield past 50!
  let shieldAfterMinis = currentShield;
  let miniShieldGain = 0;
  let minisUsedForCap = 0;
  let miniCappedNotice: string | undefined;

  if (minis > 0) {
    if (currentShield < 50) {
      const uncappedShield = currentShield + minis * 25;
      shieldAfterMinis = Math.min(50, uncappedShield);
      miniShieldGain = shieldAfterMinis - currentShield;
      minisUsedForCap = Math.min(minis, Math.ceil((50 - currentShield) / 25));
      if (uncappedShield > 50) {
        miniCappedNotice = `Shield capped at 50 max (uncapped would be ${uncappedShield})`;
      }
    } else {
      miniCappedNotice = 'Cannot use minis at 50+ Shield (cap reached)';
    }
  }

  // Big Shields: +50 Shield each, up to 100 max Shield
  let shieldAfterBigs = shieldAfterMinis;
  let bigShieldGain = 0;
  let bigShieldsUsedForCap = 0;

  if (bigShields > 0 && shieldAfterMinis < 100) {
    shieldAfterBigs = Math.min(100, shieldAfterMinis + bigShields * 50);
    bigShieldGain = shieldAfterBigs - shieldAfterMinis;
    bigShieldsUsedForCap = Math.min(bigShields, Math.ceil((100 - shieldAfterMinis) / 50));
  }

  const optimalShieldGain = miniShieldGain + bigShieldGain;
  const totalOptimalHealGain = optimalWhiteHpGain + optimalShieldGain;
  const effectiveHpWithHeals = effectiveHpNoHeal + totalOptimalHealGain;

  const survivalSecondsNoHeal = effectiveHpNoHeal / stormDps;
  const survivalSecondsWithHeals = effectiveHpWithHeals / stormDps;
  const whiteHpOnlySecondsNoHeal = currentHealth / stormDps;
  const whiteHpOnlySecondsWithHeals = (currentHealth + optimalWhiteHpGain) / stormDps;

  const sprintDistanceNoHealM = survivalSecondsNoHeal * FORTNITE_SPRINT_SPEED_MPS;
  const sprintDistanceWithHealsM = survivalSecondsWithHeals * FORTNITE_SPRINT_SPEED_MPS;

  return {
    valid: true,
    currentHealthUsed: currentHealth,
    currentShieldUsed: currentShield,
    effectiveHpNoHeal,
    healthAfterBandages,
    bandageHpGain,
    bandageCappedNotice,
    medkitHpGain,
    slurpHpGain,
    optimalWhiteHpGain,
    miniShieldGain,
    bigShieldGain,
    minisUsedForCap,
    bigShieldsUsedForCap,
    optimalShieldGain,
    miniCappedNotice,
    totalOptimalHealGain,
    effectiveHpWithHeals,
    stormDpsUsed: stormDps,
    survivalSecondsNoHeal,
    survivalSecondsWithHeals,
    whiteHpOnlySecondsNoHeal,
    whiteHpOnlySecondsWithHeals,
    sprintDistanceNoHealM,
    sprintDistanceWithHealsM,
  };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = seconds - mins * 60;
  if (mins === 0) {
    return `${secs.toFixed(1)}s`;
  }
  return `${mins}m ${secs.toFixed(1).padStart(4, '0')}s`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function parseNum(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') return Number.NaN;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : Number.NaN;
}

export default function FortniteStormTimer() {
  const [healthText, setHealthText] = useState<string>('100');
  const [shieldText, setShieldText] = useState<string>('50');
  const [bandagesText, setBandagesText] = useState<string>('0');
  const [medkitsText, setMedkitsText] = useState<string>('0');
  const [minisText, setMinisText] = useState<string>('0');
  const [bigShieldsText, setBigShieldsText] = useState<string>('0');
  const [slurpText, setSlurpText] = useState<string>('0');
  const [stormDps, setStormDps] = useState<StormDpsOption>(5);

  // Live Countdown Timer state backed by real timestamps (Date.now())
  const [timerInitialText, setTimerInitialText] = useState<string>('30');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(30);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerExpiredAlert, setTimerExpiredAlert] = useState<boolean>(false);
  const endTimeRef = useRef<number | null>(null);

  const result = useMemo(
    () =>
      calculateStormSurvival({
        currentHealth: parseNum(healthText),
        currentShield: parseNum(shieldText),
        bandages: parseNum(bandagesText),
        medkits: parseNum(medkitsText),
        minis: parseNum(minisText),
        bigShields: parseNum(bigShieldsText),
        slurpCustomHp: parseNum(slurpText),
        stormDps,
      }),
    [healthText, shieldText, bandagesText, medkitsText, minisText, bigShieldsText, slurpText, stormDps]
  );

  const parsedTimerInitial = Math.max(1, Math.min(3600, Math.round(parseNum(timerInitialText) || 30)));

  // Real-timestamp based timer interval: immune to browser tab throttling / drift
  useEffect(() => {
    if (!timerRunning) return;

    const tick = () => {
      if (!endTimeRef.current) return;
      const now = Date.now();
      const diffMs = endTimeRef.current - now;
      const leftSecs = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(leftSecs);

      if (diffMs <= 0) {
        setTimerRunning(false);
        setTimerExpiredAlert(true);
        endTimeRef.current = null;
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 100);
    return () => window.clearInterval(intervalId);
  }, [timerRunning]);

  const handleTimerStartPause = () => {
    if (timerRunning) {
      // Pause: lock remaining seconds based on exact real elapsed time
      setTimerRunning(false);
      if (endTimeRef.current !== null) {
        const leftSecs = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
        setRemainingSeconds(leftSecs);
        endTimeRef.current = null;
      }
      return;
    }

    // Start / Resume: set target end timestamp based on current remaining seconds
    const baseSeconds = remainingSeconds <= 0 ? parsedTimerInitial : remainingSeconds;
    endTimeRef.current = Date.now() + baseSeconds * 1000;
    setRemainingSeconds(baseSeconds);
    setTimerExpiredAlert(false);
    setTimerRunning(true);
  };

  const handleTimerReset = () => {
    endTimeRef.current = null;
    setTimerRunning(false);
    setTimerExpiredAlert(false);
    setRemainingSeconds(parsedTimerInitial);
  };

  const loadSecondsIntoTimer = (secs: number) => {
    endTimeRef.current = null;
    const rounded = Math.max(1, Math.min(3600, Math.round(secs)));
    setTimerRunning(false);
    setTimerExpiredAlert(false);
    setTimerInitialText(String(rounded));
    setRemainingSeconds(rounded);
  };

  const handleResetAll = () => {
    setHealthText('100');
    setShieldText('50');
    setBandagesText('0');
    setMedkitsText('0');
    setMinisText('0');
    setBigShieldsText('0');
    setSlurpText('0');
    setStormDps(5);
    endTimeRef.current = null;
    setTimerRunning(false);
    setTimerExpiredAlert(false);
    setTimerInitialText('30');
    setRemainingSeconds(30);
  };

  const timerProgressPct =
    parsedTimerInitial > 0
      ? Math.min(100, Math.max(0, (remainingSeconds / parsedTimerInitial) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: HP, Heals & Storm DPS Inputs */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-[var(--accent)]" />
                HP, Heals &amp; Storm Phase
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Heal caps enforced: Bandages cap at 75 HP, Minis cap at 50 Shield.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs font-medium text-[var(--text-soft)] hover:text-[var(--text)] hover:border-[var(--primary)]/50 transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Current Health & Shield */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fn-storm-hp"
                className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
              >
                Current Health (1–100)
              </label>
              <input
                id="fn-storm-hp"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={healthText}
                onChange={(e) => setHealthText(e.target.value)}
                aria-invalid={!result.valid && result.errorField === 'health'}
                className={`field w-full min-h-[44px] font-mono tabular-nums ${
                  !result.valid && result.errorField === 'health' ? 'border-rose-500/70' : ''
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="fn-storm-shield"
                className="block text-xs font-semibold text-[var(--text-soft)] mb-1.5"
              >
                Current Shield (0–100)
              </label>
              <input
                id="fn-storm-shield"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                value={shieldText}
                onChange={(e) => setShieldText(e.target.value)}
                aria-invalid={!result.valid && result.errorField === 'shield'}
                className={`field w-full min-h-[44px] font-mono tabular-nums ${
                  !result.valid && result.errorField === 'shield' ? 'border-rose-500/70' : ''
                }`}
              />
            </div>
          </div>

          {/* Storm DPS Selector */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-sm font-medium text-[var(--text-soft)]">
                Storm DPS (Damage / Second)
              </span>
              <span className="text-xs font-mono font-semibold text-rose-300 tabular-nums">
                {stormDps} DMG/s
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Storm DPS">
              {STORM_DPS_OPTIONS.map((opt) => (
                <button
                  key={opt.dps}
                  type="button"
                  onClick={() => setStormDps(opt.dps)}
                  aria-pressed={stormDps === opt.dps}
                  className={`rounded-xl border py-2 px-1 text-center transition-colors min-h-[44px] ${
                    stormDps === opt.dps
                      ? 'border-rose-400 bg-rose-500/20 text-[var(--text)] font-bold'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)] hover:border-rose-400/40'
                  }`}
                >
                  <div className="text-xs font-mono tabular-nums">{opt.dps}</div>
                  <div className="text-[10px] text-[var(--muted)] leading-tight hidden sm:block">
                    DPS
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Storm damage rises each phase and values change by season/mode.
            </p>
          </div>

          {/* Healing Items Carried (With Enforced Caps) */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-sm font-semibold text-[var(--text)]">
                Healing Items Carried
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                Caps: Bandages ≤ 75 HP, Minis ≤ 50 Shield
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="fn-storm-bandages"
                  className="block text-xs text-[var(--text-soft)] mb-1"
                >
                  Bandages (+15 HP, cap 75)
                </label>
                <input
                  id="fn-storm-bandages"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={bandagesText}
                  onChange={(e) => setBandagesText(e.target.value)}
                  aria-invalid={!result.valid && result.errorField === 'bandages'}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !result.valid && result.errorField === 'bandages' ? 'border-rose-500/70' : ''
                  }`}
                />
                {result.valid && result.bandageCappedNotice && (
                  <p className="text-[10px] text-amber-300 mt-1">
                    {result.bandageCappedNotice}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="fn-storm-medkits"
                  className="block text-xs text-[var(--text-soft)] mb-1"
                >
                  Medkits (Full 100 HP heal)
                </label>
                <input
                  id="fn-storm-medkits"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={medkitsText}
                  onChange={(e) => setMedkitsText(e.target.value)}
                  aria-invalid={!result.valid && result.errorField === 'medkits'}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !result.valid && result.errorField === 'medkits' ? 'border-rose-500/70' : ''
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="fn-storm-minis"
                  className="block text-xs text-[var(--text-soft)] mb-1"
                >
                  Mini Shields (+25, cap 50)
                </label>
                <input
                  id="fn-storm-minis"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={minisText}
                  onChange={(e) => setMinisText(e.target.value)}
                  aria-invalid={!result.valid && result.errorField === 'minis'}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !result.valid && result.errorField === 'minis' ? 'border-rose-500/70' : ''
                  }`}
                />
                {result.valid && result.miniCappedNotice && (
                  <p className="text-[10px] text-amber-300 mt-1">
                    {result.miniCappedNotice}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="fn-storm-bigs"
                  className="block text-xs text-[var(--text-soft)] mb-1"
                >
                  Big Shields (+50, cap 100)
                </label>
                <input
                  id="fn-storm-bigs"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={bigShieldsText}
                  onChange={(e) => setBigShieldsText(e.target.value)}
                  aria-invalid={!result.valid && result.errorField === 'bigShields'}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !result.valid && result.errorField === 'bigShields' ? 'border-rose-500/70' : ''
                  }`}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="fn-storm-slurp"
                  className="block text-xs text-[var(--text-soft)] mb-1"
                >
                  Slurp / Chug / Custom Healing (Total Bonus HP)
                </label>
                <input
                  id="fn-storm-slurp"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={10}
                  value={slurpText}
                  onChange={(e) => setSlurpText(e.target.value)}
                  aria-invalid={!result.valid && result.errorField === 'slurp'}
                  className={`field w-full min-h-[44px] font-mono tabular-nums text-sm ${
                    !result.valid && result.errorField === 'slurp' ? 'border-rose-500/70' : ''
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Quick Presets for Rapid Testing */}
          <div>
            <span className="block text-xs font-medium text-[var(--muted)] mb-2">
              Quick Test Scenarios
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setHealthText('100');
                  setShieldText('50');
                  setBandagesText('0');
                  setMedkitsText('0');
                  setMinisText('0');
                  setBigShieldsText('0');
                  setSlurpText('0');
                  setStormDps(5);
                  loadSecondsIntoTimer(30);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-left text-xs text-[var(--text-soft)] hover:border-[var(--primary)]/50 transition-colors"
              >
                <div className="font-semibold text-[var(--text)]">100 HP + 50 Shield</div>
                <div className="text-[11px] text-[var(--muted)]">5 DPS → 30s survival</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHealthText('40');
                  setShieldText('0');
                  setBandagesText('3');
                  setMedkitsText('0');
                  setMinisText('0');
                  setBigShieldsText('0');
                  setSlurpText('0');
                  setStormDps(5);
                  loadSecondsIntoTimer(15);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-left text-xs text-[var(--text-soft)] hover:border-[var(--primary)]/50 transition-colors"
              >
                <div className="font-semibold text-[var(--text)]">40 HP + 3 Bandages</div>
                <div className="text-[11px] text-[var(--muted)]">Cap at 75 HP (not 85)</div>
              </button>
            </div>
          </div>

          {!result.valid && result.error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          )}
        </section>

        {/* Right: Survival Estimates + Live Countdown Timer */}
        <section className="lg:col-span-7 space-y-5">
          {/* Survival Results Card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                <Activity className="w-5 h-5 text-[var(--primary-light)]" />
                Storm Survival Estimate
              </h2>
              <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                Effective HP ÷ {stormDps} DPS
              </span>
            </div>

            {!result.valid ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
              >
                {result.error}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Without Healing */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--muted)]">
                        Without Healing
                      </span>
                      <button
                        type="button"
                        onClick={() => loadSecondsIntoTimer(result.survivalSecondsNoHeal)}
                        className="text-[11px] font-medium text-[var(--primary-light)] hover:underline"
                      >
                        Load into timer
                      </button>
                    </div>
                    <div
                      data-testid="fn-survival-no-heal"
                      className="text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                    >
                      {formatDuration(result.survivalSecondsNoHeal)}
                    </div>
                    <div className="text-xs text-[var(--text-soft)] flex items-center gap-1.5 tabular-nums">
                      <Footprints className="w-3.5 h-3.5 text-[var(--muted)] shrink-0" />
                      <span>
                        ~{Math.round(result.sprintDistanceNoHealM).toLocaleString('en-US')} m sprint
                        cover (approx. ~{FORTNITE_SPRINT_SPEED_MPS} m/s)
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] tabular-nums">
                      {result.effectiveHpNoHeal} effective HP ({result.currentHealthUsed} HP +{' '}
                      {result.currentShieldUsed} Shield)
                    </div>
                  </div>

                  {/* With Optimal Heals */}
                  <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text-soft)]">
                        Using All Heals Optimally
                      </span>
                      <button
                        type="button"
                        onClick={() => loadSecondsIntoTimer(result.survivalSecondsWithHeals)}
                        className="text-[11px] font-medium text-[var(--primary-light)] hover:underline"
                      >
                        Load into timer
                      </button>
                    </div>
                    <div
                      data-testid="fn-survival-with-heals"
                      className="text-2xl sm:text-3xl font-bold font-mono text-[var(--text)] tabular-nums"
                    >
                      {formatDuration(result.survivalSecondsWithHeals)}
                    </div>
                    <div className="text-xs text-[var(--text-soft)] flex items-center gap-1.5 tabular-nums">
                      <Footprints className="w-3.5 h-3.5 text-[var(--primary-light)] shrink-0" />
                      <span>
                        ~{Math.round(result.sprintDistanceWithHealsM).toLocaleString('en-US')} m
                        sprint cover (approx. ~{FORTNITE_SPRINT_SPEED_MPS} m/s)
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--muted)] tabular-nums">
                      {result.effectiveHpWithHeals} total effective HP (+{result.totalOptimalHealGain}{' '}
                      from heals)
                    </div>
                  </div>
                </div>

                {/* Optimal Heal Breakdown (Displaying Enforced Caps) */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5 text-xs">
                  <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Enforced Heal Caps Breakdown
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--text-soft)] tabular-nums">
                    <div className="space-y-1">
                      <div>
                        Bandages:{' '}
                        <strong className="text-[var(--text)]">+{result.bandageHpGain} HP</strong>{' '}
                        (reaches {result.healthAfterBandages} HP max, capped at 75)
                      </div>
                      <div>
                        Medkits / Slurp:{' '}
                        <strong className="text-[var(--text)]">
                          +{result.medkitHpGain + result.slurpHpGain} HP
                        </strong>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div>
                        Minis (cap 50):{' '}
                        <strong className="text-[var(--text)]">
                          +{result.miniShieldGain} Shield
                        </strong>{' '}
                        ({result.minisUsedForCap} used)
                      </div>
                      <div>
                        Big Shields (cap 100):{' '}
                        <strong className="text-[var(--text)]">
                          +{result.bigShieldGain} Shield
                        </strong>{' '}
                        ({result.bigShieldsUsedForCap} used)
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5 pt-1 border-t border-[var(--border)]">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Standard BR storm damage ticks directly against white HP. White-HP survival:{' '}
                      <strong>{formatDuration(result.whiteHpOnlySecondsNoHeal)}</strong> without heals,{' '}
                      <strong>{formatDuration(result.whiteHpOnlySecondsWithHeals)}</strong> with white HP heals.
                    </span>
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Live Countdown Timer Mode (Real Timestamps, Audible-free visual alert at 0) */}
          <div
            className={`rounded-2xl border p-4 sm:p-6 space-y-4 transition-colors ${
              timerExpiredAlert
                ? 'border-rose-500 bg-rose-500/15 animate-pulse'
                : 'border-[var(--border)] bg-[var(--surface)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
                  <Timer className="w-5 h-5 text-[var(--accent)]" />
                  Live Countdown Timer (Real Timestamps)
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Drift-free real timestamps (`Date.now()`). Visual-only alert at 00:00.
                </p>
              </div>
              <span
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  timerExpiredAlert
                    ? 'border-rose-400 bg-rose-500/30 text-rose-100'
                    : timerRunning
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-soft)]'
                }`}
              >
                {timerExpiredAlert ? 'Time Up (00:00)' : timerRunning ? 'Running' : 'Paused / Ready'}
              </span>
            </div>

            {timerExpiredAlert && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400 bg-rose-500/25 px-4 py-3 text-sm font-semibold text-rose-100 flex items-center gap-2"
              >
                <AlertTriangle className="w-5 h-5 shrink-0 text-rose-200" />
                <span>00:00 Reached — Storm survival timer expired!</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div
                  data-testid="fn-live-clock"
                  className={`text-4xl sm:text-5xl font-bold font-mono tabular-nums ${
                    timerExpiredAlert ? 'text-rose-200' : 'text-[var(--text)]'
                  }`}
                >
                  {formatClock(remainingSeconds)}
                </div>
                <div className="text-xs text-[var(--muted)] tabular-nums mt-1">
                  {remainingSeconds}s remaining of {parsedTimerInitial}s
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="w-28">
                  <label htmlFor="fn-timer-seconds" className="sr-only">
                    Countdown seconds
                  </label>
                  <input
                    id="fn-timer-seconds"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={3600}
                    value={timerInitialText}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setTimerInitialText(raw);
                      const parsed = parseNum(raw);
                      if (!timerRunning && Number.isFinite(parsed) && parsed > 0) {
                        endTimeRef.current = null;
                        setTimerExpiredAlert(false);
                        setRemainingSeconds(Math.min(3600, Math.round(parsed)));
                      }
                    }}
                    className="field w-full min-h-[44px] font-mono tabular-nums text-sm"
                    placeholder="Sec"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleTimerStartPause}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity min-h-[44px]"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {timerRunning ? 'Pause' : remainingSeconds === 0 ? 'Restart' : 'Start'}
                </button>

                <button
                  type="button"
                  onClick={handleTimerReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-soft)] hover:text-[var(--text)] transition-colors min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>

            <div
              role="progressbar"
              aria-label="Storm countdown remaining"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(timerProgressPct)}
              className="w-full h-2.5 rounded-full overflow-hidden border border-[var(--border)] bg-[var(--bg)]"
            >
              <svg
                className="block w-full h-full"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect
                  x="0"
                  y="0"
                  width={timerProgressPct}
                  height="10"
                  className={
                    timerExpiredAlert
                      ? 'fill-rose-500 transition-all duration-300'
                      : 'fill-[var(--primary)] transition-all duration-300'
                  }
                />
              </svg>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
