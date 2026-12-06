/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Crosshair,
  Info,
  RotateCcw,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import {
  CS2_ARMOR_OPTIONS,
  CS2_HITBOX_OPTIONS,
  Cs2ArmorState,
  Cs2DamageInput,
  Cs2DamageResult,
  Cs2Hitbox,
  calculateCs2Damage,
} from '../../data/cs2DamageAndTradeUpData';

interface DamageSetupFormState {
  baseDamage: string;
  armorPenPct: string;
  headMultiplier: string;
  hitbox: Cs2Hitbox;
  armorState: Cs2ArmorState;
}

const DEFAULT_SETUP_A: DamageSetupFormState = {
  baseDamage: '36',
  armorPenPct: '77.5',
  headMultiplier: '4',
  hitbox: 'chest',
  armorState: 'kevlar',
};

const DEFAULT_SETUP_B: DamageSetupFormState = {
  baseDamage: '36',
  armorPenPct: '77.5',
  headMultiplier: '4',
  hitbox: 'head',
  armorState: 'kevlar_helmet',
};

function parseSetup(s: DamageSetupFormState): Cs2DamageInput {
  const baseDamage = parseFloat(s.baseDamage);
  const armorPenPct = parseFloat(s.armorPenPct);
  const headMultiplier = parseFloat(s.headMultiplier);
  return {
    baseDamage: Number.isFinite(baseDamage) && baseDamage >= 0 ? baseDamage : 0,
    armorPenPct: Number.isFinite(armorPenPct) && armorPenPct >= 0 ? armorPenPct : 0,
    headMultiplier: Number.isFinite(headMultiplier) && headMultiplier >= 0 ? headMultiplier : 4,
    hitbox: s.hitbox,
    armorState: s.armorState,
  };
}

interface SetupEditorProps {
  title: string;
  state: DamageSetupFormState;
  result: Cs2DamageResult;
  onChange: (next: DamageSetupFormState) => void;
}

