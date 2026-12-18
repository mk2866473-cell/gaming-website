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
  VALORANT_SHIELD_SPECS,
  VALORANT_WEAPON_DAMAGE_TABLE,
  ValorantShieldTypeId,
  ValorantWeaponDamageCategory,
  simulateValorantDamage,
} from '../../data/valorantKcDamageData';

const QUICK_DAMAGE_INPUTS = [
  { label: 'Vandal Body (40)', weaponId: 'vandal', rangeIdx: 0, zone: 'body' as const, damage: 40, hp: 100 },
  { label: 'Phantom Body (39)', weaponId: 'phantom', rangeIdx: 0, zone: 'body' as const, damage: 39, hp: 100 },
  { label: 'Classic Body (26)', weaponId: 'classic', rangeIdx: 0, zone: 'body' as const, damage: 26, hp: 100 },
  { label: 'Phantom Head (156)', weaponId: 'phantom', rangeIdx: 0, zone: 'head' as const, damage: 156, hp: 100 },
];

type HitZone = 'head' | 'body' | 'legs';

const WEAPON_CATEGORIES: ReadonlyArray<'All' | ValorantWeaponDamageCategory> = [
  'All',
  'Sidearms',
  'SMGs',
  'Shotguns',
  'Rifles',
  'Snipers',
  'Machine Guns',
];

