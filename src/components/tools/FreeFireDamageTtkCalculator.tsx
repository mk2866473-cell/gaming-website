/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Info,
  RotateCcw,
  Shield,
  Zap,
} from 'lucide-react';
import {
  FREE_FIRE_ARMOUR_PRESETS,
  FREE_FIRE_BALLISTICS_META,
  FREE_FIRE_HP_PRESETS,
  FreeFireArmourModelKey,
  calculateFreeFireBallistics,
} from '../../data/freeFireBallisticsData';

export default function FreeFireDamageTtkCalculator() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('ak_anchor');
  const [baseDamageInput, setBaseDamageInput] = useState<string>('61');
  const [rpmInput, setRpmInput] = useState<string>('560');
  const [weaponApInput, setWeaponApInput] = useState<string>('0');
  const [armourModel, setArmourModel] =
    useState<FreeFireArmourModelKey>('calculators_games');
  const [selectedVestLevel, setSelectedVestLevel] = useState<number>(0);
  const [customVestReduction, setCustomVestReduction] = useState<string>('0');
  const [abilityDamageInput, setAbilityDamageInput] = useState<string>('0');
  const [abilityApInput, setAbilityApInput] = useState<string>('0');
  const [targetHpInput, setTargetHpInput] = useState<string>('200');

  // Handle Preset Selection
  const handleSelectWeaponPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = FREE_FIRE_HP_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setBaseDamageInput(String(preset.baseHpDamage));
      setRpmInput(String(preset.rpm));
      setWeaponApInput(String(preset.weaponApPct));
    }
  };

  const activeArmourPreset = useMemo(
    () =>
      FREE_FIRE_ARMOUR_PRESETS.find((p) => p.id === armourModel) ??
      FREE_FIRE_ARMOUR_PRESETS[0],
    [armourModel]
  );

  // Sync vest reduction when level or model changes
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
      } else {
        // If level not available in model (e.g. NKB only defines Lv3)
        if (modelKey === 'nkb') {
          setSelectedVestLevel(3);
          setCustomVestReduction('55');
        }
      }
    }
  };

  // Quick Worked-Check Loaders
  const loadWorkedCheckAkNoVest = () => {
    handleSelectWeaponPreset('ak_anchor');
    setArmourModel('calculators_games');
    setSelectedVestLevel(0);
    setCustomVestReduction('0');
    setAbilityDamageInput('0');
    setAbilityApInput('0');
    setTargetHpInput('200');
  };

  const loadWorkedCheckAkVest2 = () => {
    handleSelectWeaponPreset('ak_anchor');
    setArmourModel('calculators_games');
    setSelectedVestLevel(2);
    setCustomVestReduction('50');
    setAbilityDamageInput('0');
    setAbilityApInput('0');
    setTargetHpInput('200');
  };

  const loadWorkedCheckNkbAp = () => {
    handleSelectWeaponPreset('nkb_ap_case');
    setArmourModel('nkb');
    setSelectedVestLevel(3);
    setCustomVestReduction('55');
    setAbilityDamageInput('0');
    setAbilityApInput('0');
    setTargetHpInput('200');
  };

  const handleReset = () => {
    loadWorkedCheckAkNoVest();
  };

  // Parsed Numerical Values
  const parsedBaseDamage = Math.max(1, parseFloat(baseDamageInput) || 1);
  const parsedRpm = Math.max(1, parseFloat(rpmInput) || 600);
  const parsedWeaponAp = Math.max(0, Math.min(100, parseFloat(weaponApInput) || 0));
  const parsedVestReduction = Math.max(
    0,
    Math.min(100, parseFloat(customVestReduction) || 0)
  );
  const parsedAbilityDamage = parseFloat(abilityDamageInput) || 0;
  const parsedAbilityAp = parseFloat(abilityApInput) || 0;
  const parsedTargetHp = Math.max(1, parseFloat(targetHpInput) || 200);

  // Active Metrics
  const activeMetrics = useMemo(() => {
    return calculateFreeFireBallistics({
      baseDamage: parsedBaseDamage,
      rpm: parsedRpm,
      vestReductionPct: parsedVestReduction,
      weaponApPct: parsedWeaponAp,
      abilityDamagePct: parsedAbilityDamage,
      abilityApPct: parsedAbilityAp,
      targetHp: parsedTargetHp,
    });
  }, [
    parsedBaseDamage,
    parsedRpm,
    parsedVestReduction,
    parsedWeaponAp,
    parsedAbilityDamage,
    parsedAbilityAp,
    parsedTargetHp,
  ]);

  // Comparative Vest Ladder under active preset
  const vestLadderRows = useMemo(() => {
    const levels = [0, 1, 2, 3];
    if (armourModel === 'old_guides') levels.push(4);

    return levels.map((lv) => {
      const key = `lv${lv}` as keyof typeof activeArmourPreset.vestPercentages;
      const presetPct = activeArmourPreset.vestPercentages[key];
      const reduction = presetPct !== null && presetPct !== undefined ? presetPct : 0;
      const res = calculateFreeFireBallistics({
        baseDamage: parsedBaseDamage,
        rpm: parsedRpm,
        vestReductionPct: reduction,
        weaponApPct: parsedWeaponAp,
        abilityDamagePct: parsedAbilityDamage,
        abilityApPct: parsedAbilityAp,
        targetHp: parsedTargetHp,
      });
      return {
        level: lv,
        presetPct,
        res,
        isCurrent: selectedVestLevel === lv,
      };
    });
  }, [
    armourModel,
    activeArmourPreset,
    parsedBaseDamage,
    parsedRpm,
    parsedWeaponAp,
    parsedAbilityDamage,
    parsedAbilityAp,
    parsedTargetHp,
    selectedVestLevel,
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--accent)]">
            <Crosshair className="w-4 h-4" />
            <span>
              Patch {FREE_FIRE_BALLISTICS_META.patchLabel} · 200 HP No Healing · NKB
              AP Model
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
            Free Fire &amp; MAX Damage &amp; TTK Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border border-[var(--border)] text-xs font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset (AK Baseline)
          </button>
        </div>
      </div>

      {/* Quick Worked-Check Presets */}
      <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
          Worked Checks:
        </span>
        <button
          type="button"
          onClick={loadWorkedCheckAkNoVest}
          className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
        >
          AK No Vest (61 HP / 560 RPM → 0.32s TTK · 569 DPS)
        </button>
        <button
          type="button"
          onClick={loadWorkedCheckAkVest2}
          className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
        >
          AK vs Lv2 Vest (50% → 30.5 Dmg · 0.64s TTK)
        </button>
        <button
          type="button"
          onClick={loadWorkedCheckNkbAp}
          className="px-2.5 py-1 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
        >
          NKB AP Check (50 Dmg + 77% AP vs Lv3 55% → 43.7 Dmg)
        </button>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weapon Ballistics Inputs */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Weapon HP Damage &amp; Fire Rate
            </span>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Editable inputs
            </span>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <label className="text-[11px] text-[var(--text-muted)]">
              Prefilled Model Preset:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {FREE_FIRE_HP_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectWeaponPreset(preset.id)}
                  className={`p-2 rounded-lg text-left border text-xs cursor-pointer transition-colors ${
                    selectedPresetId === preset.id
                      ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <div className="font-bold">{preset.name.split('(')[0]}</div>
                  <div className="text-[10px] text-[var(--text-muted)] line-clamp-1">
                    {preset.baseHpDamage} HP · {preset.rpm} RPM
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="ff-base-damage"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Base HP Damage
              </label>
              <input
                id="ff-base-damage"
                type="number"
                min={1}
                max={500}
                step="0.5"
                value={baseDamageInput}
                onChange={(e) => {
                  setSelectedPresetId('custom');
                  setBaseDamageInput(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ff-rpm"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Fire Rate (RPM)
              </label>
              <input
                id="ff-rpm"
                type="number"
                min={1}
                max={2000}
                step={1}
                value={rpmInput}
                onChange={(e) => {
                  setSelectedPresetId('custom');
                  setRpmInput(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ff-weapon-ap"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Weapon AP (%)
              </label>
              <input
                id="ff-weapon-ap"
                type="number"
                min={0}
                max={100}
                step={1}
                value={weaponApInput}
                onChange={(e) => {
                  setSelectedPresetId('custom');
                  setWeaponApInput(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border)]/60">
            <div className="space-y-1">
              <label
                htmlFor="ff-ability-damage"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Character / Pet Damage Modifier (%)
              </label>
              <input
                id="ff-ability-damage"
                type="number"
                min={-50}
                max={100}
                step={1}
                value={abilityDamageInput}
                onChange={(e) => setAbilityDamageInput(e.target.value)}
                placeholder="+0%"
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ff-ability-ap"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Character / Pet AP Modifier (%)
              </label>
              <input
                id="ff-ability-ap"
                type="number"
                min={-50}
                max={100}
                step={1}
                value={abilityApInput}
                onChange={(e) => setAbilityApInput(e.target.value)}
                placeholder="+0%"
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono text-[var(--text)]"
              />
            </div>
          </div>
        </div>

        {/* Armour & Target HP Inputs */}
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Armour &amp; Mitigation Model
            </span>
            <span className="text-[11px] font-mono text-amber-400">
              Models in conflict (Presets editable)
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ff-armour-model-select"
              className="text-[11px] text-[var(--text-muted)]"
            >
              Select Armour Reduction Preset Model:
            </label>
            <select
              id="ff-armour-model-select"
              value={armourModel}
              onChange={(e) =>
                handleArmourModelChange(e.target.value as FreeFireArmourModelKey)
              }
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            >
              {FREE_FIRE_ARMOUR_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.sourceFamily}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-[var(--text-muted)]">
              Vest Level (click to load preset %):
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
              {[0, 1, 2, 3].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => handleSelectVestLevel(lv)}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    selectedVestLevel === lv
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Lv {lv}
                </button>
              ))}
              {armourModel === 'old_guides' && (
                <button
                  type="button"
                  onClick={() => handleSelectVestLevel(4)}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    selectedVestLevel === 4
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Lv 4 (70%)
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label
                htmlFor="ff-custom-vest-pct"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Base Vest Reduction (%)
              </label>
              <input
                id="ff-custom-vest-pct"
                type="number"
                min={0}
                max={100}
                step={1}
                value={customVestReduction}
                onChange={(e) => setCustomVestReduction(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ff-target-hp"
                className="text-xs font-semibold text-[var(--text-muted)]"
              >
                Target HP (Craftland Standard: 200)
              </label>
              <input
                id="ff-target-hp"
                type="number"
                min={1}
                max={500}
                step={1}
                value={targetHpInput}
                onChange={(e) => setTargetHpInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-mono font-bold text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="text-[11px] text-[var(--text-muted)] bg-[var(--surface)] p-2.5 rounded-lg border border-[var(--border)]">
            <div className="font-semibold text-[var(--text)]">
              NKB Penetration Formula:
            </div>
            <div>
              Net Mitigation = {parsedVestReduction}% × (1 − {activeMetrics.totalApPct}
              % AP) ={' '}
              <strong className="text-amber-300">
                {activeMetrics.netMitigationPct}%
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/35 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            Damage Per Hit (Body)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
            {activeMetrics.damagePerHit}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Effective base {activeMetrics.effectiveBaseDamage} −{' '}
            {activeMetrics.netMitigationPct}% net mitigation
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            Time to Kill (TTK)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
            {activeMetrics.ttkSeconds.toFixed(2)}s
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            First shot at t = 0s ({activeMetrics.shotsToKill} shots)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Shots to Kill (STK)
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-400">
            {activeMetrics.shotsToKill}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            ceil({activeMetrics.targetHp} / {activeMetrics.damagePerHit})
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Burst DPS
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[var(--text)]">
            {activeMetrics.dps}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {activeMetrics.damagePerHit} × {activeMetrics.rpm} / 60
          </div>
        </div>
      </div>

      {/* Comparative Vest Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--text)]">
              Mitigation &amp; TTK Across Vest Levels ({activeArmourPreset.name})
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Evaluated with {activeMetrics.effectiveBaseDamage} Base Damage,{' '}
              {activeMetrics.rpm} RPM, and {activeMetrics.totalApPct}% AP.
            </p>
          </div>
          <span className="text-xs font-mono text-[var(--accent)]">
            Patch {FREE_FIRE_BALLISTICS_META.patchLabel}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-semibold">Vest Tier</th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Base Reduction
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Net Mitigation
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">
                  Dmg / Hit
                </th>
                <th className="py-2.5 px-3 font-semibold text-right">Shots</th>
                <th className="py-2.5 px-3 font-semibold text-right">TTK (s)</th>
                <th className="py-2.5 px-3 font-semibold text-right">DPS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {vestLadderRows.map((row) => (
                <tr
                  key={row.level}
                  className={
                    row.isCurrent
                      ? 'bg-[var(--accent)]/10 text-[var(--text)] font-semibold'
                      : 'text-[var(--text)]'
                  }
                >
                  <td className="py-2.5 px-3 font-mono">
                    Lv {row.level}
                    {row.level === 0 && ' (No Vest)'}
                    {row.isCurrent && ' ← Selected'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[var(--text-muted)]">
                    {row.presetPct !== null ? `${row.presetPct}%` : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {row.res.netMitigationPct}%
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">
                    {row.res.damagePerHit}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-400">
                    {row.res.shotsToKill}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-400">
                    {row.res.ttkSeconds.toFixed(2)}s
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {row.res.dps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Warnings & Methodological Transparency */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 text-xs text-amber-100/90">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Models in Conflict &amp; Partial-Data Rules</span>
        </div>
        <ul className="list-disc pl-5 space-y-1">
          <li>{FREE_FIRE_BALLISTICS_META.modelsInConflictWarning}</li>
          <li>
            Penetration Interaction: Implements NKB’s explicit formula:{' '}
            <code>
              Net Mitigation = Base Vest Reduction × (1 − Total Weapon AP)
            </code>
            .
          </li>
          <li>{FREE_FIRE_BALLISTICS_META.craftlandHeadMultiplierWarning}</li>
          <li>{FREE_FIRE_BALLISTICS_META.ob51Vest4Note}</li>
        </ul>
      </div>
    </div>
  );
}