function DamageSetupPanel({ title, state, result, onChange }: SetupEditorProps) {
  const update = <K extends keyof DamageSetupFormState>(key: K, val: DamageSetupFormState[K]) => {
    onChange({ ...state, [key]: val });
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
        <h3 className="text-sm font-bold text-[var(--text)] uppercase tracking-wider">{title}</h3>
        <span className="text-[11px] font-mono text-[var(--muted)]">
          User-Entered Stats Only
        </span>
      </div>

      {/* Numeric User Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text)] block">
            Base Damage (At Range)
          </label>
          <input
            type="number"
            min="0"
            max="1000"
            step="0.5"
            value={state.baseDamage}
            onChange={(e) => update('baseDamage', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text)] block">
            Armor Penetration (%)
          </label>
          <input
            type="number"
            min="0"
            max="200"
            step="0.5"
            value={state.armorPenPct}
            onChange={(e) => update('armorPenPct', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[var(--text)] block">
            Head Multiplier (default 4)
          </label>
          <input
            type="number"
            min="0"
            max="20"
            step="0.1"
            value={state.headMultiplier}
            onChange={(e) => update('headMultiplier', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] text-sm font-bold font-mono tabular-nums text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Hitbox Selector */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
          <Crosshair className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Target Hitbox</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CS2_HITBOX_OPTIONS.map((hb) => (
            <button
              key={hb.id}
              type="button"
              onClick={() => update('hitbox', hb.id)}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                state.hitbox === hb.id
                  ? 'bg-[var(--primary)]/20 border-[var(--primary-light)] text-white'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">{hb.label}</div>
              <div className="text-[10px] font-mono text-[var(--accent)] mt-0.5">
                {hb.id === 'head'
                  ? `×${parseFloat(state.headMultiplier) || 4}`
                  : hb.multiplierText}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Armor Selector */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-[var(--primary-light)]" />
          <span>Target Armor State</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {CS2_ARMOR_OPTIONS.map((ar) => (
            <button
              key={ar.id}
              type="button"
              onClick={() => update('armorState', ar.id)}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                state.armorState === ar.id
                  ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-white'
                  : 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-soft)] hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">{ar.label}</div>
              <div className="text-[10px] text-[var(--muted)] mt-0.5 leading-snug">
                {ar.coverageNote}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border)]">
        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Per-Shot Damage
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-[var(--accent)]">
            {result.perShotDamage}
          </div>
          <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">
            floor({result.rawDamage.toFixed(2)})
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Shots to Kill (100 HP)
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-white">
            {result.shotsToKill !== null ? result.shotsToKill : '—'}
          </div>
          <div className="text-[10px] font-mono text-[var(--muted)] mt-0.5">
            ceil(100 ÷ {result.perShotDamage || 0})
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Armor Applied?
          </div>
          <div className="text-sm font-bold text-[var(--text)] mt-1">
            {result.isArmorCovered ? `Yes (×${result.armorFactor.toFixed(3)})` : 'No (×1.000)'}
          </div>
          <div className="text-[10px] text-[var(--muted)] mt-0.5">
            {state.hitbox === 'legs'
              ? 'Legs never armored'
              : state.hitbox === 'head' && state.armorState === 'kevlar'
                ? 'Kevlar only ignores head'
                : result.isArmorCovered
                  ? 'Full % applied once'
                  : 'Unarmored target'}
          </div>
        </div>
      </div>

      {/* Per-Shot HP Remaining Table */}
      {result.shotLog.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]">
            Per-Shot HP Remaining (100 HP Target)
          </div>
          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--bg)] text-[var(--muted)] uppercase text-[10px] font-mono">
                <tr>
                  <th className="px-3 py-2">Shot #</th>
                  <th className="px-3 py-2">HP Before</th>
                  <th className="px-3 py-2">Damage</th>
                  <th className="px-3 py-2 text-right">HP Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-[var(--surface-raised)] font-mono tabular-nums">
                {result.shotLog.map((row) => (
                  <tr key={row.shotNumber}>
                    <td className="px-3 py-2 font-bold text-[var(--text)]">
                      Shot {row.shotNumber}
                    </td>
                    <td className="px-3 py-2 text-[var(--text-soft)]">{row.hpBefore} HP</td>
                    <td className="px-3 py-2 text-[var(--accent)]">−{row.damageDealt}</td>
                    <td
                      className={`px-3 py-2 text-right font-bold ${
                        row.hpAfter === 0 ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {row.hpAfter} HP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Cs2DamageCalculator() {
  const [setupA, setSetupA] = useState<DamageSetupFormState>({ ...DEFAULT_SETUP_A });
  const [setupB, setSetupB] = useState<DamageSetupFormState>({ ...DEFAULT_SETUP_B });
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const resultA = useMemo(() => calculateCs2Damage(parseSetup(setupA)), [setupA]);
  const resultB = useMemo(() => calculateCs2Damage(parseSetup(setupB)), [setupB]);

  const handleReset = () => {
    setSetupA({ ...DEFAULT_SETUP_A });
    setSetupB({ ...DEFAULT_SETUP_B });
  };

  const handleCopy = async () => {
    const lines = [
      `CS2 Damage Model (${setupA.baseDamage} base · ${setupA.armorPenPct}% pen · ${setupA.hitbox} vs ${setupA.armorState}):`,
      `Per-shot damage: ${resultA.perShotDamage} · Shots to kill (100 HP): ${resultA.shotsToKill ?? '—'}`,
      `HP sequence: ${resultA.hpSequence.join(', ')}`,
    ];
    if (compareMode) {
      lines.push(
        `Compare Setup B (${setupB.baseDamage} base · ${setupB.armorPenPct}% pen · ${setupB.hitbox} vs ${setupB.armorState}): ${resultB.perShotDamage} dmg · ${resultB.shotsToKill ?? '—'} shots (${resultB.hpSequence.join(', ')})`
      );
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
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>floor(Base × Hitbox × Armor Factor) · No Weapon Database · User-Entered Inputs</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            CS2 Damage &amp; Armor Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              compareMode
                ? 'bg-[var(--primary)] border-[var(--primary-light)] text-white'
                : 'bg-[var(--surface-raised)] border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>{compareMode ? 'Compare Mode: On' : 'Compare Two Setups'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-raised)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Result'}</span>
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

      {/* Model Clarifications & Caveats */}
      <div className="p-3.5 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-start gap-2.5 text-xs">
        <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1 text-[var(--text-soft)]">
          <div>
            <strong className="text-[var(--text)]">Pure user-entered model (no weapon database):</strong>{' '}
            Range falloff is excluded — enter the <strong>at-range base damage</strong> directly.
          </div>
          <div>
            Armor reduction stays at <strong>full value while any armor remains</strong>. Enter armor penetration % as given (e.g. <code className="font-mono text-[var(--accent)]">77.5%</code> → <code className="font-mono text-[var(--accent)]">×0.775</code>; it already includes <code className="font-mono">×0.5</code> and is never halved again), and damage is floored once at the end.
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Delta Bar */}
      {compareMode && (
        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[var(--muted)] block">Setup A vs Setup B Damage / Shot</span>
            <span className="font-mono font-bold text-sm text-[var(--accent)] tabular-nums">
              {resultA.perShotDamage} vs {resultB.perShotDamage} (
              {resultB.perShotDamage - resultA.perShotDamage >= 0 ? '+' : ''}
              {resultB.perShotDamage - resultA.perShotDamage})
            </span>
          </div>
          <div>
            <span className="text-[var(--muted)] block">Shots to Kill Comparison</span>
            <span className="font-mono font-bold text-sm text-white tabular-nums">
              {resultA.shotsToKill ?? '—'} shots vs {resultB.shotsToKill ?? '—'} shots
            </span>
          </div>
          <div>
            <span className="text-[var(--muted)] block">Kill Breakpoint Note</span>
            <span className="text-[var(--text-soft)]">
              {resultA.shotsToKill !== null && resultB.shotsToKill !== null
                ? resultA.shotsToKill === resultB.shotsToKill
                  ? 'Same shots to kill a 100 HP target.'
                  : resultB.shotsToKill < resultA.shotsToKill
                    ? `Setup B kills in ${resultA.shotsToKill - resultB.shotsToKill} fewer shot(s).`
                    : `Setup A kills in ${resultB.shotsToKill - resultA.shotsToKill} fewer shot(s).`
                : 'Enter positive base damage on both setups.'}
            </span>
          </div>
        </div>
      )}

      {/* Setup Panels */}
      <div className={`grid grid-cols-1 ${compareMode ? 'xl:grid-cols-2' : ''} gap-5`}>
        <DamageSetupPanel
          title={compareMode ? 'Setup A' : 'Weapon & Target Parameters'}
          state={setupA}
          result={resultA}
          onChange={setSetupA}
        />

        {compareMode && (
          <DamageSetupPanel
            title="Setup B (Compare)"
            state={setupB}
            result={resultB}
            onChange={setSetupB}
          />
        )}
      </div>
    </div>
  );
}
