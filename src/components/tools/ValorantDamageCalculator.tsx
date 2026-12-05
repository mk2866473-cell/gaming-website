/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  RotateCcw,
  Shield,
} from 'lucide-react';
import {
  VALORANT_SHIELD_SPECS,
  ValorantShieldTypeId,
  simulateValorantDamage,
} from '../../data/valorantKcDamageData';

const QUICK_DAMAGE_INPUTS = [
  { label: '40 dmg / 100 HP', damage: 40, hp: 100 },
  { label: '39 dmg / 100 HP', damage: 39, hp: 100 },
  { label: '26 dmg / 100 HP', damage: 26, hp: 100 },
  { label: '156 dmg / 100 HP', damage: 156, hp: 100 },
];

export default function ValorantDamageCalculator() {
  const [damageInput, setDamageInput] = useState<string>('40');
  const [targetHpInput, setTargetHpInput] = useState<string>('100');
  const [shieldType, setShieldType] = useState<ValorantShieldTypeId>('heavy');
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const parsedDamage = useMemo(() => {
    const val = parseFloat(damageInput);
    if (!Number.isFinite(val) || val <= 0) return 40;
    return Math.min(1000, val);
  }, [damageInput]);

  const parsedHp = useMemo(() => {
    const val = parseInt(targetHpInput, 10);
    if (!Number.isFinite(val) || val <= 0) return 100;
    return Math.min(500, val);
  }, [targetHpInput]);

  const primaryResult = useMemo(
    () => simulateValorantDamage(parsedDamage, parsedHp, shieldType),
    [parsedDamage, parsedHp, shieldType]
  );

  const allShieldComparisons = useMemo(
    () =>
      VALORANT_SHIELD_SPECS.map((s) =>
        simulateValorantDamage(parsedDamage, parsedHp, s.id)
      ),
    [parsedDamage, parsedHp]
  );

  const handleReset = () => {
    setDamageInput('40');
    setTargetHpInput('100');
    setShieldType('heavy');
    setCompareMode(true);
  };

  const handleCopy = async () => {
    const lines = [
      `Valorant Damage & Shield Calculator (${primaryResult.damagePerShot} dmg/shot vs ${primaryResult.baseHp} HP + ${primaryResult.shield.name})`,
      `Shots to Kill: ${primaryResult.shotsToKill} | Effective HP: ${primaryResult.effectiveHp} | Overkill Wasted: ${primaryResult.overkillWasted}`,
      ...primaryResult.rows.map(
        (r) =>
          `Shot ${r.shotNumber}: Shield ${r.shieldBefore} → ${r.shieldAfter}, HP ${r.hpBefore} → ${r.hpAfter}${r.isKillShot ? ' (Kill)' : r.shieldBrokeThisShot ? ' (Shield breaks)' : ''}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Formula Inputs & Primary Summary */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Damage &amp; Shield Absorption Formula Calculator (§14)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              User-entered damage per shot only · Exact per-shot shield split (Light 66% / Heavy 66% / Regen 100%)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUICK_DAMAGE_INPUTS.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => {
                  setDamageInput(String(q.damage));
                  setTargetHpInput(String(q.hp));
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer transition-colors"
              >
                {q.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Inputs */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="valorant-damage-per-shot"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Damage per Shot (User Input)
                </label>
                <input
                  id="valorant-damage-per-shot"
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={damageInput}
                  onChange={(e) => setDamageInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label
                  htmlFor="valorant-target-hp"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Target Base HP (Default 100)
                </label>
                <input
                  id="valorant-target-hp"
                  type="number"
                  min={1}
                  max={500}
                  value={targetHpInput}
                  onChange={(e) => setTargetHpInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">
                Shield Type (§14)
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {VALORANT_SHIELD_SPECS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShieldType(s.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      shieldType === s.id
                        ? 'bg-violet-600/20 border-violet-500 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{s.name}</span>
                      <span className="text-[11px] font-mono tabular-nums text-violet-300">
                        {s.pool} pool
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{s.absorbLabel}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 flex items-start gap-2 text-xs text-slate-400">
              <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
              <span>
                Regen Shield regeneration is NOT modelled (rate unverified): only its 50 shield pool and 100% absorption until depleted are applied. Weapon damage stats are never hardcoded—enter any per-shot value above.
              </span>
            </div>
          </div>

          {/* Primary Result Card */}
          <div className="lg:col-span-6 rounded-xl bg-slate-950/90 border border-slate-800 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {primaryResult.shield.name} ({primaryResult.shield.absorbLabel})
                </span>
                <span className="font-mono tabular-nums text-violet-300">
                  Effective HP: {primaryResult.effectiveHp}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-xs text-slate-400 block">Shots to Kill</span>
                  <span className="text-3xl font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {primaryResult.shotsToKill}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-xs text-slate-400 block">Total Effective HP</span>
                  <span className="text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-0.5 block">
                    {primaryResult.effectiveHp}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                  <span className="text-xs text-slate-400 block">Overkill Wasted</span>
                  <span className="text-3xl font-bold font-mono tabular-nums text-amber-300 mt-0.5 block">
                    {primaryResult.overkillWasted}
                  </span>
                </div>
              </div>

              {/* Per-Shot Table */}
              <div className="overflow-x-auto max-h-64 overflow-y-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 sticky top-0">
                    <tr>
                      <th className="py-2 px-3 font-medium">Shot #</th>
                      <th className="py-2 px-3 font-medium text-right">Shield Left</th>
                      <th className="py-2 px-3 font-medium text-right">HP Left</th>
                      <th className="py-2 px-3 font-medium text-right">Split (S / HP)</th>
                      <th className="py-2 px-3 font-medium">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {primaryResult.rows.map((r) => (
                      <tr key={r.shotNumber}>
                        <td className="py-2 px-3 font-mono tabular-nums font-semibold text-white">
                          #{r.shotNumber}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {r.shieldBefore} → <strong className="text-sky-300">{r.shieldAfter}</strong>
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {r.hpBefore} → <strong className="text-white">{r.hpAfter}</strong>
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-400">
                          {r.shieldDamage} / {r.hpDamage}
                        </td>
                        <td className="py-2 px-3 text-[11px]">
                          {r.isKillShot ? (
                            <span className="text-emerald-400 font-semibold">Kill</span>
                          ) : r.shieldBrokeThisShot ? (
                            <span className="text-amber-300">Shield breaks mid-shot</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono tabular-nums">
                Total Applied: {primaryResult.totalDamageApplied} dmg
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compare All Four Shields Side by Side */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-violet-400" />
              Compare All Four Shields Side-by-Side ({parsedDamage} Damage / Shot · {parsedHp} HP)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Total damage needed to kill = HP + pool; absorb % changes the shield vs HP split per shot, not total effective HP.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCompareMode((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer"
          >
            {compareMode ? 'Hide Comparison' : 'Show Comparison'}
          </button>
        </div>

        {compareMode && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {allShieldComparisons.map((res) => {
              const s1 = res.rows[0];
              const isSelected = res.shield.id === shieldType;
              return (
                <div
                  key={res.shield.id}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    isSelected
                      ? 'bg-violet-950/25 border-violet-500/50'
                      : 'bg-slate-950/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{res.shield.name}</span>
                    <span className="text-xs font-mono tabular-nums text-violet-300">
                      {res.shield.absorbLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-900 p-2">
                      <span className="text-slate-400 block">Shots</span>
                      <span className="text-lg font-bold font-mono tabular-nums text-white">
                        {res.shotsToKill}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-900 p-2">
                      <span className="text-slate-400 block">Eff. HP</span>
                      <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                        {res.effectiveHp}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 font-mono tabular-nums">
                    <div>Overkill Wasted: {res.overkillWasted} dmg</div>
                    {s1 && (
                      <div className="text-slate-400 mt-0.5">
                        Shot 1: Shield {s1.shieldAfter} · HP {s1.hpAfter}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