export default function ValorantDamageCalculator() {
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('custom');
  const [selectedRangeIndex, setSelectedRangeIndex] = useState<number>(0);
  const [selectedHitZone, setSelectedHitZone] = useState<HitZone>('body');
  const [tableCategory, setTableCategory] = useState<'All' | ValorantWeaponDamageCategory>('All');

  const [damageInput, setDamageInput] = useState<string>('40');
  const [targetHpInput, setTargetHpInput] = useState<string>('100');
  const [shieldType, setShieldType] = useState<ValorantShieldTypeId>('heavy');
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const selectedWeapon = useMemo(
    () => VALORANT_WEAPON_DAMAGE_TABLE.find((w) => w.id === selectedWeaponId) ?? null,
    [selectedWeaponId]
  );

  const filteredWeapons = useMemo(
    () =>
      tableCategory === 'All'
        ? VALORANT_WEAPON_DAMAGE_TABLE
        : VALORANT_WEAPON_DAMAGE_TABLE.filter((w) => w.category === tableCategory),
    [tableCategory]
  );

  const applyWeaponDamage = (weaponId: string, rangeIdx: number, zone: HitZone) => {
    if (weaponId === 'custom') {
      setSelectedWeaponId('custom');
      return;
    }
    const weapon = VALORANT_WEAPON_DAMAGE_TABLE.find((w) => w.id === weaponId);
    if (!weapon) return;
    const clampedIdx = Math.max(0, Math.min(weapon.ranges.length - 1, rangeIdx));
    const range = weapon.ranges[clampedIdx];
    setSelectedWeaponId(weapon.id);
    setSelectedRangeIndex(clampedIdx);
    setSelectedHitZone(zone);
    setDamageInput(String(range[zone]));
  };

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
    setSelectedWeaponId('custom');
    setSelectedRangeIndex(0);
    setSelectedHitZone('body');
    setDamageInput('40');
    setTargetHpInput('100');
    setShieldType('heavy');
    setCompareMode(true);
  };

  const activeWeaponLabel = selectedWeapon
    ? `${selectedWeapon.name} · ${
        selectedWeapon.ranges[Math.min(selectedRangeIndex, selectedWeapon.ranges.length - 1)]
          ?.rangeLabel
      } (${selectedHitZone})`
    : null;

  const handleCopy = async () => {
    const weaponHeader = activeWeaponLabel ? ` [${activeWeaponLabel}]` : '';
    const lines = [
      `Valorant Damage & Shield Calculator${weaponHeader} (${primaryResult.damagePerShot} dmg/shot vs ${primaryResult.baseHp} HP + ${primaryResult.shield.name})`,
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
              Pick a weapon below or enter custom damage · Exact per-shot shield split (Light 2/3 [66.7%] / Heavy 2/3 [66.7%] / Regen 100%)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUICK_DAMAGE_INPUTS.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => {
                  applyWeaponDamage(q.weaponId, q.rangeIdx, q.zone);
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
            {/* Weapon Picker */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="valorant-weapon-select"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Weapon Preset
                  </label>
                  <select
                    id="valorant-weapon-select"
                    value={selectedWeaponId}
                    onChange={(e) => applyWeaponDamage(e.target.value, 0, selectedHitZone)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                  >
                    <option value="custom">Custom Damage Input</option>
                    {VALORANT_WEAPON_DAMAGE_TABLE.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-300 mb-1.5">
                    Hit Zone
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['head', 'body', 'legs'] as const).map((zone) => {
                      const activeRange =
                        selectedWeapon?.ranges[
                          Math.min(selectedRangeIndex, (selectedWeapon?.ranges.length ?? 1) - 1)
                        ];
                      return (
                        <button
                          key={zone}
                          type="button"
                          disabled={!selectedWeapon}
                          onClick={() => {
                            if (selectedWeapon) {
                              applyWeaponDamage(selectedWeapon.id, selectedRangeIndex, zone);
                            }
                          }}
                          className={`px-2 py-2 rounded-lg border text-xs capitalize transition-colors ${
                            !selectedWeapon
                              ? 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed'
                              : selectedHitZone === zone
                                ? 'bg-violet-600/20 border-violet-500 text-white cursor-pointer'
                                : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-600 cursor-pointer'
                          }`}
                        >
                          {zone}
                          {activeRange ? ` (${activeRange[zone]})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {selectedWeapon && selectedWeapon.ranges.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-slate-400">Range:</span>
                  {selectedWeapon.ranges.map((r, idx) => (
                    <button
                      key={r.rangeLabel}
                      type="button"
                      onClick={() => applyWeaponDamage(selectedWeapon.id, idx, selectedHitZone)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono tabular-nums cursor-pointer transition-colors ${
                        selectedRangeIndex === idx
                          ? 'bg-violet-600/20 border-violet-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {r.rangeLabel}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="valorant-damage-per-shot"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Damage per Shot {activeWeaponLabel ? `(${activeWeaponLabel})` : '(Custom)'}
                </label>
                <input
                  id="valorant-damage-per-shot"
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={damageInput}
                  onChange={(e) => {
                    setSelectedWeaponId('custom');
                    setDamageInput(e.target.value);
                  }}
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
                Regen Shield regeneration is NOT modelled (rate unverified): only its 50 shield pool and 100% absorption until depleted are applied. Light and Heavy Armor absorb exactly 2/3 (66.7%) per shot until broken. Shorty, Bucky, and Judge table rows list damage per pellet.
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

      {/* Weapon Damage Reference Table (Click any Head/Body/Legs cell to load into calculator) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-violet-400" />
              Weapon Damage Table (Head / Body / Legs)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any Head, Body, or Legs damage value below to load it directly into the shield breakdown calculator.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {WEAPON_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTableCategory(cat)}
                className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer transition-colors ${
                  tableCategory === cat
                    ? 'bg-violet-600/20 border-violet-500 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-medium">Weapon</th>
                <th className="py-2.5 px-3 font-medium">Category</th>
                <th className="py-2.5 px-3 font-medium">Range</th>
                <th className="py-2.5 px-3 font-medium text-right">Head</th>
                <th className="py-2.5 px-3 font-medium text-right">Body</th>
                <th className="py-2.5 px-3 font-medium text-right">Legs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-200">
              {filteredWeapons.flatMap((w) =>
                w.ranges.map((r, rIdx) => {
                  const isRowActive =
                    selectedWeaponId === w.id && selectedRangeIndex === rIdx;
                  return (
                    <tr
                      key={`${w.id}-${r.rangeLabel}`}
                      className={isRowActive ? 'bg-violet-950/20' : 'hover:bg-slate-950/50'}
                    >
                      <td className="py-2 px-3 font-semibold text-white">
                        {rIdx === 0 ? w.name : <span className="text-slate-500">↳ {w.name}</span>}
                      </td>
                      <td className="py-2 px-3 text-slate-400">{w.category}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-300">
                        {r.rangeLabel}
                      </td>
                      {(['head', 'body', 'legs'] as const).map((zone) => {
                        const isCellActive = isRowActive && selectedHitZone === zone;
                        return (
                          <td key={zone} className="py-1.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => applyWeaponDamage(w.id, rIdx, zone)}
                              className={`px-2 py-1 rounded-md font-mono tabular-nums cursor-pointer transition-colors ${
                                isCellActive
                                  ? 'bg-violet-600 text-white font-semibold'
                                  : zone === 'head'
                                    ? 'bg-slate-800/80 hover:bg-violet-600/30 text-amber-300'
                                    : 'bg-slate-800/80 hover:bg-violet-600/30 text-slate-200'
                              }`}
                            >
                              {r[zone]}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
