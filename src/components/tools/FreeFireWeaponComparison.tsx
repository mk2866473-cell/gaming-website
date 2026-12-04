/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Crosshair,
  Info,
  RotateCcw,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  FREE_FIRE_ARMOUR_PRESETS,
  FREE_FIRE_BALLISTICS_META,
  FREE_FIRE_HP_PRESETS,
  FREE_FIRE_STAT_BAR_WEAPONS,
  FreeFireArmourModelKey,
  calculateFreeFireBallistics,
  compareFreeFireWeapons,
} from '../../data/freeFireBallisticsData';

export default function FreeFireWeaponComparison() {
  // Weapon A Inputs
  const [weaponAName, setWeaponAName] = useState<string>('AK');
  const [weaponABaseDamage, setWeaponABaseDamage] = useState<string>('61');
  const [weaponARpm, setWeaponARpm] = useState<string>('560');
  const [weaponAAp, setWeaponAAp] = useState<string>('0');
  const [weaponASource, setWeaponASource] = useState<string>(
    '§11d HP Anchor (calculators.games / freefirehub)'
  );

  // Weapon B Inputs
  const [weaponBName, setWeaponBName] = useState<string>('M4A1');
  const [weaponBBaseDamage, setWeaponBBaseDamage] = useState<string>('53');
  const [weaponBRpm, setWeaponBRpm] = useState<string>('560');
  const [weaponBAp, setWeaponBAp] = useState<string>('0');
  const [weaponBSource, setWeaponBSource] = useState<string>(
    'Derived Comparison Model (53 Dmg / 560 RPM)'
  );

  // Shared Target & Armour Inputs
  const [armourModel, setArmourModel] =
    useState<FreeFireArmourModelKey>('calculators_games');
  const [selectedVestLevel, setSelectedVestLevel] = useState<number>(0);
  const [customVestReduction, setCustomVestReduction] = useState<string>('0');
  const [targetHp, setTargetHp] = useState<string>('200');

  const activeArmourPreset = useMemo(
    () =>
      FREE_FIRE_ARMOUR_PRESETS.find((p) => p.id === armourModel) ??
      FREE_FIRE_ARMOUR_PRESETS[0],
    [armourModel]
  );

  const handleSelectVestLevel = (lv: number) => {
    setSelectedVestLevel(lv);
    const key = `lv${lv}` as keyof typeof activeArmourPreset.vestPercentages;
    const pct = activeArmourPreset.vestPercentages[key];
    if (pct !== null && pct !== undefined) {
      setCustomVestReduction(String(pct));
    }
  };

  const handleArmourModelChange = (modelKey: FreeFireArmourModelKey) => {
    setArmourModel(modelKey);
    const preset = FREE_FIRE_ARMOUR_PRESETS.find((p) => p.id === modelKey);
    if (preset) {
      const key = `lv${selectedVestLevel}` as keyof typeof preset.vestPercentages;
      const pct = preset.vestPercentages[key];
      if (pct !== null && pct !== undefined) {
        setCustomVestReduction(String(pct));
      } else if (modelKey === 'nkb') {
        setSelectedVestLevel(3);
        setCustomVestReduction('55');
      }
    }
  };

  const handleSwapWeapons = () => {
    const tempName = weaponAName;
    const tempDamage = weaponABaseDamage;
    const tempRpm = weaponARpm;
    const tempAp = weaponAAp;
    const tempSource = weaponASource;

    setWeaponAName(weaponBName);
    setWeaponABaseDamage(weaponBBaseDamage);
    setWeaponARpm(weaponBRpm);
    setWeaponAAp(weaponBAp);
    setWeaponASource(weaponBSource);

    setWeaponBName(tempName);
    setWeaponBBaseDamage(tempDamage);
    setWeaponBRpm(tempRpm);
    setWeaponBAp(tempAp);
    setWeaponBSource(tempSource);
  };

  // Quick Preset Worked Checks
  const loadComparisonWorkedCheck = () => {
    setWeaponAName('AK');
    setWeaponABaseDamage('61');
    setWeaponARpm('560');
    setWeaponAAp('0');
    setWeaponASource('§11d HP Anchor (calculators.games / freefirehub)');

    setWeaponBName('M4A1');
    setWeaponBBaseDamage('53');
    setWeaponBRpm('560');
    setWeaponBAp('0');
    setWeaponBSource('Derived Comparison Model (53 Dmg / 560 RPM)');

    setArmourModel('calculators_games');
    setSelectedVestLevel(0);
    setCustomVestReduction('0');
    setTargetHp('200');
  };

  const loadAkVsLv2VestCheck = () => {
    loadComparisonWorkedCheck();
    setSelectedVestLevel(2);
    setCustomVestReduction('50');
  };

  const loadNkbDuelCheck = () => {
    setWeaponAName('NKB High-AP Weapon');
    setWeaponABaseDamage('50');
    setWeaponARpm('600');
    setWeaponAAp('77');
    setWeaponASource('NKB Synergy Worked Example (77% AP)');

    setWeaponBName('Standard Weapon (0% AP)');
    setWeaponBBaseDamage('50');
    setWeaponBRpm('600');
    setWeaponBAp('0');
    setWeaponBSource('Baseline 0% AP Reference');

    setArmourModel('nkb');
    setSelectedVestLevel(3);
    setCustomVestReduction('55');
    setTargetHp('200');
  };

  const parsedVestReduction = Math.max(
    0,
    Math.min(100, parseFloat(customVestReduction) || 0)
  );
  const parsedTargetHp = Math.max(1, parseFloat(targetHp) || 200);

  const comparisonResult = useMemo(() => {
    return compareFreeFireWeapons(
      {
        name: weaponAName,
        sourceStatus: weaponASource,
        input: {
          baseDamage: parseFloat(weaponABaseDamage) || 1,
          rpm: parseFloat(weaponARpm) || 600,
          weaponApPct: parseFloat(weaponAAp) || 0,
          vestReductionPct: parsedVestReduction,
          targetHp: parsedTargetHp,
        },
      },
      {
        name: weaponBName,
        sourceStatus: weaponBSource,
        input: {
          baseDamage: parseFloat(weaponBBaseDamage) || 1,
          rpm: parseFloat(weaponBRpm) || 600,
          weaponApPct: parseFloat(weaponBAp) || 0,
          vestReductionPct: parsedVestReduction,
          targetHp: parsedTargetHp,
        },
      }
    );
  }, [
    weaponAName,
    weaponABaseDamage,
    weaponARpm,
    weaponAAp,
    weaponASource,
    weaponBName,
    weaponBBaseDamage,
    weaponBRpm,
    weaponBAp,
    weaponBSource,
    parsedVestReduction,
    parsedTargetHp,
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Swords className="w-4 h-4" />
            <span>
              Patch {FREE_FIRE_BALLISTICS_META.patchLabel} · Head-to-Head TTK
              &amp; DPS Duel
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Weapon Comparison &amp; Meta Rankings
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwapWeapons}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] border border-[var(--accent)]/30 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Swap Weapon A &amp; B
          </button>
          <button
            type="button"
            onClick={loadComparisonWorkedCheck}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset (AK vs M4A1)
          </button>
        </div>
      </div>

      {/* Quick Comparison Presets */}
      <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
          Comparison Checks:
        </span>
        <button
          type="button"
          onClick={loadComparisonWorkedCheck}
          className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
        >
          AK (61 dmg / 569 DPS) vs M4A1 (53 dmg / 495 DPS) [No Vest]
        </button>
        <button
          type="button"
          onClick={loadAkVsLv2VestCheck}
          className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
        >
          AK vs M4A1 [Lv2 Vest 50%]
        </button>
        <button
          type="button"
          onClick={loadNkbDuelCheck}
          className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
        >
          High-AP (77% AP) vs 0% AP on Lv3 Vest (55%)
        </button>
      </div>

      {/* Shared Target & Vest Controls */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
            Identical Target &amp; Vest Parameters (Both Weapons)
          </div>
          <span className="text-[11px] font-mono text-amber-400">
            Armour models in conflict (all presets editable)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="ff-comp-model"
              className="text-xs text-[var(--text-muted)]"
            >
              Armour Model Preset:
            </label>
            <select
              id="ff-comp-model"
              value={armourModel}
              onChange={(e) =>
                handleArmourModelChange(e.target.value as FreeFireArmourModelKey)
              }
              className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)]"
            >
              {FREE_FIRE_ARMOUR_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">
              Vest Level:
            </label>
            <div className="grid grid-cols-4 gap-1">
              {[0, 1, 2, 3].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => handleSelectVestLevel(lv)}
                  className={`py-1 rounded text-xs font-bold border transition-colors cursor-pointer ${
                    selectedVestLevel === lv
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Lv {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ff-comp-reduction"
                className="text-xs text-[var(--text-muted)]"
              >
                Reduction (%)
              </label>
              <input
                id="ff-comp-reduction"
                type="number"
                min={0}
                max={100}
                value={customVestReduction}
                onChange={(e) => setCustomVestReduction(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ff-comp-hp"
                className="text-xs text-[var(--text-muted)]"
              >
                Target HP
              </label>
              <input
                id="ff-comp-hp"
                type="number"
                min={1}
                max={500}
                value={targetHp}
                onChange={(e) => setTargetHp(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Duel Winner Banner */}
      <div
        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          comparisonResult.winner === 'A'
            ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
            : comparisonResult.winner === 'B'
            ? 'bg-indigo-950/20 border-indigo-500/40 text-indigo-200'
            : 'bg-zinc-900 border-[var(--border)] text-[var(--text)]'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3">
          <Trophy
            className={`w-6 h-6 shrink-0 ${
              comparisonResult.winner === 'A'
                ? 'text-emerald-400'
                : comparisonResult.winner === 'B'
                ? 'text-indigo-400'
                : 'text-amber-400'
            }`}
          />
          <div>
            <div className="text-sm font-bold uppercase tracking-wider">
              {comparisonResult.winner === 'A'
                ? `Winner: ${weaponAName}`
                : comparisonResult.winner === 'B'
                ? `Winner: ${weaponBName}`
                : 'Draw / Dead Heat'}
            </div>
            <div className="text-xs opacity-90">{comparisonResult.reason}</div>
          </div>
        </div>

        <div className="text-xs font-mono font-semibold px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] self-start sm:self-auto">
          Δ TTK: {comparisonResult.ttkDiffSeconds.toFixed(2)}s · Δ DPS:{' '}
          {comparisonResult.dpsDiff}
        </div>
      </div>

      {/* Head-to-Head Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weapon A Card */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Weapon A
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)] line-clamp-1">
              {weaponASource}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ff-w-a-name"
                className="text-[11px] text-[var(--text-muted)]"
              >
                Weapon Name
              </label>
              <input
                id="ff-w-a-name"
                type="text"
                value={weaponAName}
                onChange={(e) => setWeaponAName(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ff-w-a-dmg"
                className="text-[11px] text-[var(--text-muted)]"
              >
                Base HP Dmg
              </label>
              <input
                id="ff-w-a-dmg"
                type="number"
                value={weaponABaseDamage}
                onChange={(e) => setWeaponABaseDamage(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ff-w-a-rpm"
                className="text-[11px] text-[var(--text-muted)]"
              >
                RPM
              </label>
              <input
                id="ff-w-a-rpm"
                type="number"
                value={weaponARpm}
                onChange={(e) => setWeaponARpm(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ff-w-a-ap"
                className="text-[11px] text-[var(--text-muted)]"
              >
                Weapon AP (%)
              </label>
              <input
                id="ff-w-a-ap"
                type="number"
                value={weaponAAp}
                onChange={(e) => setWeaponAAp(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
              />
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]/60 text-xs">
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Damage / Hit
              </div>
              <div className="text-lg font-mono font-bold text-[var(--text)]">
                {comparisonResult.weaponA.metrics.damagePerHit}
              </div>
            </div>
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Shots to Kill
              </div>
              <div className="text-lg font-mono font-bold text-emerald-400">
                {comparisonResult.weaponA.metrics.shotsToKill}
              </div>
            </div>
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Time to Kill (TTK)
              </div>
              <div className="text-lg font-mono font-bold text-amber-400">
                {comparisonResult.weaponA.metrics.ttkSeconds.toFixed(2)}s
              </div>
            </div>
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Computed DPS
              </div>
              <div className="text-lg font-mono font-bold text-[var(--accent)]">
                {comparisonResult.weaponA.metrics.dps}
              </div>
            </div>
          </div>
        </div>

        {/* Weapon B Card */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Weapon B
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)] line-clamp-1">
              {weaponBSource}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ff-w-b-name"
                className="text-[11px] text-[var(--text-muted)]"
              >
                Weapon Name
              </label>
              <input
                id="ff-w-b-name"
                type="text"
                value={weaponBName}
                onChange={(e) => setWeaponBName(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ff-w-b-dmg"
                className="text-[11px] text-[var(--text-muted)]"
              >
                Base HP Dmg
              </label>
              <input
                id="ff-w-b-dmg"
                type="number"
                value={weaponBBaseDamage}
                onChange={(e) => setWeaponBBaseDamage(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ff-w-b-rpm"
                className="text-[11px] text-[var(--text-muted)]"
              >
                RPM
              </label>
              <input
                id="ff-w-b-rpm"
                type="number"
                value={weaponBRpm}
                onChange={(e) => setWeaponBRpm(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ff-w-b-ap"
                className="text-[11px] text-[var(--text-muted)]"
              >
                Weapon AP (%)
              </label>
              <input
                id="ff-w-b-ap"
                type="number"
                value={weaponBAp}
                onChange={(e) => setWeaponBAp(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]"
              />
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]/60 text-xs">
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Damage / Hit
              </div>
              <div className="text-lg font-mono font-bold text-[var(--text)]">
                {comparisonResult.weaponB.metrics.damagePerHit}
              </div>
            </div>
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Shots to Kill
              </div>
              <div className="text-lg font-mono font-bold text-emerald-400">
                {comparisonResult.weaponB.metrics.shotsToKill}
              </div>
            </div>
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Time to Kill (TTK)
              </div>
              <div className="text-lg font-mono font-bold text-amber-400">
                {comparisonResult.weaponB.metrics.ttkSeconds.toFixed(2)}s
              </div>
            </div>
            <div className="p-2 rounded bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--text-muted)] uppercase">
                Computed DPS
              </div>
              <div className="text-lg font-mono font-bold text-[var(--accent)]">
                {comparisonResult.weaponB.metrics.dps}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* §11c In-Game Stat-Bar Table (RATINGS, Not HP Damage) */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              §11c In-Game Weapon Stat-Bar Ratings (2+ Sources Agreed)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              NOTE: These are in-game stat-bar RATINGS (0–100), NOT direct HP
              damage values.
            </p>
          </div>
          <span className="text-xs font-mono text-amber-400">
            Ratings ≠ HP Damage
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-semibold">Weapon</th>
                <th className="py-2.5 px-3 font-semibold">Class</th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Damage Rating
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Range Rating
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  RoF Rating
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Mag Size
                </th>
                <th className="py-2.5 px-3 font-semibold">Source Agreement</th>
                <th className="py-2.5 px-3 font-semibold text-center">Load</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {FREE_FIRE_STAT_BAR_WEAPONS.map((w) => (
                <tr key={w.id} className="text-[var(--text)]">
                  <td className="py-2.5 px-3 font-bold">{w.name}</td>
                  <td className="py-2.5 px-3 font-mono text-[var(--text-muted)]">
                    {w.weaponClass}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300">
                    {w.damageRating}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {w.rangeRating}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {w.rofRating}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {w.magSize}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[var(--text-muted)] max-w-xs truncate">
                    {w.sourceAgreement}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setWeaponAName(w.name);
                          setWeaponABaseDamage(String(w.damageRating));
                          setWeaponASource(`Stat-bar rating (${w.name})`);
                        }}
                        className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-[var(--accent)]/15 border border-[var(--border)] text-[10px] cursor-pointer"
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWeaponBName(w.name);
                          setWeaponBBaseDamage(String(w.damageRating));
                          setWeaponBSource(`Stat-bar rating (${w.name})`);
                        }}
                        className="px-2 py-0.5 rounded bg-[var(--surface)] hover:bg-indigo-500/15 border border-[var(--border)] text-[10px] cursor-pointer"
                      >
                        B
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transparency Footnote */}
      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1.5 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <span>§11 Methodological Transparency &amp; Data Provenance</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Comparison check:{' '}
            <strong className="text-[var(--text)]">
              AK (61 dmg, 560 RPM → 569 DPS)
            </strong>{' '}
            ranks ahead of{' '}
            <strong className="text-[var(--text)]">
              M4A1 (53 dmg, 560 RPM → 495 DPS)
            </strong>{' '}
            under identical no-vest conditions (200 HP).
          </li>
          <li>
            Garena publishes no official 58-weapon HP table; all per-hit damage
            values are user-editable and prefilled only where source-labelled.
          </li>
          <li>{FREE_FIRE_BALLISTICS_META.modelsInConflictWarning}</li>
        </ul>
      </div>
    </div>
  );
}
